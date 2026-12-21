# Growth check, juniors 9–17 (GROW)

> Library: tests · id `growth` · researched 2026-12-19 · 16 sources · staff review: pending

## Summary
Standing height, sitting height and body mass every 3 months turn into two numbers: growth rate (cm/yr) and an estimate of maturity. Growth rate is the useful one. Fast growth (above about 7.2 cm/yr) goes with roughly twice the rate of growth-related injuries such as Osgood-Schlatter and Sever's ([Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury), [Hall 2025](/philosophy/sources#hall2025-maturation-injury-review)). A careful stadiometer reading carries about 0.3 cm of error ([Malina 2021](/philosophy/sources#malina2021-predicted-aphv-soccer)). That is small for one height, but large when it is turned into a rate over a few weeks. Over 8 weeks the noise alone can add or remove about ±5 cm/yr *(calculation, see section 4)*, so a single 8-week rate can trip or miss the 7.2 flag by chance. Maturity offset (Mirwald/Moore) is a rough category at best, and is poor for girls and for early and late maturers ([Koziel 2018](/philosophy/sources#koziel2018-maturity-offset-validation), [Malina 2021](/philosophy/sources#malina2021-predicted-aphv-soccer)). When growth is fast: cut jump volume, keep strength, watch knees and heels, and measure again.

