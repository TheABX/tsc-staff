import { get } from "@vercel/blob";

export const runtime = "nodejs";

// Streams a private report, training program or original uploaded screenshot to the logged-in staff member.
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams.get("p") ?? "";
  if (!(p.startsWith("reports/") || p.startsWith("uploads/") || p.startsWith("programs/")) || p.includes("..")) return new Response("Not found", { status: 404 });
  const res = await get(p, { access: "private" });
  if (!res || res.statusCode !== 200) return new Response("Not found", { status: 404 });
  return new Response(res.stream, {
    headers: {
      "Content-Type": res.blob.contentType,
      "Content-Disposition": `inline; filename="${p.split("/").slice(-2).join("_")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
