// Checks the research libraries: every cited source id exists, every card has the template's sections,
// the "Numbers for the report" block parses, sources.json is valid with unique ids, and incoming files merge cleanly.
// Usage: npm run research:check            (check only)
//        npm run research:check -- --merge (first move research/_incoming/*.json into data/philosophy/sources.json)
import fs from "fs";
import path from "path";

const root = process.cwd();
const srcFile = path.join(root, "data/philosophy/sources.json");
let sources = JSON.parse(fs.readFileSync(srcFile, "utf8"));
const problems = [];
const FIELDS = ["authors", "year", "title", "journal", "type", "url", "doi", "read", "studies_pooled", "participants_pooled", "evidence", "key_findings", "id", "sports", "topics", "label"];

if (process.argv.includes("--merge")) {
  const dir = path.join(root, "research/_incoming");
  const only = process.argv.slice(process.argv.indexOf("--merge") + 1).filter((a) => !a.startsWith("--"));
  const files = only.length ? only.map((f) => path.basename(f)) : fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  const byId = new Map(sources.map((s) => [s.id, s]));
  const doi = (d) => (d || "").toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, "").trim();
  const byDoi = new Map(sources.filter((s) => s.doi).map((s) => [doi(s.doi), s]));
  let added = 0;
  for (const f of files) {
    const list = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    for (const s of list) {
      const clash = byId.get(s.id);
      if (clash) {
        if (doi(clash.doi) !== doi(s.doi) || !s.doi) problems.push(`${f}: id ${s.id} already used by a different source`);
        continue; // same paper added twice by two batches: keep the first
      }
      if (s.doi && byDoi.has(doi(s.doi))) {
        problems.push(`${f}: ${s.id} duplicates existing ${byDoi.get(doi(s.doi)).id} (same DOI) – cite that id instead`);
        continue;
      }
      const rec = {};
      for (const k of FIELDS) rec[k] = s[k] ?? (k === "sports" || k === "topics" ? [] : null);
      sources.push(rec);
      byId.set(rec.id, rec);
      if (rec.doi) byDoi.set(doi(rec.doi), rec);
      added++;
    }
  }
  fs.writeFileSync(srcFile, JSON.stringify(sources, null, 1));
  for (const f of files) fs.renameSync(path.join(dir, f), path.join(dir, f.replace(/\.json$/, ".merged")));
  console.log(`Merged ${added} new sources from ${files.length} file(s).`);
}

// sources.json
const ids = new Set();
for (const s of sources) {
  if (!s.id || !/^[a-z0-9-]+$/.test(s.id)) problems.push(`sources.json: bad id ${JSON.stringify(s.id)}`);
  if (ids.has(s.id)) problems.push(`sources.json: duplicate id ${s.id}`);
  ids.add(s.id);
  if (!s.label) problems.push(`sources.json: ${s.id} has no label`);
}

// Cards
const SECTIONS = {
  tests: ["Summary", "1. What it measures", "2. TSP protocol", "3. Keeping it the same", "4. Reliability", "5. Norms", "6. Juniors", "7. Interpreting", "8. What to train", "9. Gaps", "Numbers for the report", "Sources"],
  exercises: ["Summary", "Sources"],
  injuries: ["Summary", "Sources"],
};
let cards = 0;
for (const kind of Object.keys(SECTIONS)) {
  const dir = path.join(root, "research", kind);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md"))) {
    cards++;
    const md = fs.readFileSync(path.join(dir, f), "utf8");
    const where = `research/${kind}/${f}`;
    if (!/^#\s+\S/m.test(md)) problems.push(`${where}: no title`);
    if (!/^>\s*Library:/m.test(md)) problems.push(`${where}: no "> Library:" line`);
    const heads = Array.from(md.matchAll(/^##\s+(.+)$/gm)).map((m) => m[1]);
    for (const s of SECTIONS[kind]) if (!heads.some((h) => h.startsWith(s))) problems.push(`${where}: missing section "${s}"`);
    for (const m of md.matchAll(/\/philosophy\/sources#([a-z0-9-]+)/g)) if (!ids.has(m[1])) problems.push(`${where}: cites unknown source ${m[1]}`);
    if (kind === "tests") {
      const block = /##\s+Numbers for the report[\s\S]*?```json\s*\n([\s\S]*?)```/.exec(md);
      if (!block) problems.push(`${where}: no json block under "Numbers for the report"`);
      else try { JSON.parse(block[1]); } catch (e) { problems.push(`${where}: json block does not parse (${e.message})`); }
    }
  }
}

console.log(`${sources.length} sources, ${cards} cards.`);
if (problems.length) {
  console.log(problems.map((p) => "  ✗ " + p).join("\n"));
  process.exit(1);
}
console.log("All good.");
