// Checks the onboarding flag rules (lib/onboardingForm.ts) on made-up answers. Run: npx tsx scripts/test-onboarding.ts
import { evaluateFlags, validate, answerLines, questionShown, sectionShown, SECTIONS, FLAG_RULES } from "../lib/onboardingForm";

const ON = "2026-12-22";
const base = { completed_by: "together", dob: "2013-03-01", sex: "male", main_sport: "aussie_rules", level: "school_or_club_junior", consent_collect: "yes", guardian_name: "Pat Example",
  health_heart: "no", health_family_heart: "no", health_chest_pain: "no", health_faint: "no", health_seizures: "no", health_asthma: "no", health_diabetes: "no", health_anaphylaxis: "no", health_doctor_limit: "no",
  pain_now: "no", acl_history: "no", concussion_status: "no", growth_pain: "never", back_pain_extension: "never", organised_hours_week: 6, free_play_hours_week: 5, rt_experience: "1_to_2_years",
  sleep_hours: 9, sleep_trouble: "rarely", enjoyment: 8, feeling_lately: 8, meals_skipped: "never", weight_goal: "no", body_worry: "never", eating_disorder_history: "no" } as Record<string, any>;
const ids = (a: Record<string, any>) => evaluateFlags(a, ON).map((f) => f.id).sort();
let bad = 0;
const expect = (name: string, a: Record<string, any>, want: string[], not: string[] = []) => {
  const got = ids(a);
  const miss = want.filter((x) => !got.includes(x)), extra = not.filter((x) => got.includes(x));
  const ok = !miss.length && !extra.length;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${got.join(", ") || "(none)"}${miss.length ? ` | missing ${miss}` : ""}${extra.length ? ` | unexpected ${extra}` : ""}`);
};

expect("healthy 13-year-old boy", base, [], ["medical_symptoms", "no_guardian_consent", "female_acl_window"]);
expect("don't know on heart = stop", { ...base, health_heart: "dont_know" }, ["medical_symptoms"]);
expect("asthma plan", { ...base, health_asthma: "yes" }, ["medical_plan_needed"]);
expect("concussion symptoms", { ...base, concussion_status: "yes_still_has_symptoms" }, ["concussion_active"], ["concussion_return"]);
expect("pain 6/10", { ...base, pain_now: "yes", pain_score: 6, pain_changes_movement: "no" }, ["pain_alters_movement"], ["pain_mild"]);
expect("pain 3/10", { ...base, pain_now: "yes", pain_score: 3, pain_changes_movement: "no" }, ["pain_mild"], ["pain_alters_movement"]);
expect("Osgood now + spurt", { ...base, growth_pain: "now", growth_noticed: "a_lot" }, ["growth_pain_now", "growth_spurt_reported"]);
expect("girl 14 ACL window", { ...base, sex: "female", dob: "2012-05-01" }, ["female_acl_window"]);
expect("hours over age (13 y, 15 h)", { ...base, organised_hours_week: 15, free_play_hours_week: 2 }, ["hours_over_age", "sport_to_play_ratio"], ["total_over_16h"]);
expect("early specialisation 11 y", { ...base, dob: "2015-06-01", spec_main_sport: "yes", spec_quit_other: "yes", main_sport_months: 10 }, ["early_specialisation"]);
expect("novice", { ...base, rt_experience: "never" }, ["training_novice"]);
expect("girl 16, 3 months no period", { ...base, sex: "female", dob: "2010-01-01", female_consent: "yes", periods_started: "yes", menarche_age: 12, periods_missed_3: "yes", hormonal_contraception: "no" }, ["secondary_amenorrhoea"]);
expect("REDs: skips meals + losing weight", { ...base, meals_skipped: "often", weight_goal: "yes_lose" }, ["reds_risk"]);
expect("REDs: one sign + bone stress", { ...base, meals_skipped: "often", bone_stress: "Left shin 2025" }, ["reds_risk", "bone_stress_history"]);
expect("one REDs sign alone: no flag", { ...base, meals_skipped: "often" }, [], ["reds_risk"]);
expect("short sleep 15 y", { ...base, dob: "2011-01-01", sleep_hours: 7 }, ["short_sleep"]);
expect("low wellbeing", { ...base, feeling_lately: 2 }, ["low_wellbeing"]);
expect("'none' typed in text = no flag", { ...base, health_medications: "None", surgery_or_hospital: "no" }, [], ["medication_note", "recent_hospital_or_surgery"]);
expect("cricket back pain sometimes", { ...base, main_sport: "cricket", back_pain_extension: "sometimes" }, ["back_pain_extension"]);

// Validation and visibility
const v1 = validate({ ...base, consent_collect: "no" });
console.log(v1.some((x) => /consent/.test(x)) ? "ok   no consent blocks saving" : (bad++, "FAIL no consent should block saving"));
const v2 = validate({ ...base, guardian_name: "" });
console.log(v2.some((x) => /guardian/.test(x)) ? "ok   under-18 needs guardian" : (bad++, "FAIL under-18 needs guardian"));
const fem = SECTIONS.find((s) => s.id === "female")!;
console.log(!sectionShown(fem, base) && sectionShown(fem, { ...base, sex: "female" }) ? "ok   periods section only for girls/women" : (bad++, "FAIL female section visibility"));
const preg = SECTIONS.flatMap((s) => s.questions).find((q) => q.id === "pregnant")!;
console.log(!questionShown(preg, base) ? "ok   pregnancy question hidden under 18" : (bad++, "FAIL pregnancy visibility"));
const lines = answerLines({ ...base, health_heart: "yes", health_medications: "Ventolin", periods_12m: "0_to_2" }).join("\n");
console.log(!/Ventolin|heart|period/i.test(lines) ? "ok   health / period answers not sent to Claude" : (bad++, "FAIL private answers leak into prompt lines"));
console.log(`${FLAG_RULES.length} flag rules in the spec.`);
if (bad) { console.error(`${bad} failed`); process.exit(1); }
console.log("All good.");
