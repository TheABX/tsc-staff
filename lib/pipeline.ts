// Storage-agnostic pipeline: the API routes pass Vercel Blob readers, the test script passes the local disk.
import { addIsoPeak, addMatchedScreenshot, addScreenshot, keyOf, parseFightTech, parseManualCsv, testFromExercise, trialForScreenshot, updateAsymmetry, type AthleteData, type Trial } from "./parse";
import type { ScreenRead } from "./readShot";
import { renderReport } from "./pdf";
import { buildRows, claudeInterpretation } from "./report";
import { TESTS, type SportDef } from "./sports";

/** takenAt: when the photo was taken (ms), read from the image itself by the upload page. */
/** screen: what Claude read off the screenshot (profile, exercise, clock). */
export interface SessionFile { pathname: string; name: string; size?: number; takenAt?: number; timeFrom?: "photo" | "file"; screen?: ScreenRead | null }
export type Reader = (pathname: string) => Promise<Buffer>;
/** A fix made on the review screen: which athlete and test a screenshot is, or leave it out. */
export type Override = { athlete: string; testId: string | null; side?: "L" | "R" } | "ignore";
/** sessionDate: "YYYY-MM-DD" (default: the most recent day in the export). */
export interface SessionOptions { tzOffsetMin?: number; overrides?: Record<string, Override>; exclude?: string[]; sessionDate?: string }

export interface ShotReview {
  pathname: string; name: string; takenAt?: number;
  athlete: string | null; testId: string | null; side?: "L" | "R";
  how: "name" | "screen" | "time" | "manual" | "ignored" | "unmatched";
  reason?: string;
}
export interface AthleteReview { key: string; name: string; trials: number; tests: string[]; missing: string[]; screenshots: number; metrics: number }

const IMAGE = /\.(png|jpe?g)$/i;
const label = (testId: string | null, side?: string) => `${testId ? TESTS[testId]?.name ?? testId : "Unknown test"}${side ? ` (${side === "L" ? "left" : "right"})` : ""}`;

