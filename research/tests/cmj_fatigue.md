# Jump power under fatigue (CMJF)

> Library: tests · id `cmj_fatigue` · researched 2026-12-19 · 20 sources · staff review: pending

## Summary
A fresh CMJ, a standardised hard bout (wall balls, lunges, burpee broad jumps), then CMJs again: the percentage drop in jump height (`cmjf_drop`) shows how well leg power holds up when tired, which is what the second half of a Hyrox race demands. **No published study has measured CMJ after Hyrox or Hyrox stations**; the only Hyrox physiology study measured heart rate, lactate and effort, not jumps ([Brandt 2025](/philosophy/sources#brandt2025-hyrox-determinants)). The method is well supported in general: CMJ loss tracks the mechanical and metabolic cost of a session (r 0.91–0.97 with velocity loss and lactate) ([Sanchez-Medina 2011](/philosophy/sources#sanchezmedina2011-velocity-loss-fatigue)), and CrossFit-style workouts dropped jump height 4–7% ([Mate-Munoz 2017](/philosophy/sources#matemunoz2017-crossfit-cmj-fatigue)). **TSP rule: a drop under about 5% is within noise (no real fatigue); 5–10% is moderate; over 10% is large. A change in an athlete's drop between two tests of more than about 6 percentage points is real.** This is an adult test; juniors fatigue less and recover faster ([Ratel 2006](/philosophy/sources#ratel2006-child-fatigue-review)).

## 1. What it measures and why TSP uses it
- Fatigue resistance of leg power after work similar to Hyrox stations. Hyrox finishes with lunges and wall balls, and the highest heart rate, lactate and effort of the race came during the final wall-ball station ([Brandt 2025](/philosophy/sources#brandt2025-hyrox-determinants)).
- Running is about half of Hyrox race time and best matches overall ranking; strength stations reshuffle rankings more among slower athletes ([Rappelt 2026](/philosophy/sources#rappelt2026-hyrox-performance-trends)). So CMJF is most useful for athletes who lose time on the stations *(practice)*.
- CMJ is the most used neuromuscular fatigue test ([Alba-Jimenez 2022](/philosophy/sources#albajimenez2022-nm-fatigue), [Claudino 2017](/philosophy/sources#claudino2017-cmj-monitoring)) and is proposed for monitoring CrossFit/Hyrox-type training ([Rios 2025](/philosophy/sources#rios2025-functional-fitness-monitoring)).
- The same idea applies to team sport, where CMJ is used after games: jump height fell about 4% and RSImod about 7% immediately after AFLW matches ([Wilkinson 2025](/philosophy/sources#wilkinson2025-aflw-postmatch-cmj)).

## 2. TSP protocol
*(practice, built on the sources below; no published Hyrox protocol exists)*
- **Before:** the fresh CMJ from the main battery (`cmj_jh`) is the "before" value (`lib/sports.ts`, Hyrox `cmj`). Run CMJF **last** in the session, after all other tests.
- **Bout:** one fixed bout, the same every time for that athlete, written on the session (e.g. a set number of wall balls, walking lunges and burpee broad jumps at Hyrox division loads, done for time) *(practice)*. Record the bout (`cmjf_bout`), its time and RPE.
- **After:** 3 CMJs, hands on hips, starting **30–60 s** after the bout ends, about 15 s apart *(practice)*. Timing matters: jump power partly recovered between sets during interval work ([Mate-Munoz 2017](/philosophy/sources#matemunoz2017-crossfit-cmj-fatigue)), so a later test will under-read fatigue.
- **Record:** `cmjf_post` and `cmjf_drop` = (fresh − post) / fresh × 100. `lib/parse.ts` currently uses the **best** fresh and best post jump. The **mean** of the jumps is more sensitive to fatigue ([Claudino 2017](/philosophy/sources#claudino2017-cmj-monitoring)); store mean-based drop as well. Also store RSImod and time-to-take-off before and after: strategy and eccentric variables often change more than height ([Gathercole 2015](/philosophy/sources#gathercole2015-cmj-alt-fatigue), [Wilkinson 2025](/philosophy/sources#wilkinson2025-aflw-postmatch-cmj)).
- **Safety:** stop if technique on wall balls or lunges breaks down badly; do not test athletes with a current lower-limb injury *(practice)*.

## 3. Keeping it the same every time
| What moves the result | Evidence | TSP rule |
|---|---|---|
| Bout content and intensity | Different workouts give different drops: −6.5% (pull-ups/push-ups/air squats), −7.4% (power cleans), −3.6% (interval rope jumps) ([Mate-Munoz 2017](/philosophy/sources#matemunoz2017-crossfit-cmj-fatigue)) | Identical bout, loads and target each test; record time and RPE. |
| Time from bout to jump | Partial recovery within minutes in interval work ([Mate-Munoz 2017](/philosophy/sources#matemunoz2017-crossfit-cmj-fatigue)) | First jump at 30–60 s, timed. |
| Best vs average | Average more sensitive ([Claudino 2017](/philosophy/sources#claudino2017-cmj-monitoring)) | Report mean-based drop as the main number. |
| Arm swing | Hands-on-hips suggested for fatigue checks ([Heishman 2020](/philosophy/sources#heishman2020-cmj-armswing-reliability)) | Hands on hips before and after. |
| Pre-test fatigue | CMJ needed 48–72 h to recover after a match or HIIT week ([Brownstein 2017](/philosophy/sources#brownstein2017-soccer-nm-fatigue), [Wiewelhove 2015](/philosophy/sources#wiewelhove2015-hiit-fatigue-markers)) | No hard legs session in the 48 h before. |
| Force-plate methods | Methods across fatigue studies vary too much to pool ([Badby 2025](/philosophy/sources#badby2025-force-plate-monitoring-scoping)) | Same plates, zeroing and weighing each time. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| CMJ jump height (between days) | Academy boys | 0.92 | – | 3.8–4.0% | – | [Blanchard 2026](/philosophy/sources#blanchard2026-youth-cmj-snr) |
| CMJ jump height | Active adults | – | < 5 | – | – | [Anicic 2023](/philosophy/sources#anicic2023-cmj-what-to-report) |
| Most CMJ variables (intra- and interday) | College team-sport men | – | < 10 | – | Mean power, peak velocity, flight time, force at zero velocity changed more than CV in most individuals after fatigue | [Gathercole 2015](/philosophy/sources#gathercole2015-cmj-alt-fatigue) |
| Mean force (single CMJ) | Elite Australian Rules | – | 1.08 | below SWC | Only variable with TE < SWC | [Cormack 2008](/philosophy/sources#cormack2008-cmj-reliability-afl) |

**No study reported the reliability of a pre-to-post fatigue drop itself.** The drop is a difference of two noisy numbers, so its noise is larger than either. With a jump-height typical error of about 4% per value, the noise in a drop is about √2 × 4 ≈ 5.7% *(practice calculation from [Blanchard 2026](/philosophy/sources#blanchard2026-youth-cmj-snr), [Hopkins 2004](/philosophy/sources#hopkins2004-interpret-changes))*. Within one session it is likely smaller, because day-to-day variation drops out.

**TSP rules:**
- **Is there real fatigue?** A drop of **≥ 5%** in mean jump height is treated as real fatigue; under 5% is within noise *(practice, about 1–1.5 × within-session noise)*.
- **Has fatigue resistance changed between two tests?** Only if `cmjf_drop` differs by **≥ 6 percentage points** (e.g. 12% → 6%) *(practice, ≈ noise of a drop)*.

## 5. Norms
What drop to expect after hard work (adults, jump height):

| Situation | Drop | Source |
|---|---|---|
| CrossFit gymnastics WOD (20 min pull-ups, push-ups, air squats), trained men | −6.5% | [Mate-Munoz 2017](/philosophy/sources#matemunoz2017-crossfit-cmj-fatigue) |
| CrossFit power-clean WOD (5 min at 40% 1RM) | −7.4% | [Mate-Munoz 2017](/philosophy/sources#matemunoz2017-crossfit-cmj-fatigue) |
| CrossFit interval rope-jump WOD | −3.6% (not significant) | [Mate-Munoz 2017](/philosophy/sources#matemunoz2017-crossfit-cmj-fatigue) |
| AFLW match, immediately after | ≈ −4% (RSImod ≈ −7%) | [Wilkinson 2025](/philosophy/sources#wilkinson2025-aflw-postmatch-cmj) |
| Six-day HIIT block (11 sessions), team-sport athletes | −8.4%; rebound jumps −17.4% | [Wiewelhove 2015](/philosophy/sources#wiewelhove2015-hiit-fatigue-markers) |

- **No Hyrox norm exists.** TSP's Hyrox `cmjf_drop` benchmark is "Baseline" (no band), which is correct. Track each athlete against themselves.
- Based on the table, a drop of about 4–8% after a hard bout is typical in trained adults; above 10% suggests poor fatigue resistance or an over-hard bout *(practice)*.

## 6. Juniors and growth
- Children resist fatigue better than adults during repeated high-intensity work and recover faster ([Ratel 2006](/philosophy/sources#ratel2006-child-fatigue-review)). A small drop in a child does not mean the same as in an adult.
- The test is built for adult Hyrox athletes. **TSP does not run CMJF on juniors under 16** *(practice)*; use the CMJ readiness check instead.
- For older juniors (16–17) in Hyrox-style training, use lighter loads and a shorter bout *(practice)*.

## 7. Interpreting the result
- **Small drop, high fresh CMJ:** powerful and fatigue-resistant.
- **Big drop, high fresh CMJ:** power is there but fades; train strength-endurance and station-specific work (lunges and wall balls into jumps) — matches `lib/report.ts` advice *(practice)*.
- **Small drop, low fresh CMJ:** little power to lose; build fresh power and strength first (CMJ, IMTP, isometric squat) *(practice)*.
- **Big drop with slow bout time:** the athlete went hard; compare drop with bout time and RPE before judging *(practice)*.
- **Left–right under fatigue:** whether fatigue changes asymmetry depends on the task and variable; no consistent effect ([Heil 2020](/philosophy/sources#heil2020-fatigue-asymmetry-review)). Note it, don't act on one test.
- Pair with the 1 km run (`run_1km`): running is about half of Hyrox time ([Rappelt 2026](/philosophy/sources#rappelt2026-hyrox-performance-trends)).

## 8. What to train when it is low
- Leg strength first (IMTP, isometric squat, split squat results guide it) ([Suchomel 2016](/philosophy/sources#suchomel2016-importance-strength)).
- Then strength-endurance and station practice: lunges and wall balls into short jump sets, building volume gradually (`lib/report.ts`) *(practice)*.
- Aerobic base: faster Hyrox finish related to higher VO2max and endurance training volume ([Brandt 2025](/philosophy/sources#brandt2025-hyrox-determinants)).
- Use velocity or jump loss to cap fatigue in strength sessions: CMJ loss tracks velocity loss and lactate ([Sanchez-Medina 2011](/philosophy/sources#sanchezmedina2011-velocity-loss-fatigue)).

## 9. Gaps and open questions
- No study has measured CMJ before and after Hyrox, a Hyrox simulation or Hyrox stations.
- No reliability data for a pre–post fatigue drop; TSP's thresholds are practice built from single-jump reliability.
- No standard bout exists; TSP's bout must be fixed in writing so results are comparable.
- `lib/parse.ts` uses best fresh vs best post; the evidence favours means and strategy variables.

## Numbers for the report
```json
{
  "cmjf_drop": {"cv_pct": null, "swc_pct": null, "real_change_pct": null, "real_fatigue_drop_pct_practice": 5.0, "real_change_between_tests_points_practice": 6.0, "typical_adult_drop_pct": [4, 8], "source": "matemunoz2017-crossfit-cmj-fatigue; wilkinson2025-aflw-postmatch-cmj; blanchard2026-youth-cmj-snr (thresholds are practice)"},
  "cmjf_post": {"cv_pct": 4.0, "swc_pct": null, "real_change_pct": 8.0, "source": "blanchard2026-youth-cmj-snr; anicic2023-cmj-what-to-report"}
}
```

## Sources
- albajimenez2022-nm-fatigue
- anicic2023-cmj-what-to-report
- badby2025-force-plate-monitoring-scoping
- blanchard2026-youth-cmj-snr
- brandt2025-hyrox-determinants
- brownstein2017-soccer-nm-fatigue
- claudino2017-cmj-monitoring
- cormack2008-cmj-reliability-afl
- gathercole2015-cmj-alt-fatigue
- heil2020-fatigue-asymmetry-review
- heishman2020-cmj-armswing-reliability
- hopkins2004-interpret-changes
- matemunoz2017-crossfit-cmj-fatigue
- rappelt2026-hyrox-performance-trends
- ratel2006-child-fatigue-review
- rios2025-functional-fitness-monitoring
- sanchezmedina2011-velocity-loss-fatigue
- suchomel2016-importance-strength
- wiewelhove2015-hiit-fatigue-markers
- wilkinson2025-aflw-postmatch-cmj
