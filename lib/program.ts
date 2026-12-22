// Athlete training programs: the inputs staff choose, the program Claude writes from the TSP philosophy,
// and a rule-based fallback when Claude is unavailable. Rendered by lib/programPdf.tsx.
import Anthropic from "@anthropic-ai/sdk";
import { logClaude } from "@/lib/costs";
import { PHILOSOPHY_PAGES, SOURCES, readPhilosophyMarkdown } from "@/lib/philosophy";
import type { Interpretation, Row } from "@/lib/report";
import { researchDigest } from "@/lib/researchDigest";
import { SPORTS } from "@/lib/sports";

export const PHASES = [
  ["general", "General preparation (off-season)"],
  ["specific", "Specific preparation (pre-season)"],
  ["competition", "Competition (in-season)"],
  ["taper", "Taper / peaking"],
  ["transition", "Transition / return to training"],
] as const;
export type Phase = (typeof PHASES)[number][0];
export const phaseLabel = (p: string) => PHASES.find(([k]) => k === p)?.[1] ?? p;

export const EQUIPMENT = [
  ["gym", "Full gym (barbells, racks, dumbbells)"],
  ["club", "Club or school gym (dumbbells, kettlebells, bands, some bars)"],
  ["minimal", "Minimal (bodyweight, bands, a pair of dumbbells)"],
] as const;
export const equipmentLabel = (e: string) => EQUIPMENT.find(([k]) => k === e)?.[1] ?? e;

/** What staff choose when they create a program. */
export interface ProgramRequest {
  phase: Phase;
  weeks: number;
  sessions: number;
  equipment: string;
  notes: string;
  reportPath: string | null;
}

/** Everything known about the athlete when the program is written. */
export interface ProgramAthlete {
  name: string;
  age: number | null;
  sport: string | null;
  club: string | null;
  guardian: string | null;
  /** Growth & maturation brief for juniors (lib/growth.ts growthBrief), with a short line for the PDF. */
  growth?: { brief: string; line: string; fast: boolean } | null;
  /** From the CRM record. */
  sex?: "female" | "male" | null;
  dominantArm?: string | null;
  kickingLeg?: string | null;
  /** Latest onboarding / pre-screening answers, summarised (lib/onboarding.ts screeningBrief). */
  screening?: { date: string; lines: string[]; flags: ScreenFlag[]; reviewed: boolean } | null;
  /** The athlete's previous program, so this one can progress from it. */
  previous?: { created: string; title: string; phase: string; weeks: number; summary: string; sessions: string[] } | null;
  test: { date: string; sport: string; rows: Row[]; interp: Interpretation | null; massKg?: number | null } | null;
}

export interface ScreenFlag { id: string; level: "stop" | "review" | "note"; label: string; effect: string }

export interface Exercise { name: string; sets: string; reps: string; load: string; rest: string; why: string; cues: string }
export interface Session { name: string; focus: string; duration: string; warmup: string[]; exercises: Exercise[] }

export interface Program {
  title: string;
  summary: string;
  phase_explained: string;
  goals: string[];
  from_testing: { finding: string; response: string }[];
  week: { day: string; plan: string }[];
  sessions: Session[];
  progression: { weeks: string; change: string }[];
  adjust: { progress: string[]; hold: string[]; pull_back: string[] };
  recommendations: string[];
  retest: string;
  why_this_way: string;
  evidence: string[];
  /** For staff only (not printed): parts that rest on practice or weak evidence, or on a screening answer, for a coach to check. */
  review_points: { item: string; reason: string }[];
  written_by: "claude" | "rules";
}

/** Coach review: needed when a screening flag, a weak-evidence choice or the template fallback is involved. */
export interface ProgramReview { needed: boolean; reasons: string[]; approvedAt?: string | null; approvedBy?: string | null }

/** The stored record: inputs, athlete snapshot and the program, saved next to the PDF. */
export interface ProgramRecord {
  id: string;
  athleteId: string;
  created: string;
  request: ProgramRequest;
  athlete: ProgramAthlete;
  program: Program;
  pdf: string;
  review?: ProgramReview;
  /** Philosophy check run on the finished program before the PDF is made (lib/programCheck.ts). */
  check?: ProgramCheck | null;
}

