// Made-up results for one "Sample …" athlete per sport (70 kg; the AFL one is a 54 kg 14-year-old), so staff can see how a screening report looks.
import type { AthleteData, Curve } from "./parse";
import { STAGE_LABEL, growthBrief, summariseGrowth, type GrowthRow } from "./growth";

/** One made-up athlete per sport; "Sample" in front so they can't be mistaken for real people. */
export const SAMPLE_NAMES: Record<string, string> = {
  sprinting: "Sample Mia Taylor",
  "middle-distance": "Sample Darren Jones",
  afl: "Sample Sam Carter",
  hyrox: "Sample John Smith",
};
export const SAMPLE_AGES: Record<string, number> = { sprinting: 17, "middle-distance": 24, afl: 14, hyrox: 32 };

/** Force-time readings (force at 0.1/0.2/0.3 s and the peak) taken from real load-cell captures, for the report graphs.
 *  Example captures for the layout, not this athlete's numbers. */
const pt = (f100: number, f200: number, f300: number, ttp: number, peak: number) =>
  ({ peakKg: peak, points: [{ ms: 0, kg: 0 }, { ms: 100, kg: f100 }, { ms: 200, kg: f200 }, { ms: 300, kg: f300 }, { ms: ttp, kg: peak }] });
const CURVES: Curve[] = [
  { testId: "soleus", side: "L", ...pt(4.57, 7.84, 10.76, 436, 12.32) },
  { testId: "soleus", side: "R", ...pt(4.33, 4.41, 4.57, 3444, 11.16) },
  { testId: "knee_ext", side: "L", ...pt(4.07, 6.32, 8.85, 1612, 17.31) },
  { testId: "knee_ext", side: "R", ...pt(5.05, 7.77, 10.53, 1876, 15.18) },
];
const sampleCurves = (sport: string) => CURVES.filter((c) => c.testId !== "knee_ext" || sport === "afl");

/** Every sample's report folder starts with this (reports/Sample-...). */
export const SAMPLE_PREFIX = "Sample-";

const cmj = { cmj_jh: 38.2, cmj_rsi: 0.52, cmj_wkg: 55.4, cmj_asym_push: 6.5, cmj_asym_land: 9.0, slcmj_L: 18.4, slcmj_R: 16.1, slcmj_asym: 12.5 };

const BY_SPORT: Record<string, Record<string, number>> = {
  sprinting: { ...cmj, dj_rsi: 1.92, imtp_rel: 3.4, imtp_net: 23.5, sol_L: 2.21, sol_R: 1.88, sol_asym: 14.9, ham_L: 3.9, ham_R: 3.4, ham_asym: 12.8, sprint_10: 1.86, fly_20: 2.05 },
  "middle-distance": { ...cmj, cmj_jh: 31.5, cmj_rsi: 0.41, cmj_wkg: 47.8, imtp_rel: 3.1, imtp_net: 20.6, sol_L: 1.95, sol_R: 1.72, sol_asym: 11.8 },
  afl: { ...cmj, imtp_rel: 3.3, imtp_net: 22.6, sol_L: 2.21, sol_R: 1.88, sol_asym: 14.9, ham_L: 3.9, ham_R: 3.4, ham_asym: 12.8, knee_L: 3.1, knee_R: 2.9, knee_asym: 6.5, sprint_10: 1.84 },
  hyrox: { ...cmj, imtp_rel: 3.2, imtp_net: 21.6, isq_rel: 2.6, ssq_L: 1.8, ssq_R: 1.6, ssq_asym: 11.1, ham_L: 3.6, ham_R: 3.4, ham_asym: 5.6, sol_L: 2.0, sol_R: 1.9, sol_asym: 5.0, vbt_rel: 1.7, grip_L: 48, grip_R: 45, grip_asym: 6.3, cmjf_post: 33.6, cmjf_drop: 12, run_1km: 228 },
};

export const sampleSports = Object.keys(BY_SPORT);

const SAMPLE_SEX: Record<string, "female" | "male"> = { sprinting: "female", "middle-distance": "male", afl: "male", hyrox: "male" };
/** A made-up earlier test about 10 weeks before, so the sample shows which changes count as real. */
const PREVIOUS: Record<string, Record<string, number>> = {
  sprinting: { cmj_jh: 34.6, cmj_rsi: 0.5, dj_rsi: 1.85, imtp_rel: 3.05, sol_L: 2.15, sol_R: 1.95, ham_L: 3.8, ham_R: 3.3, sprint_10: 1.88, fly_20: 2.07, slcmj_asym: 11.0 },
  afl: { cmj_jh: 33.0, cmj_rsi: 0.5, imtp_net: 20.1, sol_L: 2.1, sol_R: 1.9, ham_L: 3.8, ham_R: 3.5, knee_L: 3.0, knee_R: 2.9, sprint_10: 1.83, slcmj_asym: 4.0 },
};
const sampleExtras = (sport: string, today: string) => {
  const back = new Date(Date.parse(`${today}T00:00:00Z`) - 70 * 86_400_000).toISOString().slice(0, 10);
  return { profile: { sex: SAMPLE_SEX[sport] ?? null, age: SAMPLE_AGES[sport] ?? null }, previous: PREVIOUS[sport] ? { date: back, metrics: PREVIOUS[sport] } : null };
};

/** The AFL sample is a 14-year-old boy in a growth spurt, to show how growth shows up in a report. */
function sampleGrowth(today: string) {
  const back = (days: number) => new Date(Date.parse(`${today}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
  const dob = back(Math.round(14.2 * 365.25));
  const row = (id: string, d: number, h: number, sh: number, kg: number): GrowthRow => ({ id, athlete_id: "sample", measured_on: back(d), height_cm: h, sitting_height_cm: sh, mass_kg: kg, note: null });
  const g = summariseGrowth(dob, "male", [row("1", 182, 163.0, 83.0, 50.5), row("2", 91, 164.9, 84.0, 52.0), row("3", 0, 167.0, 85.1, 54.0)], today);
  const line = `${g.rate!.cmPerYear.toFixed(1)} cm/yr${g.fast ? " (spurt)" : ""}${g.stage ? ` · ${STAGE_LABEL[g.stage].split(" (")[0].replace("the growth spurt", "spurt").toLowerCase()}` : ""}`;
  return { brief: growthBrief(g), line };
}

export function sampleAthlete(sport: string): AthleteData | null {
  const m = BY_SPORT[sport];
  if (!m) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (sport === "afl") return {
    key: SAMPLE_NAMES[sport].toLowerCase().replace(/[^a-z]/g, ""), name: SAMPLE_NAMES[sport], massKg: 54, date: today, metrics: { ...m, cmj_jh: 33.5, cmj_wkg: 46.2 }, screenshots: [], curves: sampleCurves(sport), trialCount: 0,
    notes: ["SAMPLE REPORT: made-up results to show the layout. Not a real athlete. This sample is a 14-year-old in a growth spurt. The force-time graphs use example load-cell readings, not this athlete's numbers."],
    growth: sampleGrowth(today), ...sampleExtras(sport, today),
  };
  return {
    key: SAMPLE_NAMES[sport].toLowerCase().replace(/[^a-z]/g, ""), name: SAMPLE_NAMES[sport], massKg: 70, date: new Date().toISOString().slice(0, 10),
    metrics: { ...m }, screenshots: [], curves: sampleCurves(sport), trialCount: 0,
    notes: ["SAMPLE REPORT: made-up results to show the layout. Not a real athlete. The force-time graphs use example load-cell readings, not this athlete's numbers."],
    ...sampleExtras(sport, new Date().toISOString().slice(0, 10)),
  };
}
