import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { CATEGORIES, generateImage, type Carousel } from "@/lib/studio";
import { costScope } from "@/lib/costs";
import { recordCarouselReelInLibrary, recordInLibrary, removeFromLibrary } from "@/lib/studioLibrary";
import { CAROUSEL_MEDIA, DEFAULT_VOICE, VOICES, makeNarration, saveHookVideo, startHookVideo, writeReelPlan, type CarouselReel } from "@/lib/carouselReel";
import { STALE_MS, advanceVideo, kickReelWorker } from "@/lib/reelJob";
import { deleteCarousel, getCarousel, saveCarousel, saveImage } from "@/lib/studioStore";

export const runtime = "nodejs";
export const maxDuration = 300;

const t = (v: unknown, n: number) => String(v ?? "").slice(0, n);

const blankReel = (): CarouselReel => ({ voice: DEFAULT_VOICE, video_prompt: "", script: [], narration: [] });
/** Takes the reel settings staff can edit (voice, video prompt, voiceover lines). */
function applyReelEdits(c: Carousel, b: any) {
  const r = c.reel ?? blankReel();
  if (typeof b?.voice === "string" && VOICES.some((v) => v.id === b.voice)) r.voice = b.voice;
  if (typeof b?.video_prompt === "string") r.video_prompt = t(b.video_prompt, 2000);
  if (Array.isArray(b?.script)) r.script = b.script.slice(0, 11).map((x: unknown) => t(x, 600));
  c.reel = r;
  return r;
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  return c ? NextResponse.json(c) : NextResponse.json({ error: "Not found." }, { status: 404 });
}

