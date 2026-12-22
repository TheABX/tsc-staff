// npm run research:priority – ranks the unticked research items by who TSP actually tests, and writes research/PRIORITY.md.
// Who is tested comes from the CRM (Supabase athletes, reports and bookings from the last 12 months) when SUPABASE_URL and
// SUPABASE_API_KEY are set; otherwise the DEFAULT mix below is used and PRIORITY.md says so. The research runs take items
// in PRIORITY.md order (research/RESEARCH.md, "Priority order").
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { sportPage } from "../lib/program";

type Group = { sport: string; age: "junior" | "adult"; sex: "female" | "male" | "unknown" };
const key = (g: Group) => `${g.sport}|${g.age}|${g.sex}`;

// Used until the CRM has athletes: TSP's four test batteries first, the other sport pages after; juniors and adults, both sexes.
// Change these numbers to steer the research by hand.
const DEFAULT: [string, number][] = [
  ["aussie-rules", 3], ["middle-distance", 2], ["sprinting", 2], ["hyrox", 1.5],
  ["netball", 1], ["soccer", 1], ["basketball", 1], ["cricket", 1], ["hockey", 0.7], ["tennis", 0.7],
];
const DEFAULT_SPLIT: [Group["age"], Group["sex"], number][] = [["junior", "male", 0.35], ["junior", "female", 0.25], ["adult", "male", 0.25], ["adult", "female", 0.15]];

const TAGS: [string, RegExp][] = [
  ["aussie-rules", /\bafl|aussie|kick|groin|adductor|hamstring|quad|hip.?flexor|change.?of.?direction|repeated.?sprint|contact|concussion/],
  ["soccer", /soccer|kick|groin|adductor|hamstring|change.?of.?direction|repeated.?sprint/],
  ["sprinting", /sprint|acceleration|velocity|hamstring|flying|reactive|plyo|jump|trap.?bar|pulls?\b/],
  ["middle-distance", /\brun|aerobic|tempo|endurance|calf|achilles|bone.?stress|tibial|2 ?km|concurrent|reds|energy/],
  ["hyrox", /hyrox|hybrid|concurrent|carry|sled|wall.?ball|aerobic|tempo|endurance/],
  ["netball", /netball|landing|\bacl\b|ankle|patell|jump|take.?off|change.?of.?direction/],
  ["basketball", /basketball|landing|\bacl\b|ankle|patell|jump|take.?off/],
  ["cricket", /cricket|bowl|spondyl|low.?back|wrist|elbow|shoulder|trunk/],
  ["tennis", /tennis|wrist|elbow|shoulder|serve|overhead/],
  ["hockey", /hockey|low.?back|groin|adductor|trunk/],
];
const JUNIOR = /junior|adolescent|youth|growth|maturity|matur|phv|osgood|sever|apophys|children|kids|multi.?sport|norms|sinding/;
const FEMALE = /female|girls|women|\bacl\b|menstrual|reds|aflw|energy availability/;

const ageOf = (dob: string | null) => {
  if (!dob) return null;
  const d = new Date(dob), n = new Date();
  return n.getFullYear() - d.getFullYear() - (n < new Date(n.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0);
};
const sportKey = (s: string | null) => {
  const t = (s ?? "").toLowerCase();
  if (t === "afl") return "aussie-rules";
  if (/hyrox|hybrid/.test(t)) return "hyrox";
  return sportPage(t) ?? (t === "sprinting" || t === "middle-distance" ? t : null);
};

async function rest(path: string) {
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: process.env.SUPABASE_API_KEY!, Authorization: `Bearer ${process.env.SUPABASE_API_KEY}` } });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}

