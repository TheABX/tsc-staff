// All sport, test and benchmark content lives here, so it can be edited in one place.

export const BRAND = {
  name: "Tasmanian Sports Performance",
  short: "TSP",
  tagline: "Athlete testing · Force plate & load cell diagnostics",
  reviewer: "Deon Kenzie · Australian Paralympian · Registered Coach, Athletics Australia",
};

export type Layer = "movement" | "strength" | "skill";

export const LAYERS: Record<Layer, { title: string; blurb: string }> = {
  movement: {
    title: "1 · Movement",
    blurb:
      "The foundation. Without good movement everything else is harder and the risk of injury, short and long term, goes up.",
  },
  strength: {
    title: "2 · Strength & power",
    blurb: "How much force the athlete can produce, how quickly, and how evenly between legs.",
  },
  skill: {
    title: "3 · Sport skill & speed",
    blurb: "Using that strength in the movements the sport actually demands.",
  },
};

export type Equipment = "Force plates" | "Isometric load cell" | "Timing gates" | "Grip dynamometer" | "VBT device" | "Stopwatch" | "Coach observation" | "Stadiometer & scales";

export interface TestDef {
  id: string;
  name: string;
  layer: Layer;
  equipment: Equipment[];
  measures: string;
  /** File-name code used when saving screenshots, e.g. Sam-Carter_CMJ_1.png */
  code: string;
}

export const TESTS: Record<string, TestDef> = {
  growth: {
    id: "growth", name: "Growth check (juniors 9–17)", layer: "movement", equipment: ["Stadiometer & scales"], code: "GROW",
    measures: "Standing height, sitting height and body mass every 3 months. Growth rate (cm/yr) and maturity guide training load; faster than 7.2 cm/yr is a growth spurt.",
  },
  movement_screen: {
    id: "movement_screen", name: "Movement screen", layer: "movement", equipment: ["Coach observation"], code: "MOVE",
    measures: "Overhead squat, single-leg squat, lunge and hinge, each scored 0–3 by the coach.",
  },
  sl_balance: {
    id: "sl_balance", name: "Single-leg balance", layer: "movement", equipment: ["Force plates"], code: "BAL",
    measures: "Sway on each leg for 20 s. Flags ankle and hip control, and left–right differences.",
  },
  landing: {
    id: "landing", name: "Hop and stick landing", layer: "movement", equipment: ["Force plates"], code: "LAND",
    measures: "How quickly and evenly each leg absorbs a landing.",
  },
  cmj: {
    id: "cmj", name: "Countermovement jump", layer: "strength", equipment: ["Force plates"], code: "CMJ",
    measures: "Jump height, RSI-modified, power and left–right balance. Also the standard fatigue check.",
  },
  slcmj: {
    id: "slcmj", name: "Single-leg countermovement jump", layer: "strength", equipment: ["Force plates"], code: "SLCMJ",
    measures: "Power of each leg on its own, exposing deficits a two-leg jump hides.",
  },
  dj: {
    id: "dj", name: "Drop jump (30 cm)", layer: "strength", equipment: ["Force plates"], code: "DJ",
    measures: "Reactive strength index: how well the legs absorb and return energy in a short contact.",
  },
  hops: {
    id: "hops", name: "10/5 repeated hops", layer: "strength", equipment: ["Force plates"], code: "HOP",
    measures: "Ankle stiffness and reactive strength over repeated short contacts.",
  },
  imtp: {
    id: "imtp", name: "Isometric mid-thigh pull", layer: "strength", equipment: ["Isometric load cell"], code: "IMTP",
    measures: "Maximal whole-body strength and how fast it is produced.",
  },
  soleus: {
    id: "soleus", name: "Isometric soleus push", layer: "strength", equipment: ["Isometric load cell"], code: "SOL",
    measures: "Calf strength of each leg, knee bent. Key for running load and Achilles health.",
  },
  hamstring: {
    id: "hamstring", name: "Isometric hamstring (90:90)", layer: "strength", equipment: ["Isometric load cell"], code: "HAM",
    measures: "Hamstring strength of each leg. Widely used to screen hamstring strain risk.",
  },
  knee_ext: {
    id: "knee_ext", name: "Isometric knee extension", layer: "strength", equipment: ["Isometric load cell"], code: "KNEE",
    measures: "Quad strength of each leg. Useful for kicking, landing and return from knee injury.",
  },
  grip: {
    id: "grip", name: "Grip strength", layer: "strength", equipment: ["Grip dynamometer"], code: "GRIP",
    measures: "A quick marker of overall strength, each hand (scored against age-and-sex norms where they exist).",
  },
  sprint: {
    id: "sprint", name: "Acceleration sprint (0–10–20–30 m)", layer: "skill", equipment: ["Timing gates"], code: "SPR",
    measures: "Split times over the first 30 m.",
  },
  fly: {
    id: "fly", name: "Flying 20 m", layer: "skill", equipment: ["Timing gates"], code: "FLY",
    measures: "Top speed, after a rolling run-up.",
  },
  sprint60: {
    id: "sprint60", name: "60 m speed endurance", layer: "skill", equipment: ["Timing gates"], code: "S60",
    measures: "How well top speed is held late in a sprint.",
  },
  cod: {
    id: "cod", name: "505 change of direction", layer: "skill", equipment: ["Timing gates"], code: "505",
    measures: "Turning speed off each foot.",
  },
  rsa: {
    id: "rsa", name: "Repeated sprint (6 × 30 m)", layer: "skill", equipment: ["Timing gates"], code: "RSA",
    measures: "Ability to repeat sprints with short rest, as in a game.",
  },
  speed_reserve: {
    id: "speed_reserve", name: "Flying 30 m speed reserve", layer: "skill", equipment: ["Timing gates"], code: "FLY30",
    measures: "Top speed relative to race pace. More speed in reserve makes race pace feel easier.",
  },
  iso_squat: {
    id: "iso_squat", name: "Isometric squat", layer: "strength", equipment: ["Force plates", "Isometric load cell"], code: "ISQ",
    measures: "Maximal leg drive, bar strapped to the plates, and how it's shared between legs.",
  },
  split_squat: {
    id: "split_squat", name: "Isometric split squat", layer: "strength", equipment: ["Force plates", "Isometric load cell"], code: "SSQ",
    measures: "Single-leg strength in the lunge position, front foot on the plate, each side.",
  },
  cmj_fatigue: {
    id: "cmj_fatigue", name: "Jump power under fatigue", layer: "strength", equipment: ["Force plates"], code: "CMJF",
    measures: "How much CMJ height drops after a standardised hard effort (wall balls, lunges, burpee broad jumps).",
  },
  vbt: {
    id: "vbt", name: "Velocity-based strength profile", layer: "strength", equipment: ["VBT device"], code: "VBT",
    measures: "Estimated max from bar speed at 4 loads (trap-bar deadlift or squat), without a max lift.",
  },
  run_1km: {
    id: "run_1km", name: "1 km run time trial", layer: "skill", equipment: ["Stopwatch"], code: "RUN1K",
    measures: "Running baseline at Hyrox segment distance.",
  },
};

