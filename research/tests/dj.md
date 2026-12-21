# Drop jump 30 cm (DJ)

> Library: tests · id `dj` · researched 2026-12-19 · 16 sources · staff review: pending

## Summary
The drop jump from 30 cm measures fast stretch-shortening cycle ability: how high the athlete rebounds for how short a ground contact, as the reactive strength index (RSI = jump height in m ÷ contact time in s). Within a session RSI is very repeatable (ICC > 0.9, CV about 2–3% in adults) ([Flanagan 2008](/philosophy/sources#flanagan2008-rsi-reliability), [Markwick 2015](/philosophy/sources#markwick2015-rsi-reliability-basketball)), but between days and in young adolescents it is noisier (CV about 14% on a contact mat) ([Lloyd 2009](/philosophy/sources#lloyd2009-youth-rsi-reliability)). **TSP rule: an RSI change above about 10% is real in trained adults; above about 25% in juniors under 14.** Always read RSI with contact time: the same RSI can come from a short or a long contact ([Healy 2018](/philosophy/sources#healy2018-rsi-sprinters)). TSP's middle-distance band (1.1–1.4) looks too low and the sprint band (1.8–2.5) is unconfirmed.

## 1. What it measures and why TSP uses it
- Reactive (fast SSC) strength: landing from a box and rebounding with minimal contact. It complements the CMJ (slow SSC); pairing them separates the two ([Aussie rules](/philosophy/aussie-rules)).
- Short-contact stiffness is a key quality for top-speed running ([sprinting](/philosophy/sprinting)). In distance runners, drop-jump RSI did **not** relate to running economy or running leg stiffness ([Beattie 2014b](/philosophy/sources#beattie2014conf), [Jaen-Carrillo 2021](/philosophy/sources#jaencarrillo2021)); it is a trainable quality to track, not a predictor ([middle distance](/philosophy/middle-distance)).
- The force trace also shows landing quality. In youth soccer, players whose landing had no impact peak and behaved like a spring had a higher RSI (1.09) and shorter contact (271 ms) than "poor" landers (0.70, 391 ms) ([Pedley 2022](/philosophy/sources#pedley2022-ssc-maturity-soccer)).
- The drop-jump landing is also used to screen knee valgus in girls ([Myer 2010](/philosophy/sources#myer2010-acl-clinic-tool)); TSP does that with the landing test and video, not the RSI.

## 2. TSP protocol
*(practice, built on the sources below)*
- **Equipment:** 30 cm box (measured from box top to plate surface), Fight Tech force plates directly in front, one foot on each plate. 30 cm is the height used by the youth and sprinter studies TSP compares with ([Pedley 2022](/philosophy/sources#pedley2022-ssc-maturity-soccer), [Healy 2016](/philosophy/sources#healy2016-optojump-rsi), [Healy 2018](/philosophy/sources#healy2018-rsi-sprinters)).
- **Instruction:** "Step off, don't jump off. Touch the ground as short as you can and jump as high as you can." Hands on hips.
- **Warm-up:** after CMJ; 3 practice drop jumps from 20 cm then 30 cm *(practice)*.
- **Trials:** 3 valid jumps, about 60 s rest. One trial is reliable enough in adults ([Flanagan 2008](/philosophy/sources#flanagan2008-rsi-reliability), [Markwick 2015](/philosophy/sources#markwick2015-rsi-reliability-basketball)), but juniors need more practice ([Lloyd 2009](/philosophy/sources#lloyd2009-youth-rsi-reliability)).
- **Valid trial:** steps off (no drop or hop up), both feet land together on the plates, hands stay on hips, no heel crash. Contact time over 400 ms is not a reactive jump; record it but coach and repeat *(practice)*.
- **Record:** best RSI (`dj_rsi`, `lib/parse.ts`), and the contact time and jump height of that trial. Contact time is not yet stored by `parse.ts`; add `dj_ct` (ms) and `dj_jh` (cm).
- **Box height for training:** some coaches find each athlete's best box height from 20–50 cm; RSI is reliable at 20, 40 and 50 cm in professional basketballers ([Markwick 2015](/philosophy/sources#markwick2015-rsi-reliability-basketball)). For testing, keep 30 cm.

## 3. Keeping it the same every time
| What moves the result | Evidence | TSP rule |
|---|---|---|
| Box height | RSI changes with drop height ([Markwick 2015](/philosophy/sources#markwick2015-rsi-reliability-basketball)) | 30 cm, measured, always. |
| Strategy (short vs long contact) | Athletes reach the same RSI with low contact time, high jump, or both ([Healy 2018](/philosophy/sources#healy2018-rsi-sprinters)) | Always report contact time with RSI; same instruction every time. |
| Jump-height method | Flight time vs impulse; mat vs plate | Fight Tech value only; Optojump agreed closely with a force platform (ICC 0.98–0.99) but values still differ slightly ([Healy 2016](/philosophy/sources#healy2016-optojump-rsi)). |
| Arms | Arm movement affects landing measures ([Flanagan 2008](/philosophy/sources#flanagan2008-rsi-reliability)) | Hands on hips. |
| Fatigue | RSI took 48 h to recover after a soccer match ([Brownstein 2017](/philosophy/sources#brownstein2017-soccer-nm-fatigue)) | Test fresh. |
| Familiarity (juniors) | Moderate reliability in youths even after habituation ([Lloyd 2009](/philosophy/sources#lloyd2009-youth-rsi-reliability)) | Teach the drop jump in sessions before the first test. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| DJ RSI, 30 cm (within session) | Mixed adults | > 0.9 | – | – | – | [Flanagan 2008](/philosophy/sources#flanagan2008-rsi-reliability) |
| DJ RSI, 20 / 40 / 50 cm (within session) | Pro basketball men, jump mat | 0.96 / 0.95 / 0.99 | 3.1 / 3.0 / 2.1 | – | – | [Markwick 2015](/philosophy/sources#markwick2015-rsi-reliability-basketball) |
| RSI (maximal hopping), between sessions | Youths, contact mat | – | 14.0 | – | – | [Lloyd 2009](/philosophy/sources#lloyd2009-youth-rsi-reliability) |
| Single-leg DJ height (18 cm), between sessions | Recreational adults | 0.74–0.75 | 10.1–11.2 | – | – | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |

No between-day reliability for a two-leg 30 cm drop jump on force plates was found. The 10/5 rebound jump (between days) had CV ≤ 10% ([Comyns 2019](/philosophy/sources#comyns2019-rebound-jump-reliability)); TSP assumes a similar between-day CV of about 5% for the DJ in trained adults *(practice)*.

**TSP rule:** RSI change bigger than **10%** in trained athletes 15+ (≈ 2 × a between-day CV of ~5%), and bigger than **25%** in juniors under 14 (≈ 2 × CV of ~14% ([Lloyd 2009](/philosophy/sources#lloyd2009-youth-rsi-reliability)), rounded down for force plates) *(practice for the exact cut-offs)*. TSP should measure its own between-day typical error.

## 5. Norms
| Group | Drop height | RSI (m/s) | Contact time | Source |
|---|---|---|---|---|
| Active male team-sport/track athletes, ~23 y | 30 cm | 1.33 ± 0.31 (force plate) | 214 ms | [Healy 2016](/philosophy/sources#healy2016-optojump-rsi) |
| Same, single-leg DJ | 30 cm | 0.50 ± 0.15 | 285 ms | [Healy 2016](/philosophy/sources#healy2016-optojump-rsi) |
| Amateur male runners, younger (~23 y) / older (~41 y) | 20 cm | 2.09 / 1.81 | – | [Jaen-Carrillo 2021](/philosophy/sources#jaencarrillo2021) |
| Academy soccer boys ~14 y, "good" / "moderate" / "poor" landers | 30 cm | 1.09 / 0.86 / 0.70 | 271 / 346 / 391 ms | [Pedley 2022](/philosophy/sources#pedley2022-ssc-maturity-soccer) |
| National/international sprinters | 30 cm | values not in abstract | – | [Healy 2018](/philosophy/sources#healy2018-rsi-sprinters) |

**TSP's provisional bands against the evidence:**
- **Sprinting `dj_rsi` 1.8–2.5 ("Provisional"):** no published sprinter RSI values at 30 cm were read in this round. Active male athletes averaged 1.33 ([Healy 2016](/philosophy/sources#healy2016-optojump-rsi)), so 1.8 is about 1.5 SD above them — plausible for trained adult sprinters, **far too high for juniors** (academy boys ~14 y averaged 0.70–1.09 ([Pedley 2022](/philosophy/sources#pedley2022-ssc-maturity-soccer))). Keep provisional, and add junior bands.
- **Middle distance `dj_rsi` 1.1–1.4 ("Published · runners"):** the runner data TSP has found give **higher** values: 1.81–2.09 from only 20 cm in amateur male runners ([Jaen-Carrillo 2021](/philosophy/sources#jaencarrillo2021)). The band's source is not traceable in the registry; it looks low for adult male runners and should be re-labelled "Provisional" until a source is found.
- No published 30 cm DJ RSI norms by age and sex for girls, women or TSP's team sports were found.

## 6. Juniors and growth
- RSI rises with age but not smoothly: in boys, RSI jumped about 27% between ages 10 and 11 and **fell about 11%** between 11 and 12 ([Lloyd 2011](/philosophy/sources#lloyd2011-ssc-age-adaptation)).
- Most youth drop-jump contacts are well over 250 ms, i.e. not yet "fast SSC" ([Pedley 2022](/philosophy/sources#pedley2022-ssc-maturity-soccer)). Look at the force trace: a big impact spike means the child is crashing, not rebounding *(practice)*.
- Reliability in young adolescents is moderate (RSI CV ~14%) ([Lloyd 2009](/philosophy/sources#lloyd2009-youth-rsi-reliability)). Use the DJ from about 12+ once landing is sound; under 12 use the 10/5 hop instead *(practice)*.
- In a growth spurt, lower the box for training (20 cm) and cut drop-jump volume; the knee and heel apophyses are sensitive ([development](/philosophy/development)).

## 7. Interpreting the result
- **High RSI, short contact (< ~250 ms):** good fast-SSC ability.
- **Low RSI, long contact:** the athlete absorbs rather than rebounds. Low-amplitude plyometrics (pogos, ankle hops), then progress to low drop jumps *(practice)*.
- **Low RSI, short contact, low height:** stiff but not strong enough; add strength.
- **CMJ good, DJ poor:** strength is there but not expressed fast; prioritise reactive work. **CMJ poor, DJ OK:** prioritise strength *(practice; [sprinting](/philosophy/sprinting))*.
- Compare only within the same strategy: set contact-time limits when comparing athletes ([Healy 2018](/philosophy/sources#healy2018-rsi-sprinters)).

## 8. What to train when it is low
- Plyometric training improves RSI (g = 0.54); larger effects with programs over 7 weeks and 3 sessions/week; no extra benefit above about 1,000 total jumps ([Ramirez-Campillo 2023a](/philosophy/sources#ramirezcampillo2023-rsi)).
- Youth: plyometrics help pre- and post-PHV ([Ramirez-Campillo 2023b](/philosophy/sources#ramirezcampillo2023-plyo-maturity-meta)); pre-PHV boys gained most from plyometrics and post-PHV from combined training ([Lloyd 2016b](/philosophy/sources#lloyd2016-trad-plyo-combined-phv)).
- `lib/report.ts` advice for low DJ ("pogo hops, hurdle hops, low drop jumps, building contacts gradually") matches this.

## 9. Gaps and open questions
- No between-day reliability for a 30 cm two-leg DJ on force plates; TSP's "real change" is partly practice.
- No sprinter, runner, netball, basketball or AF norms at 30 cm that TSP could read in full.
- Contact time is not stored by `lib/parse.ts`; without it RSI is hard to interpret.
- The source for the middle-distance "Published · runners" band was not found.

## Numbers for the report
`dj_ct` (ms) is proposed (not yet in `lib/parse.ts`).
```json
{
  "dj_rsi": {"cv_pct": 5.0, "cv_pct_youth": 14.0, "swc_pct": null, "real_change_pct": 10.0, "real_change_pct_youth": 25.0, "source": "markwick2015-rsi-reliability-basketball; flanagan2008-rsi-reliability; lloyd2009-youth-rsi-reliability (adult between-day CV is practice)"},
  "dj_ct": {"cv_pct": null, "swc_pct": null, "real_change_pct": null, "source": null}
}
```

## Sources
- beattie2014conf
- bishop2019-unilateral-asymmetry-reliability
- brownstein2017-soccer-nm-fatigue
- comyns2019-rebound-jump-reliability
- flanagan2008-rsi-reliability
- healy2016-optojump-rsi
- healy2018-rsi-sprinters
- jaencarrillo2021
- lloyd2009-youth-rsi-reliability
- lloyd2011-ssc-age-adaptation
- lloyd2016-trad-plyo-combined-phv
- markwick2015-rsi-reliability-basketball
- myer2010-acl-clinic-tool
- pedley2022-ssc-maturity-soccer
- ramirezcampillo2023-plyo-maturity-meta
- ramirezcampillo2023-rsi
