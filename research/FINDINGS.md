# What the research libraries say TSP should change

> Written 2026-12-19 from the first full pass of the three libraries (24 test cards, 38 exercise cards, 16 injury cards, about 460 new sources).
> Nothing here has been changed in reports, programs or code yet. Each item links to the card with the sources.
> Staff decide what to act on.

## 1. Benchmarks in `lib/sports.ts` that look wrong

| Metric (sport) | TSP band now | What the research found | Card |
|---|---|---|---|
| Flying 20 m `fly_20` (sprinting) | 1.90 strong / 2.15 s | 1.90 s is near world-class women's 100 m speed; elite U18 academy boys average 2.34 s. Almost every junior would score "address". Needs bands by sex and age. | [Flying 20 m](/philosophy/library/tests/fly) |
| 10 m sprint `sprint_10` (sprinting) | 1.75–1.95 s | Fair only for boys 15–18 with a 0.5 m start. Too harsh for girls (U16 academy mean 1.96 s) and under-15s. | [Acceleration sprint](/philosophy/library/tests/sprint) |
| CMJ height and RSI-mod (Aussie rules) | 31–41 cm, 0.41–0.63 | Exactly mean ± 1 SD of sub-elite **men**. Women average 25.9 cm and 0.39. Wrong for women and juniors. | [CMJ](/philosophy/library/tests/cmj) |
| Drop jump RSI (middle distance) | 1.1–1.4, "Published · runners" | Source not traceable; adult male runners scored 1.8–2.1 from only 20 cm. | [Drop jump](/philosophy/library/tests/dj) |
| Drop jump RSI (sprinting) | 1.8–2.5 | Unconfirmed; academy boys score 0.7–1.1. | [Drop jump](/philosophy/library/tests/dj) |
| IMTP net `imtp_net` (Aussie rules) | 24.6–32.8 N/kg | Elite AFL men's mean ± SD. Too high a "low" line for juniors (confirm in Southey 2026 full text). | [IMTP](/philosophy/library/tests/imtp) |
| IMTP relative (sprinting) | 3.2–4.0 ×BW | Girls and pre-PHV children average about 2.6–2.9 ×BW. | [IMTP](/philosophy/library/tests/imtp) |
| Soleus (field sports) | 2.0–2.6 ×BW | 700 athletes incl. Australian footballers averaged 1.63 ± 0.33 ×BW; pro rugby 1.86. The "runners" label is unsupported. | [Soleus](/philosophy/library/tests/soleus) |
| Hamstring 90:90 | 3.3–4.7 N/kg | Range of adult male soccer study means on force plates, not a junior band. | [Hamstring 90:90](/philosophy/library/tests/hamstring) |
| CMJ peak power W/kg (all) | various | No published W/kg norms found for any sport: keep as baseline. | [CMJ](/philosophy/library/tests/cmj) |
| Grip | Baseline | Good youth centiles by year (9–17) exist: could become centile bands. | [Grip](/philosophy/library/tests/grip) |

The common thread: several bands are adult or elite male values applied to juniors and girls. Reports should use
**bands by sex and age** where data exist, and otherwise score against the athlete's own previous result.

## 2. When is a change real? (for "improved / dropped" in reports)

| Metric | Treat as real when the change is more than | Card |
|---|---|---|
| CMJ height | 8% | [CMJ](/philosophy/library/tests/cmj) |
| CMJ RSI-modified | 16% | [CMJ](/philosophy/library/tests/cmj) |
| CMJ peak power | about 9% | [CMJ](/philosophy/library/tests/cmj) |
| Single-leg CMJ (each leg) | 8% | [SLCMJ](/philosophy/library/tests/slcmj) |
| Drop jump RSI | about 10% adults, 25% under 14 | [Drop jump](/philosophy/library/tests/dj) |
| 10/5 hop RSI | 12% (20% juniors) | [10/5 hops](/philosophy/library/tests/hops) |
| IMTP peak | 10% (15% pre-PHV); F100/F200 descriptive only | [IMTP](/philosophy/library/tests/imtp) |
| Isometric squat / split squat | 11% / 15% | [ISQ](/philosophy/library/tests/iso_squat), [SSQ](/philosophy/library/tests/split_squat) |
| Soleus | 0.15 ×BW | [Soleus](/philosophy/library/tests/soleus) |
| Hamstring 90:90 | 14% juniors, 10% adults | [Hamstring](/philosophy/library/tests/hamstring) |
| Knee extension | 15%; asymmetry 14 points | [Knee ext.](/philosophy/library/tests/knee_ext) |
| Grip | 11% (15% age 7–10) | [Grip](/philosophy/library/tests/grip) |
| VBT estimated 1RM | 10% (estimate reads about 4% high) | [VBT](/philosophy/library/tests/vbt) |
| 10 m sprint | 3% dual-beam gates, 6% single-beam | [Sprint](/philosophy/library/tests/sprint) |
| 20–30 m sprint | about 4% | [Sprint](/philosophy/library/tests/sprint) |
| Flying 20/30 m | about 6% one run, 4% mean of two | [Flying 20 m](/philosophy/library/tests/fly) |
| 505 | 4% (5% under 13) | [505](/philosophy/library/tests/cod) |
| RSA total time | 2%; % decrement too noisy for one athlete | [RSA](/philosophy/library/tests/rsa) |
| 1 km run | about 6.5% (16–20 s) | [1 km](/philosophy/library/tests/run_1km) |
| Balance sway / landing stabilisation | 25% juniors (17% adults) / 125 ms | [Balance](/philosophy/library/tests/sl_balance), [Landing](/philosophy/library/tests/landing) |
| Movement screen total | 2 points, same coach *(practice)* | [Movement screen](/philosophy/library/tests/movement_screen) |

