# Isometric mid-thigh pull (IMTP)

> Library: tests · id `imtp` · researched 2026-12-19 · 28 sources · staff review: pending

## Summary
The IMTP measures maximal whole-body pulling strength in a safe, fixed position. Peak force is one of the most reliable strength measures we have (median CV 4.9% in adults ([Grgic 2022](/philosophy/sources#grgic2022-imtp-reliability-sr)); 5–10% in juniors ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls), [Thomas 2017b](/philosophy/sources#thomas2017-adolescent-reliability))). Force at 100/200 ms is far noisier (CV about 20–37% before the growth spurt) and should only be read as a trend ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls)). **TSP uses an inline load cell, not force plates.** Load cells under-read plate peak force by about 8–10% in two studies ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards), [Till 2018](/philosophy/sources#till2018-imtp-dynamometer-youth)), so TSP scores sit slightly below published plate norms. Treat a change of **≥10% in peak force** (≥15% before the growth spurt) as real. A low score means build general strength; it is not an injury flag.

## 1. What it measures and why TSP uses it
- Maximal isometric force from the legs and hips through a fixed bar, in the second-pull position of the clean ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards)).
- Why it matters: IMTP peak force, early force and impulse correlate with 5–20 m sprint (r about −0.57 to −0.78), jump height and change of direction. Relative peak force usually correlates better than absolute force ([Lum 2020](/philosophy/sources#lum2020-isometric-dynamic)). The pooled IMTP–speed correlation is moderate (r = −0.40) ([Mason 2021](/philosophy/sources#mason2020)). In male sprinters IMTP related to block-start time, but not in female sprinters ([Brady 2020](/philosophy/sources#brady2020)). Confidence: **moderate** (cross-sectional only).
- Stronger players are faster and jump higher at the same body mass: academy netballers above 34.9 N/kg out-jumped and out-sprinted those at 26.5 N/kg ([Thomas 2017](/philosophy/sources#thomas2017-netball-imtp)).
- It is safe and quick for juniors who cannot yet lift heavy ([Till 2018](/philosophy/sources#till2018-imtp-dynamometer-youth), [Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls)).
- TSP uses it in the sprinting, middle-distance, Aussie rules and Hyrox batteries (`lib/sports.ts`). The [Aussie rules philosophy](/philosophy/aussie-rules) ranks lower-limb maximal strength third and names IMTP as its test.

## 2. TSP protocol
*(practice, built on [Comfort 2019](/philosophy/sources#comfort2019-imtp-standards) unless marked)*
- **Equipment:** inline pull load cell between a floor anchor and the bar (one channel, pull only). The cell reads the **pull** only, not body weight. Straps on the bar.
- **Position:** knee about 125–145°, hip about 140–150°, bar at mid-thigh, shoulders over the bar, torso upright. Self-selected posture inside this range is the most reliable, so record chain length and foot position and copy them at every retest ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards)).
- **Warm-up:** general warm-up, then pulls at about 50%, 75% and 90% effort for 3 s each, 60 s apart.
- **Familiarisation:** juniors new to the test need a practice session; pre-PHV girls improved by session 2 purely from learning ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls)). Treat the first test as practice for 9–12-year-olds *(practice)*.
- **Trials:** at least 2 maximal pulls of about 5 s, 1–2 min rest. Add trials until the best two are within 250 N ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards)) or within 10% for small juniors *(practice)*.
- **Cue:** "push your feet into the floor as fast and as hard as you can" after "3, 2, 1, pull". Strong encouragement.
- **Valid trial:** chain tight but almost no pre-tension, no countermovement or jerk, no heel rise, peak not in the last moment of the trial.
- **What TSP stores:** the load cell's best peak pull (kg). `addIsoPeak` adds body mass to make a gross force, then stores `imtp_rel` (gross ÷ mass, ×BW), `imtp_net` (pull × 9.81 ÷ mass, N/kg) and `imtp_pf` (gross, N). Force @100/200/300 ms and time to peak are read from the screenshot for the PDF graph.
- **Differences from published work:** almost every norm comes from force plates sampled at ≥1000 Hz. Load-cell systems in the literature ran at 100–133 Hz and gave no usable rate of force development (RFD) ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards), [James 2017](/philosophy/sources#james2017-imtp-loadcell)).

### Load cell vs force plate: does the number transfer?
| Study | Device vs plate | Peak-force bias | Agreement | Source |
|---|---|---|---|---|
| 22 rugby league boys, 15 y | Chain dynamometer (pull only) | −32% vs gross plate force; **−10% vs net** (plate minus body weight) | r 0.90, typical error 8–9% | [Till 2018](/philosophy/sources#till2018-imtp-dynamometer-youth) |
| 15 trained men | Single-axis load cell, portable rig | Significantly lower than plate (≈8% per Comfort 2019) | validity CV 9.2%, ICC 0.88 | [James 2017](/philosophy/sources#james2017-imtp-loadcell) |
| 42 students | Load cell between the knees, 125 Hz | ≈2 N (none) | LoA −51 to +48 N, ICC 0.96 | [Montoro-Bombu 2023](/philosophy/sources#montorobombu2023-imtp-loadcell) |

- So the bias depends on the rig. Open-chain rigs (bar can move or spin, line of pull not vertical) under-read; a well-aligned cell can agree closely ([Till 2018](/philosophy/sources#till2018-imtp-dynamometer-youth), [Montoro-Bombu 2023](/philosophy/sources#montorobombu2023-imtp-loadcell)). Confidence: **moderate**.
- Adding body mass to the pull (what TSP does) only matches plate **gross** force if the cell reads the true net pull. If TSP's rig under-reads by 10%, a 75 kg athlete with a true net pull of 1,700 N would score about 3.1 ×BW instead of 3.3 ×BW *(worked example, not a source figure)*.
- **TSP action:** TSP owns force plates. Run a one-off agreement check: 10–15 athletes pull on the load cell while standing on the Fight Tech plates, and compare cell pull with plate force minus body weight. Use the mean bias as a TSP correction factor *(practice)*.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Knee and hip angle, bar height | Same chain length and foot marks every time; check knee angle with a goniometer at the first test ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards)). Angles within 120–150° change peak force little, but a more upright hip (145° vs 125°) can raise it ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards)). |
| Pre-tension and slack | Remove slack only; no pre-pull (it hides the start of the rise and inflates early force) ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards)). |
| Grip failure | Always use straps. |
| Line of pull | Cell vertical under the bar; bar must not roll ([Till 2018](/philosophy/sources#till2018-imtp-dynamometer-youth)). |
| Instructions | Same "fast and hard" cue; it gives both best peak and best early force ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards)). |
| Learning effect in young children | Practice session first; do not count a first-to-second-test rise as training effect ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls)). |
| Fatigue after games | Peak force barely drops 2–4 days after AFL matches, but RFD drops 12–26% ([Norris 2019](/philosophy/sources#norris2019-imtp-afl-recovery)). Test fresh, ≥72 h after a game or heavy lower-body session *(practice)*. |
| Body-mass change | Report absolute force (N) next to ×BW; in growing juniors relative force can stall while absolute force rises ([Morris 2020](/philosophy/sources#morris2020-imtp-youth-soccer-maturity)). |
| Sampling rate | Early-force values need ≥1000 Hz ([Comfort 2019](/philosophy/sources#comfort2019-imtp-standards)). Check the load-cell app's rate before trusting F100/F200 *(practice)*. |

## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| Peak force, any (review of 16 studies) | Mostly adults | 0.73–0.99 (median 0.96) | 0.7–11.1 (median 4.9) | – | – | [Grgic 2022](/philosophy/sources#grgic2022-imtp-reliability-sr) |
| Peak force, load cell, between days | 15 trained men | 0.96 | 3.1 | – | – | [James 2017](/philosophy/sources#james2017-imtp-loadcell) |
| Peak force, chain dynamometer, within day | 22 boys 15 y | 0.91 | 6.0 | – | – | [Till 2018](/philosophy/sources#till2018-imtp-dynamometer-youth) |
| Peak force, plate, between days | 17 adolescent cricket/netball, ~17 y | 0.86 | 6.8 | SEM 261 N | change >~10% likely real (abstract) | [Thomas 2017b](/philosophy/sources#thomas2017-adolescent-reliability) |
| Peak force, plate, between days | Girls pre-PHV (8 y) | 0.95 (abs) / 0.71–0.81 (rel) | 9.3–10.2 | – | – | [Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls) |
| Peak force, plate, between days | Girls post-PHV (14.6 y) | 0.81–0.95 | 5.3–7.3 | – | – | [Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls) |
| Peak force, plate | Academy basketball U12–U18 | 0.77–0.98 | 3.4–8.2 | SEM 0.6–4.1% | – | [Kamada 2026](/philosophy/sources#kamada2026-imtp-youth-basketball) |
| Peak force, plate, within day | 293 academy soccer boys U12–U18 | 0.98 | 4.9 | – | – | [Morris 2020](/philosophy/sources#morris2020-imtp-youth-soccer-maturity) |
| Force at 30–250 ms | Girls pre / post-PHV | 0.83–0.86 / 0.75–0.78 | 19–37 / 5–24 | – | – | [Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls) |
| Force at 50–250 ms, between days | 21 strength-trained adults | 0.70–0.90 | – | – | – | [Giuliano 2025](/philosophy/sources#giuliano2025-imtp-belt-squat-reliability) |
| RFD 0–50 / 100–200 ms, week to week | Elite AFL | – | 17–27 / 7–12 | – | – | [Norris 2019](/philosophy/sources#norris2019-imtp-afl-recovery) |
| RFD, load cell | 15 trained men | not acceptable | – | – | – | [James 2017](/philosophy/sources#james2017-imtp-loadcell) |

**TSP rule:** for `imtp_rel`, `imtp_net` and `imtp_pf`, a change **bigger than 10%** counts as real in post-PHV juniors and adults (about 2 × the 5–6% CV seen with load cells and in adolescents). Before PHV, use **15%** (CV about 10%). For force @100/200 ms, no change under about 25% is interpretable; report the curve shape only *(practice, built on the CVs above)*.

## 5. Norms
Units: ×BW = gross N/kg ÷ 9.81. Net N/kg = (×BW − 1) × 9.81. Most papers use force plates; TSP load-cell values may read up to ~10% lower (section 2).

| Group | Value | Force type | Source |
|---|---|---|---|
| Elite AFL men (n 21) | 28.7 ± 4.1 N/kg net (≈3.9 ×BW); net peak 2,451 N | net, plates | [Southey 2026](/philosophy/sources#southey2026-af-imtp-rsi) (value from a search extract of the full text; **confirm on the paper**) |
| English pro soccer men (n 139, 24 y) | 3,031 ± 549 N; 37.4 ± 5.4 N/kg (≈3.8 ×BW) | appears gross | [Badby 2025](/philosophy/sources#badby2025-efl-imtp-norms) |
| English youth soccer (n 137, 17 y) | 2,441 ± 452 N; 34.0 ± 4.7 N/kg (≈3.5 ×BW) | appears gross | [Badby 2025](/philosophy/sources#badby2025-efl-imtp-norms) |
| Academy soccer boys U18 | ≈2,267 N absolute | plates | [Morris 2020](/philosophy/sources#morris2020-imtp-youth-soccer-maturity) |
| Adolescent cricket boys + netball girls (~17 y) | 32.8–33.8 N/kg (≈3.4 ×BW) | gross | [Thomas 2017b](/philosophy/sources#thomas2017-adolescent-reliability) |
| Academy netball girls (16.1 y) | 30.7 N/kg mean; stronger half 34.9, weaker half 26.5 | plates | [Thomas 2017](/philosophy/sources#thomas2017-netball-imtp) |
| Gymnast girls pre-PHV (8 y) | 25–28 N/kg (≈2.6–2.9 ×BW) | plates (not stated gross/net) | [Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls) |
| Gymnast girls post-PHV (14.6 y) | ≈28 N/kg (≈2.8 ×BW) | plates | [Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls) |
| Trained distance runners | 33.2 → 36.9 N/kg after 6 weeks of isometric training | plates | [Lum 2022](/philosophy/sources#lum2022) |
| Elite academy cricket fast bowlers | 3.14 → 3.43 ×BW after 8 weeks | plates | [Callaghan 2021b](/philosophy/sources#callaghan-2021-strength-training) |

**How TSP's provisional bands compare:**
- **Sprinting `imtp_rel` 3.2–4.0 ×BW (Provisional):** fits post-PHV boys and young men (youth soccer ≈3.5, pros ≈3.8 ×BW ([Badby 2025](/philosophy/sources#badby2025-efl-imtp-norms))). It is **too high for girls and for pre-PHV children**, whose published means sit around 2.6–2.9 ×BW ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls)). No sprinter-specific relative norm was found.
- **Middle-distance `imtp_rel` 3.0–3.8 ×BW (Provisional):** trained runners in [Lum 2022](/philosophy/sources#lum2022) were about 3.4–3.8 ×BW (33–37 N/kg, if gross), so the band is plausible for adult men. No junior or female runner norm was found.
- **Aussie rules `imtp_net` 24.6–32.8 N/kg ("Published · AFL (elite ref.)"):** this equals the elite AFL mean ± 1 SD (28.7 ± 4.1) ([Southey 2026](/philosophy/sources#southey2026-af-imtp-rsi)). It is a senior professional reference. Using it as the "low" line for 14–17-year-olds will mark most juniors low. The same paper has U18 boys and girls data that should replace it for juniors once checked.
- **Hyrox:** baseline only; no published Hyrox IMTP norm found.
- No published norms were found for Australian community or junior footballers, juniors under 12 in Australia, tennis, cricket batters or basketball girls.

## 6. Juniors and growth
- Absolute peak force rises with every age group and maturity stage in boys (d 0.56–3.8 between pre-, circa- and post-PHV). Relative force changes little between most age groups and between pre- and circa-PHV ([Morris 2020](/philosophy/sources#morris2020-imtp-youth-soccer-maturity)). So ×BW scores flatten during the growth spurt even when the athlete is getting stronger. Confidence: **moderate**.
- Girls: relative strength can fall from pre- to post-puberty ([Quatman-Yates 2013](/philosophy/sources#quatmanyates2013-maturation-strength); measured hip and knee strength, not IMTP). Relative IMTP in girls was the same pre- and post-PHV (≈28 N/kg) ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls)).
- Reliability is lower before PHV (CV about 10%) and there is a learning effect ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls)). Early-force and RFD values are too noisy to interpret in children ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls), [Kamada 2026](/philosophy/sources#kamada2026-imtp-youth-basketball)).
- **TSP adjustments** *(practice)*: compare juniors with their own previous score and with maturity-matched peers (bio-banding ([Cumming 2017](/philosophy/sources#cumming2017-biobanding))), not with adult bands; show absolute N as well as ×BW; in a growth spurt (≥7.2 cm/yr) a flat or falling ×BW is expected and is not a reason to add load.

## 7. Interpreting the result
- **High relative peak force:** a good strength base. Strength gains are linked to sprint gains ([Seitz 2014](/philosophy/sources#seitz2014)), but very strong athletes get less from more strength; shift emphasis to speed-strength and plyometrics *(practice)* ([Suchomel 2016](/philosophy/sources#suchomel2016-importance-strength)).
- **Low relative peak force:** a general strength priority. Pair with CMJ: low IMTP + low CMJ = strength first; adequate IMTP + low CMJ = power/reactive work *(practice)*.
- **Peak force fine, F100/F200 low or time to peak long:** a possible rate-of-force problem, but only if seen across repeat tests and on a high-rate device. Do not program off one early-force value *(practice)* ([Moeskops 2018](/philosophy/sources#moeskops2018-imtp-youth-girls), [Norris 2019](/philosophy/sources#norris2019-imtp-afl-recovery)).
- **Not an injury predictor.** No source in this review linked IMTP score to injury.
- **Not a fatigue check.** Peak force barely moves after AFL games; use CMJ for readiness ([Norris 2019](/philosophy/sources#norris2019-imtp-afl-recovery)).
- Pair with: CMJ (jump strategy), sprint 10 m (acceleration), isometric squat (leg drive without grip or back) ([James 2025](/philosophy/sources#james2025-isq-vs-imtp)).

## 8. What to train when it is low
- Progressive heavy strength training (squat, trap-bar deadlift, split squat) 2–3 times a week. Youth strength training works and is safe when supervised ([Lloyd 2014](/philosophy/sources#lloyd2014-intl-consensus), [Lesinski 2016](/philosophy/sources#lesinski2016-rt-youth-athletes-meta)); combined strength and plyometric training improves strength, power and speed in youth soccer players ([Oliver 2024](/philosophy/sources#oliver2024-youth-soccer-ma)).
- Expected change: 6–8 weeks of focused work gave about +9–11% in trained runners and academy bowlers ([Lum 2022](/philosophy/sources#lum2022), [Callaghan 2021b](/philosophy/sources#callaghan-2021-strength-training)). That is about the size of TSP's "real change" threshold.
- Isometric pulls themselves can be a training tool (long-length, high-intent isometrics) ([Oranchuk 2019](/philosophy/sources#oranchuk2019-isometric-review)).
- See [/philosophy/general](/philosophy/general) and [/philosophy/development](/philosophy/development); exercise cards in `research/exercises/` when written.

## 9. Gaps and open questions
- TSP's own load cell vs Fight Tech plate bias is unknown; this is the biggest gap and is cheap to close (section 2).
- The AFL value (28.7 ± 4.1 N/kg) needs checking on the paper, and its U18 boys/girls values extracting ([Southey 2026](/philosophy/sources#southey2026-af-imtp-rsi)).
- No Australian junior IMTP norms by age and sex were found; TSP should build its own.
- Morris 2020's age-group tables were not in the accepted manuscript read; the published tables would give boys' N/kg by age.
- The load-cell app's sampling rate decides whether F100/F200 mean anything.

## Numbers for the report
```json
{
  "imtp_rel": {"cv_pct": 6.0, "swc_pct": null, "real_change_pct": 10, "real_change_pct_pre_phv": 15, "loadcell_bias_pct": -10, "source": "till2018-imtp-dynamometer-youth; thomas2017-adolescent-reliability; moeskops2018-imtp-youth-girls; grgic2022-imtp-reliability-sr"},
  "imtp_net": {"cv_pct": 6.0, "swc_pct": null, "real_change_pct": 10, "real_change_pct_pre_phv": 15, "elite_afl_mean": 28.7, "elite_afl_sd": 4.1, "source": "till2018-imtp-dynamometer-youth; southey2026-af-imtp-rsi"},
  "imtp_pf": {"cv_pct": 6.0, "swc_pct": null, "real_change_pct": 10, "source": "till2018-imtp-dynamometer-youth; james2017-imtp-loadcell"},
  "imtp_f100": {"cv_pct": 25, "swc_pct": null, "real_change_pct": null, "note": "CV 19-37% pre-PHV, 5-24% post-PHV; describe only", "source": "moeskops2018-imtp-youth-girls"},
  "imtp_f200": {"cv_pct": 20, "swc_pct": null, "real_change_pct": null, "note": "force at 50-250 ms ICC 0.70-0.90 in adults; describe only", "source": "moeskops2018-imtp-youth-girls; giuliano2025-imtp-belt-squat-reliability"}
}
```

## Sources
- grgic2022-imtp-reliability-sr
- moeskops2018-imtp-youth-girls
- thomas2017-adolescent-reliability
- comfort2019-imtp-standards
- till2018-imtp-dynamometer-youth
- james2017-imtp-loadcell
- montorobombu2023-imtp-loadcell
- morris2020-imtp-youth-soccer-maturity
- kamada2026-imtp-youth-basketball
- giuliano2025-imtp-belt-squat-reliability
- norris2019-imtp-afl-recovery
- badby2025-efl-imtp-norms
- southey2026-af-imtp-rsi
- james2025-isq-vs-imtp
- lum2020-isometric-dynamic
- mason2020
- brady2020
- thomas2017-netball-imtp
- lum2022
- callaghan-2021-strength-training
- quatmanyates2013-maturation-strength
- cumming2017-biobanding
- seitz2014
- suchomel2016-importance-strength
- lloyd2014-intl-consensus
- lesinski2016-rt-youth-athletes-meta
- oliver2024-youth-soccer-ma
- oranchuk2019-isometric-review
