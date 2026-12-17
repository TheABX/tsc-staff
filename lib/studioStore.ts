// Creative Studio storage: private Blob under studio/carousels/<id>.json and studio/images/<id>-<n>.png.
import { del } from "@vercel/blob";
import { listAll, readBlob, writeBlob } from "@/lib/blob";
import type { Carousel } from "@/lib/studio";

export const CAROUSEL_ID = /^[a-z0-9-]{8,64}$/;
const path = (id: string) => `studio/carousels/${id}.json`;

export const newCarouselId = () => `${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 10)}`;

export async function getCarousel(id: string): Promise<Carousel | null> {
  if (!CAROUSEL_ID.test(id)) return null;
  try { return JSON.parse((await readBlob(path(id))).toString("utf8")); } catch { return null; }
}

export async function saveCarousel(c: Carousel) {
  await writeBlob(path(c.id), JSON.stringify(c), "application/json");
}

/** Saves a new hook photo; a fresh name each time so cached slide previews refresh. */
export async function saveImage(id: string, png: Buffer): Promise<string> {
  const p = `studio/images/${id}-${Date.now().toString(36)}.png`;
  await writeBlob(p, png, "image/png");
  return p;
}

export async function listCarousels(): Promise<Carousel[]> {
  const blobs = (await listAll("studio/carousels/")).filter((b) => /^studio\/carousels\/[^/]+\.json$/.test(b.pathname));
  const all = await Promise.all(blobs.map(async (b) => {
    try { return JSON.parse((await readBlob(b.pathname)).toString("utf8")) as Carousel; } catch { return null; }
  }));
  return all.filter((c): c is Carousel => !!c).sort((a, b) => b.created.localeCompare(a.created));
}

export async function deleteCarousel(c: Carousel) {
  const media = (await listAll(`studio/carousels/media/${c.id}-`)).map((b) => b.pathname); // reel video, voice clips, rendered reel
  await del([path(c.id), ...(c.image ? [c.image] : []), ...media]);
}
