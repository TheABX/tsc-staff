// Scores an athlete's metrics against the sport's benchmarks and writes the interpretation.
import Anthropic from "@anthropic-ai/sdk";
import { logClaude } from "@/lib/costs";
import type { AthleteData } from "./parse";
import { context, sportPage } from "./program";
import { researchDigest } from "./researchDigest";
import { ASYM_ADDRESS, ASYM_BANDS, ASYM_METRICS, ASYM_OK, ASYM_REPEAT, ASYM_UNSCORED, REAL_CHANGE, TESTS, asymBenchmark, benchmarkFor, sportAsym, type Benchmark, type SportDef } from "./sports";

export type Status = "strength" | "ok" | "monitor" | "address" | "baseline";
export const STATUS_LABEL: Record<Status, string> = { strength: "Strength", ok: "On benchmark", monitor: "Monitor", address: "Address", baseline: "Baseline" };

export interface Row {
  id: string;
  label: string;
  value: number;
  shown: string;
  benchmark: string;
  source: string;
  status: Status;
  /** Group the benchmark was taken from, e.g. "boys 15–16", or why the result is a baseline. */
  group?: string;
  /** Change since the athlete's previous test of this sport, when there is one. */
  change?: Change;
}

export interface Change {
  prev: number;
  prevDate: string;
  diff: number;          // this − previous, in the metric's unit (for asymmetry: change in % points)
  pct: number | null;    // % of the previous value
  real: boolean;         // bigger than the test's smallest real change (lib/sports.ts REAL_CHANGE)
  better: boolean | null; // null when direction has no "better" (asymmetry) or the change isn't real
  text: string;          // e.g. "+3.1 cm (+9%) since 2026-09-01: real improvement"
}

export interface Interpretation {
  summary: string;
  strengths: string[];
  priorities: string[];
  test_notes: { test_id: string; note: string }[];
  recommendations: string[];
  data_quality_notes: string[];
  written_by: "claude" | "rules";
}

const dp = (unit: string, v: number) => (unit === "s" ? v.toFixed(2) : unit === "" || unit === "×BW" ? v.toFixed(2) : v.toFixed(1));

export function status(b: Benchmark, v: number): Status {
  if (b.better !== "asym" && b.lo === undefined && b.hi === undefined) return "baseline";
  if (b.better === "asym") {
    const a = Math.abs(v);
    return a < (b.hi ?? ASYM_OK) ? "ok" : a < (b.addressAt ?? ASYM_ADDRESS) ? "monitor" : "address";
  }
  if (b.better === "lower") {
    if (b.lo !== undefined && v <= b.lo) return "strength";
    if (b.hi === undefined || v <= b.hi) return "ok";
    return v <= b.hi * 1.05 ? "monitor" : "address";
  }
  if (b.hi !== undefined && v >= b.hi) return "strength";
  if (b.lo === undefined || v >= b.lo) return "ok";
  return v >= b.lo * 0.9 ? "monitor" : "address";
}

const fmt = (unit: string, v: number) => (unit === "s" || unit === "" || unit === "×BW" ? v.toFixed(2) : v.toFixed(1));