export async function buildSession(files: SessionFile[], read: Reader, opts: SessionOptions = {}) {
  const map = new Map<string, AthleteData>();
  const log: string[] = [];
  const trials: Trial[] = [];
  const overrides = opts.overrides ?? {};

  // Exports are read twice: once to find each screenshot's trial, then again with any left/right
  // corrected from the screenshots (the app sometimes saves a set under the wrong side).
  const exports: { name: string; text: string }[] = [];
  for (const f of files.filter((f) => /\.(fighttech|json)$/i.test(f.name))) {
    try {
      exports.push({ name: f.name, text: (await read(f.pathname)).toString("utf8") });
    } catch (e: any) {
      log.push(`Could not read ${f.name}: ${e.message}`);
    }
  }
  const parseAll = (into: Map<string, AthleteData>, fix: Record<string, "L" | "R">, say: boolean) => {
    const out: Trial[] = [];
    for (const x of exports) {
      try {
        const day = opts.sessionDate || "latest";
        const t = parseFightTech(x.text, into, opts.tzOffsetMin ?? 0, fix, day);
        out.push(...t);
        if (say) log.push(`Read Fight Tech export: ${x.name} (${t.length} trials from ${day === "latest" ? "its most recent day" : day}; older trials in the backup ignored)`);
      } catch (e: any) {
        if (say) log.push(`Could not read ${x.name}: ${e.message}`);
      }
    }
    return out.sort((p, q) => p.at - q.at);
  };
  const images0 = files.filter((f) => IMAGE.test(f.name) && !overrides[f.pathname]);
  const firstPass = parseAll(new Map(), {}, false);
  const sideFix: Record<string, "L" | "R"> = {};
  const screenTrial = new Map<string, Trial | null>();
  const sidesSeen = new Map<string, Set<"L" | "R">>();
  for (const f of images0) {
    const sc = f.screen;
    if (!sc?.has_result || !sc.athlete || !sc.exercise) continue;
    const t = pickTrial(firstPass, keyOf(sc.athlete), testFromExercise(sc.exercise), sc, f.takenAt, opts.tzOffsetMin ?? 0);
    screenTrial.set(f.pathname, t);
    if (t && sc.side) sidesSeen.set(t.id, (sidesSeen.get(t.id) ?? new Set()).add(sc.side));
  }
  // Only correct a side when every screenshot of that set agrees; if they disagree, leave it and flag it.
  const sideConflict = new Set<string>();
  for (const t of firstPass) {
    const seen = sidesSeen.get(t.id);
    if (!seen) continue;
    if (seen.size > 1) sideConflict.add(t.id);
    else { const [s1] = Array.from(seen); if (t.side && s1 !== t.side) sideFix[t.id] = s1; }
  }
  const fixedSides = Object.keys(sideFix).length;
  if (fixedSides) log.push(`Left/right corrected from the screenshots for ${fixedSides} trial${fixedSides > 1 ? "s" : ""}`);
  trials.push(...parseAll(map, sideFix, true));
  trials.sort((a, b) => a.at - b.at);
  for (const f of files.filter((f) => /\.csv$/i.test(f.name))) {
    try {
      parseManualCsv((await read(f.pathname)).toString("utf8"), map);
      log.push(`Read manual results: ${f.name}`);
    } catch (e: any) {
      log.push(`Could not read ${f.name}: ${e.message}`);
    }
  }

  // Screenshots: a fix from the review screen wins, then a First-Last_CODE name, then the time it was taken.
  const shots: ShotReview[] = [];
  const fromScreen = new Set<string>();
  const images = files.filter((f) => IMAGE.test(f.name)).sort((a, b) => (a.takenAt ?? 0) - (b.takenAt ?? 0));
  for (const f of images) {
    const base = { pathname: f.pathname, name: f.name, takenAt: f.takenAt };
    const o = overrides[f.pathname];
    if (o === "ignore") { shots.push({ ...base, athlete: null, testId: null, how: "ignored" }); continue; }
    if (o) {
      addMatchedScreenshot(map, o.athlete, { pathname: f.pathname, name: f.name, testId: o.testId, side: o.side, how: "manual" });
      shots.push({ ...base, athlete: o.athlete, testId: o.testId, side: o.side, how: "manual" });
      continue;
    }
    if (addScreenshot(map, f.pathname, f.name)) {
      const a = Array.from(map.values()).find((x) => x.screenshots.some((s) => s.pathname === f.pathname))!;
      const s = a.screenshots.find((x) => x.pathname === f.pathname)!;
      shots.push({ ...base, athlete: a.name, testId: s.testId, side: s.side, how: "name" });
      continue;
    }
    // What's on the screen: the profile name, exercise and status-bar clock.
    const sc = f.screen;
    if (sc && !sc.has_result) { shots.push({ ...base, athlete: null, testId: null, how: "ignored", reason: "Blank screen (no result yet), left out" }); continue; }
    if (sc?.athlete && sc.exercise) {
      const known = Array.from(map.values()).find((a) => a.key === keyOf(sc.athlete!));
      const athleteName = known?.name ?? sc.athlete;
      const testId = testFromExercise(sc.exercise);
      const t0 = screenTrial.get(f.pathname) ?? null;
      const t = t0 ? trials.find((x) => x.id === t0.id) ?? t0 : null;
      const side = (t0 && sideConflict.has(t0.id) ? t?.side : sc.side ?? t?.side ?? undefined) as "L" | "R" | undefined;
      addMatchedScreenshot(map, athleteName, { pathname: f.pathname, name: f.name, testId, side, how: "screen" });
      let reason: string | undefined;
      if (sc.mode && !/standard|jump|cmj/i.test(sc.mode)) reason = `${sc.mode} isn't scored in reports yet`;
      else if (!testId) reason = `Exercise "${sc.exercise}" isn't a known test`;
      else if (!known) reason = "Name on screen isn't in the export";
      else if (t0 && sideConflict.has(t0.id)) reason = "Screenshots of this set show different sides (L/R was changed during the set). Check and set the side";
      else if (t0 && sc.side && t0.side && t0.side !== sc.side) reason = `Export had this as ${t0.side === "L" ? "left" : "right"}; corrected to ${sc.side === "L" ? "left" : "right"} from the screen`;
      else if (!t) {
        // The set never saved to the export (e.g. changed exercise or side during the rest countdown): use the screen's numbers.
        const mass = known?.massKg || sc.body_kg || 0;
        const pk = sc.rep_peak_kg || sc.peak_kg;
        if (testId && pk && mass && ["imtp", "soleus", "hamstring", "knee_ext", "grip"].includes(testId)) {
          const a = known ?? Array.from(map.values()).find((x) => x.key === keyOf(athleteName))!;
          if (!a.massKg) a.massKg = mass;
          addIsoPeak(a, testId, side, pk, mass);
          fromScreen.add(a.key);
          a.notes.push(`${TESTS[testId]?.name ?? testId}${side ? ` (${side === "L" ? "left" : "right"})` : ""}: not in the Fight Tech export, so the peak (${pk} kg) was read from the screenshot.`);
          reason = "Not in the export; peak read from the screenshot";
        } else reason = "No matching trial in the export";
      }
      shots.push({ ...base, athlete: athleteName, testId, side, how: "screen", reason });
      continue;
    }
    if (!f.takenAt) { shots.push({ ...base, athlete: null, testId: null, how: "unmatched", reason: "No time on the photo" }); continue; }
    if (!trials.length) { shots.push({ ...base, athlete: null, testId: null, how: "unmatched", reason: "No Fight Tech export to match against" }); continue; }
    const t = trialForScreenshot(trials, f.takenAt);
    if (!t) { shots.push({ ...base, athlete: null, testId: null, how: "unmatched", reason: "No trial in the 10 minutes before it" }); continue; }
    addMatchedScreenshot(map, t.athlete, { pathname: f.pathname, name: f.name, testId: t.testId, side: t.side, how: "time" });
    shots.push({ ...base, athlete: t.athlete, testId: t.testId, side: t.side, how: "time", reason: t.testId ? undefined : `Exercise "${t.exercise}" isn't a known test` });
  }

  // Force-time points for the report graphs, from what each matched isometric screen shows (best peak per test and side).
  const screenOf = new Map(images.map((f) => [f.pathname, f.screen]));
  for (const a of Array.from(map.values())) {
    for (const sh of a.screenshots) {
      const sc = screenOf.get(sh.pathname);
      const peak = sc?.peak_kg ?? sc?.rep_peak_kg;
      if (!sh.testId || !sc || !peak || !sc.time_to_peak_ms || !["imtp", "soleus", "hamstring", "knee_ext", "iso_squat", "split_squat"].includes(sh.testId)) continue;
      const pts = [{ ms: 0, kg: 0 }];
      for (const [ms, kg] of [[100, sc.force_100_kg], [200, sc.force_200_kg], [300, sc.force_300_kg]] as const) if (kg != null && ms < sc.time_to_peak_ms) pts.push({ ms, kg });
      pts.push({ ms: sc.time_to_peak_ms, kg: peak });
      const curves = (a.curves ??= []);
      const i = curves.findIndex((c) => c.testId === sh.testId && c.side === sh.side);
      const c = { testId: sh.testId, side: sh.side, peakKg: peak, points: pts };
      if (i < 0) curves.push(c);
      else if (peak > curves[i].peakKg) curves[i] = c;
    }
  }
  if (fromScreen.size) updateAsymmetry(map);
  const unmatched = shots.filter((s) => s.how === "unmatched").length;
  log.push(`Screenshots: ${shots.length - unmatched} matched, ${unmatched} not matched`);

  // What each athlete did (from the export) against which screenshots arrived.
  const review: AthleteReview[] = [];
  for (const a of Array.from(map.values())) {
    const done = new Map<string, string>();
    trials.filter((t) => t.athleteKey === a.key && t.testId).forEach((t) => done.set(`${t.testId}|${t.side ?? ""}`, label(t.testId, t.side)));
    const has = (k: string) => {
      const [id, side] = k.split("|");
      return a.screenshots.some((s) => s.testId === id && (!side || !s.side || s.side === side));
    };
    const missing = Array.from(done.entries()).filter(([k]) => !has(k)).map(([, l]) => l);
    if (missing.length) a.notes.push(`No screenshot uploaded for: ${missing.join(", ")}.`);
    const unknown = a.screenshots.filter((s) => !s.testId).map((s) => s.name);
    if (unknown.length) a.notes.push(`Screenshots not linked to a known test: ${unknown.join(", ")}.`);
    review.push({ key: a.key, name: a.name, trials: trials.filter((t) => t.athleteKey === a.key).length, tests: Array.from(done.values()), missing, screenshots: a.screenshots.length, metrics: Object.keys(a.metrics).length });
  }

  const exclude = new Set(opts.exclude ?? []);
  return { athletes: Array.from(map.values()).filter((a) => !exclude.has(a.key)), review, shots, log };
}

