import { NextResponse } from "next/server";
import { waitUntil } from "@vercel/functions";
import { runReelWorker } from "@/lib/reelJob";
import { CAROUSEL_ID } from "@/lib/studioStore";

export const runtime = "nodejs";
export const maxDuration = 300;

// POST { id } → finishes that carousel's reel in the background (hook video → render → library). Returns at once.
export async function POST(req: Request) {
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || !CAROUSEL_ID.test(id)) return NextResponse.json({ error: "Bad id." }, { status: 400 });
  const origin = new URL(req.url).origin;
  waitUntil(runReelWorker(origin, id).catch((e) => console.error("Reel worker failed:", e)));
  return NextResponse.json({ ok: true }, { status: 202 });
}