/** Compares a result with the previous test against the metric's smallest real change. */
export function changeFor(id: string, b: Benchmark, v: number, a: AthleteData): Change | undefined {
  const prev = a.previous?.metrics[id];
  if (prev === undefined || Number.isNaN(prev) || !a.previous) return undefined;
  const diff = v - prev;
  const pct = prev !== 0 && b.better !== "asym" ? (diff / Math.abs(prev)) * 100 : null;
  const rc = REAL_CHANGE[id];
  let real = false;
  if (rc) {
    const age = a.profile?.age ?? null;
    const junior = rc.juniorUnder !== undefined && age !== null && age < rc.juniorUnder;
    const lim = junior && rc.juniorPct !== undefined ? rc.juniorPct : rc.pct;
    real = rc.abs !== undefined ? Math.abs(diff) >= rc.abs : lim !== undefined && pct !== null && Math.abs(pct) >= lim;
  }
  const better = !real || b.better === "asym" ? null : b.better === "lower" ? diff < 0 : diff > 0;
  const sign = diff >= 0 ? "+" : "-"; // plain hyphen: the PDF's standard fonts have no minus sign
  const amount = b.better === "asym" ? `${sign}${Math.abs(diff).toFixed(0)} points` : `${sign}${fmt(b.unit, Math.abs(diff))}${b.unit ? ` ${b.unit}` : ""}${pct !== null ? ` (${sign}${Math.abs(pct).toFixed(0)}%)` : ""}`;
  const verdict = !rc ? "no real-change line yet" : !real ? "within test noise" : better === null ? "real change" : better ? "real improvement" : "real drop";
  return { prev, prevDate: a.previous.date, diff, pct, real, better, text: `${amount} since ${a.previous.date}: ${verdict}` };
}

export function buildRows(a: AthleteData, sport: SportDef): Row[] {
  const rows: Row[] = [];
  // Grip vs population norms: youth norms use the mean of both hands, adult norms the best hand (research/tests/grip.md).
  const gl = a.metrics.grip_L, gr = a.metrics.grip_R;
  if (a.metrics.grip_norm === undefined && gl !== undefined && gr !== undefined && !Number.isNaN(gl) && !Number.isNaN(gr))
    a.metrics.grip_norm = a.profile?.age != null && a.profile.age < 18 ? (gl + gr) / 2 : Math.max(gl, gr);
  for (const [id, base] of Object.entries(sport.benchmarks)) {
    const v = a.metrics[id];
    if (v === undefined || Number.isNaN(v)) continue;
    const b = benchmarkFor(base, a.profile);
    rows.push({
      id, label: b.label, value: v, shown: `${dp(b.unit, v)} ${b.unit}`.trim(),
      benchmark: b.lo === undefined && b.hi === undefined ? "No benchmark yet" : b.better === "lower" ? `max ${b.hi} ${b.unit}` : b.hi ? `${b.lo} – ${b.hi} ${b.unit}` : `min ${b.lo} ${b.unit}`,
      source: b.group ? `${b.source} · ${b.group}` : b.source, status: status(b, v),
      group: b.group ?? b.why, change: changeFor(id, b, v, a),
    });
  }
  for (const id of Object.keys(ASYM_METRICS)) {
    const v = a.metrics[id];
    if (v === undefined || Number.isNaN(v)) continue;
    const b = asymBenchmark(id);
    // 505 is a time (lower = better), so a positive value means the left turn is slower.
    const shown = id === "cod_asym" ? `${Math.floor(Math.abs(v))}% ${v > 0 ? "L" : "R"} slower` : `${Math.floor(Math.abs(v))}% ${v > 0 ? "L" : "R"}`;
    if (ASYM_UNSCORED.has(id)) {
      rows.push({ id, label: b.label, value: v, shown, benchmark: "Not scored", source: "Too variable between tests to score", status: "baseline" });
      continue;
    }
    let st = status(b, v);
    let group: string | undefined = ASYM_BANDS[id] ? `Test-specific cut-off: ${ASYM_BANDS[id].why}` : undefined;
    // 10–15%: only worth watching when the same side was also clearly lower at the last test.
    const prev = a.previous?.metrics[id];
    if (st === "ok" && Math.abs(v) >= ASYM_REPEAT && prev !== undefined && Math.abs(prev) >= ASYM_REPEAT && Math.sign(prev) === Math.sign(v)) {
      st = "monitor";
      group = `${group ? `${group}; ` : ""}Same side lower at the last test (${Math.abs(prev).toFixed(0)}% ${prev > 0 ? "L" : "R"})`;
    }
    // Sport context (kicking leg, preferred hand): can raise "ok" to "monitor", never lowers a status.
    const ctx = sportAsym(id, v, sport.slug, a.profile);
    if (ctx) {
      if (ctx.monitor && st === "ok") st = "monitor";
      // Kicking leg stronger by under 10% on the hamstring: the usual AFL pattern, not a gap to work on.
      if (ctx.expected && st === "monitor" && !(prev !== undefined && Math.abs(prev) >= ASYM_REPEAT && Math.sign(prev) === Math.sign(v) && Math.abs(v) >= ASYM_REPEAT)) st = "ok";
      group = group ? `${group}; ${ctx.note}` : ctx.note;
    }
    rows.push({ id, label: b.label, value: v, shown, benchmark: `< ${b.hi ?? ASYM_OK}%`, source: b.source, status: st, group });
  }
  return rows;
}