export type Better = "higher" | "lower" | "asym";
export type BenchmarkSource = "Published · runners" | "Published · athletes" | "Published · Aussie rules" | "Published · AFL (elite ref.)" | "Published · soccer" | "Published · elite academy (ref.)" | "Published · netball" | "Practitioner · field sports" | "Common practice" | "Provisional" | "Published · population norms" | "Baseline";
export type Sex = "female" | "male";

/** A benchmark for one group of athletes (sex and whole-year age at the test date). Research cards: research/tests/<test>.md, section 5. */
export interface Band {
  sex?: Sex;       // omitted = either sex
  ageMin?: number; // whole years, inclusive; omitted = no lower limit
  ageMax?: number; // whole years, inclusive; omitted = no upper limit
  lo?: number;
  hi?: number;
  source: BenchmarkSource;
  group: string;   // shown in the report, e.g. "boys 15–16"
}

export interface Benchmark {
  label: string; // metric label shown in reports
  unit: string;
  better: Better;
  /** No lo or hi: no benchmark yet. The result is reported as a baseline, not scored. */
  lo?: number; // minimum on-benchmark value (higher) or fastest "strength" time (lower)
  hi?: number; // strength threshold (higher) or slowest on-benchmark time (lower); asymmetry: under this = ok
  /** Asymmetry only: at or above this = address (between hi and this = monitor). Default ASYM_ADDRESS. */
  addressAt?: number;
  source: BenchmarkSource;
  /** Group-specific benchmarks. When present, lo/hi above are NOT used: the athlete is scored against the band for their
   *  sex and age, and reported as a baseline when no band fits (or sex/age are not on file in the CRM). */
  bands?: Band[];
}

export type Side = "left" | "right" | "both";
export interface Profile { sex: Sex | null; age: number | null; dominantArm?: Side | null; kickingLeg?: Side | null }

/** The benchmark that applies to this athlete, with the group it was taken from. */
export function benchmarkFor(b: Benchmark, p: Profile | null | undefined): Benchmark & { group?: string; why?: string } {
  if (!b.bands) return b;
  const fits = (x: Band) =>
    (!x.sex || (p?.sex ? p.sex === x.sex : false)) &&
    (x.ageMin === undefined || (p?.age != null && p.age >= x.ageMin)) &&
    (x.ageMax === undefined || (p?.age != null && p.age <= x.ageMax));
  const band = b.bands.find(fits);
  if (band) return { ...b, lo: band.lo, hi: band.hi, source: band.source, group: band.group };
  const why = !p?.sex || p.age == null
    ? "Age or sex not on file in the CRM, so no group benchmark could be chosen"
    : `No published benchmark yet for ${p.sex === "female" ? "females" : "males"} aged ${p.age}`;
  return { ...b, lo: undefined, hi: undefined, source: "Baseline", why };
}

/** Smallest change that counts as real when an athlete is retested, from the research cards' "Numbers for the report"
 *  (research/tests/<test>.md). pct = % of the previous value; abs = in the metric's unit. Juniors (under juniorUnder,
 *  or pre-PHV where the card says so) use juniorPct when given. */
