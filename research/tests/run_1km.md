# 1 km run time trial (RUN1K)

> Library: tests · id `run_1km` · researched 2026-12-19 · 7 sources · staff review: pending

## Summary
A flat-out 1 km run, timed by stopwatch. It is the running baseline for Hyrox athletes, whose race is eight 1 km runs between stations. Running is about half of Hyrox race time, and running ranks match overall ranks closely ([Rappelt 2026](/philosophy/sources#rappelt2026-hyrox-performance-trends), [Brandt 2025](/philosophy/sources#brandt2025-hyrox-determinants)). Short running time trials repeat to within about 2–3% in trained runners (1500 m: CV 3.3%) ([Laursen 2007](/philosophy/sources#laursen2007-time-trial-reliability)); expect more noise in recreational athletes and on the first attempt ([Hopkins 2001](/philosophy/sources#hopkins2001-reliability-performance-tests)). **A change of about 6–7% (about 15–20 s on a 4–5 min km) counts as real** *(practice, from 2 × CV)*. A 1 km trial is too short to estimate maximal aerobic speed (MAS): 1200–1400 m trials already run faster than MAS; 2000 m matches it best ([Bellenger 2015](/philosophy/sources#bellenger2015-mas-time-trial)). No published norms exist for a stand-alone 1 km time trial in Hyrox athletes, so TSP reports it as a baseline.

## 1. What it measures and why TSP uses it
- **What:** the athlete's best sustained running speed for about 3–5 minutes. This draws on VO2max, anaerobic capacity, running economy and pacing. *(practice)*
- **Why for Hyrox:** running makes up about 50% of race time; Top-100 gains over seven seasons came mostly from faster running ([Rappelt 2026](/philosophy/sources#rappelt2026-hyrox-performance-trends)). In a simulated race, faster finishers had higher VO2max and more endurance training ([Brandt 2025](/philosophy/sources#brandt2025-hyrox-determinants)).
- **What it is not:** race pace. PRO men ran their first race km at 16.1 km/h and their eighth at 13.6 km/h, on average 76% of their vVO2max ([Gutierrez-Hellin 2027](/philosophy/sources#gutierrezhellin2027-hyrox-run-pacing)). A fresh 1 km will be faster than any race split.
- **Where it fits:** sports.ts lists it for Hyrox only ("Running baseline at race-segment distance, separate visit or track").

## 2. TSP protocol
*(practice throughout; no published 1 km protocol was found)*
- **Venue:** a 400 m athletics track (start 200 m back from the finish line = 2.5 laps) or a flat, measured, sealed path. Same venue each retest. A treadmill is a different test; do not compare across them.
- **Warm-up:** 10 min easy running, drills, 3 × 80 m strides building to race pace, 3 min rest.
- **Familiarisation:** first-ever test counts as practice where time allows. Performance improved 1.2% from the first to the second trial in pooled studies, and noise was 1.3× higher between the first two trials ([Hopkins 2001](/philosophy/sources#hopkins2001-reliability-performance-tests)).
- **Trials:** one maximal trial. Even pacing cue: "run the first lap at a pace you can hold".
- **Timing:** stopwatch, start on the first movement, stop when the torso crosses the line. Same timer each time. Hand timing adds error; GPS watches are not accurate enough over 1 km.
- **Record:** time (s), venue, surface, temperature, wind, footwear, time of day, last hard session, and lap splits if possible.
- **Separate from strength testing:** a separate visit, or before any fatiguing test. Never after the jump-fatigue test (cmj_fatigue).

## 3. Keeping it the same every time
| What moves the result | Rule TSP uses |
|---|---|
| Learning and pacing | Count the first test as familiarisation where possible ([Hopkins 2001](/philosophy/sources#hopkins2001-reliability-performance-tests)). Give the same pacing cue each time. *(practice)* |
| Wind, heat, rain | Record conditions. Re-book if wind is strong or it is hot. *(practice)* |
| Surface and venue | Same track or path. Treadmill results are not comparable. *(practice)* |
| Footwear | Same shoe type each time; note "super shoes". *(practice)* |
| Prior training | 48 h without hard running or heavy legs before the test. *(practice)* |
| Time of day | Within 2 hours of the original test time. *(practice)* |
| Timing method | Same person, same stopwatch. *(practice)* |
| Body mass changes | Record mass; a large change affects running time. *(practice)* |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| 1500 m time trial (treadmill) | 8 trained male distance runners | – | 3.3 | – | – | [Laursen 2007](/philosophy/sources#laursen2007-time-trial-reliability) |
| 5 km time trial (treadmill) | Same runners | – | 2.0 | – | – | [Laursen 2007](/philosophy/sources#laursen2007-time-trial-reliability) |
| Time-to-exhaustion at 1500 m pace | Same runners | – | 13.2 | – | – | [Laursen 2007](/philosophy/sources#laursen2007-time-trial-reliability) |
| Constant-power tests of 1 min to 3 h | Adult athletes, pooled | – | 0.9–2.0 | – | – | [Hopkins 2001](/philosophy/sources#hopkins2001-reliability-performance-tests) |
| Same, non-athletes | Pooled | – | about 1.3 × athletes | – | – | [Hopkins 2001](/philosophy/sources#hopkins2001-reliability-performance-tests) |

- No reliability study of an outdoor 1 km run was found.
- The smallest worthwhile change for an individual-sport performance is about 0.3 × the athlete's race-to-race variation ([Hopkins 2004](/philosophy/sources#hopkins2004-interpret-changes)). Hyrox race-to-race variation for an individual has not been published.
- **TSP rule:** a change bigger than **6.5%** in 1 km time counts as real (about 2 × the 3.3% CV of a 1500 m trial). That is about 16 s on a 4:00 km and about 20 s on a 5:00 km. Changes of 3–6% are "probably real" if conditions were matched and the athlete was familiar with the test. *(practice)*

## 5. Norms
- **No published norm for a stand-alone 1 km time trial** in Hyrox athletes, recreational adults or juniors was found. The `run_1km` benchmark in `lib/sports.ts` is "Baseline" with no bands, which is correct.
- **Race reference points (not time-trial norms):**

| Group | Running reference | Source |
|---|---|---|
| Hyrox PRO men (race 69:58) | Run 1: 16.1 km/h (about 3:44 per km); run 8: 13.6 km/h (about 4:25 per km); vVO2max 18.1 km/h; VO2max 51.6 mL/kg/min | [Gutierrez-Hellin 2027](/philosophy/sources#gutierrezhellin2027-hyrox-run-pacing) |
| Recreational Hyrox (simulated Open race, median 86.5 min) | All eight runs took 51.2 min in total | [Brandt 2025](/philosophy/sources#brandt2025-hyrox-determinants) |
| Hyrox PRO and ELITE, 2018–2025 results | Running about 50% of race time | [Rappelt 2026](/philosophy/sources#rappelt2026-hyrox-performance-trends) |

- A fresh 1 km time trial should be clearly faster than the athlete's race km pace. *(practice)*

## 6. Juniors and growth
- The 1 km run is not in any junior battery in `lib/sports.ts`. No junior norms or reliability data for a 1 km time trial were found.
- If a junior does it, interpret it only against their own previous result, and read it next to their growth check: maturation changes body size and fitness together ([development](/philosophy/development)). *(practice)*
- For junior team-sport athletes, a 2 km time trial is the better field test if an aerobic number is wanted, because it estimates MAS ([Bellenger 2015](/philosophy/sources#bellenger2015-mas-time-trial); see also [aussie-rules](/philosophy/aussie-rules)).

## 7. Interpreting the result
- **Slow 1 km and slow race runs:** aerobic and running fitness is the limiter. This is the biggest single factor in Hyrox ([Rappelt 2026](/philosophy/sources#rappelt2026-hyrox-performance-trends)).
- **Fast 1 km but race runs fade a lot:** the limit is holding speed after stations. Compare with the jump-fatigue test (cmj_fatigue) and leg strength (IMTP, isometric squat, split squat). *(practice)*
- **Do not convert 1 km pace to MAS.** Trials of 1200–1400 m already overestimate MAS, and a 1 km is shorter still ([Bellenger 2015](/philosophy/sources#bellenger2015-mas-time-trial)). To prescribe interval speeds from MAS, run a 2 km trial instead (average speed over 2000 m agreed best with MAS).
- **Pacing:** if splits are available, a first lap much faster than the rest means the test underestimates the athlete; coach pacing and retest. *(practice)*

## 8. What to train when it is low
- More running volume and some running above race pace; endurance training volume went with faster Hyrox times ([Brandt 2025](/philosophy/sources#brandt2025-hyrox-determinants)). See [middle-distance](/philosophy/middle-distance) and [load](/philosophy/load) for aerobic and load principles.
- Heavy strength work improves running economy in runners ([middle-distance](/philosophy/middle-distance)).
- Practise compromised running (a run straight after a station). *(practice)*
- No exercise cards exist yet in `research/exercises/`.

## 9. Gaps and open questions
- No reliability study of an outdoor 1 km run; the 3.3% figure is from a treadmill 1500 m in trained men.
- No norms for a fresh 1 km in Hyrox or recreational adults; no data linking 1 km time to Hyrox finish time.
- **Action:** retest 10 TSP Hyrox athletes 3–7 days apart to get TSP's own typical error *(practice)*.
- Consider adding a 2 km time trial (gives MAS for interval prescription) as an option for team-sport athletes.

## Numbers for the report
```json
{
  "run_1km": {"cv_pct": 3.3, "swc_pct": null, "real_change_pct": 6.5, "source": "laursen2007-time-trial-reliability"}
}
```

## Sources
- laursen2007-time-trial-reliability
- hopkins2001-reliability-performance-tests
- hopkins2004-interpret-changes
- bellenger2015-mas-time-trial
- brandt2025-hyrox-determinants
- rappelt2026-hyrox-performance-trends
- gutierrezhellin2027-hyrox-run-pacing
