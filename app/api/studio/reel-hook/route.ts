import { readBlob } from "@/lib/blob";
import { hookFor, isHookStyle } from "@/lib/hookStyles";
import { renderHook } from "@/lib/reelHook";
import { getReel } from "@/lib/reelStore";

export const runtime = "nodejs";

const photo = async (p: string | null) => {
  if (!p) return null;
  const buf = await readBlob(p).catch(() => null);
  return buf && `data:${buf[0] === 0xff && buf[1] === 0xd8 ? "image/jpeg" : "image/png"};base64,${buf.toString("base64")}`;
};

// GET ?id=<reel> → the reel's hook as a transparent 1080×1920 PNG. &style=<style> is a small preview of that style in the reel's words.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const r = await getReel(u.searchParams.get("id") ?? "");
  const style = u.searchParams.get("style");
  const h = !r ? null : isHookStyle(style) ? hookFor(r, style) : r.hook;
  if (!h) return new Response("Not found", { status: 404 });
  const png = await renderHook(h, await photo(h.image), await photo(h.image_b), isHookStyle(style) ? 0.25 : 1).arrayBuffer();
  return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "private, max-age=600" } });
}
