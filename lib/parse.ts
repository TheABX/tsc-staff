// Turns a session folder (Fight Tech backup + screenshots + optional manual CSV) into per-athlete data.
import { TESTS } from "./sports";

const G = 9.81;

export interface Screenshot {
  pathname: string;
  name: string;
  testId: string | null; // null = code not recognised
  side?: "L" | "R";
  how?: "name" | "screen" | "time" | "manual"; // how it was matched to the athlete and test
}

/** One trial in the Fight Tech backup, with the moment it was saved (ms since 1970). */
export interface Trial {
  id: string;               // the app's file_name for the trial
  peaks: number[];          // peak force (kg) or jump height (cm) of each rep, to match against a screenshot
  athleteKey: string;
  athlete: string;
  testId: string | null;
  side?: "L" | "R";
  exercise: string;
  at: number;
}

/** "2026-12-12 18:05" is the phone's local time; tzOffsetMin is the browser's getTimezoneOffset(). */
function trialTime(t: any, tzOffsetMin: number): number {
  const id = String(t.file_name ?? "");
  if (/^\d{13}$/.test(id)) return Number(id); // the app names each trial file by its save time
  const m = String(t.date ?? "").match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0)) + tzOffsetMin * 60_000;
}

/** Force over time for one isometric test and side, from the app's readings (kg against ms from the start). */
export interface Curve { testId: string; side?: "L" | "R"; peakKg: number; points: { ms: number; kg: number }[] }

export interface AthleteData {
  key: string;
  name: string;
  massKg?: number;
  date?: string;
  metrics: Record<string, number>;
  screenshots: Screenshot[];
  trialCount: number;
  notes: string[]; // data-quality notes found while parsing
  growth?: { brief: string; line: string } | null;
  /** Sex and whole-year age at the test date, from the CRM: picks the benchmark group (lib/sports.ts benchmarkFor). */
  profile?: { sex: "female" | "male" | null; age: number | null; dominantArm?: "left" | "right" | "both" | null; kickingLeg?: "left" | "right" | "both" | null } | null;
  /** The athlete's previous report for this sport, for "change since last test". */
  previous?: { date: string; metrics: Record<string, number> } | null;
  /** Latest onboarding / screening answers, summarised (lib/onboarding.ts screeningBrief). */
  screening?: { date: string; lines: string[]; flags: { level: string; label: string }[] } | null;
  curves?: Curve[]; // isometric force-time points for the report graphs (from screenshot reads) // junior growth & maturation, from the CRM (lib/growth.ts)
}

export const keyOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

const tidyName = (s: string) =>
  s.replace(/[-_.]+/g, " ").replace(/\s+/g, " ").trim().replace(/\b\w/g, (c) => c.toUpperCase());

function athlete(map: Map<string, AthleteData>, rawName: string): AthleteData {
  const name = tidyName(rawName);
  const key = keyOf(name);
  if (!map.has(key)) map.set(key, { key, name, metrics: {}, screenshots: [], trialCount: 0, notes: [] });
  return map.get(key)!;
}

const asym = (l: number, r: number) => {
  const m = Math.max(l, r);
  return m > 0 ? ((l - r) / m) * 100 : 0;
};
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const num = (v: unknown) => (typeof v === "number" ? v : parseFloat(String(v ?? "")));

/** Which test an exercise name shown in the app (or read off a screenshot) is. */
export function testFromExercise(ex: string): string | null {
  const e = ex.toLowerCase();
  if (/drop/.test(e)) return "dj";
  if (/fatigue/.test(e)) return "cmj_fatigue";
  if (/single|sl.?cmj|one.?leg/.test(e)) return "slcmj";
  if (/counter|cmj/.test(e)) return "cmj";
  return isoTestFromExercise(ex);
}

