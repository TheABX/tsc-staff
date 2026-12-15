// The Philosophy section: page list, and helpers to read its content and source database.
// Page text lives in content/philosophy/<slug>.md. Sources live in data/philosophy/sources.json.
import fs from "fs";
import path from "path";
import sources from "@/data/philosophy/sources.json";

export type Evidence = "A" | "B" | "C";
export interface Source {
  id: string;
  label: string;
  authors: string | null;
  year: number | null;
  title: string | null;
  journal: string | null;
  type: string | null;
  url: string | null;
  doi: string | null;
  read: "full text" | "abstract" | "summary" | string;
  studies_pooled: number | null;
  participants_pooled: number | null;
  evidence: Evidence | string;
  key_findings: string;
  sports: string[];
  topics: string[];
  note?: string;
}

export const SOURCES = sources as unknown as Source[];

export interface PhilosophyPage {
  slug: string;
  title: string;
  group: "foundation" | "sport" | "extra";
  /** Tag used in the source database for this page's sport (sport pages only). */
  sportTag?: string;
  blurb: string;
}

export const PHILOSOPHY_PAGES: PhilosophyPage[] = [
  { slug: "general", title: "General strength & conditioning", group: "foundation", sportTag: "general",
    blurb: "Dose for strength, power, plyometrics and speed; periodisation; concurrent training; injury reduction; testing and monitoring." },
  { slug: "development", title: "Athlete development by age", group: "foundation", sportTag: "youth",
    blurb: "Under 10 to masters: maturation, growth, what to train and test at each stage, with example weeks." },
  { slug: "load", title: "Managing training load", group: "foundation",
    blurb: "When to progress, hold or pull back an athlete, what to monitor, and what to cut first when load has to come down." },
  { slug: "sprinting", title: "Sprinting", group: "sport", sportTag: "sprinting",
    blurb: "Speed is trained directly; strength, reactive strength and hamstrings support it." },
  { slug: "middle-distance", title: "Middle distance running", group: "sport", sportTag: "middle-distance",
    blurb: "Heavy strength for economy, calf–Achilles capacity, bone health and energy availability." },
  { slug: "aussie-rules", title: "Aussie rules football", group: "sport", sportTag: "aussie-rules",
    blurb: "Repeat sprints, contests and hamstrings; ACL risk in women's football; club-level delivery." },
  { slug: "soccer", title: "Soccer", group: "sport", sportTag: "soccer",
    blurb: "FIFA 11+, Nordics and Copenhagen; speed and change of direction; growth-related injury in juniors." },
  { slug: "netball", title: "Netball", group: "sport", sportTag: "netball",
    blurb: "Landing, deceleration and ACL prevention through puberty and beyond." },
  { slug: "basketball", title: "Basketball", group: "sport", sportTag: "basketball",
    blurb: "Jumping, ankle sprains, patellar tendon load and ACL risk in women." },
  { slug: "hockey", title: "Hockey", group: "sport", sportTag: "hockey",
    blurb: "Repeated high-intensity running in a crouched posture; back and lower-limb robustness." },
  { slug: "tennis", title: "Tennis", group: "sport", sportTag: "tennis",
    blurb: "Serve speed, shoulder and back health, and load through adolescence." },
  { slug: "cricket", title: "Cricket", group: "sport", sportTag: "cricket",
    blurb: "Fast-bowling workload and junior bowling limits; strength and speed for bowlers, batters and fielders." },
  { slug: "missed", title: "What you might have missed", group: "extra",
    blurb: "What the evidence says TSP could do differently, tests worth adding, and the gaps to research next." },
];

export function getPhilosophyPage(slug: string) {
  return PHILOSOPHY_PAGES.find((p) => p.slug === slug);
}

export function readPhilosophyMarkdown(slug: string): string {
  return fs.readFileSync(path.join(process.cwd(), "content", "philosophy", `${slug}.md`), "utf8");
}

/** Source ids cited on a page, read from its links to the source list. */
export function citedIds(md: string): string[] {
  return Array.from(new Set(Array.from(md.matchAll(/\/philosophy\/sources#([a-z0-9-]+)/g)).map((m) => m[1])));
}

export const SPORT_TAGS: Record<string, string> = {
  general: "General",
  youth: "Development",
  sprinting: "Sprinting",
  "middle-distance": "Middle distance",
  "aussie-rules": "Aussie rules",
  soccer: "Soccer",
  netball: "Netball",
  basketball: "Basketball",
  hockey: "Hockey",
  tennis: "Tennis",
  cricket: "Cricket",
};

export function stats(list: Source[] = SOURCES) {
  const count = <K extends string>(f: (s: Source) => K[] | K) => {
    const m: Record<string, number> = {};
    for (const s of list) for (const k of ([] as K[]).concat(f(s))) m[k] = (m[k] ?? 0) + 1;
    return m;
  };
  const reviews = list.filter((s) => s.type === "meta-analysis" || s.type === "systematic review");
  const years = list.map((s) => s.year).filter((y): y is number => typeof y === "number");
  return {
    total: list.length,
    byEvidence: count((s) => s.evidence as string),
    byRead: count((s) => s.read),
    byType: count((s) => s.type ?? "other"),
    bySport: count((s) => s.sports),
    reviews: reviews.length,
    studiesPooled: reviews.reduce((a, s) => a + (s.studies_pooled ?? 0), 0),
    participantsPooled: reviews.reduce((a, s) => a + (s.participants_pooled ?? 0), 0),
    yearMin: Math.min(...years),
    yearMax: Math.max(...years),
    since2015: years.filter((y) => y >= 2015).length,
  };
}