export { keyOf };

/** The export trial a read screenshot belongs to: same athlete and test, closest to the status-bar clock. */
function pickTrial(trials: Trial[], athleteKey: string, testId: string | null, sc: ScreenRead, takenAt: number | undefined, tzOffsetMin: number): Trial | null {
  // Side is not used to filter: the export's side can be wrong, and the screen's side is used to correct it.
  if (!testId) return null; // not a scored test: don't borrow a nearby trial
  let cands = trials.filter((t) => t.athleteKey === athleteKey && t.testId === testId);
  if (!cands.length) return null;
  const m = sc.clock?.match(/(\d{1,2}):(\d{2})/);
  const gap = (t: Trial) => {
    if (!m) return 0;
    // The status bar may be 12-hour, so compare on a 12-hour dial (minutes after the trial was saved).
    const shot = (+m[1] % 12) * 60 + +m[2];
    const local = Math.floor((t.at - tzOffsetMin * 60_000) / 60_000) % 720;
    const d = (shot - local + 720) % 720;
    return d > 360 ? d - 720 : d;
  };
  if (m) {
    const near = cands.filter((t) => gap(t) >= -2 && gap(t) <= 10);
    if (!near.length) return null; // nothing saved around that time: the set probably didn't save
    cands = near;
  }
  // Best: a trial with a rep whose peak matches the number on screen.
  const shown = [sc.rep_peak_kg, sc.peak_kg].filter((v): v is number => !!v);
  if (shown.length) {
    const hit = cands.filter((t) => t.peaks.some((p) => shown.some((v) => Math.abs(p - v) < 0.02)));
    if (hit.length) return hit[hit.length - 1];
    if (m) return null; // trials nearby, but none with this result: this set didn't save
  }
  if (m) return cands.reduce((b, t) => (Math.abs(gap(t)) < Math.abs(gap(b)) || (gap(t) === gap(b) && t.at > b.at) ? t : b));
  if (takenAt) return cands.reduce((b, t) => (Math.abs(t.at - takenAt) < Math.abs(b.at - takenAt) ? t : b));
  return cands[cands.length - 1];
}

