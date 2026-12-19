# Isometric hamstring 90:90 (HAM)

> Library: tests · id `hamstring` · researched 2026-12-19 · 28 sources · staff review: pending

## Summary
Lying on the back with hip and knee at 90°, the athlete pulls the heel down and back against a strap on the inline load cell, each leg. It measures isometric knee-flexor/hip-extensor force. It is quick and reliable (between-session CV about 3–9%) ([Sundh 2026b](/philosophy/sources#sundh2026-hamstring-assessment-ma), [McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain)); in youth players a change of **about 14%** is needed to be sure it is real ([Wollin 2016](/philosophy/sources#wollin2016-hamstring-dynamometry-youth)). It drops after matches and recovers in 48–72 h, so it is best used to **monitor** ([Wollin 2017](/philosophy/sources#wollin2017-match-hamstring-youth), [Matinlauri 2019](/philosophy/sources#matinlauri2019-9090-fatigue)). It is **not** a proven predictor of first hamstring strain, and Nordic-device cut-offs (256–337 N) do **not** transfer to it. TSP's 3.3–4.7 N/kg band is the spread of adult male soccer *means* on force plates ([Fahey 2026b](/philosophy/sources#fahey2026-posterior-chain-review)), not a junior norm.

## 1. What it measures and why TSP uses it
- Peak isometric force of the posterior chain (mainly hamstrings) with hip and knee flexed to 90°. A supine heel-on-force-plate version was reliable and picked up match-induced fatigue in professional footballers ([McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain)). The 90-90 is the most common of five force-plate variants (90-90, 30-30, 90-20 and hip extension) ([Fahey 2026b](/philosophy/sources#fahey2026-posterior-chain-review)).
- Why TSP uses it:
  - Hamstring strain is the top injury in the AFL ([AFL 2024](/philosophy/sources#afl2023-injury-report)) and in sprinters ([Edouard 2022](/philosophy/sources#edouard2022)).
  - Knee-flexion isometric strength stays lower for up to three seasons after a hamstring strain in AF players (−44.8 N), while hip-extension strength does not ([Charlton 2018](/philosophy/sources#charlton2018-af-knee-flexion-hsi)).
  - Post-match isometric monitoring (act when a drop exceeds the test's MDC) went with a 20% lower hamstring injury burden in an Australian pro soccer club (before–after, not randomised) ([Adams 2024](/philosophy/sources#adams2024-secondary-prevention-aleague)). Confidence: **emerging**.
- The [Aussie rules philosophy](/philosophy/aussie-rules) already says: use the 90:90 at 48–72 h after games as a recovery check, and use hamstring strength to flag, not predict.

## 2. TSP protocol
*(practice, built on [McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain), [Matinlauri 2019](/philosophy/sources#matinlauri2019-9090-fatigue), [Fahey 2026b](/philosophy/sources#fahey2026-posterior-chain-review))*
- **Equipment:** inline pull load cell. Athlete supine, test hip and knee at 90° (goniometer), strap around the ankle just above the heel, load cell anchored on the floor beyond the foot so the line of pull is in line with the shin. Other leg straight on the floor. Arms across the chest.
- **Difference from published tests:** published 90-90 tests have the heel pushing **down onto a force plate** ([McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain), [Fahey 2026b](/philosophy/sources#fahey2026-posterior-chain-review)). TSP pulls on a strap. The action is similar, but strap position and the line of pull change the lever and so the force. TSP values and plate norms are not interchangeable until checked side by side.
- **Warm-up:** 2–3 submaximal efforts at about 50% and 80%.
- **Trials:** 3 maximal 3–5 s efforts per leg, ~30–60 s rest, alternating; best counts. Published: 3-s maximal efforts ([McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain)).
- **Cue:** "drive your heel down and towards your bum as hard as you can"; hips stay on the floor.
- **Valid trial:** pelvis does not lift, knee angle does not open, no cramp, pain ≤2/10. Stop if there is sharp posterior-thigh pain and refer *(practice)*.
- **What TSP stores:** `ham_L` / `ham_R` = peak pull × 9.81 ÷ body mass (N/kg) and `ham_asym` = (L − R)/max × 100.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Hip and knee angle (30° vs 90° knee give different force and asymmetry) | 90°/90° by goniometer every time ([McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain), [Ripley 2025](/philosophy/sources#ripley2025-isohamstring-norms)). |
| Strap position and anchor | Same landmark above the heel; anchor at the same distance; record it. |
| Pelvis lift / using the other leg | Other leg flat, hands across chest; repeat trials with pelvis lift. |
| Recent match or sprint session | Strength is still down 24–72 h after matches (pooled g −0.98 at 24 h, −0.50 at 48 h, −0.47 at 72 h) ([Sundh 2026b](/philosophy/sources#sundh2026-hamstring-assessment-ma)). Baseline tests ≥72 h after a game; monitoring tests at a fixed time after games (e.g. 48 h). |
| Congested fixtures | A second match before full recovery drops strength again ([Wollin 2018](/philosophy/sources#wollin2018-congestion-hamstring)). Note fixtures on the report. |
| Pain on testing | Record pain 0–10; pain rose post-match with the strength drop ([Wollin 2017](/philosophy/sources#wollin2017-match-hamstring-youth)). |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| 90:90 peak force, between sessions (review) | Mostly footballers | 0.75–0.95 | 2.8–8.9 | – | – | [Sundh 2026b](/philosophy/sources#sundh2026-hamstring-assessment-ma) |
| 90:90 peak force, within session (review) | Mostly footballers | 0.90–0.91 | 1.9–5.1 | – | – | [Sundh 2026b](/philosophy/sources#sundh2026-hamstring-assessment-ma) |
| Supine, heel on plate, knee 90°, 1 week apart | 29 pro footballers | 0.95 | 4.3–5.4 | – | – | [McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain) |
| Same, knee 30° | 29 pro footballers | 0.86–0.93 | 4.8–6.3 | – | – | [McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain) |
| Externally fixed dynamometer, between weeks | 16 elite youth footballers, 16.8 y | 0.86 | – | SEM 5.0% | **MDC 14.0%** | [Wollin 2016](/philosophy/sources#wollin2016-hamstring-dynamometry-youth) |
| Same, between testers | 16 elite youth footballers | 0.87 | – | SEM 4.7% | MDC 12.9% | [Wollin 2016](/philosophy/sources#wollin2016-hamstring-dynamometry-youth) |
| Normal between-limb difference, isometric | Pooled | – | – | – | ≈4.9% | [Sundh 2026b](/philosophy/sources#sundh2026-hamstring-assessment-ma) |

**TSP rule:** a change in `ham_L` or `ham_R` **bigger than 14%** counts as real for juniors ([Wollin 2016](/philosophy/sources#wollin2016-hamstring-dynamometry-youth)); **10%** for experienced adults on the same tester (about 2 × CV 5% ([McCall 2015](/philosophy/sources#mccall2015-isometric-posterior-chain))) *(practice)*. Post-match: a drop beyond that threshold at 48 h is a reason to modify high-speed running and recheck, as in [Adams 2024](/philosophy/sources#adams2024-secondary-prevention-aleague). `ham_asym` up to ~5% is normal ([Sundh 2026b](/philosophy/sources#sundh2026-hamstring-assessment-ma)).

## 5. Norms
| Group | Value | Device / position | Source |
|---|---|---|---|
| Male soccer players (range of study means) | 3.3–4.7 N/kg | 90-90, heel on force plate | [Fahey 2026b](/philosophy/sources#fahey2026-posterior-chain-review) |
| Female soccer players (range of study means) | 2.9–3.4 N/kg | 90-90, force plate | [Fahey 2026b](/philosophy/sources#fahey2026-posterior-chain-review) |
| Male / female soccer, 30-30 | 3.0–3.1 / 2.5 N/kg | 30-30, force plate | [Fahey 2026b](/philosophy/sources#fahey2026-posterior-chain-review) |
| 142 pro male soccer players | relative force did not differ by position; values not seen | 30° and 90° hip | [Ripley 2025](/philosophy/sources#ripley2025-isohamstring-norms) |
| Semi-pro male soccer | ≈264–278 N before match play | supine 90:90 | [Matinlauri 2019](/philosophy/sources#matinlauri2019-9090-fatigue) |

- **TSP band 3.3–4.7 N/kg ("Published · soccer")** is the range of adult male soccer study *means* from force plates, not the spread of individual athletes. It should not be read as "below 3.3 = low" for juniors, girls or a load-cell strap test. For women and girls, the published means are 2.9–3.4 N/kg ([Fahey 2026b](/philosophy/sources#fahey2026-posterior-chain-review)).
- **No published norms were found for juniors (under 16), Australian footballers, sprinters or netballers** on the 90:90 isometric test, nor for any pull-only load-cell version.

### Why Nordic-device cut-offs do not transfer
- The AFL cut-offs (<256 N early pre-season, RR 2.7; ≤279 N late pre-season, RR 4.3) ([Opar 2015](/philosophy/sources#opar2015-nordbord-afl)) and the soccer cut-off (<337 N, RR 4.4) ([Timmins 2016](/philosophy/sources#timmins2016)) are **eccentric** forces measured **at the ankle on a Nordic device**, with the hip extended and the knee lengthening.
- The 90:90 is **isometric**, with the hip flexed and knee at 90°: different contraction, muscle length and lever, and TSP reports N/kg not N. Different knee-flexor tests disagree even in the same people: after ACL surgery, limb symmetry was 98% on an isokinetic test but about 44 points lower on a prone isometric test, and NordBord and isometric tests differed again ([Högberg 2026](/philosophy/sources#hogberg2026-knee-flexion-lsi-tests)). Confidence: **moderate**.
- The Nordic cut-offs themselves are weak: a meta-analysis of six cohorts found pre-season Nordic strength gave "limited information" about future injury ([Opar 2021](/philosophy/sources#opar2021-nhe-strength-ma)), and large-cohort isokinetic strength deficits were only weak risk factors that cannot pick the individual ([van Dyk 2016](/philosophy/sources#vandyk2016-isokinetic-weak-risk)).
- Nordic youth values (e.g. 4.5–4.7 N/kg from U14 to U18 on the NordBord ([Jeanguyot 2023](/philosophy/sources#jeanguyot2023-youth-nordic-norms))) happen to sit in the same numeric range as 90:90 N/kg, but they measure a different thing. **Do not compare them.**

## 6. Juniors and growth
- Reliable in elite youth footballers aged 16–17 (MDC 13–14%) ([Wollin 2016](/philosophy/sources#wollin2016-hamstring-dynamometry-youth)); youth players lost isometric hamstring strength after matches and recovered by 48–72 h ([Wollin 2017](/philosophy/sources#wollin2017-match-hamstring-youth)), and lost it again in congested weeks ([Wollin 2018](/philosophy/sources#wollin2018-congestion-hamstring)).
- In girls, hamstring strength relative to quadriceps falls through puberty ([Quatman-Yates 2013](/philosophy/sources#quatmanyates2013-maturation-strength)) – a reason to train hamstrings in girls around PHV.
- No data under 15 years. In a growth spurt, compare with the athlete's own previous score and track absolute N as well *(practice)*.
- Hamstring programs work in juniors: Nordic training raised relative eccentric strength in pre- and post-PHV boys ([Drury 2020](/philosophy/sources#drury2020-nhe-maturation)).

## 7. Interpreting the result
- **Older age and a previous hamstring strain are the strongest risk factors** ([Green 2020](/philosophy/sources#green2020-hamstring-risk-factors)). Strength scores add little to that for an individual ([van Dyk 2016](/philosophy/sources#vandyk2016-isokinetic-weak-risk), [Opar 2021](/philosophy/sources#opar2021-nhe-strength-ma)).
- **Low on both sides:** a training priority, not a diagnosis. Stronger hip/trunk extensors went with fewer hamstring injuries in AFL and NRL players (OR 0.55 for maximum strength) ([Hajek 2024](/philosophy/sources#hajek2024-afl-nrl-hip-trunk-strength)) *(different test; supportive)*.
- **One side lower:** under ~5% is normal ([Sundh 2026b](/philosophy/sources#sundh2026-hamstring-assessment-ma)). A bigger, repeatable deficit on a previously injured side fits the persistent deficits seen after hamstring strain ([Charlton 2018](/philosophy/sources#charlton2018-af-knee-flexion-hsi)); train it and tell the physio. Asymmetry alone does not predict injury ([Guan 2022](/philosophy/sources#guan2022-asymmetry-injury), [Opar 2015](/philosophy/sources#opar2015-nordbord-afl)).
- **Drop after games:** expected for 24–72 h ([Sundh 2026b](/philosophy/sources#sundh2026-hamstring-assessment-ma)); a drop above the real-change threshold at 48 h → lighter high-speed running and retest *(practice)* ([Adams 2024](/philosophy/sources#adams2024-secondary-prevention-aleague)).
- Pair with: sprint and flying 20 m (exposure), Nordic work done in training, CMJ.

## 8. What to train when it is low
- Nordic hamstring exercise as the base: programs including it halve hamstring injuries in mostly male soccer ([van Dyk 2019](/philosophy/sources#vandyk2019-nordic)).
- Long-length eccentric work lengthens biceps femoris fascicles ([Guex 2016](/philosophy/sources#guex2016)); in AF players both Nordic and isometric training lengthened fascicles and raised eccentric strength, but only the Nordic group sprinted faster, and isometric strength fell in both over the season ([Timmins 2024](/philosophy/sources#timmins2024-af-iso-vs-nhe)).
- Isometric hip extension raised isometric knee-flexion torque (+10%) but not fascicle length ([Carmichael 2022](/philosophy/sources#carmichael2022-iso-vs-ecc-hipext)). Long-lever isometrics plus a smaller eccentric dose gave similar sprint gains to more eccentric work ([Sundh 2026](/philosophy/sources#sundh2026-long-lever-isometric)).
- Regular sprinting ≥1×/week ([/philosophy/aussie-rules](/philosophy/aussie-rules), [/philosophy/sprinting](/philosophy/sprinting)).

## 9. Gaps and open questions
- No prospective study found that links a 90:90 isometric score to first hamstring strain.
- No junior, female youth or AF norms; no norms for a strap-and-load-cell version.
- TSP's strap rig vs a heel-on-plate 90-90 has not been compared; do 10 athletes on both *(practice)*.
- The individual values in Ripley 2025 were not seen.

## Numbers for the report
```json
{
  "ham_L": {"cv_pct": 5.0, "swc_pct": null, "real_change_pct": 14, "real_change_pct_adult": 10, "source": "wollin2016-hamstring-dynamometry-youth; mccall2015-isometric-posterior-chain"},
  "ham_R": {"cv_pct": 5.0, "swc_pct": null, "real_change_pct": 14, "real_change_pct_adult": 10, "source": "wollin2016-hamstring-dynamometry-youth; mccall2015-isometric-posterior-chain"},
  "ham_asym": {"normal_asym_pct": 4.9, "real_change_pct_points": null, "source": "sundh2026-hamstring-assessment-ma"},
  "norm_n_per_kg_9090": {"adult_male_soccer_means": [3.3, 4.7], "adult_female_soccer_means": [2.9, 3.4], "device": "force plate, heel", "source": "fahey2026-posterior-chain-review"}
}
```

## Sources
- sundh2026-hamstring-assessment-ma
- fahey2026-posterior-chain-review
- mccall2015-isometric-posterior-chain
- wollin2016-hamstring-dynamometry-youth
- wollin2017-match-hamstring-youth
- wollin2018-congestion-hamstring
- matinlauri2019-9090-fatigue
- ripley2025-isohamstring-norms
- charlton2018-af-knee-flexion-hsi
- adams2024-secondary-prevention-aleague
- hajek2024-afl-nrl-hip-trunk-strength
- afl2023-injury-report
- edouard2022
- opar2015-nordbord-afl
- opar2021-nhe-strength-ma
- timmins2016
- vandyk2016-isokinetic-weak-risk
- hogberg2026-knee-flexion-lsi-tests
- jeanguyot2023-youth-nordic-norms
- green2020-hamstring-risk-factors
- guan2022-asymmetry-injury
- quatmanyates2013-maturation-strength
- drury2020-nhe-maturation
- vandyk2019-nordic
- guex2016
- timmins2024-af-iso-vs-nhe
- carmichael2022-iso-vs-ecc-hipext
- sundh2026-long-lever-isometric
