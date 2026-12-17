// Background job that finishes a Carousel Reel on the server: waits for the hook video, renders, saves to the library.
// Runs in /api/studio/reel-worker (waitUntil), so the staff member can close the page. A run gives up after ~4 minutes
// and hands over to a fresh run; the page's status check restarts a run whose heartbeat has stopped.
import { del } from "@vercel/blob";
import { costScope } from "@/lib/costs";
import { checkHookVideo, saveHookVideo, type ReelRender } from "@/lib/carouselReel";
import { renderReel } from "@/lib/reelRender";
import type { Carousel } from "@/lib/studio";
import { recordCarouselReelInLibrary } from "@/lib/studioLibrary";
import { getCarousel, saveCarousel } from "@/lib/studioStore";

const BUDGET_MS = 230_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const STALE_MS = 90_000;

/** Starts a worker run for this carousel (returns as soon as the worker has accepted it). */
export async function kickReelWorker(origin: string, id: string) {
  const auth = Buffer.from(`${process.env.STAFF_USERNAME ?? ""}:${process.env.STAFF_PASSWORD ?? ""}`).toString("base64");
  const res = await fetch(`${origin}/api/studio/reel-worker`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error(`The background render couldn't start (${res.status}).`);
}

/** Checks the hook video job once; stores the clip when it's ready. Returns true once there's no job left. */
export async function advanceVideo(c: Carousel): Promise<boolean> {
  const r = c.reel;
  if (!r?.video_job) return true;
  try {
    const video = await checkHookVideo(r.video_job);
    if (!video) return false;
    const job = r.video_job;
    const old = r.video?.path;
    r.video = await costScope({ ref: c.id, label: c.topic.slice(0, 60) }, () => saveHookVideo(c, video, job.model, job.prompt));
    r.video_job = null; delete r.video_error;
    if (old) await del(old).catch(() => {});
  } catch (e: any) {
    console.error("Reel hook video failed:", e);
    r.video_error = String(e.message ?? e).slice(0, 600); r.video_job = null;
  }
  return true;
}

async function setRender(c: Carousel, patch: Partial<ReelRender>) {
  const r = c.reel!;
  r.render = { ...(r.render as ReelRender), ...patch, beat: new Date().toISOString() };
  c.updated = new Date().toISOString();
  await saveCarousel(c);
}

export async function runReelWorker(origin: string, id: string) {
  const t0 = Date.now();
  for (;;) {
    const c = await getCarousel(id);
    const job = c?.reel?.render;
    if (!c || !job || job.state === "done" || job.state === "error") return;
    if (c.reel!.narration_error) return setRender(c, { state: "error", error: `The voiceover couldn't be made: ${c.reel!.narration_error}` });

    if (c.reel!.video_job) {
      const done = await advanceVideo(c);
      await setRender(c, { state: "waiting" });
      if (!done) {
        if (Date.now() - t0 > BUDGET_MS) return kickReelWorker(origin, id).catch((e) => setRender(c, { state: "error", error: e.message }));
        await sleep(6000);
        continue;
      }
    }
    // The hook video failed: use the hook photo rather than stop.
    const useVideo = job.use_video && !!c.reel!.video;
    if (Date.now() - t0 > 60_000) return kickReelWorker(origin, id).catch((e) => setRender(c, { state: "error", error: e.message })); // fresh run for the render
    try {
      await setRender(c, { state: "rendering", stage: "voice" });
      const out = await costScope({ ref: c.id, label: c.topic.slice(0, 60) }, () =>
        renderReel(c, useVideo, (stage) => setRender(c, { state: "rendering", stage })));
      const fresh = (await getCarousel(id)) ?? c;
      const r = fresh.reel!;
      const old = r.export?.path;
      r.export = { path: out.path, type: out.type, made: new Date().toISOString() };
      r.saved_at = r.saved_at ?? new Date().toISOString();
      r.render = { ...(r.render as ReelRender), state: "done", stage: undefined, used_photo: !useVideo, beat: new Date().toISOString() };
      fresh.updated = new Date().toISOString();
      await saveCarousel(fresh);
      if (old && old !== out.path) await del(old).catch(() => {});
      await recordCarouselReelInLibrary(fresh);
    } catch (e: any) {
      console.error("Reel render failed:", e);
      const fresh = (await getCarousel(id)) ?? c;
      await setRender(fresh, { state: "error", error: String(e.message ?? e).slice(0, 600) });
    }
    return;
  }
}
