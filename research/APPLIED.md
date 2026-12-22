# Research applied to programs and reports – summary for approval

> Prepared 22 December 2026. **Approved by the owner on 22 December 2026: the whole summary and all 27 flagged items ("Approve all and merge").** Merged to main the same day.
> Detail behind each section: research/applied/tests.md, exercises.md and injuries.md.

## How it works now

- **Programs and test write-ups now read the research library**, not just the philosophy pages. For each athlete, Claude gets the key parts of the cards that fit:
  - **Test cards** for the sport's tests: how to read a result, and what to train when it is low.
  - **Injury cards** that matter for the sport (and the growth-related ones for juniors): prevention, junior notes, when to refer.
  - **All 38 exercise cards:** summary, doses by aim and age, and which test result points to each exercise.
- **The philosophy still wins.** Where a card disagrees with a philosophy page, Claude follows the page and lists the difference under "What to check" for the coach.
- **Weak evidence is never hidden.** Anything a program takes from emerging, contested or practice-level research is listed under "What to check", and the program stays a DRAFT until a coach approves it.
- **Cost:** about A$0.50 extra for the first program or report of each sport, then about A$0.03 each (the research is cached).
- **Switch-off:** setting RESEARCH_IN_PROMPTS=off in Vercel turns the library off again without a code change.
- **Future research:** the daily research run now applies what it finds the same way. It merges sources and adds points to the philosophy pages, then adds a short entry under "Pending approval" at the bottom of this file. You approve those entries in batches, not card by card.

Marks: **[strong]** consensus, meta-analyses or several good trials · **[moderate]** some good trials or a solid review · **[emerging]** one small study · **[contested]** studies disagree · **[practice]** coaching judgement.

## 1. What changes in programs

**Strength and power**
- **Low IMTP:** the trap-bar deadlift is the first lift. Expect about 9–11% gain in 6–8 weeks of heavy work 2–3×/week. [strong for youth; gain size emerging]
- **Low CMJ and low strength:** strength first, then plyometrics. The rule-based fallback used to prescribe plyometrics straight away; that's fixed. [moderate]
- **Low CMJ, good strength:** light jump squats (30% or less), hang cleans and complex pairs (heavy set, then box jumps). The squat beats the hip thrust for jumping. [moderate]
- **Reactive strength (drop jump, hops):**
  - blocks longer than 7 weeks, 3×/week, about 1,000 jumps a block at most [strong for the dose]
  - set each athlete's drop-jump box at their best-RSI height [moderate, one trial]
  - long ground contacts → pogos first [practice]

**Speed**
- **Slow 10 m, good flying 20 m:** acceleration work (light sleds plus plain starts). **Slow flying 20 m:** flying sprints with full rest; sleds and hills don't raise top speed. [moderate]
- **Drills and wickets** are warm-up and technique, never the speed fix. [practice]
- **Slow 505:** strength 2×/week plus deceleration technique. [moderate]

**Injury prevention (by sport, sex and age)**
- **Neuromuscular warm-up** (landing, balance, strength), 15–20 min, 2×/week or more, for every girl from about 12 [strong]. Also juniors in cutting sports, boys included [practice].
- **Nordic:** the base for hamstrings. Keep the philosophy's dose (2–3 × 4–6). Don't promise injury cuts, because the Nordic-alone evidence is now contested. [moderate exercise; contested injury effect]
- **Calf:** a standing and a seated calf raise in every running athlete's program, all year. [practice]
- **Ankle:** balance and hop-and-stick work for court players and anyone with a past sprain. [strong]
- **Shoulder:** a 10-minute cuff and shoulder-blade routine 3×/week for throwers, bowlers, servers and netballers. [moderate]
- **Kicking sports:** build long kicking gradually in pre-season, plus long-length quad work. [practice]
- **Fast bowlers:** count all bowling (school, club, rep) together, and ask about back pain each session. [practice on moderate data]

