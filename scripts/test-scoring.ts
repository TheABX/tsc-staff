// npm run test:scoring – grip vs population norms, per-test asymmetry cut-offs, hop junior real-change age.
import { buildRows, changeFor } from "../lib/report";
import { REAL_CHANGE, getSport } from "../lib/sports";

let fails = 0;
const ok = (name: string, cond: boolean, got = "") => { console.log(`${cond ? "ok  " : "FAIL"} ${name}${got ? ` (${got})` : ""}`); if (!cond) fails++; };
const athlete = (metrics: Record<string, number>, profile: any, previous?: Record<string, number>): any =>
  ({ key: "t", name: "Test", massKg: 60, date: "2026-12-22", metrics: { ...metrics }, screenshots: [], curves: [], trialCount: 0, profile, previous: previous ? { date: "2026-09-01", metrics: previous } : undefined });
const afl = getSport("afl")!;
const row = (a: any, id: string) => buildRows(a, afl).find((r) => r.id === id);

// Grip norms
let r = row(athlete({ grip_L: 20, grip_R: 22 }, { sex: "male", age: 14 }), "grip_norm");
ok("boy 14, mean 21 kg < P20 26.7: below norm", !!r && (r.status === "monitor" || r.status === "address") && r.value === 21, `${r?.status} ${r?.value} ${r?.source}`);
r = row(athlete({ grip_L: 44, grip_R: 42 }, { sex: "male", age: 14 }), "grip_norm");
ok("boy 14, mean 43 kg > P80 40.8: strength", r?.status === "strength", r?.status);
r = row(athlete({ grip_L: 30, grip_R: 36 }, { sex: "female", age: 27 }), "grip_norm");
ok("woman 27 uses best hand (36) > P80 34.6: strength", r?.status === "strength" && r.value === 36, `${r?.status} ${r?.value}`);
r = row(athlete({ grip_L: 45, grip_R: 47 }, { sex: "male", age: 19 }), "grip_norm");
ok("man 19: no band, baseline", r?.status === "baseline", r?.status);
r = row(athlete({ grip_L: 45, grip_R: 47 }, null), "grip_norm");
ok("no profile: baseline", r?.status === "baseline", r?.status);

// Per-test asymmetry
const st = (id: string, v: number, prev?: number) => row(athlete({ [id]: v }, { sex: "male", age: 20 }, prev !== undefined ? { [id]: prev } : undefined), id)?.status;
ok("hamstring 4%: ok", st("ham_asym", 4) === "ok");
ok("hamstring 8%: monitor", st("ham_asym", 8) === "monitor");
ok("hamstring 16%: address", st("ham_asym", -16) === "address");
ok("knee 12% once: ok", st("knee_asym", 12) === "ok");
ok("knee 12% twice same side: monitor", st("knee_asym", 12, 11) === "monitor");
ok("knee 16%: monitor", st("knee_asym", 16) === "monitor");
ok("knee 22%: address", st("knee_asym", 22) === "address");
ok("505 6%: monitor", st("cod_asym", 6) === "monitor");
ok("505 11%: address", st("cod_asym", 11) === "address");
ok("soleus 12%: still shared band, ok", st("sol_asym", 12) === "ok");
ok("soleus 17%: still shared band, monitor", st("sol_asym", 17) === "monitor");
const cr = row(athlete({ cod_asym: 7 }, { sex: "male", age: 20 }), "cod_asym");
ok("505 shown as slower side", !!cr && /L slower/.test(cr.shown), cr?.shown);

// AFL kicking leg stronger on the hamstring (approved rule) beats the 5% hamstring cut-off below 10%.
const kickR = { sex: "male", age: 20, kickingLeg: "right" };
const kr = row(athlete({ ham_asym: -8 }, kickR), "ham_asym");
ok("AFL right kicker, right hamstring 8% stronger: ok", kr?.status === "ok", `${kr?.status} – ${kr?.group}`);
ok("AFL right kicker, right 12% stronger: monitor", row(athlete({ ham_asym: -12 }, kickR), "ham_asym")?.status === "monitor");
ok("AFL right kicker, right 8% WEAKER: monitor", row(athlete({ ham_asym: 8 }, kickR), "ham_asym")?.status === "monitor");

// Hop junior age
ok("hop_rsi junior line under 15", REAL_CHANGE.hop_rsi.juniorUnder === 15);
const hb: any = { label: "Hop RSI", unit: "", better: "higher", source: "Baseline" };
const c16 = changeFor("hop_rsi", hb, 1.15, athlete({}, { sex: "male", age: 16 }, { hop_rsi: 1.0 }));
ok("16-year-old: +15% hop RSI is real (adult 12%)", !!c16?.real, c16?.text);
const c14 = changeFor("hop_rsi", hb, 1.15, athlete({}, { sex: "male", age: 14 }, { hop_rsi: 1.0 }));
ok("14-year-old: +15% hop RSI is within noise (junior 20%)", c14 !== undefined && !c14.real, c14?.text);

console.log(fails ? `${fails} failed` : "All good.");
process.exit(fails ? 1 : 0);
