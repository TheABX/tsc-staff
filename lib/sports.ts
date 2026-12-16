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
    measures: "A quick marker of overall strength and recovery, each hand.",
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
export interface Benchmark {
  label: string; // metric label shown in reports
  unit: string;
  better: Better;
  /** No lo or hi: no benchmark yet. The result is reported as a baseline, not scored. */
  lo?: number; // minimum on-benchmark value (higher) or fastest "strength" time (lower)
  hi?: number; // strength threshold (higher) or slowest on-benchmark time (lower)
  source: "Published · runners" | "Published · athletes" | "Published · Aussie rules" | "Published · AFL (elite ref.)" | "Published · soccer" | "Practitioner · field sports" | "Common practice" | "Provisional" | "Baseline";
}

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

const ASYM: Benchmark = { label: "", unit: "%", better: "asym", hi: 10, source: "Common practice" };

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
      { id: "grip", why: "A quick marker of overall strength and recovery." },
      { id: "sprint", why: "Acceleration over 10, 20 and 30 m." },
      { id: "fly", why: "Maximum velocity." },
      { id: "sprint60", why: "Holding speed to the line." },
    ],
    benchmarks: {
      cmj_jh: { label: "CMJ jump height", unit: "cm", better: "higher", lo: 35, hi: 50, source: "Provisional" },
      cmj_rsi: { label: "CMJ RSI-modified", unit: "", better: "higher", lo: 0.45, hi: 0.7, source: "Provisional" },
      cmj_wkg: { label: "CMJ peak power", unit: "W/kg", better: "higher", lo: 50, hi: 65, source: "Provisional" },
      dj_rsi: { label: "Drop jump RSI", unit: "", better: "higher", lo: 1.8, hi: 2.5, source: "Provisional" },
      imtp_rel: { label: "Mid-thigh pull, relative", unit: "×BW", better: "higher", lo: 3.2, hi: 4.0, source: "Provisional" },
      sol_L: { label: "Soleus push, left", unit: "×BW", better: "higher", lo: 2.0, hi: 2.6, source: "Practitioner · field sports" },
      sol_R: { label: "Soleus push, right", unit: "×BW", better: "higher", lo: 2.0, hi: 2.6, source: "Practitioner · field sports" },
      ham_L: { label: "Hamstring 90:90, left", unit: "N/kg", better: "higher", lo: 3.3, hi: 4.7, source: "Published · soccer" },
      ham_R: { label: "Hamstring 90:90, right", unit: "N/kg", better: "higher", lo: 3.3, hi: 4.7, source: "Published · soccer" },
      sprint_10: { label: "10 m sprint", unit: "s", better: "lower", lo: 1.75, hi: 1.95, source: "Provisional" },
      fly_20: { label: "Flying 20 m", unit: "s", better: "lower", lo: 1.9, hi: 2.15, source: "Provisional" },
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
      { id: "grip", why: "A simple marker of overall strength and recovery." },
      { id: "speed_reserve", why: "Top speed relative to race pace." },
    ],
    benchmarks: {
      cmj_jh: { label: "CMJ jump height", unit: "cm", better: "higher", lo: 25, hi: 35, source: "Provisional" },
      cmj_rsi: { label: "CMJ RSI-modified", unit: "", better: "higher", lo: 0.3, hi: 0.45, source: "Published · athletes" },
      cmj_wkg: { label: "CMJ peak power", unit: "W/kg", better: "higher", lo: 40, hi: 55, source: "Provisional" },
      dj_rsi: { label: "Drop jump RSI", unit: "", better: "higher", lo: 1.1, hi: 1.4, source: "Published · runners" },
      imtp_rel: { label: "Mid-thigh pull, relative", unit: "×BW", better: "higher", lo: 3.0, hi: 3.8, source: "Provisional" },
      sol_L: { label: "Soleus push, left", unit: "×BW", better: "higher", lo: 1.6, hi: 2.2, source: "Published · runners" },
      sol_R: { label: "Soleus push, right", unit: "×BW", better: "higher", lo: 1.6, hi: 2.2, source: "Published · runners" },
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
      cmj_jh: { label: "CMJ jump height", unit: "cm", better: "higher", lo: 31, hi: 41, source: "Published · Aussie rules" },
      cmj_rsi: { label: "CMJ RSI-modified", unit: "", better: "higher", lo: 0.41, hi: 0.63, source: "Published · Aussie rules" },
      cmj_wkg: { label: "CMJ peak power", unit: "W/kg", better: "higher", lo: 50, hi: 65, source: "Provisional" },
      imtp_net: { label: "Mid-thigh pull, relative net", unit: "N/kg", better: "higher", lo: 24.6, hi: 32.8, source: "Published · AFL (elite ref.)" },
      ham_L: { label: "Hamstring 90:90, left", unit: "N/kg", better: "higher", lo: 3.3, hi: 4.7, source: "Published · soccer" },
      ham_R: { label: "Hamstring 90:90, right", unit: "N/kg", better: "higher", lo: 3.3, hi: 4.7, source: "Published · soccer" },
      sol_L: { label: "Soleus push, left", unit: "×BW", better: "higher", lo: 2.0, hi: 2.6, source: "Practitioner · field sports" },
      sol_R: { label: "Soleus push, right", unit: "×BW", better: "higher", lo: 2.0, hi: 2.6, source: "Practitioner · field sports" },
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

// Asymmetry metrics use the same bands in every sport.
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
};
export function asymBenchmark(id: string): Benchmark {
  return { ...ASYM, label: ASYM_METRICS[id] ?? id };
}

export function getSport(slug: string) {
  return SPORTS.find((s) => s.slug === slug);
}
