# 10/5 repeated hops (HOP)

> Library: tests · id `hops` · researched 2026-12-19 · 12 sources · staff review: pending

## Summary
The 10/5 test is ten continuous maximal two-leg hops; the score is the reactive strength index (RSI = jump height ÷ contact time) averaged over the best five. It shows ankle stiffness and reactive strength over repeated short contacts, like running. It is reliable in boys aged 11–17 (RSI ICC 0.91, CV ≤ 10%) and the mean of the best five hops is stable within a session (CV about 6%) ([Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth), [Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials)). Between days it can only detect a **moderate** change, not the smallest worthwhile change ([Comyns 2019](/philosophy/sources#comyns2019-rebound-jump-reliability)). **TSP rule: an RSI change above about 12% is real (above ~20% in juniors).** No runner, sprinter or junior norms in force-plate units were found; TSP has no `hops` metric in `lib/parse.ts` yet.

## 1. What it measures and why TSP uses it
- Fast stretch-shortening cycle ability and lower-leg (mainly ankle) stiffness over many contacts, without a box ([Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials)).
- In middle distance it is TSP's reactive test because it is closer to running than a drop jump *(practice)*. Hop RSI related to step frequency (r 0.54–0.64) in 14–18-year-old female distance runners ([Castillo-Dominguez 2021](/philosophy/sources#castillodominguez2021)). Drop-jump RSI did not relate to running economy or stiffness ([Beattie 2014b](/philosophy/sources#beattie2014conf), [Jaen-Carrillo 2021](/philosophy/sources#jaencarrillo2021)), so treat hop RSI as a trainable quality, not an economy predictor ([middle distance](/philosophy/middle-distance)).
- In sprinting it pairs with the drop jump as the short-contact test ([sprinting](/philosophy/sprinting)).
- Easier and safer than a drop jump for younger children (no box) *(practice)*.

## 2. TSP protocol
*(practice, built on the sources below)*
- **Equipment:** Fight Tech force plates, one foot on each plate. (A contact mat agreed well with a force plate in adolescents ([Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth)).)
- **Instruction:** "Hands on hips. Hop on the spot, as high as you can with the shortest contacts you can. Stay on the balls of your feet, knees nearly straight."
- **Set-up:** one countermovement jump to start, then 10 continuous hops ([Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials)).
- **Warm-up:** pogo hops 2 × 10 at about 70% *(practice)*.
- **Trials:** 2 trials, 2 min rest. One trial is enough for the peak RSI in trained adults, but keep all 10 hops: about 60% of the best RSIs came in hops 7–10 ([Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials)). Comyns used the better of two trials ([Comyns 2019](/philosophy/sources#comyns2019-rebound-jump-reliability)).
- **Scoring:** the mean RSI of the best 5 hops, choosing the highest jumps with contact under 250 ms (original Harper protocol as described by [Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials)). Also record mean contact time and mean jump height of those 5.
- **Valid trial:** hands stay on hips, lands within the plates, no double-bounce. If no hop has contact under 250 ms (common in juniors), score the best 5 by RSI and note it *(practice)*.
- **Record (proposed keys):** `hop_rsi`, `hop_ct` (ms), `hop_jh` (cm). `lib/parse.ts` does not read this test yet.

## 3. Keeping it the same every time
| What moves the result | Evidence | TSP rule |
|---|---|---|
| Scoring method (best 5 vs all 10) | All-10 RSI CV 12.5–14.5%; best-5 CV 5.7–6.3% ([Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials)) | Best 5 under 250 ms. Never compare with an all-10 mean. |
| Number of hops | Peak RSI often in hops 7–10 ([Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials)) | Always 10. |
| Device | Mat vs force plate: no bias in adolescents ([Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth)) | Same device; Fight Tech for TSP. |
| Footwear, surface | Not quantified | Same shoes, same floor/plates *(practice)*. |
| Fatigue | Rebound-jump efficiency fell 17% after a HIIT week and recovered by 72 h ([Wiewelhove 2015](/philosophy/sources#wiewelhove2015-hiit-fatigue-markers)) | Test fresh, before running sessions. |
| Familiarity | Moderate reliability of hopping RSI in youths (CV ~14%) ([Lloyd 2009](/philosophy/sources#lloyd2009-youth-rsi-reliability)) | Practise in sessions before the first test. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| 10/5 RSI, between days | Elite boys 11–17 | 0.91 | ≤ 10 | – | – | [Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth) |
| Contact time, flight time, jump height | Elite boys 11–17 | 0.81–0.85 | ≤ 10 | – | – | [Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth) |
| 10/5 RSI, between days | Male field-sport and female adults | ≥ 0.80 | ≤ 10 | – | Detects a moderate change only | [Comyns 2019](/philosophy/sources#comyns2019-rebound-jump-reliability) |
| Best-5 RSI, between trials | Trained men | 0.97 | 5.7–6.3 | – | – | [Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials) |
| Contact time (all 10), between trials | Trained men | 0.92–0.95 | 7.6–8.4 | – | – | [Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials) |
| Maximal hopping RSI, between sessions (mat) | Youths | – | 14.0 | – | – | [Lloyd 2009](/philosophy/sources#lloyd2009-youth-rsi-reliability) |

**TSP rule:** a hop RSI change bigger than **12%** (≈ 2 × a between-day CV of about 6%) counts as real in athletes 15+; bigger than **20%** in juniors under 15 (≈ 2 × CV ≤ 10% in boys ([Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth))). Smaller changes need a second test. Contact time: a change of more than about 15% *(practice, ≈ 2 × CV 8%)*.

## 5. Norms
| Group | Value | Source |
|---|---|---|
| Trained men ~24 y (team sports) | Best-5 RSI 1.29–1.32; mean contact ~0.20 s | [Stratford 2021](/philosophy/sources#stratford2021-10-5-rjt-trials) |
| Active men, paced 2 Hz hopping (sub-maximal, different test) | RSI 0.65, contact 0.19 s | [Healy 2016](/philosophy/sources#healy2016-optojump-rsi) |
| Elite boys 11–17 | RSI higher post- than pre-PHV (d = 1.00); values not in abstract | [Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth) |

- **No published 10/5 norms were found for distance runners, sprinters, girls or Australian juniors.** `lib/sports.ts` has no hop benchmark; none should be added until TSP has its own data.
- A 2026 preprint reports age-specific 10/5 benchmarks for U14–U16 Gaelic football boys, but it is not peer-reviewed and its numbers were not read; not cited.

## 6. Juniors and growth
- 10/5 RSI rises with maturity, mostly because older boys jump higher while contact time stays about the same ([Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth)).
- 12- and 15-year-old boys had higher maximal-hopping RSI than 9-year-olds, and older boys used more pre-activation and reflex stiffness ([Lloyd 2012c](/philosophy/sources#lloyd2012-youth-hopping-neural)).
- RSI rose about 27% from age 10 to 11 and dipped about 11% from 11 to 12 in boys ([Lloyd 2011](/philosophy/sources#lloyd2011-ssc-age-adaptation)): a stall around PHV is expected.
- Reliability is acceptable in boys 11–17 ([Baker 2022](/philosophy/sources#baker2022-10-5-rjt-youth)); no data were found for girls or under-11s.
- In a growth spurt or with heel pain (Sever's), lower hop volume and stop the test if it hurts *(practice; [development](/philosophy/development))*.

## 7. Interpreting the result
- **Long contacts (> 250 ms) with good height:** "bouncy" but not stiff; work on short-contact pogos and ankle stiffness *(practice)*.
- **Short contacts, low height:** stiff but under-powered; add calf and whole-leg strength (pair with soleus and IMTP).
- **Hop RSI low but drop-jump RSI fine:** the ankle is the weak link more than the knee/hip *(practice)*.
- **Runners:** read hop RSI with the soleus test and running history; it does not predict economy ([Beattie 2014b](/philosophy/sources#beattie2014conf)).

## 8. What to train when it is low
- Plyometric training improves RSI (g = 0.54), more with > 7 weeks and 3 sessions/week ([Ramirez-Campillo 2023a](/philosophy/sources#ramirezcampillo2023-rsi)).
- Calf strength (bent- and straight-knee), then pogos, ankle hops, skipping and hurdle hops, progressing contacts slowly *(practice; [middle distance](/philosophy/middle-distance), [sprinting](/philosophy/sprinting))*.

## 9. Gaps and open questions
- No `hops` parsing in `lib/parse.ts`: the Fight Tech export for this test needs to be checked and `hop_rsi`, `hop_ct`, `hop_jh` added.
- No published norms for TSP's populations; no between-day SWC that the test can reliably detect ([Comyns 2019](/philosophy/sources#comyns2019-rebound-jump-reliability)).
- No reliability data for girls or children under 11.

## Numbers for the report
Keys are proposed (not yet in `lib/parse.ts` or `lib/sports.ts`).
```json
{
  "hop_rsi": {"cv_pct": 6.0, "cv_pct_youth": 10.0, "swc_pct": null, "real_change_pct": 12.0, "real_change_pct_youth": 20.0, "source": "stratford2021-10-5-rjt-trials; baker2022-10-5-rjt-youth; comyns2019-rebound-jump-reliability"},
  "hop_ct": {"cv_pct": 8.0, "swc_pct": null, "real_change_pct": 15.0, "source": "stratford2021-10-5-rjt-trials (within-session, all 10 hops)"}
}
```

## Sources
- baker2022-10-5-rjt-youth
- beattie2014conf
- castillodominguez2021
- comyns2019-rebound-jump-reliability
- healy2016-optojump-rsi
- jaencarrillo2021
- lloyd2009-youth-rsi-reliability
- lloyd2011-ssc-age-adaptation
- lloyd2012-youth-hopping-neural
- ramirezcampillo2023-rsi
- stratford2021-10-5-rjt-trials
- wiewelhove2015-hiit-fatigue-markers
