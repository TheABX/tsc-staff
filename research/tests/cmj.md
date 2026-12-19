# Countermovement jump (CMJ)

> Library: tests · id `cmj` · researched 2026-12-19 · 35 sources · staff review: pending

## Summary
The two-leg CMJ on force plates is TSP's main power test and its fatigue/readiness check. Jump height is one of the most repeatable force-plate numbers: typical error about 4% in academy boys and CV about 5% in adolescent girls and adults ([Blanchard 2026](/philosophy/sources#blanchard2026-youth-cmj-snr), [Franklin 2024](/philosophy/sources#franklin2024-female-adolescent-reliability), [Anicic 2023](/philosophy/sources#anicic2023-cmj-what-to-report)). RSI-modified is noisier (CV about 8–9%). **TSP rule: treat a jump-height change of about 8% (roughly 2.5–3 cm) as real, and an RSI-modified change of about 16%.** Smaller changes are noise unless they repeat. TSP's Aussie rules bands (31–41 cm, RSImod 0.41–0.63) match published sub-elite **male** data; they are far too high for women and juniors ([Edwards 2025](/philosophy/sources#edwards2025-afl-cmj-sex-position)). A low score points to strength first, then plyometrics.

## 1. What it measures and why TSP uses it
- Lower-body explosive power using the slow stretch-shortening cycle (countermovement then push). Of seven jump tests, the CMJ loaded highest on the "explosive power" factor (r = 0.87) ([Markovic 2004](/philosophy/sources#markovic2004-sj-cmj-reliability)).
- On force plates it also gives *how* the athlete jumps: RSI-modified (jump height ÷ time to take-off), peak power, peak force, countermovement depth, time to take-off and left–right push-off and landing balance. These "strategy" variables often change more with fatigue than jump height does ([Gathercole 2015](/philosophy/sources#gathercole2015-cmj-alt-fatigue), [Wilkinson 2025](/philosophy/sources#wilkinson2025-aflw-postmatch-cmj)).
- It is the standard neuromuscular fatigue test in team sport ([Alba-Jimenez 2022](/philosophy/sources#albajimenez2022-nm-fatigue), [Claudino 2017](/philosophy/sources#claudino2017-cmj-monitoring)). See also the `cmj_fatigue` card.
- It separates playing levels in junior Australian football: state-representative U16 and U18 players jumped higher and had more peak power than non-state peers ([Edwards 2023](/philosophy/sources#edwards2023-junior-afl-cmj)). Lower-body power at age 12 helped separate boys selected into an AFL academy ([Larkin 2025](/philosophy/sources#larkin2025-afl-u12-talent)).
- Philosophy links: [general §3 and §10.3](/philosophy/general) (plyometrics; CMJ for fatigue), [development](/philosophy/development) (CMJ in every age band's battery), [Aussie rules](/philosophy/aussie-rules), [sprinting](/philosophy/sprinting), [basketball](/philosophy/basketball).

## 2. TSP protocol
*(practice, built on the sources below)*
- **Equipment:** Fight Tech force plates, one foot on each plate so push-off and landing can be split left/right. Zero the plates with nobody on them, then weigh the athlete standing still before each set ([Badby 2025](/philosophy/sources#badby2025-force-plate-monitoring-scoping) found zeroing and weighing are often unreported and vary between studies).
- **Arms:** hands on hips, every test. Hands-on-hips is the condition used in the reliability and norm studies TSP leans on ([Anicic 2023](/philosophy/sources#anicic2023-cmj-what-to-report), [Duenas-Dorado 2026](/philosophy/sources#duenasdorado2026-school-cmj-norms), [Wilkinson 2025](/philosophy/sources#wilkinson2025-aflw-postmatch-cmj)) and is suggested for fatigue/readiness checks ([Heishman 2020](/philosophy/sources#heishman2020-cmj-armswing-reliability)).
- **Depth:** self-selected, "dip and jump as high and fast as you can". Do not cue a set depth; depth itself is a strategy variable worth watching ([Blanchard 2026](/philosophy/sources#blanchard2026-youth-cmj-snr)).
- **Warm-up:** 5–8 min: pulse raiser, dynamic mobility, 3 sub-maximal CMJs at about 50, 75 and 90% *(practice)*.
- **Trials:** 3 maximal jumps, about 60 s apart ([Anicic 2023](/philosophy/sources#anicic2023-cmj-what-to-report)). Add a 4th and 5th if the best two differ by more than about 5% *(practice)*.
- **Valid trial:** still for ≥1 s before the dip (the app's "check the athlete stood still" warning means repeat it), hands stay on hips, legs straight in the air, land on both plates. `lib/parse.ts` flags a trial where impulse jump height and flight-time height differ by more than 3 cm.
- **Record:** `cmj_jh`, `cmj_rsi`, `cmj_wkg`, peak force, time to take-off, depth, push-off and landing asymmetry, number of trials. `lib/parse.ts` currently keeps the **best** jump by height. For monitoring (weekly readiness, before/after blocks) also store the **mean of the best two or three**: average jump height is more sensitive to fatigue and training change than the best jump ([Claudino 2017](/philosophy/sources#claudino2017-cmj-monitoring), [Edwards 2018](/philosophy/sources#edwards2018-bball-fatigue)).
- **Different from published protocols:** combine and talent studies often use a Vertec reach jump with arm swing ([Larkin 2025](/philosophy/sources#larkin2025-afl-u12-talent), [Cripps 2018](/philosophy/sources#cripps2018-af-capacities)). Those heights are 10–25 cm higher than a hands-on-hips force-plate jump and cannot be compared.

## 3. Keeping it the same every time
| What moves the result | Evidence | TSP rule |
|---|---|---|
| Arm swing | Arm swing raises jump height and RSImod and changes some asymmetries ([Heishman 2019](/philosophy/sources#heishman2019-cmj-asymmetry-reliability), [Heishman 2020](/philosophy/sources#heishman2020-cmj-armswing-reliability)) | Hands on hips, always. |
| Best vs average trial | Average more sensitive to change ([Claudino 2017](/philosophy/sources#claudino2017-cmj-monitoring)) | Report best for norms; track mean of best 2–3 for change. |
| Jump-height method | Flight-time and impulse-momentum heights differ; both reliable ([Anicic 2023](/philosophy/sources#anicic2023-cmj-what-to-report)) | Always the Fight Tech impulse value; never mix with mat/app/Vertec numbers. |
| Different force-plate systems / metric definitions | "Peak force" has more than one definition across studies ([Badby 2025](/philosophy/sources#badby2025-force-plate-monitoring-scoping)) | Compare force/power numbers only with Fight Tech data; use jump height and RSImod for published norms. |
| Fatigue from training or games | Jump height down ~4% and RSImod ~7% straight after an AFLW match ([Wilkinson 2025](/philosophy/sources#wilkinson2025-aflw-postmatch-cmj)); CMJ took 48 h to recover after soccer ([Brownstein 2017](/philosophy/sources#brownstein2017-soccer-nm-fatigue)) | Baseline tests ≥48 h after a game or hard legs session. Note the last session. |
| Body mass change | Changes W/kg and relative force | Weigh at every test (plates do this). |
| Instructions, warm-up, time of day | Not quantified in sources read | Same script, warm-up and time of day *(practice)*. |
| Growth | Large (see §6) | Record height and maturity offset with each test. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| Jump height | Academy boys U13–U18, dual plates | 0.92 | – | 3.8–4.0% | – | [Blanchard 2026](/philosophy/sources#blanchard2026-youth-cmj-snr) |
| Jump height | Post-PHV girls ~16 y, Hawkin plates | 0.959 | 4.76 | SEM 1 cm | Smallest detectable difference 13.4% (3 cm) | [Franklin 2024](/philosophy/sources#franklin2024-female-adolescent-reliability) |
| Jump height | Active adults, hands on hips | – | < 5 | – | – | [Anicic 2023](/philosophy/sources#anicic2023-cmj-what-to-report) |
| Jump height | Active men, contact mat | α 0.98 | 2.4–4.6 (all jumps) | – | – | [Markovic 2004](/philosophy/sources#markovic2004-sj-cmj-reliability) |
| Jump height (between days) | Basketball (one study) | – | 12.1 | – | – | [Alba-Jimenez 2022](/philosophy/sources#albajimenez2022-nm-fatigue) |
| RSI-modified | Post-PHV girls | 0.897 | 7.84 | SEM 0.03 | Smallest detectable difference 23.9% | [Franklin 2024](/philosophy/sources#franklin2024-female-adolescent-reliability) |
| RSI-modified | Active adults | – | 8.6 | – | – | [Anicic 2023](/philosophy/sources#anicic2023-cmj-what-to-report) |
| Peak (propulsive) power | Active adults | – | ≤ 4.35 | – | – | [Anicic 2023](/philosophy/sources#anicic2023-cmj-what-to-report) |
| Mean force | Elite Australian Rules | – | 1.08 | below SWC | Only variable with TE < SWC | [Cormack 2008](/philosophy/sources#cormack2008-cmj-reliability-afl) |
| Push-off asymmetry (concentric impulse difference) | College basketball, hands on hips | 0.868 | 6.1 | – | 8.4 N·s (absolute) | [Heishman 2019](/philosophy/sources#heishman2019-cmj-asymmetry-reliability) |
| Landing asymmetry (peak landing force difference) | College basketball | 0.733 | 21.5 | – | 201 N (absolute) | [Heishman 2019](/philosophy/sources#heishman2019-cmj-asymmetry-reliability) |

The smallest worthwhile change for a team-sport test is 0.2 × the between-athlete SD ([Hopkins 2004](/philosophy/sources#hopkins2004-interpret-changes)). For sub-elite male AF players (SD 5.2 cm) that is about 1 cm or 3% ([Edwards 2025](/philosophy/sources#edwards2025-afl-cmj-sex-position)), smaller than the test's noise.

**TSP rule:**
- **Jump height:** a change bigger than **8%** (≈ 2 × the 4% typical error; about 2.5–3 cm for most athletes) counts as real. 4–8% is "possible": confirm on a second test.
- **RSI-modified:** bigger than **16%** (≈ 2 × CV 8%).
- **Peak power W/kg:** bigger than **9%** (≈ 2 × CV 4.35%, adult data).
- **Asymmetry:** push-off asymmetry is fairly stable; landing asymmetry is too noisy to track one test to the next. Only act on a landing asymmetry that repeats on two test days *(practice)*.

## 5. Norms
All values are hands-on-hips force-plate jumps unless stated.

| Group | Jump height (cm) | RSImod | Source |
|---|---|---|---|
| Sub-elite AF men (n = 111) | 36.0 ± 5.2 | 0.52 ± 0.11 | [Edwards 2025](/philosophy/sources#edwards2025-afl-cmj-sex-position) |
| Sub-elite AF women (n = 71) | 25.9 ± 4.2 | 0.39 ± 0.09 | [Edwards 2025](/philosophy/sources#edwards2025-afl-cmj-sex-position) |
| AFLW players, pre-match | 33.2 ± 5.6 | 0.475 ± 0.093 | [Wilkinson 2025](/philosophy/sources#wilkinson2025-aflw-postmatch-cmj) |
| US college athletes, men (10th/50th/90th centile) | – | 0.31 / 0.42 / 0.55 | [Sole 2018](/philosophy/sources#sole2018-rsimod-reference) |
| US college athletes, women | – | 0.20 / 0.31 / 0.43 | [Sole 2018](/philosophy/sources#sole2018-rsimod-reference) |
| Post-PHV girls ~16 y, mixed sports | 24 ± 6 | 0.34 ± 0.09 | [Franklin 2024](/philosophy/sources#franklin2024-female-adolescent-reliability) |
| Elite sprinters (n = 8) | ~41 | – | [He 2025](/philosophy/sources#he2025) |
| Academy soccer boys U16 / U18 / U23 | 33.9 / 36.6 / 41.1 | – | [Sherwood 2021](/philosophy/sources#sherwood2021-academy-soccer) |
| Adolescent netball girls 12–15 (flight-time method) | ~25–26 | – | [Hackett 2024](/philosophy/sources#hackett2024-adolescent-netball) |

**School children (not athletes), ForceDecks, best of 3, mean (cm)** ([Duenas-Dorado 2026](/philosophy/sources#duenasdorado2026-school-cmj-norms)):

| Age | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|
| Girls | 15.5 | 16.7 | 18.3 | 18.7 | 20.2 | 20.3 | 19.6 | 19.8 |
| Boys | 16.8 | 18.3 | 18.3 | 19.6 | 21.9 | 25.8 | 27.5 | 27.0 |

The 5th–95th centile spread is about ±6–10 cm at every age. These are general school children in Mexico; TSP athletes should sit above the median.

**TSP's provisional bands against the evidence:**
- **Aussie rules (`cmj_jh` 31–41 cm, `cmj_rsi` 0.41–0.63, "Published · Aussie rules"):** these are exactly mean ± 1 SD of sub-elite **men** in [Edwards 2025](/philosophy/sources#edwards2025-afl-cmj-sex-position). They are supported for adult men only. For women the same paper gives 21.7–30.1 cm and RSImod 0.30–0.48 (mean ± 1 SD). No published force-plate norms were found for junior or community AF players by age; Vertec values ([Larkin 2025](/philosophy/sources#larkin2025-afl-u12-talent), [Cripps 2018](/philosophy/sources#cripps2018-af-capacities)) do not transfer.
- **Sprinting (35–50 cm, RSImod 0.45–0.70, "Provisional"):** the one elite sprinter sample sat near 41 cm ([He 2025](/philosophy/sources#he2025), n = 8). The RSImod band starts at about the 60th centile and ends above the 90th centile of male college athletes ([Sole 2018](/philosophy/sources#sole2018-rsimod-reference)): plausible for senior male sprinters, too high for juniors and women. No sprinter-specific force-plate norms found.
- **Middle distance (25–35 cm, RSImod 0.30–0.45, "Published · athletes"):** RSImod 0.30–0.45 spans roughly the 10th–60th centile of male college athletes ([Sole 2018](/philosophy/sources#sole2018-rsimod-reference)). **No published force-plate CMJ norm for distance runners was found**; the jump-height band remains provisional.
- **Peak power W/kg (all sports, "Provisional"):** **no published force-plate norm in W/kg was found** for TSP's groups in this round of research. Keep provisional and build TSP's own data.
- **Juniors:** no age- and sex-specific bands exist in `lib/sports.ts`. Until TSP has its own data, compare juniors with their own previous tests and, loosely, the school-age table above.

## 6. Juniors and growth
- Jump height rises with age, but not smoothly. In 250 boys aged 7–17, CMJ height jumped about 21% between ages 10 and 11 and 16% between 12 and 13, but **dipped about 8%** between 11 and 12 ([Lloyd 2011](/philosophy/sources#lloyd2011-ssc-age-adaptation)). A junior whose CMJ stalls or falls around PHV may be growing, not detraining.
- Girls' and boys' jump height diverge from about age 12. In school children, boys keep improving to 15, while girls plateau from about 13 ([Duenas-Dorado 2026](/philosophy/sources#duenasdorado2026-school-cmj-norms)). In elite girls' soccer, jump height still rose with age group from U11 to U16+ ([Fahey 2026](/philosophy/sources#fahey2026-female-youth-soccer-jumps)).
- Reliability is good in youth: typical error about 4% for jump height in U13–U18 academy boys ([Blanchard 2026](/philosophy/sources#blanchard2026-youth-cmj-snr)). Pre-PHV children are less consistent *(practice)*: give them one or two extra practice jumps.
- Post-PHV boys jumped higher with a **shallower** countermovement. Boys with a history of growth-related pain (Osgood-Schlatter, Sever's) used a **deeper**, faster countermovement ([Blanchard 2026](/philosophy/sources#blanchard2026-youth-cmj-snr)). A junior whose depth suddenly increases may be protecting a sore knee or heel *(practice)*: ask.
- Interpret every junior result with the growth check (`growth`, `lib/growth.ts`). In a growth spurt (≥ 7.2 cm/yr), a flat or lower CMJ is expected and is not a reason to add load *(practice)*.

## 7. Interpreting the result
- **High jump height, low RSImod:** strong but slow, using a long, deep countermovement. Train speed of force production (plyometrics, jump squats) *(practice)*.
- **Low jump height, normal RSImod:** fast but not strong enough. Pair with IMTP: a low IMTP confirms strength first ([Suchomel 2016](/philosophy/sources#suchomel2016-importance-strength)).
- **CMJ vs drop jump:** pair CMJ with the drop jump (`dj`) to separate slow and fast stretch-shortening cycle ability ([Aussie rules page](/philosophy/aussie-rules)).
- **Readiness check:** a drop in jump height or RSImod larger than the TSP "real change" (8% / 16%) on a fresh-legs day, with matching wellness, means reduce the session's intensity *(practice)*. Eccentric force and time-to-take-off variables often move before jump height ([Wilkinson 2025](/philosophy/sources#wilkinson2025-aflw-postmatch-cmj), [Gathercole 2015](/philosophy/sources#gathercole2015-cmj-alt-fatigue)).
- **Asymmetry:** push-off asymmetry is moderately reliable; landing asymmetry is noisy ([Heishman 2019](/philosophy/sources#heishman2019-cmj-asymmetry-reliability)). Asymmetry has not been shown to predict injury ([Guan 2022](/philosophy/sources#guan2022-asymmetry-injury)), and fixed 10–15% cut-offs have weak origins ([Parkinson 2021](/philosophy/sources#parkinson2021-asymmetry-thresholds)). TSP's 10% band (`ASYM` in `lib/sports.ts`, "Common practice") is a prompt to look closer, ideally with the single-leg CMJ, not a diagnosis.

## 8. What to train when it is low
- **Plyometrics:** CMJ height +8.7% (ES 0.88) on average ([Markovic 2007](/philosophy/sources#markovic2007-plyo-jump)); 2–3 sessions a week, more than 10 weeks for jump height ([general §3](/philosophy/general)).
- **Strength training** in youth athletes: vertical jump ES 0.80 ([Lesinski 2016](/philosophy/sources#lesinski2016-rt-youth-athletes-meta)). In male youth soccer, combined training improved CMJ with g = 0.89 ([Oliver 2024](/philosophy/sources#oliver2024-youth-soccer-ma)).
- **Weightlifting derivatives** beat traditional resistance training for CMJ (g = 0.95) once technique is coached ([Morris 2022](/philosophy/sources#morris2022-weightlifting-ma)).
- **By maturity:** pre-PHV boys gained most from plyometrics; post-PHV from combined strength + plyometrics ([Lloyd 2016b](/philosophy/sources#lloyd2016-trad-plyo-combined-phv)). Plyometric response looks smaller around mid-PHV ([Moran 2017b](/philosophy/sources#moran2017-thesis-plyo-sprint)).
- Exercise cards: see `research/exercises/` (jump squats, trap-bar jumps, drop jumps, pogo hops) when written.

## 9. Gaps and open questions
- No validity or reliability data were found for Fight Tech plates specifically. TSP should run its own test–retest (10–15 athletes, two days, same protocol) to get an in-house typical error.
- No published force-plate CMJ norms by age and sex for Australian juniors, community AF, netball, hockey or distance runners.
- No W/kg peak power norms for TSP's groups.
- Best-trial (current `parse.ts`) vs mean-of-trials for monitoring: the evidence favours the mean; the app should store both.
- Landing asymmetry thresholds have no evidence base.

## Numbers for the report
```json
{
  "cmj_jh": {"cv_pct": 4.0, "swc_pct": 2.9, "real_change_pct": 8.0, "source": "blanchard2026-youth-cmj-snr; franklin2024-female-adolescent-reliability; anicic2023-cmj-what-to-report; edwards2025-afl-cmj-sex-position (SWC = 0.2 x SD, hopkins2004-interpret-changes)"},
  "cmj_rsi": {"cv_pct": 8.0, "swc_pct": null, "real_change_pct": 16.0, "source": "franklin2024-female-adolescent-reliability; anicic2023-cmj-what-to-report"},
  "cmj_wkg": {"cv_pct": 4.35, "swc_pct": null, "real_change_pct": 9.0, "source": "anicic2023-cmj-what-to-report (adults)"},
  "cmj_asym_push": {"cv_pct": 6.1, "swc_pct": null, "real_change_pct": null, "source": "heishman2019-cmj-asymmetry-reliability (CV of absolute L-R impulse difference)"},
  "cmj_asym_land": {"cv_pct": 21.5, "swc_pct": null, "real_change_pct": null, "source": "heishman2019-cmj-asymmetry-reliability (CV of absolute L-R landing force difference)"}
}
```

## Sources
- albajimenez2022-nm-fatigue
- anicic2023-cmj-what-to-report
- badby2025-force-plate-monitoring-scoping
- blanchard2026-youth-cmj-snr
- brownstein2017-soccer-nm-fatigue
- claudino2017-cmj-monitoring
- cormack2008-cmj-reliability-afl
- cripps2018-af-capacities
- duenasdorado2026-school-cmj-norms
- edwards2018-bball-fatigue
- edwards2023-junior-afl-cmj
- edwards2025-afl-cmj-sex-position
- fahey2026-female-youth-soccer-jumps
- franklin2024-female-adolescent-reliability
- gathercole2015-cmj-alt-fatigue
- guan2022-asymmetry-injury
- hackett2024-adolescent-netball
- he2025
- heishman2019-cmj-asymmetry-reliability
- heishman2020-cmj-armswing-reliability
- hopkins2004-interpret-changes
- larkin2025-afl-u12-talent
- lesinski2016-rt-youth-athletes-meta
- lloyd2011-ssc-age-adaptation
- lloyd2016-trad-plyo-combined-phv
- markovic2004-sj-cmj-reliability
- markovic2007-plyo-jump
- moran2017-thesis-plyo-sprint
- morris2022-weightlifting-ma
- oliver2024-youth-soccer-ma
- parkinson2021-asymmetry-thresholds
- sherwood2021-academy-soccer
- sole2018-rsimod-reference
- suchomel2016-importance-strength
- wilkinson2025-aflw-postmatch-cmj