export const REAL_CHANGE: Record<string, { pct?: number; abs?: number; juniorPct?: number; juniorUnder?: number }> = {
  cmj_jh: { pct: 8 }, cmj_rsi: { pct: 16 }, cmj_wkg: { pct: 9 },
  slcmj_L: { pct: 8 }, slcmj_R: { pct: 8 },
  dj_rsi: { pct: 10, juniorPct: 25, juniorUnder: 14 },
  hop_rsi: { pct: 12, juniorPct: 20, juniorUnder: 15 }, // under 15 per the hops card (owner approved, Dec 2026)
  imtp_rel: { pct: 10, juniorPct: 15, juniorUnder: 13 }, imtp_net: { pct: 10, juniorPct: 15, juniorUnder: 13 }, imtp_pf: { pct: 10 },
  isq_rel: { pct: 11 }, ssq_L: { pct: 15 }, ssq_R: { pct: 15 },
  sol_L: { abs: 0.15 }, sol_R: { abs: 0.15 },
  ham_L: { pct: 10, juniorPct: 14, juniorUnder: 18 }, ham_R: { pct: 10, juniorPct: 14, juniorUnder: 18 },
  knee_L: { pct: 15 }, knee_R: { pct: 15 },
  grip_L: { pct: 11, juniorPct: 15, juniorUnder: 11 }, grip_R: { pct: 11, juniorPct: 15, juniorUnder: 11 }, grip_norm: { pct: 11, juniorPct: 15, juniorUnder: 11 },
  vbt_rel: { pct: 10 }, vbt_e1rm: { pct: 10 },
  sprint_10: { pct: 3.2 }, sprint_20: { pct: 3.8 }, sprint_30: { pct: 3.9 },
  fly_20: { pct: 5.8 }, fly30_mss: { pct: 5.8 },
  cod_L: { pct: 4, juniorPct: 5, juniorUnder: 13 }, cod_R: { pct: 4, juniorPct: 5, juniorUnder: 13 },
  rsa_total: { pct: 2 },
  cmjf_post: { pct: 8 }, cmjf_drop: { abs: 6 },
  run_1km: { pct: 6.5 },
};

/** The two ways TSP sells testing. Squad screen tests are listed per sport in SportDef.squad. */
export const TIERS = {
  squad: {
    name: "Squad screen",
    time: "Groups of 4–6 rotating · about 60 min per group",
    price: "$50 per athlete",
    blurb: "For club squads. All three layers at screening depth: movement quality, strength and force, and one sprint to show whether that strength is turning into speed. Athletes rotate, so one rests while the next tests; the sprint runs as a side station.",
  },
  full: {
    name: "Full profile",
    time: "45–60 min · one-on-one",
    price: "$120–150 per athlete",
    blurb: "For serious athletes, parents and return from injury. Everything in the squad screen, plus the full speed and sport-skill tests, the secondary strength tests, extra trials for reliable baselines and one-on-one time going through the report.",
  },
};

export interface SportDef {
  /** Test ids in the squad screen (everything in tests is the full profile). */
  squad: string[];
  slug: string;
  name: string;
  intro: string;
  tests: { id: string; why: string }[];
  benchmarks: Record<string, Benchmark>;
}

const ASYM: Benchmark = { label: "", unit: "%", better: "asym", hi: 15, source: "Common practice" };

/**
 * Grip against population centiles (research/tests/grip.md §5; owner approved Dec 2026): under P20 for age and sex =
 * development area, over P80 = strength. Youth 9–17: FitBack (Ortega 2023), mean of both hands' best. Adults 20–49:
 * Tomkinson 2025, best of either hand. `grip_norm` is worked out in buildRows (lib/report.ts) to match each norm.
 * 18–19 and 50+ have no band (baseline). European/international norms, not Australian.
 */