export async function buildReport(a: AthleteData, sport: SportDef, read: Reader) {
  const images: { data: Buffer; format: "png" | "jpg"; mediaType: string; label: string; testId: string | null }[] = [];
  // One screenshot per test and side (the last one taken, i.e. after the final rep); unlinked ones are all kept.
  const last = new Map<string, (typeof a.screenshots)[number]>();
  a.screenshots.forEach((s, i) => last.set(s.testId ? `${s.testId}|${s.side ?? ""}` : `?${i}`, s));
  for (const sh of Array.from(last.values()).slice(0, 16)) {
    try {
      const data = await read(sh.pathname);
      const jpg = /\.jpe?g$/i.test(sh.name);
      const t = sh.testId ? TESTS[sh.testId] : null;
      images.push({
        data, format: jpg ? "jpg" : "png", mediaType: jpg ? "image/jpeg" : "image/png", testId: sh.testId,
        label: `${t ? t.name : "Unrecognised test"}${sh.side ? ` · ${sh.side === "L" ? "left" : "right"}` : ""} (${sh.name})`,
      });
    } catch {
      a.notes.push(`Could not load screenshot ${sh.name}.`);
    }
  }
  const rows = buildRows(a, sport);
  const interp = await claudeInterpretation(a, sport, rows, images);
  const date = (a.date ?? new Date().toISOString()).slice(0, 10);
  const reportId = `TSP-${sport.slug.slice(0, 3).toUpperCase()}-${date.replace(/-/g, "")}-${a.key.slice(0, 6).toUpperCase()}`;
  const pdf = await renderReport({ athlete: a, sport, rows, interp, images, reportId });
  return { pdf, date, rows, interp, reportId };
}

/** Folder name for an athlete's reports, e.g. "Sam-Carter". */
export const athleteFolder = (name: string) => name.trim().replace(/[^A-Za-z0-9 ]/g, "").replace(/\s+/g, "-");
