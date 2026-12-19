# Isometric knee extension (KNEE)

> Library: tests · id `knee_ext` · researched 2026-12-19 · 12 sources · staff review: pending

## Summary
A seated, 90° knee-angle push into a strap on the inline load cell measures quadriceps strength of each leg. Per-leg peak force is reliable with a load cell (ICC 0.88–0.99, CV about 7%) ([Zecchin 2026](/philosophy/sources#zecchin2026-loadcell-knee-soccer), [Padulo 2020](/philosophy/sources#padulo2020-isometric-bench-knee)), but the left–right asymmetry is much noisier: about 14 percentage points must change before it is real ([Zöger 2025](/philosophy/sources#zoger2025-knee-asymmetry-reliability)). Its main use is knee-injury return to sport, where quadriceps symmetry under 90% goes with more reinjury ([Grindem 2016](/philosophy/sources#grindem2016-acl-decision-rules)); always compare with the athlete's own pre-injury value where it exists, because the healthy leg also gets weaker ([Wellsandt 2017](/philosophy/sources#wellsandt2017-lsi-overestimate)). Published norms are in N·m/kg, so TSP must record the strap lever arm before any norm can be applied. A low or asymmetric score points to heavy quad strength work (squat, split squat, leg extension) and, after injury, to the treating clinician.

## 1. What it measures and why TSP uses it
- Maximal voluntary isometric quadriceps force of each leg at about 90° of knee flexion.
- Why TSP uses it:
  - **Return from knee/ACL injury.** Quadriceps limb symmetry is part of every major return-to-sport battery: >90% in the Delaware-Oslo rules ([Grindem 2016](/philosophy/sources#grindem2016-acl-decision-rules)), 90% for juniors moving to full sport in the IOC paediatric consensus ([Ardern 2018](/philosophy/sources#ardern2018-ioc-paediatric-acl)), and >80% before return to running in the Aspetar guideline ([Kotsifaki 2023](/philosophy/sources#kotsifaki2023-aspetar-aclr)).
  - **Kicking and landing.** Australian football and netball have high ACL rates, especially in women and girls ([Webster 2021](/philosophy/sources#webster2021-acl-afl-review)); the [Aussie rules philosophy](/philosophy/aussie-rules) lists knee extension among the ACL-related tests used *to target training, not to predict injury*.
- It is in the AFL full profile (`lib/sports.ts`), and the [basketball](/philosophy/basketball) and [cricket](/philosophy/cricket) pages name it for patellar-tendon and front-leg capacity.

## 2. TSP protocol
*(practice, built on the sources below)*
- **Equipment:** the inline pull load cell (one channel, pull only). Athlete seated, back supported, thigh supported, knee at 90° (check with a goniometer), hips strapped or hands holding the seat. Strap just above the ankle; load cell anchored behind the leg so the line of pull is at right angles to the shin. The published load-cell protocols used the same 90° angle and ankle strap ([Zecchin 2026](/philosophy/sources#zecchin2026-loadcell-knee-soccer), [Padulo 2020](/philosophy/sources#padulo2020-isometric-bench-knee), [Oranchuk 2024](/philosophy/sources#oranchuk2024-strain-gauge-knee)).
- **Measure and record the lever arm:** distance from the knee joint line (lateral femoral epicondyle) to the centre of the strap, in m. Without it the result cannot be turned into torque (N·m) and compared with norms *(practice)*.
- **Warm-up/familiarisation:** 5 min bike, then 2 submaximal pushes at about 50% and 80% each leg ([Oranchuk 2024](/philosophy/sources#oranchuk2024-strain-gauge-knee) used a 5 min warm-up and familiarisation).
- **Trials:** 3 maximal 3–5 s pushes per leg, 60 s rest, alternate legs. Published protocols used 2–3 trials of 4–5 s with about 1 min rest ([Zecchin 2026](/philosophy/sources#zecchin2026-loadcell-knee-soccer), [Padulo 2020](/philosophy/sources#padulo2020-isometric-bench-knee)).
- **Valid trial:** slack taken out before the push (a small pre-tension), no hip lift, no strap slip, peak inside the 5 s. Repeat if the best two differ by more than 10% *(practice)*.
- **What the screen shows / what TSP stores:** the load cell reads peak pull in kg-force. The pipeline stores `knee_L` / `knee_R` = peak × 9.81 ÷ body mass, i.e. **N/kg of force at the strap**, not N·m/kg (`lib/parse.ts` addIsoPeak). Force @100/200/300 ms and time to peak are read off the screenshot for the PDF graph.
- **Differences from published work:** most norms come from isokinetic dynamometers reporting torque (N·m) ([Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms)). A low-cost crane-scale load cell gave much higher force than an isokinetic dynamometer in the same players (≈1,076 N vs ≈692 N), so load-cell and dynamometer values are **not interchangeable** ([Zecchin 2026](/philosophy/sources#zecchin2026-loadcell-knee-soccer)). A purpose-built load-cell bench agreed with a Biodex within about 5–6% ([Padulo 2020](/philosophy/sources#padulo2020-isometric-bench-knee)).

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Knee angle (torque changes with angle: mid-range 50–70° is stronger than 90° ([Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms))) | 90° every time, checked with a goniometer. |
| Strap position (changes lever arm and so force) | Same landmark (e.g. 2 finger-widths above the lateral malleolus); record the distance. |
| Line of pull not perpendicular to the shin | Adjust the anchor so the cell is at 90° to the shin; photo the set-up *(practice)*. |
| Hip/trunk movement, seat back angle | Same seat, hips strapped, hands on the seat. |
| Pre-tension (slack) | Remove slack, then a small steady pre-load before "kick" ([Oranchuk 2024](/philosophy/sources#oranchuk2024-strain-gauge-knee) used a fixed pre-tension) |
| Fatigue, prior leg session, knee pain | Test fresh; record any pain (0–10) and stop if pain rises *(practice)*. |
| Body-mass change | Report absolute force as well as N/kg at each retest *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| Peak force, load cell (crane scale) at ankle, 90° | 31 pro U20 male soccer, 17.8 y | 0.91 | 7.2 | SEM 93.9 N (MDC95 260 N ≈ 24% of mean) | – | [Zecchin 2026](/philosophy/sources#zecchin2026-loadcell-knee-soccer) |
| Peak force, load-cell bench, 90° | 17 male football players, 16.5 y | 0.88 (R) – 0.99 (L) | – | – | – | [Padulo 2020](/philosophy/sources#padulo2020-isometric-bench-knee) |
| RFD 20–80%, strain gauge, between days | Adults (cited in) | 0.48–0.88 | 10–24.5 | – | – | [Oranchuk 2024](/philosophy/sources#oranchuk2024-strain-gauge-knee) |
| **Asymmetry**, isometric 100° (dynamometer) | 29 active adults | 0.70 | – | SEM 5.0% | MDC 13.9 percentage points | [Zöger 2025](/philosophy/sources#zoger2025-knee-asymmetry-reliability) |

- The stronger leg swapped between two sessions in 21% of people at one angle and 38% at another ([Zöger 2025](/philosophy/sources#zoger2025-knee-asymmetry-reliability)). One asymmetry reading should not be acted on alone.
- Rate-of-force measures are much noisier than peak force ([Oranchuk 2024](/philosophy/sources#oranchuk2024-strain-gauge-knee)); TSP uses force @100–300 ms for the graph only.
- **TSP rule:** a change in per-leg peak force bigger than **15%** (≈ 2 × CV 7.2% ([Zecchin 2026](/philosophy/sources#zecchin2026-loadcell-knee-soccer))) counts as real. A change in `knee_asym` must exceed **14 percentage points** ([Zöger 2025](/philosophy/sources#zoger2025-knee-asymmetry-reliability)) to count as real. Averaging the best two trials should lower noise *(practice)*.

## 5. Norms
**Unit warning.** Norms below are torque per kg (N·m/kg). TSP's `knee_L/R` is force per kg at the strap (N/kg). Convert: N·m/kg = N/kg × lever arm (m). Example *(practice arithmetic)*: with a 0.35 m lever arm, 2.78 N·m/kg ≈ 7.9 N/kg.

| Group | Knee angle | Extension torque, N·m/kg (95% CI) | Source |
|---|---|---|---|
| Adult men, non-athletes (3,718 people, 27 studies) | 80–110° | 2.78 (2.50–3.06) | [Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms) |
| Adult women, non-athletes (621, 10 studies) | 80–110° | 2.37 (2.04–2.71) | [Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms) |
| Adult men / women | 50–70° | 3.19 / 2.38 | [Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms) |
| Children, boys / girls (359, 12 studies) | 90° | 1.86 (1.45–2.27) / 1.37 (1.02–1.73) | [Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms) |
| Pro male soccer (isokinetic 60°/s, cited) | – | 3.1–3.3 | [Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms) |

Force at the ankle (not torque), for reference only:
| Group | Device | Peak force | Source |
|---|---|---|---|
| Pro U20 male soccer, 71 kg | Crane-scale load cell / Biodex | ≈1,076 N / ≈692 N (≈15 / ≈10 N/kg, *practice arithmetic*) | [Zecchin 2026](/philosophy/sources#zecchin2026-loadcell-knee-soccer) |
| Male football 16.5 y | Load-cell bench / Biodex | 379–395 N / 403–415 N | [Padulo 2020](/philosophy/sources#padulo2020-isometric-bench-knee) |

- Athlete-specific pooled values exist only in the meta-analysis supplement, and the authors could not build sport-specific norms ([Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms)).
- **No published norm found for** adolescents by age band, for junior or community Australian football, or for any device identical to TSP's pull load cell. The [Aussie rules page](/philosophy/aussie-rules) reached the same conclusion; TSP should build its own database.
- **TSP benchmark check:** `lib/sports.ts` has no `knee_L/R` band, only the shared asymmetry band (`knee_asym` hi 10%, "Common practice"). The evidence supports not scoring absolute values yet. The 10% asymmetry band is *below* the 14-point measurement noise for a single test ([Zöger 2025](/philosophy/sources#zoger2025-knee-asymmetry-reliability)), so treat 10–15% as "retest" rather than "deficit" *(practice)*. Also note the AFL sample report (`lib/samples.ts`) uses knee 3.1/2.9 N/kg; that is well below the ≈10–15 N/kg seen in published ankle-strap force data and below the children's torque norm at any realistic lever arm *(practice arithmetic)*, so the sample figures look too low.

## 6. Juniors and growth
- Body-mass-normalised quad torque in children (1.86 N·m/kg boys, 1.37 girls) is about two-thirds of adult values ([Šarabon 2021](/philosophy/sources#sarabon2021-knee-strength-norms)), so adult bands must never be applied to juniors.
- Reliability in 16-year-old footballers was good to excellent ([Padulo 2020](/philosophy/sources#padulo2020-isometric-bench-knee)); no reliability study in 9–14-year-olds on a load cell was found.
- Growth changes the lever arm (shin length). Re-measure the strap distance every test and compare torque (N·m/kg) across growth, not N/kg at the strap *(practice)*.
- In juniors with knee pain around the growth spurt (Osgood-Schlatter), maximal pushes may be painful; test submaximally or skip and refer to the [development page](/philosophy/development) load rules *(practice)*.
- For junior ACL returns, the IOC consensus uses strength LSI 80% to progress rehab and 90% (higher for some) before full sport ([Ardern 2018](/philosophy/sources#ardern2018-ioc-paediatric-acl)).

## 7. Interpreting the result
- **Low both legs:** general quad weakness. Pair with IMTP (whole-body strength) and single-leg CMJ (power per leg) *(practice)*.
- **Left–right difference:** use `knee_asym` = (L − R)/max × 100. Over 14 points on a single test, or over 10 points on two tests, is a real difference worth training *(practice, from [Zöger 2025](/philosophy/sources#zoger2025-knee-asymmetry-reliability))*. Strength asymmetries do not reliably predict injury in healthy athletes ([Guan 2022](/philosophy/sources#guan2022-asymmetry-injury)); use them to target training.
- **After ACL or knee injury:** quadriceps LSI <90% at return: 33% reinjured vs 12.5% above 90%; each extra point of symmetry cut reinjury risk by about 3% (HR 0.97) ([Grindem 2016](/philosophy/sources#grindem2016-acl-decision-rules)). LSI can hide a problem: at 6 months, 57% met 90% LSI but only 29% met 90% of their *pre-injury* values ([Wellsandt 2017](/philosophy/sources#wellsandt2017-lsi-overestimate)). TSP therefore stores every athlete's healthy baseline so a future injury can be compared with it *(practice)*. TSP checks strength with the treating clinician; it does not clear return to play.
- Pair with: single-leg CMJ, hop-and-stick landing (`landing`), hamstring 90:90 (H:Q balance).

## 8. What to train when it is low
- Heavy, progressive lower-body strength training: free-weight squat patterns, split squats, step-ups; leg-extension machine or Spanish squats isometrics where knee-dominant loading is needed *(practice)*. In youth athletes, resistance training improves strength with a large effect (ES 1.09) ([Lesinski 2016](/philosophy/sources#lesinski2016-rt-youth-athletes-meta)).
- After ACL injury: follow the clinician's phases ([Kotsifaki 2023](/philosophy/sources#kotsifaki2023-aspetar-aclr)).
- Philosophy: [general](/philosophy/general), [development](/philosophy/development) (youth dosing), [Aussie rules](/philosophy/aussie-rules) (ACL prevention). Exercise cards in `research/exercises/` when written.

## 9. Gaps and open questions
- No reliability or norm data for a one-channel pull load cell in 9–15-year-olds.
- No validated conversion between TSP's strap force and dynamometer torque; TSP should test 10 athletes on both if a dynamometer is available.
- Whether rate-of-force (force @100 ms) adds anything for return to sport in juniors is unknown.

## Numbers for the report
```json
{
  "knee_L": {"cv_pct": 7.2, "swc_pct": null, "real_change_pct": 15, "unit_note": "N/kg at strap; multiply by lever arm (m) for N·m/kg", "source": "zecchin2026-loadcell-knee-soccer"},
  "knee_R": {"cv_pct": 7.2, "swc_pct": null, "real_change_pct": 15, "source": "zecchin2026-loadcell-knee-soccer"},
  "knee_asym": {"sem_pct_points": 5.0, "real_change_pct_points": 13.9, "rts_lsi_min_pct": 90, "source": "zoger2025-knee-asymmetry-reliability; grindem2016-acl-decision-rules"},
  "norm_nm_per_kg_90deg": {"adult_male": 2.78, "adult_female": 2.37, "child_male": 1.86, "child_female": 1.37, "source": "sarabon2021-knee-strength-norms"}
}
```

## Sources
- sarabon2021-knee-strength-norms
- zecchin2026-loadcell-knee-soccer
- padulo2020-isometric-bench-knee
- oranchuk2024-strain-gauge-knee
- zoger2025-knee-asymmetry-reliability
- grindem2016-acl-decision-rules
- wellsandt2017-lsi-overestimate
- ardern2018-ioc-paediatric-acl
- kotsifaki2023-aspetar-aclr
- webster2021-acl-afl-review
- guan2022-asymmetry-injury
- lesinski2016-rt-youth-athletes-meta
