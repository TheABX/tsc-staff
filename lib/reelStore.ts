// Info reels in private Blob: studio/reels/<id>.json, the uploaded video, audio and exports under studio/reels/media/,
// overlay illustrations under studio/reels/images/.
import { del } from "@vercel/blob";
import { listAll, readBlob, writeBlob } from "@/lib/blob";
import type { Reel } from "@/lib/reel";

export const REEL_ID = /^reel-[a-z0-9-]{8,64}$/;
const path = (id: string) => `studio/reels/${id}.json`;
/** Paths the browser may upload to for a reel. */
export const REEL_MEDIA = /^studio\/reels\/media\/(reel-[a-z0-9-]{8,64})-[a-z0-9]+\.(mp4|mov|m4v|webm|wav)$/;

export const newReelId = () => `reel-${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 10)}`;

export async function getReel(id: string): Promise<Reel | null> {
  if (!REEL_ID.test(id)) return null;
  try { return JSON.parse((await readBlob(path(id))).toString("utf8")); } catch { return null; }
}

export async function saveReel(r: Reel) {
  await writeBlob(path(r.id), JSON.stringify(r), "application/json");
}

export async function saveReelImage(id: string, overlayId: string, png: Buffer): Promise<string> {
  const p = `studio/reels/images/${id}-${overlayId}-${Date.now().toString(36)}.png`;
  await writeBlob(p, png, "image/png");
  return p;
}

export async function listReels(): Promise<Reel[]> {
  const blobs = (await listAll("studio/reels/")).filter((b) => /^studio\/reels\/reel-[^/]+\.json$/.test(b.pathname));
  const all = await Promise.all(blobs.map(async (b) => {
    try { return JSON.parse((await readBlob(b.pathname)).toString("utf8")) as Reel; } catch { return null; }
  }));
  return all.filter((r): r is Reel => !!r).sort((a, b) => b.created.localeCompare(a.created));
}

export async function deleteReel(r: Reel) {
  const media = (await listAll(`studio/reels/media/${r.id}-`)).map((b) => b.pathname);
  const images = (await listAll(`studio/reels/images/${r.id}-`)).map((b) => b.pathname);
  await del([path(r.id), ...media, ...images]);
}