export interface CheckIssue { issue: string; rule: string; level: "fix" | "check"; by: "rules" | "claude" }
export interface ProgramCheck { issues: CheckIssue[]; by: string; at: string }

// ---------------------------------------------------------------- sport matching

/** Maps the athlete's free-text sport to a philosophy sport page, if one fits. */
export function sportPage(sport: string | null | undefined): string | null {
  const s = (sport ?? "").toLowerCase();
  if (!s) return null;
  const rules: [RegExp, string][] = [
    [/sprint|100 ?m|200 ?m|400 ?m|hurdle/, "sprinting"],
    [/middle|distance|800|1500|mile|cross.?country|steeple|\brun|athletics|track/, "middle-distance"],
    [/afl|aussie|australian rules|footy/, "aussie-rules"],
    [/soccer|futsal/, "soccer"],
    [/netball/, "netball"],
    [/basketball/, "basketball"],
    [/hockey/, "hockey"],
    [/tennis/, "tennis"],
    [/cricket/, "cricket"],
    [/football/, "aussie-rules"],
  ];
  for (const [re, slug] of rules) if (re.test(s) && PHILOSOPHY_PAGES.some((p) => p.slug === slug)) return slug;
  return null;
}

// ---------------------------------------------------------------- Claude

const pageText = (slug: string, title: string) => `<page slug="${slug}" title="${title}">\n${readPhilosophyMarkdown(slug)}\n</page>`;

/** The philosophy pages that drive programming: the foundations, plus the athlete's sport page. Stable per sport, so it caches. */
export function context(sportSlug: string | null): string {
  const pages = [pageText("overview", "Overview")];
  for (const slug of ["general", "development", "load"]) {
    const p = PHILOSOPHY_PAGES.find((x) => x.slug === slug);
    if (p) pages.push(pageText(p.slug, p.title));
  }
  const sp = sportSlug ? PHILOSOPHY_PAGES.find((x) => x.slug === sportSlug) : null;
  if (sp) pages.push(pageText(sp.slug, sp.title));
  const tags = new Set(["general", "youth", ...(sp?.sportTag ? [sp.sportTag] : [])]);
  const index = SOURCES.filter((s) => s.sports.some((t) => tags.has(t))).map((s) => `${s.id} | ${s.label}`).join("\n");
  return `<philosophy>\n${pages.join("\n\n")}\n</philosophy>\n\n<source_ids>\nid | label\n${index}\n</source_ids>`;
}

const INSTRUCTIONS = `You write individual strength and conditioning programs for Tasmanian Sports Performance (TSP), a testing and coaching service in Tasmania. TSP's philosophy is given above. It is the model you program from: follow its doses, its order of priorities (movement, then strength and power, then sport skill and speed), its age and maturity guidance, and its load management rules. Where the philosophy marks something as practice rather than evidence, you may use it, but don't present it as proven.

The program is printed as a PDF and handed to the athlete (and their parent or coach). Athletes must understand not only what to do but why. So:
- Write in plain Australian English, short sentences, second person ("you"). Explain any term an athlete may not know the first time it appears (for example RIR: reps in reserve).
- Every exercise has a one-sentence "why" that ties it to this athlete: a test result, their sport's demands, their age or the phase.
- Base priorities on the test results when there are any. Asymmetry convention: (L − R) / max × 100, positive means the left side is higher. Report left–right differences descriptively, not as injury predictions.
- Fit the phase: general preparation builds capacity and accepts more fatigue; specific preparation protects the quality of sport sessions; in season keeps strength with short, hard, low-volume sessions; taper cuts volume and keeps intensity; transition rebuilds gradually.
- Fit the age: juniors get technique-first loading and the dose ranges on the development page; flag growth-related caution where relevant. Never prescribe 1RM testing for an athlete under about 16 unless the philosophy supports it for their stage.
- Use the number of sessions per week and the equipment staff gave. Each session is about 45–60 minutes unless the phase or age calls for less; include a short warm-up (an injury-reduction warm-up where the sport page recommends one).
- Prescribe load as %1RM only where the athlete would know it; otherwise use RIR or RPE (1–10), and say which.
- Don't diagnose or give medical advice. If staff notes mention an injury, program around it conservatively and recommend clearance from their physio or doctor.
- "evidence" lists 3–8 source ids from <source_ids> that most directly support the program. Use only ids from that list.
- Use the athlete's sex where the philosophy gives sex-specific guidance (for example ACL-injury prevention and landing work for girls and women, and growth timing).
- Screening answers (from the athlete's onboarding form) come with flags. "stop": do not prescribe new or harder training for that area until a doctor or physio clears it; write a gentle program that avoids it and say clearly what clearance is needed. "review": program conservatively around it. "note": take it into account. Never mention private health details in the printed program beyond what the athlete needs to act on (e.g. "get clearance from your doctor before starting").
- Training age matters as much as age: a beginner of any age starts with technique and lighter loads; someone with years of structured training can start further along the development page's progressions.
- If a previous program is given, progress from it (or change it on purpose and say why) rather than starting again.
- "review_points" (staff only, not printed): list every part of the program a coach should check before it is handed over: choices that rest on emerging, contested or practice-level guidance, anything shaped by a screening flag, anything where the philosophy was silent and you used judgement, and any dose outside the philosophy's ranges. Give the item and the reason in one line each. Empty only if everything rests on strong or moderate evidence.
- Keep it to what fits on 3–4 printed pages: summary under 90 words, 3–5 goals, at most 4 sessions of 4–8 exercises, at most 6 recommendations.

Reply with the program only, as JSON matching the schema.`;

