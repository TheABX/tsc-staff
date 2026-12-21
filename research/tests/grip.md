# Grip strength (GRIP)

> Library: tests · id `grip` · researched 2026-12-19 · 8 sources · staff review: pending

## Summary
Grip dynamometry is the best-normed strength test TSP runs: there are population centiles for every age from 6 to 100 ([Ortega 2023](/philosophy/sources#ortega2023-fitback-youth-norms), [Tomkinson 2025](/philosophy/sources#tomkinson2025-adult-grip-norms)). It is very reliable (ICC 0.95–0.98; typical error about 2.6 kg or 5% in Australian footballers, under 1 kg in children) ([Mathews 2026](/philosophy/sources#mathews2026-grip-reliability-afl), [Gąsior 2020](/philosophy/sources#gasior2020-grip-reliability-children)). A change of more than about 10% in one hand is real. In juniors, grip mostly tracks growth and maturity (boys roughly double from 12 to 17), so always read it as an age-and-sex centile. Low grip calls for general strength work first, then grip-specific loading.

## 1. What it measures and why TSP uses it
- Maximal isometric force of the finger and wrist flexors, each hand, in kg.
- Why TSP uses it:
  - A quick, cheap marker of overall muscular strength, used as the upper-body strength test in European youth fitness surveillance ([Ortega 2023](/philosophy/sources#ortega2023-fitback-youth-norms)).
  - Directly relevant to tackling and marking in Australian football (`lib/sports.ts` AFL list), and a limiter in Hyrox farmers carry and sled pull *(practice)*.
  - It lets TSP place any athlete on a population centile by age and sex, which no other TSP test can do as well.
- "Marker of recovery" (in `lib/sports.ts`) is *(practice)*: no source read for this card tested grip as a fatigue monitor.

## 2. TSP protocol
*(practice, built on the sources below)*
- **Equipment:** grip dynamometer, zeroed. Set the handle to hand size and **record the setting**; use it every retest.
- **Position:** standing, arm by the side, **elbow fully extended**, wrist neutral (the ALPHA/FitBack youth protocol). In adolescents the elbow-extended position gives the highest scores ([España-Romero 2010](/philosophy/sources#espanaromero2010-grip-elbow-adolescents)).
- **Trials:** 3 per hand, alternating hands, at least 30 s between efforts on the same hand, 3 s squeeze. Published reliability studies used 3 trials per hand, best value ([Gerodimos 2012](/philosophy/sources#gerodimos2012-grip-reliability-basketball), [Mathews 2026](/philosophy/sources#mathews2026-grip-reliability-afl)).
- **Record:** best of each hand as `grip_L` / `grip_R` (kg). For youth norms also compute the **mean of the two hands' best** (FitBack's reporting method) ([Ortega 2023](/philosophy/sources#ortega2023-fitback-youth-norms)). For adult norms use the **best of either hand** ([Tomkinson 2025](/philosophy/sources#tomkinson2025-adult-grip-norms)).
- **Differences from published protocols:**
  - FitBack youth norms: average of both hands' maxima, mostly elbow-extended field protocol ([Ortega 2023](/philosophy/sources#ortega2023-fitback-youth-norms)).
  - Adult international norms are adjusted to a *seated, elbow 90°*, hydraulic dynamometer, best-of-3-per-hand, maximum-of-either-hand protocol ([Tomkinson 2025](/philosophy/sources#tomkinson2025-adult-grip-norms)). TSP's standing, elbow-straight result may sit slightly higher than those norms ([España-Romero 2010](/philosophy/sources#espanaromero2010-grip-elbow-adolescents), adolescents).
  - Australian footballer data used a digital VALD DynaMo, seated, elbow 90° ([Mathews 2026](/philosophy/sources#mathews2026-grip-reliability-afl)).
  - Device matters: against known weights, Jamar read −1.9 kg, DynEx −1.4 kg and TKK +0.5 kg ([España-Romero 2010](/philosophy/sources#espanaromero2010-grip-elbow-adolescents)). Always use the same dynamometer.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Elbow position (extended > flexed in adolescents ([España-Romero 2010](/philosophy/sources#espanaromero2010-grip-elbow-adolescents))) | Elbow straight, arm by the side, every time. |
| Dynamometer brand / calibration (−1.9 to +0.5 kg bias ([España-Romero 2010](/philosophy/sources#espanaromero2010-grip-elbow-adolescents))) | One device; note its serial; check against a known weight yearly *(practice)*. |
| Handle setting | Record and reuse. Re-check in growing juniors every 3 months *(practice)*. |
| Learning effect | None found when adolescents repeated the test 2 weeks apart ([Ortega 2008](/philosophy/sources#ortega2008-helena-fitness-reliability)), so no extra familiarisation trial is needed. |
| Time of day, recent upper-body or carry session, chalk/sweat | Same time of day; no grip-heavy training that day; dry hands *(practice)*. |
| Growth | Report age-and-sex centile, not just kg. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| Max of both hands | 85 AFL/AFLW and state-league footballers, 18–36 y, VALD DynaMo, 7 days apart | 0.96 | 5.4 | 2.6 kg | Change thresholds 1.5–2.0 × TE ≈ 8–11% | [Mathews 2026](/philosophy/sources#mathews2026-grip-reliability-afl) |
| Dominant hand | 338 children 7–13 y, Jamar Plus+ | 0.95 (7–10 y) / 0.98 (preadolescent) | SEM 5.5% / 3.4% | SEM 0.74–0.78 kg | SDD 2.05–2.16 kg (15.5% / 9.6%) | [Gąsior 2020](/philosophy/sources#gasior2020-grip-reliability-children) |
| Each hand | Male basketball 9.8 / 14.4 / 26.1 y, Jamar | 0.94–0.98 | – | SEM 0.8–1.2 / 1.2 / 1.5–1.6 kg | – | [Gerodimos 2012](/philosophy/sources#gerodimos2012-grip-reliability-basketball) |
| Handgrip RFD | AFL athletes | very high ICC, moderate random error, small systematic increase | – | – | – | [Mathews 2026](/philosophy/sources#mathews2026-grip-reliability-afl) |

- **TSP rule:** a change in `grip_L` or `grip_R` bigger than **11%** (2 × TE of 5.4% ([Mathews 2026](/philosophy/sources#mathews2026-grip-reliability-afl))) counts as real; in children 7–10 y use **15%** ([Gąsior 2020](/philosophy/sources#gasior2020-grip-reliability-children)).
- `grip_asym`: no source tested the reliability of grip asymmetry. Because two noisy hands are compared, its noise is about √2 × the per-hand error, so a single-test asymmetry under about 15 points could be noise *(practice arithmetic)*.

## 5. Norms
**Youth (FitBack, Europe, 787,966 children; kg, mean of both hands' best; P20 / P50 / P80)** ([Ortega 2023](/philosophy/sources#ortega2023-fitback-youth-norms))
| Age | Girls P20 | Girls P50 | Girls P80 | Boys P20 | Boys P50 | Boys P80 |
|---|---|---|---|---|---|---|
| 9 | 11.3 | 14.1 | 17.3 | 12.4 | 15.4 | 18.8 |
| 10 | 13.0 | 16.3 | 20.0 | 13.9 | 17.4 | 21.3 |
| 11 | 15.3 | 19.1 | 23.2 | 15.9 | 20.0 | 24.4 |
| 12 | 17.8 | 21.9 | 26.4 | 18.5 | 23.3 | 28.5 |
| 13 | 20.0 | 24.5 | 29.2 | 22.2 | 28.0 | 34.3 |
| 14 | 21.8 | 26.4 | 31.2 | 26.7 | 33.5 | 40.8 |
| 15 | 22.8 | 27.4 | 32.3 | 30.9 | 38.3 | 46.3 |
| 16 | 23.4 | 28.0 | 32.9 | 34.1 | 41.9 | 50.1 |
| 17 | 23.9 | 28.6 | 33.4 | 36.7 | 44.6 | 52.9 |

**Adults (international, 2.4 million adults, 69 countries; kg, best of either hand, seated elbow 90°; P20 / P50 / P80)** ([Tomkinson 2025](/philosophy/sources#tomkinson2025-adult-grip-norms))
| Age | Men P20 | Men P50 | Men P80 | Women P20 | Women P50 | Women P80 |
|---|---|---|---|---|---|---|
| 20–24 | 40.5 | 48.0 | 56.0 | 24.0 | 28.6 | 33.6 |
| 25–29 | 42.1 | 49.3 | 56.7 | 24.5 | 29.4 | 34.6 |
| 30–34 | 42.2 | 49.7 | 57.4 | 24.4 | 29.7 | 35.2 |
| 35–39 | 41.5 | 49.5 | 57.5 | 24.1 | 29.7 | 35.4 |
| 40–44 | 40.4 | 48.8 | 57.1 | 23.7 | 29.4 | 35.2 |
| 45–49 | 39.0 | 47.6 | 56.2 | 23.1 | 28.9 | 34.8 |

**Athletes**
| Group | Protocol | Grip (kg, mean ± SD) | Source |
|---|---|---|---|
| AFL/SANFL men, 18–36 y | Max of both hands, seated, DynaMo | 62 ± 9 | [Mathews 2026](/philosophy/sources#mathews2026-grip-reliability-afl) |
| AFLW/SANFLW women | same | 40 ± 6 | [Mathews 2026](/philosophy/sources#mathews2026-grip-reliability-afl) |
| Male basketball 9.8 y / 14.4 y / 26.1 y (preferred hand) | Seated, elbow 90°, Jamar | 20.1 ± 4.7 / 42.1 ± 9.4 / 66.5 ± 9.3 | [Gerodimos 2012](/philosophy/sources#gerodimos2012-grip-reliability-basketball) |

- **No published norm found for** Australian junior athletes by sport, or for Hyrox athletes.
- **TSP benchmark check:** `grip_L/R` are "Baseline" (Hyrox only). The evidence supports adding centile-based bands for every sport: e.g. "below P20 for age and sex" = development area, "above P80" = strength *(practice, values from the tables above)*. The 10% `grip_asym` band is generous: the preferred hand is on average only about 0.3–0.8 kg stronger in basketballers of all ages ([Gerodimos 2012](/philosophy/sources#gerodimos2012-grip-reliability-basketball)) and 0.6 kg in children ([Ortega 2023](/philosophy/sources#ortega2023-fitback-youth-norms)), but measurement noise means 10–15% should be retested before acting *(practice)*.

## 6. Juniors and growth
- Boys and girls are similar until about 12; from 13 boys pull away (median 28.0 kg at 13 to 44.6 kg at 17, versus 24.5 to 28.6 kg in girls) ([Ortega 2023](/philosophy/sources#ortega2023-fitback-youth-norms)). Much of this is growth and maturation, not training *(practice interpretation of norm curves)*.
- Report grip as a centile for chronological age, and read early maturers' high centiles with caution (see the [development page](/philosophy/development) for maturity offset) *(practice)*.
- Reliability is still excellent in children, though relative error is larger at 7–10 y (SEM 5.5%) ([Gąsior 2020](/philosophy/sources#gasior2020-grip-reliability-children)), and reliability did not differ across ages in young basketballers ([Gerodimos 2012](/philosophy/sources#gerodimos2012-grip-reliability-basketball)).
- Re-check the handle setting as hands grow *(practice)*.

## 7. Interpreting the result
- **Low for age and sex (< P20):** low general strength is likely; check IMTP and CMJ before blaming grip alone *(practice)*.
- **High grip but low IMTP/CMJ:** upper-body or grip-specific strength without leg strength; leg strength is the priority in TSP's sports *(practice)*.
- **Hand difference:** expect the preferred hand to be slightly stronger. A difference over about 15% on two occasions is worth a look (old injury, one-sided sport) *(practice)*.
- Pair with: IMTP (whole-body strength), CMJ.

## 8. What to train when it is low
- General, progressive resistance training first: youth athletes gain strength with a large effect (ES 1.09) ([Lesinski 2016](/philosophy/sources#lesinski2016-rt-youth-athletes-meta)).
- Then grip-specific work: heavy carries, holds, deadlift variations without straps, towel or thick-handle pulls; for Hyrox, farmers carry and sled-pull practice *(practice)*.
- Philosophy: [general](/philosophy/general), [development](/philosophy/development). Exercise cards in `research/exercises/` when written.

## 9. Gaps and open questions
- No source tested grip as a day-to-day fatigue or recovery marker in TSP's sports; the "recovery" claim stays *(practice)* until one is found.
- No reliability data for grip asymmetry.
- No Australian junior sport norms; FitBack is European.

## Numbers for the report
```json
{
  "grip_L": {"cv_pct": 5.4, "typical_error_kg": 2.6, "swc_pct": null, "real_change_pct": 11, "real_change_pct_age_7_10": 15, "source": "mathews2026-grip-reliability-afl; gasior2020-grip-reliability-children"},
  "grip_R": {"cv_pct": 5.4, "typical_error_kg": 2.6, "swc_pct": null, "real_change_pct": 11, "source": "mathews2026-grip-reliability-afl"},
  "grip_asym": {"cv_pct": null, "real_change_pct_points": null, "note": "no reliability study; ~15 points by practice arithmetic", "source": null},
  "norms": {"youth": "ortega2023-fitback-youth-norms (P20/P50/P80, mean of both hands)", "adult": "tomkinson2025-adult-grip-norms (best of either hand)"}
}
```

## Sources
- ortega2023-fitback-youth-norms
- tomkinson2025-adult-grip-norms
- mathews2026-grip-reliability-afl
- gasior2020-grip-reliability-children
- gerodimos2012-grip-reliability-basketball
- espanaromero2010-grip-elbow-adolescents
- ortega2008-helena-fitness-reliability
- lesinski2016-rt-youth-athletes-meta