/** Which test an isometric "basic" capture is, from the exercise name typed in the app. */
function isoTestFromExercise(ex: string): string | null {
  const e = ex.toLowerCase();
  if (/(mid.?thigh|imtp|pull)/.test(e)) return "imtp";
  if (/(split|lunge)/.test(e)) return "split_squat";
  if (/squat/.test(e)) return "iso_squat";
  if (/(soleus|calf|plantar)/.test(e)) return "soleus";
  if (/(ham|90.?90|posterior)/.test(e)) return "hamstring";
  if (/grip/.test(e)) return "grip";
  if (/knee|quad/.test(e)) return "knee_ext";
  return null;
}

// ---------------- Fight Tech backup ----------------
/** sideFix: corrected left/right for trials (by file_name), taken from the screenshots. */
/** onlyDate: "YYYY-MM-DD" to use just that day's trials, or "latest" for the most recent day in the export
 *  (the export is a full backup of everything ever recorded). */
export function parseFightTech(text: string, map: Map<string, AthleteData>, tzOffsetMin = 0, sideFix: Record<string, "L" | "R"> = {}, onlyDate?: string): Trial[] {
  const trials: Trial[] = [];
  const root = JSON.parse(text);
  const data = root?.data ?? root;
  const lists: { key: string; items: any[] }[] = [];
  for (const [k, v] of Object.entries<any>(data)) {
    if (!/Data$/.test(k)) continue;
    try {
      const items = typeof v === "string" ? JSON.parse(v) : v;
      if (Array.isArray(items)) lists.push({ key: k, items });
    } catch {
      /* not a trial list */
    }
  }

  type Jump = { a: AthleteData; d: any; kind: "cmj" | "slcmj" | "dj" | "cmj_fatigue" | "other"; side?: "L" | "R"; date: string; w: number };
  const jumps: Jump[] = [];
  const isos: { a: AthleteData; d: any; test: string | null; side?: "L" | "R"; weight: number; exercise: string }[] = [];

  const dayOf = (t: any) => String(t?.date ?? "").slice(0, 10);
  let day = onlyDate;
  if (day === "latest") day = lists.flatMap((l) => l.items.map(dayOf)).filter(Boolean).sort().pop();
  for (const { items } of lists) {
    for (const t of items) {
      if (day && dayOf(t) !== day) continue;
      // A record can hold several reps (force block sets); use the best one and remember them all.
      const reps: any[] = Array.isArray(t?.data) ? t.data.filter((x: any) => x && typeof x === "object") : [];
      if (!reps.length || !t.name) continue;
      const isJump = reps[0].jump_height !== undefined;
      const score = (x: any) => num(isJump ? x.jump_height : x.peak_force) || 0;
      const d = reps.reduce((b, x) => (score(x) > score(b) ? x : b));
      const id = String(t.file_name ?? "");
      const a = athlete(map, String(t.name));
      a.trialCount++;
      const w = num(t.weight);
      if (t.date && (!a.date || t.date > a.date)) {
        a.date = t.date;
        if (w > 0) a.massKg = w;
      }
      if (!a.massKg && w > 0) a.massKg = w;
      const ex = String(t.exercise ?? t.exercise_object?.name ?? "");
      const side: "L" | "R" | undefined = sideFix[id] ?? (t.left_right === "L" || t.left_right === "R" ? t.left_right : undefined);
      const peaks = reps.map(score);

      if (d.jump_height !== undefined) {
        const exl = ex.toLowerCase();
        const singleLeg = String(t.exercise_object?.leg ?? "2") === "1" || /single/.test(exl);
        const kind = /drop/.test(exl) ? "dj" : singleLeg ? "slcmj" : /fatigue/.test(exl) ? "cmj_fatigue" : /counter|cmj/.test(exl) || t.exercise_object?.type === "CMJ" ? "cmj" : "other";
        jumps.push({ a, d, kind, side, date: t.date ?? "", w });
        trials.push({ id, peaks, athleteKey: a.key, athlete: a.name, testId: kind === "other" ? null : kind, side, exercise: ex, at: trialTime(t, tzOffsetMin) });
      } else if (d.peak_force !== undefined) {
        isos.push({ a, d, test: isoTestFromExercise(ex), side, weight: w, exercise: ex });
        // Peak force right at the end of the test window: the effort was still building, so it may not be a true max.
        const ttp = Math.max(...reps.map((x) => num(x.time_to_peak_force) || 0)), win = num(t.test_time) * 1000;
        if (ttp && win && ttp >= win * 0.9) {
          const msg = `${ex || "Isometric"}${side ? ` ${side}` : ""}: peak force came at the very end of the ${num(t.test_time)} s test (${(ttp / 1000).toFixed(1)} s). The effort may not have reached a true max; consider a longer test time or a re-test.`;
          if (!a.notes.includes(msg)) a.notes.push(msg);
        }
        trials.push({ id, peaks, athleteKey: a.key, athlete: a.name, testId: isoTestFromExercise(ex), side, exercise: ex, at: trialTime(t, tzOffsetMin) });
      }
    }
  }

  // CMJ: best trial by jump height; asymmetry averaged over trials.
  const byAthlete = <T extends { a: AthleteData }>(xs: T[]) => {
    const m = new Map<string, T[]>();
    xs.forEach((x) => m.set(x.a.key, [...(m.get(x.a.key) ?? []), x]));
    return m;
  };

  byAthlete(jumps.filter((j) => j.kind === "cmj")).forEach((list) => {
    const a = list[0].a;
    const best = list.reduce((b, j) => (num(j.d.jump_height) > num(b.d.jump_height) ? j : b));
    const d = best.d;
    const mass = best.w || a.massKg || 0;
    a.metrics.cmj_jh = num(d.jump_height);
    a.metrics.cmj_rsi = num(d.rsi);
    a.metrics.cmj_rpf = num(d.normalised_peak_force);
    a.metrics.cmj_pf = num(d.peak_force) * G;
    if (mass) a.metrics.cmj_wkg = num(d.peak_power) / mass;
    a.metrics.cmj_ttt = num(d.unweight_time) + num(d.brake_time) + num(d.propulsion_time);
    a.metrics.cmj_dip = num(d.squat_distance);
    const push = list.filter((j) => j.d.impulse_l !== undefined).map((j) => asym(num(j.d.impulse_l), num(j.d.impulse_r)));
    const land = list.filter((j) => j.d.peak_landing_force_l !== undefined).map((j) => asym(num(j.d.peak_landing_force_l), num(j.d.peak_landing_force_r)));
    if (push.length) a.metrics.cmj_asym_push = mean(push);
    if (land.length) a.metrics.cmj_asym_land = mean(land);
    a.metrics.cmj_trials = list.length;
    // Data-quality checks
    const fh = num(d.flight_height);
    if (fh && Math.abs(fh - a.metrics.cmj_jh) > 3)
      a.notes.push(`Best CMJ: jump height ${a.metrics.cmj_jh.toFixed(1)} cm vs flight-time height ${fh.toFixed(1)} cm. Check the athlete stood still before jumping.`);
  });

  // Jump power under fatigue: CMJs named "CMJ fatigue" in the app, after the fatigue bout.
  // The fresh CMJ (above) is the 'before' value.
  byAthlete(jumps.filter((j) => j.kind === "cmj_fatigue")).forEach((list) => {
    const a = list[0].a;
    a.metrics.cmjf_post = Math.max(...list.map((j) => num(j.d.jump_height)));
    if (a.metrics.cmj_jh) a.metrics.cmjf_drop = ((a.metrics.cmj_jh - a.metrics.cmjf_post) / a.metrics.cmj_jh) * 100;
    else a.notes.push("Jump power under fatigue: no fresh CMJ found to compare with, so the drop couldn't be worked out.");
  });

  byAthlete(jumps.filter((j) => j.kind === "slcmj")).forEach((list) => {
    const a = list[0].a;
    for (const s of ["L", "R"] as const) {
      const hs = list.filter((j) => j.side === s).map((j) => num(j.d.jump_height));
      if (hs.length) a.metrics[`slcmj_${s}`] = Math.max(...hs);
    }
    if (a.metrics.slcmj_L && a.metrics.slcmj_R) a.metrics.slcmj_asym = asym(a.metrics.slcmj_L, a.metrics.slcmj_R);
  });

  byAthlete(jumps.filter((j) => j.kind === "dj")).forEach((list) => {
    const a = list[0].a;
    a.metrics.dj_rsi = Math.max(...list.map((j) => num(j.d.rsi)));
  });

  // Isometrics: best peak per test (and side).
  for (const { a, d, test, side, weight } of isos) {
    const mass = weight || a.massKg || 0;
    if (!test || !mass) continue;
    if (test === "iso_squat") {
      // Total force is the result; per-plate force gives the left–right split.
      addIsoPeak(a, test, undefined, num(d.peak_force), mass);
      if (d.peak_force_l !== undefined) {
        addIsoPeak(a, test, "L", num(d.peak_force_l), mass);
        addIsoPeak(a, test, "R", num(d.peak_force_r), mass);
      }
      continue;
    }
    // Isometrics are done on the inline pull load cell (one channel, tension only). A capture with
    // left/right channels came off the force plates instead, so its peak includes body weight.
    const plates = d.peak_force_l !== undefined;
    if (side || !plates || test === "imtp") addIsoPeak(a, test, side, num(d.peak_force), mass, plates ? "plates" : "loadcell");
    else {
      addIsoPeak(a, test, "L", num(d.peak_force_l), mass);
      addIsoPeak(a, test, "R", num(d.peak_force_r), mass);
    }
  }
  updateAsymmetry(map);
  const unnamed = isos.filter((i) => !i.test);
  if (unnamed.length)
    for (const i of unnamed)
      if (!i.a.notes.some((n) => n.startsWith("Isometric")))
        i.a.notes.push(`Isometric captures named "${i.exercise || "unnamed"}" could not be matched to a test. Name the exercise in the app (e.g. "IMTP", "Soleus L") or add it to the manual sheet.`);
  return trials.filter((t) => Number.isFinite(t.at)).sort((x, y) => x.at - y.at);
}