const str = { type: "string" } as const;
const arr = (items: object) => ({ type: "array", items });
const obj = (properties: Record<string, object>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });

const SCHEMA = obj({
  title: str,
  summary: str,
  phase_explained: str,
  goals: arr(str),
  from_testing: arr(obj({ finding: str, response: str })),
  week: arr(obj({ day: str, plan: str })),
  sessions: arr(obj({
    name: str, focus: str, duration: str, warmup: arr(str),
    exercises: arr(obj({ name: str, sets: str, reps: str, load: str, rest: str, why: str, cues: str })),
  })),
  progression: arr(obj({ weeks: str, change: str })),
  adjust: obj({ progress: arr(str), hold: arr(str), pull_back: arr(str) }),
  recommendations: arr(str),
  retest: str,
  why_this_way: str,
  evidence: arr(str),
  review_points: arr(obj({ item: str, reason: str })),
});

function brief(a: ProgramAthlete, r: ProgramRequest): string {
  const t = a.test;
  return [
    `Athlete: ${a.name}. Age: ${a.age ?? "unknown"}. Sex: ${a.sex ?? "not recorded"}. Sport: ${a.sport ?? "not recorded"}.${a.club ? ` Club: ${a.club}.` : ""}${a.dominantArm ? ` Dominant arm: ${a.dominantArm}.` : ""}${a.kickingLeg ? ` Kicking leg: ${a.kickingLeg}.` : ""}`,
    a.screening
      ? `Onboarding / screening answers (${a.screening.date}${a.screening.reviewed ? ", reviewed by staff" : ", not yet reviewed by staff"}):\n${a.screening.lines.join("\n")}${a.screening.flags.length ? `\nFlags:\n${a.screening.flags.map((f) => `- [${f.level}] ${f.label}: ${f.effect}`).join("\n")}` : "\nNo flags."}`
      : "No onboarding / screening answers on file: training age, injuries and health history are unknown, so program conservatively and recommend the onboarding form.",
    a.previous ? `Previous program (${a.previous.created.slice(0, 10)}, ${phaseLabel(a.previous.phase)}, ${a.previous.weeks} weeks): ${a.previous.title}. ${a.previous.summary}\nSessions: ${a.previous.sessions.join(" | ")}` : "",
    `Phase: ${phaseLabel(r.phase)}. Block length: ${r.weeks} weeks. Gym sessions per week: ${r.sessions}. Equipment: ${equipmentLabel(r.equipment)}.`,
    t
      ? [
          `Latest test (${t.date}, ${t.sport}). Body mass: ${t.massKg ?? "unknown"} kg.`,
          `Scored results: ${JSON.stringify(t.rows.map((x) => ({ measure: x.label, result: x.shown, benchmark: x.benchmark, status: x.status, group: x.group, change: x.change?.text })))}`,
          t.interp ? `Report summary: ${t.interp.summary}\nStrengths: ${t.interp.strengths.join("; ")}\nPriorities: ${t.interp.priorities.join("; ")}` : "",
        ].join("\n")
      : "No test results are linked. Program from the sport, age and phase, and recommend a test.",
    a.growth?.brief ? `${a.growth.brief}\nFollow the development page's growth rules: adjust jump and sprint volume to the growth rate and maturity stage, and say so in the program (in "phase_explained" or the recommendations) in plain words.` : "",
    r.notes ? `Staff notes (goals, injuries, availability, competition dates):\n${r.notes}` : "No staff notes.",
  ].filter(Boolean).join("\n\n");
}

