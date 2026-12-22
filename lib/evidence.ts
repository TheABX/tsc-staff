// Machine-readable confidence labels from the philosophy pages (content/philosophy/*.md).
// Two forms are read: "Confidence: <level> …" lines under a point, and a "Confidence" column in principle tables.
import { PHILOSOPHY_PAGES, readPhilosophyMarkdown } from "@/lib/philosophy";

export const LEVELS = ["strong", "moderate", "emerging", "contested", "practice"] as const;
export type Level = (typeof LEVELS)[number];
/** Levels a coach should check before acting on them in a program. */
export const NEEDS_REVIEW: Level[] = ["emerging", "contested", "practice"];

export interface Claim { page: string; section: string; point: string; level: Level; also: Level[]; text: string }

const strip = (s: string) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim();
const levelsIn = (s: string) => {
  const found = [...s.toLowerCase().matchAll(/\b(strong|moderate|emerging|contested|practice)\b/g)].map((m) => m[1] as Level);
  return [...new Set(found)];
};

export function parseClaims(slug: string, md: string): Claim[] {
  const out: Claim[] = [];
  let section = "", point = "", confCol = -1, pointCol = -1;
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    const h = line.match(/^#{1,4}\s+(.*)/);
    if (h) { section = strip(h[1]); point = ""; confCol = -1; continue; }
    const bold = line.match(/^\*\*([^*]{3,200})\*\*/);
    if (bold) point = strip(bold[1]);
    if (line.startsWith("|")) {
      const cells = line.slice(1, line.endsWith("|") ? -1 : undefined).split("|").map((c) => c.trim());
      const ci = cells.findIndex((c) => /^confidence$/i.test(strip(c)));
      if (ci >= 0) { confCol = ci; point = ""; pointCol = cells.findIndex((c) => /principle|quality|focus|what/i.test(c)); if (pointCol < 0) pointCol = cells.length > 1 ? 1 : 0; continue; }
      if (confCol >= 0 && !/^[-:\s|]+$/.test(line) && cells[confCol]) {
        const lv = levelsIn(cells[confCol]);
        if (lv.length) out.push({ page: slug, section, point: strip(cells[pointCol] ?? "").slice(0, 240), level: lv[0], also: lv.slice(1), text: strip(cells[confCol]) });
      }
      continue;
    }
    confCol = -1;
    const c = line.match(/^(?:[-*]\s*)?(?:\*\*)?(?:\*)?Confidence:?(?:\*\*)?:?\s*(.*)$/i);
    if (c) {
      const lv = levelsIn(c[1]);
      if (lv.length) out.push({ page: slug, section, point: point || section, level: lv[0], also: lv.slice(1), text: strip(c[1]) });
    }
  }
  return out;
}

/** Every labelled claim across the philosophy, plus per-page counts. */
export function evidenceIndex() {
  const pages = [{ slug: "overview", title: "Overview" }, ...PHILOSOPHY_PAGES].map((p) => {
    let md = "";
    try { md = readPhilosophyMarkdown(p.slug); } catch { /* page missing */ }
    const claims = parseClaims(p.slug, md);
    const counts = Object.fromEntries(LEVELS.map((l) => [l, claims.filter((c) => c.level === l).length])) as Record<Level, number>;
    return { slug: p.slug, title: p.title, claims, counts, practiceMarks: (md.match(/\*\(practice\)\*/g) ?? []).length };
  });
  return { pages, claims: pages.flatMap((p) => p.claims) };
}
