# Tasmanian Sports Performance · Staff site

Password-protected staff website for athlete testing.

- **Sports testing** menu: Sprinting, Middle Distance Running and AFL, each with its test battery grouped into the three layers (movement → strength & power → sport skill & speed) and the benchmarks used in reports.
- **Upload results**: drop in a session folder (Fight Tech backup + screenshots + optional manual sheet). The site reads it, writes the interpretation with Claude, and makes one PDF per athlete.
- **Athletes**: every athlete with their latest and earlier PDFs.

Login: set `STAFF_USERNAME` and `STAFF_PASSWORD` in Vercel (step 4). The site stays locked until both are set. Never put the password in this repository: it is public.

## Deploy to Vercel (about 10 minutes)

1. **Put the code on GitHub.** Create a new empty repository on github.com, then from this folder:
   ```
   git remote add origin https://github.com/TheABX/tsc-staff.git
   git push -u origin main
   ```
2. **Import it in Vercel.** vercel.com → Add New → Project → pick the repository → Deploy. Defaults are fine.
3. **Add storage.** In the project: Storage → Create → **Blob** → choose **Private** access → connect it to the project. This adds `BLOB_READ_WRITE_TOKEN` automatically.
4. **Add settings.** Settings → Environment Variables:
   - `STAFF_USERNAME` = your username
   - `STAFF_PASSWORD` = your password
   - `ANTHROPIC_API_KEY` = your key from console.anthropic.com (reads screenshots and writes the interpretation; without it reports still work with rule-based wording)
   - `ANTHROPIC_MODEL` = `claude-sonnet-5-5` (optional)
5. **Redeploy** (Deployments → ⋯ → Redeploy) so the settings take effect.

## Running a session

1. In the Fight Tech app, select the right athlete profile before each person tests. Name isometric exercises in the app so they can be matched: `IMTP`, `Soleus`, `Hamstring`, `Grip` (single-leg ones use the app's L/R setting).
2. Screenshot each result and name it `First-Last_CODE_number.png`, adding `-L` / `-R` for one side, e.g. `Sam-Carter_CMJ_1.png`, `Sam-Carter_SOL-L_1.png`. Codes are on each sport page.
3. Export the Fight Tech backup (`.fighttech`) into the same folder.
4. Timing gates, grip and movement scores go in a CSV with columns `athlete,metric,value` (template on the upload page). Metrics: `sprint_10`, `sprint_20`, `sprint_30`, `fly_20`, `grip_L`, `grip_R`, `body_mass`, `movement_score`.
5. Upload results → pick the sport → drop the folder → Make reports.

Re-uploading the same athlete, sport and date replaces that report.

## Editing content

Everything about sports, tests and benchmarks is in `lib/sports.ts`: add a sport by adding an entry to `SPORTS`, change a benchmark by editing its numbers. The PDF layout is `lib/pdf.tsx`; the Claude prompt and the rule-based fallback are in `lib/report.ts`.

## Local development

```
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
npm run test:pipeline -- <folder> afl   # make PDFs from a local folder into test-output/
```

## How it works

```
browser ──upload files──▶ Vercel Blob (private)  uploads/<session>/
   │
   ├─▶ /api/session   reads backup + CSV + screenshot names → athletes   sessions/<session>.json
   └─▶ /api/process   per athlete: score vs benchmarks → Claude (screenshots + numbers)
                      → PDF                                               reports/<First-Last>/<date>_<sport>.pdf
/athletes lists reports/ · /api/file streams a private PDF to the logged-in user
```

Privacy: the whole site, including the API, sits behind the staff login, and files are stored as private blobs. Reports include juniors' data, so keep the password private and change it when staff change.
