// The onboarding / pre-screening form: questions come from content/onboarding/tsp-onboarding-v1.json
// (researched spec: sections, questions, flag rules, sources). Flag rules are coded here from its "when" lines.
import spec from "@/content/onboarding/tsp-onboarding-v1.json";
import type { ScreenFlag } from "@/lib/program";

export const FORM_VERSION = spec.version;
export type Answers = Record<string, string | string[] | number | null | undefined>;

export interface Question { id: string; label: string; type: string; options?: string[]; required?: boolean; help?: string; show_if?: string; maps_to?: string }
export interface Section { id: string; title: string; who?: string; questions: Question[] }
export const SECTIONS = spec.sections as unknown as Section[];
export const FLAG_RULES = spec.flags as { id: string; level: "stop" | "review" | "note"; meaning: string; program_effect: string; evidence: string; refs: string[] }[];

const NICE: Record<string, string> = {
  dont_know: "Don't know", yes: "Yes", no: "No", parent_or_guardian: "Parent or guardian", aussie_rules: "Aussie rules (AFL)",
  middle_distance: "Middle-distance running", prefer_not_to_say: "Prefer not to say", school_or_club_junior: "School or club junior",
  regional_or_rep: "Regional or rep", open_club: "Open club (senior)", masters_or_recreational: "Masters or recreational",
  wrist_hand: "Wrist / hand", hip_groin: "Hip / groin", calf_achilles: "Calf / Achilles", knee_front: "Front of knee", knee_other: "Knee (other)",
  thigh_front: "Front of thigh", thigh_back: "Back of thigh", under_6_months: "Under 6 months", "6_to_12_months": "6–12 months",
  "1_to_2_years": "1–2 years", "2_to_4_years": "2–4 years", over_4_years: "Over 4 years", "10_or_more": "10 or more", "6_to_9": "6–9", "3_to_5": "3–5", "0_to_2": "0–2",
  yes_over_21_days_ago_and_back_playing: "Yes, over 21 days ago and back playing", yes_within_21_days_or_still_in_return_steps: "Yes, within 21 days or still in the return steps",
  yes_still_has_symptoms: "Yes, still has symptoms", "1_to_2_nights_a_week": "1–2 nights a week", "3_or_more_nights_a_week": "3 or more nights a week",
  gym: "Full gym", club: "Club or school gym", minimal: "Minimal (bodyweight, bands)", yes_left: "Yes, left", yes_right: "Yes, right", yes_both: "Yes, both",
  yes_lose: "Yes, to lose weight", yes_gain: "Yes, to gain weight / muscle", both_measured: "Both measured", one_or_both_self_reported: "One or both told to us",
  one_or_both_guessed: "One or both guessed", a_little: "A little", a_lot: "A lot", not_sure: "Not sure", in_the_past: "In the past", now: "Now", not_yet: "Not yet", skip: "Skip these questions",
};
export const optionLabel = (o: string) => NICE[o] ?? (o.charAt(0).toUpperCase() + o.slice(1)).replace(/_/g, " ");

const str = (v: unknown) => (Array.isArray(v) ? v.join(", ") : v === null || v === undefined ? "" : String(v)).trim();
const num = (v: unknown) => { const n = Number(v); return v === "" || v === null || v === undefined || !Number.isFinite(n) ? null : n; };
const arr = (v: unknown) => (Array.isArray(v) ? v.map(String) : str(v) ? [str(v)] : []);

/** Age in whole years on `on` (YYYY-MM-DD) from the form's date of birth. */
export function formAge(a: Answers, on = new Date().toISOString().slice(0, 10)): number | null {
  const d = str(a.dob);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  let age = Number(on.slice(0, 4)) - Number(d.slice(0, 4));
  if (on.slice(5) < d.slice(5)) age--;
  return age >= 0 && age < 100 ? age : null;
}

/** Whether a section / question is shown for these answers. */
export function sectionShown(s: Section, a: Answers) {
  const age = formAge(a);
  if (s.who === "under18") return age === null || age < 18;
  if (s.who === "female") return str(a.sex) === "female";
  return true;
}
export function questionShown(q: Question, a: Answers) {
  const c = q.show_if?.trim();
  if (!c) return true;
  const age = formAge(a);
  let m = c.match(/^age\s*(<|>=)\s*(\d+)$/);
  if (m) return age === null ? true : m[1] === "<" ? age < Number(m[2]) : age >= Number(m[2]);
  m = c.match(/^(\w+)\s*=\s*(\w+)$/);
  if (m) return str(a[m[1]]) === m[2];
  m = c.match(/^(\w+) or (\w+) given$/);
  if (m) return !!(str(a[m[1]]) || str(a[m[2]]));
  return true;
}