export const GRIP_NORM: Benchmark = {
  label: "Grip vs age and sex", unit: "kg", better: "higher", source: "Published · population norms",
  bands: [
    { sex: "female", ageMin: 9, ageMax: 9, lo: 11.3, hi: 17.3, source: "Published · population norms", group: "girls 9 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 9, ageMax: 9, lo: 12.4, hi: 18.8, source: "Published · population norms", group: "boys 9 (P20–P80, mean of both hands)" },
    { sex: "female", ageMin: 10, ageMax: 10, lo: 13.0, hi: 20.0, source: "Published · population norms", group: "girls 10 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 10, ageMax: 10, lo: 13.9, hi: 21.3, source: "Published · population norms", group: "boys 10 (P20–P80, mean of both hands)" },
    { sex: "female", ageMin: 11, ageMax: 11, lo: 15.3, hi: 23.2, source: "Published · population norms", group: "girls 11 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 11, ageMax: 11, lo: 15.9, hi: 24.4, source: "Published · population norms", group: "boys 11 (P20–P80, mean of both hands)" },
    { sex: "female", ageMin: 12, ageMax: 12, lo: 17.8, hi: 26.4, source: "Published · population norms", group: "girls 12 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 12, ageMax: 12, lo: 18.5, hi: 28.5, source: "Published · population norms", group: "boys 12 (P20–P80, mean of both hands)" },
    { sex: "female", ageMin: 13, ageMax: 13, lo: 20.0, hi: 29.2, source: "Published · population norms", group: "girls 13 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 13, ageMax: 13, lo: 22.2, hi: 34.3, source: "Published · population norms", group: "boys 13 (P20–P80, mean of both hands)" },
    { sex: "female", ageMin: 14, ageMax: 14, lo: 21.8, hi: 31.2, source: "Published · population norms", group: "girls 14 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 14, ageMax: 14, lo: 26.7, hi: 40.8, source: "Published · population norms", group: "boys 14 (P20–P80, mean of both hands)" },
    { sex: "female", ageMin: 15, ageMax: 15, lo: 22.8, hi: 32.3, source: "Published · population norms", group: "girls 15 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 15, ageMax: 15, lo: 30.9, hi: 46.3, source: "Published · population norms", group: "boys 15 (P20–P80, mean of both hands)" },
    { sex: "female", ageMin: 16, ageMax: 16, lo: 23.4, hi: 32.9, source: "Published · population norms", group: "girls 16 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 16, ageMax: 16, lo: 34.1, hi: 50.1, source: "Published · population norms", group: "boys 16 (P20–P80, mean of both hands)" },
    { sex: "female", ageMin: 17, ageMax: 17, lo: 23.9, hi: 33.4, source: "Published · population norms", group: "girls 17 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 17, ageMax: 17, lo: 36.7, hi: 52.9, source: "Published · population norms", group: "boys 17 (P20–P80, mean of both hands)" },
    { sex: "male", ageMin: 20, ageMax: 24, lo: 40.5, hi: 56.0, source: "Published · population norms", group: "men 20–24 (P20–P80, best hand)" },
    { sex: "female", ageMin: 20, ageMax: 24, lo: 24.0, hi: 33.6, source: "Published · population norms", group: "women 20–24 (P20–P80, best hand)" },
    { sex: "male", ageMin: 25, ageMax: 29, lo: 42.1, hi: 56.7, source: "Published · population norms", group: "men 25–29 (P20–P80, best hand)" },
    { sex: "female", ageMin: 25, ageMax: 29, lo: 24.5, hi: 34.6, source: "Published · population norms", group: "women 25–29 (P20–P80, best hand)" },
    { sex: "male", ageMin: 30, ageMax: 34, lo: 42.2, hi: 57.4, source: "Published · population norms", group: "men 30–34 (P20–P80, best hand)" },
    { sex: "female", ageMin: 30, ageMax: 34, lo: 24.4, hi: 35.2, source: "Published · population norms", group: "women 30–34 (P20–P80, best hand)" },
    { sex: "male", ageMin: 35, ageMax: 39, lo: 41.5, hi: 57.5, source: "Published · population norms", group: "men 35–39 (P20–P80, best hand)" },
    { sex: "female", ageMin: 35, ageMax: 39, lo: 24.1, hi: 35.4, source: "Published · population norms", group: "women 35–39 (P20–P80, best hand)" },
    { sex: "male", ageMin: 40, ageMax: 44, lo: 40.4, hi: 57.1, source: "Published · population norms", group: "men 40–44 (P20–P80, best hand)" },
    { sex: "female", ageMin: 40, ageMax: 44, lo: 23.7, hi: 35.2, source: "Published · population norms", group: "women 40–44 (P20–P80, best hand)" },
    { sex: "male", ageMin: 45, ageMax: 49, lo: 39.0, hi: 56.2, source: "Published · population norms", group: "men 45–49 (P20–P80, best hand)" },
    { sex: "female", ageMin: 45, ageMax: 49, lo: 23.1, hi: 34.8, source: "Published · population norms", group: "women 45–49 (P20–P80, best hand)" },
  ],
};

// Group benchmarks, from the research cards (research/tests/<test>.md, section 5; summary in research/FINDINGS.md).
// Rule: a band is mean − 1 SD (on benchmark) to mean + 1 SD (strength) of a published group as close to TSP's athletes
// as could be found. Groups with no published data are scored as baselines (compared with the athlete's own retests).
const ELITE = "Published · elite academy (ref.)" as const;
const SPRINT10_YOUTH: Band[] = [
  // Elite academy soccer, 0.5 m start, dual-beam gates (Mendez-Villanueva 2011): U14 1.93 ± 0.11, U16 1.80 ± 0.06, U18 1.73 ± 0.06 s.
  { sex: "male", ageMin: 12, ageMax: 14, lo: 1.82, hi: 2.04, source: ELITE, group: "boys 12–14" },
  { sex: "male", ageMin: 15, ageMax: 16, lo: 1.74, hi: 1.86, source: ELITE, group: "boys 15–16" },
  { sex: "male", ageMin: 17, ageMax: 18, lo: 1.67, hi: 1.79, source: ELITE, group: "boys 17–18" },
  // Academy soccer girls U16, 0.5 m start (Emmonds 2018): 1.96 ± 0.14 s.
  { sex: "female", ageMin: 14, ageMax: 17, lo: 1.82, hi: 2.10, source: ELITE, group: "girls 14–17" },
];
const FLY20_YOUTH: Band[] = [
  // Elite academy soccer, 20–40 m split of a 40 m sprint (Mendez-Villanueva 2011): U14 2.85 ± 0.23, U16 2.53 ± 0.11, U18 2.34 ± 0.08 s.
  { sex: "male", ageMin: 12, ageMax: 14, lo: 2.62, hi: 3.08, source: ELITE, group: "boys 12–14" },
  { sex: "male", ageMin: 15, ageMax: 16, lo: 2.42, hi: 2.64, source: ELITE, group: "boys 15–16" },
  { sex: "male", ageMin: 17, ageMax: 18, lo: 2.26, hi: 2.42, source: ELITE, group: "boys 17–18" },
];
// Hamstring 90:90 on force plates: range of study means, adult soccer (Fahey 2026): men 3.3–4.7, women 2.9–3.4 N/kg.
const HAM_BANDS: Band[] = [
  { sex: "male", ageMin: 16, lo: 3.3, hi: 4.7, source: "Published · soccer", group: "men 16+" },
  { sex: "female", ageMin: 16, lo: 2.9, hi: 3.4, source: "Published · soccer", group: "women 16+" },
];
// Seated knee-bent calf strength: 700 athletes 1.63 ± 0.33 ×BW (Green 2026), pro rugby 1.86 (Lee 2023). Card suggests 1.6–2.0 ×BW.
const SOL_FIELD: Band[] = [{ ageMin: 16, lo: 1.6, hi: 2.0, source: "Practitioner · field sports", group: "athletes 16+" }];
// IMTP: post-PHV boys and men ≈3.5–3.8 ×BW (Badby 2025); academy netball girls weaker-half to stronger-half mean 26.5–34.9 N/kg gross (Thomas 2017).
const IMTP_REL_GIRLS: Band = { sex: "female", ageMin: 15, lo: 2.7, hi: 3.55, source: "Published · netball", group: "girls and women 15+" };

export const SPORTS: SportDef[] = [
  {
    squad: ["growth", "movement_screen", "landing", "cmj", "slcmj", "dj", "imtp", "hamstring", "soleus", "sprint"],
    slug: "sprinting",
    name: "Sprinting",
    intro: "Sprinting is decided by how much force an athlete can put into the ground in very short contacts, and how evenly.",
    tests: [
      { id: "growth", why: "Juniors only: growing faster than 7.2 cm a year roughly doubles growth-related injury, so training load is adjusted." },
      { id: "movement_screen", why: "Hip and ankle range for clean sprint mechanics." },
      { id: "landing", why: "Every stride is a single-leg landing at several times body weight." },
      { id: "cmj", why: "Explosive power and the weekly readiness check." },
      { id: "slcmj", why: "Left–right power differences that show up in the stride." },
      { id: "dj", why: "Reactive strength, closely tied to top-speed running." },
      { id: "imtp", why: "Maximal strength underpins acceleration." },
      { id: "hamstring", why: "Hamstring strains are the most common sprint injury." },
      { id: "soleus", why: "The calf carries the biggest load at top speed." },
      { id: "grip", why: "A quick marker of overall strength." },
      { id: "sprint", why: "Acceleration over 10, 20 and 30 m." },
      { id: "fly", why: "Maximum velocity." },
      { id: "sprint60", why: "Holding speed to the line." },
    ],
    benchmarks: {
      grip_norm: GRIP_NORM,
      // Senior men only: no published junior or female sprinter norms (research/tests/cmj.md, dj.md).
      cmj_jh: { label: "CMJ jump height", unit: "cm", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 35, hi: 50, source: "Provisional", group: "men 18+" }] },
      cmj_rsi: { label: "CMJ RSI-modified", unit: "", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 0.45, hi: 0.7, source: "Provisional", group: "men 18+" }] },
      cmj_wkg: { label: "CMJ peak power", unit: "W/kg", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 50, hi: 65, source: "Provisional", group: "men 18+" }] },
      dj_rsi: { label: "Drop jump RSI", unit: "", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 1.8, hi: 2.5, source: "Provisional", group: "men 18+" }] },
      imtp_rel: { label: "Mid-thigh pull, relative", unit: "×BW", better: "higher", source: "Provisional", bands: [
        { sex: "male", ageMin: 16, lo: 3.2, hi: 4.0, source: "Provisional", group: "boys and men 16+" }, IMTP_REL_GIRLS] },
      sol_L: { label: "Soleus push, left", unit: "×BW", better: "higher", source: "Practitioner · field sports", bands: SOL_FIELD },
      sol_R: { label: "Soleus push, right", unit: "×BW", better: "higher", source: "Practitioner · field sports", bands: SOL_FIELD },
      ham_L: { label: "Hamstring 90:90, left", unit: "N/kg", better: "higher", source: "Published · soccer", bands: HAM_BANDS },
      ham_R: { label: "Hamstring 90:90, right", unit: "N/kg", better: "higher", source: "Published · soccer", bands: HAM_BANDS },
      sprint_10: { label: "10 m sprint", unit: "s", better: "lower", source: "Provisional", bands: [
        ...SPRINT10_YOUTH, { sex: "male", ageMin: 19, lo: 1.67, hi: 1.79, source: ELITE, group: "men 19+ (U18 academy ref.)" }] },
      fly_20: { label: "Flying 20 m", unit: "s", better: "lower", source: "Provisional", bands: [
        ...FLY20_YOUTH, { sex: "male", ageMin: 19, lo: 1.9, hi: 2.15, source: "Provisional", group: "men 19+" }] },
    },
  },
  {
    squad: ["growth", "movement_screen", "sl_balance", "cmj", "slcmj", "hops", "imtp", "soleus", "speed_reserve"],
    slug: "middle-distance",
    name: "Middle Distance Running",
    intro: "Middle-distance running rewards a stiff, springy lower leg and a strong calf that can take thousands of single-leg landings.",
    tests: [
      { id: "growth", why: "Juniors only: growing faster than 7.2 cm a year roughly doubles growth-related injury, so training load is adjusted." },
      { id: "movement_screen", why: "Running posture, hip and ankle control." },
      { id: "sl_balance", why: "Ankle and hip control on each leg." },
      { id: "cmj", why: "Overall power and the go-to fatigue check in heavy blocks." },
      { id: "slcmj", why: "Left–right balance; every stride is single-leg." },
      { id: "dj", why: "Reactive strength, linked to running economy." },
      { id: "hops", why: "Ankle stiffness over repeated contacts, like running." },
      { id: "imtp", why: "A strength base for finishing speed and hills." },
      { id: "soleus", why: "The calf takes the biggest load in distance running." },
      { id: "grip", why: "A simple marker of overall strength." },
      { id: "speed_reserve", why: "Top speed relative to race pace." },
    ],
    benchmarks: {
      grip_norm: GRIP_NORM,
      // Adult men only; RSImod 0.30–0.45 ≈ 10th–60th centile of male college athletes (Sole 2018), women 0.20–0.43 (10th–90th).
      cmj_jh: { label: "CMJ jump height", unit: "cm", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 25, hi: 35, source: "Provisional", group: "men 18+" }] },
      cmj_rsi: { label: "CMJ RSI-modified", unit: "", better: "higher", source: "Published · athletes", bands: [
        { sex: "male", ageMin: 18, lo: 0.3, hi: 0.45, source: "Published · athletes", group: "men 18+" },
        { sex: "female", ageMin: 18, lo: 0.2, hi: 0.33, source: "Published · athletes", group: "women 18+" }] },
      cmj_wkg: { label: "CMJ peak power", unit: "W/kg", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 40, hi: 55, source: "Provisional", group: "men 18+" }] },
      // The old "Published · runners" label could not be traced; adult male runners scored 1.8–2.1 from 20 cm (Jaen-Carrillo 2021).
      dj_rsi: { label: "Drop jump RSI", unit: "", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 1.1, hi: 1.4, source: "Provisional", group: "men 18+" }] },
      imtp_rel: { label: "Mid-thigh pull, relative", unit: "×BW", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 3.0, hi: 3.8, source: "Provisional", group: "men 18+" }] },
      // No peer-reviewed runner norm found (research/tests/soleus.md): practitioner range, 16+.
      sol_L: { label: "Soleus push, left", unit: "×BW", better: "higher", source: "Provisional", bands: [{ ageMin: 16, lo: 1.6, hi: 2.2, source: "Provisional", group: "runners 16+" }] },
      sol_R: { label: "Soleus push, right", unit: "×BW", better: "higher", source: "Provisional", bands: [{ ageMin: 16, lo: 1.6, hi: 2.2, source: "Provisional", group: "runners 16+" }] },
    },
  },
  {
    squad: ["growth", "movement_screen", "landing", "cmj", "slcmj", "imtp", "hamstring", "soleus", "sprint"],
    slug: "afl",
    name: "AFL",
    intro: "Aussie rules asks for power in contests, repeat sprints and change of direction, with hamstrings that can stand up to it.",
    tests: [
      { id: "growth", why: "Juniors only: growing faster than 7.2 cm a year roughly doubles growth-related injury, so training load is adjusted." },
      { id: "movement_screen", why: "Squat, lunge and hinge patterns that carry heavy training loads." },
      { id: "landing", why: "Marking contests end in single-leg landings." },
      { id: "cmj", why: "Power for contests, and the 48-hour post-game recovery check." },
      { id: "slcmj", why: "Kicking, cutting and landing are single-leg actions." },
      { id: "imtp", why: "Strength for tackling, contests and acceleration." },
      { id: "hamstring", why: "Hamstring strains are the most common injury in the game." },
      { id: "soleus", why: "Calf capacity for acceleration and repeat sprints." },
      { id: "knee_ext", why: "Quad strength for kicking and landing; key after knee injury." },
      { id: "grip", why: "Tackling and marking strength." },
      { id: "sprint", why: "Acceleration over the first 5–20 m." },
      { id: "cod", why: "Turning speed off each foot." },
      { id: "rsa", why: "Repeat-effort ability in a game." },
    ],
    benchmarks: {
      grip_norm: GRIP_NORM,
      // Sub-elite Australian football, mean ± 1 SD (Edwards 2025): men 36.0 ± 5.2 cm, RSImod 0.52 ± 0.11; women 25.9 ± 4.2 cm, 0.39 ± 0.09.
      // No force-plate norms for junior footballers: under 18s are baselines.
      cmj_jh: { label: "CMJ jump height", unit: "cm", better: "higher", source: "Published · Aussie rules", bands: [
        { sex: "male", ageMin: 18, lo: 31, hi: 41, source: "Published · Aussie rules", group: "men 18+" },
        { sex: "female", ageMin: 18, lo: 21.7, hi: 30.1, source: "Published · Aussie rules", group: "women 18+" }] },
      cmj_rsi: { label: "CMJ RSI-modified", unit: "", better: "higher", source: "Published · Aussie rules", bands: [
        { sex: "male", ageMin: 18, lo: 0.41, hi: 0.63, source: "Published · Aussie rules", group: "men 18+" },
        { sex: "female", ageMin: 18, lo: 0.3, hi: 0.48, source: "Published · Aussie rules", group: "women 18+" }] },
      cmj_wkg: { label: "CMJ peak power", unit: "W/kg", better: "higher", source: "Provisional", bands: [{ sex: "male", ageMin: 18, lo: 50, hi: 65, source: "Provisional", group: "men 18+" }] },
      // Elite AFL men's mean ± SD (Southey 2026): a senior professional reference, so adult men only.
      imtp_net: { label: "Mid-thigh pull, relative net", unit: "N/kg", better: "higher", source: "Published · AFL (elite ref.)", bands: [{ sex: "male", ageMin: 18, lo: 24.6, hi: 32.8, source: "Published · AFL (elite ref.)", group: "men 18+" }] },
      ham_L: { label: "Hamstring 90:90, left", unit: "N/kg", better: "higher", source: "Published · soccer", bands: HAM_BANDS },
      ham_R: { label: "Hamstring 90:90, right", unit: "N/kg", better: "higher", source: "Published · soccer", bands: HAM_BANDS },
      sol_L: { label: "Soleus push, left", unit: "×BW", better: "higher", source: "Practitioner · field sports", bands: SOL_FIELD },
      sol_R: { label: "Soleus push, right", unit: "×BW", better: "higher", source: "Practitioner · field sports", bands: SOL_FIELD },
      sprint_10: { label: "10 m sprint", unit: "s", better: "lower", source: "Published · elite academy (ref.)", bands: SPRINT10_YOUTH },
    },
  },
  {
    squad: ["movement_screen", "cmj", "slcmj", "imtp", "iso_squat", "split_squat", "cmj_fatigue"],
    slug: "hyrox",
    name: "Hyrox",
    intro: "Hyrox is eight 1 km runs, each followed by a station: SkiErg, sled push, sled pull, burpee broad jumps, row, farmers carry, sandbag lunges and wall balls. It rewards leg strength and power that hold up under fatigue.",
    tests: [
      { id: "movement_screen", why: "Lunge and wall-ball form is what breaks down when tired: squat, lunge, hinge and single-leg control." },
      { id: "cmj", why: "Leg power, and the fresh 'before' value for the fatigue test." },
      { id: "slcmj", why: "Left–right power for 100 m of lunges and 8 km of running." },
      { id: "imtp", why: "Whole-body strength: the sled push and pull are strength tests in disguise." },
      { id: "iso_squat", why: "Leg drive for the sled push and wall balls, and how evenly the legs share it." },
      { id: "split_squat", why: "Single-leg strength in the lunge position, each side." },
      { id: "hamstring", why: "Hamstring strength for running and the sled pull." },
      { id: "soleus", why: "Calf capacity for 8 km of running between stations." },
      { id: "vbt", why: "Estimated max without a max lift; precise to track over a training block." },
      { id: "grip", why: "Grip is a common limiter in the farmers carry and sled pull." },
      { id: "cmj_fatigue", why: "Hyrox is won by the athlete whose legs fade least. Run this last." },
      { id: "run_1km", why: "Running baseline at race-segment distance (separate visit or track)." },
    ],
    // No Hyrox benchmarks yet: results are reported as baselines and compared with the athlete's own retests.
    benchmarks: {
      grip_norm: GRIP_NORM,
      cmj_jh: { label: "CMJ jump height", unit: "cm", better: "higher", source: "Baseline" },
      cmj_wkg: { label: "CMJ peak power", unit: "W/kg", better: "higher", source: "Baseline" },
      imtp_rel: { label: "Mid-thigh pull, relative", unit: "×BW", better: "higher", source: "Baseline" },
      isq_rel: { label: "Isometric squat, relative", unit: "×BW", better: "higher", source: "Baseline" },
      ssq_L: { label: "Split squat, left (front leg)", unit: "×BW", better: "higher", source: "Baseline" },
      ssq_R: { label: "Split squat, right (front leg)", unit: "×BW", better: "higher", source: "Baseline" },
      ham_L: { label: "Hamstring 90:90, left", unit: "N/kg", better: "higher", source: "Baseline" },
      ham_R: { label: "Hamstring 90:90, right", unit: "N/kg", better: "higher", source: "Baseline" },
      sol_L: { label: "Soleus push, left", unit: "×BW", better: "higher", source: "Baseline" },
      sol_R: { label: "Soleus push, right", unit: "×BW", better: "higher", source: "Baseline" },
      vbt_rel: { label: "VBT estimated 1RM, relative", unit: "×BW", better: "higher", source: "Baseline" },
      grip_L: { label: "Grip, left", unit: "kg", better: "higher", source: "Baseline" },
      grip_R: { label: "Grip, right", unit: "kg", better: "higher", source: "Baseline" },
      cmjf_drop: { label: "Jump height drop under fatigue", unit: "%", better: "lower", source: "Baseline" },
      run_1km: { label: "1 km run", unit: "s", better: "lower", source: "Baseline" },
    },
  },
];

