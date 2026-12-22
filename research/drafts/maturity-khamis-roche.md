# Maturity estimation: notes on what is uncertain

## Khamis-Roche coefficients (usable; see maturity.json)
- I could not read the primary article or the 1995 erratum. Both are paywalled and the publisher returned 403. I did not use a Wayback copy.
- Four transcriptions were compared value by value with a script:
  - GitHub `tadjim339-links/height-prediction-formulas`
  - calcvita.com
  - vypocitat.sk
  - matuR (CRAN)
- Three of them agree on all 224 numbers. The one difference is girls 5.0 b0: -5.13582 vs -5.13583, which is negligible; -5.13582 is used.
- matuR agrees on b0, stature and midparent, but every weight value is 10x smaller. That matches the documented 1994 misprint ("out by a decimal place"), which the erratum corrected.
- Plausibility test: CDC-median children with an average mid-parent height are predicted at 175-178 cm (boys) and 164-166 cm (girls) at all 56 ages. With the matuR weights, a median 12-year-old girl comes out at 176 cm. So the table in maturity.json uses the corrected weights.
- Add the same test to the code's unit tests, so that a copy error (e.g. -0.09776 vs -0.009776, as printed in PMC4456039) can't slip in.
- Age handling differs between sources: matuR rounds to the nearest 0.5 y, Sportsmith says round down, and the GitHub version interpolates. Recommend linear interpolation (or round down). Never round up.
- Girls' error bounds (1.7 cm at 50%, 4.3 cm at 90%) come from secondary sources only. Boys' 2.2 cm / 5.3 cm is confirmed in several papers.

## Parent self-report correction (NOT verified, left as null)
- The candidates are fathers 2.316 + 0.955x and mothers 2.803 + 0.953x.
- I read the fathers' equation only in Salter 2022, which says x is in cm. The mothers' equation I saw only in a search snippet.
- The units matter a lot. In cm the correction is about -5 to -6 cm, which is implausible. In inches it is about -2 cm for fathers and -0.6 cm for mothers, which is plausible. Adjusted means published by Ruf 2021 and Sweeney 2023 fit the inch version.
- Until someone reads Epstein 1995 (Obes Res 3:411), either use measured parent heights, or use self-reports uncorrected and flag them.

## %PAH to z-score (no reference table, left as null)
- The Berkeley (Bayer & Bayley 1959) mean/SD table used by Ruf and Malina is only in the book, and I could not verify it.
- The UK1990-based references (Gillison 2017, Sweeney 2025) are not published as a table.
- So early/on-time/late by z-score can't be implemented exactly yet.
- Cut-offs used in the literature: z ±0.5 and ±0.75 (Ruf tested both), and ±1.0 (Gillison; Ruf).

## What can be implemented now
- Predicted adult height (PAH) and %PAH from the table.
- %PAH stage bands:
  - <85 pre-spurt
  - 85-<90 early spurt
  - 90-<95 around peak (circa-PHV is usually 88-96)
  - >=95/96 post
- Physiological basis: Sanders 2017, where 85% is take-off, 90% is the peak and 96% is slowing. Parr 2020 found an 85-96% window caught PHV in 22 of 23 boys.
- Show the ±5 cm (90%) range next to PAH.
- For girls over about 14, %PAH is above 97% and says little about timing.
- The method is limited to healthy white US children (Fels). Agreement with skeletal age is only fair to moderate (kappa 0.31-0.46, boys). I found no girls-only validation.

## Housekeeping
- During downloads I accidentally saved 5 PDF/txt files into the repo root.
- I moved them out straight away (untracked files I had just created; no repo files were touched). `git status` showed only pre-existing changes afterwards.