/** Keeps only what the PDF can use, and drops evidence ids that aren't in the source database. */
function clean(p: any): Program {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const list = (v: unknown) => (Array.isArray(v) ? v.map(s).filter(Boolean) : []);
  const ids = new Set(SOURCES.map((x) => x.id));
  return {
    title: s(p.title), summary: s(p.summary), phase_explained: s(p.phase_explained), goals: list(p.goals),
    from_testing: (p.from_testing ?? []).map((x: any) => ({ finding: s(x.finding), response: s(x.response) })),
    week: (p.week ?? []).map((x: any) => ({ day: s(x.day), plan: s(x.plan) })),
    sessions: (p.sessions ?? []).slice(0, 5).map((x: any) => ({
      name: s(x.name), focus: s(x.focus), duration: s(x.duration), warmup: list(x.warmup),
      exercises: (x.exercises ?? []).map((e: any) => ({ name: s(e.name), sets: s(e.sets), reps: s(e.reps), load: s(e.load), rest: s(e.rest), why: s(e.why), cues: s(e.cues) })),
    })),
    progression: (p.progression ?? []).map((x: any) => ({ weeks: s(x.weeks), change: s(x.change) })),
    adjust: { progress: list(p.adjust?.progress), hold: list(p.adjust?.hold), pull_back: list(p.adjust?.pull_back) },
    recommendations: list(p.recommendations), retest: s(p.retest), why_this_way: s(p.why_this_way),
    evidence: list(p.evidence).filter((id) => ids.has(id)),
    review_points: (p.review_points ?? []).map((x: any) => ({ item: s(x.item), reason: s(x.reason) })).filter((x: any) => x.item),
    written_by: "claude",
  };
}

/** The research digest for this athlete (cached separately from the philosophy). */
function research(a: ProgramAthlete) {
  const battery = a.test ? SPORTS.find((x) => x.name.toLowerCase() === a.test!.sport.toLowerCase() || x.slug === a.test!.sport) : null;
  const text = researchDigest({
    sport: battery?.slug ?? sportPage(a.sport),
    tests: battery ? battery.tests.map((t) => t.id) : [],
    junior: a.age === null || a.age < 18,
  });
  return text ? [{ type: "text" as const, text, cache_control: { type: "ephemeral" as const } }] : [];
}

/** The cached philosophy + research blocks for this athlete (shared by the writer and the program check, so the check reads from cache). */
export function philosophyBlocks(a: ProgramAthlete) {
  return [{ type: "text" as const, text: context(sportPage(a.sport)), cache_control: { type: "ephemeral" as const } }, ...research(a)];
}

export async function writeProgram(a: ProgramAthlete, r: ProgramRequest): Promise<Program> {
  if (!process.env.ANTHROPIC_API_KEY) return ruleProgram(a, r);
  const client = new Anthropic();
  try {
    const stream = client.beta.messages.stream({
      model: process.env.ANTHROPIC_PROGRAM_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
      max_tokens: 32000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system: [...philosophyBlocks(a), { type: "text", text: INSTRUCTIONS }],
      messages: [{ role: "user", content: brief(a, r) }],
    } as any);
    const msg: any = await stream.finalMessage();
    await logClaude("program", "Program", msg, { label: a.name });
    if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") throw new Error(`stopped: ${msg.stop_reason}`);
    const text = msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
    const p = clean(JSON.parse(text));
    if (!p.sessions.length || !p.sessions.some((x) => x.exercises.length)) throw new Error("no sessions in the program");
    return p;
  } catch (err) {
    console.error("Claude program failed, using rules:", err);
    const p = ruleProgram(a, r);
    p.recommendations.push("This program was written from TSP's standard template because the automatic write-up was unavailable. Review it before handing it over.");
    return p;
  }
}