/** Records one isometric peak (kg-force) as the athlete's result for that test, keeping the best.
 *  source "loadcell" (default): the inline pull device, which reads the pull only, without body weight.
 *  source "plates": force plates, whose peak is ground reaction force and so includes body weight. */
export function addIsoPeak(a: AthleteData, test: string, side: "L" | "R" | undefined, pk: number, mass: number, source: "loadcell" | "plates" = "loadcell") {
  if (!pk || !mass) return;
  const set = (k: string, v: number) => {
    if (!(k in a.metrics) || v > a.metrics[k]) a.metrics[k] = v;
  };
  if (test === "imtp") {
    // Work in gross force (pull + body weight, as a force plate reads it) so the ×BW and N/kg benchmarks hold for both.
    const gross = source === "plates" ? pk : pk + mass;
    set("imtp_rel", gross / mass);
    set("imtp_net", ((gross - mass) * G) / mass);
    set("imtp_pf", gross * G);
  } else if (test === "iso_squat" && !side) {
    set("isq_rel", pk / mass);
    set("isq_pf", pk * G);
  } else if (side && (test === "soleus" || test === "hamstring" || test === "grip" || test === "knee_ext" || test === "iso_squat" || test === "split_squat")) {
    const pfx = ({ soleus: "sol", hamstring: "ham", knee_ext: "knee", grip: "grip", iso_squat: "isq", split_squat: "ssq" } as Record<string, string>)[test];
    set(`${pfx}_${side}`, test === "soleus" || test === "iso_squat" || test === "split_squat" ? pk / mass : test === "grip" ? pk : (pk * G) / mass);
  }
}

