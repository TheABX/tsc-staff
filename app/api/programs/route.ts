import { NextResponse } from "next/server";
import { readBlob } from "@/lib/blob";
import { fullName, getAthlete, today } from "@/lib/bk/crm";
import { dbConfigured, insert } from "@/lib/bk/db";
import { ageOn } from "@/lib/bk/engine";
import { STAGE_LABEL, growthBrief, summariseGrowth, type Sex } from "@/lib/growth";
import { listGrowth } from "@/lib/growthStore";

/** Growth & maturation for juniors, for the program brief and PDF. */
async function growthFor(id: string, dob: string | null, sex: Sex | null) {
  const g = summariseGrowth(dob, sex, await listGrowth(id).catch(() => []), today());
  const brief = growthBrief(g);
  if (!brief) return null;
  const line = g.rate ? `${g.rate.cmPerYear.toFixed(1)} cm/yr${g.fast ? " (growth spurt)" : ""}` : g.latest ? `${g.latest.height_cm} cm` : "Not measured yet";
  return { brief, line: g.stage ? `${line} · ${STAGE_LABEL[g.stage].split(" (")[0].toLowerCase()}` : line, fast: g.fast };
}
import { costScope } from "@/lib/costs";
import { EQUIPMENT, PHASES, writeProgram, type Phase, type ProgramAthlete, type ProgramRecord, type ProgramRequest } from "@/lib/program";
import { renderProgram } from "@/lib/programPdf";
import { deleteProgram, newProgramId, saveProgram } from "@/lib/programStore";

export const runtime = "nodejs";
export const maxDuration = 300;

const UUID = /^[0-9a-f-]{36}$/;
const int = (v: unknown, lo: number, hi: number, d: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };

// Writes a training program for a CRM athlete from the TSP philosophy and their latest (or chosen) test,
// renders the PDF and saves both privately. The whole site is behind the staff login (middleware.ts).
export async function POST(req: Request) {
  if (!dbConfigured) return NextResponse.json({ error: "The database isn't connected, so athlete details can't be read." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const athleteId = String(body.athleteId ?? "");
  if (!UUID.test(athleteId)) return NextResponse.json({ error: "Unknown athlete." }, { status: 400 });
  const data = await getAthlete(athleteId);
  if (!data) return NextResponse.json({ error: "Unknown athlete." }, { status: 404 });
  const { athlete: a, reports, org } = data;

  const request: ProgramRequest = {
    phase: (PHASES.some(([k]) => k === body.phase) ? body.phase : "general") as Phase,
    weeks: int(body.weeks, 2, 12, 6),
    sessions: int(body.sessions, 1, 4, 2),
    equipment: EQUIPMENT.some(([k]) => k === body.equipment) ? body.equipment : "gym",
    notes: String(body.notes ?? "").slice(0, 3000),
    reportPath: null,
  };

  // The test to build on: the one staff chose, else the latest. "none" means program without a test.
  const report = body.report === "none" ? null : reports.find((r) => r.pdf_path === body.report) ?? reports[0] ?? null;
  let test: ProgramAthlete["test"] = null;
  if (report) {
    request.reportPath = report.pdf_path;
    try {
      const j = JSON.parse((await readBlob(report.pdf_path.replace(/\.pdf$/, ".json"))).toString("utf8"));
      test = { date: report.test_date, sport: report.sport ?? j.sport ?? "", rows: j.rows ?? [], interp: j.interp ?? null, massKg: j.massKg ?? null };
    } catch {
      test = { date: report.test_date, sport: report.sport ?? "", rows: [], interp: null };
    }
  }

  const athlete: ProgramAthlete = {
    name: fullName(a),
    age: a.dob ? ageOn(a.dob, today()) : null,
    sport: a.sport ?? report?.sport ?? null,
    club: org?.name ?? null,
    guardian: a.guardian_name ?? null,
    growth: await growthFor(a.id, a.dob, a.sex ?? null),
    test,
  };

  try {
    const id = newProgramId(today());
    const program = await costScope({ ref: id, label: athlete.name }, () => writeProgram(athlete, request));
    const pdf = `programs/${athleteId}/${id}.pdf`;
    const rec: ProgramRecord = { id, athleteId, created: new Date().toISOString(), request, athlete, program, pdf };
    await saveProgram(rec, await renderProgram(rec));
    await insert("crm_activities", { athlete_id: athleteId, org_id: null, kind: "note", subject: `Training program created: ${program.title}`, body: null }).catch(() => {});
    return NextResponse.json({ ok: true, id, pdf: `/api/file?p=${encodeURIComponent(pdf)}`, writtenBy: program.written_by });
  } catch (e: any) {
    console.error("Program failed:", e);
    return NextResponse.json({ error: `Couldn't make the program: ${e.message ?? e}` }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const u = new URL(req.url);
  try {
    await deleteProgram(u.searchParams.get("athlete") ?? "", u.searchParams.get("id") ?? "");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
}
