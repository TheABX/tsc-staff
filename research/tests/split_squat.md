# Isometric split squat (SSQ)

> Library: tests · id `split_squat` · researched 2026-12-19 · 8 sources · staff review: pending

## Summary
The isometric split squat measures single-leg drive in a lunge position, front foot on the force plate, each side. **No study of an isometric split squat test was found.** The closest evidence is the single-leg isometric squat: peak force is reliable (CV about 5–8%), early force and RFD are not, and normal left–right differences are about 8–9%, and the "weaker" side is only moderately consistent between sessions (kappa 0.64) ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability), [Bishop 2021](/philosophy/sources#bishop2021-unilateral-isq)). Until TSP measures its own reliability, treat **≥15%** change in `ssq_L`/`ssq_R` as real, and do not act on asymmetry below about 10–15% unless the same side is lower twice *(practice)*.

## 1. What it measures and why TSP uses it
- Maximal isometric force of the front leg (with some help from the back leg) in a split stance. Used for Hyrox lunges and single-leg strength (`lib/sports.ts`).
- Single-leg strength tests can show deficits that two-leg tests hide; in a single-leg isometric squat, greater asymmetry went with lower strength on the non-dominant side ([Bishop 2021](/philosophy/sources#bishop2021-unilateral-isq)). Confidence: **emerging**.
- No source tied the split-squat position specifically to sport performance or injury.

## 2. TSP protocol
*(practice: no published protocol for this test was found)*
- **Equipment:** bar fixed by strap/load cell; front foot on a Fight Tech plate, back foot on a block of the same height off the plate (or on the second plate to read its share).
- **Position:** front knee about 90–100°, front shin near vertical, back knee just off the floor, trunk upright, bar on the upper back. Mark stance length (heel-to-toe distance) and bar height and reuse them.
- **Familiarisation:** as for the isometric squat, plan 2–3 sessions before trusting the score ([McGoldrick 2023](/philosophy/sources#mcgoldrick2023-isq-youth-soccer), [Kite 2026](/philosophy/sources#kite2026-isq-familiarisation)).
- **Trials:** 2 warm-up efforts per side, then 3 maximal 3–5 s pushes per side, alternating, 60–90 s rest.
- **What TSP stores:** `ssq_L` / `ssq_R` (front leg named) = peak ÷ body mass (×BW), and `ssq_asym` = (L − R) / max × 100.
- **Force definition:** if the front-foot plate gives the reading, it includes the share of body weight on that foot; if the load cell gives it, it does not. Use one source and say which on the report.

## 3. Keeping it the same every time
| What moves the result | TSP rule |
|---|---|
| Stance length and front-knee angle | Tape marks; same stance length at each test. |
| Back-foot loading (how much the back leg helps) | Back foot on a block of fixed height; cue "drive through the front heel". If the back foot is on a plate, check its share stays similar. |
| Balance and trunk lean | Upright trunk; hands on the bar. Repeat trials with visible lean. |
| Familiarity | Treat the first session as practice. |
| Order (fatigue) | Alternate sides; same side first each time. |

## 4. Reliability and smallest real change
No reliability data for the isometric split squat were found. Closest proxies:

| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
|---|---|---|---|---|---|---|
| Single-leg isometric squat peak force, within session | 28 recreational athletes | 0.93–0.96 | 4.9–5.7 | – | – | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |
| Single-leg isometric squat peak force, between sessions | 28 recreational athletes | 0.86–0.93 | 6.4–7.7 | – | – | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |
| Single-leg isometric squat RFD and impulse | 28 recreational athletes | not reliable | – | – | – | [Bishop 2021](/philosophy/sources#bishop2021-unilateral-isq) |
| Peak-force asymmetry | 28 recreational athletes | – | – | mean 8.4–9.0%; same weaker side kappa 0.64 | – | [Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability) |
| Unilateral IMTP peak force, between days | 17 adolescents | 0.94–0.96 | 3.4–4.0 | – | – | [Thomas 2017b](/philosophy/sources#thomas2017-adolescent-reliability) |

**TSP rule:** a change in `ssq_L` or `ssq_R` **bigger than 15%** (about 2 × the 7.7% between-session CV of the closest proxy) counts as real *(practice)*. For `ssq_asym`, ignore asymmetries under 10% and only flag one that is ≥15% **and** on the same side at two tests in a row *(practice)* ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability), [Parkinson 2021](/philosophy/sources#parkinson2021-asymmetry-thresholds)).

## 5. Norms
- **No published norms were found** for any population. TSP's Hyrox benchmarks for `ssq_L`/`ssq_R` are "Baseline" (no band), which fits the evidence.
- Single-leg isometric squat asymmetry in recreational athletes averaged 8–9% ([Bishop 2019](/philosophy/sources#bishop2019-unilateral-asymmetry-reliability)) – a guide to what "normal" looks like, not a norm for this test.

## 6. Juniors and growth
- No data in children or adolescents. Split-stance balance is harder for young or growing athletes, which will add noise *(practice)*.
- For juniors in a growth spurt prefer bodyweight split squats for training and keep testing to the IMTP and SLCMJ *(practice)*.

## 7. Interpreting the result
- **Both sides low:** general leg strength; check IMTP and isometric squat.
- **One side low, confirmed on retest:** single-leg strength work on that side; compare with SLCMJ and the movement screen lunge score *(practice)*.
- Asymmetry alone does not predict injury ([Guan 2022](/philosophy/sources#guan2022-asymmetry-injury)), and fixed 10–15% thresholds are poorly founded ([Parkinson 2021](/philosophy/sources#parkinson2021-asymmetry-thresholds)).

## 8. What to train when it is low
- Split squats, rear-foot-elevated split squats, step-ups and lunges, loaded progressively; isometric split-squat holds at long muscle length as an addition ([Oranchuk 2019](/philosophy/sources#oranchuk2019-isometric-review)). See [/philosophy/general](/philosophy/general).

## 9. Gaps and open questions
- No published reliability, validity or norms for an isometric split squat. TSP should run its own test–retest (10–15 athletes, two sessions a week apart) before using bands.
- How much the back leg contributes, and how to control it, is unknown.

## Numbers for the report
```json
{
  "ssq_L": {"cv_pct": 7.7, "swc_pct": null, "real_change_pct": 15, "note": "proxy: single-leg isometric squat", "source": "bishop2019-unilateral-asymmetry-reliability"},
  "ssq_R": {"cv_pct": 7.7, "swc_pct": null, "real_change_pct": 15, "note": "proxy: single-leg isometric squat", "source": "bishop2019-unilateral-asymmetry-reliability"},
  "ssq_asym": {"typical_asym_pct": 8.4, "flag_pct": 15, "real_change_pct_points": null, "note": "flag only if same side lower on two tests (practice)", "source": "bishop2019-unilateral-asymmetry-reliability"}
}
```

## Sources
- bishop2019-unilateral-asymmetry-reliability
- bishop2021-unilateral-isq
- thomas2017-adolescent-reliability
- mcgoldrick2023-isq-youth-soccer
- kite2026-isq-familiarisation
- parkinson2021-asymmetry-thresholds
- guan2022-asymmetry-injury
- oranchuk2019-isometric-review
