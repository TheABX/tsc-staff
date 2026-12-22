// The research library (research/tests, exercises, injuries), condensed for Claude prompts: only the sections that
// change decisions. Programs and report write-ups get the parts that fit the athlete's sport and tests, as a cached
// system block next to the philosophy. Approved as a whole via research/APPLIED.md, not card by card.
// Turn off with RESEARCH_IN_PROMPTS=off.
import fs from "fs";
import path from "path";

type Kind = "tests" | "exercises" | "injuries";
const KEEP: Record<Kind, RegExp> = {
  tests: /^(?:\d+\.\s*)?(summary|interpret|what to train|juniors)/i,
  exercises: /^(summary|dosing|which tsp test)/i,
  injuries: /^(?:\d+\.\s*)?(summary|prevention|juniors|when to refer)/i,
};

/** Keyword patterns for picking the injury cards that matter to a sport (by philosophy page or test-battery slug). */
const SPORT_RE: Record<string, RegExp> = {
  afl: /aussie|afl|australian football|football|field sport|team sport|cutting|kicking/i,
  "aussie-rules": /aussie|afl|australian football|football|field sport|team sport|cutting|kicking/i,
  soccer: /soccer|football|field sport|team sport|cutting|kicking/i,
  netball: /netball|court|landing|jumping|team sport|cutting/i,
  basketball: /basketball|court|landing|jumping|team sport|cutting/i,
  hockey: /hockey|field sport|team sport|cutting/i,
  tennis: /tennis|racket|overhead|throwing|court/i,
  cricket: /cricket|bowl|throwing|overhead/i,
  sprinting: /sprint|track|athletics|hamstring/i,
  "middle-distance": /distance|runner|running|endurance|athletics/i,
  hyrox: /hyrox|runner|running|endurance|hybrid/i,
};
/** Cards that apply to every junior (growth, load) or every athlete (energy, concussion). */
const ALWAYS = new Set(["reds-low-energy-availability", "concussion-return-to-sport"]);
const JUNIOR = new Set(["growth-related-injury-risk", "osgood-schlatter", "severs-disease", "sinding-larsen-johansson", "spondylolysis-junior"]);

const ROOT = () => path.join(process.cwd(), "research");
const cache = new Map<string, string>();

function condensed(kind: Kind, slug: string): string {
  const key = `${kind}/${slug}`;
  if (cache.has(key)) return cache.get(key)!;
  let md = "";
  try { md = fs.readFileSync(path.join(ROOT(), kind, `${slug}.md`), "utf8"); } catch { return ""; }
  const title = (md.match(/^#\s+(.*)/m)?.[1] ?? slug).trim();
  const parts = md.split(/\n(?=## )/).filter((s) => KEEP[kind].test(s.replace(/^##\s+/, "")));
  // Keep source ids (for the program's evidence list), drop link targets otherwise.
  const text = parts.join("\n").replace(/\[([^\]]+)\]\(\/philosophy\/sources#([^)]+)\)/g, "$1 [$2]").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\n{3,}/g, "\n\n").trim();
  const out = `### ${title} (${kind} card \`${slug}\`)\n${text}`;
  cache.set(key, out);
  return out;
}

const list = (kind: Kind) => { try { return fs.readdirSync(path.join(ROOT(), kind)).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")).sort(); } catch { return []; } };

function injuryApplies(slug: string, sport: string | null, junior: boolean): boolean {
  if (ALWAYS.has(slug)) return true;
  if (JUNIOR.has(slug)) return junior;
  if (!sport || !SPORT_RE[sport]) return true;
  let md = "";
  try { md = fs.readFileSync(path.join(ROOT(), "injuries", `${slug}.md`), "utf8"); } catch { return false; }
  const which = md.split(/\n(?=## )/).find((s) => /which tsp sports/i.test(s)) ?? md.slice(0, 1500);
  return SPORT_RE[sport].test(which);
}

export const researchEnabled = () => (process.env.RESEARCH_IN_PROMPTS ?? "on") !== "off";

/**
 * The research digest for one prompt. `sport`: a philosophy page slug or test-battery slug (null = all);
 * `tests`: test ids whose cards to include (none = skip test cards); `junior`: include growth-injury cards.
 */
export function researchDigest(opts: { sport: string | null; tests: string[]; junior: boolean; exercises?: boolean }): string {
  if (!researchEnabled()) return "";
  const t = opts.tests.filter((id) => list("tests").includes(id)).map((id) => condensed("tests", id));
  const inj = list("injuries").filter((s) => injuryApplies(s, opts.sport, opts.junior)).map((s) => condensed("injuries", s));
  const ex = opts.exercises === false ? [] : list("exercises").map((s) => condensed("exercises", s));
  return [
    "# TSP research library (condensed)",
    "Researched cards that sit under the philosophy. Use them for detail the philosophy pages don't give: how to read a test result, which exercise a result points to, doses by aim and age, injury prevention by sport, sex and age, and when to refer. Where a card and a philosophy page disagree, follow the philosophy page and mention the difference in review_points. Items marked (practice) are coaching judgement: fine to use, but say so in review_points when a program relies on one. Source ids are in square brackets; cite them in \"evidence\" only if they appear in the source index.",
    t.length ? `## Test cards\n\n${t.join("\n\n")}` : "",
    inj.length ? `## Injury cards\n\n${inj.join("\n\n")}` : "",
    ex.length ? `## Exercise cards\n\n${ex.join("\n\n")}` : "",
  ].filter(Boolean).join("\n\n");
}
