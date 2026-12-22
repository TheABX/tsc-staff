// Sanity check for the Khamis-Roche table (data/khamis-roche.json): CDC-median children with US-average parents
// (mother 162.0 cm, father 175.5 cm) should predict roughly the US adult medians (boys ~176–177, girls ~163–164).
// Run: npx tsx scripts/test-khamis-roche.ts
import { khamisRoche } from "../lib/growth";

// CDC 2000 median stature (cm) and weight (kg) at age.
const CDC: Record<"male" | "female", [number, number, number][]> = {
  male: [[6, 115.5, 20.7], [8, 127.9, 25.6], [10, 138.4, 31.9], [12, 149.6, 40.5], [13, 156.0, 45.6], [14, 163.2, 51.0], [15, 169.7, 56.3], [16, 173.4, 61.0], [17, 175.2, 64.6]],
  female: [[6, 114.6, 20.2], [8, 127.6, 25.6], [10, 138.6, 32.6], [12, 151.5, 41.5], [13, 157.1, 46.1], [14, 159.8, 49.4], [15, 161.7, 51.9], [16, 162.5, 53.5], [17, 162.9, 54.4]],
};
let bad = 0;
for (const sex of ["male", "female"] as const) {
  for (const [age, h, w] of CDC[sex]) {
    const p = khamisRoche(sex, age, h, w, { motherCm: 162.0, fatherCm: 175.5, source: "both_measured" })!;
    const [lo, hi] = sex === "male" ? [172, 181] : [159, 168];
    const ok = p >= lo && p <= hi;
    if (!ok) bad++;
    console.log(`${sex} ${age}: ${p.toFixed(1)} cm (${((h / p) * 100).toFixed(1)}% PAH) ${ok ? "ok" : "OUT OF RANGE"}`);
  }
}
if (bad) { console.error(`${bad} predictions out of range`); process.exit(1); }
console.log("All good.");
