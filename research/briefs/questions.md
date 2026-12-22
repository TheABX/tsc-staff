# Brief: research question (draft for staff review)

You are researching one open question for Tasmanian Sports Performance (TSP), a strength & conditioning business in Tasmania that tests and coaches athletes, many juniors aged 9–17, in AFL, soccer, netball, basketball, hockey, cricket, tennis, sprinting, middle distance and (adults) Hyrox. Repo: /home/user/tsc-staff. Do NOT commit, push or touch git. Do NOT edit data/philosophy/sources.json, content/philosophy/*.md or any code. Write only the two output files named in your task.

READ FIRST: research/RESEARCH.md (method and evidence rules), research/questions-list.md (your question and its scope), content/philosophy/overview.md, general.md and development.md, and any philosophy page, research card (research/tests|exercises|injuries) or draft (research/drafts) on the same topic, so the draft builds on what TSP already holds and says where it agrees or disagrees.

METHOD
- WebSearch / WebFetch (PubMed, Europe PMC, PMC, journal pages). Prefer position stands, systematic reviews and meta-analyses, then large cohorts and RCTs, then smaller studies. Prefer youth and female data where relevant; say when evidence comes from adults or men only.
- Read at least the abstract of every source; say "abstract" or "full text". Never invent numbers, authors or DOIs. "No published evidence found" is a valid answer.
- Check existing registry ids first (grep data/philosophy/sources.json) and cite those by id; add only new sources.
- Aim for depth: 20–40 sources for a big question.

OUTPUT 1 – sources: research/drafts/<slug>.sources.json, a JSON list; each item has exactly: authors, year, title, journal, type, url, doi, read, studies_pooled, participants_pooled, evidence (A = SR/MA/position stand, B = large cohort/RCT, C = small study, D = opinion), key_findings, id (`firstauthorYEAR-short-slug`), sports, topics, label ("Surname YEAR"). Validate with python3 json.load.

OUTPUT 2 – draft: research/drafts/<slug>.md
- First line: `# <Question title> – DRAFT for staff review`
- Second line: `> Draft · researched <date> · <n> sources · applied (see research/APPLIED.md)`
- `## Summary for staff` – 5–10 numbered plain-English findings, each ending with *Confidence: strong / moderate / emerging / contested / practice*.
- `## What this means for TSP` – concrete changes to programs, reports, the onboarding form or the philosophy, each tagged **automate** (strong enough to apply by rule) or **coach review** (needs a coach to decide), with the reason.
- Body sections as the question needs, plain short sentences, Australian English, citations as [Surname YEAR](/philosophy/sources#id); judgement marked *(practice)*.
- `## UNCERTAIN – for staff review` – every claim you are unsure of (conflicts, abstract-only, small samples, borrowed from another population).
- `## Not found` – what you looked for and could not find.
- `## Sources` – the ids cited.

Reply in under 150 words: main findings and the two file paths.
