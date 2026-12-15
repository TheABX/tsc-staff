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
- Philosophy diagrams: a Markdown line `[[figure:<name>]]` inserts trusted HTML from `lib/figures.ts` (styles in globals.css `.fig`).
- Philosophy feedback chat: /philosophy/chat → `/api/philosophy-chat` (NDJSON stream; every philosophy page + compact source index as a cached system prompt; model ANTHROPIC_CHAT_MODEL, default claude-opus-5-5). Claude researches questions the philosophy doesn't cover (web search/fetch) and calls `propose_update` (`lib/philosophyChat.ts`: find/replace edits on content/philosophy/*.md + new sources). Chats and proposals are saved in Blob (`philosophy/chats/`, `philosophy/proposals/`, `lib/philosophyStore.ts`). /philosophy/updates lists proposals; approving commits the change to GitHub (`lib/github.ts`, env GITHUB_TOKEN, GITHUB_REPO, GITHUB_BRANCH) so Vercel redeploys; locally without a token it writes the files.
- Training programs: "Reports & programs" panel on /crm/athletes/[id] → `/api/programs` (POST writes, DELETE removes). `lib/program.ts` sends Claude the overview, general, development and load pages plus the athlete's sport page (`sportPage()` maps free-text sport), the chosen test report JSON, age, club, phase, sessions/week, equipment and staff notes, and gets JSON back via structured outputs (model ANTHROPIC_PROGRAM_MODEL, else ANTHROPIC_CHAT_MODEL, default claude-opus-5-5; rule-based template fallback). PDF: `lib/programPdf.tsx`; fixed "why we train this way" text in `lib/programModel.ts` (keep in step with overview.md). Stored privately in Blob as `programs/<athleteId>/<date>_<id>.pdf|.json` (`lib/programStore.ts`), no DB table.
- Creative Studio: /studio → Instagram → Stills (/studio/instagram/stills, `components/StillsStudio.tsx`); Reels is a placeholder. A carousel = hook slide over an AI photo + white-on-black text slides. `lib/studio.ts`: Claude writes the JSON from `context()` in lib/program.ts (model ANTHROPIC_STUDIO_MODEL, else ANTHROPIC_CHAT_MODEL); topics are the principle statements parsed from the philosophy pages (`topicsFor`); hook photo from Vercel AI Gateway images (`STUDIO_IMAGE_MODEL`, default openai/gpt-image-2; auth AI_GATEWAY_API_KEY or the deployment's OIDC token). Slides render as 1080×1350 PNGs at `/api/studio/slide?id&n` (`lib/studioSlide.tsx`, next/og, Inter fonts in assets/fonts traced via next.config outputFileTracingIncludes; put a white logo at assets/brand/logo.png to replace the text wordmark). Stored privately in Blob: `studio/carousels/<id>.json`, `studio/images/`.
- Asymmetry convention: (L − R) / max × 100, positive = left higher.

## Bookings, schedule & CRM (shared database)
- This is the primary staff site. The public TSP site (repo TheABX/TSP) handles customer booking, payment, manage links,
  club sign-up pages, the Stripe webhook, reminder cron, unsubscribe and the calendar feed.
- Both talk to the Supabase project "TSP" (`bwmnzuzskiofuoqaeenm`). Env: SUPABASE_URL + SUPABASE_API_KEY (secret key, server only).
  Links to public pages use PUBLIC_SITE_URL. Booking rules are enforced in the database (`tsp_check_slot` etc.).
- `lib/bk/` is shared logic copied from TSP (`engine.ts` = src/domain/booking-engine.ts, `booking.ts`, `crm.ts`, `db.ts`,
  `email.ts`, `stripe.ts`). Keep them in step with TSP when changing booking rules. `lib/bk/actions.ts` = all staff actions.
- Pages: /schedule, /bookings, /club-sessions (+ invoice), /crm, /crm/clubs[/id], /crm/athletes[/id]. Styles in globals.css.
- Every report made by /api/process is recorded in `reports` against the shared athlete (`lib/bk/reports.ts`), so it shows in the CRM.
- Refunds (Stripe) and emails (Resend) from this site need STRIPE_SECRET_KEY and RESEND_API_KEY / EMAIL_FROM here too.
