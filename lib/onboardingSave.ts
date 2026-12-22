// Saving an onboarding form: validate, store in `screenings`, copy the basic fields onto the athlete record.
import { fullName, type AthleteRow } from "@/lib/bk/crm";
import { insert, one, update } from "@/lib/bk/db";
import { saveScreening } from "@/lib/onboarding";
import { SECTIONS, validate, type Answers } from "@/lib/onboardingForm";

const KNOWN = new Map(SECTIONS.flatMap((s) => s.questions).map((q) => [q.id, q]));

/** Keeps only known question ids with sane values (strings ≤ 2000 chars, lists of known options). */
export function cleanAnswers(raw: unknown): Answers {
  const out: Answers = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const q = KNOWN.get(k);
    if (!q || v === null || v === undefined || v === "") continue;
    if (q.type === "multiselect") { if (Array.isArray(v)) out[k] = v.map(String).filter((x) => q.options?.includes(x)).slice(0, 20); continue; }
    if (q.type === "number" || q.type === "scale0_10") { const n = Number(v); if (Number.isFinite(n) && n >= 0 && n < 1000) out[k] = n; continue; }
    if (q.type === "select") { if (q.options?.includes(String(v))) out[k] = String(v); continue; }
    if (q.type === "yesno") { if (v === "yes" || v === "no") out[k] = v; continue; }
    if (q.type === "date") { if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) out[k] = String(v); continue; }
    out[k] = String(v).slice(0, 2000);
  }
  return out;
}

const SPORT: Record<string, string> = { aussie_rules: "AFL", soccer: "Soccer", netball: "Netball", basketball: "Basketball", hockey: "Hockey", cricket: "Cricket", tennis: "Tennis", sprinting: "Sprinting", middle_distance: "Middle distance running", hyrox: "Hyrox" };

/** Validates and saves; returns errors or the flags raised. `overwrite` (staff) replaces filled athlete fields; the public link only fills blanks. */
export async function submitOnboarding(athleteId: string, raw: unknown, source: "onboarding-link" | "staff") {
  const a = await one<AthleteRow>("athletes", `id=eq.${athleteId}`);
  if (!a) return { errors: ["Unknown athlete."] };
  const answers = cleanAnswers(raw);
  const errors = validate(answers);
  if (errors.length) return { errors };
  const { flags } = await saveScreening({ athleteId, name: fullName(a), dob: (answers.dob as string) ?? a.dob ?? null, sport: SPORT[answers.main_sport as string] ?? a.sport ?? null, answers, source });

  const overwrite = source === "staff";
  const patch: Record<string, unknown> = {};
  const fill = (col: keyof AthleteRow, v: unknown) => { if (v !== undefined && v !== null && v !== "" && (overwrite || !a[col])) patch[col] = v; };
  fill("dob", answers.dob);
  if (answers.sex === "female" || answers.sex === "male") fill("sex", answers.sex);
  for (const k of ["dominant_arm", "kicking_leg"] as const) if (["left", "right", "both"].includes(answers[k] as string)) fill(k, answers[k]);
  fill("guardian_name", answers.guardian_name);
  if (answers.main_sport && SPORT[answers.main_sport as string]) fill("sport", SPORT[answers.main_sport as string]);
  if (Object.keys(patch).length) await update("athletes", `id=eq.${athleteId}`, patch).catch(() => {});
  const stops = flags.filter((f) => f.level === "stop").length, reviews = flags.filter((f) => f.level === "review").length;
  await insert("crm_activities", {
    athlete_id: athleteId, org_id: null, kind: "note",
    subject: `Onboarding form ${source === "staff" ? "filled in by staff" : "received from athlete / parent"}${stops ? ` · ${stops} STOP flag${stops > 1 ? "s" : ""}` : ""}${reviews ? ` · ${reviews} to review` : ""}`, body: null,
  }).catch(() => {});
  return { flags };
}
