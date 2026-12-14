// Runs the report pipeline on a local folder: npx tsx scripts/test-pipeline.ts <folder> <sport-slug>
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { athleteFolder, buildReport, buildSession } from "../lib/pipeline";
import { getSport } from "../lib/sports";
import { photoTakenAt } from "../lib/photoTime";

async function main() {
  const [dir, slug = "middle-distance"] = process.argv.slice(2);
  const sport = getSport(slug);
  if (!dir || !sport) throw new Error("Usage: tsx scripts/test-pipeline.ts <folder> <sprinting|middle-distance|afl>");
  const names = await readdir(dir);
  const read = (p: string) => readFile(p);
  const files = [];
  for (const n of names) {
    const p = path.join(dir, n);
    const f: { pathname: string; name: string; takenAt?: number; timeFrom?: "photo" | "file" } = { pathname: p, name: n };
    if (/\.(png|jpe?g)$/i.test(n)) {
      const b = await readFile(p);
      const t = await photoTakenAt(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer);
      if (t) { f.takenAt = t.at; f.timeFrom = t.from; }
    }
    files.push(f);
  }
  const { athletes, review, shots, log } = await buildSession(files, read, { tzOffsetMin: new Date().getTimezoneOffset() });
  log.forEach((l) => console.log(l));
  for (const s of shots) console.log(`  ${s.name}: ${s.how}${s.athlete ? ` -> ${s.athlete} / ${s.testId ?? "?"}${s.side ? " " + s.side : ""}` : ""}${s.reason ? ` (${s.reason})` : ""}`);
  for (const r of review) console.log(`  ${r.name}: tests [${r.tests.join(", ")}], missing [${r.missing.join(", ")}]`);
  await mkdir("test-output", { recursive: true });
  for (const a of athletes) {
    const { pdf, date, rows, interp } = await buildReport(a, sport, read);
    const out = `test-output/${athleteFolder(a.name)}_${date}_${sport.slug}.pdf`;
    await writeFile(out, pdf);
    console.log(`${a.name}: ${rows.length} scored rows, ${a.screenshots.length} screenshots, wording by ${interp.written_by} -> ${out}`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
