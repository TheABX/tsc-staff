# TSP staff site – notes for Claude Code

Next.js 14 (App Router) app deployed on Vercel. Whole site behind HTTP basic auth (`middleware.ts`, env STAFF_USERNAME / STAFF_PASSWORD).

- Content (sports, tests, benchmarks, brand): `lib/sports.ts` – single source of truth for pages, upload hints and reports.
- Parsing: `lib/parse.ts` (Fight Tech `.fighttech` backup JSON: `data.FPjumpData` / `data.FPbasicData` are JSON strings; forces are kg-force, ×9.81 for N), manual CSV `athlete,metric,value`, screenshot names `First-Last_CODE[-L|-R]_n.png` (optional).
- Screenshot matching (`lib/pipeline.ts` buildSession): review-screen fix > file name > screen read (`lib/readShot.ts`, Claude vision via `/api/read-shot`, cached at `uploads/reads/<sha>.json`; profile, exercise, status-bar clock, blank screens skipped) > capture time. Real iPhone screenshots carry NO date in the PNG, so capture time is only a fallback. Capture time is read in the browser from EXIF/XMP (`lib/photoTime.ts`) and matched to the last trial saved before it (trial `file_name` = save time in ms; 5 s slack, 10 min max gap).
- Uploads are content-addressed (`uploads/files/<sha256>.<ext>`): a retry skips stored files; `/api/check` confirms full size. Originals are never deleted; `/athletes/originals` shows them per report.
- Scoring + interpretation: `lib/report.ts` (Claude tool call `write_report`, rule-based fallback when no ANTHROPIC_API_KEY or on error).
- PDF: `lib/pdf.tsx` (@react-pdf/renderer, server only; listed in serverComponentsExternalPackages).
- Storage: Vercel Blob, private access only (`lib/blob.ts`). Never make blobs public: reports hold juniors' data.
- Test locally without Vercel: `npm run test:pipeline -- <folder> <sport-slug>`.
- Asymmetry convention: (L − R) / max × 100, positive = left higher.
