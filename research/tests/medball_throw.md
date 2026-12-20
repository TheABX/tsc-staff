# Medicine-ball throw (MBT) – proposed

> Library: tests · id `medball_throw` · researched 2026-12-19 · 19 sources · staff review: pending

*Proposed test: not in `lib/sports.ts` yet. Code `MBT` and the metric keys below are suggestions.*

## Summary
A seated chest throw (upper-body push power) and, for racquet and throwing sports, a standing overhead or side (rotational) throw, scored by distance. It is cheap, needs no new kit and covers what TSP's force plates cannot: **upper-body and rotational power**. In children and adolescents the seated chest throw is the most reliable version (pooled ICC 0.84 vs 0.72 standing) ([González-Devesa 2025](/philosophy/sources#gonzalezdevesa2025-mbt-youth-ma)). Throws relate moderately to serve speed in juniors (r ≈ 0.5–0.75) ([Fett 2020](/philosophy/sources#fett2020-serve-velocity-juniors), [Bilić 2024](/philosophy/sources#bilic2024-serve-speed-girls)) and separate national from regional junior tennis players ([Ulbricht 2016](/philosophy/sources#ulbricht2016-junior-tennis-fitness)). Distance depends heavily on **ball mass, set-up and body size**, so norms only transfer when the protocol matches exactly; a change of **about 0.5 m (≈10–15%)** on a seated 2 kg throw is a reasonable "real change" until TSP has its own data. Left–right differences in rotational throws are **not** reliable enough to act on ([Martín-Ruiz 2026](/philosophy/sources#martinruiz2026-rotational-mbt-youth)).

