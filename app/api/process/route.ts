import { NextResponse } from "next/server";
import { athleteFolder, buildReport } from "@/lib/pipeline";
import { readBlob, writeBlob } from "@/lib/blob";
import { getSport } from "@/lib/sports";
import type { AthleteData } from "@/lib/parse";
import { recordReport } from "@/lib/bk/reports";

export const runtime = "nodejs";
export const maxDuration = 300;

// Makes the PDF for one athlete in a session (called once per athlete by the upload page).
export async function POST(req: Request) {
  const { sessionId, athleteKey } = (await req.json()) as { sessionId: string; athleteKey: string };
  if (!/^[a-z0-9-]+$/i.test(sessionId)) return NextResponse.json({ error: "Bad session" }, { status: 400 });

  const session = JSON.parse((await readBlob(`sessions/${sessionId}.json`)).toString("utf8")) as { sport: string; athletes: AthleteData[] };
  const sport = getSport(session.sport)!;
  const a = session.athletes.find((x) => x.key === athleteKey);
  if (!a) return NextResponse.json({ error: "Athlete not in session" }, { status: 404 });

  const { pdf, date, rows, interp } = await buildReport(a, sport, readBlob);
  const folder = athleteFolder(a.name);
  const base = `reports/${folder}/${date}_${sport.slug}`;
  await writeBlob(`${base}.pdf`, pdf, "application/pdf");
  await writeBlob(`${base}.json`, JSON.stringify({ name: a.name, sport: sport.name, sessionId, date, massKg: a.massKg ?? null, rows, interp, metrics: a.metrics, screenshots: a.screenshots }), "application/json");
  await recordReport(a.name, sport.name, date, `${base}.pdf`, `${base}.json`);
  return NextResponse.json({ ok: true, pdf: `/api/file?p=${encodeURIComponent(`${base}.pdf`)}`, writtenBy: interp.written_by });
}
