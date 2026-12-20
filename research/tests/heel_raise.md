# Single-leg heel-raise endurance (HRE) – proposed

> Library: tests · id `heel_raise` · researched 2026-12-19 · 14 sources · staff review: pending

*Proposed test: not in `lib/sports.ts` yet. Code `HRE` and the metric keys below are suggestions.*

## Summary
Single-leg heel raises to fatigue, in time with a metronome, each leg: a cheap test of calf strength-endurance used in calf-strain and Achilles return to running. Healthy adults do a **median of about 24–25** ([Visser 2025](/philosophy/sources#visser2025-heel-rise-norms)) and healthy 10–17-year-olds about **26** ([Hébert-Losier 2025a](/philosophy/sources#hebertlosier2025-calf-raise-children)), so the popular return-to-run target of **≥30 reps with ≤10% asymmetry** ([Green 2022](/philosophy/sources#green2022-calf-expert-practice), expert opinion) is an *athlete* target above the healthy-population average. The test is consistent at group level (ICC ≈1.0) but an individual's score can move **±6 reps between days** ([Hébert-Losier 2017](/philosophy/sources#hebertlosier2017-heel-rise-norms)) — wider than a 10% gap (≈3 reps). Cadence and foot position change the result ([Hébert-Losier 2025b](/philosophy/sources#hebertlosier2025-calf-raise-cadence), [Hébert-Losier 2024](/philosophy/sources#hebertlosier2024-calf-raise-foot-position)), so TSP must fix both. People with Achilles tendinopathy do about **10 fewer reps** ([Ferreira 2025](/philosophy/sources#ferreira2025-achilles-impairments-ma)). Use it alongside the isometric [soleus push](/philosophy/library/tests/soleus) and [10/5 hops](/philosophy/library/tests/hops), not alone.

## 1. What it measures and why TSP uses it
- Calf (gastrocnemius + soleus) strength-endurance through full plantar-flexion range against body weight. Plantar-flexion endurance is clearly lower in Achilles tendinopathy (−10.5 reps, 95% CI 7.2–13.8; low–moderate certainty) ([Ferreira 2025](/philosophy/sources#ferreira2025-achilles-impairments-ma)), and the deficit is mostly soleus and often on both legs ([O'Neill 2019](/philosophy/sources#oneill2019-achilles-soleus)).
- It is the standard clinical heel-rise endurance test for Achilles tendinopathy (30/min to fatigue, LSI = injured ÷ uninjured × 100) ([Silbernagel 2020](/philosophy/sources#silbernagel2020-achilles-concepts)) and a return-to-play check after calf strain ([Green 2022](/philosophy/sources#green2022-calf-expert-practice)).
- **What it adds to TSP's battery:** SOL measures maximal isometric force; HRE measures repeated work through range. Isometric deficits are often absent in Achilles tendinopathy while endurance deficits show ([Achilles card](/philosophy/library/injuries/achilles-tendinopathy)).
- **Use at TSP:** (1) return to running after calf strain or Achilles pain, with the clinician ([calf strain](/philosophy/library/injuries/calf-strain), [Achilles tendinopathy](/philosophy/library/injuries/achilles-tendinopathy)); (2) a baseline in runners (middle distance, sprinting) and AFL/soccer players so there is a pre-injury number *(practice)*.

## 2. TSP protocol
**Equipment and TSP's kit**
- **Needed:** a 10° incline wedge (or flat floor – choose one and keep it), a metronome at **60 beats/min** (up on one beat, down on the next = 30 reps/min), a wall for fingertip balance. All cheap; nothing TSP has now is required.
- **Optional:** the Calf Raise smartphone app, which also records height, total work and displacement; valid against 3D motion and force plates (CV ≤6.6%) and reliable after familiarisation (CV <10%) ([Hébert-Losier 2025c](/philosophy/sources#hebertlosier2025-calf-raise-rugby)).
- **Fight Tech force plates / load cell / VBT / timing gates:** not needed. Standing on a force plate would show rise height and work only if the app records a long continuous trace *(practice: unknown for Fight Tech)*.

**Procedure (from [Silbernagel 2020](/philosophy/sources#silbernagel2020-achilles-concepts), [Hébert-Losier 2017](/philosophy/sources#hebertlosier2017-heel-rise-norms), [Lunsford 1995](/philosophy/sources#lunsford1995-heel-rise-normal))**
- Barefoot (or socks), standing on one leg on the 10° incline, knee straight, other foot off the ground, fingertips on the wall at shoulder height (balance only, no pulling).
- Rise as high as possible and lower fully, one rep every 2 s (60 beats/min).
- Stop when the athlete cannot keep pace, the heel height clearly drops (mark the first rep's height on the wall with a ruler), the knee bends, or they lean/push through the hands. Count full reps only.
- Test the uninjured (or non-dominant) leg first, rest 2–5 min, then the other *(practice)*.
- Record pain 0–10 during and after, and next-morning pain/stiffness for Achilles athletes ([Silbernagel 2020](/philosophy/sources#silbernagel2020-achilles-concepts)).

**What TSP stores (proposed keys)**
- `hre_L`, `hre_R` – reps to fatigue.
- `hre_lsi` – involved ÷ uninvolved × 100 (or lower ÷ higher when neither is injured); `hre_asym` = (L − R)/max × 100 for the usual TSP display.
- Optional with the app: `hre_work_L/R` (J), `hre_height_L/R` (cm).

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Foot position (flat / 10° incline / step) | Changes every outcome: most reps flat, fewest on a step ([Hébert-Losier 2024](/philosophy/sources#hebertlosier2024-calf-raise-foot-position)). Use the 10° incline (matches the adult and child norms ([Hébert-Losier 2017](/philosophy/sources#hebertlosier2017-heel-rise-norms), [Hébert-Losier 2025a](/philosophy/sources#hebertlosier2025-calf-raise-children))). |
| Cadence | 30, 60 and 120 beats/min changed work, height and power (not reps); 60 beats/min gave the most work ([Hébert-Losier 2025b](/philosophy/sources#hebertlosier2025-calf-raise-cadence)). Always 60 beats/min. |
| Stopping rules (height loss, knee bend, hand use) | Written rules, same tester; rise-height mark on the wall *(practice)*. |
| Hand support | Fingertips only *(practice)*. |
| Footwear | Barefoot or socks *(practice)*. |
| Body mass | Higher BMI = fewer reps ([Visser 2025](/philosophy/sources#visser2025-heel-rise-norms), [Hébert-Losier 2025b](/philosophy/sources#hebertlosier2025-calf-raise-cadence)); note weight changes. |
| Recent running / calf training | ≥48 h after hard running or heavy calf work *(practice)*. |
| Familiarisation | Reliability was reported after familiarisation ([Hébert-Losier 2025c](/philosophy/sources#hebertlosier2025-calf-raise-rugby)); give a short practice set (5 reps) on first testing *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest real change | Source |
|---|---|---|---|---|---|---|
| Reps, 10° incline, 1 week apart | 32 adults (from 566) | 1.0 | – | – | 95% LoA −6.2 to +6.5 reps | [Hébert-Losier 2017](/philosophy/sources#hebertlosier2017-heel-rise-norms) |
| Reps, single heel-rise test, between days | ~500 children 8–12 y (India) | 0.70 (test–retest), 0.81 (same day), 0.57 (between raters) | – | SEM 2 reps | MDC 3 reps | [Mishra 2023](/philosophy/sources#mishra2023-heel-rise-children) |
| App outcomes (reps, work, height), after familiarisation | 18 rugby players | ≥0.83 | <10 | – | – | [Hébert-Losier 2025c](/philosophy/sources#hebertlosier2025-calf-raise-rugby) |

**What this means for the 10% asymmetry rule:** at 25–30 reps, 10% is 2.5–3 reps — inside the between-day noise of ±6 reps in adults ([Hébert-Losier 2017](/philosophy/sources#hebertlosier2017-heel-rise-norms)) and equal to the MDC in children ([Mishra 2023](/philosophy/sources#mishra2023-heel-rise-children)). Both legs are tested in the same session, which removes day-to-day variation, but **no study reporting the reliability of the left–right difference itself was found**.

**TSP rule** *(practice, from the above)*:
- `hre_L/R` change over time: **≥6 reps** counts as real in adolescents and adults; **≥3 reps** in under-13s ([Hébert-Losier 2017](/philosophy/sources#hebertlosier2017-heel-rise-norms), [Mishra 2023](/philosophy/sources#mishra2023-heel-rise-children)).
- `hre_lsi`: use **≥90%** for return to running/sport ([Silbernagel 2020](/philosophy/sources#silbernagel2020-achilles-concepts), [Green 2022](/philosophy/sources#green2022-calf-expert-practice)), but when the LSI is 85–95% repeat the test on another day before deciding, and read it with height and pain.

## 5. Norms
| Group | Reps per leg | Set-up | Source |
|---|---|---|---|
| Adults 20–59 y (n = 203) | mean 27.9 (SD 11.1, range 6–70); 25 = lower 99% CI, proposed "normal" | flat, to fatigue | [Lunsford 1995](/philosophy/sources#lunsford1995-heel-rise-normal) |
| Adults 20–81 y (n = 566) | median 24 (men), 21 (women); young active men highest | 10° incline | [Hébert-Losier 2017](/philosophy/sources#hebertlosier2017-heel-rise-norms) |
| Adults, mostly active (n = 500) | median 25 (dominant), 24 (non-dominant); peak height 9.3–9.6 cm; no leg difference | app, 10° incline | [Visser 2025](/philosophy/sources#visser2025-heel-rise-norms) |
| Children 10–17 y (n = 165) | median about 26; peak height 10.1 cm (active children); no leg, sex or maturation difference | app, 10° incline | [Hébert-Losier 2025a](/philosophy/sources#hebertlosier2025-calf-raise-children) |
| Children 8–12 y, India (n ≈ 500) | mean 20.6 ± 4.8 | single heel-rise test | [Mishra 2023](/philosophy/sources#mishra2023-heel-rise-children) |
| Male rugby union (n = 120) | backs 3 reps more than forwards (values by position/level in paper) | app | [Hébert-Losier 2025c](/philosophy/sources#hebertlosier2025-calf-raise-rugby) |
| Adolescent ballet dancers | failing 30 reps: trend to more lower-leg injury (OR 2.71, NS) | – | [Schrefl 2026](/philosophy/sources#schrefl2026-heel-rise-ballet-injury) |

- **The ≥30-rep target** comes from expert clinicians treating calf strains ([Green 2022](/philosophy/sources#green2022-calf-expert-practice)); it was not derived from athlete norms. **No published norms were found for runners, AFL, soccer, netball or basketball players.**
- Practical reading *(practice)*: for a fit field-sport athlete or runner, expect ≥30; for a healthy junior or non-athlete, 20–30 is normal. Compare an injured athlete with their own other leg and their pre-injury score first.

## 6. Juniors and growth
- Healthy 10–17-year-olds did about 26 reps with **no difference by sex or maturation**; total work rose with age, and children with higher BMI did fewer reps ([Hébert-Losier 2025a](/philosophy/sources#hebertlosier2025-calf-raise-children)).
- Reliability in 8–12-year-olds is only moderate between days (ICC 0.70) and poor between raters (0.57) ([Mishra 2023](/philosophy/sources#mishra2023-heel-rise-children)): same tester, clear stopping rules.
- **Heel pain in a 8–14-year-old** is more likely Sever's disease than a calf or Achilles problem: do not test to fatigue through pain; refer ([Sever's card](/philosophy/library/injuries/severs-disease)). Slow heel raises are part of Sever's rehab, and "similar on both sides" is a TSP check before full sport there *(practice)*.
- During a growth spurt, keep calf work but expect reps to dip as mass rises; compare sides rather than the absolute number *(practice)*.

## 7. Interpreting the result
- **Return to running (calf strain):** ≥30 reps at 30/min and ≤10% asymmetry is the expert criterion for the speed-and-power phase ([Green 2022](/philosophy/sources#green2022-calf-expert-practice)); see phases on the [calf strain card](/philosophy/library/injuries/calf-strain).
- **Achilles tendinopathy:** LSI ≥90% before reactive and speed work ([Achilles card](/philosophy/library/injuries/achilles-tendinopathy), [Silbernagel 2020](/philosophy/sources#silbernagel2020-achilles-concepts)). Deficits can be on **both** legs ([O'Neill 2019](/philosophy/sources#oneill2019-achilles-soleus)), so a good LSI with a low absolute score on both sides is not a pass: compare with pre-injury or norms too.
- **Reps fine but rise height falling early** (marked on the wall or from the app): ankle range or strength problem the rep count hides ([Visser 2025](/philosophy/sources#visser2025-heel-rise-norms)) *(practice)*.
- **Low reps, normal SOL:** endurance/through-range capacity is the gap → higher-rep calf work. **Low SOL, normal reps:** maximal strength is the gap → heavy loading *(practice)*.
- **Not an injury predictor on its own** in field sports; no strength factor predicts calf strain ([Green 2017](/philosophy/sources#green2017-calf-strain-risk)); in dancers, failing 30 was only a trend ([Schrefl 2026](/philosophy/sources#schrefl2026-heel-rise-ballet-injury)).
- **Pair with:** SOL (isometric), 10/5 hops (reactive), pain 0–10 and next-morning stiffness.

## 8. What to train when it is low
- [Standing calf raise](/philosophy/library/exercises/standing-calf-raise) and [seated calf raise (soleus)](/philosophy/library/exercises/seated-calf-raise-soleus): single-leg, full range, building from 3 × 15 to weighted sets, plus quick-rebound raises before hopping — the phased program on the [Achilles card](/philosophy/library/injuries/achilles-tendinopathy) ([Silbernagel 2020](/philosophy/sources#silbernagel2020-achilles-concepts)).
- Then [pogo hops](/philosophy/library/exercises/pogo-hops) when reps and LSI are back; 20 pain-free single-leg hops before running ([Green 2022](/philosophy/sources#green2022-calf-expert-practice)).
- Calf work already sits in most TSP programs (e.g. [/philosophy/middle-distance](/philosophy/middle-distance), [/philosophy/aussie-rules](/philosophy/aussie-rules)); a low HRE score raises its priority *(practice)*.

## 9. Gaps and open questions
- No reliability data for the left–right difference (LSI) itself; no athlete (runner, AFL, soccer) norms.
- The ≥30-rep target is expert opinion; no study has validated it for return to running.
- Whether the Fight Tech plates can record a 60-second heel-raise trace (height and work) is unknown.
- TSP should test its own staff/athletes twice a week apart to confirm the ±6-rep noise on its set-up.

## Numbers for the report
Keys are proposed (not yet in `lib/parse.ts` or `lib/sports.ts`).
```json
{
  "hre_L": {"unit": "reps", "icc": 1.0, "loa_reps": 6.3, "real_change_reps": 6, "real_change_reps_under13": 3, "norm_median_adult": 24.5, "norm_median_10_17": 26, "athlete_target": 30, "source": "hebertlosier2017-heel-rise-norms; mishra2023-heel-rise-children; visser2025-heel-rise-norms; hebertlosier2025-calf-raise-children; green2022-calf-expert-practice"},
  "hre_R": {"unit": "reps", "icc": 1.0, "loa_reps": 6.3, "real_change_reps": 6, "real_change_reps_under13": 3, "norm_median_adult": 24.5, "norm_median_10_17": 26, "athlete_target": 30, "source": "hebertlosier2017-heel-rise-norms; mishra2023-heel-rise-children; visser2025-heel-rise-norms; hebertlosier2025-calf-raise-children; green2022-calf-expert-practice"},
  "hre_lsi": {"unit": "%", "pass_from": 90, "retest_band": [85, 95], "note": "LSI reliability not studied; retest band is practice", "source": "silbernagel2020-achilles-concepts; green2022-calf-expert-practice"},
  "hre_asym": {"act_above_pct": 10, "note": "10% ≈ 3 reps, inside between-day noise; confirm on a second day (practice)", "source": "green2022-calf-expert-practice; hebertlosier2017-heel-rise-norms"}
}
```

## Sources
- visser2025-heel-rise-norms
- hebertlosier2025-calf-raise-children
- green2022-calf-expert-practice
- hebertlosier2017-heel-rise-norms
- hebertlosier2025-calf-raise-cadence
- hebertlosier2024-calf-raise-foot-position
- ferreira2025-achilles-impairments-ma
- oneill2019-achilles-soleus
- silbernagel2020-achilles-concepts
- hebertlosier2025-calf-raise-rugby
- lunsford1995-heel-rise-normal
- mishra2023-heel-rise-children
- schrefl2026-heel-rise-ballet-injury
- green2017-calf-strain-risk