// Asymmetry metrics use the same bands in every sport (research/FINDINGS.md §3): under 15% on benchmark, 15–20% monitor,
// 20% or more address. A 10–15% difference counts as "monitor" only when the same side was also 10%+ lower at the last test.
// Healthy juniors average about 11% single-leg CMJ asymmetry and the weaker side often swaps between sessions.
export const ASYM_OK = 15;
export const ASYM_ADDRESS = 20;
export const ASYM_REPEAT = 10;
/** Too noisy to score (CMJ landing asymmetry CV 21.5%): reported as a number only. */
export const ASYM_UNSCORED = new Set(["cmj_asym_land"]);
export const ASYM_METRICS: Record<string, string> = {
  cmj_asym_push: "CMJ push-off asymmetry",
  cmj_asym_land: "CMJ landing asymmetry",
  slcmj_asym: "Single-leg CMJ asymmetry",
  sol_asym: "Soleus asymmetry",
  ham_asym: "Hamstring asymmetry",
  knee_asym: "Knee extension asymmetry",
  grip_asym: "Grip asymmetry",
  isq_asym: "Isometric squat asymmetry",
  ssq_asym: "Split squat asymmetry",
  cod_asym: "505 asymmetry",
};
/**
 * Per-test asymmetry cut-offs (owner approved Dec 2026, research cards; practice-level), used instead of the shared
 * 15/20 band where a test's own evidence differs. ok = under this; addressAt = at or above this.
 */
