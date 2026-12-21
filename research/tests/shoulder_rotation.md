# Shoulder rotation strength and range (SHR) – proposed

> Library: tests · id `shoulder_rotation` · researched 2026-12-19 · 20 sources · staff review: pending

*Proposed test: not in `lib/sports.ts` yet. Code `SHR` and the metric keys below are suggestions.*

## Summary
Isometric external-rotation (ER) and internal-rotation (IR) strength of each shoulder, plus passive ER, IR and total rotation range, for athletes who throw, bowl or serve. It profiles the throwing arm against the other arm and against adolescent norms. Reliability is good with a handheld dynamometer (ICC 0.84–0.99) ([Cools 2014](/philosophy/sources#cools2014-shoulder-rotation-reliability), [Chen 2021](/philosophy/sources#chen2021-hhd-shoulder-rotation)) and with a **portable load cell like TSP's** in 17-year-old swimmers (CV 5.2–8.8%) ([Job 2025](/philosophy/sources#job2025-shoulder-loadcell-swimmers)), so **a change of about 15% in peak force is real**. In junior tennis players the ER/IR ratio is normally **0.68–0.83** ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)), and the throwing arm normally has **about 10° less IR and 7° more ER** ([Gouveia 2022](/philosophy/sources#gouveia2022-gird-adolescent-ma)). As injury predictors, weak ER, low ER/IR and GIRD are all *contested* ([shoulder injuries card](/philosophy/library/injuries/shoulder-throwing-injuries)): use the test to profile and target training, not to predict.

## 1. What it measures and why TSP uses it
- **ER strength** (infraspinatus, teres minor): the posterior cuff decelerates the arm after release. **IR strength** (subscapularis, pecs, lats): accelerates it. **Range:** passive ER, IR and total rotation at 90° abduction.
- **Why it matters** (detail on the [shoulder injuries card](/philosophy/library/injuries/shoulder-throwing-injuries)):
  - ER weakness raised shoulder-problem risk in elite handball (OR 0.71 per 10 Nm more ER) ([Clarsen 2014](/philosophy/sources#clarsen2014-shoulder-risk-handball)) and in adolescent girls (isometric ER and IR weakness HRR ≈ 2.4) ([Asker 2020](/philosophy/sources#asker2020-shoulder-tests-adolescent-handball)); low prone ER/IR was linked with injury in professional pitchers ([Byram 2010](/philosophy/sources#byram2010-er-strength-pitchers)).
  - **But** a 329-player handball cohort did not confirm ER strength as a risk factor ([Andersson 2018](/philosophy/sources#andersson2018-shoulder-risk-not-confirmed)), and in adolescent tennis players **stronger** shoulders went with more injury ([Johansson 2025](/philosophy/sources#johansson-2025-smash-strength)). Confidence: *contested*.
  - Range: insufficient ER gain on the throwing side (<5° more than the other arm) doubled shoulder-injury risk in professional pitchers, while GIRD did not predict injury ([Wilk 2015](/philosophy/sources#wilk2015-rom-shoulder-pitchers)); in adolescents the GIRD–injury link is "not clearly defined" ([Gouveia 2022](/philosophy/sources#gouveia2022-gird-adolescent-ma)).
- **Which TSP sports:** tennis and cricket first (listed as missing on [/philosophy/tennis](/philosophy/tennis) and [/philosophy/cricket](/philosophy/cricket); see [/philosophy/missed](/philosophy/missed)); netball, basketball and soccer goalkeepers optional *(practice)*.

## 2. TSP protocol
**Equipment – what TSP has and what it would need**
| Option | Can TSP do it now? | Notes |
|---|---|---|
| **Inline pull load cell** (recommended) | **Yes**, with a strap and a fixed anchor. | A portable load cell gave peak-force CV 5.2–8.8% and ICC 0.89–0.96 in national-level 17-year-old swimmers; supine 90° was the most consistent position ([Job 2025](/philosophy/sources#job2025-shoulder-loadcell-swimmers)). Pull-only is fine: for ER the anchor is on the IR side of the forearm and vice versa. One channel = one arm and one direction at a time. |
| Handheld dynamometer | Purchase. | Used for all adolescent norms ([Johansson 2022](/philosophy/sources#johansson-2022-shoulder-norms), [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)). Needed to compare directly with those numbers. |
| Fight Tech force plates | Possibly. | The Athletic Shoulder (ASH) test (prone, arm at 180°/135°/90° pushing into a plate) is reliable (pooled r 0.96) ([Ulupınar 2025](/philosophy/sources#ulupinar2025-ash-test-ma)), SWC ≈5% for peak force ([Ashworth 2025](/philosophy/sources#ashworth2025-ash-baseball)). It measures a different thing from rotation ([Ashworth 2025b](/philosophy/sources#ashworth2025-ash-emg-rotation)) and needs a force-trace mode in the Fight Tech app *(practice: check the app)*. |
| Goniometer or digital inclinometer (phone app) | Cheap purchase. | For ER/IR range. Goniometer and inclinometer both reliable (ICC 0.85–0.99) ([Cools 2014](/philosophy/sources#cools2014-shoulder-rotation-reliability)). |

**Strength procedure (supine 90–90, from [Job 2025](/philosophy/sources#job2025-shoulder-loadcell-swimmers), [Chen 2021](/philosophy/sources#chen2021-hhd-shoulder-rotation), [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt))**
- Supine, shoulder at 90° abduction, elbow 90°, forearm vertical (neutral rotation), towel under the elbow so the upper arm is level with the shoulder.
- Strap just above the wrist (about 2 cm above the styloid) → load cell → anchor fixed to the floor/rack. For **ER** the anchor is on the floor toward the feet, so the strap tightens as the hand rotates back toward the head; for **IR** the anchor is toward the head. Strap line at 90° to the forearm, cell taut at the start.
- Warm-up: band ER/IR 2 × 10, then 50% and 80% efforts.
- 3 maximal efforts of 3–5 s each way (build for 1–2 s, then hold), 20–60 s rest, alternating arms; record peak. Cools used the mean of 3 make-tests ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)); TSP uses the **best** (as for other load-cell tests) and notes it differs from those norms *(practice)*.
- Convert: peak (kg-force) × 9.81 ÷ body mass = N/kg. To compare with torque norms (Nm/kg) multiply N by the forearm lever (olecranon to strap, m) *(practice)*.

**Range procedure (from [Wilk 2015](/philosophy/sources#wilk2015-rom-shoulder-pitchers))**
- Supine, arm at 90° abduction, scapula stabilised at the front of the shoulder (hand over the coracoid). Passive ER and IR to end feel; inclinometer on the forearm. Total rotation = ER + IR. Both arms.

**What TSP stores (proposed keys)**
- `sh_er_D`, `sh_er_ND`, `sh_ir_D`, `sh_ir_ND` – peak N/kg, dominant (throwing) and non-dominant.
- `sh_erir_D`, `sh_erir_ND` – ER/IR ratio.
- `sh_er_rom_D/ND`, `sh_ir_rom_D/ND`, `sh_tr_rom_D/ND` – degrees; `sh_gird` = IR(ND) − IR(D); `sh_tr_def` = total(ND) − total(D).

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Position (seated 0°, supine 0°, supine 90°) | Values differ between positions ([Job 2025](/philosophy/sources#job2025-shoulder-loadcell-swimmers), [Cools 2014](/philosophy/sources#cools2014-shoulder-rotation-reliability)). Supine 90–90 only. |
| Strap position on the forearm | Fixed distance from the wrist crease; record lever length. |
| Device | Handheld, load cell and isokinetic values are related (r 0.66–0.79) but not equal ([Chen 2021](/philosophy/sources#chen2021-hhd-shoulder-rotation)). One device per athlete. |
| Tester | Systematic differences between testers were seen ([Cools 2014](/philosophy/sources#cools2014-shoulder-rotation-reliability)); same tester for range, where the tester's hand matters most *(practice)*. |
| Recent throwing / serving load | Test before practice, at least 24 h after a heavy bowling or serving day; range changes acutely after throwing *(practice)*. |
| Scapular stabilisation (range) | Hand on the coracoid every time ([Wilk 2015](/philosophy/sources#wilk2015-rom-shoulder-pitchers)). |
| RFD | Too noisy to use (CV 11.5–18.1%) ([Job 2025](/philosophy/sources#job2025-shoulder-loadcell-swimmers)); use peak only. |
| Pain | Record pain 0–10; a painful effort is not a strength score *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile / real change | Source |
|---|---|---|---|---|---|---|
| ER/IR peak force, portable load cell, 3 positions, sessions 7–14 days apart | 19 national swimmers, 16.8 y | 0.89–0.96 | 5.2–8.8 | – | – | [Job 2025](/philosophy/sources#job2025-shoulder-loadcell-swimmers) |
| ER/IR RFD, same | same | 0.74–0.90 | 11.5–18.1 | – | – | [Job 2025](/philosophy/sources#job2025-shoulder-loadcell-swimmers) |
| ER/IR isometric, HHD supine 90–90 | 39 young adults | intra 0.87–0.90, inter 0.84–0.91 | – | – | – | [Chen 2021](/philosophy/sources#chen2021-hhd-shoulder-rotation) |
| ER/IR strength and ROM, several positions and devices | 30 adults, 22 y | 0.85–0.99 | – | – | SEM/MDC in full text (not read) | [Cools 2014](/philosophy/sources#cools2014-shoulder-rotation-reliability) |
| ER isometric, HHD | 99 junior tennis 9–18 y | 0.987–0.990 | – | – | – | [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt) |
| Eccentric ER, HHD | 25 adults | intra 0.86–0.88, inter 0.71 | – | – | – | [Johansson 2015](/philosophy/sources#johansson2015-eccentric-er-hhd) |
| Athletic Shoulder test peak force | 17 baseball players | 0.86–0.93 | – | – | SWC ≈5% | [Ashworth 2025](/philosophy/sources#ashworth2025-ash-baseball) |

**TSP rule:**
- `sh_er_*` / `sh_ir_*`: a change **≥15%** counts as real (≈2 × the upper CV of 8.8% for a youth load-cell rig ([Job 2025](/philosophy/sources#job2025-shoulder-loadcell-swimmers)); the TSP rig still needs its own check).
- `sh_erir_*`: a ratio combines two noisy numbers; act only on a change **≥0.10** that repeats *(practice)*.
- Range: no youth SEM found; act on a change **≥10°** in IR or total rotation *(practice; the normal side-to-side IR gap is itself ~10° ([Gouveia 2022](/philosophy/sources#gouveia2022-gird-adolescent-ma)))*.

## 5. Norms
**Isometric strength, handheld dynamometer, junior tennis (N/kg, mean ± SD; mean of 3) ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt))**
| Group | ER D | ER ND | IR D | IR ND | ER/IR D | ER/IR ND |
|---|---|---|---|---|---|---|
| Boys 9–12 | 1.61 ± 0.40 | 1.54 ± 0.33 | 2.13 ± 0.42 | 1.93 ± 0.39 | 0.78 | 0.81 |
| Boys 13–15 | 1.67 ± 0.22 | 1.61 ± 0.20 | 2.42 ± 0.65 | 2.10 ± 0.45 | 0.73 | 0.80 |
| Boys 16–18 | 1.67 ± 0.33 | 1.66 ± 0.36 | 2.52 ± 0.63 | 2.17 ± 0.53 | 0.69 | 0.78 |
| Girls 9–12 | 1.58 ± 0.33 | 1.54 ± 0.30 | 2.03 ± 0.44 | 1.89 ± 0.36 | 0.79 | 0.83 |
| Girls 13–15 | 1.35 ± 0.33 | 1.38 ± 0.28 | 2.01 ± 0.29 | 1.69 ± 0.34 | 0.68 | 0.82 |
| Girls 16–18 | 1.33 ± 0.20 | 1.20 ± 0.11 | 1.88 ± 0.32 | 1.52 ± 0.19 | 0.78 | 0.80 |
Small groups (7–31). The text does not state the arm position.

- **Swedish adolescent tennis players 13–19 y (n = 301):** isometric ER/IR **below 0.75 in all groups**, lower on the dominant side; eccentric ER / isometric IR ≈ 1.00 (boys) and 1.05 (girls) ([Johansson 2022](/philosophy/sources#johansson-2022-shoulder-norms)).
- **Adult overhead athletes (tennis, volleyball, handball, n = 201):** stronger on the dominant side and in handball; sex differences mostly vanish per kg ([Cools 2016](/philosophy/sources#cools2016-hhd-shoulder-norms)).
- **The "ER/IR ≥ 0.75" rule** often quoted is not supported as a risk threshold in adolescents: ER/IR <0.75 did not predict injury in adolescent handball ([Asker 2020](/philosophy/sources#asker2020-shoulder-tests-adolescent-handball)), and healthy junior tennis players sit at 0.68–0.83 ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt), [Johansson 2022](/philosophy/sources#johansson-2022-shoulder-norms)).

**Range**
| Group | Dominant vs non-dominant | Source |
|---|---|---|
| Adolescent overhead athletes (25 studies, n = 2,522) | IR −9.6°, ER +6.8°, total −1.8° (NS) | [Gouveia 2022](/philosophy/sources#gouveia2022-gird-adolescent-ma) |
| Adolescent tennis 13–19 y | IR about 8° (boys) and 10° (girls) less on the dominant side | [Johansson 2022](/philosophy/sources#johansson-2022-shoulder-norms) |
| Pathological GIRD (definition used in youth tennis) | >20° IR deficit with >5° total-rotation loss; about 19% of 10–17-year-old squad players | [Kalo 2020](/philosophy/sources#kalo-2020-gird-youth) |

- **No shoulder strength or range norms were found for cricketers, netballers or basketballers**, or for any group on a pull load cell.

## 6. Juniors and growth
- Boys' IR strength per kg rises through adolescence while ER per kg stays flat, so ER/IR on the dominant side falls from 0.78 to 0.69; girls' ER per kg falls after 12 ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)) — normal patterns, not problems.
- The dominant-arm IR loss is an adaptation that builds with **years of practice and injury history**, not age or weekly volume ([Kalo 2020](/philosophy/sources#kalo-2020-gird-youth)).
- Shoulder pain in a growing thrower can be a growth-plate injury of the upper arm ("little league shoulder"): no maximal test, refer ([shoulder injuries card](/philosophy/library/injuries/shoulder-throwing-injuries)).
- Reliability in juniors is good (ICC ≈0.99 in 9–18-year-olds) ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)); no between-day data under 15 y on a load cell.

## 7. Interpreting the result
- **Compare the throwing arm with the other arm and with the athlete's own history first**, norms second.
- **ER on the throwing side clearly lower than the other side, or ER/IR well below 0.65** *(practice cut-off, below every junior group mean)*: more posterior-cuff work.
- **IR deficit with matching ER gain and total rotation within ~5°:** normal adaptation ([Gouveia 2022](/philosophy/sources#gouveia2022-gird-adolescent-ma)).
- **Total rotation down >5° on the throwing side, or ER gain absent:** add posterior-shoulder mobility and tell the physio/coach; insufficient ER was the risk marker in pitchers ([Wilk 2015](/philosophy/sources#wilk2015-rom-shoulder-pitchers)).
- **High strength is not "safe":** stronger adolescent tennis players had more injuries, probably because they play more ([Johansson 2025](/philosophy/sources#johansson-2025-smash-strength)). Pair the test with a **load log** (serves, overs, throws).
- **Return to sport** after shoulder injury: phases and criteria are on the [shoulder injuries card](/philosophy/library/injuries/shoulder-throwing-injuries).
- **Pair with:** grip, medicine-ball throw (`medball_throw`), scapular control in the movement screen.

## 8. What to train when it is low
- [Shoulder external rotation](/philosophy/library/exercises/shoulder-external-rotation) (band/cable at 0° and 90°, eccentric ER), [chin-up and row](/philosophy/library/exercises/chin-up-and-row), [push-up](/philosophy/library/exercises/push-up); programs as on the [shoulder injuries card](/philosophy/library/injuries/shoulder-throwing-injuries) and [/philosophy/tennis](/philosophy/tennis).
- Expect small changes: across 10 RCTs, shoulder-focused exercise did **not** clearly raise ER strength or ER/IR ratios (all CIs crossed zero; very low certainty) ([Ismaily 2026](/philosophy/sources#ismaily2026-er-training-ma)). Its value is in fewer shoulder problems (28–56% fewer in handball trials, [shoulder injuries card](/philosophy/library/injuries/shoulder-throwing-injuries)), not a big strength number.
- Range: sleeper (± cross-body) stretching added about 7° of IR in overhead athletes with GIRD ([Iida 2026](/philosophy/sources#iida2026-gird-stretching-ma)).

## 9. Gaps and open questions
- TSP's load-cell 90–90 rig needs its own reliability check (10 athletes, 2 sessions) and a side-by-side with a handheld dynamometer before using HHD norms.
- No cricket, netball or basketball norms; no Australian junior data.
- SEM/MDC for range in youth not found; Cools 2014 full text has adult values (not read).
- Whether the Fight Tech app can record an ASH-style isometric push is unknown.

## Numbers for the report
Keys are proposed (not yet in `lib/parse.ts` or `lib/sports.ts`).
```json
{
  "sh_er_D": {"unit": "N/kg", "cv_pct": 8.8, "real_change_pct": 15, "source": "job2025-shoulder-loadcell-swimmers"},
  "sh_er_ND": {"unit": "N/kg", "cv_pct": 8.8, "real_change_pct": 15, "source": "job2025-shoulder-loadcell-swimmers"},
  "sh_ir_D": {"unit": "N/kg", "cv_pct": 8.8, "real_change_pct": 15, "source": "job2025-shoulder-loadcell-swimmers"},
  "sh_ir_ND": {"unit": "N/kg", "cv_pct": 8.8, "real_change_pct": 15, "source": "job2025-shoulder-loadcell-swimmers"},
  "sh_erir_D": {"normal_range_junior": [0.68, 0.83], "real_change_abs": 0.10, "act_below": 0.65, "note": "cut-offs are practice; ER/IR <0.75 not predictive in adolescents", "source": "cools2026-junior-tennis-ppt; johansson-2022-shoulder-norms; asker2020-shoulder-tests-adolescent-handball"},
  "sh_gird": {"unit": "deg", "normal_mean": 9.6, "pathological_from": 20, "real_change_deg": 10, "source": "gouveia2022-gird-adolescent-ma; kalo-2020-gird-youth"},
  "sh_tr_def": {"unit": "deg", "act_above": 5, "source": "wilk2015-rom-shoulder-pitchers; gouveia2022-gird-adolescent-ma"}
}
```

## Sources
- cools2014-shoulder-rotation-reliability
- chen2021-hhd-shoulder-rotation
- job2025-shoulder-loadcell-swimmers
- cools2026-junior-tennis-ppt
- gouveia2022-gird-adolescent-ma
- clarsen2014-shoulder-risk-handball
- asker2020-shoulder-tests-adolescent-handball
- byram2010-er-strength-pitchers
- andersson2018-shoulder-risk-not-confirmed
- johansson-2025-smash-strength
- wilk2015-rom-shoulder-pitchers
- johansson-2022-shoulder-norms
- ulupinar2025-ash-test-ma
- ashworth2025-ash-baseball
- ashworth2025-ash-emg-rotation
- johansson2015-eccentric-er-hhd
- cools2016-hhd-shoulder-norms
- kalo-2020-gird-youth
- ismaily2026-er-training-ma
- iida2026-gird-stretching-ma
