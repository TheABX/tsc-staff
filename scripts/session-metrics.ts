// Test helper: prints each athlete's results and notes for a local session. stdin as session-local.ts
import { readFile } from "node:fs/promises";
import { buildSession } from "../lib/pipeline";
(async () => {
  let raw = ""; for await (const c of process.stdin) raw += c;
  const { files, options, map } = JSON.parse(raw);
  const r = await buildSession(files, (p) => readFile(map[p]), options);
  for (const a of r.athletes) if (a.key === "deonkenzie") { console.log(JSON.stringify(Object.fromEntries(Object.entries(a.metrics).filter(([k]) => /imtp|sol|knee|ham/.test(k)).map(([k, v]) => [k, Math.round(v * 100) / 100])))); a.notes.forEach((n) => console.log(" -", n)); }
})();