// ---------------- rule-based fallback ----------------
const REC_CMJ_STRENGTH_FIRST = "Strength first (it is also low): build squat and deadlift strength 2×/week, with low-volume jumps; add more plyometrics once strength improves.";
const REC: Record<string, string> = {
  cmj: "Plyometrics and jump training with maximal intent, 2×/week.",
  dj: "Short-contact plyometrics (pogo hops, hurdle hops, low drop jumps), building contacts gradually.",
  imtp: "Heavy strength work (trap-bar deadlift, split squat), 2×/week, away from key sessions.",
  soleus: "Heavy seated and single-leg calf raises, 3×/week.",
  hamstring: "Nordic curls, single-leg RDLs and isometric bridge holds, 2–3×/week.",
  slcmj: "Single-leg strength and landing work (step-ups, split squats, hop-and-stick), weaker side first.",
  grip: "General strength work first, then carries and holds.",
  knee_ext: "Quad strength work (split squats, leg extension holds, Spanish squats), weaker leg first.",
  sprint: "Acceleration drills and short sprints (10–20 m) with full recovery.",
  fly: "Max-velocity work: flying 20–30 m runs with full recovery.",
  iso_squat: "Heavy squat-pattern strength (back squat, trap-bar deadlift, heavy sled push), 2×/week.",
  split_squat: "Single-leg strength (split squats, rear-foot-elevated split squats, step-ups), weaker side first.",
  cmj_fatigue: "Strength endurance and power under fatigue: lunges and wall balls into short jumps, building volume gradually.",
};
const testOf = (metricId: string) =>
  metricId.startsWith("cmjf") ? "cmj_fatigue" : metricId.startsWith("cmj") ? "cmj" : metricId.startsWith("slcmj") ? "slcmj" : metricId.startsWith("dj") ? "dj" : metricId.startsWith("imtp") ? "imtp" :
  metricId.startsWith("cmjf") ? "cmj_fatigue" : metricId.startsWith("isq") ? "iso_squat" : metricId.startsWith("ssq") ? "split_squat" :
  metricId.startsWith("sol") ? "soleus" : metricId.startsWith("ham") ? "hamstring" : metricId.startsWith("grip") ? "grip" : metricId.startsWith("fly") ? "fly" : metricId.startsWith("sprint") ? "sprint" : metricId;