export const ASYM_BANDS: Record<string, { ok: number; addressAt: number; why: string }> = {
  ham_asym: { ok: 5, addressAt: 15, why: "Hamstring 90:90: under about 5% is normal (hamstring card, Sundh 2026)" },
  knee_asym: { ok: 14, addressAt: 20, why: "Knee extension: a gap under 14 points on one test is within test noise (knee card, Zöger 2025)" },
  cod_asym: { ok: 5, addressAt: 10, why: "505: about twice the test's noise; retest before acting (505 card)" },
};
export function asymBenchmark(id: string): Benchmark {
  const t = ASYM_BANDS[id];
  return t ? { ...ASYM, label: ASYM_METRICS[id] ?? id, hi: t.ok, addressAt: t.addressAt, source: "Provisional" } : { ...ASYM, label: ASYM_METRICS[id] ?? id };
}

export function getSport(slug: string) {
  return SPORTS.find((s) => s.slug === slug);
}

// ---------------------------------------------------------------- asymmetry by sport (research/drafts/asymmetry-by-sport.md)

/**
 * Practice-level research rules (research/APPLIED.md items 1–2), approved by the owner on 22 Dec 2026, so ON.
 * Set the second argument to false to switch one off again (env RESEARCH_RULES=kicking,grip still forces them on).
 */