async function weights(): Promise<{ w: Map<string, number>; source: string }> {
  const w = new Map<string, number>();
  const add = (sport: string | null, age: number | null, sex: string | null, n: number) => {
    const s = sportKey(sport);
    if (!s) return;
    const g: Group = { sport: s, age: age !== null && age < 18 ? "junior" : "adult", sex: sex === "female" || sex === "male" ? sex : "unknown" };
    w.set(key(g), (w.get(key(g)) ?? 0) + n);
  };
  if (process.env.SUPABASE_URL && process.env.SUPABASE_API_KEY) {
    try {
      const since = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
      const athletes: any[] = await rest("athletes?select=id,sport,sex,dob");
      const byId = new Map(athletes.map((a) => [a.id, a]));
      const reports: any[] = await rest(`reports?select=athlete_id,sport,test_date&test_date=gte.${since}`);
      const bookings: any[] = await rest(`bookings?select=athlete_id,sport,athlete_dob,status&start_at=gte.${since}&status=neq.cancelled`);
      for (const a of athletes) add(a.sport, ageOf(a.dob), a.sex, 1);
      for (const r of reports) { const a = byId.get(r.athlete_id); add(r.sport ?? a?.sport, ageOf(a?.dob ?? null), a?.sex ?? null, 2); }
      for (const b of bookings) { const a = byId.get(b.athlete_id); add(b.sport ?? a?.sport, ageOf(b.athlete_dob ?? a?.dob ?? null), a?.sex ?? null, 1); }
      if (w.size) return { w, source: `CRM: ${athletes.length} athletes, ${reports.length} reports and ${bookings.length} bookings in the last 12 months (athlete 1, report 2, booking 1)` };
    } catch (e: any) {
      console.error("CRM read failed, using the default mix:", e.message ?? e);
    }
  }
  for (const [sport, n] of DEFAULT) for (const [age, sex, f] of DEFAULT_SPLIT) w.set(key({ sport, age, sex }), n * f);
  return { w, source: "DEFAULT mix in scripts/research-priority.ts (the CRM has no athletes yet, or isn't reachable from this run)" };
}

type Item = { list: string; text: string; id: string };
function items(): Item[] {
  const out: Item[] = [];
  for (const list of ["questions", "tests", "exercises", "injuries"]) {
    const text = readFileSync(join("research", `${list}-list.md`), "utf8");
    for (const m of Array.from(text.matchAll(/\[ \]\s*([^·\n]+?)(?=\s*·|\s*$)/gm))) {
      const t = m[1].trim();
      out.push({ list, text: t, id: t.split(/\s[–—-]\s|\s\(/)[0].trim() });
    }
  }
  return out;
}

function score(it: Item, w: Map<string, number>) {
  const t = it.text.toLowerCase();
  const sports = TAGS.filter(([, re]) => re.test(t)).map(([s]) => s);
  const junior = JUNIOR.test(t), female = FEMALE.test(t);
  let s = 0;
  for (const [k, n] of Array.from(w)) {
    const [sport, age, sex] = k.split("|");
    const sm = sports.length ? (sports.includes(sport) ? 1 : 0) : 0.45; // general items count for everyone, but less than a sport-specific match
    const am = junior ? (age === "junior" ? 1 : 0.15) : 1;
    const xm = female ? (sex === "female" ? 1 : sex === "unknown" ? 0.5 : 0.15) : 1;
    s += n * sm * am * xm;
  }
  if (it.list === "questions") s *= 1.25; // open questions change the philosophy directly
  const why = [sports.length ? sports.join(", ") : "all sports", junior ? "juniors" : "", female ? "female athletes" : ""].filter(Boolean).join("; ");
  return { s, why };
}

async function main() {
  const { w, source } = await weights();
  const total = Array.from(w.values()).reduce((a, b) => a + b, 0) || 1;
  const ranked = items().map((it) => ({ ...it, ...score(it, w) })).sort((a, b) => b.s - a.s);
  const top = Array.from(w).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const label = (k: string) => { const [s, a, x] = k.split("|"); return `${s} · ${a}${x !== "unknown" ? ` · ${x}` : ""}`; };
  const line = (r: (typeof ranked)[number], i: number) => `${i + 1}. **${r.id}** (${r.list}) – ${(100 * r.s / total).toFixed(0)} – ${r.why}`;
  const md = `# Research priority order

Made by \`npm run research:priority\` on ${new Date().toISOString().slice(0, 10)}. Research runs take unticked items from the top of this list (research/RESEARCH.md, "Priority order"); re-run the script at the start of each run.

**Who TSP tests:** ${source}.

| Group (sport · age · sex) | Share |
|---|---|
${top.map(([k, n]) => `| ${label(k)} | ${(100 * n / total).toFixed(0)}% |`).join("\n")}

Score = the share of tested athletes an item applies to (general items count at 45% for everyone; open questions ×1.25, since they change the philosophy directly; junior-only items mostly count for juniors; female-specific items mostly for women and girls).

## Next up (all lists)
${ranked.slice(0, 12).map(line).join("\n")}

## Full order
${["questions", "tests", "exercises", "injuries"].map((l) => `### ${l}\n${ranked.filter((r) => r.list === l).map(line).join("\n") || "_Nothing unticked._"}`).join("\n\n")}
`;
  writeFileSync(join("research", "PRIORITY.md"), md);
  console.log(`research/PRIORITY.md: ${ranked.length} unticked items ranked (${source.split(":")[0]}).`);
  console.log(ranked.slice(0, 6).map((r, i) => `${i + 1}. ${r.id} (${r.list})`).join("\n"));
}

main();
