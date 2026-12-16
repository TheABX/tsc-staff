import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { del } from "@vercel/blob";
import { athleteFolder, buildReport } from "@/lib/pipeline";
import { listAll, readBlob, writeBlob } from "@/lib/blob";
import { getSport } from "@/lib/sports";
import { SAMPLE_AGES, SAMPLE_PREFIX, isSampleAsset, sampleAthlete } from "@/lib/samples";
import { writeProgram, type ProgramAthlete, type ProgramRecord, type ProgramRequest } from "@/lib/program";
import { renderProgram } from "@/lib/programPdf";

export const runtime = "nodejs";
export const maxDuration = 300;

// Example graphs ship with the site (assets/samples); everything else comes from storage.
const read = (p: string) => (isSampleAsset(p) ? readFile(path.join(process.cwd(), p)) : readBlob(p));

/**
 * Makes one sample (made-up results) for a sport, stored like a real one under reports/Sample-<Name>/:
 * part "report" = the test report PDF; part "program" = a separate training program PDF built from that report.
 */
export async function POST(req: Request) {
  const { sport: slug, part = "report" } = (await req.json()) as { sport: string; part?: "report" | "program" };
  const sport = getSport(slug);
  const a = sampleAthlete(slug);
  if (!sport || !a) return NextResponse.json({ error: "Unknown sport" }, { status: 400 });
  const date = a.date!;
  const base = `reports/${athleteFolder(a.name)}/${date}_${sport.slug}`;

  if (part === "report") {
    const { pdf, rows, interp } = await buildReport(a, sport, read);
    await writeBlob(`${base}.pdf`, pdf, "application/pdf");
    await writeBlob(`${base}.json`, JSON.stringify({ name: a.name, sport: sport.name, sessionId: "sample", date, massKg: a.massKg, rows, interp, metrics: a.metrics, screenshots: [] }), "application/json");
    return NextResponse.json({ ok: true, writtenBy: interp.written_by });
  }

  const j = JSON.parse((await readBlob(`${base}.json`)).toString("utf8"));
  const request: ProgramRequest = { phase: "general", weeks: 6, sessions: 2, equipment: "gym", notes: "Sample program for a made-up athlete, to show the layout.", reportPath: `${base}.pdf` };
  const athlete: ProgramAthlete = {
    name: a.name, age: SAMPLE_AGES[slug] ?? null, sport: sport.name, club: null, guardian: null,
    growth: a.growth ? { brief: a.growth.brief, line: a.growth.line, fast: /growth spurt/.test(a.growth.brief) } : null,
    test: { date, sport: sport.name, rows: j.rows ?? [], interp: j.interp ?? null, massKg: a.massKg ?? null },
  };
  const program = await writeProgram(athlete, request);
  const rec: ProgramRecord = { id: `sample-${slug}`, athleteId: "sample", created: new Date().toISOString(), request, athlete, program, pdf: `${base}.program.pdf` };
  await writeBlob(`${base}.program.pdf`, await renderProgram(rec), "application/pdf");
  return NextResponse.json({ ok: true, writtenBy: program.written_by });
}

// Removes every sample report and program.
export async function DELETE() {
  const blobs = await listAll(`reports/${SAMPLE_PREFIX}`);
  if (blobs.length) await del(blobs.map((b) => b.pathname));
  return NextResponse.json({ ok: true, removed: blobs.length });
}
