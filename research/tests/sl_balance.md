# Single-leg balance (BAL)

> Library: tests · id `sl_balance` · researched 2026-12-19 · 11 sources · staff review: pending

## Summary
Standing still on one leg on a force plate gives centre-of-pressure (CoP) sway: how far and how fast the pressure point wanders. Single-leg sway is far more repeatable than two-leg sway (CoP velocity CV about 8% vs 20%) ([Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability)), but in adolescent athletes a change must still exceed about 25–33% in sway path before it is real ([Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability)). Poor single-leg balance predicted about seven times more ankle sprains in high-school basketballers ([McGuine 2000](/philosophy/sources#mcguine2000-balance-ankle-sprain)), and balance training cuts ankle sprains by about 46% ([Bellows 2018](/philosophy/sources#bellows2018-ankle-brace-balance)). There are no device-independent norms, so TSP compares each athlete with their own previous tests and other leg. High sway → balance and ankle/hip control training, 2 × per week for about 12 weeks ([Gebel 2018](/philosophy/sources#gebel2018-balance-training-youth-meta)).

## 1. What it measures and why TSP uses it
- Static single-leg postural control: CoP path length (total distance, mm), mean CoP velocity (mm/s), sway in the side-to-side (ML) and front–back (AP) directions, and ellipse area (mm²).
- Why TSP uses it:
  - **Ankle sprain risk.** Preseason single-leg sway predicted ankle sprains in 210 high-school basketballers: high-sway players had nearly seven times as many sprains as low-sway players ([McGuine 2000](/philosophy/sources#mcguine2000-balance-ankle-sprain)). The relationship between balance and injury risk is well established, while the link to performance is less clear ([Hrysomallis 2011](/philosophy/sources#hrysomallis2011-balance-performance)).
  - **After knee injury.** A single-leg stability deficit of the operated leg was one of the measures that predicted a second ACL injury after return to sport ([Paterno 2010](/philosophy/sources#paterno2010-second-acl-landing)).
  - **Middle distance:** every stride is single-leg; the test is in the middle-distance squad screen (`lib/sports.ts`) as a check on ankle and hip control.
- Philosophy links: [basketball](/philosophy/basketball) (balance training for ankle sprains), [middle-distance](/philosophy/middle-distance), [development](/philosophy/development) (balance in the 10–13 block).

## 2. TSP protocol
*(practice, built on the sources below; TSP guide in `lib/testGuides.ts`)*
- **Equipment:** Fight Tech force plate, single plate, zeroed. Barefoot (or the same shoes every time; record which).
- **Position:** hands on hips, other foot off the ground and not touching the standing leg, eyes open on a mark at eye height about 3 m away. Published protocols used hands on hips, eyes open, visual target ([Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability), [Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability)).
- **Duration and trials:** TSP's 20 s is shorter than the 30 s used in the reliability studies ([Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability), [Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability)). Recommendation: **one practice, then 3 × 20 s per leg, averaged**; or move to 30 s if time allows. Averaging three trials was how the best reliability was obtained ([Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability)).
- **Invalid trial:** foot touches down or touches the stance leg, hands leave hips, hop. Repeat ([Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability)).
- **Record:** CoP path length or mean velocity (preferred: most reliable), ML and AP sway, ellipse area, for each leg. Screenshots `First-Last_BAL-L_1.png` / `_BAL-R_1.png`. The pipeline does **not** parse balance yet; proposed metric keys: `bal_L`, `bal_R` (CoP mean velocity, mm/s) and `bal_asym`.
- **Difference from the injury study:** McGuine used a NeuroCom system, 10 s trials, eyes open and closed, and reported sway in degrees/s ([McGuine 2000](/philosophy/sources#mcguine2000-balance-ankle-sprain)). TSP's numbers cannot be compared with its cut-offs.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Trial length (20 vs 30 s changes path length) | Always the same length; report velocity (mm/s), which is less length-dependent *(practice)*. |
| Number of trials | Average 3 per leg ([Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability)). |
| Footwear | Barefoot by default. |
| Eyes, gaze target, arm position, free-leg position | Eyes open, fixed mark, hands on hips, free foot at mid-shin height *(practice)*. |
| Fatigue | Test before jumps and sprints in the session order *(practice)*. |
| Noise, talking, other athletes moving near the plate | Quiet station *(practice)*. |
| Recent ankle sprain | Record it; interpret that leg separately. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change / MDC | Source |
|---|---|---|---|---|---|---|
| CoP mean velocity, single leg (L/R), 3 × 30 s averaged | 27 healthy young adults, low-cost plate | 0.85 / 0.90 | 8.5 / 7.9 | 3.3 mm/s | – | [Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability) |
| ML / AP displacement, single leg | same | 0.84–0.90 / 0.83–0.89 | 7.2–8.9 / 9.9–10.3 | – | – | [Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability) |
| Ellipse area, single leg | same | 0.69–0.79 | 16.5–22.7 | – | – | [Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability) |
| CoP velocity, two legs (comparison) | same | 0.47 | 20.4 | – | – | [Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability) |
| Total CoP displacement, dominant / non-dominant | 41 male basketballers 12–18 y, 30 s | 0.87 / 0.81 | SEM 9.3% / 11.9% | – | MDC95 25.6% / 33.0% | [Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability) |
| ML displacement | same | 0.90 / 0.84 | SEM 8.8% / 10.9% | – | MDC95 24.5% / 30.1% | [Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability) |
| Ellipse area | same | 0.78 / 0.75 | SEM 16.9% / 16.3% | – | MDC95 46.7% / 45.1% | [Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability) |

- **TSP rule:** for juniors, a change in CoP path length or velocity bigger than **25%** on the better-trained leg (MDC95 ([Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability))) counts as real; for adults **17%** (2 × CV 8.5% ([Vindiš 2026](/philosophy/sources#vindis2026-cop-reliability))). Do not track ellipse area for change: it needs about 45% to be real.
- Left–right sway difference: no reliability study found; given the per-leg noise, a single-test difference under about 30% is likely noise *(practice)*.

## 5. Norms
- **No published norm found** that transfers to the Fight Tech plate. CoP values depend on plate, sampling, filtering and trial length, so another lab's numbers cannot be used as bands *(practice)*.
- Reference values only (same set-up as the study, not TSP's):

| Group | Set-up | Total CoP displacement, 30 s (mm, test) | Source |
|---|---|---|---|
| Male basketball 12–18 y, dominant / non-dominant leg | Meloq EasyBase, eyes open, hands on hips | 1,565 ± 401 / 1,552 ± 424 | [Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability) |
| High-school basketball, sprained vs not | NeuroCom, sway composite (°/s) | 2.01 ± 0.32 vs 1.74 ± 0.31 | [McGuine 2000](/philosophy/sources#mcguine2000-balance-ankle-sprain) |

- Elite athletes in some sports (e.g. soccer) balance better than sub-elite, but not in all sports ([Hrysomallis 2011](/philosophy/sources#hrysomallis2011-balance-performance)).
- **TSP benchmark check:** no `bal_*` keys exist in `lib/sports.ts` benchmarks. The evidence supports keeping balance as a baseline-and-retest test, with the left–right comparison and the athlete's own history as the main reading. TSP should build Fight Tech norms by age and sex from its own data.

## 6. Juniors and growth
- Balance training works in youth: moderate to large effects on static (SMD 0.71) and dynamic (SMD 1.03) balance regardless of age, sex or training status ([Gebel 2018](/philosophy/sources#gebel2018-balance-training-youth-meta)).
- Reliability in 12–18-year-olds is acceptable to excellent for path and ML sway, but noisier than in adults (see §4) ([Dingirdan Gultekinler 2026](/philosophy/sources#dingirdangultekinler2026-balance-adolescent-reliability)).
- **No study found** that tracked single-leg force-plate sway across peak height velocity. Coaches commonly see temporary loss of control in a growth spurt *(practice)*; flag a sudden worsening during a spurt rather than labelling it a deficit, and retest after 3 months *(practice)*.
- Taller, heavier athletes may sway more for the same control; compare juniors with their own history *(practice)*.

## 7. Interpreting the result
- **High sway both legs:** general ankle/hip control deficit; prioritise balance and landing work *(practice)*.
- **One leg clearly worse (beyond noise, on two tests):** check history of ankle sprain or knee injury; pair with hop-and-stick (`landing`) and single-leg CMJ. Asymmetries are not proven injury predictors on their own ([Guan 2022](/philosophy/sources#guan2022-asymmetry-injury)).
- **After ACL reconstruction:** a single-leg stability deficit in the operated leg is a warning sign before return to sport ([Paterno 2010](/philosophy/sources#paterno2010-second-acl-landing)); share with the treating clinician.
- In ACL prevention, balance components added nothing detectable on top of landing-stabilisation and strength exercises ([Petushek 2019](/philosophy/sources#petushek2019-acl-guidelines)); balance is mainly an ankle-sprain tool.

## 8. What to train when it is low
- Progressive balance training (single-leg stance with eyes closed, unstable surfaces, perturbations, catching) for about 12 weeks, 2 sessions/week, 24–36 sessions, 31–60 min/week gave the largest youth effects ([Gebel 2018](/philosophy/sources#gebel2018-balance-training-youth-meta)).
- Balance training reduced ankle sprains by 46% (RR 0.54) across RCTs ([Bellows 2018](/philosophy/sources#bellows2018-ankle-brace-balance)); a wobble-board program cut sports injuries in adolescents (RR 0.2) ([Emery 2005](/philosophy/sources#emery2005-adolescent-balance)).
- Plyometrics alone did not improve balance in soccer players ([Clemente 2022](/philosophy/sources#clemente2022-pjt-balance-ma)); balance needs its own work.
- Philosophy: [basketball](/philosophy/basketball), [development](/philosophy/development). Exercise cards in `research/exercises/` when written.

## 9. Gaps and open questions
- No reliability data for 20 s trials or for the Fight Tech plate.
- No published Australian or youth-athlete norms by age and sex.
- Whether CoP sway on a force plate (rather than NeuroCom) predicts ankle sprain in TSP's sports is untested.

## Numbers for the report
```json
{
  "bal_L": {"proposed_key": true, "unit": "mm/s CoP mean velocity", "cv_pct": 8.5, "real_change_pct": 25, "real_change_pct_adult": 17, "source": "dingirdangultekinler2026-balance-adolescent-reliability; vindis2026-cop-reliability"},
  "bal_R": {"proposed_key": true, "unit": "mm/s CoP mean velocity", "cv_pct": 7.9, "real_change_pct": 25, "real_change_pct_adult": 17, "source": "dingirdangultekinler2026-balance-adolescent-reliability; vindis2026-cop-reliability"},
  "bal_asym": {"proposed_key": true, "cv_pct": null, "real_change_pct_points": null, "source": null},
  "bal_area": {"proposed_key": true, "cv_pct": 16.5, "real_change_pct": 46, "note": "too noisy for tracking", "source": "dingirdangultekinler2026-balance-adolescent-reliability"}
}
```

## Sources
- vindis2026-cop-reliability
- dingirdangultekinler2026-balance-adolescent-reliability
- mcguine2000-balance-ankle-sprain
- hrysomallis2011-balance-performance
- paterno2010-second-acl-landing
- gebel2018-balance-training-youth-meta
- bellows2018-ankle-brace-balance
- emery2005-adolescent-balance
- clemente2022-pjt-balance-ma
- guan2022-asymmetry-injury
- petushek2019-acl-guidelines
