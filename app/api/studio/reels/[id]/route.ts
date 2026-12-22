import { NextResponse } from "next/server";
import { readBlob } from "@/lib/blob";
import { costScope } from "@/lib/costs";
import { cleanOverlay, placeOverlays, reviseOverlay, reviseScript, scriptText, tidy, transcribe, type Beat, type Overlay, type Reel } from "@/lib/reel";
import { illustrate } from "@/lib/reelIllustrate";
import { cleanHook, hookPicture, reviseHook, writeHooks } from "@/lib/reelHookWrite";
import { approveForRecording, recordingForReel, withdrawRecording } from "@/lib/recordings";
import { REEL_MEDIA, deleteReel, getReel, saveReel, saveReelImage } from "@/lib/reelStore";
import { recordReelInLibrary, removeFromLibrary } from "@/lib/studioLibrary";

export const runtime = "nodejs";
export const maxDuration = 300;

const t = (v: unknown, max: number) => String(v ?? "").slice(0, max);
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const r = await getReel(params.id);
  return r ? NextResponse.json(r) : NextResponse.json({ error: "Not found." }, { status: 404 });
}

// Saves edits. { library: true } also puts it in the content library as an Info Reel (Founder Led).
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const r = await getReel(params.id);
  if (!r) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  if (typeof b.title === "string") r.title = t(b.title, 200);
  if (typeof b.caption === "string") r.caption = t(b.caption, 3000);
  if (Array.isArray(b.hashtags)) r.hashtags = b.hashtags.map((h: unknown) => t(h, 60).replace(/^#/, "").replace(/\s+/g, "")).filter(Boolean).slice(0, 30);
  if (Array.isArray(b.beats)) r.beats = b.beats.slice(0, 60).map((x: any, i: number): Beat => ({ text: t(x?.text, 1000), visual: x?.visual && typeof x.visual.kind === "string" ? x.visual : r.beats[i]?.visual })).filter((x: Beat) => x.text.trim() && x.visual);
  const mine = (p: unknown) => typeof p === "string" && REEL_MEDIA.exec(p)?.[1] === r.id;
  if (b.video && mine(b.video.path)) {
    r.video = { path: b.video.path, name: t(b.video.name, 200), type: t(b.video.type, 60), duration: Number(b.video.duration) || 0, width: Number(b.video.width) || 0, height: Number(b.video.height) || 0 };
    r.transcript = null; r.export = null;
  }
  if (b.audio !== undefined) r.audio = mine(b.audio) ? b.audio : null;
  if (b.export && mine(b.export.path)) r.export = { path: b.export.path, type: t(b.export.type, 60), made: new Date().toISOString() };
  if (Array.isArray(b.overlays)) {
    const old = new Map(r.overlays.map((o) => [o.id, o]));
    r.overlays = tidy(b.overlays.slice(0, 40).map((o: any) => {
      const prev = old.get(o?.id);
      const c = cleanOverlay(o, prev);
      if (c.kind === "illustration" && typeof o.image === "string" && o.image.startsWith(`studio/reels/images/${r.id}-`)) c.image = o.image;
      if (prev?.image_error && !c.image) c.image_error = prev.image_error;
      return c;
    }), r.video?.duration ?? 600);
    r.export = null; // overlays changed, so the rendered video is out of date
  }
  if (b.hook !== undefined) {
    r.hook = cleanHook(b.hook, r);
    r.export = null;
  }
  if (b.library) r.saved_at = new Date().toISOString();
  r.updated = new Date().toISOString();
  await saveReel(r);
  const db_status = r.saved_at ? await recordReelInLibrary(r) : null;
  return NextResponse.json({ ...r, db_status });
}

// Actions: hook-ideas · hook-revise {instruction} · hook-image {slot, upload?: JPEG data URL} · revise-script {instruction} · transcribe · place · revise-overlay {overlayId?, at, instruction} · image {overlayId}
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const r = await getReel(params.id);
  if (!r) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  // Recording app: approve the script for recording / withdraw it / check how the recording is going.
  if (b.action === "recording" || b.action === "approve-recording" || b.action === "withdraw-recording") {
    try {
      if (b.action === "approve-recording") {
        if (!r.beats.some((x) => x.text.trim())) return NextResponse.json({ error: "Write the transcript first." }, { status: 400 });
        await approveForRecording(r);
      }
      if (b.action === "withdraw-recording") await withdrawRecording(r.id);
      const rec = await recordingForReel(r.id);
      return NextResponse.json({ recording: rec && rec.status !== "withdrawn" ? rec : null, script_changed: !!rec && rec.script !== scriptText(r) });
    } catch (e: any) {
      return NextResponse.json({ error: String(e.message ?? e).slice(0, 300) }, { status: e?.code === "not_configured" ? 503 : 500 });
    }
  }
  return costScope({ ref: r.id, label: r.topic.slice(0, 60) }, async () => {
    try {
      if (String(b.action).startsWith("hook-")) {
        const saved = await hookAction(r, b);
        if (!saved) return NextResponse.json({ error: "Choose a hook style first." }, { status: 400 });
        if (saved.saved_at) await recordReelInLibrary(saved);
        return NextResponse.json(saved);
      }
      if (b.action === "revise-script") {
        const instruction = t(b.instruction, 2000).trim();
        if (!instruction) return NextResponse.json({ error: "Say what to change." }, { status: 400 });
        Object.assign(r, await reviseScript(r, instruction));
      } else if (b.action === "transcribe") {
        if (!r.video) return NextResponse.json({ error: "Upload the video first." }, { status: 400 });
        const wav = r.audio ? await readBlob(r.audio).catch(() => null) : null;
        const tr = wav ? await transcribe(wav, r.video.duration, scriptText(r)) : await transcribe(Buffer.alloc(0), r.video.duration, scriptText(r));
        r.transcript = { text: tr.text, segments: tr.segments, model: tr.model };
      } else if (b.action === "place") {
        r.overlays = await placeOverlays(r);
        await illustrate(r);
        r.export = null;
      } else if (b.action === "revise-overlay") {
        const instruction = t(b.instruction, 2000).trim();
        if (!instruction) return NextResponse.json({ error: "Say what to change." }, { status: 400 });
        const o = r.overlays.find((x) => x.id === b.overlayId) ?? null;
        const next: Overlay = await reviseOverlay(r, o, Number(b.at) || 0, instruction);
        r.overlays = tidy(o ? r.overlays.map((x) => (x.id === o.id ? next : x)) : [...r.overlays, next], r.video?.duration ?? 600);
        if (next.kind === "illustration" && !next.image) await illustrate(r, next.id);
        r.export = null;
      } else if (b.action === "image") {
        const o = r.overlays.find((x) => x.id === b.overlayId);
        if (!o || o.kind !== "illustration") return NextResponse.json({ error: "Not an illustration." }, { status: 400 });
        if (typeof b.image_prompt === "string" && b.image_prompt.trim()) o.image_prompt = t(b.image_prompt, 2000);
        await illustrate(r, o.id);
        r.export = null;
      } else {
        return NextResponse.json({ error: "Unknown action." }, { status: 400 });
      }
    } catch (e: any) {
      console.error(`Reel ${b.action} failed:`, e);
      return NextResponse.json({ error: String(e.message ?? e).slice(0, 400) }, { status: 500 });
    }
    r.updated = new Date().toISOString();
    await saveReel(r);
    if (r.saved_at) await recordReelInLibrary(r);
    return NextResponse.json(r);
  });
}

