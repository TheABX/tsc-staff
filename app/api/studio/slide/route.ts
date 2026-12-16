import { readBlob } from "@/lib/blob";
import { renderSlide } from "@/lib/studioSlide";
import { getCarousel } from "@/lib/studioStore";

export const runtime = "nodejs";

// GET ?id=<carousel>&n=<0..> → PNG of that slide. &dl=1 downloads it.
// &reel=text|bg → the 1080×1920 reel frame (hook: text layer on transparent, or the photo alone).
export async function GET(req: Request) {
  const u = new URL(req.url);
  const c = await getCarousel(u.searchParams.get("id") ?? "");
  const n = Number(u.searchParams.get("n"));
  if (!c || !Number.isInteger(n) || n < 0 || n > c.slides.length) return new Response("Not found", { status: 404 });
  const rp = u.searchParams.get("reel");
  const reel = rp === "text" || rp === "bg" ? rp : rp ? "text" : undefined;
  let photo: string | null = null;
  if (n === 0 && c.image && reel !== "text") {
    try {
      const buf = await readBlob(c.image);
      const mime = buf[0] === 0xff && buf[1] === 0xd8 ? "image/jpeg" : "image/png"; // models return PNG or JPEG
      photo = `data:${mime};base64,${buf.toString("base64")}`;
    } catch { photo = null; }
  }
  const img = renderSlide(c, n, photo, reel);
  const png = await img.arrayBuffer();
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, no-store",
      ...(u.searchParams.get("dl") ? { "Content-Disposition": `attachment; filename="${c.id}_${String(n + 1).padStart(2, "0")}.png"` } : {}),
    },
  });
}
