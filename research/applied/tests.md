# Test cards: what the research changes

Scope: all 28 cards in `research/tests/` (24 tests TSP runs, plus 4 proposed: adductor squeeze, heel-raise endurance, medicine-ball throw, shoulder rotation). Compared with `content/philosophy/*.md`, `lib/sports.ts` and `lib/report.ts`.

Evidence marks come from each card's own sources and *(practice)* tags: **[strong]** meta-analyses or consensus; **[moderate]** several studies or one good review; **[emerging]** one small or before/after study; **[contested]** studies disagree; **[practice]** coaching judgement or TSP arithmetic.

## 1. What changes in test interpretation

Today the report prompt scores each row against its benchmark, its real-change line and the shared asymmetry bands. It gives Claude no rules on what pairs of tests mean together. The cards add these.

**CMJ**
- High jump, low RSImod = strong but slow (long, deep dip). [practice]
- Low jump, normal RSImod = quick but not strong enough. Check the IMTP: if it is low too, strength comes first. [practice; strength-first link moderate]
- Readiness rule: on a fresh-legs day, a drop bigger than the real change (8% height or 16% RSImod), plus poor wellness, means ease that session. [practice]
- For monitoring, use the mean of the best 2–3 jumps, not the best one. [moderate]
- Juniors: a stall or a dip of about 8% around ages 11–12 is normal growth. [moderate] If a junior suddenly dips much deeper before the jump, ask about knee or heel pain. [emerging]

**Drop jump**
- Always read RSI next to ground-contact time. High RSI with short contact (under about 250 ms) is good. Low RSI with long contact means "absorbs, doesn't rebound". Short contact with a low jump means "stiff but not strong". [practice] Contact time isn't stored yet (`dj_ct`).
- Good CMJ with a poor DJ means reactive work first. Poor CMJ with an OK DJ means strength first. [practice] The philosophy already pairs the two tests; this adds the reading.
- Under about 12, use the 10/5 hop instead. [practice]

**10/5 hops**
- Long contacts with good height = bouncy but not stiff. Short contacts with low height = stiff but under-powered. Low hop RSI with a fine DJ = the ankle is the weak link. [practice]

**IMTP**
- TSP's load cell may read about 8–10% below the force-plate rigs behind published norms, so TSP scores sit a little low. [moderate]
- Force at 100/200 ms is description only: changes under about 25% are noise, so don't program off one reading. [moderate]
- IMTP is not a fatigue check (use the CMJ) and not an injury predictor. [moderate]
- Juniors: strength per kg flattens in the growth spurt even while they get stronger, so show newtons beside ×BW. [moderate]
- Very strong athletes get less from more strength, so shift them towards speed-strength. [practice]

**Isometric squat.** Low ISQ with a normal IMTP points to the quads; the reverse points to the posterior chain. [practice] Treat the first 1–2 tests as practice. [moderate]

**Soleus.** Not an injury predictor. [moderate] Confirm a change on a second test before changing the program. [practice]

**Hamstring 90:90**
- A drop bigger than the real change 48 h after a game means lighter high-speed running, then retest. [emerging: one club, before/after]
- A left–right gap up to about 5% is normal. [moderate]
- Age and a past strain are the strongest risk factors; the strength score adds little for one person. [moderate]

**Knee extension**
- A side gap is "real" only above 14 points on one test, or above 10 points on two tests. [practice, built on a moderate source]
- After a knee injury, compare with the athlete's own pre-injury score, not just the other leg. [moderate]

**Grip.** Read it as an age-and-sex centile: under P20 = development area, over P80 = strength. [norms strong; cut-offs practice] Calling grip a "recovery marker" has no source behind it. [practice]

**Single-leg CMJ.** The weaker leg's own score matters more than the percentage gap. [moderate] If one leg is low after an injury, refer to the physio. [practice]

**Landing.** Use vertical time-to-stabilise only, the mean of 5 landings and a 5 s hold (the test guide now says 2–3 s). A change over 125 ms is real. [moderate, one study]

