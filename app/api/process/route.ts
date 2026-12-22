import { NextResponse } from "next/server";
import { athleteFolder, buildReport } from "@/lib/pipeline";
import { readBlob, writeBlob } from "@/lib/blob";
import { previousReport } from "@/lib/previousReport";
import { latestScreening, parentHeights, screeningBrief } from "@/lib/onboarding";
import { getSport } from "@/lib/sports";
import type { AthleteData } from "@/lib/parse";
import { findAthlete, recordReport } from "@/lib/bk/reports";
import { STAGE_LABEL, growthBrief, summariseGrowth } from "@/lib/growth";
import { listGrowth } from "@/lib/growthStore";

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

  // Juniors: bring in their growth checks from the CRM so the report factors growth in.
  const crm = await findAthlete(a.name);
  const screen = crm ? await latestScreening(crm.id).catch(() => null) : null;
  if (crm) {
    const g = summariseGrowth(crm.dob, crm.sex, await listGrowth(crm.id).catch(() => []), (a.date ?? new Date().toISOString()).slice(0, 10), parentHeights(screen));
    const brief = growthBrief(g);
    if (brief) {
      const line = g.rate ? `${g.rate.cmPerYear.toFixed(1)} cm/yr${g.fast ? " (spurt)" : ""}` : g.latest ? `${g.latest.height_cm} cm` : "Not measured";
      a.growth = { brief, line: g.stage ? `${line} · ${STAGE_LABEL[g.stage].split(" (")[0].replace("the growth spurt", "spurt").toLowerCase()}` : line };
    }
  }
  // Sex and age pick the benchmark group; without them, banded results are reported as baselines.
  const testDate = (a.date ?? new Date().toISOString()).slice(0, 10);
  const age = crm?.dob ? Math.floor((Date.parse(`${testDate}T00:00:00Z`) - Date.parse(`${crm.dob}T00:00:00Z`)) / (365.25 * 86_400_000)) : null;
  a.profile = { sex: crm?.sex ?? null, age, dominantArm: crm?.dominant_arm ?? null, kickingLeg: crm?.kicking_leg ?? null };
  if (!crm?.sex || age === null)
    a.notes.push(crm ? "Add date of birth and sex in the CRM so results are compared with the right age and sex group." : "No CRM record found for this name, so results with age- and sex-specific benchmarks are shown as baselines.");
  // The last report for this sport, so the report can say which changes are real.
  a.previous = await previousReport(athleteFolder(a.name), sport.slug, testDate).catch(() => null);
  // Onboarding answers (training age, injuries, other sports, health flags) shape the write-up.
  if (crm) a.screening = screeningBrief(screen);
  const { pdf, date, rows, interp } = await buildReport(a, sport, readBlob);
  const folder = athleteFolder(a.name);
  const base = `reports/${folder}/${date}_${sport.slug}`;
  await writeBlob(`${base}.pdf`, pdf, "application/pdf");
  await writeBlob(`${base}.json`, JSON.stringify({ name: a.name, sport: sport.name, sessionId, date, massKg: a.massKg ?? null, rows, interp, metrics: a.metrics, screenshots: a.screenshots }), "application/json");
  await recordReport(a.name, sport.name, date, `${base}.pdf`, `${base}.json`);
  return NextResponse.json({ ok: true, pdf: `/api/file?p=${encodeURIComponent(`${base}.pdf`)}`, writtenBy: interp.written_by });
}