export function ruleInterpretation(a: AthleteData, sport: SportDef, rows: Row[]): Interpretation {
  const good = rows.filter((r) => r.status === "strength");
  const bad = rows.filter((r) => r.status === "address").concat(rows.filter((r) => r.status === "monitor"));
  const first = a.name.split(" ")[0];
  const summary = rows.length
    ? `${first} tested on ${rows.length} measures. ${good.length ? `Strengths: ${good.map((r) => r.label).join(", ")}. ` : ""}${bad.length ? `To work on: ${bad.slice(0, 3).map((r) => r.label).join(", ")}.` : rows.some((r) => r.status !== "baseline") ? "Everything scored is on benchmark." : ""}${rows.some((r) => r.status === "baseline") ? ` ${rows.filter((r) => r.status === "baseline").length} results are baselines to retest against (no published benchmark for this age and sex yet).` : ""}`
    : `No scored results were found for ${first}. Check the file names and the backup file.`;
  const up = rows.filter((r) => r.change?.better === true);
  const down = rows.filter((r) => r.change?.better === false);
  const changeLine = rows.some((r) => r.change)
    ? up.length || down.length
      ? ` Since the last test: ${up.length ? `real improvements in ${up.map((r) => r.label).join(", ")}` : ""}${up.length && down.length ? "; " : ""}${down.length ? `real drops in ${down.map((r) => r.label).join(", ")}` : ""}. Other changes are within normal test-to-test variation.`
      : " Since the last test, every change is within normal test-to-test variation."
    : "";
  const summaryWithChange = summary + changeLine;
  // Low jump with low strength: strength first (test cards cmj/imtp; general philosophy), plyometrics once strength is up.
  const lowStrength = bad.some((r) => ["imtp", "iso_squat"].includes(testOf(r.id)));
  let recs = Array.from(new Set(bad.map((r) => (testOf(r.id) === "cmj" && lowStrength ? REC_CMJ_STRENGTH_FIRST : REC[testOf(r.id)])).filter(Boolean)));
  // In a growth spurt: no heavy plyometrics; growth advice first.
  const spurt = /growth spurt/.test(a.growth?.brief ?? "");
  if (spurt) recs = ["Growing fast right now: halve jump and plyometric work and keep jumps low; keep the strength work. Tell your coach about knee or heel pain.", ...recs.filter((x) => !/plyometric|jump training/i.test(x))];
  if (a.growth?.brief && !spurt) recs.push("Keep measuring height, sitting height and body mass every 3 months.");
  recs.push(spurt ? "Measure height again in 3 months; retest in 6–8 weeks, expecting jump and sprint scores to stall while growing." : "Retest in 6–8 weeks to track progress.");
  return {
    summary: summaryWithChange,
    strengths: good.map((r) => `${r.label}: ${r.shown}`),
    priorities: bad.map((r) => `${r.label}: ${r.shown} (benchmark ${r.benchmark})`),
    test_notes: [],
    recommendations: recs,
    data_quality_notes: a.notes,
    written_by: "rules",
  };
}

