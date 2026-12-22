// Checks the confidence-label parser and that every philosophy page (except "missed") has labels.
// Run: npx tsx scripts/test-evidence.ts
import { evidenceIndex, parseClaims } from "../lib/evidence";
let bad = 0;
const t = parseClaims("x", `## Dose\n\n**1.1 Train twice a week.** Text\n- Confidence: strong for ≥10 sets; moderate for the ceiling\n\n| # | Principle | Sources | Confidence |\n|---|---|---|---|\n| 1 | Build load slowly. | [A](/s#a) | Emerging |\n\n- **Confidence:** practice (coaching judgement)`);
const want = [["1.1 Train twice a week.", "strong", "moderate"], ["Build load slowly.", "emerging", ""], ["Dose", "practice", ""]];
for (const [i, [point, level, also]] of want.entries()) {
  const c = t[i];
  const ok = c && c.point.startsWith(point.replace(/\.$/, "")) && c.level === level && (c.also[0] ?? "") === also;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${point} -> ${c ? `${c.level}${c.also.length ? `+${c.also}` : ""} (${c.point})` : "missing"}`);
}
const { pages, claims } = evidenceIndex();
for (const p of pages) {
  const n = p.claims.length;
  if (!n && p.slug !== "missed") bad++;
  console.log(`${n || p.slug === "missed" ? "ok  " : "FAIL"} ${p.slug}: ${n} labelled (${Object.entries(p.counts).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(", ")})`);
}
console.log(`${claims.length} labelled claims in all.`);
if (bad) { console.error(`${bad} failed`); process.exit(1); }
console.log("All good.");