## 1. What it measures and why TSP uses it
- **Seated chest throw** (2 kg, back against a wall): upper-body push power with the legs and trunk taken out. Correlated with isometric shoulder ER (r 0.85) and IR (r 0.83) strength in junior tennis players ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)).
- **Standing overhead / backward overhead throw:** whole-body power through the trunk and arms; the backward overhead toss correlated r 0.91 with CMJ power in volleyball players ([Stockbrugger 2001](/philosophy/sources#stockbrugger2001-backward-mbt)), so it overlaps with the jump tests TSP already does.
- **Rotational (side) throw:** trunk rotation power for hitting, throwing and striking ([Martín-Ruiz 2026](/philosophy/sources#martinruiz2026-rotational-mbt-youth)).
- **Why TSP would add it:**
  - Tennis: medicine-ball throws are among the measures most related to serve speed (r 0.49–0.60 boys, 0.20–0.60 girls in 1,019 German juniors) ([Fett 2020](/philosophy/sources#fett2020-serve-velocity-juniors)) and to national ranking ([Ulbricht 2016](/philosophy/sources#ulbricht2016-junior-tennis-fitness)); a backward medicine-ball throw plus broad jump explained 72% of first-serve speed in elite junior boys ([Koya 2022](/philosophy/sources#koya-2022-serve-predictors)).
  - [/philosophy/missed](/philosophy/missed) lists rotational and overhead throws for tennis, cricket and hockey; [/philosophy/cricket](/philosophy/cricket) lists upper-body/rotational power as missing.
- **Which TSP sports:** tennis, cricket, hockey; also netball and basketball (passing) *(practice)*.

## 2. TSP protocol
**Equipment and whether TSP's kit can do it**
- **Needed:** medicine balls of fixed mass (1 kg for under-12s, 2 kg from 12 y; 3 kg optional for seniors) *(practice; 2 kg is the mass in the youth norms ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt), [Biggar 2022](/philosophy/sources#biggar2022-utah-smbt-norms)))*, a 10–15 m tape, chalk or a spotter for the first landing mark, a wall.
- **Force plates / load cell / timing gates:** not used.
- **VBT device:** could add ball velocity if it can be fixed to or inside the ball; an accelerometer inside the ball had a between-day error of 2.2% but read 7.9% high against a criterion, so it suits within-athlete tracking only ([Roe 2018](/philosophy/sources#roe2018-medball-accelerometer)). Check TSP's device before relying on this *(practice)*.

**Seated chest throw (main test; from [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt) and [Biggar 2022](/philosophy/sources#biggar2022-utah-smbt-norms))**
- Seated on the floor, legs straight, back, shoulders and head against the wall. Ball at the chest, elbows out.
- Chest pass straight ahead as far as possible; **back must stay on the wall**.
- 2–3 practice throws, 2 min rest, then 3–4 scored throws, about 1 min apart.
- Distance from the wall to the first contact of the ball. Record the **best** and the **mean** *(practice)*. Note: Cools subtracts an arm-length "zero point" and uses the mean of 4, so their numbers are about 1.5–2 m shorter than wall-to-ball distances ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt), [Biggar 2022](/philosophy/sources#biggar2022-utah-smbt-norms)).

**Optional sport-specific throws** *(practice)*
- **Standing overhead throw (tennis, cricket):** feet behind a line, ball overhead with both hands, no step; distance to first contact ([Bilić 2024](/philosophy/sources#bilic2024-serve-speed-girls)).
- **Rotational side throw, each side (tennis, cricket, hockey):** side-on to the line, throw across the body; 2 practice + 3 scored per side ([Martín-Ruiz 2026](/philosophy/sources#martinruiz2026-rotational-mbt-youth)).

**What TSP stores (proposed keys)**
- `mbt_chest` – seated chest throw, best distance, m; `mbt_ball_kg` – ball mass.
- `mbt_overhead` – standing overhead throw, m.
- `mbt_rot_L` / `mbt_rot_R` – rotational throw to each side, m (asymmetry shown but not flagged).

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Ball mass and size | Same ball every time; record mass. Norms are mass-specific. |
| Set-up (wall contact, floor vs bench, arm-length zero point) | Seated on the floor, back on the wall, distance from the wall. Never compare to norms measured another way ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)). |
| Learning effect | Scores rose from day 1 to day 2 in adolescents ([Martín-Ruiz 2026](/philosophy/sources#martinruiz2026-rotational-mbt-youth)). Give 2–3 practice throws; treat the first ever test as a familiarisation *(practice)*. |
| Body size | Distance favours taller, heavier children ([Jarnig 2026](/philosophy/sources#jarnig2026-mbt-body-size)); record height and mass. |
| Measuring the landing point | First contact, marked by a spotter, tape straight from the wall. |
| Warm-up and fatigue | Same upper-body warm-up (band work, 3 light throws); test before heavy upper-body sessions *(practice)*. |
| Ceiling height / indoor space | Same venue; a low ceiling flattens overhead throws *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest real change | Source |
|---|---|---|---|---|---|---|
| All throw protocols (9 studies) | children and adolescents, n = 293 | 0.80 (0.72–0.86) | – | – | – | [González-Devesa 2025](/philosophy/sources#gonzalezdevesa2025-mbt-youth-ma) |
| Seated chest throw (3 studies) | children and adolescents, n = 193 | 0.84 (0.48–0.96) | – | – | – | [González-Devesa 2025](/philosophy/sources#gonzalezdevesa2025-mbt-youth-ma) |
| Standing chest throw (4 studies) | n = 129 | 0.72 | – | – | – | [González-Devesa 2025](/philosophy/sources#gonzalezdevesa2025-mbt-youth-ma) |
| Seated chest throw, 2 kg, mean of 4 | 99 junior tennis players 9–18 y | 0.985 | – | – | – | [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt) |
| Rotational throw, between days | 204 adolescents, 14 y | 0.90 boys, 0.70–0.82 girls | – | SEM 0.34–0.44 m | MDC95 0.94–1.21 m | [Martín-Ruiz 2026](/philosophy/sources#martinruiz2026-rotational-mbt-youth) |
| Rotational throw asymmetry index | same | 0.22 | – | – | not usable | [Martín-Ruiz 2026](/philosophy/sources#martinruiz2026-rotational-mbt-youth) |
| Ball velocity, accelerometer in ball | 10 pro rugby players | – | 2.2 | – | – | [Roe 2018](/philosophy/sources#roe2018-medball-accelerometer) |

**No published CV or typical error for throw distance in youth was found.** Our estimate from the youth data: with SD about 0.3–0.8 m ([Biggar 2022](/philosophy/sources#biggar2022-utah-smbt-norms), [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)) and ICC 0.84 ([González-Devesa 2025](/philosophy/sources#gonzalezdevesa2025-mbt-youth-ma)), the SEM is about 0.15–0.3 m (our calculation: SD × √(1 − ICC)).

**TSP rule** *(practice, from the above)*:
- `mbt_chest`: a change **≥0.5 m or ≥12%**, whichever is larger, counts as real; repeat a surprising result.
- `mbt_rot_L/R`: a change **≥1.0 m** on one side counts as real ([Martín-Ruiz 2026](/philosophy/sources#martinruiz2026-rotational-mbt-youth)). Do not act on rotational left–right asymmetry.
- `mbt_overhead`: no reliability data found; use ≥12% until TSP has its own *(practice)*.

## 5. Norms
Only use a row when TSP's protocol matches it (ball mass, seated/standing, how distance is measured).

**Seated chest throw, 2 kg, against a wall**
| Group | Boys (m) | Girls (m) | Distance measured | Source |
|---|---|---|---|---|
| Junior tennis 9–12 y | 1.85 ± 0.31 | 1.70 ± 0.31 | minus arm-length zero point; mean of 4 | [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt) |
| Junior tennis 13–15 y | 2.71 ± 0.48 | 2.42 ± 0.34 | same | [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt) |
| Junior tennis 16–18 y | 3.20 ± 0.37 | 2.51 ± 0.31 | same | [Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt) |
| US PE students 12–13 y | 4.3 ± 0.7 | 3.4 ± 0.5 | from the wall; best of 3 | [Biggar 2022](/philosophy/sources#biggar2022-utah-smbt-norms) |
| US PE students 14–15 y | 5.2 ± 0.8 | 3.7 ± 0.5 | same | [Biggar 2022](/philosophy/sources#biggar2022-utah-smbt-norms) |

**Standing throws**
| Group | Throw | Value | Source |
|---|---|---|---|
| Girls' tennis, 13 y | overhead (ball mass unclear, probably 3 kg) | 6.29 ± 0.53 m | [Bilić 2024](/philosophy/sources#bilic2024-serve-speed-girls) |
| same | one-arm shot put, 2 kg | 7.07 ± 0.80 m | [Bilić 2024](/philosophy/sources#bilic2024-serve-speed-girls) |
| Dutch top-30 U13 tennis | reverse overarm throw | boys 11.1 m, girls 10.1 m | [Kramer 2017](/philosophy/sources#kramer-2017-junior-prediction) |

- **No norms were found for Australian juniors, cricket, hockey, netball or basketball**, and none for TSP's exact protocol. Large German junior tennis norms exist ([Ulbricht 2016](/philosophy/sources#ulbricht2016-junior-tennis-fitness), [Fett 2020](/philosophy/sources#fett2020-serve-velocity-juniors)) but values were not in the abstracts read.
- Build TSP's own table by age and sex after one season of testing *(practice)*.

## 6. Juniors and growth
- Throw distance rises steeply with age in boys (about +1.3 m from 9–12 to 16–18 y on the Cools protocol) and flattens in girls after 13–15 y ([Cools 2026](/philosophy/sources#cools2026-junior-tennis-ppt)). Sex gaps open from early adolescence ([Biggar 2022](/philosophy/sources#biggar2022-utah-smbt-norms)).
- Bigger children throw further regardless of fitness ([Jarnig 2026](/philosophy/sources#jarnig2026-mbt-body-size)); early maturers ranked higher at U13 but later maturers caught up by U16 in Dutch tennis ([Kramer 2017](/philosophy/sources#kramer-2017-junior-prediction)). **Read a junior's score against their maturity status (GROW), not just their age** *(practice)*.
- Reliable even in 5–7-year-olds over 2 days (ICC 0.88) ([Davis 2008](/philosophy/sources#davis2008-mbt-kindergarten)); girls' rotational throws were less reliable than boys' ([Martín-Ruiz 2026](/philosophy/sources#martinruiz2026-rotational-mbt-youth)).
- Medicine-ball work is part of the 13–16 power phase in [/philosophy/development](/philosophy/development); light balls (1 kg) for under-12s *(practice)*.

## 7. Interpreting the result
- **Low seated throw, normal jumps:** upper-body push power is the gap — common in juniors who only play *(practice)*.
- **Low overhead or rotational throw with a normal chest throw:** trunk/rotation transfer is the gap *(practice)*.
- **Tennis:** throws track serve speed only moderately; technique, height and arm span matter as much ([Fett 2020](/philosophy/sources#fett2020-serve-velocity-juniors)). No U13 test predicted U16 ranking ([Kramer 2017](/philosophy/sources#kramer-2017-junior-prediction)) — do not use throws for selection.
- **Cricket throwing / bowling:** no study linking medicine-ball throws to throwing or bowling speed in cricketers was found in this round.
- **Not a shoulder-health test.** For return to sport after shoulder injury, the seated single-arm shot put and CKCUEST are the reliable options ([Pontillo 2026](/philosophy/sources#pontillo2026-ue-rts-tests-sr)); see [shoulder injuries](/philosophy/library/injuries/shoulder-throwing-injuries).
- **Pair with:** grip (general strength), CMJ (leg power), shoulder ER/IR (`shoulder_rotation`).

## 8. What to train when it is low
- [Medicine-ball throws](/philosophy/library/exercises/medicine-ball-throws): in youth tennis players, 8 weeks of chest, overhead and rotational throws raised serve speed by about 5 km/h, and once a week worked as well as twice ([Wang 2025](/philosophy/sources#wang2025-medball-youth-tennis)).
- Across tennis trials, plyometric, resistance and core training all raised serve speed (SMD 0.77–0.91) ([Hu 2026](/philosophy/sources#hu2026-tennis-serve-nma)); S&C overall g = 0.53 ([Deng 2025](/philosophy/sources#deng-2025-serve-ma)).
- In handball, heavy compound lifts improved throwing speed more consistently than medicine-ball or band work alone ([Hadjisavvas 2024](/philosophy/sources#hadjisavvas2024-rt-throwing-handball-ma)); in overarm throwers, band-resisted throwing helped juniors, and at least 6 weeks are needed ([Fredriksen 2024](/philosophy/sources#fredriksen2024-throw-velocity-training-sr)).
- So: strength first ([push-up](/philosophy/library/exercises/push-up), [overhead press](/philosophy/library/exercises/overhead-press), [chin-up and row](/philosophy/library/exercises/chin-up-and-row)), then throws for speed *(practice, consistent with [/philosophy/tennis](/philosophy/tennis))*.

## 9. Gaps and open questions
- No youth CV/typical error for throw distance; TSP should run a 2-session check (10 juniors, a week apart).
- No norms for Australian juniors, cricket, hockey, netball or basketball.
- No study links throws to cricket throwing or bowling speed.
- Whether TSP's VBT device can measure ball velocity is unknown.

## Numbers for the report
Keys are proposed (not yet in `lib/parse.ts` or `lib/sports.ts`).
```json
{
  "mbt_chest": {"unit": "m", "ball_kg": 2, "icc": 0.84, "cv_pct": null, "sem_m_est": 0.25, "real_change_m": 0.5, "real_change_pct": 12, "note": "SEM is our calculation from pooled ICC and youth SDs (practice)", "source": "gonzalezdevesa2025-mbt-youth-ma; cools2026-junior-tennis-ppt; biggar2022-utah-smbt-norms"},
  "mbt_overhead": {"unit": "m", "cv_pct": null, "real_change_pct": 12, "note": "no reliability data found (practice)", "source": null},
  "mbt_rot_L": {"unit": "m", "sem_m": 0.39, "real_change_m": 1.0, "source": "martinruiz2026-rotational-mbt-youth"},
  "mbt_rot_R": {"unit": "m", "sem_m": 0.39, "real_change_m": 1.0, "source": "martinruiz2026-rotational-mbt-youth"},
  "mbt_rot_asym": {"icc": 0.22, "act_on": false, "source": "martinruiz2026-rotational-mbt-youth"}
}
```

## Sources
- gonzalezdevesa2025-mbt-youth-ma
- fett2020-serve-velocity-juniors
- bilic2024-serve-speed-girls
- ulbricht2016-junior-tennis-fitness
- martinruiz2026-rotational-mbt-youth
- cools2026-junior-tennis-ppt
- stockbrugger2001-backward-mbt
- koya-2022-serve-predictors
- biggar2022-utah-smbt-norms
- roe2018-medball-accelerometer
- jarnig2026-mbt-body-size
- kramer-2017-junior-prediction
- pontillo2026-ue-rts-tests-sr
- wang2025-medball-youth-tennis
- hu2026-tennis-serve-nma
- deng-2025-serve-ma
- hadjisavvas2024-rt-throwing-handball-ma
- fredriksen2024-throw-velocity-training-sr
- davis2008-mbt-kindergarten
