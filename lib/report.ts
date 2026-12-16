// Scores an athlete's metrics against the sport's benchmarks and writes the interpretation.
import Anthropic from "@anthropic-ai/sdk";
import { logClaude } from "@/lib/costs";
import type { AthleteData } from "./parse";
import { ASYM_METRICS, TESTS, asymBenchmark, type Benchmark, type SportDef } from "./sports";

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
    return a < 10 ? "ok" : a < 15 ? "monitor" : "address";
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

export function buildRows(a: AthleteData, sport: SportDef): Row[] {
  const rows: Row[] = [];
  for (const [id, b] of Object.entries(sport.benchmarks)) {
    const v = a.metrics[id];
    if (v === undefined || Number.isNaN(v)) continue;
    rows.push({
      id, label: b.label, value: v, shown: `${dp(b.unit, v)} ${b.unit}`.trim(),
      benchmark: b.lo === undefined && b.hi === undefined ? "No benchmark yet" : b.better === "lower" ? `≤ ${b.hi} ${b.unit}` : b.hi ? `${b.lo} – ${b.hi} ${b.unit}` : `≥ ${b.lo} ${b.unit}`,
      source: b.source, status: status(b, v),
    });
  }
  for (const id of Object.keys(ASYM_METRICS)) {
    const v = a.metrics[id];
    if (v === undefined || Number.isNaN(v)) continue;
    const b = asymBenchmark(id);
    rows.push({ id, label: b.label, value: v, shown: `${Math.abs(v).toFixed(0)}% ${v > 0 ? "L" : "R"}`, benchmark: "< 10%", source: b.source, status: status(b, v) });
  }
  return rows;
}

// ---------------- rule-based fallback ----------------
const REC: Record<string, string> = {
  cmj: "Plyometrics and jump training with maximal intent, 2×/week.",
  dj: "Short-contact plyometrics (pogo hops, hurdle hops, low drop jumps), building contacts gradually.",
  imtp: "Heavy strength work (trap-bar deadlift, split squat), 2×/week, away from key sessions.",
  soleus: "Heavy seated and single-leg calf raises, 3×/week.",
  hamstring: "Nordic curls, single-leg RDLs and isometric bridge holds, 2–3×/week.",
  slcmj: "Single-leg strength and landing work (step-ups, split squats, hop-and-stick), weaker side first.",
  grip: "General strength work; recheck grip as a recovery marker.",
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
    ? `${first} tested on ${rows.length} measures. ${good.length ? `Strengths: ${good.map((r) => r.label).join(", ")}. ` : ""}${bad.length ? `To work on: ${bad.slice(0, 3).map((r) => r.label).join(", ")}.` : "Everything tested is on benchmark."}`
    : `No scored results were found for ${first}. Check the file names and the backup file.`;
  let recs = Array.from(new Set(bad.map((r) => REC[testOf(r.id)]).filter(Boolean)));
  // In a growth spurt: no heavy plyometrics; growth advice first.
  const spurt = /growth spurt/.test(a.growth?.brief ?? "");
  if (spurt) recs = ["Growing fast right now: halve jump and plyometric work and keep jumps low; keep the strength work. Tell your coach about knee or heel pain.", ...recs.filter((x) => !/plyometric|jump training/i.test(x))];
  if (a.growth?.brief && !spurt) recs.push("Keep measuring height, sitting height and body mass every 3 months.");
  recs.push(spurt ? "Measure height again in 3 months; retest in 6–8 weeks, expecting jump and sprint scores to stall while growing." : "Retest in 6–8 weeks to track progress.");
  return {
    summary,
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
      `Sport: ${sport.name}. Athlete: ${a.name}. Body mass: ${a.massKg ?? "unknown"} kg. Test date: ${a.date ?? "unknown"}.`,
      `Coaching model: three layers, 1 movement, 2 strength & power, 3 sport skill & speed.`,
      `Tests in this sport's battery: ${JSON.stringify(tests)}`,
      `Scored results (status already worked out against benchmarks, asymmetry positive = left side higher): ${JSON.stringify(rows)}`,
      `Other raw metrics: ${JSON.stringify(a.metrics)}`,
      `Parser data-quality notes: ${JSON.stringify(a.notes)}`,
      a.growth?.brief ? `${a.growth.brief}\nFactor growth into the interpretation: during a spurt or around peak growth, treat dips in jump, sprint or coordination as expected, and put the growth advice in the recommendations.` : "",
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