/** Hook actions take a while, so the reel is read again before saving to keep edits made meanwhile. */
async function hookAction(r: Reel, b: any): Promise<Reel | null> {
  let change: (x: Reel) => void;
  if (b.action === "hook-ideas") {
    const ideas = await writeHooks(r);
    change = (x) => { x.hook_ideas = ideas; };
  } else {
    if (!r.hook) return null;
    if (b.action === "hook-revise") {
      const instruction = t(b.instruction, 2000).trim();
      if (!instruction) throw new Error("Say what to change.");
      const next = await reviseHook(r, r.hook, instruction);
      change = (x) => { x.hook = next; x.export = null; };
    } else if (b.action === "hook-image") {
      const slot = b.slot === "b" ? "b" : "a";
      let path: string;
      if (b.upload !== undefined) {
        const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.upload));
        const buf = m && Buffer.from(m[1], "base64");
        if (!buf || buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error("That picture couldn't be read.");
        path = await saveReelImage(r.id, `hook${slot}`, buf);
      } else {
        const prompt = slot === "b" ? r.hook.image_prompt_b : r.hook.image_prompt;
        if (!prompt) throw new Error("Describe the picture first.");
        path = await hookPicture(r, slot, prompt);
      }
      change = (x) => { if (x.hook) x.hook[slot === "b" ? "image_b" : "image"] = path; x.export = null; };
    } else throw new Error("Unknown action.");
  }
  const fresh = (await getReel(r.id)) ?? r;
  change(fresh);
  fresh.updated = new Date().toISOString();
  await saveReel(fresh);
  return fresh;
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const r = await getReel(params.id);
  if (!r) return NextResponse.json({ error: "Not found." }, { status: 404 });
  await deleteReel(r);
  await removeFromLibrary(r.id);
  return NextResponse.json({ ok: true });
}
