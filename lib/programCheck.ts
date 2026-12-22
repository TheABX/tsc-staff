// Program check: every new program is checked against TSP's philosophy for the athlete's sport and age before the PDF
// is made. Two layers:
//  1. Fixed rules taken from the philosophy pages (free, always run).
//  2. A second Claude pass that reads the program against the same cached philosophy + research blocks the writer used
//     (PROGRAM_CHECK=rules skips it; PROGRAM_CHECK=off skips both).
// Anything found goes into the coach-review list ("What to check") and keeps the program a DRAFT until approved.
import Anthropic from "@anthropic-ai/sdk";
import { logClaude } from "@/lib/costs";
import { SOURCES } from "@/lib/philosophy";
import { philosophyBlocks, sportPage, type CheckIssue, type Program, type ProgramAthlete, type ProgramCheck, type ProgramRequest } from "@/lib/program";

const RUNNING = new Set(["sprinting", "middle-distance", "aussie-rules", "soccer", "hockey", "netball", "basketball", "hyrox"]);
const OVERHEAD = new Set(["cricket", "tennis", "netball", "basketball"]);
const CUTTING = new Set(["aussie-rules", "soccer", "netball", "basketball", "hockey", "tennis"]);

const exText = (p: Program) => p.sessions.flatMap((s) => s.exercises.map((e) => ({ s, e, all: `${e.name} ${e.sets} ${e.reps} ${e.load} ${e.cues}`.toLowerCase() })));
const nums = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

function sportOf(a: ProgramAthlete): string | null {
  const t = a.test?.sport?.toLowerCase() ?? "";
  if (t === "afl") return "aussie-rules";
  if (t === "sprinting" || t === "middle-distance" || t === "hyrox") return t;
  return sportPage(a.sport) ?? (/hyrox|hybrid/.test((a.sport ?? "").toLowerCase()) ? "hyrox" : null);
}

/** Rule checks: each names the philosophy point it comes from. "fix" = clearly against the philosophy; "check" = worth a look. */
export function ruleCheck(a: ProgramAthlete, r: ProgramRequest, p: Program): CheckIssue[] {
  const out: CheckIssue[] = [];
  const add = (level: CheckIssue["level"], issue: string, rule: string) => out.push({ issue, rule, level, by: "rules" });
  const exs = exText(p);
  const warm = p.sessions.flatMap((s) => s.warmup).join(" ").toLowerCase();
  const everything = `${warm} ${exs.map((x) => x.all).join(" ")}`;
  const age = a.age, sport = sportOf(a);
  const find = (re: RegExp) => exs.filter((x) => re.test(x.all));

  if (age !== null && age < 12)
    for (const x of find(/\bsled|resisted sprint|parachute|prowler/)) add("fix", `${x.e.name} (${x.s.name}) for a ${age}-year-old`, "No resisted sprints under 12 (sled exercise card; practice).");
  if (a.growth?.fast) {
    for (const x of find(/drop jump|depth jump|bounding|weighted jump|loaded jump|jump squat|trap.?bar jump/))
      add("fix", `${x.e.name} (${x.s.name}) during a growth spurt`, "Growth spurt: no drop jumps, bounding or loaded jumps; keep jumps low and unloaded (development page).");
    for (const x of find(/\b1 ?rm\b|max(imal)? (single|test)|new (pb|max)/)) add("fix", `${x.e.name}: max lift during a growth spurt`, "Growth spurt: hold loads, no new maximums (development page).");
  }
  if (age !== null && age < 16)
    for (const x of find(/\b1 ?rm\b|max(imal)? single|to failure|\bamrap\b/)) add("fix", `${x.e.name}: max or to-failure work at ${age}`, "Juniors finish sets with reps in reserve; no max singles or sets to failure (development page).");
  if (age !== null && age < 13)
    for (const x of find(/\b(power |hang |)clean\b|snatch|\bjerk\b/))
      if (!/dowel|pvc|broom|technique|light bar|empty bar/.test(x.all)) add("check", `${x.e.name} at ${age} with load`, "Under about 13, weightlifting is technique with a dowel or light bar (weightlifting card; practice).");
  for (const x of find(/drop jump|depth jump/)) {
    const cm = nums(x.all.match(/\d+\s*cm/g)?.join(" ") ?? "");
    const max = cm.length ? Math.max(...cm) : 0;
    if (age !== null && age < 16 && !a.growth?.fast && max > 30) add("check", `${x.e.name} from ${max} cm at ${age}`, "Juniors: drop jumps from low boxes (20–30 cm), set at the athlete's best-RSI height (drop jump card).");
    else if (max > 45) add("check", `${x.e.name} from ${max} cm`, "Drop-jump box at the athlete's best-RSI height, usually 20–40 cm (drop jump card).");
  }
  for (const x of find(/nordic/)) {
    const reps = nums(x.e.reps), sets = nums(x.e.sets);
    if ((reps.length && Math.max(...reps) > 8) || (sets.length && Math.max(...sets) > 3))
      add("check", `${x.e.name}: ${x.e.sets} × ${x.e.reps}`, "Nordic dose 2–3 × 4–6 (general 7.2); higher volume only as an owner-approved pre-season option.");
  }
  const female = a.sex === "female";
  if (female && age !== null && age >= 12 && sport && CUTTING.has(sport) && !/landing|land and stick|stick|balance|neuromuscular|deceleration|cutting|hop/.test(everything))
    add("check", "No landing / balance / cutting work in the program", "Girls from about 12 in cutting sports: neuromuscular warm-up 2×/week or more (strong; general and ACL card).");
  if (sport && RUNNING.has(sport) && !/calf|soleus|heel raise/.test(everything))
    add("check", "No calf exercise", "Running athletes keep a standing and a seated calf exercise (calf card; practice).");
  if (sport && OVERHEAD.has(sport) && !/external rotation|rotator|cuff|\bband (er|external)|y-?t-?w|face pull|shoulder/.test(everything))
    add("check", "No shoulder (rotator cuff / shoulder-blade) work", "Throwers, bowlers, servers and netballers: about 10 min of shoulder work 3×/week (shoulder card; moderate).");
  for (const row of a.test?.rows ?? []) {
    if (row.status !== "address") continue;
    const words = row.label.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
    const seen = p.from_testing.some((f) => words.some((w) => `${f.finding} ${f.response}`.toLowerCase().includes(w)));
    if (!seen) add("check", `Test result "${row.label}" is marked address but isn't answered in "From your testing"`, "Programs answer every test result that needs addressing (overview: test, then train what the test shows).");
  }
  if (r.sessions && p.sessions.length < Math.min(r.sessions, 4) && p.written_by === "claude")
    add("check", `${p.sessions.length} session(s) written for ${r.sessions} a week`, "The program should cover the sessions asked for.");
  const ids = new Set(SOURCES.map((x) => x.id));
  const bad = p.evidence.filter((id) => !ids.has(id));
  if (bad.length) add("fix", `Unknown source id(s): ${bad.join(", ")}`, "Every source cited must be in the source registry.");
  const stops = (a.screening?.flags ?? []).filter((f) => f.level === "stop");
  if (stops.length && !a.screening?.reviewed) add("fix", `Screening stop flag not cleared: ${stops.map((f) => f.label).join("; ")}`, "A stop flag needs clearance before a program (onboarding rules).");
  return out;
}

