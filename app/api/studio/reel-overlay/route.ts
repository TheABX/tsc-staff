import { readBlob } from "@/lib/blob";
import { renderOverlay } from "@/lib/reelOverlay";
import { getReel } from "@/lib/reelStore";

export const runtime = "nodejs";

// GET ?id=<reel>&o=<overlay id> → 960×720 PNG of that overlay card.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const r = await getReel(u.searchParams.get("id") ?? "");
  const o = r?.overlays.find((x) => x.id === u.searchParams.get("o"));
  if (!r || !o) return new Response("Not found", { status: 404 });
  let photo: string | null = null;
  if (o.kind === "illustration" && o.image) {
    try {
      const buf = await readBlob(o.image);
      photo = `data:${buf[0] === 0xff && buf[1] === 0xd8 ? "image/jpeg" : "image/png"};base64,${buf.toString("base64")}`;
    } catch { photo = null; }
  }
  const png = await renderOverlay(o, photo).arrayBuffer();
  return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "private, max-age=600" } });
}