/** Problems that stop the form being saved (required answers, consent). */
export function validate(a: Answers): string[] {
  const errs: string[] = [];
  for (const s of SECTIONS) {
    if (!sectionShown(s, a)) continue;
    for (const q of s.questions) {
      if (!q.required || !questionShown(q, a)) continue;
      if (!arr(a[q.id]).length) errs.push(`${s.title}: "${q.label}" needs an answer.`);
    }
  }
  if (str(a.consent_collect) !== "yes") errs.push("We can only keep these answers with your consent (Consent section).");
  const age = formAge(a);
  if (age !== null && age < 18 && !str(a.guardian_name)) errs.push("Under 18: please add a parent or guardian's name.");
  return errs;
}

const LABEL: Record<string, string> = {
  medical_symptoms: "Heart, fainting, seizure or doctor's-limit answer: medical clearance needed",
  medical_plan_needed: "Asthma, diabetes or anaphylaxis: action plan needed",
  recent_hospital_or_surgery: "Operation or hospital stay reported: check dates and clearance",
  concussion_active: "Concussion with ongoing symptoms",
  concussion_return: "Concussion: still in return-to-sport steps",
  pain_alters_movement: "Pain that changes movement or scores 5+/10",
  pain_mild: "Mild pain or niggle",
  growth_pain_now: "Growth-related knee or heel pain now",
  growth_spurt_reported: "Growth spurt noticed",
  parent_heights_available: "Parents' heights given (predicted adult height possible)",
  acl_history: "Previous ACL tear",
  female_acl_window: "Girl 12–18: ACL-prevention warm-up",
  back_pain_extension: "Low back pain with arching / bowling / serving",
  bone_stress_history: "Previous bone stress injury",
  hours_over_age: "Organised sport hours per week exceed age",
  sport_to_play_ratio: "Much more organised sport than free play",
  total_over_16h: "Over 16 hours a week of organised sport",
  early_specialisation: "Early specialisation (under 13)",
  training_novice: "New to strength training",
  primary_amenorrhoea: "Periods not started at 15+",
  secondary_amenorrhoea: "3+ months without a period",
  oligomenorrhoea: "Irregular periods",
  reds_risk: "Signs of low energy availability (REDs)",
  eating_disorder_history: "Eating-disorder history or frequent body worry",
  pregnancy: "Pregnant or given birth in the last 12 months",
  short_sleep: "Short sleep for age",
  sleep_problem: "Trouble sleeping 3+ nights a week",
  low_wellbeing: "Low mood or low enjoyment of sport",
  medication_note: "Regular medicines or supplements listed",
  no_guardian_consent: "Under 18 without guardian consent",
};