## 1. What it measures and why TSP uses it
- **Standing height, sitting height, body mass.** Leg length = standing − sitting height. Mass lets TSP report strength per kg as the athlete grows.
- **Growth rate (height velocity, cm/yr).** The change in height between two checks, scaled to a year. This is the load flag.
- **Maturity estimate.** `lib/growth.ts` computes maturity offset (years from peak height velocity, PHV) with the Moore 2015 equations: girls use age × standing height, boys use age × sitting height ([Moore 2015](/philosophy/sources#moore2015-maturity-offset)). The coefficients in the code match the published equations as reproduced by [Koziel 2018](/philosophy/sources#koziel2018-maturity-offset-validation). Stage: pre-PHV (offset below −1), circa (−1 to +1), post (above +1).
- **Why.** Same-age juniors can differ by 4–5 years in maturity. Injury risk and training response change with growth and maturity ([Lloyd 2016](/philosophy/sources#lloyd2016-nsca-ltad), [Cumming 2017](/philosophy/sources#cumming2017-biobanding)). See [development](/philosophy/development) P4–P6.

## 2. TSP protocol
- **Equipment.** Wall-mounted or portable stadiometer, a sitting box of known height, and calibrated scales. *(practice)*
- **Standing height.** Shoes off, heels together against the board, head in the Frankfort plane, deep breath in, headboard down firmly onto the hair. Record to 0.1 cm. *(practice; same method as the soccer cohorts in [Malina 2021](/philosophy/sources#malina2021-predicted-aphv-soccer))*
- **Sitting height.** Sit on the box, back against the board, hands on thighs. Subtract the box height. Record to 0.1 cm.
- **Mass.** Light clothing, to 0.1 kg.
- **Trials.** Take two readings of each. If they differ by more than 0.4 cm (height) or 0.5 cm (sitting height), take a third and record the median. *(practice; thresholds set at about 1.5 × the published TEM)*
- **Frequency.** Every 3 months (`CHECK_EVERY_DAYS = 91`), as recommended for youth athletes ([Lloyd 2016](/philosophy/sources#lloyd2016-nsca-ltad)).
- **Also record** (philosophy asks for it, the app does not yet store it): both parents' heights, for Khamis-Roche predicted adult height ([Khamis 1994](/philosophy/sources#khamis1994-adult-height-prediction)); see [development](/philosophy/development).

**Differences from published protocols.** The 7.2 cm/yr flag comes from monthly measures in Dutch academy boys ([Kemper 2015](/philosophy/sources#kemper2015-growth-injury-soccer)) and from spline-smoothed growth curves in a Spanish academy ([Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury)). TSP uses a simple two-point rate. Smoothing over many readings cancels much of the noise; a two-point rate does not.

## 3. Keeping it the same every time
| What moves the result | Rule TSP uses |
|---|---|
| Time of day (people are taller in the morning; height falls after hard training through spinal compression) ([Malina 2025](/philosophy/sources#malina2025-annual-height-increments)) | Measure **before** training, at about the same time of day each check. Record the time. *(practice)* |
| Different measurers | Same staff member where possible. Inter-observer error is larger than within-observer error ([Ulijaszek 1999](/philosophy/sources#ulijaszek1999-anthropometric-error)). |
| Posture, hair, head angle | Standard set-up as above; hair ties out. *(practice)* |
| Season (height gain is not even across the year) ([Malina 2025](/philosophy/sources#malina2025-annual-height-increments)) | Treat a single 3-month rate as provisional; confirm with the next check. |
| Mass: meals, fluid, clothing | Same clothing, before training. Mass is mainly for relative strength, not for the growth flag. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| Standing height | Youth soccer boys, one trained observer | – | – | TEM 0.27 cm | – | [Malina 2021](/philosophy/sources#malina2021-predicted-aphv-soccer), [Malina 2025](/philosophy/sources#malina2025-annual-height-increments) |
| Sitting height | Youth soccer boys, one trained observer | – | – | TEM 0.31 cm | – | [Malina 2021](/philosophy/sources#malina2021-predicted-aphv-soccer) |
| Body mass | Youth soccer boys | – | – | TEM 0.47 kg | – | [Malina 2021](/philosophy/sources#malina2021-predicted-aphv-soccer) |
| Maturity offset (Mirwald) | Canadian/Flemish children 8–16 | – | – | SEE 0.49 y (boys), 0.50 y (girls) | – | [Mirwald 2002](/philosophy/sources#mirwald2002-maturity-offset) |
| Maturity offset (Moore) | External samples | – | – | RMSE 0.85–0.89 y (boys), 0.65–0.70 y (girls) | – | [Moore 2015](/philosophy/sources#moore2015-maturity-offset) |

**What the height error does to a growth rate** *(calculation from the TEM above, not a published figure)*. The difference between two heights has an error of about 0.27 × √2 ≈ 0.38 cm. At 95% confidence a real change in height is anything above about 0.75 cm. Turned into a yearly rate:

| Gap between checks | 95% noise in the rate | Chance that a steady 4 cm/yr grower reads ≥ 7.2 cm/yr |
|---|---|---|
| 8 weeks (TSP's minimum) | about ±4.9 cm/yr | about 1 in 10 |
| 13 weeks (a normal 3-month check) | about ±3.0 cm/yr | about 1 in 50 |
| 26 weeks | about ±1.5 cm/yr | very small |

Seasonal variation adds to this ([Malina 2025](/philosophy/sources#malina2025-annual-height-increments)). Taking the median of 2–3 readings at each check shrinks the error (by about √n). A different measurer makes it larger ([Ulijaszek 1999](/philosophy/sources#ulijaszek1999-anthropometric-error)).

**TSP rule.**
- A height change bigger than **0.8 cm** between two checks is real; smaller changes may be measurement noise. *(practice, from the TEM)*
- The ≥8-week window in `lib/growth.ts` (`MIN_GAP_DAYS = 56`) is the absolute minimum. **Suggested change:** compute the flag over at least 12 weeks (`MIN_GAP_DAYS ≈ 84`), and treat an 8–12-week rate as "provisional, re-measure". Better again: fit a line through all checks in the last 6–12 months. *(practice)*
- Maturity offset: treat as a band (pre / circa / post), never as a precise number; ±1 year is the honest error ([Mirwald 2002](/philosophy/sources#mirwald2002-maturity-offset), [Koziel 2018](/philosophy/sources#koziel2018-maturity-offset-validation)).

## 5. Norms
**Growth rate bands used in injury research** (boys' soccer academies only):

| Band | Growth rate | Source |
|---|---|---|
| Slow | below 3.5 cm/yr | [Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury) |
| Moderate | 3.5–7.2 cm/yr | [Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury) |
| Fast | above 7.2 cm/yr | [Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury) |
| Injury flag | 0.6 cm/month or more (= 7.2 cm/yr) | [Kemper 2015](/philosophy/sources#kemper2015-growth-injury-soccer) |

**How fast boys grow at the peak.** In Portuguese club soccer boys, the peak annual height gain averaged 7.4 cm/yr (median 7.2) at about 13 years; the fastest individual was 15.6 cm/yr ([Malina 2025](/philosophy/sources#malina2025-annual-height-increments)). So **about half of boys will cross the 7.2 flag in their peak growth year**. The flag marks "in the spurt", not "abnormal". *(interpretation)*

**Maturity status from % of predicted adult height (%PAH).** PHV falls at roughly 89–92% of predicted adult height ([Cumming 2017](/philosophy/sources#cumming2017-biobanding), [Parr 2020](/philosophy/sources#parr2020-phv-prediction)). Bands: Monasterio pre-PHV below 88%, circa 88–95%, post above 95% ([Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury)).

**Girls.** No published growth-rate injury threshold for girls was found. The 7.2 cm/yr flag is borrowed from boys. Girls' spurt comes about 2 years earlier ([Wik 2022](/philosophy/sources#wik2022-growth-injury-minireview)). Hall 2025 found no female data ([Hall 2025](/philosophy/sources#hall2025-maturation-injury-review)).

**Is the 7.2 cm/yr flag supported?** Moderately, for boys.
- Kemper: ≥0.6 cm/month growth, OR 1.63 for injury (101 boys, monthly measures) ([Kemper 2015](/philosophy/sources#kemper2015-growth-injury-soccer)).
- Monasterio: growth above 7.2 cm/yr roughly doubled growth-related injury incidence in every maturity period (e.g. circa-PHV 2.5 vs 0.9 per 1000 h) ([Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury)).
- Hall review: above 7.2 cm/yr linked to about 74% higher injury likelihood; each +1 cm/yr about 15% higher odds ([Hall 2025](/philosophy/sources#hall2025-maturation-injury-review)).
- So the risk rises **continuously** with growth rate. 7.2 is a convenient cut-off, not a cliff. Confidence: **moderate** (consistent, but male soccer academies only).

## 6. Juniors and growth
This whole test is the junior and growth section. Key cautions:
- **Maturity offset is biased by age at measurement.** For boys, the Moore equation predicted PHV 1.4 years too early at age 9 and was close only at about 13–15 ([Koziel 2018](/philosophy/sources#koziel2018-maturity-offset-validation)). It predicts PHV too late in early maturers and too early in late maturers ([Malina 2021](/philosophy/sources#malina2021-predicted-aphv-soccer), [Parr 2020](/philosophy/sources#parr2020-phv-prediction)). No stable window was found for girls ([Koziel 2018](/philosophy/sources#koziel2018-maturity-offset-validation)).
- **`lib/growth.ts` reports the offset for both sexes and all ages 9–17.** The philosophy says to report it only for boys of about 13–15 and never alone ([development](/philosophy/development)). **Suggested change:** show the stage only for boys 12–16; for girls and younger boys show "maturity: use growth rate (offset unreliable at this age)". Boys without sitting height could use the published age × height alternative ([Moore 2015](/philosophy/sources#moore2015-maturity-offset)). *(practice)*
- **%PAH is the better estimate** of the non-invasive options, but still agrees poorly with skeletal age (kappa 0.22 boys, 0.05 girls in junior tennis) ([Myburgh 2019](/philosophy/sources#myburgh2019-maturity-concordance)). Khamis-Roche was built on white American children ([Khamis 1994](/philosophy/sources#khamis1994-adult-height-prediction)).
- **No maturity method predicted injury well in one Bundesliga academy.** Only an ultrasound bone-age PHV window was linked with growth-related injury; Mirwald, Moore and Khamis-Roche were not ([Laukhardt 2026](/philosophy/sources#laukhardt2026-maturity-methods-injury)). Growth **rate** remains the more useful flag.

## 7. Interpreting the result
- **Fast growth (≥7.2 cm/yr, confirmed over ≥12 weeks).** Load flag. Expect dips in sprint, jump and coordination, which is growth, not a training failure ([development](/philosophy/development), [Cumming 2017](/philosophy/sources#cumming2017-biobanding)).
- **Fast growth on an 8–12-week rate only.** Treat as provisional: apply the jump-volume cut, re-measure in 4–6 weeks. *(practice)*
- **Slow growth (<3.5 cm/yr) in a post-PHV athlete.** Muscle and joint injuries become more common late in maturation ([Hall 2025](/philosophy/sources#hall2025-maturation-injury-review), [Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury)).
- **Pair with:** CMJ and drop jump (expected stall in the spurt), knee extension and soleus (Osgood-Schlatter and Sever's load), landing. Always report strength per kg alongside absolute values.
- **Knee pain below the kneecap or heel pain** during a spurt: modify load and refer if it persists ([Wik 2022](/philosophy/sources#wik2022-growth-injury-minireview)).

## 8. What to train when it is low
There is no "low" score. What changes with the result:
- **In a spurt:** halve jump and plyometric contacts, swap to low-amplitude jumps, keep strength sets, keep sprint exposure short ([development](/philosophy/development), [load](/philosophy/load)).
- **Pre-PHV:** movement skill, bodyweight strength, speed through games. **Post-PHV:** progressive strength, then power; hypertrophy helps ([development](/philosophy/development)).
- No exercise cards exist yet in `research/exercises/`.

## 9. Gaps and open questions
- No growth-rate injury threshold for **girls**.
- All injury data are from elite **male soccer** academies, not Australian club juniors in AFL, netball or basketball.
- No study tested the **two-point 8-week rate** that TSP uses. The injury studies used monthly series or smoothed curves.
- Khamis-Roche error in cm was not available from the abstract read; full text not opened.
- No reliability data from TSP's own staff. **Action:** run a 10-athlete double-measure session to get TSP's own TEM *(practice)*.

## Numbers for the report
```json
{
  "height_cm": {"tem_cm": 0.27, "real_change_cm": 0.8, "source": "malina2021-predicted-aphv-soccer"},
  "sitting_height_cm": {"tem_cm": 0.31, "real_change_cm": 0.9, "source": "malina2021-predicted-aphv-soccer"},
  "mass_kg": {"tem_kg": 0.47, "real_change_kg": 1.3, "source": "malina2021-predicted-aphv-soccer"},
  "growth_rate_cm_yr": {"flag": 7.2, "noise_95_cm_yr_at_8wk": 4.9, "noise_95_cm_yr_at_13wk": 3.0, "recommended_min_gap_days": 84, "source": "monasterio2024-growth-maturity-injury"},
  "maturity_offset_y": {"see_y": 0.51, "real_change_pct": null, "note": "category only; boys about 13-15", "source": "moore2015-maturity-offset"}
}
```

## Sources
- monasterio2024-growth-maturity-injury
- hall2025-maturation-injury-review
- kemper2015-growth-injury-soccer
- malina2025-annual-height-increments
- malina2021-predicted-aphv-soccer
- mirwald2002-maturity-offset
- moore2015-maturity-offset
- koziel2018-maturity-offset-validation
- parr2020-phv-prediction
- myburgh2019-maturity-concordance
- khamis1994-adult-height-prediction
- laukhardt2026-maturity-methods-injury
- cumming2017-biobanding
- lloyd2016-nsca-ltad
- wik2022-growth-injury-minireview
- ulijaszek1999-anthropometric-error
