You are writing research cards for Tasmanian Sports Performance (TSP), a strength & conditioning business that tests and trains athletes (many juniors aged 9–17) in AFL, soccer, netball, basketball, hockey, cricket, tennis, sprinting and middle distance. Repo: /home/user/tsc-staff (Next.js staff site). Do NOT commit, push or touch git. Do NOT edit data/philosophy/sources.json directly (other agents work in parallel); write your new sources to your own incoming file (below).

READ FIRST:
- /home/user/tsc-staff/research/RESEARCH.md — the method, rules and the EXERCISE and INJURY CARD TEMPLATES. Use "## " headings for every template section in the order given (start with "## Summary", end with "## Sources" listing the ids cited).
- /home/user/tsc-staff/lib/sports.ts — TSP's tests (ids, equipment), so cards can say which test result points to an exercise or shows an injury risk; link to test cards as /philosophy/library/tests/<test id>, exercise cards as /philosophy/library/exercises/<slug>, injury cards as /philosophy/library/injuries/<slug> (other agents are writing those in parallel).
- /home/user/tsc-staff/CLAUDE.md — equipment notes: Fight Tech force plates; isometrics (IMTP, soleus, hamstring 90:90, knee ext.) on ONE inline pull load cell (one channel, pull only, no body weight in the reading; for IMTP TSP adds body mass so imtp_rel ×BW and imtp_net N/kg match force-plate norms); asymmetry = (L − R)/max × 100.
- Skim /home/user/tsc-staff/content/philosophy/general.md and development.md, and grep content/philosophy/*.md for your test names to see what the philosophy already says, so cards agree with it and link to it (links like /philosophy/general).
- data/philosophy/sources.json — existing source registry (336 entries). BEFORE adding a source, search it by DOI/title/author (e.g. `grep -i "doi-or-title" data/philosophy/sources.json`); if present, cite the existing id and do not re-add.

RESEARCH: Use WebSearch and WebFetch (PubMed, PMC full text, journal pages). Open each paper/abstract before citing — never cite from memory, never invent a DOI or number. Prioritise: meta-analyses and systematic reviews, consensus statements (e.g. IOC, BJSM, Aspetar, AFL, Netball Australia, FIFA 11+), large cohorts, and youth-specific evidence. Aim for 6–12 sources per card. If evidence is thin say so.

CITATIONS in cards: `[Label](/philosophy/sources#id)`, same style as content/philosophy/sprinting.md. Mark coaching judgement *(practice)*. Plain Australian English, short sentences.

OUTPUT:
1. One card per item: /home/user/tsc-staff/research/<exercises|injuries>/<slug>.md (slug exactly as in the checklist). Header line under the "# Title": `> Library: <exercises|injuries> · id \`<slug>\` · researched 2026-12-19 · <n> sources · applied (see research/APPLIED.md)`.
2. New sources (only ones not already in the registry) as a JSON array in /home/user/tsc-staff/research/_incoming/<YOUR-BATCH-NAME>.json, each object with exactly the fields in RESEARCH.md (authors, year, title, journal, type, url, doi, read, studies_pooled, participants_pooled, evidence, key_findings, id, sports, topics, label). ids: lowercase `surname<year>-short-topic`, unique. Validate the file with `python3 -c "import json;json.load(open('<file>'))"`.
3. Your final reply: list the cards written, the new source ids, any existing ids reused, and the 3–5 most important findings for TSP (doses, criteria and cautions that should change TSP programs). Keep it under 400 words.

YOUR BATCH:
