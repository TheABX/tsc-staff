// Test helper: runs the session step on local files. stdin = { files, options, map: { pathname: localPath } }
import { readFile } from "node:fs/promises";
import { buildSession } from "../lib/pipeline";
(async () => {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  const { files, options, map } = JSON.parse(raw);
  const r = await buildSession(files, (p) => readFile(map[p]), options);
  process.stdout.write(JSON.stringify({ log: r.log, review: r.review, shots: r.shots, athletes: r.athletes.map((a) => a.key) }));
})();
