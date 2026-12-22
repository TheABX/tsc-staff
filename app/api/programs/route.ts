import { NextResponse } from "next/server";
import { readBlob } from "@/lib/blob";
import { fullName, getAthlete, today } from "@/lib/bk/crm";
import { dbConfigured, insert } from "@/lib/bk/db";
import { ageOn } from "@/lib/bk/engine";
import { STAGE_LABEL, growthBrief, summariseGrowth, type ParentHeights, type Sex } from "@/lib/growth";
import { listGrowth } from "@/lib/growthStore";

/** Growth & maturation for juniors, for the program brief and PDF. */
async function growthFor(id: string, dob: string | null, sex: Sex | null, parents: ParentHeights | null) {
  const g = summariseGrowth(dob, sex, await listGrowth(id).catch(() => []), today(), parents);
  const brief = growthBrief(g);
  if (!brief) return null;
  const line = g.rate ? `${g.rate.cmPerYear.toFixed(1)} cm/yr${g.fast ? " (growth spurt)" : ""}` : g.latest ? `${g.latest.height_cm} cm` : "Not measured yet";
  if (g.pah) return { brief, line: `${line} · ${g.pah.pct.toFixed(0)}% of adult height`, fast: g.fast };
  return { brief, line: g.stage ? `${line} · ${STAGE_LABEL[g.stage].split(" (")[0].toLowerCase()}` : line, fast: g.fast };
}
import { costScope } from "@/lib/costs";
import { latestScreening, parentHeights, screeningBrief } from "@/lib/onboarding";
import { checkProgram } from "@/lib/programCheck";
import { EQUIPMENT, PHASES, reviewFor, writeProgram, type Phase, type ProgramAthlete, type ProgramRecord, type ProgramRequest } from "@/lib/program";
import { renderProgram } from "@/lib/programPdf";
import { deleteProgram, listPrograms, newProgramId, readProgram, saveProgram } from "@/lib/programStore";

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

  const screen = await latestScreening(a.id).catch(() => null);
  // A "stop" screening flag (e.g. heart symptoms, active concussion) means no program until a coach has seen the
  // clearance and marked the screening reviewed on the athlete page.
  const stops = (screen?.flags ?? []).filter((f) => f.level === "stop");
  if (stops.length && !screen?.reviewed_at)
    return NextResponse.json({ error: `Screening needs clearance first: ${stops.map((f) => f.label).join("; ")}. Once the doctor's clearance is in, mark the screening reviewed (Onboarding & screening panel) and try again.` }, { status: 409 });
  const athlete: ProgramAthlete = {
    name: fullName(a),
    age: a.dob ? ageOn(a.dob, today()) : null,
    sport: a.sport ?? report?.sport ?? null,
    club: org?.name ?? null,
    guardian: a.guardian_name ?? null,
    growth: await growthFor(a.id, a.dob, a.sex ?? null, parentHeights(screen)),
    sex: a.sex ?? null,
    dominantArm: a.dominant_arm ?? null,
    kickingLeg: a.kicking_leg ?? null,
    screening: screeningBrief(screen),
    previous: await previousProgram(a.id),
    test,
  };

  try {
    const id = newProgramId(today());
    const { program, check } = await costScope({ ref: id, label: athlete.name }, async () => {
      const program = await writeProgram(athlete, request);
      // Checked against the philosophy for this sport and age before the PDF is made; issues go to "What to check".
      return { program, check: await checkProgram(athlete, request, program) };
    });
    const pdf = `programs/${athleteId}/${id}.pdf`;
    const rec: ProgramRecord = { id, athleteId, created: new Date().toISOString(), request, athlete, program, pdf, check, review: reviewFor(athlete, program, check) };
    await saveProgram(rec, await renderProgram(rec));
    await insert("crm_activities", { athlete_id: athleteId, org_id: null, kind: "note", subject: `Training program created: ${program.title}`, body: null }).catch(() => {});
    return NextResponse.json({ ok: true, id, pdf: `/api/file?p=${encodeURIComponent(pdf)}`, writtenBy: program.written_by, review: rec.review });
  } catch (e: any) {
    console.error("Program failed:", e);
    return NextResponse.json({ error: `Couldn't make the program: ${e.message ?? e}` }, { status: 500 });
  }
}

/** The latest earlier program, summarised, so a new block can progress from it. */
async function previousProgram(athleteId: string): Promise<ProgramAthlete["previous"]> {
  const last = (await listPrograms(athleteId).catch(() => []))[0];
  if (!last) return null;
  const rec = await readProgram(athleteId, last.id).catch(() => null);
  if (!rec) return null;
  return {
    created: rec.created, title: rec.program.title, phase: rec.request.phase, weeks: rec.request.weeks, summary: rec.program.summary,
    sessions: rec.program.sessions.map((x) => `${x.name} (${x.focus}): ${x.exercises.map((e) => `${e.name} ${e.sets}×${e.reps}`).join(", ")}`),
  };
}

/** Coach approval: marks the program reviewed and re-renders the PDF without the "draft" banner. */
export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const rec = await readProgram(String(body.athleteId ?? ""), String(body.id ?? "")).catch(() => null);
  if (!rec) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const by = String(body.by ?? "").trim().slice(0, 80) || "TSP staff";
  rec.review = { ...(rec.review ?? { needed: true, reasons: [] }), approvedAt: new Date().toISOString(), approvedBy: by };
  await saveProgram(rec, await renderProgram(rec));
  await insert("crm_activities", { athlete_id: rec.athleteId, org_id: null, kind: "note", subject: `Training program approved by ${by}: ${rec.program.title}`, body: null }).catch(() => {});
  return NextResponse.json({ ok: true });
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
