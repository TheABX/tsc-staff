You are writing research cards for Tasmanian Sports Performance (TSP), a strength & conditioning business that tests and trains athletes (many juniors aged 9–17) in AFL, soccer, netball, basketball, hockey, cricket, tennis, sprinting and middle distance. Repo: /home/user/tsc-staff (Next.js staff site). Do NOT commit, push or touch git. Do NOT edit data/philosophy/sources.json directly (other agents work in parallel); write your new sources to your own incoming file (below).

READ FIRST:
- /home/user/tsc-staff/research/RESEARCH.md — the method, rules and the TEST CARD TEMPLATE. Follow it exactly (all section headings, the "Numbers for the report" json block, the Sources list).
- /home/user/tsc-staff/lib/sports.ts — TESTS (ids, equipment) and per-sport benchmarks (many are marked "Provisional"; say in Norms whether published data support or contradict TSP's provisional bands for that metric, quoting the band).
- /home/user/tsc-staff/CLAUDE.md — equipment notes: Fight Tech force plates; isometrics (IMTP, soleus, hamstring 90:90, knee ext.) on ONE inline pull load cell (one channel, pull only, no body weight in the reading; for IMTP TSP adds body mass so imtp_rel ×BW and imtp_net N/kg match force-plate norms); asymmetry = (L − R)/max × 100.
- Skim /home/user/tsc-staff/content/philosophy/general.md and development.md, and grep content/philosophy/*.md for your test names to see what the philosophy already says, so cards agree with it and link to it (links like /philosophy/general).
- data/philosophy/sources.json — existing source registry (336 entries). BEFORE adding a source, search it by DOI/title/author (e.g. `grep -i "doi-or-title" data/philosophy/sources.json`); if present, cite the existing id and do not re-add.

RESEARCH: Use WebSearch and WebFetch (PubMed, PMC full text, journal pages). Open each paper/abstract before citing — never cite from memory, never invent a DOI or number. Prioritise: reliability/smallest-worthwhile-change studies (ICC, CV, typical error, SWC, MDC), normative data by age/sex/sport/level (especially youth and Australian data), maturation effects, and what training improves the quality. Aim for roughly 6–12 well-chosen sources per card (reuse existing ids where relevant). Quality over quantity; if no norm exists for a group, say so.

CITATIONS in cards: `[Label](/philosophy/sources#id)`, same style as content/philosophy/sprinting.md. Mark coaching judgement *(practice)*. Plain Australian English, short sentences.

OUTPUT:
1. One card per test: /home/user/tsc-staff/research/tests/<test id>.md (test id exactly as in lib/sports.ts). Header line: `> Library: tests · id \`<id>\` · researched 2026-12-19 · <n> sources · applied (see research/APPLIED.md)`.
2. New sources (only ones not already in the registry) as a JSON array in /home/user/tsc-staff/research/_incoming/<YOUR-BATCH-NAME>.json, each object with exactly the fields in RESEARCH.md (authors, year, title, journal, type, url, doi, read, studies_pooled, participants_pooled, evidence, key_findings, id, sports, topics, label). ids: lowercase `surname<year>-short-topic`, unique. Validate the file with `python3 -c "import json;json.load(open('<file>'))"`.
3. Your final reply: list the cards written, the new source ids, any existing ids reused, and the 3–5 most important findings for TSP (especially where TSP's provisional benchmarks look wrong, and the "real change" threshold per main metric). Keep it under 400 words.

YOUR BATCH:
