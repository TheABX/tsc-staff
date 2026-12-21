# Isometric soleus push (SOL)

> Library: tests · id `soleus` · researched 2026-12-19 · 18 sources · staff review: pending

## Summary
A seated, knee-bent calf push on the inline load cell, each leg, as an index of soleus strength. In running the soleus carries the largest muscle force (about 7–9 ×BW in running) ([Dorn 2012](/philosophy/sources#dorn2012)), and runners with Achilles tendinopathy show soleus-driven weakness ([O'Neill 2019](/philosophy/sources#oneill2019-achilles-soleus)). Within-session reliability is excellent (ICC ≥0.91) but between-day data are thin ([Williams 2026](/philosophy/sources#williams2026-plantarflexor-forceplate-review)); the best estimate of a real change is **about 0.15 ×BW** per leg ([Glaied 2025](/philosophy/sources#glaied2025-plantarflexion-reliability)). The largest normative study (700 athletes, incl. Australian football) found a mean of **1.63 ±0.33 ×BW** ([Green 2026](/philosophy/sources#green2026-soleus-norms)), so **TSP's field-sport band of 2.0–2.6 ×BW looks too high** for a seated test. Numbers depend heavily on the rig and position.

## 1. What it measures and why TSP uses it
- Plantarflexor force with the knee bent about 90°, which shortens the gastrocnemius so the soleus does more. Bending the knee cut plantarflexion torque by 31% and gastrocnemius activity by 35%, while soleus activity rose 15–28% ([Kovács 2024](/philosophy/sources#kovacs2024-knee-position-soleus)). The test is soleus-*biased*, not soleus-only. Confidence: **moderate**.
- Why it matters:
  - The soleus supplies most vertical support in running up to about 7 m/s ([Dorn 2012](/philosophy/sources#dorn2012)); soleus size was the muscle measure most related to marathon time (r = 0.77) ([Kovács 2020](/philosophy/sources#kovacs2020)).
  - Achilles tendinopathy goes with plantarflexor weakness: 9–13% on the affected side ([Hasani 2021](/philosophy/sources#hasani2021)), large concentric and eccentric deficits ([McAuliffe 2019](/philosophy/sources#mcauliffe2019)), mostly from the soleus and on both legs ([O'Neill 2019](/philosophy/sources#oneill2019-achilles-soleus)).
  - Calf strain is a top-3 cause of missed AFL matches ([AFL 2024](/philosophy/sources#afl2023-injury-report)); 13–21% recur within two years ([Green 2025](/philosophy/sources#green2025-calf-recurrence-afl)).
- In the sprinting, middle-distance, Aussie rules and Hyrox batteries (`lib/sports.ts`).

## 2. TSP protocol
*(practice, built on [Rhodes 2022](/philosophy/sources#rhodes2022-soleus-reliability), [Glaied 2025](/philosophy/sources#glaied2025-plantarflexion-reliability), [Williams 2026](/philosophy/sources#williams2026-plantarflexor-forceplate-review))*
- **Equipment:** inline pull load cell. Athlete seated, hip and knee at about 90°, ball of the foot on a block/step so the ankle starts in a set dorsiflexion, strap over the distal thigh just above the knee, load cell anchored to the floor directly below. The cell reads the push only (no body or leg weight).
- **Published rigs differ:** bar across the knee with feet on force plates ([Rhodes 2022](/philosophy/sources#rhodes2022-soleus-reliability)); force measured at the distal femur in a frame ([Norris 2026](/philosophy/sources#norris2026-acl-soleus)); seated machines in maximal dorsiflexion ([Green 2026](/philosophy/sources#green2026-soleus-norms), [Lee 2023](/philosophy/sources#lee2023-rugby-plantarflexion-norms)); kneeling on a plate ([McMahon 2023](/philosophy/sources#mcmahon2023-kipft-youth)).
- **Warm-up:** calf raises, then 50% and 75% efforts each leg.
- **Trials:** 3 maximal 3–5 s pushes per leg, about 60 s rest, alternating legs; best trial counts. Published protocols used 3 efforts of 3 s after 50/75% warm-ups ([Rhodes 2022](/philosophy/sources#rhodes2022-soleus-reliability)) or best of 4 ([Glaied 2025](/philosophy/sources#glaied2025-plantarflexion-reliability)).
- **Valid trial:** heel rises smoothly, thigh stays under the strap, no pushing through the hands or trunk, no hip lift.
- **What TSP stores:** `sol_L` / `sol_R` = peak pull ÷ body mass (×BW; pull read as kg-force), and `sol_asym`.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Ankle start angle (more dorsiflexion = longer soleus) | Same block height and foot mark; norms used maximal dorsiflexion ([Green 2026](/philosophy/sources#green2026-soleus-norms)) or ~20° ([McMahon 2023](/philosophy/sources#mcmahon2023-kipft-youth)). |
| Knee angle | 90° (goniometer); the knee angle changes how much the gastrocnemius helps ([Kovács 2024](/philosophy/sources#kovacs2024-knee-position-soleus)). |
| Strap position on the thigh | Same distance from the knee; record it. |
| Pushing through hands/trunk | Arms crossed ([McMahon 2023](/philosophy/sources#mcmahon2023-kipft-youth)) or hands on the thighs, not the rig. |
| Footwear | Socks or the same shoes each time ([McMahon 2023](/philosophy/sources#mcmahon2023-kipft-youth) used socks). |
| Season stage / fatigue | Values were higher at the start of pre-season than at the end of season in youth footballers ([McMahon 2023](/philosophy/sources#mcmahon2023-kipft-youth)); test at the same point of the week, ≥48 h after hard running *(practice)*. |
| Calf or Achilles pain | Record pain 0–10; a painful test is not a strength score *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| Peak force, review of 20 studies (portable plates), within session | Mixed | ≥0.91 | – | – | between-day data only in 3 studies | [Williams 2026](/philosophy/sources#williams2026-plantarflexor-forceplate-review) |
| Seated plantarflexion, force plate, 1–6 days apart | 61 adults, 40 y | 0.976 | – | – | MDC 118 N = **14.8% of body weight** | [Glaied 2025](/philosophy/sources#glaied2025-plantarflexion-reliability) |
| Seated soleus, bar on knee, between days | 30 academy footballers | r 0.79–0.89 | – | SEM 9.1% (R), 12.5% (L) | – | [Rhodes 2022](/philosophy/sources#rhodes2022-soleus-reliability) |
| Kneeling plantarflexion, within session | 21 youth footballers, 17.8 y | 0.95–0.98 | 3.0–4.2 | – | – | [McMahon 2023](/philosophy/sources#mcmahon2023-kipft-youth) |
| Seated, frame at distal femur | 55 ACL-injured adults | reliable | – | MDC95 226–231 N | – | [Norris 2026](/philosophy/sources#norris2026-acl-soleus) |

**TSP rule:** a change in `sol_L` or `sol_R` **bigger than 0.15 ×BW** (about 8–10% for a typical score) counts as real ([Glaied 2025](/philosophy/sources#glaied2025-plantarflexion-reliability)). Because one football study found SEM up to 12.5% ([Rhodes 2022](/philosophy/sources#rhodes2022-soleus-reliability)), confirm a change on a second test before changing a program *(practice)*. `sol_asym` below 10% is not acted on alone *(practice)*.

## 5. Norms
All are knee-bent (soleus-biased) tests. Different rigs give different numbers; none used a pull-only load cell like TSP.

| Group | ×BW per leg (mean ± SD) | Rig | Source |
|---|---|---|---|
| 700 athletes (AF, soccer, ballet, basketball, baseball; 56% elite) | 1.63 ± 0.33 | seated machine, max dorsiflexion | [Green 2026](/philosophy/sources#green2026-soleus-norms) |
| 355 pro rugby union men | 1.86 ± 0.31 (forwards 1.75, backs 2.00) | seated machine (Fysiometer) | [Lee 2023](/philosophy/sources#lee2023-rugby-plantarflexion-norms) |
| 21 youth footballers, 17.8 y | 1.93–2.05 | kneeling, force plate | [McMahon 2023](/philosophy/sources#mcmahon2023-kipft-youth) |
| 30 academy footballers, 22.8 y | ≈2.5 (1,734–1,846 N at 70.6 kg; our calculation) | seated, bar on knee, force plates | [Rhodes 2022](/philosophy/sources#rhodes2022-soleus-reliability) |

- Higher relative strength went with elite level, male sex and doing calf-focused strength training; it fell with age ([Green 2026](/philosophy/sources#green2026-soleus-norms)). Sport- and sex-specific values are in that paper but not in the abstract read.
- **No peer-reviewed norm for runners was found.** Practitioner targets of "1.5–2 ×BW" circulate online but could not be traced to a study.

**How TSP's bands compare:**
- **Field sports (sprinting, AFL) `sol_L/R` 2.0–2.6 ×BW ("Practitioner · field sports"):** above the mean of 700 mostly elite athletes including AFL players (1.63) and of pro rugby players (1.86). On a seated test, most good athletes would score "low". It matches only the bar-on-knee force-plate rig ([Rhodes 2022](/philosophy/sources#rhodes2022-soleus-reliability)). Suggest about **1.6–2.0 ×BW** for seated knee-bent tests until TSP has local data *(practice, from Green 2026 and Lee 2023)*.
- **Middle distance 1.6–2.2 ×BW ("Published · runners"):** no runner study found to support it; its lower end matches the 700-athlete mean ([Green 2026](/philosophy/sources#green2026-soleus-norms)). Relabel the source "Practitioner".
- Whatever the band, TSP's pull-only load-cell rig has not been compared with these rigs. Test 10 athletes on both the load cell and the Fight Tech plates in the same seated set-up to see whether the numbers line up *(practice)*.

## 6. Juniors and growth
- The only youth data found are older academy footballers (17.8 y, ~2.0 ×BW kneeling) ([McMahon 2023](/philosophy/sources#mcmahon2023-kipft-youth)). **No norms or reliability were found for under-16s or for girls.**
- Adolescent muscles can outgrow tendon stiffness, raising tendon strain; heavy, slow isometrics are proposed to build tendon in step with muscle ([Mersmann 2017](/philosophy/sources#mersmann2017-youth-muscle-tendon)). Confidence: **emerging**.
- Heel pain in a growing child (possible Sever's) is a reason to skip the maximal test and refer *(practice)*.

## 7. Interpreting the result
- **Low on both sides:** calf capacity is a training priority for runners and field-sport athletes *(practice)*. Expect weakness in anyone with Achilles symptoms ([O'Neill 2019](/philosophy/sources#oneill2019-achilles-soleus), [Hasani 2021](/philosophy/sources#hasani2021)).
- **Not an injury predictor on its own.** No strength-based risk factor for calf strain has been established; older age and a previous calf strain are the main risks ([Green 2017](/philosophy/sources#green2017-calf-strain-risk)).
- **One side clearly lower, confirmed:** after a past calf strain, Achilles problem or ACL injury (ACL-injured limbs were 13–25% weaker ([Norris 2026](/philosophy/sources#norris2026-acl-soleus))), extra single-leg calf work on that side and check with the 10/5 hop test *(practice)*.
- Pair with: 10/5 repeated hops (ankle stiffness), single-leg balance, running history.

## 8. What to train when it is low
- Heavy seated (bent-knee) calf raises and isometric soleus holds; the philosophy pages already program these (e.g. "Isometric soleus 4 × 20 s heavy", [/philosophy/cricket](/philosophy/cricket); soleus raises in [/philosophy/aussie-rules](/philosophy/aussie-rules)).
- Tendon-focused isometrics at ≥70% intensity ([Oranchuk 2019](/philosophy/sources#oranchuk2019-isometric-review)), e.g. 5 × 4 contractions at 85–90% with about 3 s of high strain for adolescents ([Mersmann 2017](/philosophy/sources#mersmann2017-youth-muscle-tendon)).
- Athletes who did calf-focused strength training were relatively stronger ([Green 2026](/philosophy/sources#green2026-soleus-norms)) (cross-sectional).

## 9. Gaps and open questions
- No runner norms; no junior (<16) or female youth norms; no data for a pull-only load-cell rig.
- Between-day reliability is thinly studied ([Williams 2026](/philosophy/sources#williams2026-plantarflexor-forceplate-review)).
- No prospective study linking a soleus strength score to calf strain or Achilles injury was found.
- The 700-athlete paper's sport-by-sex tables (incl. AF) should be read in full to set TSP bands.

## Numbers for the report
```json
{
  "sol_L": {"cv_pct": null, "swc_pct": null, "real_change_abs_xbw": 0.15, "real_change_pct": 10, "norm_mean_xbw": 1.63, "norm_sd_xbw": 0.33, "source": "glaied2025-plantarflexion-reliability; green2026-soleus-norms"},
  "sol_R": {"cv_pct": null, "swc_pct": null, "real_change_abs_xbw": 0.15, "real_change_pct": 10, "norm_mean_xbw": 1.63, "norm_sd_xbw": 0.33, "source": "glaied2025-plantarflexion-reliability; green2026-soleus-norms"},
  "sol_asym": {"real_change_pct_points": null, "act_below_pct": 10, "note": "practice; no published asymmetry reliability for this test", "source": null}
}
```

## Sources
- dorn2012
- kovacs2024-knee-position-soleus
- kovacs2020
- hasani2021
- mcauliffe2019
- oneill2019-achilles-soleus
- afl2023-injury-report
- green2025-calf-recurrence-afl
- green2017-calf-strain-risk
- rhodes2022-soleus-reliability
- glaied2025-plantarflexion-reliability
- williams2026-plantarflexor-forceplate-review
- norris2026-acl-soleus
- mcmahon2023-kipft-youth
- green2026-soleus-norms
- lee2023-rugby-plantarflexion-norms
- mersmann2017-youth-muscle-tendon
- oranchuk2019-isometric-review
