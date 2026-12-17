import { NextResponse } from "next/server";
import { planPosts } from "@/lib/studioPlan";

export const runtime = "nodejs";
export const maxDuration = 120;

// Plans a varied batch of posts (carousels, or infographics with kind "infographic"): audience, topic and angle each.
// The client then writes each one with POST /api/studio/carousels or /api/studio/infographics.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  try {
    const posts = await planPosts({ kind: b.kind === "infographic" ? "infographic" : "carousel", scope: String(b.scope ?? "general"), n: Math.max(2, Number(b.n) || 4), angle: String(b.angle ?? "").slice(0, 1000) });
    return NextResponse.json({ posts });
  } catch (e: any) {
    console.error("Batch plan failed:", e);
    return NextResponse.json({ error: `Couldn't plan the batch: ${e.message ?? e}` }, { status: 500 });
  }
}
