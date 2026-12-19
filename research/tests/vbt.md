# Velocity-based strength profile (VBT)

> Library: tests · id `vbt` · researched 2026-12-19 · 12 sources · staff review: pending

## Summary
Bar speed at 3–4 submaximal loads gives a load–velocity line; reading off the load at the "minimum velocity threshold" (MVT) estimates the 1RM without a maximal lift. Against a real 1RM the estimate is off by about 8–12% for a single person and tends to **overestimate** by about 4% ([Greig 2023](/philosophy/sources#greig2023-lv-1rm-ipd-meta)), so it is a tracking tool, not a replacement for a 1RM. Between sessions the profile is fairly stable (load-axis intercept CV 5.2% in the trap-bar deadlift) ([Stevens 2027](/philosophy/sources#stevens2027-hexbar-lv-1rm)); TSP treats a change of more than about 10% in estimated 1RM as real. The MVT choice matters most: the common 0.30 m/s overestimates; about 0.37 m/s works better for the squat in men, women and 10–14-year-old girls ([Huang 2026](/philosophy/sources#huang2026-squat-mvt-sex), [Sevilla-Arrabal 2026](/philosophy/sources#sevillaarrabal2026-lv-adolescent-girls)).

## 1. What it measures and why TSP uses it
- Estimated one-repetition maximum (`vbt_e1rm`, kg) in the trap-bar deadlift or back squat, and relative to body mass (`vbt_rel`, ×BW).
- Why TSP uses it: a maximal-strength number without a maximal lift, quick to repeat across a training block (Hyrox profile in `lib/sports.ts`). Greater relative strength goes with better jump, sprint and change-of-direction performance ([Suchomel 2016](/philosophy/sources#suchomel2016-importance-strength)).
- Training prescribed by velocity rather than %1RM gives similar strength gains ([Liao 2021](/philosophy/sources#liao2021-vbt-ma)).

## 2. TSP protocol
*(practice, built on the sources below; the TSP test guide is in `lib/testGuides.ts`)*
- **Device:** one VBT device, the same for every retest. Device quality varies widely: only 5 of 66 validity studies met all criteria in a 2025 review; GymAware LPT, Perch, Flex and VmaxPro were the most promising ([Wannouch 2025](/philosophy/sources#wannouch2025-vbt-device-review)). Note the device and the velocity variable (mean or mean propulsive velocity) on every test.
- **Lift:** trap-bar (hex-bar) deadlift or back squat, same lift and same bar every retest. Hex-bar and squat velocities are not interchangeable: at the same %1RM the hex bar moves faster (e.g. 0.86 vs 0.75 m/s at 60%) ([Gantois 2023](/philosophy/sources#gantois2023-squat-hexbar-lv)).
- **Warm-up:** empty bar, then 1–2 easy sets.
- **Loads:** 4 loads at about 40, 55, 70 and 80–85% of estimated max, 2–3 reps each, every rep maximal intent, 2 min rest. A published squat protocol used 40/55/70/85% ([Huang 2026](/philosophy/sources#huang2026-squat-mvt-sex)); two loads (light and heavy) were as accurate as many in a meta-analysis ([Greig 2023](/philosophy/sources#greig2023-lv-1rm-ipd-meta)). In the squat, avoid using loads that move faster than about 1 m/s in the line, and women may need a lower MVT (0.25 m/s fitted best in one study) ([Dello Stritto 2025](/philosophy/sources#dellostritto2025-squat-mvt-loads)).
- **Stop rule:** stop when the fastest rep drops below about 0.5 m/s or technique changes. In the hex bar 0.5 m/s is roughly 80–90% 1RM (0.57 m/s at 80%, 0.43 m/s at 90%) ([Gantois 2023](/philosophy/sources#gantois2023-squat-hexbar-lv)).
- **Record:** fastest rep per load; fit a straight line; e1RM = load at the MVT.
- **MVT to use** (until TSP has individual values):
  - Back squat: **0.37 m/s** (optimal MVT, men 0.38, women 0.36) ([Huang 2026](/philosophy/sources#huang2026-squat-mvt-sex)); 10–14-year-old girls about 0.38 m/s ([Sevilla-Arrabal 2026](/philosophy/sources#sevillaarrabal2026-lv-adolescent-girls)).
  - Hex-bar deadlift: velocity at 1RM was **0.29 ± 0.02 m/s** (mean propulsive velocity) in trained men ([Gantois 2023](/philosophy/sources#gantois2023-squat-hexbar-lv)). No study read gave an "optimal" hex-bar MVT; use 0.30 m/s and expect a small overestimate *(practice)*.
  - Keep the same MVT for an athlete forever, or results will jump when the MVT changes *(practice)*.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Choice of MVT (general 0.30 m/s overestimated squat 1RM; optimal MVT removed the bias) ([Huang 2026](/philosophy/sources#huang2026-squat-mvt-sex), [Sevilla-Arrabal 2026](/philosophy/sources#sevillaarrabal2026-lv-adolescent-girls)) | Fixed MVT per lift, recorded. |
| Device and velocity variable | Same device, same variable (mean vs mean propulsive). |
| Intent (slow reps flatten the line) | Every rep "as fast as you can"; discard reps with obvious low intent *(practice)*. |
| Squat depth / hex-bar handle height | Box or depth marker for squats; same handles *(practice)*. |
| Fatigue, prior session | Test fresh, same warm-up, same time of day *(practice)*. |
| Number of loads | 2 to 4 loads gave similar accuracy ([Greig 2023](/philosophy/sources#greig2023-lv-1rm-ipd-meta)); keep TSP's 4 for stability. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| e1RM vs real 1RM, all lifts (validity) | IPD meta-analysis, 26 studies | – | SEE 9.8% | Bias +4.5 kg (+3.7%) overestimate | – | [Greig 2023](/philosophy/sources#greig2023-lv-1rm-ipd-meta) |
| e1RM vs 1RM, deadlift / squat | same | – | SEE 8% / 12.3% | SEE 13.3 kg / 18.6 kg | – | [Greig 2023](/philosophy/sources#greig2023-lv-1rm-ipd-meta) |
| Load intercept (L0), hex-bar, 3 loads, between sessions | 19 resistance-trained adults | 0.97 | 5.2 | – | – | [Stevens 2027](/philosophy/sources#stevens2027-hexbar-lv-1rm) |
| Predicted vs actual 1RM, hex-bar | same | – | – | LoA ±15.7 kg | – | [Stevens 2027](/philosophy/sources#stevens2027-hexbar-lv-1rm) |
| Predicted vs actual 1RM, hex-bar | 22 collegiate ice-hockey men | r 0.93 | 2.53 | 5.11 kg | – | [Lopes dos Santos 2023](/philosophy/sources#lopesdossantos2023-hexbar-lv) |
| Squat e1RM, optimal MVT | 30 trained men and women | – | abs. error 4.5–8.3% | raw error ≤2.2 kg | – | [Huang 2026](/philosophy/sources#huang2026-squat-mvt-sex) |
| Optimal MVT itself (between sessions) | same | poor reliability | – | – | – | [Huang 2026](/philosophy/sources#huang2026-squat-mvt-sex) |

- **TSP rule:** a change in `vbt_e1rm` or `vbt_rel` bigger than **10%** (≈ 2 × 5.2% between-session CV ([Stevens 2027](/philosophy/sources#stevens2027-hexbar-lv-1rm))) counts as real, provided lift, device and MVT are unchanged. Treat the absolute e1RM as ±10% of the true 1RM ([Greig 2023](/philosophy/sources#greig2023-lv-1rm-ipd-meta)), and never prescribe near-maximal loads from it without a check set *(practice)*.

## 5. Norms
| Group | Lift | 1RM (×BW, mean ± SD) | Source |
|---|---|---|---|
| 25 resistance-trained men, 23.7 y | Hex-bar deadlift (measured 1RM) | 1.86 ± 0.29 | [Gantois 2023](/philosophy/sources#gantois2023-squat-hexbar-lv) |
| same | Back squat (measured 1RM) | 1.54 ± 0.24 | [Gantois 2023](/philosophy/sources#gantois2023-squat-hexbar-lv) |
| Strength–performance literature | Back squat | ~2 × BW linked to better performance (practitioner benchmark) | [Suchomel 2016](/philosophy/sources#suchomel2016-importance-strength) |

Velocity at %1RM (mean propulsive velocity, m/s) ([Gantois 2023](/philosophy/sources#gantois2023-squat-hexbar-lv)):
| %1RM | 40 | 60 | 80 | 90 | 100 |
|---|---|---|---|---|---|
| Back squat | 0.97 | 0.75 | 0.52 | 0.42 | 0.30 |
| Hex-bar deadlift | 1.14 | 0.86 | 0.57 | 0.43 | 0.29 |
| Squat, untrained girls 10–14 y ([Sevilla-Arrabal 2026](/philosophy/sources#sevillaarrabal2026-lv-adolescent-girls)) | 1.00 (≈40%) | – | – | – | 0.30 |

- **No published norm found for** estimated 1RM by age, sex or sport in juniors, in Hyrox athletes, or for VBT-derived 1RM in any Australian population.
- **TSP benchmark check:** `vbt_rel` is "Baseline" (Hyrox). That is right: no source gives a band. The values above are from trained young men and should not be turned into a band for Hyrox mixed groups *(practice)*.

## 6. Juniors and growth
- Youth resistance training is safe and effective when supervised and technique-led; beginners start at ≤60% 1RM and progress ([Lloyd 2014](/philosophy/sources#lloyd2014-intl-consensus)). The VBT test only needs loads up to about 80–85%, which suits technically competent adolescents *(practice)*.
- The squat load–velocity line was highly linear (R² ≈ 0.996) in untrained 10–14-year-old girls, but the general 0.30 m/s MVT overestimated their 1RM by about 5 kg; an individual optimal MVT (~0.38 m/s) removed the bias ([Sevilla-Arrabal 2026](/philosophy/sources#sevillaarrabal2026-lv-adolescent-girls)).
- Strength gains in youth athletes are large with training and did not differ between pre- and post-pubertal groups in a meta-analysis (few studies reported maturity) ([Lesinski 2016](/philosophy/sources#lesinski2016-rt-youth-athletes-meta)).
- In a growth spurt, technique often regresses; retest technique before loading and do not chase e1RM *(practice; see [development](/philosophy/development))*.

## 7. Interpreting the result
- **e1RM up >10% with no change in body mass:** real strength gain.
- **`vbt_rel` up but e1RM flat:** body mass fell; check intent and nutrition *(practice)*.
- **Light-load velocity down, heavy loads unchanged:** loss of speed rather than strength; pair with CMJ *(practice)*.
- Pair with: IMTP (isometric max strength), CMJ.

## 8. What to train when it is low
- Progressive heavy strength work in the tested lift and its family; 2–4 sets of 6–12 reps up to 80%, with periodic heavier blocks for technically competent athletes ([Lloyd 2014](/philosophy/sources#lloyd2014-intl-consensus), [Lesinski 2016](/philosophy/sources#lesinski2016-rt-youth-athletes-meta)).
- Velocity-based load prescription is a valid alternative to %1RM ([Liao 2021](/philosophy/sources#liao2021-vbt-ma)).
- Philosophy: [general](/philosophy/general), [development](/philosophy/development), [load](/philosophy/load).

## 9. Gaps and open questions
- No optimal MVT published for the hex-bar deadlift in juniors or women.
- No study of how often e1RM can be retested in juniors without learning effects.
- Device-specific accuracy of the VBT device TSP actually owns was not checked: confirm its model against [Wannouch 2025](/philosophy/sources#wannouch2025-vbt-device-review).

## Numbers for the report
```json
{
  "vbt_e1rm": {"cv_pct": 5.2, "swc_pct": null, "real_change_pct": 10, "validity_see_pct": 9.8, "bias_pct": 3.7, "source": "stevens2027-hexbar-lv-1rm; greig2023-lv-1rm-ipd-meta"},
  "vbt_rel": {"cv_pct": 5.2, "swc_pct": null, "real_change_pct": 10, "source": "stevens2027-hexbar-lv-1rm"},
  "mvt_m_s": {"back_squat": 0.37, "hex_bar_deadlift_velocity_at_1rm": 0.29, "source": "huang2026-squat-mvt-sex; gantois2023-squat-hexbar-lv"}
}
```

## Sources
- greig2023-lv-1rm-ipd-meta
- stevens2027-hexbar-lv-1rm
- lopesdossantos2023-hexbar-lv
- gantois2023-squat-hexbar-lv
- huang2026-squat-mvt-sex
- dellostritto2025-squat-mvt-loads
- sevillaarrabal2026-lv-adolescent-girls
- wannouch2025-vbt-device-review
- liao2021-vbt-ma
- suchomel2016-importance-strength
- lloyd2014-intl-consensus
- lesinski2016-rt-youth-athletes-meta
