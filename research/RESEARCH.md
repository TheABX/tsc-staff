# TSP research libraries – method

The philosophy pages (`content/philosophy/*.md`) say **why and how TSP trains**. These libraries hold the
**detail behind them**, one card per item, all built the same way so they can be compared and later read by code:

| Library | Folder | Checklist | One card per |
|---|---|---|---|
| Tests | `research/tests/<test id>.md` | `tests-list.md` | test in `lib/sports.ts` (same id) |
| Exercises | `research/exercises/<slug>.md` | `exercises-list.md` | exercise used in TSP programs |
| Injuries & return to play | `research/injuries/<slug>.md` | `injuries-list.md` | injury that matters in TSP's sports |

Sources go in the **same registry as the philosophy**: `data/philosophy/sources.json`. Cite them in cards exactly
like the philosophy pages do: `[Label](/philosophy/sources#id)`. Each card is therefore checked against the same
source list, and the source page shows every source in one place.

## Rules (the same as the philosophy)

1. **Every number has a source id next to it.** Norms, reliability figures, cut-offs, doses, timelines.
2. **No invented numbers.** If no source gave a norm for a group, the card says *"No published norm found for …"*.
   A gap is useful information; a made-up cut-off is dangerous (these cards drive juniors' programs).
3. **Coaching judgement is marked *(practice)*.** Allowed, and often needed, but never dressed up as evidence.
4. **Read before citing.** Open the paper or at least its abstract (PubMed, the journal, PMC full text). Record
   what was read in the source's `read` field (`abstract`, `full text`, `figure/table`). Do not cite from memory.
5. **Prefer** meta-analyses, systematic reviews, consensus/position statements, then large cohorts and
   reliability studies in a similar population. Say when a figure comes from adults, elite athletes, another sport
   or a different device than TSP uses.
6. **TSP's own equipment matters.** Force plates (Fight Tech app), one inline load cell (pull only, one channel, no
   body weight in the reading), timing gates, grip dynamometer, VBT device. Flag when a published protocol or norm
   used different equipment, and whether the numbers transfer.
7. **Juniors 9–17 come first.** Every card has a junior and growth section, even if it only says the evidence is thin.
8. **Confidence** on each key statement: strong / moderate / emerging / contested / practice, as on the philosophy pages.
9. **Plain Australian English**, short sentences, units in SI (N, N/kg, cm, s, m/s, ms).

## Source record (append to `data/philosophy/sources.json`)

```json
{
  "authors": "Surname AB, Surname CD, et al.",
  "year": 2021,
  "title": "Full title",
  "journal": "Journal 12(3):45-67",
  "type": "meta-analysis | systematic review | RCT | cohort | cross-sectional | reliability study | narrative review | consensus statement | position stand | guideline | other",
  "url": "https://pubmed.ncbi.nlm.nih.gov/.../",
  "doi": "10.xxxx/xxxx",
  "read": "abstract | full text | figure/table",
  "studies_pooled": null,
  "participants_pooled": null,
  "evidence": "A | B | C",
  "key_findings": "The numbers this card uses, with population and device.",
  "id": "surname2021-short-topic",
  "sports": ["general"],
  "topics": ["testing", "CMJ", "reliability"],
  "label": "Surname 2021"
}
```

Evidence grade: **A** = meta-analysis, systematic review, consensus/position stand, large RCT; **B** = RCT, cohort,
reliability/validity study, large normative data set; **C** = small cross-sectional, narrative review, practitioner
source. Reuse an existing id when the source is already in the registry (search by DOI and title first).
Sports tags use the registry's existing values: general, youth, soccer, basketball, netball, aussie-rules,
middle-distance, sprinting, cricket, tennis, hockey.

---

## Template – test card (`research/tests/<id>.md`)

```markdown
# <Test name> (<CODE>)

> Library: tests · id `<id>` · researched <YYYY-MM-DD> · <n> sources · staff review: pending

## Summary
Three to five lines: what it tells us, how noisy it is, what change is real, what to do with a low score.

## 1. What it measures and why TSP uses it
## 2. TSP protocol
Equipment, set-up, warm-up, familiarisation, trials, rest, valid-trial rules, what to record, what the Fight Tech /
load-cell screen shows. Note differences from published protocols.
## 3. Keeping it the same every time
What moves the result besides real change (time of day, footwear, arm swing, depth, instructions, warm-up, fatigue,
gate height, surface, wind, body-mass changes), and the rule TSP uses for each.
## 4. Reliability and smallest real change
| Metric | Population | ICC | CV % | Typical error | Smallest worthwhile change | Source |
Then the TSP rule: "a change bigger than X counts as real for this metric".
## 5. Norms
Tables by sex, age, sport and level, each row with its source. Say plainly where none were found.
## 6. Juniors and growth
Maturity effects, PHV, reliability in kids, what to adjust.
## 7. Interpreting the result
What high / low / left–right difference means; which other TSP test to pair it with.
## 8. What to train when it is low
Link to philosophy pages and to `research/exercises/` cards when they exist.
## 9. Gaps and open questions
## Numbers for the report
A fenced `json` block, keys = metric keys in lib/sports.ts benchmarks where they exist, e.g.
`{"cmj_jh": {"cv_pct": 4.0, "swc_pct": 2.0, "real_change_pct": 5.6, "source": "id"}}`.
"real_change_pct" = the change TSP treats as real (normally ≈ 2 × typical error or the published MDC).
Use null where no source gave a value.
## Sources
Bullet list of the ids cited.
```

