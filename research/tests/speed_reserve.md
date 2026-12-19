# Flying 30 m speed reserve (FLY30)

> Library: tests · id `speed_reserve` · researched 2026-12-19 · 13 sources · staff review: pending

## Summary
A flying 30 m gives maximal sprint speed (MSS). Set against maximal aerobic speed (MAS), it gives the anaerobic speed reserve (ASR = MSS − MAS) and the speed reserve ratio (SRR = MSS ÷ MAS) ([Sandford 2021](/philosophy/sources#sandford2021-asr-review)). In elite men's 800 m, for the same MAS, faster MSS meant faster 800 m times (r = −0.74), and SRR sorted runners into 400–800 m (≥ 1.58), 800 m (1.48–1.57) and 800–1500 m (1.36–1.47) types ([Sandford 2019a](/philosophy/sources#sandford2019-asr-800m)). MSS noise is about 2.9%, so a change in MSS of about 6% on a single run (4% on the mean of two) is real ([Haugen 2016](/philosophy/sources#haugen2016-sprint-monitoring)); ASR carries the error of both MSS and MAS and needs larger changes. No junior runner norms exist.

## 1. What it measures and why TSP uses it
- ASR is the speed range between the speed at VO2max (MAS) and top sprint speed. Above MAS, the share of the ASR used predicts how long an athlete can hold a speed better than %MAS does ([Sandford 2021](/philosophy/sources#sandford2021-asr-review), [Blondel 2001](/philosophy/sources#blondel2001-asr-tlim)): time to exhaustion at 120–140% vVO2max correlated r = −0.83 to −0.94 with speed expressed as % of ASR ([Blondel 2001](/philosophy/sources#blondel2001-asr-tlim)).
- More speed in reserve makes race pace a smaller share of top speed, which is the idea behind TSP's "race pace feels easier" message (`lib/sports.ts`) ([Sandford 2019a](/philosophy/sources#sandford2019-asr-800m)).
- It guides training: speed, endurance and hybrid profiles may need different interval formats ([Sandford 2021](/philosophy/sources#sandford2021-asr-review)).
- Philosophy: [middle distance](/philosophy/middle-distance) says 800/1500 m "add a substantial anaerobic and speed-reserve component" *(practice)*; this card supplies the evidence for that line.

## 2. TSP protocol
*(practice, built on the sources below)*
- **MSS:** gates at 20 m and 50 m (flying 30 m after a 20 m run-up from a standing start), hip height, 2–3 runs with at least 5 min rest, best and mean-of-two recorded. MSS (m/s) = 30 ÷ time. Sandford measured MSS over a 50 m sprint (abstract) and with radar in the field study ([Sandford 2019a](/philosophy/sources#sandford2019-asr-800m), [Sandford 2019b](/philosophy/sources#sandford2019-asr-field-1500)); a gate-timed flying 30 m gives a slightly lower average than a radar peak, so TSP values are not interchangeable with theirs.
- **MAS** (pick one and keep it):
  1. **Best:** a 2000 m time trial; average speed over 2000 m agreed best with lab MAS in Australian footballers ([Bellenger 2015](/philosophy/sources#bellenger2015-mas-time-trial)).
  2. From a recent 1500 m race (gun to tape): vVO2max (km/h) = (1500 m speed in km/h − 14.921) ÷ 0.4266, derived in elite runners ([Sandford 2019b](/philosophy/sources#sandford2019-asr-field-1500)).
  3. **TSP's 1 km time trial (`run_1km`) overestimates MAS:** 1200 m and 1400 m trial speeds were already faster than MAS ([Bellenger 2015](/philosophy/sources#bellenger2015-mas-time-trial)), so a 1 km speed will be faster still and the ASR will look too small. If only a 1 km is available, label ASR "estimated (1 km)" and compare only with the athlete's own previous 1 km-based values *(practice)*.
- **Record:** MSS (m/s), MAS (m/s and source method), ASR (m/s) and SRR. Convert km/h to m/s by dividing by 3.6.
- Do MSS and MAS on different days or MSS first, fresh *(practice)*.

## 3. Keeping it the same every time
| What moves the result | Size | TSP rule |
|---|---|---|
| Run-up length and gate set-up | Start distance changes times more than training ([Haugen 2015](/philosophy/sources#haugen2015-flying-start-correction)) | 20 m run-up, 30 m timed, every time. |
| Surface and spikes | Track vs grass 0.12–0.15 s over 40 yd; spikes 0.03–0.05 s over 20 m ([Haugen 2016](/philosophy/sources#haugen2016-sprint-monitoring)) | Track; spikes if the athlete races in them, always the same. |
| Wind | Small over 20 m from standing; larger at top speed ([Haugen 2016](/philosophy/sources#haugen2016-sprint-monitoring)) | Indoors or still day; note wind. |
| MAS method | 1.2–1.4 km trials > MAS; 1500 m race 2.06 km/h > vVO2max ([Bellenger 2015](/philosophy/sources#bellenger2015-mas-time-trial), [Sandford 2019b](/philosophy/sources#sandford2019-asr-field-1500)) | One MAS method per athlete; never mix. |
| Training phase / race fitness | Not quantified | Test at the same phase each year *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| MSS (pooled; mixed timing methods, 4 studies) | Team-sport and solo athletes | – | 2.9 | – | ~1–2% | [Haugen 2016](/philosophy/sources#haugen2016-sprint-monitoring) |
| 30 m split (for comparison) | Rugby academy 17.7 y, single beam | – | 1.95 | 0.08 s | 0.03 s | [Darrall-Jones 2016](/philosophy/sources#darralljones2016-sprint-reliability-youth) |
| MAS from time trial | Australian footballers | – | – | – | – | Agreement only (r = 0.69–0.84) ([Bellenger 2015](/philosophy/sources#bellenger2015-mas-time-trial)) |
| ASR, SRR | – | – | – | – | – | **none found** |

- ASR is a difference between two noisy numbers, so its error is larger in relative terms than MSS's: e.g. MSS 8.0 m/s and MAS 5.0 m/s gives ASR 3.0 m/s; a 2.9% MSS error alone (0.23 m/s) is already 8% of the ASR *(worked example, practice)*.
- **TSP rule:** MSS change bigger than **6%** (single best run) or **4%** (mean of best two) counts as real. ASR change bigger than **0.5 m/s** (with the same MAS method) counts as real *(practice; derived from the MSS error plus an assumed ~2% MAS error, no published ASR reliability)*.

## 5. Norms
| Group | Measure | Value | Source |
|---|---|---|---|
| Elite men 800/1500 m (n = 19) | SRR, 400–800 m type | ≥ 1.58 | [Sandford 2019a](/philosophy/sources#sandford2019-asr-800m) |
| | SRR, 800 m type | 1.48–1.57 | [Sandford 2019a](/philosophy/sources#sandford2019-asr-800m) |
| | SRR, 800–1500 m type | 1.36–1.47 | [Sandford 2019a](/philosophy/sources#sandford2019-asr-800m) |
| Elite / national middle-distance runners | 1500 m race speed vs lab vVO2max | +2.06 ± 1.03 km/h | [Sandford 2019b](/philosophy/sources#sandford2019-asr-field-1500) |

- The MSS and MAS values behind the SRR bands were not in the abstracts read.
- **No published norm found** for ASR, SRR or flying 30 m in junior, female, or club-level middle-distance runners. TSP has no `speed_reserve` benchmark, which is correct for now. SRR bands from elite men should be used only as a description of profile type, not as targets for juniors *(practice)*.

## 6. Juniors and growth
- In 179 boys aged 11–18 (soccer), MAS, maximal anaerobic speed and ASR all differed by maturity group, and ASR related to repeated-sprint performance much more strongly pre- and circa-PHV (r = −0.76 to −0.86) than post-PHV (r = −0.45) ([Selmi 2020](/philosophy/sources#selmi2020-asr-maturity)).
- Top speed rises sharply around PHV in boys ([Meyers 2016](/philosophy/sources#meyers2016-sprint-phv-longitudinal)) and plateaus around 15–16 in girls ([Vescovi 2011](/philosophy/sources#vescovi2011-female-soccer-12-21)), so a junior's ASR can grow with no change in training. Compare with the athlete's own previous test and record maturity offset *(practice)*.
- No junior runner reliability data exist.

## 7. Interpreting the result
- **Low SRR / small ASR (endurance profile):** race pace is close to top speed; surges and fast finishes cost more. Add sprint and max-velocity work and heavy/plyometric strength ([Sandford 2019a](/philosophy/sources#sandford2019-asr-800m), [middle distance](/philosophy/middle-distance)).
- **High SRR (speed profile):** the athlete has speed to spare; aerobic development (raising MAS) is likely the bigger lever *(practice)*.
- Set interval speeds as a % of ASR above MAS rather than % MAS alone ([Sandford 2021](/philosophy/sources#sandford2021-asr-review), [Blondel 2001](/philosophy/sources#blondel2001-asr-tlim)).
- Pair with CMJ, DJ/hops RSI and soleus (stiffness and force for top speed) *(practice)*.

## 8. What to train when it is low
- Max-velocity sprints (flying 10–30 m at > 98%, 4–15 min rest) ([Haugen 2019](/philosophy/sources#haugen2019-sprint-review)).
- Strength/power/plyometric training improves max-velocity sprinting ([Nicholson 2021](/philosophy/sources#nicholson2021-medium-long-sprint)) and every runner should strength train for economy ([middle distance](/philosophy/middle-distance)).
- 800 m athletes: weight toward sprinter-type work ([middle distance](/philosophy/middle-distance)) *(practice)*.

## 9. Gaps and open questions
- No reliability data for ASR or SRR from field tests; TSP should run test–retest on its middle-distance squad.
- No junior or female ASR norms.
- The 1 km TT to MAS conversion is not validated; a 2 km TT is the better field option.

## Numbers for the report
Keys are proposed (not yet in `lib/sports.ts`).
```json
{
  "fly30_mss": {"cv_pct": 2.9, "swc_pct": 1.0, "real_change_pct": 5.8, "real_change_pct_mean_of_two": 4.1, "source": "haugen2016-sprint-monitoring"},
  "asr": {"cv_pct": null, "swc_pct": null, "real_change_abs_ms": 0.5, "real_change_pct": null, "source": "practice (no published reliability)"},
  "srr": {"cv_pct": null, "swc_pct": null, "real_change_pct": null, "source": "sandford2019-asr-800m (profile bands only)"}
}
```

## Sources
- sandford2019-asr-800m
- sandford2019-asr-field-1500
- sandford2021-asr-review
- blondel2001-asr-tlim
- bellenger2015-mas-time-trial
- selmi2020-asr-maturity
- haugen2016-sprint-monitoring
- haugen2015-flying-start-correction
- darralljones2016-sprint-reliability-youth
- meyers2016-sprint-phv-longitudinal
- vescovi2011-female-soccer-12-21
- haugen2019-sprint-review
- nicholson2021-medium-long-sprint
