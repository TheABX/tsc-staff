// Growth and maturation for junior athletes, following the development philosophy (content/philosophy/development.md):
// measure standing height, sitting height and body mass every 3 months; growth faster than about 7.2 cm/yr is a
// load-management flag; maturity offset is only a rough estimate (poor for girls and early/late maturers).

/** Growth checks run from the 9th birthday until the 18th (covers girls' spurt ~10–14 and boys' ~12–16). */
export const GROWTH_AGE_FROM = 9;
export const GROWTH_AGE_TO = 17;
export const CHECK_EVERY_DAYS = 91; // every 3 months
export const FAST_GROWTH_CM_YR = 7.2;
// Height is measured to about ±0.3 cm, so a rate over 8 weeks carries ±4.9 cm/yr of noise; over 12–13 weeks ±3 cm/yr
// (research/tests/growth.md). Height changes under 0.8 cm between two checks are within measurement error.
const MIN_GAP_DAYS = 84;
export const HEIGHT_NOISE_CM = 0.8;
// The Moore 2015 maturity offset is only usable for boys of about 13–15; it is biased by up to 1.4 years for early and
// late maturers and for girls, so it is not shown outside that range.
const OFFSET_AGE_FROM = 13;
const OFFSET_AGE_TO = 15;

export type Sex = "female" | "male";
export interface GrowthRow { id: string; athlete_id: string; measured_on: string; height_cm: number; sitting_height_cm: number | null; mass_kg: number | null; note: string | null }

