import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { buildReport } from "@/lib/pipeline";
import { listAll, readBlob, writeBlob } from "@/lib/blob";
import { getSport } from "@/lib/sports";
import { SAMPLE_FOLDER, sampleAthlete } from "@/lib/samples";

export const runtime = "nodejs";
export const maxDuration = 300;

// Makes one sample report (made-up results) for a sport, stored like a real one under reports/Sample-Athlete/.
export async function POST(req: Request) {
  const { sport: slug } = (await req.json()) as { sport: string };
  const sport = getSport(slug);
  const a = sampleAthlete(slug);
  if (!sport || !a) return NextResponse.json({ error: "Unknown sport" }, { status: 400 });
  const { pdf, date, rows, interp } = await buildReport(a, sport, readBlob);
  const base = `reports/${SAMPLE_FOLDER}/${date}_${sport.slug}`;
  await writeBlob(`${base}.pdf`, pdf, "application/pdf");
  await writeBlob(`${base}.json`, JSON.stringify({ name: a.name, sport: sport.name, sessionId: "sample", date, massKg: a.massKg, rows, interp, metrics: a.metrics, screenshots: [] }), "application/json");
  return NextResponse.json({ ok: true, writtenBy: interp.written_by });
}

// Removes every sample report.
export async function DELETE() {
  const blobs = await listAll(`reports/${SAMPLE_FOLDER}/`);
  if (blobs.length) await del(blobs.map((b) => b.pathname));
  return NextResponse.json({ ok: true, removed: blobs.length });
}