/** The flags these answers raise, from the spec's rules. */
export function evaluateFlags(a: Answers, on?: string): ScreenFlag[] {
  const age = formAge(a, on);
  const v = (k: string) => str(a[k]);
  const yesish = (k: string) => v(k) === "yes" || v(k) === "dont_know";
  const n = (k: string) => num(a[k]);
  const hit = new Set<string>();
  const add = (id: string, cond: unknown) => { if (cond) hit.add(id); };

  add("medical_symptoms", ["health_heart", "health_family_heart", "health_chest_pain", "health_faint", "health_seizures", "health_doctor_limit"].some(yesish));
  add("medical_plan_needed", ["health_asthma", "health_diabetes", "health_anaphylaxis"].some(yesish));
  add("recent_hospital_or_surgery", v("surgery_or_hospital") && !/^(no|none|nil|n\/a|na|-)\.?$/i.test(v("surgery_or_hospital")));
  add("concussion_active", v("concussion_status") === "yes_still_has_symptoms");
  add("concussion_return", v("concussion_status") === "yes_within_21_days_or_still_in_return_steps");
  const pain = v("pain_now") === "yes", score = n("pain_score");
  add("pain_alters_movement", pain && (v("pain_changes_movement") === "yes" || (score ?? 0) >= 5));
  add("pain_mild", pain && (score ?? 0) <= 4 && v("pain_changes_movement") !== "yes");
  add("growth_pain_now", v("growth_pain") === "now");
  add("growth_spurt_reported", v("growth_noticed") === "a_lot" && (age === null || age < 18));
  add("parent_heights_available", n("mother_height_cm") && n("father_height_cm") && (age === null || age < 18));
  add("acl_history", v("acl_history") && v("acl_history") !== "no");
  add("female_acl_window", v("sex") === "female" && age !== null && age >= 12 && age <= 18);
  add("back_pain_extension", v("back_pain_extension") === "often" || (v("back_pain_extension") === "sometimes" && v("main_sport") === "cricket"));
  add("bone_stress_history", v("bone_stress") && !/^(no|none|nil|n\/a|na|-)\.?$/i.test(v("bone_stress")));
  const org = n("organised_hours_week"), play = n("free_play_hours_week");
  add("hours_over_age", org !== null && age !== null && org > age);
  add("sport_to_play_ratio", age !== null && age < 18 && org !== null && play !== null && org > 2 * play);
  add("total_over_16h", org !== null && org > 16 && age !== null && age < 18);
  add("early_specialisation", age !== null && age < 13 && v("spec_main_sport") === "yes" && v("spec_quit_other") === "yes" && (n("main_sport_months") ?? 0) > 8);
  add("training_novice", ["never", "under_6_months"].includes(v("rt_experience")));
  const noPill = v("hormonal_contraception") === "no";
  add("primary_amenorrhoea", v("periods_started") === "not_yet" && age !== null && age >= 15);
  add("secondary_amenorrhoea", v("periods_missed_3") === "yes" && noPill);
  const menarche = n("menarche_age");
  add("oligomenorrhoea", ["3_to_5", "6_to_9"].includes(v("periods_12m")) && noPill && menarche !== null && age !== null && age - menarche >= 2);
  const signs = arr(a.low_energy_signs).filter((x) => x !== "none");
  const reds = [v("meals_skipped") === "often", v("weight_goal") === "yes_lose", v("body_worry") === "often", v("eating_disorder_history") === "yes",
    signs.includes("weight_dropped_without_trying"), signs.filter((x) => x !== "weight_dropped_without_trying").length >= 2].filter(Boolean).length;
  add("reds_risk", reds >= 2 || (reds >= 1 && (hit.has("bone_stress_history") || hit.has("primary_amenorrhoea") || hit.has("secondary_amenorrhoea"))));
  add("eating_disorder_history", v("eating_disorder_history") === "yes" || v("body_worry") === "often");
  add("pregnancy", v("pregnant") === "yes");
  const sleep = n("sleep_hours");
  add("short_sleep", sleep !== null && age !== null && ((age <= 13 && sleep < 9) || (age >= 14 && sleep < 8)));
  add("sleep_problem", v("sleep_trouble") === "3_or_more_nights_a_week");
  const feel = n("feeling_lately"), joy = n("enjoyment");
  add("low_wellbeing", (feel !== null && feel <= 3) || (joy !== null && joy <= 3));
  add("medication_note", v("health_medications") && !/^(no|none|nil|n\/a|na|-)\.?$/i.test(v("health_medications")));
  add("no_guardian_consent", age !== null && age < 18 && (!v("guardian_name") || v("consent_collect") !== "yes"));

  const order = { stop: 0, review: 1, note: 2 } as const;
  return FLAG_RULES.filter((r) => hit.has(r.id))
    .map((r) => ({ id: r.id, level: r.level, label: LABEL[r.id] ?? r.id, effect: r.program_effect }))
    .sort((x, y) => order[x.level] - order[y.level]);
}

/** Training age in years, from the strength-training answer. */
export function trainingYears(a: Answers): number | null {
  return ({ never: 0, under_6_months: 0.25, "6_to_12_months": 0.75, "1_to_2_years": 1.5, "2_to_4_years": 3, over_4_years: 5 } as Record<string, number>)[str(a.rt_experience)] ?? null;
}

// Answers that go to Claude as plain lines. Health, medicines, periods and eating answers are NOT sent:
// only the flags they raise (label + what to do), so private details stay in the database.
const PROMPT_FIELDS = ["completed_by", "main_sport", "level", "goals", "key_dates", "pain_now", "pain_areas", "pain_score", "pain_changes_movement",
  "injuries_12m", "acl_history", "concussion_status", "growth_pain", "back_pain_extension", "organised_hours_week", "free_play_hours_week",
  "spec_main_sport", "spec_quit_other", "main_sport_months", "rt_experience", "sessions_available", "equipment", "growth_noticed", "sleep_hours", "enjoyment"];

export function answerLines(a: Answers): string[] {
  const byId = new Map(SECTIONS.flatMap((s) => s.questions).map((q) => [q.id, q]));
  const out: string[] = [];
  for (const id of PROMPT_FIELDS) {
    const raw = a[id];
    const val = Array.isArray(raw) ? raw.map(optionLabel).join(", ") : str(raw) ? (byId.get(id)?.options ? optionLabel(str(raw)) : str(raw)) : "";
    if (val) out.push(`- ${byId.get(id)?.label ?? id}: ${val}`);
  }
  const ty = trainingYears(a);
  if (ty !== null) out.push(`- Training age (structured strength training): about ${ty} years`);
  return out;
}

/** Plain text of one answer for the staff view. */
export const answerText = (q: Question, v: unknown) => (Array.isArray(v) ? v.map(optionLabel).join(", ") : q.options && str(v) ? optionLabel(str(v)) : str(v));