const CHECK_INSTRUCTIONS = `You are TSP's program checker. Above are TSP's philosophy pages and research notes for this athlete's sport and age. Below is a finished program and the athlete's details. Check the program against the philosophy ONLY: doses, order of priorities, age, maturity and growth-spurt rules, sex-specific guidance, injury prevention for this sport, screening flags, phase and load management, and whether it answers the test results. List only real problems: where the program goes against a philosophy point, or leaves out something the philosophy says this athlete should get. Don't list style points or things the philosophy doesn't cover. For each, say what is wrong in one plain sentence, name the philosophy page and point it breaks (e.g. "development 4.2"), and mark it "fix" (clearly against the philosophy or unsafe) or "check" (a judgement call, or a practice-level point). If the program follows the philosophy, return an empty list. Plain English, short.`;

const SCHEMA = {
  type: "object", additionalProperties: false, required: ["issues"],
  properties: { issues: { type: "array", items: { type: "object", additionalProperties: false, required: ["issue", "rule", "level"], properties: { issue: { type: "string" }, rule: { type: "string" }, level: { type: "string", enum: ["fix", "check"] } } } } },
};

async function claudeCheck(a: ProgramAthlete, r: ProgramRequest, p: Program): Promise<CheckIssue[]> {
  const client = new Anthropic();
  const { review_points, ...shown } = p;
  const athlete = { age: a.age, sex: a.sex, sport: a.sport, growth: a.growth?.line ?? null, growthSpurt: !!a.growth?.fast, screeningFlags: (a.screening?.flags ?? []).map((f) => `${f.level}: ${f.label}`), results: (a.test?.rows ?? []).map((x) => `${x.label}: ${x.shown} (${x.status})`), request: r };
  const stream = client.beta.messages.stream({
    model: process.env.ANTHROPIC_PROGRAM_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: [...philosophyBlocks(a), { type: "text", text: CHECK_INSTRUCTIONS }],
    messages: [{ role: "user", content: `<athlete>\n${JSON.stringify(athlete, null, 1)}\n</athlete>\n<program>\n${JSON.stringify(shown, null, 1)}\n</program>` }],
  } as any);
  const msg: any = await stream.finalMessage();
  await logClaude("program", "Program check", msg, { label: a.name });
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") throw new Error(`stopped: ${msg.stop_reason}`);
  const text = msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
  const issues = (JSON.parse(text).issues ?? []) as Omit<CheckIssue, "by">[];
  return issues.filter((x) => x.issue).slice(0, 15).map((x) => ({ issue: String(x.issue), rule: String(x.rule ?? ""), level: x.level === "fix" ? "fix" : "check", by: "claude" as const }));
}

/** Runs both layers. Never throws: a failed Claude pass is noted as a "check" item so the coach knows it didn't run. */
export async function checkProgram(a: ProgramAthlete, r: ProgramRequest, p: Program): Promise<ProgramCheck | null> {
  const mode = (process.env.PROGRAM_CHECK ?? "").toLowerCase();
  if (mode === "off") return null;
  const issues = ruleCheck(a, r, p);
  let by = "rules";
  if (mode !== "rules" && process.env.ANTHROPIC_API_KEY && p.written_by === "claude") {
    try {
      issues.push(...(await claudeCheck(a, r, p)));
      by = "rules + Claude";
    } catch (e: any) {
      console.error("Program check (Claude) failed:", e);
      issues.push({ issue: "The automatic philosophy check didn't run; read the program against the philosophy yourself.", rule: "", level: "check", by: "rules" });
    }
  }
  return { issues, by, at: new Date().toISOString() };
}