export function updateAsymmetry(map: Map<string, AthleteData>) {
  for (const a of Array.from(map.values()))
    for (const p of ["sol", "ham", "grip", "knee", "isq", "ssq", "cod"])
      if (a.metrics[`${p}_L`] && a.metrics[`${p}_R`]) a.metrics[`${p}_asym`] = asym(a.metrics[`${p}_L`], a.metrics[`${p}_R`]);
}

// ---------------- Manual CSV: athlete,metric,value ----------------
export function parseManualCsv(text: string, map: Map<string, AthleteData>) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const header = lines.shift()?.toLowerCase().split(",").map((h) => h.trim()) ?? [];
  const ia = header.indexOf("athlete"), im = header.indexOf("metric"), iv = header.indexOf("value");
  if (ia < 0 || im < 0 || iv < 0) throw new Error("Manual sheet needs the columns: athlete, metric, value");
  for (const line of lines) {
    const cells = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const v = parseFloat(cells[iv]);
    if (!cells[ia] || !cells[im] || Number.isNaN(v)) continue;
    const a = athlete(map, cells[ia]);
    const metric = cells[im];
    if (metric === "body_mass") a.massKg = v;
    else a.metrics[metric] = v;
  }
  // VBT estimated 1RM (kg) entered by hand: also report it relative to body mass.
  for (const a of Array.from(map.values())) if (a.metrics.vbt_e1rm && a.massKg) a.metrics.vbt_rel = a.metrics.vbt_e1rm / a.massKg;
  for (const a of Array.from(map.values()))
    for (const p of ["sol", "ham", "grip", "knee", "isq", "ssq", "cod"])
      if (a.metrics[`${p}_L`] && a.metrics[`${p}_R`]) a.metrics[`${p}_asym`] = asym(a.metrics[`${p}_L`], a.metrics[`${p}_R`]);
}

