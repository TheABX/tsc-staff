import { getInfographic } from "@/lib/infographic";
import { renderInfographic } from "@/lib/infographicRender";

export const runtime = "nodejs";

// GET ?id=<infographic> → the 1080×1350 PNG. &dl=1 downloads it.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const g = await getInfographic(u.searchParams.get("id") ?? "");
  if (!g) return new Response("Not found", { status: 404 });
  const png = await renderInfographic(g).arrayBuffer();
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, no-store",
      ...(u.searchParams.get("dl") ? { "Content-Disposition": `attachment; filename="${g.id}.png"` } : {}),
    },
  });
}
