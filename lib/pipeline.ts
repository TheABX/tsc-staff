// Storage-agnostic pipeline: the API routes pass Vercel Blob readers, the test script passes the local disk.
import { addScreenshot, parseFightTech, parseManualCsv, type AthleteData } from "./parse";
import { renderReport } from "./pdf";
import { buildRows, claudeInterpretation } from "./report";
import { TESTS, type SportDef } from "./sports";

export interface SessionFile { pathname: string; name: string }
export type Reader = (pathname: string) => Promise<Buffer>;

const IMAGE = /\.(png|jpe?g)$/i;

export async function buildSession(files: SessionFile[], read: Reader) {
  const map = new Map<string, AthleteData>();
  const log: string[] = [];
  const skipped: string[] = [];

  for (const f of files.filter((f) => /\.(fighttech|json)$/i.test(f.name))) {
    try {
      parseFightTech((await read(f.pathname)).toString("utf8"), map);
      log.push(`Read Fight Tech backup: ${f.name}`);
    } catch (e: any) {
      log.push(`Could not read ${f.name}: ${e.message}`);
    }
  }
  for (const f of files.filter((f) => /\.csv$/i.test(f.name))) {
    try {
      parseManualCsv((await read(f.pathname)).toString("utf8"), map);
      log.push(`Read manual results: ${f.name}`);
    } catch (e: any) {
      log.push(`Could not read ${f.name}: ${e.message}`);
    }
  }
  for (const f of files.filter((f) => IMAGE.test(f.name))) {
    if (!addScreenshot(map, f.pathname, f.name)) skipped.push(f.name);
  }
  if (skipped.length) log.push(`Screenshots not matching First-Last_CODE_n.png (skipped): ${skipped.join(", ")}`);
  for (const a of Array.from(map.values())) {
    const unknown = a.screenshots.filter((s) => !s.testId).map((s) => s.name);
    if (unknown.length) a.notes.push(`Screenshots with an unrecognised test code: ${unknown.join(", ")}.`);
  }
  return { athletes: Array.from(map.values()), log };
}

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