**Single-leg balance.** A change counts as real above 25% in juniors and 17% in adults. Don't track ellipse area (too noisy). Balance is mainly for ankle sprains; it adds nothing to ACL prevention. [moderate]

**Movement screen.** The report should say "this shows what to coach first; it does not predict injury". [strong] Pain during a pattern is the one result that matters: refer if it repeats. [moderate]

**Sprint 10 m vs flying 20 m**
- Slow 10 m with a good fly = acceleration-limited. Good 10 m with a slow fly = reactive strength or stiffness limited. [practice]
- A flat 10 m during a growth spurt is expected. [moderate]
- Single-beam gates need a 6% real change at 10 m, not 3%. [moderate]

**60 m.** The "speed hold" figure is description only (no reliability data). [practice]

**505 COD.** The COD deficit (505 time minus 10 m time) isolates turning. [moderate] A large deficit points to braking strength and technique; a normal deficit with a slow 505 points to speed. [practice] Don't track the deficit under 12. [moderate]

**Repeated sprint.** Judge total time only; never call a change in % decrement real. [moderate] A slow total means train speed first. [moderate]

**Speed reserve.** A 1 km trial can't give maximal aerobic speed; use a 2 km trial for that. [moderate] Low speed reserve → sprint and strength; high → aerobic work. [practice]

**Jump power under fatigue.** A drop under 5% is noise, 5–10% moderate, over 10% large. Don't run it under 16. [practice]

**VBT.** Estimated 1RM is ±10%, so don't set near-max loads from it without a check set. [moderate]

**Growth.** The 7.2 cm/yr flag means "in the spurt", not "abnormal": about half of boys cross it in their peak year. Risk rises steadily with growth rate. [moderate] The girls' flag is borrowed from boys. [practice]

## 2. What changes in programs

| Low result | Program response | Evidence |
|---|---|---|
| CMJ | Strength first, then plyometrics. By maturity: pre-PHV mostly plyometrics; post-PHV strength plus plyometrics; weightlifting derivatives once coached | moderate |
| DJ RSI | Plyometrics over 7 weeks, 3×/week, no more than about 1,000 jumps per block. Long contacts → pogos, ankle hops, then low drop jumps. In a spurt, 20 cm box and fewer drop jumps | strong (dose); practice (sequence) |
| Hop RSI | Calf strength, then pogos, skipping and hurdle hops | practice |
| IMTP | Heavy strength 2–3×/week (rule text says 2×); expect about +9–11% in 6–8 weeks | strong (youth); emerging (size) |
| ISQ / split squat | Heavy squats plus long-length isometric holds; weaker side first on split squats | moderate / practice |
| Soleus | Heavy seated calf raises and isometric holds; adolescents 5 × 4 holds at 85–90% for tendon | moderate / emerging |
| Hamstring | Nordic as the base; long-lever isometrics can replace part of the Nordic dose; sprint at least weekly | strong / emerging / practice |
| Knee extension | Heavy quad strength; Spanish squat or leg-extension isometrics | practice |
| Grip | General strength first, then carries and holds | practice |
| SLCMJ, one side | Single-leg strength and plyometrics, weaker side first, train both | practice |
| Landing | Hop-and-stick, drop-and-stick, deceleration plus strength | strong |
| Balance | Progressive balance training 2×/week for 12 weeks; plyometrics alone won't fix it | strong |
| Movement screen | Score 1: teach unloaded. Score 2: load, cue, re-film in 4–6 weeks. Poor single-leg squat: hip-abductor work | practice / emerging |
| 10 m | Resisted or assisted sprints plus strength and plyometrics; reps of 10–50 m at full effort, 2–7 min rest | moderate |
| Flying 20 m | Flying 10–30 m at full effort, 4–15 min rest, 50–150 m per session; sleds don't help top speed | moderate |
| 505 | Strength training 2×/week (as good as 3); deceleration technique; in a spurt, technique over hard cutting | moderate / practice |
| RSA | Speed and strength first, plus intervals at 80–90% VO2max; no extra repeated-sprint blocks in a spurt | moderate / practice |
| CMJF, big drop | Leg strength first, then lunges and wall balls into jumps | practice |