// ---------------- Claude ----------------
export async function claudeInterpretation(
  a: AthleteData, sport: SportDef, rows: Row[], images: { data: Buffer; mediaType: string; label: string }[],
): Promise<Interpretation> {
  const fallback = ruleInterpretation(a, sport, rows);
  if (!process.env.ANTHROPIC_API_KEY) return fallback;

  const client = new Anthropic();
  // Same text for every athlete of this sport (and age group) in a session, so it stays cached.
  const digest = researchDigest({ sport: sport.slug, tests: sport.tests.map((t) => t.id), junior: a.profile?.age == null || a.profile.age < 18 });
  const tests = sport.tests.map((t) => ({ id: t.id, name: TESTS[t.id].name, why: t.why }));
  const content: any[] = [];
  for (const img of images.slice(0, 12)) {
    content.push({ type: "text", text: `Screenshot: ${img.label}` });
    content.push({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.data.toString("base64") } });
  }
  content.push({
    type: "text",
    text: [
      `You are writing the interpretation for an athlete testing report from ${"Tasmanian Sports Performance"}, a strength and conditioning testing service.`,
      `Sport: ${sport.name}. Athlete: ${a.name}. Sex: ${a.profile?.sex ?? "unknown"}. Age: ${a.profile?.age ?? "unknown"}. Body mass: ${a.massKg ?? "unknown"} kg. Test date: ${a.date ?? "unknown"}.`,
      `Coaching model: three layers, 1 movement, 2 strength & power, 3 sport skill & speed. TSP's philosophy is in the system prompt: interpret results and make recommendations that agree with it (its doses, its age and maturity guidance, its confidence labels). Don't present practice-level or emerging guidance as proven.`,
      a.screening ? `Onboarding / screening answers (${a.screening.date}):\n${a.screening.lines.join("\n")}${a.screening.flags.length ? `\nFlags: ${a.screening.flags.map((f) => `[${f.level}] ${f.label}`).join("; ")}` : ""}\nTake these into account (training age, injuries, other sports). For a "stop" flag, recommend clearance before harder training in that area. Don't repeat private health details in the report.` : "",
      `Tests in this sport's battery: ${JSON.stringify(tests)}`,
      `Scored results (status already worked out against benchmarks, asymmetry positive = left side higher): ${JSON.stringify(rows)}`,
      `Other raw metrics: ${JSON.stringify(a.metrics)}`,
      `Parser data-quality notes: ${JSON.stringify(a.notes)}`,
      a.growth?.brief ? `${a.growth.brief}\nFactor growth into the interpretation: during a spurt or around peak growth, treat dips in jump, sprint or coordination as expected, and put the growth advice in the recommendations.` : "",
      "Each scored result was compared with a benchmark for the athlete's own sex and age group where published data exist (the row's 'group'); otherwise it is a baseline. Never compare a junior or a female athlete with adult male numbers.",
      a.previous ? `Previous test: ${a.previous.date}. Each row's 'change' says whether the change since then is bigger than the test's normal test-to-test variation ('real'). Only call a result improved or dropped when change.real is true; describe smaller changes as steady or within normal variation.` : "This is the athlete's first test for this sport here: describe results as the baseline to retest against.",
      "Asymmetry: under 15% is normal (healthy juniors average about 11% and the weaker side often swaps between tests); 15–20% monitor; 20%+ address. CMJ landing asymmetry is too variable to score. Some sports have an expected stronger side (kicking leg for hamstrings, support leg for quads, preferred hand for grip): the row's 'group' says when that applies; follow it. Asymmetry does not predict injury on its own: describe it as something to watch or train, not a risk diagnosis.",
      `Dominant arm: ${a.profile?.dominantArm ?? "not recorded"}. Kicking leg: ${a.profile?.kickingLeg ?? "not recorded"}.`,
      "Use the screenshots to read any values the scored results miss and to comment on curve shape or left–right differences, but never contradict the scored numbers.",
      "Write for the athlete, a parent or a coach: plain Australian English, short sentences, no jargon without a brief explanation.",
      "Do not diagnose injuries or give medical advice; frame findings as strength screening that supports injury prevention. Mention provisional benchmarks with appropriate caution. Results with status 'baseline' have no benchmark yet: describe them as the starting point to retest against, never as good or poor.",
      "Keep the summary under 90 words, at most 4 strengths, 4 priorities, 5 recommendations. Recommendations must be specific exercises with a frequency.",
    ].join("\n"),
  });

  try {
    // Structured output (JSON schema): newer models refuse a forced tool_choice.
    const str = { type: "string" };
    const list = { type: "array", items: str };
    const schema = {
      type: "object",
      additionalProperties: false,
      properties: {
        summary: str, strengths: list, priorities: list,
        test_notes: { type: "array", items: { type: "object", additionalProperties: false, properties: { test_id: str, note: str }, required: ["test_id", "note"] } },
        recommendations: list, data_quality_notes: list,
      },
      required: ["summary", "strengths", "priorities", "test_notes", "recommendations", "data_quality_notes"],
    };
    const stream = client.beta.messages.stream({
      model: process.env.ANTHROPIC_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
      max_tokens: 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      system: [
        { type: "text", text: context(sportPage(sport.name) ?? sportPage(sport.slug)), cache_control: { type: "ephemeral" } },
        ...(digest ? [{ type: "text", text: digest, cache_control: { type: "ephemeral" } }] : []),
      ],
      messages: [{ role: "user", content }],
    } as any);
    const msg: any = await stream.finalMessage();
    await logClaude("report", `Report write-up · ${sport.name}`, msg, { label: a.name });
    if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") throw new Error(`stopped: ${msg.stop_reason}`);
    const text = msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
    return { ...JSON.parse(text), written_by: "claude" } as Interpretation;
  } catch (err) {
    console.error("Claude interpretation failed, using rules:", err);
    return { ...fallback, data_quality_notes: [...fallback.data_quality_notes, "Automatic write-up unavailable for this report; wording is rule-based."] };
  }
}
