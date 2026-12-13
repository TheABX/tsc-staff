import { NextResponse } from "next/server";
import { buildSession, type SessionFile } from "@/lib/pipeline";
import { readBlob, writeBlob } from "@/lib/blob";
import { getSport } from "@/lib/sports";

export const runtime = "nodejs";
export const maxDuration = 60;

// Reads everything uploaded for a session and works out which athletes it contains.
export async function POST(req: Request) {
  const { sessionId, sport, files } = (await req.json()) as { sessionId: string; sport: string; files: SessionFile[] };
  if (!getSport(sport)) return NextResponse.json({ error: "Unknown sport" }, { status: 400 });
  if (!/^[a-z0-9-]+$/i.test(sessionId)) return NextResponse.json({ error: "Bad session" }, { status: 400 });

  const { athletes, log } = await buildSession(files, readBlob);
  await writeBlob(`sessions/${sessionId}.json`, JSON.stringify({ sport, athletes }), "application/json");
  return NextResponse.json({
    log,
    athletes: athletes.map((a) => ({ key: a.key, name: a.name, metrics: Object.keys(a.metrics).length, screenshots: a.screenshots.length })),
  });
}
