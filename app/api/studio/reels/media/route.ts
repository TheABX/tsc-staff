import { get } from "@vercel/blob";
import { REEL_MEDIA } from "@/lib/reelStore";
import { CAROUSEL_MEDIA } from "@/lib/carouselReel";

export const runtime = "nodejs";

const CHUNK = 4 * 1024 * 1024; // stay under the function response limit; video players ask for the next range

// Streams a private reel video (info reels and Carousel Reels: hook clip, voice clips, rendered reel) to the logged-in staff member, with byte ranges so it can be scrubbed.
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams.get("p") ?? "";
  if (!REEL_MEDIA.test(p) && !CAROUSEL_MEDIA.test(p)) return new Response("Not found", { status: 404 });
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") ?? "");
  const from = m ? Number(m[1]) : 0;
  const to = m && m[2] ? Math.min(Number(m[2]), from + CHUNK - 1) : from + CHUNK - 1;
  const res = await get(p, { access: "private", headers: { range: `bytes=${from}-${to}` } }).catch(() => null);
  if (!res || res.statusCode !== 200) return new Response("Not found", { status: 404 });
  const cr = res.headers.get("content-range");
  const h: Record<string, string> = {
    "Content-Type": res.headers.get("content-type") || "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
  };
  const len = res.headers.get("content-length");
  if (len) h["Content-Length"] = len;
  if (cr) h["Content-Range"] = cr;
  if (new URL(req.url).searchParams.get("dl")) h["Content-Disposition"] = `attachment; filename="${p.split("/").pop()}"`;
  return new Response(res.stream, { status: cr ? 206 : 200, headers: h });
}
