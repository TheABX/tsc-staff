// Programs live in private Blob storage under programs/<athleteId>/<id>.pdf and .json (no database table needed).
import { del } from "@vercel/blob";
import { listAll, readBlob, writeBlob } from "@/lib/blob";
import type { CheckIssue, ProgramRecord, ProgramReview } from "@/lib/program";

const UUID = /^[0-9a-f-]{36}$/;
export const PROGRAM_ID = /^\d{4}-\d{2}-\d{2}_[a-z0-9]{6}$/;
const base = (athleteId: string, id: string) => `programs/${athleteId}/${id}`;

export function newProgramId(date: string) {
  return `${date}_${Math.random().toString(36).slice(2, 8).padEnd(6, "0")}`;
}

export async function saveProgram(rec: ProgramRecord, pdf: Buffer) {
  const b = base(rec.athleteId, rec.id);
  await writeBlob(`${b}.pdf`, pdf, "application/pdf");
  await writeBlob(`${b}.json`, JSON.stringify(rec), "application/json");
}

export async function readProgram(athleteId: string, id: string): Promise<ProgramRecord> {
  if (!UUID.test(athleteId) || !PROGRAM_ID.test(id)) throw new Error("Not found");
  return JSON.parse((await readBlob(`${base(athleteId, id)}.json`)).toString("utf8")) as ProgramRecord;
}

export type ProgramSummary = { id: string; pdf: string; title: string; phase: string; created: string; writtenBy: string; review: ProgramReview | null; reviewPoints: { item: string; reason: string }[]; checkIssues: CheckIssue[] };

/** Summaries of an athlete's programs, newest first. */
export async function listPrograms(athleteId: string): Promise<ProgramSummary[]> {
  if (!UUID.test(athleteId)) return [];
  const blobs = (await listAll(`programs/${athleteId}/`)).filter((b) => b.pathname.endsWith(".json"));
  const recs = await Promise.all(blobs.map(async (b) => {
    try { return JSON.parse((await readBlob(b.pathname)).toString("utf8")) as ProgramRecord; } catch { return null; }
  }));
  return recs.filter((r): r is ProgramRecord => !!r)
    .sort((a, b) => b.created.localeCompare(a.created))
    .map((r) => ({ id: r.id, pdf: r.pdf, title: r.program.title, phase: r.request.phase, created: r.created, writtenBy: r.program.written_by, review: r.review ?? null, reviewPoints: r.program.review_points ?? [], checkIssues: r.check?.issues ?? [] }));
}

export async function deleteProgram(athleteId: string, id: string) {
  if (!UUID.test(athleteId) || !PROGRAM_ID.test(id)) throw new Error("Not found");
  const b = base(athleteId, id);
  await del([`${b}.pdf`, `${b}.json`]);
}