// Saves staff edits to the text. { library: true, category } also saves the post to the content library.
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  if (!c) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  if (b.hook) c.hook = { title: t(b.hook.title, 200), sub: t(b.hook.sub, 300) };
  if (Array.isArray(b.slides)) c.slides = b.slides.slice(0, 10).map((s: any) => ({ heading: t(s?.heading, 200), body: t(s?.body, 800) }));
  if (typeof b.caption === "string") c.caption = t(b.caption, 3000);
  if (Array.isArray(b.hashtags)) c.hashtags = b.hashtags.map((h: unknown) => t(h, 60).replace(/^#/, "").replace(/\s+/g, "")).filter(Boolean).slice(0, 30);
  if (typeof b.image_prompt === "string") c.image_prompt = t(b.image_prompt, 2000);
  if (b.reel) applyReelEdits(c, b.reel);
  if (b.reel_export && CAROUSEL_MEDIA.test(String(b.reel_export.path)) && CAROUSEL_MEDIA.exec(b.reel_export.path)![1] === c.id) {
    const r = applyReelEdits(c, {});
    const old = r.export?.path;
    r.export = { path: b.reel_export.path, type: t(b.reel_export.type, 60) || "video/mp4", made: new Date().toISOString() };
    if (old && old !== r.export.path) await del(old).catch(() => {});
  }
  if (b.reel_library && c.reel?.export) c.reel.saved_at = c.reel.saved_at ?? new Date().toISOString();
  if (b.library) {
    c.category = CATEGORIES.some((x) => x.slug === b.category) ? b.category : c.category ?? c.scope;
    c.saved_at = c.saved_at ?? new Date().toISOString();
  }
  c.updated = new Date().toISOString();
  await saveCarousel(c);
  const db_status = c.saved_at ? await recordInLibrary(c) : null;
  const reel_db_status = c.reel?.saved_at ? await recordCarouselReelInLibrary(c) : null;
  return NextResponse.json({ ...c, db_status, reel_db_status });
}

// { action: "image" } makes a new hook photo from the (possibly edited) image prompt.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  if (!c) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  const scoped = <T,>(fn: () => Promise<T>) => costScope({ ref: c.id, label: c.topic.slice(0, 60) }, fn);
  const done = async () => { c.updated = new Date().toISOString(); await saveCarousel(c); return NextResponse.json(c); };
  const origin = new URL(req.url).origin;
  const startRender = async (useVideo: boolean) => {
    const now = new Date().toISOString();
    c.reel!.render = { state: "waiting", use_video: useVideo, started: now, beat: now };
    c.updated = now;
    await saveCarousel(c);
    try { await kickReelWorker(origin, c.id); }
    catch (e: any) { c.reel!.render = { ...c.reel!.render!, state: "error", error: e.message }; await saveCarousel(c); }
    return NextResponse.json(c);
  };

  // Carousel Reel · Claude writes the hook video prompt and the presenter-style voiceover.
  if (b.action === "reel-plan") {
    const r = applyReelEdits(c, b);
    try {
      const plan = await scoped(() => writeReelPlan(c));
      r.video_prompt = plan.video_prompt; r.script = plan.script;
    } catch (e: any) { return NextResponse.json({ error: `Couldn't write the voiceover: ${String(e.message ?? e).slice(0, 300)}` }, { status: 502 }); }
    return done();
  }
  // Makes the voice clips (only those that changed) and starts the hook video job (unless the prompt is unchanged).
  if (b.action === "reel-start") {
    const r = applyReelEdits(c, b);
    if (!r.video_prompt.trim()) return NextResponse.json({ error: "Write the hook video prompt first." }, { status: 400 });
    const wantVideo = b.new_video || !(r.video && r.video.prompt === r.video_prompt) && !(r.video_job && r.video_job.prompt === r.video_prompt);
    await scoped(() => Promise.all([
      makeNarration(c, r.voice, r.script, r.narration).then((n) => { r.narration = n; delete r.narration_error; })
        .catch((e) => { console.error("Reel voiceover failed:", e); r.narration_error = String(e.message ?? e).slice(0, 500); }),
      wantVideo ? startHookVideo(r.video_prompt).then(async (x) => {
        delete r.video_error;
        if ("video" in x) { r.video = await saveHookVideo(c, x.video, x.model, r.video_prompt); r.video_job = null; }
        else r.video_job = { operation: x.operation, model: x.model, prompt: r.video_prompt, started: new Date().toISOString() };
      }).catch((e) => { console.error("Reel hook video failed:", e); r.video_error = String(e.message ?? e).slice(0, 600); r.video_job = null; }) : Promise.resolve(),
    ]));
    // The rest (waiting for the video, rendering, saving to the library) runs on the server; the page can be closed.
    if (!r.narration_error) return startRender(r.video || r.video_job ? true : false);
    return done();
  }
  // Renders again from the existing voiceover and video (use_video false: the hook photo instead).
  if (b.action === "reel-render") {
    const r = c.reel;
    if (!r?.narration?.length) return NextResponse.json({ error: "Record the voiceover first: click Generate reel." }, { status: 400 });
    return startRender(b.use_video !== false && !!(r.video || r.video_job));
  }
  // The page asks how it's going. Restarts a background run that has gone quiet.
  if (b.action === "reel-status") {
    const r = c.reel;
    const job = r?.render;
    if (job && (job.state === "waiting" || job.state === "rendering") && Date.now() - Date.parse(job.beat) > STALE_MS) {
      job.beat = new Date().toISOString();
      await saveCarousel(c);
      await kickReelWorker(origin, c.id).catch((e) => console.error("Reel worker restart failed:", e));
    } else if (r?.video_job && !(job && (job.state === "waiting" || job.state === "rendering"))) {
      if (await advanceVideo(c)) return done();
    }
    return NextResponse.json(c);
  }
  if (b.action !== "image") return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  if (typeof b.image_prompt === "string" && b.image_prompt.trim()) c.image_prompt = t(b.image_prompt, 2000);
  try {
    const old = c.image;
    c.image = await saveImage(c.id, await costScope({ ref: c.id, label: c.topic.slice(0, 60) }, () => generateImage(c.image_prompt)));
    delete c.image_error;
    if (old) await del(old).catch(() => {});
  } catch (e: any) {
    c.image_error = String(e.message ?? e).slice(0, 400);
  }
  c.updated = new Date().toISOString();
  await saveCarousel(c);
  if (c.saved_at) await recordInLibrary(c);
  return NextResponse.json(c);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  if (!c) return NextResponse.json({ error: "Not found." }, { status: 404 });
  await deleteCarousel(c);
  await removeFromLibrary(c.id);
  await removeFromLibrary(`${c.id}-reel`);
  return NextResponse.json({ ok: true });
}