// ---------------- Screenshots: First-Last_CODE[-L|-R]_anything.png ----------------
const CODE_TO_TEST = Object.fromEntries(Object.values(TESTS).map((t) => [t.code, t.id]));

export function parseScreenshotName(fileName: string): { athlete: string; testId: string | null; side?: "L" | "R" } | null {
  const base = fileName.replace(/\.[a-z0-9]+$/i, "");
  const parts = base.split("_");
  if (parts.length < 2) return null;
  const [rawCode, rawSide] = parts[1].toUpperCase().split("-");
  const side = rawSide === "L" || rawSide === "R" ? rawSide : undefined;
  return { athlete: parts[0], testId: CODE_TO_TEST[rawCode] ?? null, side };
}

/** Only names that follow the convention with a known test code count (so "IMG_1234.PNG" is not an athlete called Img). */
export function addScreenshot(map: Map<string, AthleteData>, pathname: string, fileName: string) {
  const p = parseScreenshotName(fileName);
  if (!p || !p.testId) return false;
  const a = athlete(map, p.athlete);
  a.screenshots.push({ pathname, name: fileName, testId: p.testId, side: p.side, how: "name" });
  return true;
}

export function addMatchedScreenshot(map: Map<string, AthleteData>, athleteName: string, s: Screenshot) {
  athlete(map, athleteName).screenshots.push(s);
}

/**
 * The trial a screenshot belongs to: the last trial saved before it was taken.
 * Screenshots are taken straight after each trial, so anything more than 10 minutes later is left unmatched.
 */
export function trialForScreenshot(trials: Trial[], takenAt: number, maxGapMs = 10 * 60_000, slackMs = 5_000): Trial | null {
  let best: Trial | null = null;
  for (const t of trials) if (t.at <= takenAt + slackMs) best = t; else break;
  return best && takenAt - best.at <= maxGapMs ? best : null;
}
