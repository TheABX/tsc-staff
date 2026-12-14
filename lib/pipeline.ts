// Storage-agnostic pipeline: the API routes pass Vercel Blob readers, the test script passes the local disk.
import { addMatchedScreenshot, addScreenshot, keyOf, parseFightTech, parseManualCsv, testFromExercise, trialForScreenshot, type AthleteData, type Trial } from "./parse";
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
export interface SessionOptions { tzOffsetMin?: number; overrides?: Record<string, Override>; exclude?: string[] }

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

  for (const f of files.filter((f) => /\.(fighttech|json)$/i.test(f.name))) {
    try {
      trials.push(...parseFightTech((await read(f.pathname)).toString("utf8"), map, opts.tzOffsetMin ?? 0));
      log.push(`Read Fight Tech export: ${f.name} (${trials.length} trials)`);
    } catch (e: any) {
      log.push(`Could not read ${f.name}: ${e.message}`);
    }
  }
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
      const t = pickTrial(trials, keyOf(athleteName), testId, sc, f.takenAt, opts.tzOffsetMin ?? 0);
      const side = (sc.side ?? t?.side ?? undefined) as "L" | "R" | undefined;
      addMatchedScreenshot(map, athleteName, { pathname: f.pathname, name: f.name, testId, side, how: "screen" });
      shots.push({ ...base, athlete: athleteName, testId, side, how: "screen",
        reason: !testId ? `Exercise "${sc.exercise}" isn't a known test` : !known ? "Name on screen isn't in the export" : t ? undefined : "No matching trial in the export" });
      continue;
    }
    if (!f.takenAt) { shots.push({ ...base, athlete: null, testId: null, how: "unmatched", reason: "No time on the photo" }); continue; }
    if (!trials.length) { shots.push({ ...base, athlete: null, testId: null, how: "unmatched", reason: "No Fight Tech export to match against" }); continue; }
    const t = trialForScreenshot(trials, f.takenAt);
    if (!t) { shots.push({ ...base, athlete: null, testId: null, how: "unmatched", reason: "No trial in the 10 minutes before it" }); continue; }
    addMatchedScreenshot(map, t.athlete, { pathname: f.pathname, name: f.name, testId: t.testId, side: t.side, how: "time" });
    shots.push({ ...base, athlete: t.athlete, testId: t.testId, side: t.side, how: "time", reason: t.testId ? undefined : `Exercise "${t.exercise}" isn't a known test` });
  }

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
  let cands = trials.filter((t) => t.athleteKey === athleteKey && (!testId || t.testId === testId) && (!sc.side || !t.side || t.side === sc.side));
  if (!cands.length) return null;
  const m = sc.clock?.match(/(\d{1,2}):(\d{2})/);
  if (m) {
    // The status bar may be 12-hour, so compare on a 12-hour dial. Trial saved at or a few minutes before the screenshot.
    const shot = ((+m[1] % 12) * 60 + +m[2]);
    const localMin = (t: Trial) => Math.floor((t.at - tzOffsetMin * 60_000) / 60_000) % 720;
    const gap = (t: Trial) => { const d = (shot - localMin(t) + 720) % 720; return d > 360 ? d - 720 : d; }; // minutes after the trial
    const near = cands.filter((t) => gap(t) >= -1 && gap(t) <= 10);
    if (near.length) cands = near;
    return cands.reduce((b, t) => (Math.abs(gap(t)) < Math.abs(gap(b)) || (gap(t) === gap(b) && t.at > b.at) ? t : b));
  }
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
