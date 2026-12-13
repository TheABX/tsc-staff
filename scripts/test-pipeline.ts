// Runs the report pipeline on a local folder: npx tsx scripts/test-pipeline.ts <folder> <sport-slug>
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { athleteFolder, buildReport, buildSession } from "../lib/pipeline";
import { getSport } from "../lib/sports";

async function main() {
  const [dir, slug = "middle-distance"] = process.argv.slice(2);
  const sport = getSport(slug);
  if (!dir || !sport) throw new Error("Usage: tsx scripts/test-pipeline.ts <folder> <sprinting|middle-distance|afl>");
  const names = await readdir(dir);
  const read = (p: string) => readFile(p);
  const { athletes, log } = await buildSession(names.map((n) => ({ pathname: path.join(dir, n), name: n })), read);
  log.forEach((l) => console.log(l));
  await mkdir("test-output", { recursive: true });
  for (const a of athletes) {
    const { pdf, date, rows, interp } = await buildReport(a, sport, read);
    const out = `test-output/${athleteFolder(a.name)}_${date}_${sport.slug}.pdf`;
    await writeFile(out, pdf);
    console.log(`${a.name}: ${rows.length} scored rows, ${a.screenshots.length} screenshots, wording by ${interp.written_by} -> ${out}`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