// ---------------------------------------------------------------- rule-based fallback

const ex = (name: string, sets: string, reps: string, load: string, rest: string, why: string, cues = ""): Exercise => ({ name, sets, reps, load, rest, why, cues });

/** A simple, safe template program built from the phase, age and the test priorities. */
export function ruleProgram(a: ProgramAthlete, r: ProgramRequest): Program {
  const junior = a.age !== null && a.age < 16;
  const inSeason = r.phase === "competition" || r.phase === "taper";
  const minimal = r.equipment === "minimal";
  const sets = inSeason ? "2" : junior ? "2–3" : "3–4";
  const heavy = junior ? "6–8, 3–4 RIR" : inSeason ? "3–5, 2–3 RIR" : "4–6, 2–3 RIR";
  const rows = a.test?.rows ?? [];
  const weak = (prefix: string) => rows.some((x) => x.id.startsWith(prefix) && (x.status === "address" || x.status === "monitor"));

  const A: Exercise[] = [
    ex(minimal ? "Goblet squat" : "Trap-bar deadlift", sets, heavy.split(",")[0], heavy.split(",")[1]?.trim() ?? "", "2–3 min", "Builds whole-body strength, the base for speed and power."),
    ex("Rear-foot elevated split squat", sets, "6–8 each leg", "2–3 RIR", "90 s", "Single-leg strength for running, cutting and landing."),
    ex("Countermovement jump", "3", "3", "Bodyweight, maximal intent", "60–90 s", "Practises producing force quickly; quality over quantity."),
    ex(weak("ham") ? "Nordic hamstring curl" : "Single-leg Romanian deadlift", "2–3", weak("ham") ? "4–6" : "6–8 each leg", "2–3 RIR", "90 s", weak("ham") ? "Your hamstring result was below benchmark; Nordics cut hamstring injuries by about half." : "Hamstring and hip strength for sprinting."),
    ex(weak("sol") ? "Seated calf raise (heavy)" : "Single-leg calf raise", "3", "8–12", "2 RIR", "60–90 s", weak("sol") ? "Your calf (soleus) strength was below benchmark; the calf takes the biggest load in running." : "Calf capacity for running and jumping."),
  ];
  const B: Exercise[] = [
    ex(minimal ? "Dumbbell Romanian deadlift" : "Back squat", sets, heavy.split(",")[0], heavy.split(",")[1]?.trim() ?? "", "2–3 min", "A second heavy lower-body lift to build strength."),
    ex("Pogo hops", a.growth?.fast ? "2" : "3", a.growth?.fast ? "8–10 low contacts" : "10–15 contacts", "Short, stiff contacts", "60 s", weak("dj") || weak("cmj") ? "Your reactive strength was a priority; short contacts train the springy lower leg." : "Keeps the lower leg stiff and springy."),
    ex("Push-up or dumbbell bench press", sets, "6–10", "2–3 RIR", "90 s", "Upper-body strength for contact and a balanced body."),
    ex("Single-arm dumbbell row", sets, "8–10 each arm", "2–3 RIR", "90 s", "Upper-back strength and posture."),
    ex("Copenhagen adductor side plank", "2–3", "20–30 s each side", "Short lever to start", "60 s", "Groin strength; the Copenhagen exercise cut groin problems in footballers."),
  ];
  const sessions: Session[] = [
    { name: "Session A", focus: "Strength and power", duration: "45–60 min", warmup: ["5 min easy movement", "Leg swings, lunges with rotation, glute bridges", "Build-up jumps and 2 × 20 m strides"], exercises: A },
    { name: "Session B", focus: "Strength, reactive strength and robustness", duration: "45–60 min", warmup: ["5 min easy movement", "Hip and ankle mobility", "Skipping drills and 2 × 20 m strides"], exercises: B },
  ].slice(0, Math.max(1, Math.min(2, r.sessions)));

  const first = a.name.split(" ")[0];
  return {
    title: `${phaseLabel(r.phase)} · ${r.weeks}-week block`,
    summary: `${first}, this ${r.weeks}-week block builds strength and power to support your ${a.sport ?? "sport"}, with ${r.sessions} gym session${r.sessions === 1 ? "" : "s"} a week. Quality comes first: every rep should be fast and controlled, finishing with reps in reserve.`,
    phase_explained: inSeason ? "In season the aim is to keep the strength you have built with short, hard sessions that leave you fresh for games." : "This block builds your base: strength first, then the ability to use it quickly.",
    goals: ["Build lower-body strength", "Improve power and reactive strength", "Strengthen the hamstrings, calves and groin to reduce injury risk"],
    from_testing: rows.filter((x) => x.status === "address" || x.status === "monitor").slice(0, 5).map((x) => ({ finding: `${x.label}: ${x.shown} (benchmark ${x.benchmark})`, response: "Targeted in the sessions below." })),
    week: [{ day: "Gym days", plan: `${r.sessions} non-consecutive days, at least 48 h apart, away from your hardest sport session.` }],
    sessions,
    progression: [{ weeks: "1–2", change: "Learn the lifts; finish every set with 3–4 reps in reserve." }, { weeks: `3–${Math.max(3, r.weeks - 1)}`, change: "Add a little load when every set feels easy at the top of the rep range." }, { weeks: String(r.weeks), change: "Lighter week: same exercises, one less set." }],
    adjust: {
      progress: ["Sessions feel manageable and your sport training is going well: add load or a set."],
      hold: ["You are tired but still performing: keep the same loads this week."],
      pull_back: ["You are sore for more than 2 days, sleeping badly or sport performance drops: cut a set from each exercise and tell your coach."],
    },
    recommendations: [...(a.growth?.fast ? ["You are growing fast right now, so jump work is halved and kept low. Tell your coach about any knee or heel pain."] : []), "Sleep 8–10 hours a night (juniors) or at least 7–9 (adults).", "Eat enough to fuel training; don't train on an empty tank.", "Tell your coach about any pain that changes how you move."],
    retest: "Retest in 6–8 weeks to see what has changed.",
    why_this_way: "",
    evidence: ["suchomel2016-importance-strength", "lauersen2014-injury-prevention", "lloyd2014-intl-consensus"].filter((id) => SOURCES.some((s) => s.id === id)),
    review_points: [],
    written_by: "rules",
  };
}

