// Research libraries: tests, exercises, injuries. One Markdown card per item in research/<kind>/<slug>.md,
// a checklist in research/<kind>-list.md, and the method in research/RESEARCH.md. Sources are shared with
// the philosophy (data/philosophy/sources.json) and cited the same way.
import fs from "fs";
import path from "path";

export type LibraryKind = "tests" | "exercises" | "injuries";

export const LIBRARIES: { kind: LibraryKind; title: string; blurb: string }[] = [
  { kind: "tests", title: "Tests", blurb: "One card per TSP test: protocol, keeping it the same every time, reliability and the smallest real change, norms by age, sex and sport, juniors, and what to train when it is low." },
  { kind: "exercises", title: "Exercises", blurb: "Cues, progressions and regressions, dosing by aim and age, cautions in a growth spurt, and which test result points to it." },
  { kind: "injuries", title: "Injuries & return to play", blurb: "How common, risk factors, screening, prevention programs, return-to-play criteria, junior conditions and when to refer." },
];

const ROOT = () => path.join(process.cwd(), "research");

export interface Card { kind: LibraryKind; slug: string; title: string; md: string; summary: string; researched: string | null; review: string | null }

function parseCard(kind: LibraryKind, slug: string, md: string): Card {
  const title = /^#\s+(.+)$/m.exec(md)?.[1]?.trim() ?? slug;
  const meta = /^>\s*Library:.*$/m.exec(md)?.[0] ?? "";
  const researched = /researched\s+(\d{4}-\d{2}-\d{2})/.exec(meta)?.[1] ?? null;
  const review = /staff review:\s*([^·\n]+)/.exec(meta)?.[1]?.trim() ?? null;
  const sum = /##\s+Summary\s*\n+([\s\S]*?)(?=\n##\s)/.exec(md)?.[1] ?? "";
  const summary = sum.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  return { kind, slug, title, md, summary, researched, review };
}

export function listCards(kind: LibraryKind): Card[] {
  const dir = path.join(ROOT(), kind);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => parseCard(kind, f.replace(/\.md$/, ""), fs.readFileSync(path.join(dir, f), "utf8")))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function getCard(kind: LibraryKind, slug: string): Card | null {
  if (!/^[a-z0-9_-]+$/.test(slug)) return null;
  const file = path.join(ROOT(), kind, `${slug}.md`);
  return fs.existsSync(file) ? parseCard(kind, slug, fs.readFileSync(file, "utf8")) : null;
}

/** Checklist progress: [done, total]. */
export function progress(kind: LibraryKind): [number, number] {
  const file = path.join(ROOT(), `${kind}-list.md`);
  if (!fs.existsSync(file)) return [0, 0];
  const txt = fs.readFileSync(file, "utf8");
  const done = (txt.match(/\[x\]/gi) ?? []).length;
  const todo = (txt.match(/\[ \]/g) ?? []).length;
  return [done, done + todo];
}

export function readResearchFile(name: "RESEARCH" | `${LibraryKind}-list`): string {
  return fs.readFileSync(path.join(ROOT(), `${name}.md`), "utf8");
}

/** The "Numbers for the report" block of a test card, if it parses. */
export function cardNumbers(card: Card): Record<string, Record<string, unknown>> | null {
  const m = /##\s+Numbers for the report[\s\S]*?```json\s*\n([\s\S]*?)```/.exec(card.md);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch { return null; }
}
