// npm run test:program-check – the fixed-rule layer of the program check (lib/programCheck.ts).
import { ruleCheck } from "../lib/programCheck";
import { ruleProgram, type ProgramAthlete, type ProgramRequest } from "../lib/program";

const r: ProgramRequest = { phase: "general" as any, weeks: 6, sessions: 2, equipment: "full", notes: "", reportPath: null };
const base: ProgramAthlete = { name: "Test Athlete", age: 20, sport: "AFL", club: null, guardian: null, sex: "male", test: null };
let fails = 0;
const ok = (name: string, cond: boolean) => { console.log(`${cond ? "ok  " : "FAIL"} ${name}`); if (!cond) fails++; };
const has = (a: ProgramAthlete, re: RegExp, p = ruleProgram(a, r)) => ruleCheck(a, r, p).some((x) => re.test(`${x.issue} ${x.rule}`));

// The template program should pass for a plain adult AFL athlete (has calf work, no flags).
ok("adult AFL template: no issues", ruleCheck(base, r, { ...ruleProgram(base, r), written_by: "claude" }).length === 0);

// Under 12 with a sled.
const kid = { ...base, age: 11 };
const sled = ruleProgram(kid, r); sled.sessions[0].exercises.push({ name: "Sled push", sets: "4", reps: "10 m", load: "light", rest: "2 min", why: "", cues: "" });
ok("sled at 11 flagged", has(kid, /resisted sprints under 12/, sled));

// Growth spurt with drop jumps.
const spurt: ProgramAthlete = { ...base, age: 14, growth: { brief: "", line: "", fast: true } };
const dj = ruleProgram(spurt, r); dj.sessions[1].exercises.push({ name: "Drop jump", sets: "3", reps: "5", load: "30 cm box", rest: "2 min", why: "", cues: "" });
ok("drop jumps in a spurt flagged", has(spurt, /growth spurt/i, dj));

// Junior with high drop-jump box (not in a spurt).
const j15 = { ...base, age: 15 };
const dj2 = ruleProgram(j15, r); dj2.sessions[1].exercises.push({ name: "Drop jump", sets: "3", reps: "5", load: "45 cm box", rest: "2 min", why: "", cues: "" });
ok("45 cm drop jump at 15 flagged", has(j15, /20–30 cm/, dj2));

// Nordic dose.
const nd = ruleProgram(base, r); nd.sessions[0].exercises.push({ name: "Nordic hamstring curl", sets: "3", reps: "8–10", load: "", rest: "", why: "", cues: "" });
ok("Nordic 3 × 8–10 flagged", has(base, /Nordic dose/, nd));

// Girl in netball with no landing work.
const girl: ProgramAthlete = { ...base, sport: "Netball", sex: "female", age: 14 };
const gp = ruleProgram(girl, r); for (const s of gp.sessions) { s.warmup = ["Easy jog"]; s.exercises = s.exercises.filter((e) => !/pogo|jump/i.test(e.name)); }
ok("girl netballer without landing work flagged", has(girl, /neuromuscular/, gp));
ok("netballer without shoulder work flagged", has(girl, /shoulder/i, gp));

// Runner with no calf work.
const runner: ProgramAthlete = { ...base, sport: "1500 m" };
const rp = ruleProgram(runner, r); for (const s of rp.sessions) s.exercises = s.exercises.filter((e) => !/calf/i.test(e.name));
ok("runner without calf work flagged", has(runner, /calf/i, rp));

// Max lift for a junior.
const mx = ruleProgram(j15, r); mx.sessions[0].exercises[0].load = "work up to a 1RM";
ok("1RM at 15 flagged", has(j15, /reps in reserve/, mx));

// Unknown source id.
const ev = ruleProgram(base, r); ev.evidence.push("made-up-2099");
ok("unknown source id flagged", has(base, /Unknown source/, ev));

console.log(fails ? `${fails} failed` : "All good.");
process.exit(fails ? 1 : 0);
