// Athlete onboarding / pre-screening answers: stored in Supabase `screenings` (health information: server only,
// RLS on, no policies). The form itself and the flag rules are in lib/onboardingForm.ts.
import { insert, one, select, update } from "@/lib/bk/db";
import type { ScreenFlag } from "@/lib/program";
import type { ParentHeights } from "@/lib/growth";
import { FORM_VERSION, answerLines, evaluateFlags, trainingYears, type Answers } from "@/lib/onboardingForm";

export interface ScreeningRow {
  id: string;
  created_at: string;
  athlete_id: string | null;
  athlete_name: string | null;
  athlete_dob: string | null;
  sport: string | null;
  answers: Answers & { version?: string };
  flags: ScreenFlag[] | null;
  reviewed_at: string | null;
  source: string | null;
}

const UUID = /^[0-9a-f-]{36}$/;

export async function listScreenings(athleteId: string): Promise<ScreeningRow[]> {
  if (!UUID.test(athleteId)) return [];
  return select<ScreeningRow>("screenings", `athlete_id=eq.${athleteId}&order=created_at.desc&limit=20`);
}

export async function latestScreening(athleteId: string): Promise<ScreeningRow | null> {
  return (await listScreenings(athleteId))[0] ?? null;
}

export async function saveScreening(input: { athleteId: string; name: string; dob: string | null; sport: string | null; answers: Answers; source: "onboarding-link" | "staff" }) {
  const flags = evaluateFlags(input.answers);
  const [row] = await insert<ScreeningRow>("screenings", {
    athlete_id: input.athleteId, athlete_name: input.name, athlete_dob: input.dob, sport: input.sport,
    answers: { ...input.answers, version: FORM_VERSION }, flags, source: input.source,
  });
  return { row, flags };
}

export async function markScreeningReviewed(id: string) {
  if (!UUID.test(id)) throw new Error("Not found");
  await update("screenings", `id=eq.${id}`, { reviewed_at: new Date().toISOString() });
}

export async function getScreening(id: string) {
  return UUID.test(id) ? one<ScreeningRow>("screenings", `id=eq.${id}`) : null;
}

/** Plain lines + flags for Claude prompts (programs, reports). Health details stay summarised. */
export function screeningBrief(r: ScreeningRow | null): { date: string; lines: string[]; flags: ScreenFlag[]; reviewed: boolean } | null {
  if (!r) return null;
  const flags = Array.isArray(r.flags) ? r.flags : evaluateFlags(r.answers ?? {});
  return { date: r.created_at.slice(0, 10), lines: answerLines(r.answers ?? {}), flags, reviewed: !!r.reviewed_at };
}

/** Training age in years from the latest screening, if answered. */
export const trainingAge = (r: ScreeningRow | null): number | null => (r ? trainingYears(r.answers ?? {}) : null);

/** Parents' heights from the latest screening, for Khamis-Roche predicted adult height (lib/growth.ts). */
export function parentHeights(r: ScreeningRow | null): ParentHeights | null {
  const a = (r?.answers ?? {}) as Record<string, unknown>;
  const m = Number(a.mother_height_cm), f = Number(a.father_height_cm);
  const ok = (x: number) => Number.isFinite(x) && x >= 120 && x <= 230;
  return ok(m) && ok(f) ? { motherCm: m, fatherCm: f, source: typeof a.parent_heights_source === "string" ? a.parent_heights_source : null } : null;
}