const DAY = 86_400_000;
const days = (a: string, b: string) => (Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY;
/** Decimal age in years on a date. */
export const decimalAge = (dob: string, on: string) => days(dob, on) / 365.25;

export const inGrowthRange = (dob: string | null, on: string) => {
  if (!dob) return false;
  const age = decimalAge(dob, on);
  return age >= GROWTH_AGE_FROM && age < GROWTH_AGE_TO + 1;
};

/** Years from peak height velocity (negative = before). Moore et al. 2015: boys use sitting height, girls standing height. */
export function maturityOffset(sex: Sex | null, age: number, height: number, sitting: number | null): number | null {
  if (sex === "male" && sitting) return -8.128741 + 0.0070346 * (age * sitting);
  if (sex === "female") return -7.709133 + 0.0042232 * (age * height);
  return null;
}

export type Stage = "pre" | "circa" | "post";
export const STAGE_LABEL: Record<Stage, string> = {
  pre: "Before the growth spurt (pre-PHV)",
  circa: "Around the growth spurt (circa-PHV)",
  post: "After the growth spurt (post-PHV)",
};
const stageOf = (offset: number): Stage => (offset < -1 ? "pre" : offset > 1 ? "post" : "circa");

export interface GrowthRate { cmPerYear: number; from: string; to: string; cm: number }
/** Annualised height change from the latest check back to the most recent check at least 12 weeks earlier. */
export function growthRate(rows: GrowthRow[]): GrowthRate | null {
  const sorted = [...rows].sort((a, b) => a.measured_on.localeCompare(b.measured_on));
  const last = sorted[sorted.length - 1];
  if (!last) return null;
  const prev = [...sorted].reverse().find((r) => days(r.measured_on, last.measured_on) >= MIN_GAP_DAYS);
  if (!prev) return null;
  const cm = last.height_cm - prev.height_cm;
  return { cmPerYear: (cm / days(prev.measured_on, last.measured_on)) * 365.25, from: prev.measured_on, to: last.measured_on, cm };
}

export interface GrowthSummary {
  applies: boolean;           // athlete is in the growth-check age range
  age: number | null;
  latest: GrowthRow | null;
  rate: GrowthRate | null;
  fast: boolean;              // growing faster than 7.2 cm/yr
  offset: number | null;
  stage: Stage | null;
  due: boolean;               // no check in the last 3 months
  nextDue: string | null;
  flags: string[];            // short warnings for staff
  guidance: string[];         // what to change in training
}

export function summariseGrowth(dob: string | null, sex: Sex | null, rows: GrowthRow[], today: string): GrowthSummary {
  const sorted = [...rows].sort((a, b) => a.measured_on.localeCompare(b.measured_on));
  const latest = sorted[sorted.length - 1] ?? null;
  const applies = inGrowthRange(dob, today);
  const age = dob ? decimalAge(dob, today) : null;
  const rate = growthRate(sorted);
  const fast = !!rate && rate.cmPerYear >= FAST_GROWTH_CM_YR;
  const ageAtCheck = latest && dob ? decimalAge(dob, latest.measured_on) : null;
  const offset = latest && ageAtCheck !== null && sex === "male" && ageAtCheck >= OFFSET_AGE_FROM && ageAtCheck < OFFSET_AGE_TO + 1
    ? maturityOffset(sex, ageAtCheck, latest.height_cm, latest.sitting_height_cm) : null;
  const stage = offset === null ? null : stageOf(offset);
  const nextDue = latest ? new Date(Date.parse(`${latest.measured_on}T00:00:00Z`) + CHECK_EVERY_DAYS * DAY).toISOString().slice(0, 10) : null;
  const due = applies && (!latest || (nextDue !== null && nextDue <= today));

  const flags: string[] = [];
  const guidance: string[] = [];
  if (fast) {
    flags.push(`Growing fast: ${rate!.cmPerYear.toFixed(1)} cm/yr (flag above ${FAST_GROWTH_CM_YR}). Growth-related injury risk roughly doubles.`);
    guidance.push(
      "Halve jump and plyometric contacts and swap to low-amplitude jumps; keep the strength sets.",
      "Watch for knee pain below the kneecap (Osgood-Schlatter) and heel pain (Sever's): modify load rather than stop playing.",
      "Measure again in 3 months.",
    );
  }
  if (stage === "circa" || fast)
    guidance.push("Expect sprint, jump and coordination scores to stall or dip in the 12 months around the spurt. This is growth, not a training failure.");
  if (stage === "pre" && !fast) guidance.push("Before the spurt: build movement skill, bodyweight strength and speed through games; plyometrics as play.");
  if (stage === "post" && !fast) guidance.push("After the spurt: progressive strength becomes the base, then power; hypertrophy now helps.");
  if (applies && !latest) flags.push("No growth check yet. Measure standing height, sitting height and body mass.");
  else if (due) flags.push(`Growth check due (last measured ${latest!.measured_on}).`);
  if (applies && sorted.length >= 1 && !rate) flags.push("Growth rate needs a second check at least 12 weeks after the first.");
  if (rate && Math.abs(rate.cm) < HEIGHT_NOISE_CM) flags.push(`Height changed ${rate.cm.toFixed(1)} cm between checks, within measurement error (${HEIGHT_NOISE_CM} cm): treat the rate as rough.`);
  if (applies && age !== null && age >= 16 && rate && rate.cmPerYear < 1) flags.push("Growth has nearly stopped (under 1 cm/yr): checks can ease off.");
  return { applies, age, latest, rate, fast, offset, stage, due, nextDue, flags, guidance };
}

/** One paragraph for Claude prompts (programs, reports). Empty when growth doesn't apply and nothing is recorded. */
export function growthBrief(g: GrowthSummary): string {
  if (!g.applies && !g.latest) return "";
  const parts = [`Growth and maturation (junior athlete, age ${g.age?.toFixed(1) ?? "unknown"}):`];
  if (!g.latest) parts.push("no height measurements yet, so maturity is unknown; plan conservatively and recommend measuring height, sitting height and mass every 3 months.");
  else {
    parts.push(`latest height ${g.latest.height_cm} cm${g.latest.sitting_height_cm ? `, sitting height ${g.latest.sitting_height_cm} cm` : ""}${g.latest.mass_kg ? `, mass ${g.latest.mass_kg} kg` : ""} on ${g.latest.measured_on}.`);
    parts.push(g.rate ? `Growth rate ${g.rate.cmPerYear.toFixed(1)} cm/yr (${g.rate.from} to ${g.rate.to})${g.fast ? `: ABOVE the ${FAST_GROWTH_CM_YR} cm/yr flag, so this athlete is in a growth spurt` : ""}.` : "Growth rate not known yet (needs two checks at least 12 weeks apart).");
    if (g.stage) parts.push(`Estimated maturity: ${STAGE_LABEL[g.stage]}, offset ${g.offset!.toFixed(1)} years from peak height velocity (Moore 2015; a rough estimate, used only for boys 13–15; the growth rate is the main guide).`);
  }
  if (g.guidance.length) parts.push(`Apply: ${g.guidance.join(" ")}`);
  return parts.join(" ");
}