Each test card's "Numbers for the report" block holds these values in a form code can read.

## 3. Asymmetry flags
- Healthy juniors average about **11%** single-leg CMJ asymmetry and the weaker side often swaps between sessions. A 10% flag fires on about half of them. Suggest **15%, or the same side on two test days**.
- Knee-extension asymmetry needs about 14 points to be real on one test: treat 10–15% as "retest".
- Normal hamstring asymmetry is about 5%. CMJ **landing** asymmetry is too noisy to track (CV 21.5%).
- 505: 10% flag too tight (21 of 43 youth netballers exceeded it on COD deficit). Suggest 5% on 505 time, 20% on deficit *(practice)*.

## 4. Growth and maturation (`lib/growth.ts`)
- The **7.2 cm/yr** spurt flag is moderately supported for boys (Kemper 2015); there is no equivalent for girls. Half of boys reach it at their peak year, so it means "in the spurt", not "abnormal".
- The **8-week minimum** between measures is too short: height error (about 0.27 cm) gives about ±4.9 cm/yr of noise at 8 weeks, ±3.0 at 13 weeks. Suggest a minimum of about **12 weeks** (or median of 2–3 readings), and treat a height change under 0.8 cm as noise.
- **Maturity offset** is shown for both sexes at every age 9–17, but it is only reasonable for boys of about 13–15 (bias up to 1.4 years in young boys; no stable window in girls).
- Around PHV, measuring every 6–8 weeks helps catch the spurt (Lundberg 2026), but needs repeated readings for the reason above.
- A flat CMJ during PHV is expected (plyometric gains about half those before or after), not a failed program.
Card: [Growth check](/philosophy/library/tests/growth), [Growth-related injury risk](/philosophy/library/injuries/growth-related-injury-risk).

## 5. Equipment and protocol
- **Load cell vs force plates:** pull-only load cells under-read net peak force by about 8–10%. Do a one-off check: pull on the load cell while standing on the Fight Tech plates, 5–10 athletes.
- **Knee extension units:** stored as N/kg at the strap, but norms are N·m/kg. Record the lever arm (knee to strap). The AFL sample report's 3.1/2.9 N/kg looks far too low.
- **Isometric squat** stores gross force from plates but net from the load cell: pick one.
- **Timing gates:** start distance (0.5 m vs 1.5–2 m changes 10 m by 0.13–0.20 s), gate height and single vs dual beam change times more than training does. Fix and record the set-up.
- **Landing test:** hold at least 5 s (2–3 s is too short for time to stabilisation). **Balance:** average 3 trials per leg.
- **Fight Tech plates** have no published reliability data: run an in-house test–retest.
- **Gaps:** no adductor squeeze test (the biggest injury-screening gap: groin pain), no upper-body power test (medicine-ball throw), no shoulder ER/IR strength or range test (handheld-dynamometer versions have adolescent norms; a load-cell version would not).

## 6. Code gaps in the report pipeline
- `lib/parse.ts` keeps the **best** jump; the **mean** of the trials is more sensitive to change and fatigue.
- Drop-jump contact time is not stored; 10/5 hops, balance and landing are not parsed.
- No report uses smallest-real-change yet (section 2).

