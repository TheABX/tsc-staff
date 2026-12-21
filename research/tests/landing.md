# Hop and stick landing (LAND)

> Library: tests · id `landing` · researched 2026-12-19 · 12 sources · staff review: pending

## Summary
A short forward hop onto the force plate, landing on the same leg and freezing, shows how quickly each leg settles (time to stabilisation, TTS) and how hard it lands (peak landing force, ×BW). Vertical TTS is reliable enough to track (between-day ICC 0.83; a change over about 125 ms is real) ([Byrne 2021](/philosophy/sources#byrne2021-tts-reliability)), but front–back and side-to-side TTS are not ([Kates 2026](/philosophy/sources#kates2026-tts-equivalence)), and the calculation method changes the number, so TSP must use one method forever. Knees after ACL injury take longer to stabilise ([Chen 2026](/philosophy/sources#chen2026-landing-stability-acl-meta)), and left–right landing-force asymmetry at return to sport was linked to later ACL injury ([Rivarola 2026](/philosophy/sources#rivarola2026-landing-asymmetry-contralateral-acl)). No transferable norms exist; TSP compares legs and retests. A slow or uneven landing calls for landing-stabilisation and strength training, which are the parts of ACL-prevention programs that work ([Petushek 2019](/philosophy/sources#petushek2019-acl-guidelines)).

## 1. What it measures and why TSP uses it
- **Time to stabilisation (TTS, s):** time from touchdown until the ground-reaction force settles to a steady range. Vertical TTS is the main metric.
- **Peak landing force (×BW)** and **landing-force asymmetry** between legs, (L − R)/max × 100.
- Why TSP uses it:
  - Single-leg landings are a main ACL mechanism in Australian football and netball ([Webster 2021](/philosophy/sources#webster2021-acl-afl-review)); the [Aussie rules page](/philosophy/aussie-rules) lists a landing test under "reactive strength, landing and deceleration control", to target training rather than predict injury.
  - Sprinting: every stride is a single-leg landing (`lib/sports.ts`).
  - Return to sport: knees with ACL injury or reconstruction needed more time to stabilise after forward jump-landings (vertical SMD 0.66, AP SMD 0.44) ([Chen 2026](/philosophy/sources#chen2026-landing-stability-acl-meta)); a single-leg stability deficit predicted a second ACL injury ([Paterno 2010](/philosophy/sources#paterno2010-second-acl-landing)).

## 2. TSP protocol
*(practice, built on the sources below; TSP guide in `lib/testGuides.ts`)*
- **Prerequisite:** controlled two-leg landing first (TSP safety rule).
- **Set-up:** Fight Tech plate; tape a start line behind the plate. **Standardise the hop distance** (e.g. a fixed fraction of leg length, or a fixed mark per athlete recorded on the file) so the landing load is the same each test. Published TTS work used fixed drop heights (20 cm ([Byrne 2021](/philosophy/sources#byrne2021-tts-reliability)); 15–25 cm in children ([García-Massó 2019](/philosophy/sources#garciamasso2019-tts-children)); 50 cm in elite skiers ([Kates 2026](/philosophy/sources#kates2026-tts-equivalence))), not forward hops; a forward hop and stick was used in [Tait 2026](/philosophy/sources#tait2026-landing-neuromuscular-capacity).
- **Hold:** hands on hips, freeze for **at least 5 s** (TSP's current 2–3 s is too short for most TTS methods, which need a stable reference period at the end of the trial ([Kates 2026](/philosophy/sources#kates2026-tts-equivalence))). Junior gymnast work analysed a 5 s post-landing window ([Kishi 2026](/philosophy/sources#kishi2026-landing-junior-gymnasts)).
- **Trials:** 1–2 practice, then **5 valid landings per leg**, alternating legs, 30 s rest; report the mean. The most reliable published TTS used five trials averaged ([Kates 2026](/philosophy/sources#kates2026-tts-equivalence) ICC(2,5)).
- **Invalid:** landing off the plate, free foot touching, hands off hips, extra hop.
- **Record:** vertical TTS, peak vertical force (×BW), each leg; screenshot `First-Last_LAND-L_1.png` / `_LAND-R_1.png`. The pipeline does **not** parse landing yet; proposed keys `land_tts_L/R` (s), `land_pk_L/R` (×BW), `land_asym` (%). Confirm what TTS method the Fight Tech app uses, if any, and keep it fixed.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| TTS calculation method (raw, sequential average, polynomial fit and equivalence methods give different values; sequential average depends on trial length; polynomial fit overestimates) ([Kates 2026](/philosophy/sources#kates2026-tts-equivalence)) | One method, one trial length, forever. |
| Axis (AP and ML TTS have poor reliability) ([Kates 2026](/philosophy/sources#kates2026-tts-equivalence)) | Report vertical TTS only. |
| Hop distance / drop height | Fixed per athlete; record it *(practice)*. |
| Number of trials | Mean of 5 ([Kates 2026](/philosophy/sources#kates2026-tts-equivalence)). |
| Arm use, footwear, surface | Hands on hips, same shoes or barefoot *(practice)*. |
| Fatigue | Test before sprints and repeated jumps *(practice)*. |
| Body-mass change | Report force in ×BW *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change / MDC | Source |
|---|---|---|---|---|---|---|
| Vertical TTS, single-leg 20 cm drop, between-day | 19 healthy adults | 0.83 | – | – | MDC 123.8 ms | [Byrne 2021](/philosophy/sources#byrne2021-tts-reliability) |
| Vertical TTS, within-day | same | 0.72 | – | – | MDC 171.6 ms | [Byrne 2021](/philosophy/sources#byrne2021-tts-reliability) |
| Vertical TTS, equivalence method, mean of 5 | 26 elite freestyle skiers, 50 cm drop | 0.78 | – | SEM 35–38 ms | – | [Kates 2026](/philosophy/sources#kates2026-tts-equivalence) |
| AP / ML TTS | same | poor to moderate (ML below zero in some settings) | – | – | – | [Kates 2026](/philosophy/sources#kates2026-tts-equivalence) |
| TTS (wavelet method), all axes, 15–25 cm | 30 children, 10.2 y | substantial to good | – | low SEM | – | [García-Massó 2019](/philosophy/sources#garciamasso2019-tts-children) |
| Peak landing force, single-leg hop | – | – | – | – | – | **No reliability study read** |

- **TSP rule:** a change in vertical TTS bigger than **125 ms** (between-day MDC ([Byrne 2021](/philosophy/sources#byrne2021-tts-reliability))) counts as real. Peak landing force and landing asymmetry are reported but not scored for change until TSP has its own retest data *(practice)*.

## 5. Norms
- **No published norm found** for single-leg hop-and-stick TTS or landing force that transfers to the Fight Tech plate: values depend on drop height or hop distance, sampling, filtering and TTS method ([Kates 2026](/philosophy/sources#kates2026-tts-equivalence)).
- What the comparison studies show (direction only):
  - ACL-injured or reconstructed knees stabilise more slowly than healthy knees after forward landings ([Chen 2026](/philosophy/sources#chen2026-landing-stability-acl-meta)).
  - In junior gymnasts landing from 20 cm, high-school (post-PHV) athletes landed with lower peak force, shorter CoP paths and better shock absorption than primary and junior-high athletes; the two younger groups did not differ ([Kishi 2026](/philosophy/sources#kishi2026-landing-junior-gymnasts)).
- **TSP benchmark check:** no `land_*` keys exist in `lib/sports.ts`. The evidence supports comparing legs and the athlete's own history only, and building Fight Tech norms from TSP data.

## 6. Juniors and growth
- Landing control and shock absorption improve with age, particularly after peak height velocity ([Kishi 2026](/philosophy/sources#kishi2026-landing-junior-gymnasts)). Expect pre-PHV and mid-PHV athletes to land harder and settle more slowly; do not label it a deficit without the age context *(practice)*.
- TTS can be measured reliably in 10-year-olds with a suitable method ([García-Massó 2019](/philosophy/sources#garciamasso2019-tts-children)).
- Landing is trainable early: a 6-week neuromuscular program in 11–13-year-old netballers cut peak landing force and improved knee alignment ([Hopper 2017b](/philosophy/sources#hopper2017-frontiers-netball-landing)).
- Girls from about 12: landing and deceleration are priorities ([Aussie rules page](/philosophy/aussie-rules), [development page](/philosophy/development)).

## 7. Interpreting the result
- **Slow TTS on both legs:** general landing control; pair with single-leg balance (`sl_balance`) and soleus/IMTP strength *(practice)*.
- **High peak landing force:** stiff, "loud" landing. Greater IMTP peak force and ankle proprioception went with lower peak force in the first 40 ms of a single-leg forward-hop landing ([Tait 2026](/philosophy/sources#tait2026-landing-neuromuscular-capacity)), so strength is part of the fix.
- **One leg slower or landing-force asymmetry:** check injury history; pair with single-leg CMJ and knee extension. In 500 patients after ACL reconstruction, each 1-SD increase in peak vertical force asymmetry on a single-leg landing at return to sport raised the risk of a contralateral ACL injury (HR 1.47) ([Rivarola 2026](/philosophy/sources#rivarola2026-landing-asymmetry-contralateral-acl), single cohort). In healthy athletes, asymmetries are not reliable injury predictors ([Guan 2022](/philosophy/sources#guan2022-asymmetry-injury)): use them to target training.
- TSP is not a medical service: after knee injury, landing results go to the treating clinician.

## 8. What to train when it is low
- Landing-stabilisation exercises (hop-and-stick, drop-and-stick, snap-downs, deceleration drills) plus lower-body strength: these components drove the benefit of ACL-prevention programs (OR 0.51 overall, 0.38 in school-age athletes) ([Petushek 2019](/philosophy/sources#petushek2019-acl-guidelines)).
- Neuromuscular landing programs work in young girls ([Hopper 2017b](/philosophy/sources#hopper2017-frontiers-netball-landing)).
- Calf and whole-body strength (soleus, IMTP) for force absorption ([Tait 2026](/philosophy/sources#tait2026-landing-neuromuscular-capacity)).
- Philosophy: [Aussie rules](/philosophy/aussie-rules) (stick-landing drills), [cricket](/philosophy/cricket) (hop and stick 3 × 4/leg), [development](/philosophy/development) (hop-and-stick 2 × 4–5 each leg). Exercise cards in `research/exercises/` when written.

## 9. Gaps and open questions
- No reliability data for forward hop-and-stick (rather than drop landing) TTS or peak force, or for the Fight Tech plate.
- Unknown whether the Fight Tech app calculates TTS, and by which method.
- No youth norms by age, sex or maturity for single-leg TTS.
- Rivarola 2026 is a single cohort with an unusually high contralateral injury rate (24%); needs replication.

## Numbers for the report
```json
{
  "land_tts_L": {"proposed_key": true, "unit": "s (vertical)", "cv_pct": null, "real_change_s": 0.125, "source": "byrne2021-tts-reliability"},
  "land_tts_R": {"proposed_key": true, "unit": "s (vertical)", "cv_pct": null, "real_change_s": 0.125, "source": "byrne2021-tts-reliability"},
  "land_pk_L": {"proposed_key": true, "unit": "xBW", "cv_pct": null, "real_change_pct": null, "source": null},
  "land_pk_R": {"proposed_key": true, "unit": "xBW", "cv_pct": null, "real_change_pct": null, "source": null},
  "land_asym": {"proposed_key": true, "cv_pct": null, "real_change_pct_points": null, "source": null}
}
```

## Sources
- byrne2021-tts-reliability
- kates2026-tts-equivalence
- garciamasso2019-tts-children
- chen2026-landing-stability-acl-meta
- paterno2010-second-acl-landing
- rivarola2026-landing-asymmetry-contralateral-acl
- tait2026-landing-neuromuscular-capacity
- kishi2026-landing-junior-gymnasts
- hopper2017-frontiers-netball-landing
- petushek2019-acl-guidelines
- guan2022-asymmetry-injury
- webster2021-acl-afl-review
