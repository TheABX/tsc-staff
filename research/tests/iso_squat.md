# Isometric squat (ISQ)

> Library: tests · id `iso_squat` · researched 2026-12-19 · 15 sources · staff review: pending

## Summary
The isometric squat measures maximal leg drive against a fixed bar, with each foot on its own Fight Tech plate so the left–right share can be read. Peak force is reliable (CV about 4–9% between days) ([Lynch 2021](/philosophy/sources#lynch2021-isq-reliability), [Kadlec 2021](/philosophy/sources#kadlec2021-af-women-isq)), but athletes need 2–3 practice sessions before scores settle ([Drake 2018](/philosophy/sources#drake2018-isq-sdd), [McGoldrick 2023](/philosophy/sources#mcgoldrick2023-isq-youth-soccer), [Kite 2026](/philosophy/sources#kite2026-isq-familiarisation)). Treat a change of **≥11%** as real ([Drake 2018](/philosophy/sources#drake2018-isq-sdd)). Peak force overlaps strongly with the IMTP (74% shared variance) but early force does not ([James 2025](/philosophy/sources#james2025-isq-vs-imtp)). **No usable published norms in ×BW were found**, so TSP's Hyrox "Baseline" approach (compare with self) is right.

## 1. What it measures and why TSP uses it
- Maximal isometric force from a squat position, without grip or a long lever on the back as limits. Peak force at 90° knee related to 1RM back squat (r = 0.86) and at 120° to 1RM partial squat (r = 0.79) ([Bazyler 2015](/philosophy/sources#bazyler2015-isq-angles)). Confidence: **moderate**.
- Compared with the IMTP at the same joint angles, athletes produced more peak force and impulse in the isometric squat; the difference was significant in women but not men ([Brady 2018](/philosophy/sources#brady2018-imtp-vs-isq)). It may show "true" leg strength better, especially in women.
- The IMTP uses the hamstrings more; the isometric squat is more quadriceps-driven ([James 2025](/philosophy/sources#james2025-isq-vs-imtp)).
- TSP uses it in the Hyrox battery (`lib/sports.ts`): leg drive for the sled push and wall balls, plus left–right share (`isq_asym`).

## 2. TSP protocol
*(practice, built on the sources below)*
- **Equipment:** bar fixed to the force-plate rig with the inline load cell or strap; one foot on each Fight Tech plate.
- **Position:** choose one knee angle and keep it. 90° relates best to full-squat strength; 120–140° gives higher, more reliable force ([Bazyler 2015](/philosophy/sources#bazyler2015-isq-angles), [Lynch 2021](/philosophy/sources#lynch2021-isq-reliability)). TSP default: **knee 120°**, trunk upright, bar on the upper back, feet hip-width. Record bar height and foot marks.
- **Familiarisation:** 2 sessions in youth soccer ([McGoldrick 2023](/philosophy/sources#mcgoldrick2023-isq-youth-soccer)); 3 sessions in adults ([Drake 2018](/philosophy/sources#drake2018-isq-sdd), [Kite 2026](/philosophy/sources#kite2026-isq-familiarisation)). Treat the first one or two tests as practice for anyone new to heavy squatting.
- **Warm-up and trials:** submaximal efforts at about 50/75/90%, then 3 maximal 3–5 s pushes, 1–2 min rest. Repeat if the best two differ by >10%.
- **Cue:** "push the floor away as hard and fast as you can".
- **What TSP stores:** `isq_rel` = peak ÷ body mass (×BW) and `isq_pf` (N) from `addIsoPeak`; `isq_L`/`isq_R` and `isq_asym` when the capture has left and right channels.
- **Check the force definition** *(practice)*: if the peak comes from the plates it includes body weight (gross); if it comes from the load cell it is the push only (net). The code does not add or remove body weight for this test, so a plate-based and a load-cell-based `isq_rel` differ by about 1 ×BW. Always capture from the same source and label it.
- **Safety:** no load on a sore back; juniors only after they can squat well with a bar *(practice)*.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Knee angle | Same angle each time (goniometer). Peak force and its reliability change with angle (CV 7.5% at 120°, 9.2% at 90°, 9.6% at 65°) ([Lynch 2021](/philosophy/sources#lynch2021-isq-reliability)). |
| Familiarity | Practice sessions first; scores rose over the first 2–3 sessions ([Kite 2026](/philosophy/sources#kite2026-isq-familiarisation), [McGoldrick 2023](/philosophy/sources#mcgoldrick2023-isq-youth-soccer)). |
| Bar position / trunk angle | Same bar height and upright trunk ([Kadlec 2021](/philosophy/sources#kadlec2021-af-women-isq) used a vertical trunk). |
| Force source (plate vs load cell) | Same source every time (section 2). |
| Fatigue | Test before conditioning, ≥48 h after heavy legs *(practice)*. |
| Body-mass change | Report N as well as ×BW *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| Peak force, 120° knee, between days | 59 men | 0.96 | 7.5 | – | – | [Lynch 2021](/philosophy/sources#lynch2021-isq-reliability) |
| Peak force, 90° knee, between days | 59 men | 0.92 | 9.2 | – | – | [Lynch 2021](/philosophy/sources#lynch2021-isq-reliability) |
| Peak force, 140° knee, between days | 24 sub-elite female AF players | 0.95 | 4.1 | – | – | [Kadlec 2021](/philosophy/sources#kadlec2021-af-women-isq) |
| Peak / relative peak force, between days | 31 academy soccer boys, 13 y | ≥0.75 | ≤10 | – | – | [McGoldrick 2023](/philosophy/sources#mcgoldrick2023-isq-youth-soccer) |
| Peak / relative force | 36 strength-trained adults | high | – | – | SDD 11% | [Drake 2018](/philosophy/sources#drake2018-isq-sdd) |
| Peak force, RFD 0–200/250 ms, impulse | 26 athletes (within day) | ≥0.86 | ≤9.4 | – | – | [Brady 2018](/philosophy/sources#brady2018-imtp-vs-isq) |
| Belt squat peak force, between days | 21 strength-trained adults | ≥0.96 | ≤5.3 | – | – | [Giuliano 2025](/philosophy/sources#giuliano2025-imtp-belt-squat-reliability) |
| RFD (any window) | Youth soccer | not acceptable | >10 | – | – | [McGoldrick 2023](/philosophy/sources#mcgoldrick2023-isq-youth-soccer) |
| Asymmetry of peak force (single-leg isometric squat) | 28 recreational athletes | – | – | mean asymmetry 8.4–9.0%; same "weaker" side in both sessions kappa 0.64 | – | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |

**TSP rule:** a change in `isq_rel` or `isq_pf` **bigger than 11%** counts as real ([Drake 2018](/philosophy/sources#drake2018-isq-sdd)), once the athlete is familiar with the test. For `isq_asym`, treat differences up to about 10% as normal variation and only act if the same side is lower on two tests in a row *(practice)* ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability), [Parkinson 2021](/philosophy/sources#parkinson2021-asymmetry-thresholds)).

## 5. Norms
- **No published relative (×BW) isometric squat norms by age, sex or sport were found** that use a position and force definition matching TSP. Studies use different knee angles, belts vs bars, and gross vs net force, and most report only means for small samples ([Brady 2020b](/philosophy/sources#brady2020-imtp-isq-review)).
- Descriptive only: peak force at the same angles was higher than IMTP peak force in women ([Brady 2018](/philosophy/sources#brady2018-imtp-vs-isq)).
- TSP's Hyrox benchmark (`isq_rel`, "Baseline", no band) agrees with the evidence: compare each athlete with their own baseline.

## 6. Juniors and growth
- Youth soccer boys (13 y, about 93% of adult height) gave reliable peak force after two familiarisation sessions; RFD was not reliable ([McGoldrick 2023](/philosophy/sources#mcgoldrick2023-isq-youth-soccer)).
- No isometric squat data were found for pre-PHV children or for girls under 16.
- In a growth spurt, relative strength may stall as in the IMTP ([Morris 2020](/philosophy/sources#morris2020-imtp-youth-soccer-maturity)) *(by analogy)*. Use the IMTP rather than a loaded squat test for juniors who cannot yet squat well *(practice)*.

## 7. Interpreting the result
- **Low `isq_rel`:** leg strength is a priority; check the IMTP too. Low ISQ with normal IMTP suggests quadriceps/knee-extensor strength is the limit; the reverse suggests posterior chain or the pulling pattern *(practice)* ([James 2025](/philosophy/sources#james2025-isq-vs-imtp)).
- **Early force:** do not read IMTP early force as ISQ early force or the reverse (shared variance 27–48%) ([James 2025](/philosophy/sources#james2025-isq-vs-imtp)).
- **Asymmetry:** fixed 10–15% cut-offs have weak origins ([Parkinson 2021](/philosophy/sources#parkinson2021-asymmetry-thresholds)), and asymmetry has not been shown to predict injury ([Guan 2022](/philosophy/sources#guan2022-asymmetry-injury)). A persistent one-sided deficit is still worth single-leg work *(practice)*; confirm with the split squat and SLCMJ.

## 8. What to train when it is low
- Heavy bilateral squats and leg press, plus isometric squat holds at long muscle lengths ([Oranchuk 2019](/philosophy/sources#oranchuk2019-isometric-review)). See [/philosophy/general](/philosophy/general).
- One-sided deficit: split squats and rear-foot-elevated split squats with the weaker side first *(practice)*.

## 9. Gaps and open questions
- No norms in ×BW for any TSP sport or age group.
- TSP must decide and document whether `isq_rel` is gross (plates) or net (load cell).
- How the Fight Tech plates split force left/right in a fixed-bar squat has not been checked.
- Reliability of `isq_asym` between sessions is not known for the bilateral test (only single-leg data).

## Numbers for the report
```json
{
  "isq_rel": {"cv_pct": 7.5, "swc_pct": null, "real_change_pct": 11, "source": "lynch2021-isq-reliability; drake2018-isq-sdd"},
  "isq_pf": {"cv_pct": 7.5, "swc_pct": null, "real_change_pct": 11, "source": "lynch2021-isq-reliability; drake2018-isq-sdd"},
  "isq_asym": {"typical_asym_pct": 8.4, "real_change_pct_points": null, "source": "bishop2019-unilateral-asymmetry-reliability"}
}
```

## Sources
- lynch2021-isq-reliability
- kadlec2021-af-women-isq
- drake2018-isq-sdd
- mcgoldrick2023-isq-youth-soccer
- kite2026-isq-familiarisation
- bazyler2015-isq-angles
- brady2018-imtp-vs-isq
- brady2020-imtp-isq-review
- james2025-isq-vs-imtp
- giuliano2025-imtp-belt-squat-reliability
- bishop2019-unilateral-asymmetry-reliability
- parkinson2021-asymmetry-thresholds
- guan2022-asymmetry-injury
- morris2020-imtp-youth-soccer-maturity
- oranchuk2019-isometric-review