## 3. Numbers

Real-change thresholds (% of the previous value unless stated).

| Metric | Card | Code (`REAL_CHANGE`) | Differ? |
|---|---|---|---|
| cmj_jh / cmj_rsi / cmj_wkg | 8 / 16 / 9 | 8 / 16 / 9 | No |
| slcmj_L, slcmj_R | 8 | 8 | No |
| dj_rsi | 10; 25 under 14 | 10; 25 under 14 | No |
| hop_rsi | 12; 20 under 15 | 12; 20 **under 18** | **Yes (age)** |
| hop_ct | 15 | – | Not in code |
| imtp_rel, imtp_net | 10; 15 pre-PHV | 10; 15 under 13 | Age stands in for pre-PHV |
| imtp_pf | 10 | 10 | No |
| isq_rel / isq_pf | 11 / 11 | 11 / – | isq_pf missing |
| ssq_L, ssq_R | 15 | 15 | No |
| sol_L, sol_R | 0.15 ×BW | 0.15 ×BW | No |
| ham_L, ham_R | 10 adult; 14 junior | 10; 14 under 18 | No |
| knee_L, knee_R | 15 | 15 | No |
| grip_L, grip_R | 11; 15 at 7–10 | 11; 15 under 11 | No |
| vbt_e1rm, vbt_rel | 10 | 10 | No |
| sprint_10 | 3.2 dual-beam; 6.1 single-beam | 3.2 | **Single-beam not handled** |
| sprint_20 / sprint_30 | 3.8 / 3.9 (text says 4) | 3.8 / 3.9 | No |
| fly_20, fly30_mss | 5.8 (4.1 on mean of two) | 5.8 | No |
| cod_L, cod_R | 4; 5 under 13 | 4; 5 under 13 | No |
| rsa_total / rsa_best | 2 / 2.6 | 2 / – | rsa_best missing |
| cmjf_post / cmjf_drop | 8 / 6 points | 8 / 6 points | No |
| run_1km | 6.5 | 6.5 | No |
| Proposed, not in code | s60_time 2.5; ASR 0.5 m/s; COD deficit 0.15 s; landing TTS 0.125 s; balance 25 junior / 17 adult; movement total 2 points; knee_asym 14 points; slcmj_asym 8 points | – | Not in code |

## 4. Weak or practice-based – owner to decide

1. **CMJ readiness rule** (cut the session on a drop over 8%/16%): would add a training instruction to reports and programs. Practice only.
2. **CMJ/DJ/hop pattern readings** (strong-but-slow, stiff-but-weak and so on): would steer exercise choice in every report. Practice only.
3. **"Low CMJ → strength first"**: would change the rule-based fallback, which currently prescribes plyometrics. The strength-first idea is moderate; the order is practice.
4. **Hamstring post-game rule** (drop at 48 h → less high-speed running): would add an in-season instruction. Emerging: one club, before/after.
5. **Grip P20/P80 centile bands for every sport**: would turn grip from a baseline into a scored row. The norms are strong; the cut-offs are practice, and the norms are European.
6. **Grip asymmetry about 15 points, soleus asymmetry not acted on under 10%**: would change per-test asymmetry flags. Practice arithmetic.
7. **505 asymmetry flag at 5%, COD-deficit asymmetry at 20%**: would add new scored rows. Practice.
8. **Knee asymmetry: 15–20% on one test = "retest" not "monitor"**: would soften one flag. Practice, built on a moderate source.
9. **Speed-reserve profiles** (low → sprint/strength, high → aerobic): would change middle-distance program emphasis. Practice / emerging.
10. **CMJF bands (5/10%) and no CMJF under 16**: would change Hyrox reports. Practice; no Hyrox study exists.
11. **Provisional growth flag on an 8–12 week rate** (cut jumps, re-measure in 4–6 weeks): would cut junior jump volume sooner. Practice, and the code now refuses rates under 12 weeks.
12. **7.2 cm/yr flag for girls**: changes girls' programs in a spurt. Borrowed from boys' data.
13. **Tendon isometrics for adolescents (5 × 4 at 85–90%)**: would add a dose to junior calf work. Emerging.
14. **Long-lever isometrics replacing part of the Nordic dose**: would change hamstring prescriptions. Emerging.
15. **Heel-raise target of 30 reps with ≤10% side gap** (proposed test): would set a return-to-run gate. Expert opinion.
16. **Adductor amber/red rules** (≥15% drop or pain ≥3 amber; ≥20% or pain ≥6 red): would add groin referrals. Practice; one adult club, before/after.
17. **Shoulder ER/IR cut-off of 0.65** (proposed test): would add cuff work. Practice; the evidence on shoulder injury prediction is contested.
18. **Hop junior age (under 15 vs under 18)**: changes what counts as "real" for 15–17-year-olds. The card rule is practice; the youth source covers ages 11–17.

