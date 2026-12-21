# Growth-related injury risk (around peak height velocity)

> Library: injuries · id `growth-related-injury-risk` · researched 2026-12-19 · 20 sources · staff review: pending

## Summary
Injury risk in juniors rises through the growth spurt. Around peak height velocity (PHV) injury incidence roughly doubles compared with before the spurt, and growth-plate (apophyseal) injuries — Sever's, Osgood-Schlatter, Sinding-Larsen-Johansson, hip apophyses — cluster there. Fast growth is the clearest modifiable flag: **growing ≥ 7.2 cm/yr roughly doubles growth-related injury** ([Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury)). TSP measures height, sitting height and mass every 3 months, flags ≥ 7.2 cm/yr (lib/growth.ts), and in a spurt halves jump and plyometric contacts, keeps strength sets, and asks about knee, heel and back pain. The evidence is consistent but comes almost entirely from **male academy soccer**, the certainty is low, and no trial has yet shown that growth-guided load changes prevent injury.

## 1. Which TSP sports, how common
- **Pre vs circa-PHV:** 2.85 vs 5.79 injuries/1000 h (pre < 88% vs 88–95% of predicted adult height) in an elite academy followed to adult height ([Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury)); match non-contact/overuse injuries 11.5 vs 24.5/1000 h, RR 2.15 (95% CI 1.37–3.38) ([Johnson 2020](/philosophy/sources#johnson2020-growing-pains)).
- **Timing:** risk 31% higher and burden 53% higher in the 6 months after PHV; lower more than 12 months before PHV (IR 0.77) ([Bult 2018](/philosophy/sources#bult2018-phv-injury-soccer)). Lundberg treats "during and about 12 months after PHV" as the vulnerable window ([Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment)).
- **Across studies:** circa-PHV usually has the highest incidence and burden and pre-PHV the lowest, but GRADE certainty is very low ([Pakarinen 2025](/philosophy/sources#pakarinen2025-phv-injury-sr)). Non-contact burden peaked at 92–95% of predicted adult height ([Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping)).
- **Injury type shifts with maturity:** growth-related injuries peak circa-PHV (median about 91% of adult height); muscle and joint injuries dominate later (about 99%) ([Hall 2025](/philosophy/sources#hall2025-maturation-injury-review), [Wik 2022](/philosophy/sources#wik2022-growth-injury-minireview)). Apophyseal sites move heel (U9–11) → knee (U12–14) → hip/groin (U15–18) ([Oxendale 2025](/philosophy/sources#oxendale2025-apophyseal)).
- **Sports covered by the data:** soccer dominates (19 of 28 quantitative studies); also athletics, gymnastics, handball, others; 24 of 28 were male-only, none female-only ([Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping)). Applying the numbers to AFL, netball, basketball, hockey, tennis, cricket and girls is an assumption *(practice)*. In cricket, lumbar bone stress risk peaks 2–3 years after the spurt ([CA 2026](/philosophy/sources#ca-junior-bowling-2026)).

## 2. Mechanism
- Bones lengthen faster than muscle–tendon units adapt, raising traction on apophyses that are still cartilage-rich and weak ([Hall 2025](/philosophy/sources#hall2025-maturation-injury-review), [Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping)).
- Bone mineral accrual lags linear growth, so bone is briefly relatively weak *(narrative; Hall 2025 discussion)*.
- Body mass, limb length and inertia change quickly, so coordination dips ("adolescent awkwardness") and the same session is a bigger relative load ([Cumming 2017](/philosophy/sources#cumming2017-biobanding)).
- Early maturers face higher physical demands in age-group play; late maturers are exposed to bigger opponents ([Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment)).

## 3. Risk factors
**Not modifiable**
- Maturity status: circa- and post-PHV > pre-PHV ([Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury), [Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping)).
- Maturity timing: early maturers had the highest overall risk (HR 1.26 vs on-time) in one academy ([Materne 2021](/philosophy/sources#materne2021-skeletal-maturity-injury)); others found no timing effect ([Johnson 2020](/philosophy/sources#johnson2020-growing-pains)). Contested — status matters more than timing ([Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping)).
- Skeletal maturity protects the knee and heel: lower-limb apophyseal HR 0.39–0.55 for mature players, but hip/pelvis apophyses stay vulnerable ([Materne 2021](/philosophy/sources#materne2021-skeletal-maturity-injury)).

**Modifiable or manageable**
- **Growth rate:** ≥ 7.2 cm/yr about doubled growth-related injury in every maturity period (e.g. circa-PHV 2.5 vs 0.9/1000 h) ([Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury)); about 74% higher injury likelihood above 7.2 cm/yr and about 15% higher odds per extra cm/yr ([Hall 2025](/philosophy/sources#hall2025-maturation-injury-review)). Some studies found risk peaks at lower rates (about 4.2 cm/yr stature, 5.3 cm/yr leg growth) ([Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping)). Moderate.
- Training and match load relative to the athlete's current capacity; matches carry much higher rates than training (boys 13.4 vs 4.0/1000 h) ([Wik 2022](/philosophy/sources#wik2022-growth-injury-minireview)).
- Specialisation and total hours (high vs low specialisation RR 1.81 for overuse) ([Bell 2018](/philosophy/sources#bell2018-specialisation-meta), [ASMC 2019](/philosophy/sources#asmc2019-ais-specialisation)).
- Muscle tightness at quadriceps/calf in Osgood-Schlatter ([Takei 2023](/philosophy/sources#takei2023-osgood)). Emerging.

## 4. Screening and what TSP tests show
**TSP's growth check ([growth](/philosophy/library/tests/growth), code GROW; logic in lib/growth.ts):**

| Rule in lib/growth.ts | Evidence behind it |
|---|---|
| Ages 9 to 17 (to the 18th birthday) | Covers girls' spurt about 11–13 and boys' about 13–15 ([Wik 2022](/philosophy/sources#wik2022-growth-injury-minireview)); spurt timing varies by 5–6 years ([Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment)). |
| Standing height, sitting height, mass every 3 months | 3–6 months is typical; around PHV, 6–8 weeks is suggested ([Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment), [development](/philosophy/development)). |
| Rate = annualised change over ≥ 8 weeks | Shorter gaps are mostly measurement error *(practice)*. |
| ≥ 7.2 cm/yr = growth-spurt flag | [Monasterio 2024](/philosophy/sources#monasterio2024-growth-maturity-injury), [Hall 2025](/philosophy/sources#hall2025-maturation-injury-review). |
| Maturity offset (Moore 2015), pre < −1, circa −1 to +1, post > +1 yr | Offset is only reasonable for average-maturing boys near PHV and poor for girls ([Koziel 2018](/philosophy/sources#koziel2018-maturity-offset-validation)); %PAH bands are the better option where parents' heights are known ([Cumming 2017](/philosophy/sources#cumming2017-biobanding)). |

**Other TSP tests in a spurt** *(practice)*:
- Expect CMJ, sprint and coordination scores to stall or dip in the year around PHV — this is growth, not a training failure ([development](/philosophy/development)).
- A new SLCMJ or landing asymmetry, or hop/drop-jump pain, in a fast-growing junior → ask about knee/heel pain ([slcmj](/philosophy/library/tests/slcmj), [landing](/philosophy/library/tests/landing), [hops](/philosophy/library/tests/hops)).
- Report IMTP and jump results relative to body mass and compare within maturity band, not only age group ([Cumming 2017](/philosophy/sources#cumming2017-biobanding)).

## 5. Prevention
**What the evidence supports**
- Neuromuscular warm-ups: 11+ Kids cut injuries 48% in 7–12-year-olds ([Rossler 2018](/philosophy/sources#rossler2018-11pluskids-rct)).
- Load within Australian limits: organised hours ≤ age, ≤ 16 h/wk total, organised:free play ≤ 2:1 ([ASMC 2019](/philosophy/sources#asmc2019-ais-specialisation)).
- Cricket: CA junior bowling limits ([CA 2026](/philosophy/sources#ca-junior-bowling-2026)).

**What is recommended but not trial-tested** (no RCT shows growth-guided load changes prevent injury: [Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping), [Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment)):
- Modify training load, scale content to current physical development, target strengthening of at-risk areas, monitor more closely, and cover energy, protein, calcium (and iron for girls) during the spurt ([Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment)).
- **TSP's spurt rules (lib/growth.ts)** *(practice)*: halve jump and plyometric contacts and swap to low-amplitude jumps; keep the strength sets; watch for knee pain below the kneecap and heel pain and modify load rather than stop playing; re-measure in 3 months. Program and report fallbacks apply the same halving.
- **Bio-banding** (grouping by maturity, e.g. %PAH bands) gives more even groupings and more chances for late maturers; injury benefits are not yet shown ([Cumming 2017](/philosophy/sources#cumming2017-biobanding), [Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment)). TSP can bio-band S&C groups and testing comparisons; competition bio-banding is a club decision *(practice)*.

**What stays in during a spurt** *(practice, consistent with [development](/philosophy/development))*: strength training (technique-led, moderate loads), trunk and hip work, low-amplitude plyometrics, sprint mechanics at reduced volume, mobility for quads/calves/hip flexors, skill work. **What comes down:** high-volume or high-drop jumps, maximal sprint volume, sudden extra sessions or teams, back-to-back match days.

## 6. Return to play (criteria, alongside the treating clinician)
There is no return-to-play protocol for "growth" itself; each injury has its own card: [Sever's](/philosophy/library/injuries/severs-disease), [Osgood-Schlatter](/philosophy/library/injuries/osgood-schlatter), [Sinding-Larsen-Johansson](/philosophy/library/injuries/sinding-larsen-johansson), [spondylolysis](/philosophy/library/injuries/spondylolysis-junior).
Common principles across them *(practice, drawing on [Rathleff 2020](/philosophy/sources#rathleff2020-osgood-activity-modification) and [Hanlon 2026](/philosophy/sources#hanlon2026-sever-exercise-feasibility))*:
- Modify, don't stop: reduce the provoking load, keep the rest of training.
- Pain rule: ≤ 2/10 during TSP testing; in rehab, pain not above 5/10 during, after or next morning, and not rising week to week.
- Progress through an activity ladder, one step at a time.
- Before full load: pain-free jump testing, single-leg tests within about 10% L–R, and the growth flag reviewed — if the athlete is still growing fast, return at lower volume than before.

## 7. Juniors (apophysitis, growth plates, PHV)
- PHV averages about 12 in girls and 14 in boys ([development](/philosophy/development)); mean age at PHV was 14.4 (range 12.8–16.5) in Dutch academy boys ([Bult 2018](/philosophy/sources#bult2018-phv-injury-soccer)).
- **Girls:** only 7 of 53 youth injury studies included girls ([Wik 2022](/philosophy/sources#wik2022-growth-injury-minireview)); none of the growth–injury studies in Parry's review were female-only ([Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping)). TSP applies the same flag to girls as a working assumption *(practice)*, and the maturity-offset estimate is especially poor in girls ([Koziel 2018](/philosophy/sources#koziel2018-maturity-offset-validation)).
- **Ethics of measuring:** use private weighing, voluntary participation, trained staff, never public comparison, and use maturity data to support health and development, not selection ([Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment), [Parry 2024](/philosophy/sources#parry2024-growth-injury-scoping)). Share the flag with other coaches the athlete trains with so loads can be coordinated ([Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment)).

## 8. When to refer to a physio or doctor (red flags)
*(practice)*
- Any pain that makes a junior limp, or that lasts more than 1–2 weeks despite load changes.
- Back pain in a junior (especially a fast bowler or an athlete who arches/rotates): refer — see [spondylolysis](/philosophy/library/injuries/spondylolysis-junior).
- Sudden pain after a sprint, kick or jump at the hip, pelvis or knee (possible apophyseal avulsion fracture) — same day.
- Hip or knee pain with a limp in a 10–16-year-old (slipped capital femoral epiphysis must be excluded; knee pain can come from the hip) — same day.
- Night or rest pain, fever, swelling, weight loss, feeling unwell.
- Signs of low energy availability (weight loss, missed or absent periods, repeated bone injuries) — refer; see RED-S ([Mountjoy 2023](/philosophy/sources#mountjoy2023-ioc-reds)).

## 9. Gaps
- Almost all data are from elite male soccer academies; girls and TSP's other sports are extrapolated.
- No intervention trial shows that growth-guided load changes reduce injury.
- The 7.2 cm/yr cut-off comes from one academy cohort; other studies show risk rising from lower rates (about 4–5 cm/yr) — the flag is pragmatic.
- Measurement every 3 months can miss the peak; 6–8 weekly checks around PHV are suggested but not tested ([Lundberg 2026](/philosophy/sources#lundberg2026-maturation-assessment)). TSP could shorten the interval for flagged athletes *(practice proposal)*.
- "Halve jump contacts" is practice, not a tested dose.

## Sources
- monasterio2024-growth-maturity-injury
- hall2025-maturation-injury-review
- wik2022-growth-injury-minireview
- johnson2020-growing-pains
- bult2018-phv-injury-soccer
- pakarinen2025-phv-injury-sr
- parry2024-growth-injury-scoping
- lundberg2026-maturation-assessment
- materne2021-skeletal-maturity-injury
- oxendale2025-apophyseal
- cumming2017-biobanding
- koziel2018-maturity-offset-validation
- takei2023-osgood
- bell2018-specialisation-meta
- asmc2019-ais-specialisation
- rossler2018-11pluskids-rct
- ca-junior-bowling-2026
- rathleff2020-osgood-activity-modification
- hanlon2026-sever-exercise-feasibility
- mountjoy2023-ioc-reds
