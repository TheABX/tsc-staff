# Adductor squeeze and long-lever adduction (ADD) – proposed

> Library: tests · id `adductor_squeeze` · researched 2026-12-19 · 24 sources · staff review: pending

*Proposed test: not in `lib/sports.ts` yet. Code `ADD` and the metric keys below are suggestions.*

## Summary
A maximal isometric squeeze of the legs together (or a one-leg pull across the body) to track hip adductor strength. Weak adductors are one of the strongest risk factors for groin injury ([Whittaker 2015](/philosophy/sources#whittaker2015-groin-risk)), and in juniors squeeze strength **drops about 6–10% the week before groin pain and 12–17% when it starts**, while pain-free players stay steady ([Crow 2010](/philosophy/sources#crow2010-junior-afl-adductor), [DeLang 2023](/philosophy/sources#delang2023-weekly-squeeze-youth)). The long-lever (ankles) position is the most precise: MDC 6.6% within adults over two weeks ([Light 2016](/philosophy/sources#light2016-squeeze-positions)), but in youth academy players tested weekly the individual MDC was **about 22%** ([Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth)). Devices do not agree with each other, so TSP must pick one rig and compare an athlete only with themselves. **TSP's pull-only load cell cannot measure a two-leg squeeze**; it can measure a one-leg adduction pull, or TSP can buy a cheap squeeze device. Its main value is **weekly in-season monitoring plus pain during the squeeze**, not a one-off pre-season score. The full injury picture is on the [groin pain card](/philosophy/library/injuries/groin-pain-adductor).

## 1. What it measures and why TSP uses it
- **What:** isometric hip adduction force. Short-lever = knees bent, ball or device between the knees, hips at 45°. Long-lever = legs straight, device between the ankles, hips at 0°. Long-lever gives 69% more torque than short-lever and has the best test–retest precision ([Light 2016](/philosophy/sources#light2016-squeeze-positions)). With a sphygmomanometer the highest readings come at 45° ([Delahunt 2011](/philosophy/sources#delahunt2011-squeeze-sphygmomanometer)).
- **Why it matters:**
  - Reduced adductor strength (absolute and relative to the abductors), previous groin injury and higher level of play are the best-supported groin risk factors ([Whittaker 2015](/philosophy/sources#whittaker2015-groin-risk)) — *strong*.
  - Footballers whose groin pain lasted >6 weeks last season start the next season 11.5% (short-lever) and 15.3% (long-lever) weaker ([Esteve 2018](/philosophy/sources#esteve2018-adductor-squeeze)).
  - Pain during a 5-second maximal squeeze is a valid marker of hip/groin function: 6–10/10 means substantially impaired function ([Thorborg 2017](/philosophy/sources#thorborg2017-5-second-squeeze)). In academy boys and girls, each extra pain point roughly doubled the odds of groin pain and on-pitch performance problems ([DeLang 2026](/philosophy/sources#delang2026-5sst-academy)).
  - Strength changes over an AFL season (up mid-season, down post-season), so a single pre-season test can mislead ([Lonie 2020](/philosophy/sources#lonie2020-afl-hip-strength-season)).
- **Which TSP sports:** Aussie rules, soccer and hockey (kicking, turning, lunging). The hockey and soccer philosophy pages already list it as missing ([/philosophy/hockey](/philosophy/hockey), [/philosophy/soccer](/philosophy/soccer)); [/philosophy/missed](/philosophy/missed) lists "groin squeeze" for AFL, soccer and hockey.

## 2. TSP protocol
**Equipment – what TSP has and what it would need**
| Option | Can TSP do it now? | Notes |
|---|---|---|
| Two-leg squeeze on the **inline load cell** | **No.** The cell reads pull only; a squeeze compresses. | A frame that turns a squeeze into a pull could be built, but no study has used one *(practice)*. |
| **One-leg isometric adduction pull on the inline load cell** (recommended now) | **Yes.** | Athlete supine, legs straight; ankle strap 5 cm above the medial malleolus, strap → load cell → anchor on the **opposite** side at ankle height, so pulling the leg across the midline loads the cell. Each leg separately. Unilateral adduction with fixed (belt) dynamometry is how AFL and A-League clubs monitor ([Lonie 2020](/philosophy/sources#lonie2020-afl-hip-strength-season), [Adams 2024](/philosophy/sources#adams2024-secondary-prevention-aleague)). Gives left, right and asymmetry. No published norms for this exact rig. |
| **Sphygmomanometer** (cuff folded between the knees, inflated to a set start pressure) | Cheap purchase. | Reliable (ICC 0.89–0.92) ([Delahunt 2011](/philosophy/sources#delahunt2011-squeeze-sphygmomanometer)); <225 mmHg pre-season went with groin injury in one small Gaelic football team (OR 7.8) ([Delahunt 2017](/philosophy/sources#delahunt2017-squeeze-gaelic-predict)). Reads mmHg, not N, and agrees poorly with force devices (r 0.40–0.63) ([O'Connor 2023](/philosophy/sources#oconnor2023-forceframe-vs-sphygmo)). |
| **Handheld dynamometer** or a dedicated squeeze device (load cells at the ankles) | Purchase. | The device used in nearly all junior norms and monitoring studies ([Crow 2010](/philosophy/sources#crow2010-junior-afl-adductor), [Esteve 2018](/philosophy/sources#esteve2018-adductor-squeeze), [Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth)). Gives N, so N/kg can be compared with norms. |
| Force frame (e.g. ForceFrame) | Purchase (expensive). | Reliable, but reads 16% lower than a 5-second squeeze device and provokes less pain ([Nielsen 2022](/philosophy/sources#nielsen2022-forceframe-vs-5sst)). |

**Recommendation** *(practice)*: start with the one-leg pull on the load cell (no cost), and buy a handheld dynamometer or squeeze device if TSP wants to compare with published norms or run a two-leg squeeze.

**Procedure (two-leg long-lever squeeze, from [Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth))**
- Supine, hips and knees straight, device between the ankles 5 cm above the medial malleoli, arms by the sides.
- Warm-up: jog, leg swings, 2 submaximal squeezes (50%, 80%) *(practice)*.
- One practice effort at 100%, then 2 maximal efforts, building force over about 5 s, 30–60 s rest; best trial counts. Same standard encouragement every time.
- After the last effort, ask "pain during that squeeze, 0–10?" ([Thorborg 2017](/philosophy/sources#thorborg2017-5-second-squeeze)).
- Same protocol for the one-leg load-cell pull: 1 practice + 2–3 efforts per leg, alternating legs.

**What TSP stores (proposed keys)**
- `add_squeeze_rel` – two-leg squeeze, N/kg (peak N ÷ body mass).
- `add_L` / `add_R` – one-leg adduction pull on the load cell, N/kg (kg-force × 9.81 ÷ body mass); `add_asym` = (L − R)/max × 100.
- `add_pain` – pain 0–10 during the squeeze.
- `add_change_pct` – % change from the athlete's own baseline (mean of their pain-free tests in the last 4–6 weeks) *(practice)*.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Lever and hip angle (0° vs 45° vs 90°) | One position only; long-lever 0° preferred ([Light 2016](/philosophy/sources#light2016-squeeze-positions)). Never mix positions in one athlete's history. |
| Device | Results from different devices are not interchangeable ([O'Connor 2023](/philosophy/sources#oconnor2023-forceframe-vs-sphygmo), [Nielsen 2022](/philosophy/sources#nielsen2022-forceframe-vs-5sst)). One device per athlete. |
| Strap / pad position | 5 cm above the medial malleolus, measured ([Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth)). |
| Day of the week / match fatigue | Test on the same day after a match (e.g. match day +2, as in [Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth); ≥40 h post-match in [Adams 2024](/philosophy/sources#adams2024-secondary-prevention-aleague)). |
| Season stage | Pre-season values were the lowest of the year in youth soccer ([Wollin 2018](/philosophy/sources#wollin2018-youth-groin-monitoring)); AFL strength rose to mid-season and fell post-season ([Lonie 2020](/philosophy/sources#lonie2020-afl-hip-strength-season)). Re-baseline after the first month of pre-season *(practice)*. |
| Pain | Record pain 0–10 every test. A painful squeeze is a flag in itself, not just a low number ([Thorborg 2017](/philosophy/sources#thorborg2017-5-second-squeeze)). |
| Familiarity | One practice effort at 100% before the scored efforts ([Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth)). |
| Tester | Same tester where possible; inter-rater agreement is worse than intra-rater for most hand-held tests *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest real change | Source |
|---|---|---|---|---|---|---|
| Long-lever squeeze, HHD, 2 weeks apart | 20 elite footballers 16–33 y | 0.97 | – | – | MDC **6.6%** | [Light 2016](/philosophy/sources#light2016-squeeze-positions) |
| Short-lever (45°) and other positions, HHD | same | 0.84–0.93 | – | – | MDC up to 19.5% | [Light 2016](/philosophy/sources#light2016-squeeze-positions) |
| Long-lever squeeze, squeeze device, week to week | 53 academy boys U13–U19 | 0.90–0.93 | – | SEM 19–21 N (7.7–8.7%) | individual MDC **21–24%**; group MDC 3–6% | [Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth) |
| Squeeze by sphygmomanometer, 0/45/90°, ≥1 week | 18 Gaelic athletes | 0.89–0.92 | – | – | – | [Delahunt 2011](/philosophy/sources#delahunt2011-squeeze-sphygmomanometer) |
| ForceFrame and sphygmomanometer, 0° and 45° | 50 field-sport athletes | 0.81–0.91 | – | – | – | [O'Connor 2023](/philosophy/sources#oconnor2023-forceframe-vs-sphygmo) |
| Pain during 5-s squeeze (0–10) | 10 footballers | CCC 0.90 | – | – | – | [Thorborg 2017](/philosophy/sources#thorborg2017-5-second-squeeze) |
| Squad average, weekly | 86 elite junior AFL | – | – | – | squad mean moved ≤2.6% | [Crow 2010](/philosophy/sources#crow2010-junior-afl-adductor) |

**How the "drop" numbers compare with the noise**
| Change | Size | Source |
|---|---|---|
| Week before groin pain (junior AFL) | −5.8% | [Crow 2010](/philosophy/sources#crow2010-junior-afl-adductor) |
| Week of onset (junior AFL) | −11.8% | [Crow 2010](/philosophy/sources#crow2010-junior-afl-adductor) |
| Week before / onset (youth soccer, long-lever) | about −10% / −17% (our calculation from 4.33 → 3.91 → 3.58 N/kg) | [DeLang 2023](/philosophy/sources#delang2023-weekly-squeeze-youth) |
| Alert used in youth soccer monitoring | >15% drop (a trigger for review, not a validated predictor) | [Wollin 2018](/philosophy/sources#wollin2018-youth-groin-monitoring) |

So the pre-pain drop (6–10%) is **smaller than the individual MDC in youth (~22%)**: one low score cannot tell pain coming from noise.

**TSP rule** *(practice, built on the sources above)*:
- **Squeeze or one-leg pull down ≥15% from the athlete's own baseline, or any squeeze pain ≥3/10** → amber: ask about groin symptoms, retest at the next session, cut kicking/sprint volume if confirmed ([Wollin 2018](/philosophy/sources#wollin2018-youth-groin-monitoring), [Thorborg 2017](/philosophy/sources#thorborg2017-5-second-squeeze)).
- **Down ≥20%, or pain ≥6/10** → red: refer to the physio before full training ([Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth), [Thorborg 2017](/philosophy/sources#thorborg2017-5-second-squeeze)).
- For training change (strength gain), treat **≥10% sustained over two tests** as real *(practice; between the adult MDC 6.6% and the youth MDC ~22%)*.
- `add_asym` (one-leg pull): no reliability data; act only on ≥15% that repeats *(practice)*.

## 5. Norms
None used a pull-only load cell. All values are body-mass normalised; N/kg and Nm/kg are **not** the same unit (Nm/kg multiplies by lever length).

| Group | Position / device | Value (mean ± SD) | Source |
|---|---|---|---|
| Elite youth soccer boys, 14.5 y (n = 100) | long-lever, HHD | 3.59 ± 0.77 Nm/kg | [DeLang 2020](/philosophy/sources#delang2020-squeeze-norms-youth) |
| Academy boys, 14.4 y (n = 53) | long-lever | 4.33 ± 0.90 N/kg | [DeLang 2023](/philosophy/sources#delang2023-weekly-squeeze-youth) |
| Academy boys U13–U19, 16.4 y | long-lever squeeze device | about 240–260 N (raw) | [Ishøi 2025](/philosophy/sources#ishoi2025-long-lever-squeeze-youth) |
| Male soccer, 23 y (n = 303) | short-lever 45°, HHD | 1.80 ± 0.37 Nm/kg | [Esteve 2018](/philosophy/sources#esteve2018-adductor-squeeze) |
| same | long-lever, HHD | 2.75 ± 0.53 Nm/kg | [Esteve 2018](/philosophy/sources#esteve2018-adductor-squeeze) |
| Professional male soccer, 18–40 y (n = 394) | squeeze at 45°, HHD | 3.6 ± 0.8 N/kg | [Mosler 2017](/philosophy/sources#mosler2017-hip-strength-norms) |
| Female national-team footballers, 13 y vs 20+ y | adduction strength, HHD | 122 ± 28 N vs 170 ± 53 N; 2.3 ± 0.5 vs 2.5 ± 0.8 Nm/kg | [Heijboer 2024](/philosophy/sources#heijboer2024-female-hip-norms) |
| Gaelic football men | sphygmomanometer | <225 mmHg flagged (small study) | [Delahunt 2017](/philosophy/sources#delahunt2017-squeeze-gaelic-predict) |

- **No published squeeze norm was found for junior or senior AFL players** (Australian studies report only % change ([Crow 2010](/philosophy/sources#crow2010-junior-afl-adductor)) or one-leg adduction in N ([Lonie 2020](/philosophy/sources#lonie2020-afl-hip-strength-season))). **None for hockey, netball or basketball**, and none for girls under 13.
- The adult squeeze value fell only 0.03 N/kg per year of age ([Mosler 2017](/philosophy/sources#mosler2017-hip-strength-norms)).
- Because devices disagree by 16% or more ([Nielsen 2022](/philosophy/sources#nielsen2022-forceframe-vs-5sst)), TSP should not set bands from these tables until it has its own data on its own rig *(practice)*.

## 6. Juniors and growth
- Raw squeeze force rises with age, but **N/kg does not** (r 0.01 short-lever, −0.17 long-lever) in 100 youth players, so N/kg can be compared across 12–18-year-olds without age adjustment ([DeLang 2020](/philosophy/sources#delang2020-squeeze-norms-youth)). In girls, adduction torque per kg was only 9% higher in adults than at 13 ([Heijboer 2024](/philosophy/sources#heijboer2024-female-hip-norms)).
- Weekly monitoring works in juniors: the signal (drop before pain) was shown in elite junior AFL ([Crow 2010](/philosophy/sources#crow2010-junior-afl-adductor)) and youth soccer ([DeLang 2023](/philosophy/sources#delang2023-weekly-squeeze-youth)); 14% of a junior AFL squad got groin pain in one period ([Crow 2010](/philosophy/sources#crow2010-junior-afl-adductor)).
- Juniors under-report pain: 41% of academy players feared reporting pain would stop them playing ([DeLang 2021](/philosophy/sources#delang2021-groin-screening-commentary)) — see note in Gaps; the objective squeeze number helps here *(practice)*.
- Sudden groin or front-of-hip pain in a 14–17-year-old can be an apophyseal avulsion: no maximal test, refer ([groin pain card](/philosophy/library/injuries/groin-pain-adductor)).
- During a growth spurt (GROW flag), keep the test but expect body-mass gains to lower N/kg; compare raw N as well *(practice)*.
- No reliability study under 13 years was found.

## 7. Interpreting the result
- **Drop from the athlete's own baseline** is the main signal, together with squeeze pain (rules in section 4). Strength back to baseline went with pain settling ([DeLang 2023](/philosophy/sources#delang2023-weekly-squeeze-youth)).
- **Low pre-season score** – more likely in players with long-standing groin pain last season ([Esteve 2018](/philosophy/sources#esteve2018-adductor-squeeze)); prioritise Copenhagen work. A low score does **not** predict who will be injured: pre-season adductor and abductor strength did not predict in-season groin pain in 105 Australian youth footballers aged 11–15 ([Schoffl 2021](/philosophy/sources#schoffl2021-youth-groin-pain-cohort)), and screening rarely predicts individuals ([Bahr 2016](/philosophy/sources#bahr2016-screening)).
- **One-leg pull asymmetry** – in elite AFL there was no kicking-leg difference in adduction strength ([Lonie 2020](/philosophy/sources#lonie2020-afl-hip-strength-season)), so a repeated gap ≥15% is worth a question *(practice)*.
- **Pair with:** movement screen and 505 COD (turning reluctance), GROW (apophyseal window), and the athlete's kicking/sprint load.
- **System-level effect:** an A-League club that acted on drops greater than the test's MDC in routine side-lying adduction tests (≥40 h post-match) cut time-loss groin burden by 49% vs the previous two seasons ([Adams 2024](/philosophy/sources#adams2024-secondary-prevention-aleague)) — *emerging (one club, before/after)*.

## 8. What to train when it is low
- [Copenhagen adductor](/philosophy/library/exercises/copenhagen-adductor): 41% fewer groin problems in semi-pro soccer ([Harøy 2019a](/philosophy/sources#haroy2019-copenhagen-adductor)); eccentric adduction strength +35.7% in 8 weeks in U19 players ([Ishøi 2016](/philosophy/sources#ishoi2016-copenhagen-rct)) and +8.9% more than FIFA 11+ alone ([Harøy 2017](/philosophy/sources#haroy2017-copenhagen-fifa11)).
- Dose and progressions are on the exercise card and the [groin pain card](/philosophy/library/injuries/groin-pain-adductor); juniors start on the short lever ([/philosophy/aussie-rules](/philosophy/aussie-rules)).
- When the squeeze is painful: isometric squeezes at a pain-free level, then return to Copenhagen as pain allows *(practice)*.

## 9. Gaps and open questions
- No validated rig for a two-leg squeeze on a pull-only load cell; the one-leg pull needs a TSP reliability check (10 athletes, 2 sessions a week apart) before thresholds are used *(practice)*.
- No AFL, hockey or junior-girls squeeze norms; no data under 13 y.
- Whether acting on a squeeze drop prevents injury in juniors is untested (only one adult club before/after study ([Adams 2024](/philosophy/sources#adams2024-secondary-prevention-aleague))).
- Pre-season strength did not predict groin pain in Australian youth footballers ([Schoffl 2021](/philosophy/sources#schoffl2021-youth-groin-pain-cohort)); whether weekly monitoring does better in juniors has only been shown in small cohorts.

## Numbers for the report
Keys are proposed (not yet in `lib/parse.ts` or `lib/sports.ts`).
```json
{
  "add_squeeze_rel": {"unit": "N/kg", "cv_pct": null, "sem_pct": 8.2, "mdc_pct_adult": 6.6, "mdc_pct_youth": 22, "real_change_pct": 15, "red_flag_drop_pct": 20, "source": "light2016-squeeze-positions; ishoi2025-long-lever-squeeze-youth; wollin2018-youth-groin-monitoring"},
  "add_L": {"unit": "N/kg", "cv_pct": null, "real_change_pct": 15, "note": "one-leg pull on TSP load cell; no published reliability for this rig; threshold borrowed from squeeze studies (practice)", "source": "wollin2018-youth-groin-monitoring"},
  "add_R": {"unit": "N/kg", "cv_pct": null, "real_change_pct": 15, "note": "as add_L", "source": "wollin2018-youth-groin-monitoring"},
  "add_asym": {"act_above_pct": 15, "real_change_pct_points": null, "note": "practice; no asymmetry reliability data", "source": null},
  "add_pain": {"unit": "0-10", "amber_from": 3, "red_from": 6, "source": "thorborg2017-5-second-squeeze"},
  "norms": {"youth_long_lever_nm_kg": [3.59, 0.77], "youth_long_lever_n_kg": [4.33, 0.90], "adult_45deg_n_kg": [3.6, 0.8], "source": "delang2020-squeeze-norms-youth; delang2023-weekly-squeeze-youth; mosler2017-hip-strength-norms"}
}
```

## Sources
- whittaker2015-groin-risk
- crow2010-junior-afl-adductor
- delang2023-weekly-squeeze-youth
- light2016-squeeze-positions
- ishoi2025-long-lever-squeeze-youth
- esteve2018-adductor-squeeze
- thorborg2017-5-second-squeeze
- delang2026-5sst-academy
- lonie2020-afl-hip-strength-season
- adams2024-secondary-prevention-aleague
- delahunt2011-squeeze-sphygmomanometer
- delahunt2017-squeeze-gaelic-predict
- oconnor2023-forceframe-vs-sphygmo
- nielsen2022-forceframe-vs-5sst
- wollin2018-youth-groin-monitoring
- delang2020-squeeze-norms-youth
- mosler2017-hip-strength-norms
- heijboer2024-female-hip-norms
- bahr2016-screening
- haroy2019-copenhagen-adductor
- ishoi2016-copenhagen-rct
- haroy2017-copenhagen-fifa11
- delang2021-groin-screening-commentary
- schoffl2021-youth-groin-pain-cohort