/** Whether a coach must check the program before it goes out, and why. */
export function reviewFor(a: ProgramAthlete, p: Program, check?: ProgramCheck | null): ProgramReview {
  const reasons: string[] = [];
  const fixes = (check?.issues ?? []).filter((x) => x.level === "fix").length, checks = (check?.issues ?? []).length - fixes;
  if (fixes) reasons.push(`Philosophy check: ${fixes} thing${fixes > 1 ? "s" : ""} to fix before it goes out`);
  if (checks) reasons.push(`Philosophy check: ${checks} thing${checks > 1 ? "s" : ""} to look at`);
  const flags = a.screening?.flags ?? [];
  for (const f of flags.filter((x) => x.level !== "note")) reasons.push(`Screening: ${f.label}`);
  if (a.screening && !a.screening.reviewed && flags.length) reasons.push("Screening answers not yet reviewed by staff");
  if (!a.screening) reasons.push("No onboarding / screening answers on file");
  if (a.growth?.fast) reasons.push("Athlete is in a growth spurt");
  if (p.written_by === "rules") reasons.push("Written from the standard template (automatic write-up unavailable)");
  if (p.review_points.length) reasons.push(`${p.review_points.length} choice${p.review_points.length > 1 ? "s" : ""} rest on practice-level or weak evidence`);
  return { needed: reasons.length > 0, reasons, approvedAt: null, approvedBy: null };
}
