// Storage-agnostic pipeline: the API routes pass Vercel Blob readers, the test script passes the local disk.
import { addMatchedScreenshot, addScreenshot, keyOf, parseFightTech, parseManualCsv, trialForScreenshot, type AthleteData, type Trial } from "./parse";
import { renderReport } from "./pdf";
import { buildRows, claudeInterpretation } from "./report";
import { TESTS, type SportDef } from "./sports";

/** takenAt: when the photo was taken (ms), read from the image itself by the upload page. */
export interface SessionFile { pathname: string; name: string; size?: number; takenAt?: number; timeFrom?: "photo" | "file" }
export type Reader = (pathname: string) => Promise<Buffer>;
/** A fix made on the review screen: which athlete and test a screenshot is, or leave it out. */
export type Override = { athlete: string; testId: string | null; side?: "L" | "R" } | "ignore";
export interface SessionOptions { tzOffsetMin?: number; overrides?: Record<string, Override>; exclude?: string[] }

export interface ShotReview {
  pathname: string; name: string; takenAt?: number;
  athlete: string | null; testId: string | null; side?: "L" | "R";
  how: "name" | "time" | "manual" | "ignored" | "unmatched";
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

export async function buildReport(a: AthleteData, sport: SportDef, read: Reader) {
  const images: { data: Buffer; format: "png" | "jpg"; mediaType: string; label: string; testId: string | null }[] = [];
  for (const sh of a.screenshots.slice(0, 16)) {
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