const ruleOn = (name: string, approved: boolean) => approved || (process.env.RESEARCH_RULES ?? "").split(",").map((x) => x.trim()).includes(name);
export const RESEARCH_RULES = {
  /** AFL: hamstrings usually stronger on the kicking leg, knee extensors on the support leg (soccer data, ~7–10%). */
  get kickingLegAsym() { return ruleOn("kicking", true); },
  /** Grip: the preferred hand is usually up to ~10–15% stronger in right-handers; a third of left-handers are stronger on the other hand. */
  get gripHandedness() { return ruleOn("grip", true); },
};
const KICKING_SPORTS = new Set(["afl"]);
export const ASYM_SPORT_GAP = 10;

/** Sport context for one asymmetry result: a note, and "monitor" when the usually-stronger side is clearly weaker. */
/** `expected`: the gap is the usual sporting pattern (kicking leg up to ASYM_SPORT_GAP stronger on the hamstring test), so the
 *  report keeps it "ok" even though it is over the hamstring's own 5% cut-off. Otherwise a rule never lowers a status. */
export function sportAsym(id: string, v: number, sport: string, p: Profile | null | undefined): { monitor: boolean; note: string; expected?: boolean } | null {
  if (!v) return null;
  const weaker = v > 0 ? "right" : "left";
  const stronger = weaker === "left" ? "right" : "left";
  const gap = Math.abs(v);
  const kick = p?.kickingLeg;
  if (RESEARCH_RULES.kickingLegAsym && KICKING_SPORTS.has(sport) && (kick === "left" || kick === "right")) {
    const support = kick === "left" ? "right" : "left";
    if (id === "ham_asym") {
      if (weaker === kick && gap >= ASYM_SPORT_GAP) return { monitor: true, note: `Kicking leg ${gap.toFixed(0)}% weaker: in kicking sports it is usually the stronger hamstring` };
      if (stronger === kick) return { monitor: false, note: "Kicking leg stronger: usual in kicking sports", expected: gap < ASYM_SPORT_GAP };
    }
    if (id === "knee_asym") {
      if (weaker === support && gap >= ASYM_SPORT_GAP) return { monitor: true, note: `Support leg ${gap.toFixed(0)}% weaker: in kicking sports it is usually the stronger quad` };
      if (stronger === support) return { monitor: false, note: "Support leg stronger: usual in kicking sports" };
    }
  }
  const arm = p?.dominantArm;
  if (RESEARCH_RULES.gripHandedness && id === "grip_asym" && (arm === "left" || arm === "right")) {
    if (stronger === arm) return { monitor: false, note: `Preferred (${arm}) hand stronger: usual` };
    if (arm === "right" && gap > ASYM_SPORT_GAP) return { monitor: true, note: `Non-preferred hand ${gap.toFixed(0)}% stronger: unusual in right-handers, re-test` };
    if (arm === "left") return { monitor: false, note: "Right hand stronger in a left-hander: common (about a third)" };
  }
  return null;
}