## 5. Conflicts

1. **CMJ noise.** General §10.3 (and missed.md) says jump height is noisy between days (CV about 12%, one study) and RSImod is steadier. The CMJ card's direct reliability studies find the reverse: height CV about 4–5%, RSImod about 8%. The code follows the card (8%/16%). **Follow the card** and update §10.3.
2. **IMTP early force.** The middle-distance and sprinting pages list IMTP RFD/F100–F200 as test outputs. The card says TSP's load cell can't give usable early force. **Follow the card:** describe the curve only.
3. **Asymmetry.** General §10.4 says "no single cut-off". The code applies one 15/20 band to every test. The cards differ by test: hamstring normal about 5%, knee 14 points, ISQ/SSQ about 10%, 505 5%. **Keep the shared band** (it fits most cards); treat the per-test figures as items 6–8 above.
4. **Low-CMJ fallback.** `REC.cmj` in report.ts says plyometrics 2×/week. The card and philosophy say strength first when strength is low. **Follow the card** (see item 3).
5. **Hop junior age.** The card says 20% under 15; the code says under 18. **Owner decides** (item 18).
6. **Growth window.** The card treats 8–12-week rates as provisional but usable. The code ignores them. **Follow the code** unless the owner picks item 11.
7. **AFL sample knee values** (3.1/2.9 N/kg in `lib/samples.ts`) are far below published strap forces (about 10–15 N/kg). **Follow the card:** fix the sample numbers.
8. **Grip "recovery marker"** (sports.ts "why" text) has no source. **Follow the card:** reword it.

## 6. Card out of date

- **cmj, slcmj, knee_ext, grip, cod:** say the asymmetry band is 10%. It is now under 15% ok, 15–20% monitor, 20%+ address, with the same-side repeat rule (cod has no asymmetry row at all).
- **dj, soleus:** say middle-distance bands are "Published · runners". They are now "Provisional". The DJ sprint band is now men 18+ only.
- **soleus:** says the field-sport band is 2.0–2.6 ×BW. It is now 1.6–2.0 ×BW, age 16+.
- **imtp:** says the AFL imtp_net band applies to 14–17-year-olds and the sprint band applies to girls. AFL is now men 18+ only; there is now a girls' band (2.7–3.55 ×BW) and a boys/men 16+ band.
- **hamstring:** says 3.3–4.7 N/kg applies to everyone. It is now men 16+, with women 16+ at 2.9–3.4.
- **sprint, fly:** describe a single adult band applied to juniors, and no AFL sprint_10. There are now age- and sex-split youth bands, AFL included. Fly's senior band is men 19+ only.
- **cmj:** says the sprint and middle-distance bands apply generally. They are now men 18+ only, and there is now an AFL women's band.
- **growth:** says MIN_GAP_DAYS is 56 and the offset is shown for all ages. It is now 84 days, and the offset is shown only for boys 13–15.
- **sprint, cod, rsa, speed_reserve, hops:** say their keys are "proposed, not in lib/sports.ts". sprint_20/30, cod_L/R, rsa_total, fly30_mss and hop_rsi are now in REAL_CHANGE. hop_rsi is still not parsed.
- **slcmj:** says slcmj_L/R have no benchmark. Still true, but they now have real-change lines.
