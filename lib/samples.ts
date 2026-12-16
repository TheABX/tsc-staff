// Made-up results for "Sample Athlete" (70 kg), one set per sport, so staff can see how a screening report looks.
import type { AthleteData } from "./parse";

export const SAMPLE_NAME = "Sample Athlete";
export const SAMPLE_FOLDER = "Sample-Athlete";

const cmj = { cmj_jh: 38.2, cmj_rsi: 0.52, cmj_wkg: 55.4, cmj_asym_push: 6.5, cmj_asym_land: 9.0, slcmj_L: 18.4, slcmj_R: 16.1, slcmj_asym: 12.5 };

const BY_SPORT: Record<string, Record<string, number>> = {
  sprinting: { ...cmj, dj_rsi: 1.92, imtp_rel: 3.4, imtp_net: 23.5, sol_L: 2.21, sol_R: 1.88, sol_asym: 14.9, ham_L: 3.9, ham_R: 3.4, ham_asym: 12.8, sprint_10: 1.86, fly_20: 2.05 },
  "middle-distance": { ...cmj, cmj_jh: 31.5, cmj_rsi: 0.41, cmj_wkg: 47.8, imtp_rel: 3.1, imtp_net: 20.6, sol_L: 1.95, sol_R: 1.72, sol_asym: 11.8 },
  afl: { ...cmj, imtp_rel: 3.3, imtp_net: 22.6, sol_L: 2.21, sol_R: 1.88, sol_asym: 14.9, ham_L: 3.9, ham_R: 3.4, ham_asym: 12.8, knee_L: 3.1, knee_R: 2.9, knee_asym: 6.5, sprint_10: 1.84 },
  hyrox: { ...cmj, imtp_rel: 3.2, imtp_net: 21.6, isq_rel: 2.6, ssq_L: 1.8, ssq_R: 1.6, ssq_asym: 11.1, ham_L: 3.6, ham_R: 3.4, ham_asym: 5.6, sol_L: 2.0, sol_R: 1.9, sol_asym: 5.0, vbt_rel: 1.7, grip_L: 48, grip_R: 45, grip_asym: 6.3, cmjf_post: 33.6, cmjf_drop: 12, run_1km: 228 },
};

export const sampleSports = Object.keys(BY_SPORT);

export function sampleAthlete(sport: string): AthleteData | null {
  const m = BY_SPORT[sport];
  if (!m) return null;
  return {
    key: "sampleathlete", name: SAMPLE_NAME, massKg: 70, date: new Date().toISOString().slice(0, 10),
    metrics: { ...m }, screenshots: [], trialCount: 0,
    notes: ["SAMPLE REPORT: made-up results to show the layout. Not a real athlete."],
  };
}