**Juniors and the growth spurt**
- **In a spurt:**
  - take the load off jumps
  - drop jumps come out or go to the lowest box
  - hold squat load (don't raise it)
  - no new clean maximums
  - single-leg lifts go back a level

  [practice; follows the development page]
- **Heel or knee growth pain:** no pogos or hopping; slow calf work under a pain rule. [practice]
- **Throwing-arm pain in a child:** no overhead pressing; refer. [moderate]

**Return from injury** (TSP works alongside the physio or doctor; it never clears anyone)
- **ACL:** no full sport before 9 months (juniors: no pivoting sport before 12). Quad work keeps going after return. [moderate]
- **Bone stress:** return depends on where the injury is (about 6 weeks to 4 months); walk–run on alternate days. [moderate]
- **Concussion:**
  - TSP runs only the non-contact steps, after a doctor's letter.
  - At least 24 h per step; symptoms may rise by up to 2 points out of 10 and must settle within an hour.
  - Under-19s: 14 symptom-free days before contact, and no games before day 21.
  - Repeat concussions: longer.

  [moderate, AIS guideline]

## 2. What changes in reading test results

- **Pairs of tests now read together:**
  - CMJ height vs RSImod: high height with low RSImod = strong but slow
  - CMJ vs drop jump: which to train first, strength or reactive
  - IMTP vs isometric squat: quads vs posterior chain
  - 10 m vs flying 20 m: acceleration vs top speed
  - 505 minus 10 m: turning ability

  [practice readings of moderate data]
- **No TSP test predicts an individual's injury.** Reports say tests guide training and track recovery; they never call an athlete "safe" or "at risk". [strong]
- **Movement screen:** "shows what to coach first; doesn't predict injury". Pain during a pattern is the one result that matters. [strong]
- **Juniors:** a jump or sprint stall around 11–13, or in a spurt, is growth, not a training failure. [moderate]
- **Asymmetry depends on the sport** (now in the philosophy, general 10.5):
  - AFL: the kicking leg is usually the stronger hamstring and the support leg the stronger quad. A kicking leg 10%+ weaker on hamstrings, or a support leg 10%+ weaker on quads, now shows as "monitor".
  - Grip: the preferred hand is usually stronger. A right-hander whose other hand is 10%+ stronger is flagged "re-test". Left-handers aren't flagged.
  - Both rules were approved (items 1–2) and are on. They run only when the CRM has the athlete's kicking leg and dominant arm, and they only add a note or move "ok" to "monitor"; they never lower a status. [practice: built from soccer and handedness studies]
- **IMTP early force** (100–300 ms) is described, not scored: TSP's load cell can't measure it reliably. [moderate]
- **CMJ:** jump height is the reliable number; RSImod moves more. The general philosophy page had this backwards and is now fixed. [moderate]

## 3. Fixed now (clear evidence, small changes)

- The philosophy now has asymmetry by sport (general 10.5), and the 54 sources from that review are in the source database (now 955).
- Low-CMJ advice in the rule-based fallback is now strength first when strength is also low.
- CMJ reliability corrected in the general philosophy page.
- IMTP early force is marked "described, not scored" on the sprinting and middle-distance pages.
- Grip is no longer called a "recovery marker" (no source supports that).
- Onboarding flags:
  - bone-stress history no longer relies on the "10% a week" rule
  - the concussion flags now need a doctor's letter and include the AIS repeat-concussion rule
- Research cards no longer show "staff review: pending"; this summary replaces that step.

## 4. Weak or practice-based – approved 22 Dec 2026 (all)

**Decision: all approved.** Items 1–2 are switched on in the reports. The rest are approved as programming guidance; they keep their evidence label, so a program that leans on one still lists it under "What to check" for the coach. The three that change code numbers (items 6–8) are built; see the follow-ups below. Under your rule for applying findings, none of these was written into the philosophy or the code as a rule before you approved it. The research cards still mention them, with their evidence label, so Claude may lean on one as guidance; when it does, the program lists it under "What to check" and stays a DRAFT until a coach approves it. Say "approve 3, 5, 12" (or "all", or "none") and I'll make those firm.

**Report rules (approved, now on)**
1. AFL kicking-leg asymmetry rule (10% line). Built on one soccer squad of 22, and 10% is close to test noise.
2. Grip handedness rule (right-hander's other hand 10%+ stronger = re-test).

**Test reading**

3. CMJ readiness rule: a drop bigger than the real-change line (8% height or 16% RSImod) on a fresh-legs day, plus poor wellness, means ease that session.
4. The pattern readings (strong-but-slow, stiff-but-weak and so on).
5. AFL hamstring check 48 hours after a game: a real drop means lighter high-speed running (one club study).
6. Grip scored as age-and-sex centiles (P20 / P80 cut-offs; the norms are European).
7. Different asymmetry cut-offs per test (hamstring about 5%, knee 14 points, 505 5%) instead of the shared 15/20 band.
8. Hop test: the junior real-change line applies under 15 (card) or under 18 (code now).
9. Speed-reserve profiles for runners (low → sprint and strength; high → aerobic).
10. Hyrox jump-under-fatigue bands, and none under 16 (no Hyrox study exists).

**Programs**

11. Neuromuscular warm-up for boys in cutting sports and girls under 14 (the trials are in girls 14–18).
12. Calf raises in every running program all year (no calf-strain prevention trial).
13. Copenhagen as a default for field and racket sports, and its doses by age (a 2025 meta-analysis found no clear injury effect).
14. Sled age rules: none under 12, light only to about 14, heavy only 16+.
15. At least half of sprint work unresisted; sprint-to-stop reps capped at 6–8 a session.
16. Nordic not dropped for more than 2 weeks in season; no Nordic within 48 h of a game for beginners.
17. Growth-spurt load rules (hold squat load, no clean maximums, jumps unloaded).
18. Heavy slow tendon loading for adolescents (5 × 4 at 85–90%).
19. Long-lever isometrics replacing part of the Nordic dose.
20. Core work capped at 5–10 minutes a session.
21. For throwers, at least as many pulling sets as pushing sets, and no heavy overhead pressing in the 24 h before big throwing days.
22. Shoulder routine for netball, basketball and goalkeepers (borrowed from handball; one trial found no effect).
23. Return-to-sport targets: knee extension equal to the other leg after ACL; soleus within about 10% before running after a calf or bone injury.
24. Pain rules: tendons up to 3/10, growth-plate pain up to 2/10.

**Safety and referral**

25. Refer any back pain in a junior fast bowler; refer a junior whose growth or weight gain stalls (possible under-fuelling).
26. The 7.2 cm/yr growth-spurt flag used for girls (it comes from boys' data).
27. Every first episode of junior knee or heel growth pain confirmed by a physio (onboarding currently refers only if it persists).

### Follow-ups from the approval
- Item 6 (built 22 Dec 2026): reports have a "Grip vs age and sex" row in every sport. Below the 20th percentile is a development area and above the 80th a strength. Juniors 9–17 use the mean of both hands; adults 20–49 use the best hand. Ages 18–19 and 50+ have no norm yet.
- Item 7 (built 22 Dec 2026): the hamstring is ok under 5% (address at 15%), knee extension under 14 points (address at 20), and a new 505 left–right row is ok under 5% (address at 10%). Other tests keep 15/20. In AFL, a kicking leg up to 10% stronger on the hamstring stays ok.
- Item 8 (built 22 Dec 2026): hop test, junior real-change line now under 15.
- Fold the approved practice items into the philosophy pages as labelled points (the research runs can do this under "Applied").

## 5. How research is chosen, applied and checked (new)

- **Priority order:** research now goes to the sports, ages and sexes TSP actually tests. Each run first ranks every open item by how many tested athletes it applies to, using the CRM (athletes, reports and bookings from the last 12 months), and writes the ranking to research/PRIORITY.md. The CRM has no athletes yet, so for now it uses a stated default mix: AFL first, then middle-distance and sprinting, then Hyrox and the other sports, juniors weighted above adults. Next up: AFL and other sports' asymmetry gaps, flywheel training, repeated-sprint training, and strength plus endurance training together.
- **Applying findings:** strong or moderate evidence is applied by itself: philosophy points, sources and small code changes, listed for you under "Applied". Emerging, contested or practice-based items wait, one line each, under "Waiting for your decision", and nothing about them changes until you approve. No run may delete a philosophy point, loosen a safety rule or put anything live.
- **Program check:** every new program is now checked against the philosophy for the athlete's sport and age before the PDF is made.
  - **Fixed rules:**
    - no sleds under 12
    - in a growth spurt, no drop jumps, loaded jumps or new maximums
    - no max lifts or sets to failure under 16
    - lifting technique only under 13
    - drop-jump box heights, and the Nordic dose
    - landing work for girls in cutting sports
    - calf work for runners, and shoulder work for overhead sports
    - every "address" test result answered in the program
    - sources that exist, and screening stop flags cleared
  - **A second Claude pass** reads the program against the same philosophy pages, which are cached, so the extra cost is small.
  - Anything found shows under "What to check", marked fix or check, and the program stays a DRAFT until a coach approves it.

## 6. Where the research and current settings disagree (my call, change it if you like)

- **Nordic volume for 16+:** cards build to 3 × 8–10; the philosophy says 2–3 × 4–6. **Kept the philosophy.** The higher dose is a pre-season option only if you approve it.
- **Spurt squat load:** one card cuts load 10–20%, development says keep the sets and hold the load. **Kept development.**
- **Drop jumps around the spurt:** **kept development** (none until after the spurt).
- **Growth rate checks:** the card allows 8–12-week rates as provisional; the code needs 12 weeks. **Kept 12 weeks** (item 26 above covers girls).
- **Female ACL warm-up age:** onboarding says 12–18; the card says all females from 12; general says no effect over 20. **Kept 12–18** in onboarding; programs for older women still get it as practice.
- **Tennis shoulder:** the tennis page flags an internal-rotation loss over 20°; the shoulder card flags a total-rotation loss of about 15°. **Not changed yet.** TSP has no shoulder test, so it doesn't affect reports.

## 7. Questions only you can answer

1. **Knee extension numbers.** The sample captures read about 17 kg peak (about 3 N/kg). Published strap tests are about 10–15 N/kg. Is the knee test set up with a lever or strap position that reads low? If so, benchmarks for it need TSP's own norms.
2. **Timing gates.** Dual-beam or single-beam? Single-beam needs a 6% real change at 10 m, not 3%.
3. **Extra side data.** Should the CRM record take-off leg, bowling arm (separate from throwing arm) and bowlers' front leg? The asymmetry rules for jumpers and bowlers need them.
4. **New tests.** Several cards point to tests TSP doesn't run: adductor squeeze, shoulder rotation, rotational med-ball throw and heel-raise endurance. They are useful for AFL, cricket and tennis. Add any?

## Pending approval (added by the research runs)

Each run adds a dated entry here with two parts: **Applied** (strong or moderate evidence, already in the philosophy on the branch) and **Waiting for your decision** (emerging, contested or practice-based items, not applied until you approve them).

_Nothing yet._