## Template – exercise card (`research/exercises/<slug>.md`)

Summary · What it develops (quality, sport transfer, evidence) · Set-up and cues · Common faults ·
Progressions and regressions (ladder) · Dosing by aim and age (with sources) · Juniors and growth (cautions in a spurt)
· Injury notes (who should avoid or modify) · Which TSP test result points to it · Gaps · Sources.

## Template – injury card (`research/injuries/<slug>.md`)

Summary · Which TSP sports, how common (incidence/prevalence with sources) · Mechanism · Risk factors (modifiable /
not) · Screening and what TSP tests show it · Prevention (programs with effect sizes) · Return to play: phases with
**criteria**, not just time (strength %, hop LSI, running milestones), with sources · Juniors (apophysitis, growth
plates, PHV) · When to refer to a physio or doctor (red flags) · Gaps · Sources.

TSP is not a medical service: injury cards say **when to refer**, and RTP criteria are what TSP checks with its own
tests alongside the treating clinician, not a replacement for one.

---

## Workflow

1. Pick the next unchecked items from the checklist (a batch is 3–6 cards).
2. Search (PubMed, PMC, journal sites, Google Scholar via web search). Open each source before citing it.
3. Write the card from the template. Add new sources to `data/philosophy/sources.json` (no duplicates; valid JSON).
4. Tick the item in the checklist with the date and source count.
5. Run `npm run research:check` (checks every cited id exists and every card has all sections).
6. Commit on a `claude/…` branch and push. **Staff approve each batch before it goes to `main`.**
   Nothing in these cards changes reports or programs until it is merged and wired in.

## Second pass (after every checklist item has a card)
Besides the "Next round" items, each run may take 2–3 existing cards and:
re-open sources read only as abstracts where the card's numbers depend on them, resolve anything flagged "confirm"
or "check", and update FINDINGS.md. Note the second pass in the card's header line (`second pass <date>`).

## Scheduled research (briefs and queue)
- A scheduled job runs daily on the working branch. Each run: the next unticked question in `research/questions-list.md` (brief `research/briefs/questions.md`, output to `research/drafts/`, sources NOT merged into the registry), plus the next 2–4 unticked "Next round" items from the card checklists (briefs `research/briefs/cards-tests.md` and `cards-exercises-injuries.md`, sources merged as usual).
- **Approval is by summary, not card by card (owner's decision, Dec 2026).** Research is applied on the working branch, and every run adds a plain-English entry to `research/APPLIED.md` under "Pending approval": what changes in programs and in reading test results, with weak, practice-based or contested items flagged for the owner. Nothing reaches the live site until the owner approves that summary and the branch is merged to main. The per-card "staff review" line is no longer used.

### Priority order (owner's decision, Dec 2026)
Research what matters to the athletes TSP actually tests first.
1. At the start of every run: `npm run research:priority`. It ranks every unticked item in the four lists (questions, tests, exercises, injuries) by the share of tested athletes it applies to (sport, junior/adult, sex), using the CRM (athletes, reports and bookings from the last 12 months) when SUPABASE_URL / SUPABASE_API_KEY are set, else the default mix written in `scripts/research-priority.ts`. It writes `research/PRIORITY.md`.
2. Take the next items from the top of "Next up" in `research/PRIORITY.md`, not from the top of each list. Commit the refreshed PRIORITY.md with the run.
3. New items go into the lists as usual (unticked); the script places them. To push something up by hand, change the DEFAULT mix or the tags in the script, or note it in the item's text (e.g. "AFL juniors").

### Applying findings (owner's decision, Dec 2026)
What a run may change by itself, and what waits for the owner. Use each finding's evidence label (strong / moderate / emerging / contested / practice).
- **Strong or moderate:** apply it. Add or change the philosophy point (with its Sources and "Confidence:" line), merge its sources, and make small matching code changes (a threshold, a flag, a rule-fallback line) where the finding is clear. List it under "Applied" in the run's APPLIED.md entry, in plain English: what changes in programs and in reading results.
- **Emerging, contested or practice:** do NOT write it into the philosophy or the code as a rule. List it in the run's APPLIED.md entry under "Waiting for your decision", one line each: what it would change and why the evidence is weak. Apply it only after the owner approves that line. (Cards still carry these items with their labels; when a program leans on one, Claude lists it under "What to check" and the program stays a DRAFT until a coach approves it.)
- **Disagreements:** where a finding contradicts a philosophy point, strong/moderate evidence changes the point and the entry says what changed and why; weaker evidence leaves the point alone and goes under "Waiting for your decision".
- **Never** delete a philosophy point silently, weaken a safety rule (screening flags, growth-spurt limits, referral rules) without approval, or merge to main.

### Program check
Every new program is checked against the philosophy for the athlete's sport and age before its PDF is made (`lib/programCheck.ts`): fixed rules taken from the philosophy, then a Claude pass over the same cached philosophy and research. Anything found appears under "What to check" on the athlete page and keeps the program a DRAFT until a coach approves it. When a finding is applied that changes a hard rule (an age limit, a dose ceiling, a growth-spurt rule), update the matching rule in `ruleCheck()` and `scripts/test-program-check.ts`.
