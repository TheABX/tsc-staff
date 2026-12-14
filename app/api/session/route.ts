import { NextResponse } from "next/server";
import { buildSession, type SessionFile, type SessionOptions } from "@/lib/pipeline";
import { readBlob, writeBlob } from "@/lib/blob";
import { getSport } from "@/lib/sports";

export const runtime = "nodejs";
export const maxDuration = 60;

// Reads everything uploaded for a session, matches screenshots to athletes and tests,
// and reports what's missing. Called again with the review-screen fixes before reports are made.
export async function POST(req: Request) {
  const { sessionId, sport, files, options } = (await req.json()) as { sessionId: string; sport: string; files: SessionFile[]; options?: SessionOptions };
  if (!getSport(sport)) return NextResponse.json({ error: "Unknown sport" }, { status: 400 });
  if (!/^[a-z0-9-]+$/i.test(sessionId)) return NextResponse.json({ error: "Bad session" }, { status: 400 });
  if (files.some((f) => !f.pathname.startsWith("uploads/"))) return NextResponse.json({ error: "Bad file path" }, { status: 400 });

  const { athletes, review, shots, log } = await buildSession(files, readBlob, options);
  // The session record keeps the list of original files for good, alongside the uploads themselves.
  await writeBlob(`sessions/${sessionId}.json`, JSON.stringify({ sport, createdAt: new Date().toISOString(), files, options, athletes }), "application/json");
  return NextResponse.json({ log, review, shots, athletes: athletes.map((a) => a.key) });
}
