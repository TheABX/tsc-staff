import { NextResponse } from "next/server";
import { waitUntil } from "@vercel/functions";
import { UUID, processRecording } from "@/lib/recordings";

export const runtime = "nodejs";
export const maxDuration = 300;

// POST { id } (from the upload's complete step) → joins, transcribes and places overlays in the background.
export async function POST(req: Request) {
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || !UUID.test(id)) return NextResponse.json({ error: "Bad id." }, { status: 400 });
  waitUntil(processRecording(id).catch((e) => console.error("Recording worker failed:", e)));
  return NextResponse.json({ ok: true }, { status: 202 });
}
