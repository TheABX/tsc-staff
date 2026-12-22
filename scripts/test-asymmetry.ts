// Checks the sport-specific asymmetry rules (lib/sports.ts sportAsym). Run: npx tsx scripts/test-asymmetry.ts
// Sign: (L - R) / max x 100, positive = left higher.
import { sportAsym } from "../lib/sports";
let bad = 0;
const t = (name: string, got: ReturnType<typeof sportAsym>, monitor: boolean | null) => {
  const ok = monitor === null ? got === null : !!got && got.monitor === monitor;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${got ? `${got.monitor ? "monitor" : "no change"} – ${got.note}` : "no rule"}`);
};
const kickL = { sex: null, age: 16, kickingLeg: "left" as const, dominantArm: "right" as const };
t("AFL ham, left kicker, left 12% weaker", sportAsym("ham_asym", -12, "afl", kickL), true);
t("AFL ham, left kicker, left 8% weaker", sportAsym("ham_asym", -8, "afl", kickL), null);
t("AFL ham, left kicker, left 12% stronger", sportAsym("ham_asym", 12, "afl", kickL), false);
t("AFL knee, left kicker, support (right) 11% weaker", sportAsym("knee_asym", 11, "afl", kickL), true);
t("Sprinting ham: no sport rule", sportAsym("ham_asym", -12, "sprinting", kickL), null);
t("Grip right-hander, left 12% stronger", sportAsym("grip_asym", 12, "sprinting", kickL), true);
t("Grip right-hander, right 12% stronger", sportAsym("grip_asym", -12, "sprinting", kickL), false);
t("Grip left-hander, right 14% stronger", sportAsym("grip_asym", -14, "afl", { sex: null, age: 15, dominantArm: "left" }), false);
t("Grip, hand not recorded", sportAsym("grip_asym", 12, "afl", { sex: null, age: 15 }), null);
if (bad) { console.error(`${bad} failed`); process.exit(1); }
console.log("All good.");
