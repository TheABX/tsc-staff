// Info Reel recordings: approved scripts go into Supabase `reel_recordings`; the iPhone recording app (TSP Recorder)
// reads them through /api/recorder, records, and uploads the video in 4 MB pieces. The server joins the pieces into
// Vercel Blob, pulls the audio out with ffmpeg, transcribes it, places the overlays, and the reel is ready to edit.
import { spawn } from "node:child_process";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { del, put } from "@vercel/blob";
import ffmpegStatic from "ffmpeg-static";
import { listAll, readBlob, writeBlob } from "@/lib/blob";
import { enc, one, select, update, upsert } from "@/lib/bk/db";
import { costScope } from "@/lib/costs";
import { placeOverlays, scriptText, transcribe, type Reel } from "@/lib/reel";
import { illustrate } from "@/lib/reelIllustrate";
import { getReel, saveReel } from "@/lib/reelStore";
import { recordReelInLibrary } from "@/lib/studioLibrary";

export const TABLE = "reel_recordings";
export const CHUNK_BYTES = 4 * 1024 * 1024; // Vercel caps a request body at 4.5 MB
export const MAX_VIDEO_BYTES = 450 * 1024 * 1024; // must fit in the function's /tmp while it's processed
export const VIDEO_TYPES: Record<string, string> = { "video/quicktime": "mov", "video/mp4": "mp4", "video/x-m4v": "m4v" };

export type RecordingStatus = "approved" | "uploading" | "uploaded" | "processing" | "ready" | "error" | "withdrawn";
export interface Recording {
  id: string;
  reel_id: string;
  title: string;
  script: string;
  beats: string[];
  status: RecordingStatus;
  upload_id: string | null;
  upload_parts: number | null;
  video_path: string | null;
  video_type: string | null;
  video_size: number | null;
  video_duration: number | null;
  error: string | null;
  approved_at: string;
  uploaded_at: string | null;
  ready_at: string | null;
  updated_at: string;
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const now = () => new Date().toISOString();

export const getRecording = (id: string) => UUID.test(id) ? one<Recording>(TABLE, `id=eq.${enc(id)}`) : Promise.resolve(null);
export const recordingForReel = (reelId: string) => one<Recording>(TABLE, `reel_id=eq.${enc(reelId)}`);
export const setRecording = async (id: string, patch: Partial<Recording>) => (await update<Recording>(TABLE, `id=eq.${enc(id)}`, { ...patch, updated_at: now() }))[0];

/** Scripts waiting to be recorded (and recent ones, so the app can show what's done). */
export function listForApp(): Promise<Recording[]> {
  return select<Recording>(TABLE, "status=neq.withdrawn&order=approved_at.desc&limit=100");
}

/** "Approve for recording" in Creative Studio: puts the current script in the table (again, if it changed). */
export async function approveForRecording(r: Reel): Promise<Recording> {
  const beats = r.beats.map((b) => b.text.trim()).filter(Boolean);
  const row = { reel_id: r.id, title: r.title || r.topic, script: scriptText(r), beats, status: "approved", error: null, upload_id: null, upload_parts: null, approved_at: now(), updated_at: now() };
  const existing = await recordingForReel(r.id);
  if (existing && (existing.status === "uploaded" || existing.status === "processing")) throw new Error("A recording for this reel is being processed. Wait for it to finish first.");
  return (await upsert<Recording>(TABLE, row, "reel_id"))[0];
}
export const withdrawRecording = (reelId: string) => update<Recording>(TABLE, `reel_id=eq.${enc(reelId)}`, { status: "withdrawn", updated_at: now() });

// ---------------------------------------------------------------- upload in pieces

const partsPrefix = (id: string, uploadId: string) => `studio/reels/incoming/${id}/${uploadId}/`;
const partPath = (id: string, uploadId: string, n: number) => `${partsPrefix(id, uploadId)}${String(n).padStart(5, "0")}.part`;

export async function startUpload(rec: Recording, contentType: string, size: number) {
  const uploadId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const parts = Math.ceil(size / CHUNK_BYTES);
  await setRecording(rec.id, { status: "uploading", upload_id: uploadId, upload_parts: parts, video_type: contentType, video_size: size, error: null });
  return { upload_id: uploadId, chunk_size: CHUNK_BYTES, parts };
}

export async function savePart(rec: Recording, uploadId: string, n: number, body: Buffer) {
  await writeBlob(partPath(rec.id, uploadId, n), body, "application/octet-stream");
}

/** Which pieces arrived (so the app can resend the missing ones). */
export async function receivedParts(rec: Recording, uploadId: string): Promise<{ n: number; size: number }[]> {
  return (await listAll(partsPrefix(rec.id, uploadId)))
    .map((b) => ({ n: Number(b.pathname.split("/").pop()!.replace(".part", "")), size: b.size }))
    .sort((a, b) => a.n - b.n);
}

// ---------------------------------------------------------------- processing (background, lib/reelJob-style worker)

const ffmpegBin = () => process.env.FFMPEG_PATH || (ffmpegStatic as unknown as string) || "ffmpeg";
function ffmpeg(args: string[]): Promise<{ out: Buffer; err: string }> {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegBin(), ["-hide_banner", ...args]);
    const out: Buffer[] = []; let err = "";
    p.stdout.on("data", (d) => out.push(d));
    p.stderr.on("data", (d) => { err += d; });
    p.on("error", reject);
    p.on("close", (code) => code === 0 ? resolve({ out: Buffer.concat(out), err }) : reject(Object.assign(new Error(`ffmpeg failed (${code}): ${err.slice(-500)}`), { err })));
  });
}