## 7. Programs (`lib/program.ts` prompts and templates)
- **Nordic:** low dose works (about 29–64 reps a week; pubertal 4 × 3 ≈ 4 × 9) but keep 1×/week in season (fascicle gains reverse within 2 weeks). RDL does not replace it.
- **Copenhagen:** 3×/week for 6–8 weeks pre-season, then 1×/week; start at the short lever.
- **Calf and tendon** work must be heavy (above 70% of max; youth 5 × 4 × 3 s at 85–90%). 3 × 20 bodyweight calf raises are endurance work. Programs need standing (gastrocnemius) and seated (soleus) raises.
- **Power loads:** jump squats light (≤30% 1RM, often bodyweight), trap-bar jumps 10–20%, hang clean ≥70%. Teach catch-free pulls first.
- **For acceleration** use horizontal plyometrics (bounds, broad jumps) and keep at least half of sprint volume unresisted; set sleds by velocity drop on the gates, not % body mass. Drills and wickets are warm-up, not the speed fix.
- **Drop jumps:** set box height per athlete (best RSI, 10–40 cm) rather than a fixed 30 cm.
- **Junior plyometrics:** prepubertal 50–60 contacts a session, 2×/week; older youth start about 92/week, +10% a week.
- **Landing/NMT** for girls: at least 2×/week with feedback (1×/week doesn't work).
- **Core:** cap at 5–10 min; trunk-extensor endurance is the only quality linked to less back pain in youth.
- **Overhead athletes:** a 10-min shoulder warm-up (OSTRC / FIFA 11+ Shoulder style) 3×/week.

## 8. Return to play and referral (injury cards)
- No TSP test predicts who will be injured: use tests to target training and track return, never to "clear" an athlete.
- ACL: not before 9 months; adolescents ≥90% symmetry (100% on TSP's knee test, since it isn't isokinetic *(practice)*); CMJ and drop-jump symmetry above 90%.
- Calf: single-leg calf raise ≥30 reps, ≤10% asymmetry. A normal soleus isometric does not clear an Achilles athlete: pair it with 10/5 hops and record pain.
- Concussion (AIS 2024): under-19s need 14 symptom-free days, then a doctor's clearance before contact; no competitive contact before day 21. TSP runs only the non-contact exercise stages the doctor approves (symptoms may rise ≤2/10 and settle within 1 h). TSP never clears an athlete. [Concussion](/philosophy/library/injuries/concussion-return-to-sport)
- Fast bowlers with a lumbar stress fracture: Cricket Australia waits for MRI-proven healing (usually 4–6 months). The bowling log and CA limits matter more than any gym test. [Lumbar stress fracture](/philosophy/library/injuries/lumbar-stress-fracture-fast-bowlers)
- Runners' bone stress injuries: return time depends on the site (posteromedial tibia about 44 days; femoral neck 107; navicular 127). Low-energy (REDs/Triad) risk scores predict injury in both sexes. [Bone stress](/philosophy/library/injuries/bone-stress-injury-runners)
- Refer: any back pain in a junior fast bowler; lasting back pain in any junior; shoulder pain in throwers aged 11–15; sudden knee pain after a jump in a junior.

## 9. Added 2026-12-21 (scheduled run 1)
- **Quad strain (kicking):** 91% of AFL quad strains are rectus femoris, mostly the kicking leg, clustered in pre-season; 70% of re-injuries come within 6 months. Grade long-kicking volume in pre-season and after return; add long-length quad work. Sudden front-of-hip pain at 12–17 years may be an avulsion: refer. [Hip flexor / quad strain](/philosophy/library/injuries/hip-flexor-quad-strain)
- **Shin splints (MTSS):** previous MTSS, being female and few years of running are the risk factors; neuromuscular training prevents it. Pain at one spot on the bone: refer to rule out a stress fracture. [MTSS](/philosophy/library/injuries/medial-tibial-stress-syndrome)
- **Patellofemoral pain:** about 23% of female adolescent athletes at any time. Hip plus knee strengthening beats knee alone; for 10–14-year-olds cut load for 4 weeks before strengthening. [Patellofemoral pain](/philosophy/library/injuries/patellofemoral-pain)
- **REDs:** about 45% of athletes have low energy availability, males included. A junior falling off their growth curve is a primary indicator, so the 3-monthly growth checks and stalling IMTP/CMJ trends are TSP's best early signals. Refer rather than run LEAF-Q with under-18s (not validated there). [REDs](/philosophy/library/injuries/reds-low-energy-availability)
- **Proposed new tests** (cards written, not yet run at TSP):
  - **Adductor squeeze:** the pull-only load cell can't do a two-leg squeeze (it can do a one-leg adduction pull); otherwise a sphygmomanometer or handheld dynamometer. Weekly youth scores need about a 22% change to be real, while the drop before groin pain is only 6–10%, so act on a trend or pain, not one low score. [Adductor squeeze](/philosophy/library/tests/adductor_squeeze)
  - **Shoulder rotation:** a portable load cell was reliable in 17-year-olds (15% = real change). ER/IR ratio 0.68–0.83 is normal in junior tennis; the 0.75 cut-off did not predict injury. About 10° less internal rotation on the throwing arm is normal. [Shoulder rotation](/philosophy/library/tests/shoulder_rotation)
  - **Heel raise:** healthy adults median about 24–25 reps, 10–17-year-olds about 26, so the ≥30-rep return-to-run target is above average (expert opinion). Day-to-day ±6 reps: confirm a 10% side gap on a second day; fix cadence (60 bpm) and a 10° incline. [Heel raise](/philosophy/library/tests/heel_raise)
  - **Medicine-ball throw:** seated 2 kg chest throw is the most reliable in youth (ICC 0.84); real change about 0.5 m or 12% *(practice)*; left–right rotational throw differences are not reliable. [Medicine-ball throw](/philosophy/library/tests/medball_throw)
  - Before using any of these, check TSP's own rig with a test–retest.

