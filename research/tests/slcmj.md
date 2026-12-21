# Single-leg countermovement jump (SLCMJ)

> Library: tests · id `slcmj` · researched 2026-12-19 · 13 sources · staff review: pending

## Summary
The single-leg CMJ shows the power of each leg on its own and exposes deficits a two-leg jump hides; after ACL surgery, single-leg vertical jump height can still be only 83% of the other leg when hop distance and strength look symmetrical ([Kotsifaki 2022](/philosophy/sources#kotsifaki2022-sl-jump-aclr)). Each leg's jump height is reliable (CV about 4%) ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability)). The asymmetry number is not: the "weaker" side swaps between sessions in a good share of athletes, and youth athletes average about 11% asymmetry ([Maszczyk 2026](/philosophy/sources#maszczyk2026-youth-asymmetry-meta)). **TSP rule: a change in either leg's height of more than about 8% is real; an asymmetry only counts if it is above about 15% *or* favours the same side on two test days.** Low on one side: single-leg strength and plyometrics for that leg, and refer if it follows an injury.

## 1. What it measures and why TSP uses it
- Vertical power of one leg, including how it absorbs the landing. Running, kicking, cutting and landing are single-leg actions ([Aussie rules](/philosophy/aussie-rules), [sprinting](/philosophy/sprinting), [middle distance](/philosophy/middle-distance)).
- It finds side-to-side gaps the two-leg CMJ can mask, because the stronger leg can carry a two-leg jump. Vertical single-leg jump height and RSI identified knee deficits better than hop distance at return to sport after ACL reconstruction ([Kotsifaki 2022](/philosophy/sources#kotsifaki2022-sl-jump-aclr)).
- In youth team sport, larger SLCMJ asymmetry went with slightly slower 30 m sprint (r = 0.26) and a lower jump on the weaker leg ([Fort-Vanmeerhaeghe 2020](/philosophy/sources#fortvanmeerhaeghe2020-youth-asymmetry-performance)). Across 25 youth studies the link between asymmetry and sprint was small and not significant (r = −0.27) ([Maszczyk 2026](/philosophy/sources#maszczyk2026-youth-asymmetry-meta)).
- In 357 elite boys followed for a season, SLCMJ **landing-force** asymmetry was the most prominent risk factor for non-contact lower-limb injury, but the relationships were weak to moderate and changed with age group ([Read 2018b](/philosophy/sources#read2018-youth-soccer-injury-risk)). Across 28 cohorts, no asymmetry measure could be recommended as an injury predictor ([Guan 2022](/philosophy/sources#guan2022-asymmetry-injury)).

## 2. TSP protocol
*(practice, built on the sources below)*
- **Equipment:** Fight Tech force plates; stand on one plate with the test foot. Zero and weigh as for the CMJ.
- **Position:** hands on hips, free leg held with the knee bent to about 90° and kept still (no swinging). Of four techniques, this one was the most reliable (ICC ≥ 0.80, CV ≤ 13% for most metrics); a swinging free leg jumps higher but by a different strategy ([Staton 2026](/philosophy/sources#staton2026-slcmj-technique)).
- **Warm-up:** after the two-leg CMJ; 2 practice jumps each leg at about 75% *(practice)*.
- **Trials:** 3 good jumps each leg, alternating legs, about 30–60 s rest. Start with the left every time *(practice)*.
- **Valid trial:** take-off and landing on the same plate on the test leg, hands on hips, free leg does not touch the ground or swing. Land and hold 2 s.
- **Record:** best height each leg (`slcmj_L`, `slcmj_R` in `lib/parse.ts`), asymmetry `slcmj_asym` = (L − R) / max × 100. Also note the side of any past injury. For tracking, store the mean of the 3 jumps per leg too: in one study, asymmetry from the best trial vs the average of trials gave similar means ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability)).
- **Differences from published protocols:** many youth studies measure only landing force (Read used a single portable plate that recorded peak vertical force in the first 100 ms of landing) ([Read 2018a](/philosophy/sources#read2018-asymmetry-maturation-soccer)). TSP's main number is jump height; landing force from SLCMJ is a secondary check.

## 3. Keeping it the same every time
| What moves the result | Evidence | TSP rule |
|---|---|---|
| Free-leg and arm swing | Free-leg swing raises height by a different strategy; 90° knee-bend technique most reliable ([Staton 2026](/philosophy/sources#staton2026-slcmj-technique)) | Hands on hips, free knee at 90° and still, every test. |
| Best vs average trial | Asymmetry means similar for best and average ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability)) | Report best; keep the mean for tracking. |
| Asymmetry formula | 12 different formulas in use; values change with the reference limb ([Parkinson 2021](/philosophy/sources#parkinson2021-asymmetry-thresholds)) | Always (L − R) / max × 100, positive = left higher. Never compare with LSI% from a physio without converting. |
| Fatigue | Effect of fatigue on asymmetry is inconsistent across protocols ([Heil 2020](/philosophy/sources#heil2020-fatigue-asymmetry-review)) | Test fresh, after the CMJ and before any fatiguing test. |
| Order of legs | Not quantified | Same order each time *(practice)*. |
| Growth | Asymmetry peaks around PHV ([Maszczyk 2026](/philosophy/sources#maszczyk2026-youth-asymmetry-meta)) | Record maturity offset. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| SLCMJ height, left | Recreational athletes, force plate | 0.82 | 3.7 | – | – | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |
| SLCMJ height, right | Recreational athletes | 0.78 | 4.2 | – | – | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |
| SLCMJ height asymmetry | Recreational athletes | – | – | – | Group mean 7.2% vs 7.1% between sessions; direction agreement Kappa 0.64 | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |

No study gave a typical error for the asymmetry percentage itself. The group mean is stable, but which side is "weaker" changed between sessions often enough that Kappa was only 0.64 ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability)).

**TSP rule:**
- **Each leg's height:** a change bigger than **8%** (≈ 2 × CV 4%) is real.
- **Asymmetry:** no published typical error. Treat an asymmetry as real only if it is **above about 15%** (well above the youth average of ~11% ([Maszczyk 2026](/philosophy/sources#maszczyk2026-youth-asymmetry-meta))) **or** favours the same side on two test days *(practice)*. A change in asymmetry of less than about 8 percentage points is treated as noise *(practice)*.

## 5. Norms
| Group | Value | Source |
|---|---|---|
| Youth athletes 6–18 (25 studies) | SLCMJ asymmetry 10.8% (95% CI 6.7–14.9) | [Maszczyk 2026](/philosophy/sources#maszczyk2026-youth-asymmetry-meta) |
| Recreational adult athletes | SLCMJ height asymmetry 7.1–7.8% | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |
| Men cleared after ACL reconstruction | Single-leg vertical jump LSI 83% (≈ 17% asymmetry) | [Kotsifaki 2022](/philosophy/sources#kotsifaki2022-sl-jump-aclr) |
| South African state netballers (U18–senior) | Single-leg vertical jump 34.8 cm (method differs; not comparable) | [Sinclair 2020](/philosophy/sources#sinclair2020-netball-profile) |
| Elite girls' soccer U11 to U16+ | Height rises with age group; values not in abstract | [Fahey 2026](/philosophy/sources#fahey2026-female-youth-soccer-jumps) |

- **No published force-plate SLCMJ jump-height norm by age and sex was found** for TSP's sports. Build TSP's own.
- **TSP's band:** `slcmj_asym` uses the shared `ASYM` band (hi 10%, "Common practice"). The youth average is already about 11% ([Maszczyk 2026](/philosophy/sources#maszczyk2026-youth-asymmetry-meta)), so a 10% flag will fire on about half of healthy juniors. Fixed 10–15% thresholds trace back mostly to ACL-rehab data and are not validated for healthy athletes ([Parkinson 2021](/philosophy/sources#parkinson2021-asymmetry-thresholds)). Suggest: keep 10% as "look closer", flag at 15% for juniors *(practice)*.

## 6. Juniors and growth
- Average SLCMJ asymmetry in youth is about 11% and peaks around PHV (d = 0.35) ([Maszczyk 2026](/philosophy/sources#maszczyk2026-youth-asymmetry-meta)).
- In elite boys, SLCMJ landing-force asymmetry was higher circa- and post-PHV than pre-PHV (d 0.41–0.43), but overall maturation did not have a large effect; asymmetries seem to be set in childhood ([Read 2018a](/philosophy/sources#read2018-asymmetry-maturation-soccer)).
- Asymmetry as an injury risk factor changed with age group in boys ([Read 2018b](/philosophy/sources#read2018-youth-soccer-injury-risk)).
- Young children often lose balance on one leg *(practice)*: under about 11, use this as a coordination check and practise it before scoring.

## 7. Interpreting the result
- **Both legs low:** a general power issue; pair with CMJ and IMTP.
- **One leg low, no injury history:** check it repeats on a second day before acting ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability)). Pair with the soleus, hamstring and knee-extension tests and the hop-and-stick landing test to find the weak link *(practice)*.
- **One leg low after an injury:** refer back to the treating physio. TSP results support, not replace, the clinician's return-to-play decision ([Kotsifaki 2022](/philosophy/sources#kotsifaki2022-sl-jump-aclr)).
- **Female athletes:** use SLCMJ asymmetry with the landing and knee-extension tests to target ACL-prevention training, not to predict who will get injured ([Aussie rules](/philosophy/aussie-rules)).
- Asymmetry should not be read alone: performance of the weaker leg matters more than the percentage ([Fort-Vanmeerhaeghe 2020](/philosophy/sources#fortvanmeerhaeghe2020-youth-asymmetry-performance)).

## 8. What to train when it is low
- Unilateral strength (split squat, step-up, single-leg RDL) and single-leg plyometrics for the weaker side, while still training both sides *(practice)*.
- Plyometric training improves jump performance in youth at all maturity stages ([Ramirez-Campillo 2023b](/philosophy/sources#ramirezcampillo2023-plyo-maturity-meta)).
- Exercise cards in `research/exercises/` when written (split squat, single-leg hops, step-ups).

## 9. Gaps and open questions
- No study gave a typical error for the SLCMJ asymmetry percentage, so the asymmetry "real change" is practice-based.
- Technique reliability data come from university students ([Staton 2026](/philosophy/sources#staton2026-slcmj-technique)); none were found in juniors.
- No age/sex force-plate norms for single-leg jump height.
- No evidence that reducing asymmetry in healthy juniors lowers injury.

## Numbers for the report
Keys `slcmj_L` and `slcmj_R` are set in `lib/parse.ts` but have no benchmark in `lib/sports.ts`.
```json
{
  "slcmj_L": {"cv_pct": 3.7, "swc_pct": null, "real_change_pct": 8.0, "source": "bishop2019-unilateral-asymmetry-reliability"},
  "slcmj_R": {"cv_pct": 4.2, "swc_pct": null, "real_change_pct": 8.0, "source": "bishop2019-unilateral-asymmetry-reliability"},
  "slcmj_asym": {"cv_pct": null, "swc_pct": null, "real_change_pct": null, "youth_mean_pct": 10.8, "flag_pct_practice": 15, "source": "maszczyk2026-youth-asymmetry-meta; bishop2019-unilateral-asymmetry-reliability"}
}
```

## Sources
- bishop2019-unilateral-asymmetry-reliability
- fahey2026-female-youth-soccer-jumps
- fortvanmeerhaeghe2020-youth-asymmetry-performance
- guan2022-asymmetry-injury
- heil2020-fatigue-asymmetry-review
- kotsifaki2022-sl-jump-aclr
- maszczyk2026-youth-asymmetry-meta
- parkinson2021-asymmetry-thresholds
- ramirezcampillo2023-plyo-maturity-meta
- read2018-asymmetry-maturation-soccer
- read2018-youth-soccer-injury-risk
- sinclair2020-netball-profile
- staton2026-slcmj-technique