/** Duration and display size from ffmpeg's description of the file (iPhone videos are often stored rotated). */
function probe(text: string) {
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(text);
  const duration = d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : 0;
  const v = /Video:.*?(\d{2,5})x(\d{2,5})/.exec(text);
  let width = v ? Number(v[1]) : 0, height = v ? Number(v[2]) : 0;
  const rot = /rotation of (-?[\d.]+) degrees/.exec(text) ?? /rotate\s*:\s*(-?\d+)/.exec(text);
  if (rot && Math.abs(Number(rot[1])) % 180 === 90) [width, height] = [height, width];
  return { duration, width, height };
}

/** Joins the pieces, stores the video for the reel, transcribes it and places the overlays. */
export async function processRecording(id: string) {
  const rec = await getRecording(id);
  if (!rec || rec.status !== "uploaded" || !rec.upload_id || !rec.upload_parts) return;
  const r = await getReel(rec.reel_id);
  if (!r) return void setRecording(id, { status: "error", error: "The reel was deleted." });
  await setRecording(id, { status: "processing" });
  const dir = await mkdtemp(join(tmpdir(), "rec-"));
  try {
    // 1. Join the pieces into one local file, then one blob.
    const ext = VIDEO_TYPES[rec.video_type ?? ""] ?? "mov";
    const file = join(dir, `video.${ext}`);
    const out = createWriteStream(file);
    for (let n = 0; n < rec.upload_parts; n++) {
      const part = await readBlob(partPath(id, rec.upload_id, n));
      if (!out.write(part)) await new Promise<void>((res) => out.once("drain", () => res()));
    }
    await new Promise<void>((res, rej) => out.end((e?: Error | null) => (e ? rej(e) : res())));
    const size = (await stat(file)).size;
    const videoPath = `studio/reels/media/${r.id}-${Date.now().toString(36)}.${ext}`;
    await put(videoPath, Readable.toWeb(createReadStream(file)) as any, { access: "private", contentType: rec.video_type ?? "video/quicktime", multipart: true, addRandomSuffix: false, allowOverwrite: true });

    // 2. Audio for the transcript (16 kHz mono WAV) and the video's size and length.
    const { out: wav, err } = await ffmpeg(["-i", file, "-vn", "-ac", "1", "-ar", "16000", "-f", "wav", "pipe:1"]);
    const info = probe(err);
    const audioPath = `studio/reels/media/${r.id}-${Date.now().toString(36)}a.wav`;
    await writeBlob(audioPath, wav, "audio/wav");
    const oldMedia = [r.video?.path, r.audio].filter((p): p is string => !!p);
    r.video = { path: videoPath, name: `Recording ${new Date().toLocaleDateString("en-AU")}.${ext}`, type: rec.video_type ?? "video/quicktime", duration: info.duration || Number(rec.video_duration) || 0, width: info.width, height: info.height };
    r.audio = audioPath;
    r.export = null;
    await setRecording(id, { video_path: videoPath, video_size: size, video_duration: r.video.duration });

    // 3. Transcript on the real timings, then the overlays (and their illustrations).
    await costScope({ ref: r.id, label: r.topic.slice(0, 60) }, async () => {
      const tr = await transcribe(wav, r.video!.duration, scriptText(r));
      r.transcript = { text: tr.text, segments: tr.segments, model: tr.model };
      r.overlays = await placeOverlays(r);
      await illustrate(r);
    });
    r.updated = now();
    await saveReel(r);
    if (r.saved_at) await recordReelInLibrary(r);
    await setRecording(id, { status: "ready", ready_at: now(), error: null });
    await del([...(await listAll(partsPrefix(id, rec.upload_id))).map((b) => b.pathname), ...oldMedia]).catch(() => {});
  } catch (e: any) {
    console.error("Recording processing failed:", e);
    await setRecording(id, { status: "error", error: String(e.message ?? e).slice(0, 500) });
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

/** Starts processing in a fresh background run (same pattern as the Carousel Reel worker). */
export async function kickRecordingWorker(origin: string, id: string) {
  const auth = Buffer.from(`${process.env.STAFF_USERNAME ?? ""}:${process.env.STAFF_PASSWORD ?? ""}`).toString("base64");
  const res = await fetch(`${origin}/api/studio/reels/recording-worker`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` }, body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error(`Processing couldn't start (${res.status}).`);
}

