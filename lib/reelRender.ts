// Renders a Carousel Reel on the server with ffmpeg, so staff don't have to keep the page open.
// Hook: the 5-second AI video (or the hook photo with a slow push-in) under the hook text; then each slide, cross-faded,
// held while its part of the voiceover plays. Output: 1080×1920 H.264/AAC MP4.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ffmpegStatic from "ffmpeg-static";
import { readBlob, writeBlob } from "@/lib/blob";
import { HOOK_SECONDS } from "@/lib/carouselReel";
import { splitClip } from "@/lib/splitClip";
import { renderSlide } from "@/lib/studioSlide";
import type { Carousel } from "@/lib/studio";

const W = 1080, H = 1920, FPS = 30, RATE = 44100;
export const LEAD = 0.35; // pause before the voice starts on each slide
export const TAIL = 0.8; // pause after it finishes
const FADE = 0.35;

const ffmpegBin = () => process.env.FFMPEG_PATH || (ffmpegStatic as unknown as string) || "ffmpeg";

function ffmpeg(args: string[], opts: { stdout?: boolean } = {}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegBin(), ["-hide_banner", "-loglevel", "error", ...args]);
    const out: Buffer[] = [];
    let err = "";
    p.stdout.on("data", (d) => { if (opts.stdout) out.push(d); });
    p.stderr.on("data", (d) => { err += d; });
    p.on("error", reject);
    p.on("close", (code) => code === 0 ? resolve(Buffer.concat(out)) : reject(new Error(`ffmpeg failed (${code}): ${err.slice(-600)}`)));
  });
}

/** 16-bit mono WAV from float samples. */
function wav(samples: Float32Array): Buffer {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write("WAVE", 8);
  b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  return b;
}

const png = async (c: Carousel, n: number, photo: string | null, part: "text" | "bg") => Buffer.from(await renderSlide(c, n, photo, part).arrayBuffer());

/** Renders the reel and stores it; returns the blob path. useVideo false = the hook photo instead of the video. */
export async function renderReel(c: Carousel, useVideo: boolean, onStage: (s: string) => Promise<void> | void = () => {},
  io: { read: (p: string) => Promise<Buffer>; write: (p: string, b: Buffer, type: string) => Promise<unknown> } = { read: readBlob, write: writeBlob }): Promise<{ path: string; type: string }> {
  const readBlob = io.read;
  const r = c.reel;
  if (!r?.narration?.length) throw new Error("The voiceover isn't ready.");
  const n = c.slides.length + 1;
  const dir = await mkdtemp(join(tmpdir(), "creel-"));
  try {
    // Voice: decode each clip and cut it into one piece per slide at the pauses.
    await onStage("voice");
    const pieces: { data: Float32Array; from: number; to: number }[] = new Array(n);
    for (const [k, x] of r.narration.entries()) {
      const f = join(dir, `v${k}.mp3`);
      await writeFile(f, await readBlob(x.path));
      const raw = await ffmpeg(["-i", f, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "pipe:1"], { stdout: true });
      const data = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength - (raw.byteLength % 4)));
      const lines = Array.isArray(x.lines) ? x.lines : [""];
      splitClip(data, RATE, lines).forEach(([a, b], j) => {
        if (x.n + j < n) pieces[x.n + j] = { data, from: Math.floor(a * RATE), to: Math.min(data.length, Math.ceil((b + 0.05) * RATE)) };
      });
    }
    if (pieces.some((p) => !p)) throw new Error("The voiceover doesn't cover every slide. Click Generate reel again to record it.");

    // Timeline: each part lasts as long as its voice plus short pauses; the hook at least the video's length.
    const durs = pieces.map((p, i) => Math.max(i === 0 ? HOOK_SECONDS : 3, LEAD + (p.to - p.from) / RATE + TAIL));
    const starts = durs.map((_, i) => durs.slice(0, i).reduce((s, d) => s + d, 0));
    const total = starts[n - 1] + durs[n - 1];
    const audio = new Float32Array(Math.ceil((total + 0.2) * RATE));
    pieces.forEach((p, i) => audio.set(p.data.subarray(p.from, p.to), Math.round((starts[i] + LEAD) * RATE)));
    await writeFile(join(dir, "voice.wav"), wav(audio));

    // Frames.
    await onStage("frames");
    await writeFile(join(dir, "s0.png"), await png(c, 0, null, "text"));
    for (let i = 1; i < n; i++) await writeFile(join(dir, `s${i}.png`), await png(c, i, null, "text"));
    const video = useVideo && r.video ? r.video.path : null;
    if (video) await writeFile(join(dir, "hook.mp4"), await readBlob(video));
    else {
      let photo: string | null = null;
      if (c.image) {
        const buf = await readBlob(c.image).catch(() => null);
        if (buf) photo = `data:${buf[0] === 0xff && buf[1] === 0xd8 ? "image/jpeg" : "image/png"};base64,${buf.toString("base64")}`;
      }
      await writeFile(join(dir, "bg.png"), await png(c, 0, photo, "bg"));
    }

    // Each part runs FADE longer than its slot (except the last) so the cross-fade into the next one keeps the timing.
    const len = (i: number) => (durs[i] + (i < n - 1 ? FADE : 0)).toFixed(3);
    const args: string[] = [];
    if (video) args.push("-stream_loop", "-1", "-t", len(0), "-i", join(dir, "hook.mp4"));
    else args.push("-loop", "1", "-framerate", String(FPS), "-t", len(0), "-i", join(dir, "bg.png"));
    args.push("-loop", "1", "-framerate", String(FPS), "-t", len(0), "-i", join(dir, "s0.png"));
    for (let i = 1; i < n; i++) args.push("-loop", "1", "-framerate", String(FPS), "-t", len(i), "-i", join(dir, `s${i}.png`));
    args.push("-i", join(dir, "voice.wav"));
    const norm = `fps=${FPS},format=yuv420p,setsar=1,settb=AVTB`;
    const f: string[] = [];
    f.push(video
      ? `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS}[bg]`
      : `[0:v]scale=w='${W}*(1+0.06*t/${durs[0].toFixed(3)})':h=-2:eval=frame,crop=${W}:${H},fps=${FPS}[bg]`); // slow push-in on the photo
    f.push(`[bg][1:v]overlay=0:0:format=auto,${norm}[p0]`);
    for (let i = 1; i < n; i++) f.push(`[${i + 1}:v]scale=${W}:${H},${norm}[p${i}]`);
    let last = "p0";
    for (let i = 1; i < n; i++) {
      const out = i === n - 1 ? "vout" : `x${i}`;
      f.push(`[${last}][p${i}]xfade=transition=fade:duration=${FADE}:offset=${starts[i].toFixed(3)}[${out}]`);
      last = out;
    }
    if (n === 1) f.push(`[p0]null[vout]`);
    const outFile = join(dir, "reel.mp4");
    await onStage("encode");
    await ffmpeg([...args, "-filter_complex", f.join(";"), "-map", "[vout]", "-map", `${n + 1}:a`,
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(FPS),
      "-c:a", "aac", "-b:a", "160k", "-t", total.toFixed(3), "-movflags", "+faststart", "-y", outFile]);

    await onStage("upload");
    const path = `studio/carousels/media/${c.id}-${Date.now().toString(36)}r.mp4`;
    await io.write(path, await readFile(outFile), "video/mp4");
    return { path, type: "video/mp4" };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
