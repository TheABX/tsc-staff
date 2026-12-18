import type { Reel } from "@/lib/reel";
import { saveReelImage } from "@/lib/reelStore";
import { generateImage } from "@/lib/studio";

const ILLUSTRATION = "Landscape 4:3 framing. A clean, simple, high-contrast image on a dark background that explains the idea at a glance.";

/** Makes the picture for every illustration overlay that has none (or only the one given). */
export async function illustrate(r: Reel, only?: string) {
  await Promise.all(r.overlays.filter((o) => o.kind === "illustration" && o.image_prompt && (only ? o.id === only : !o.image)).map(async (o) => {
    try {
      o.image = await saveReelImage(r.id, o.id, await generateImage(o.image_prompt, ILLUSTRATION, "Overlay illustration"));
      delete o.image_error;
    } catch (e: any) {
      o.image_error = String(e.message ?? e).slice(0, 300);
    }
  }));
}
