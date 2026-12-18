# TSP Recorder (iPhone app): brief for connecting to the TSP staff site

Paste this whole document into the chat where the recording app is being built.

## What the app does

1. Shows the **approved scripts** waiting to be recorded (from the TSP staff site).
2. The founder picks one, reads it from a **teleprompter** (the script scrolls over the camera view) and records a **portrait 9:16** video with the **front or back camera**.
3. They can review a take, re-record, and when happy tap **Approve**.
4. Approve **uploads the video** to the staff site in 4 MB pieces and tells the site it's done. The site then transcribes the video and places the overlays automatically. The app just shows the status until it reads "ready".

## Connection

- **Base URL:** `https://tsc-staff.vercel.app`
- **Auth:** every request sends the header `Authorization: Bearer <RECORDER_API_KEY>`.
  - The key is a long random secret that also lives in Vercel as `RECORDER_API_KEY`.
  - Store it in the **iOS Keychain**, entered once on a settings screen. Never hard-code it in the source, and never log it.
- All responses are JSON. Errors look like `{ "error": "message" }`, with an HTTP status of 400, 401, 404, 409, 413, 500 or 503. Show the message to the user.

## The script object

```json
{
  "id": "6f1c…-uuid",
  "title": "Why your 10 m split matters more than your 40",
  "script": "Full script as one paragraph…",
  "beats": ["First line to say.", "Second line…", "…"],
  "status": "approved",
  "error": null,
  "approved_at": "2026-12-18T03:12:00Z",
  "uploaded_at": null,
  "ready_at": null,
  "upload_id": null,
  "upload_parts": null
}
```

- `beats` are the script's lines in order. Use them for the teleprompter, one paragraph per beat.
- `status` is one of:
  - `approved`: waiting to be recorded.
  - `uploading`: an upload is under way.
  - `uploaded`: all pieces are in, and processing is about to start.
  - `processing`: the site is transcribing the video and placing overlays.
  - `ready`: done; the founder finishes editing on the website.
  - `error`: something failed. Show `error`; the founder can record and upload again.

## Endpoints

### 1. List scripts

`GET /api/recorder/scripts` → `{ "scripts": [ <script>, … ] }`, newest first.

Show `approved` (and `error`) ones as "to record". Show the others with their status.

### 2. One script (also used to poll status)

`GET /api/recorder/scripts/{id}` → `<script>`

### 3. Start an upload (on Approve)

`POST /api/recorder/scripts/{id}/upload`

Body:

```json
{ "content_type": "video/quicktime", "size": 123456789 }
```

- `content_type` is `video/quicktime` (.mov), `video/mp4` or `video/x-m4v`.
- `size` is the file size in bytes.
- The limit is **450 MB**, so record at **1080p** (about 60–130 MB a minute). 4K is too big.

Response:

```json
{ "upload_id": "lx9k2a8f3qz", "chunk_size": 4194304, "parts": 30 }
```

A new upload replaces any earlier one for that script.

### 4. Send each piece

`PUT /api/recorder/scripts/{id}/upload/{upload_id}/{n}`

- Send header `Content-Type: application/octet-stream`. The body is raw bytes.
- `n` runs from 0 to `parts − 1`. Piece `n` is bytes `n × chunk_size` up to `(n + 1) × chunk_size` of the file.
- Every piece is exactly `chunk_size` bytes except the last.
- Response: `{ "ok": true, "part": n }`.
- Sending a piece again just replaces it, so retry freely: 3–5 tries with backoff.
- Send 2–3 pieces at a time for speed.

### 5. Find missing pieces (after a dropped connection or an app restart)

`GET /api/recorder/scripts/{id}/upload/{upload_id}` → `{ "parts": 30, "received": [0, 1, 2, 5] }`

Resend the ones not listed.

### 6. Finish

`POST /api/recorder/scripts/{id}/upload/{upload_id}/complete`

Body (optional): `{ "duration": 62.4 }`, the video length in seconds.

- `200 { "ok": true, "status": "uploaded" }`: the site starts processing.
- `409 { "error": "Some pieces are missing.", "missing": [7, 12] }`: resend those pieces, then call complete again.

After that, poll **endpoint 2** every 10 seconds until `status` is `ready` or `error`. That usually takes 1–3 minutes. The app doesn't have to stay open for this: the site processes on its own.

## Upload tips for iOS

- Read the file in pieces with `FileHandle` (`seek` + `read(upToCount:)`). Don't load the whole video into memory.
- Use a `URLSession` with a background configuration, so an upload keeps going if the founder leaves the app.
  - Background sessions need file-based uploads: write each piece to a temporary file and use `uploadTask(with:fromFile:)`.
- Keep `upload_id` and the list of finished pieces on disk, so an interrupted upload resumes. Check endpoint 5 when the app opens.
- Show a progress bar (pieces done ÷ parts).
- Keep the recorded file until status is `ready`, then let the user delete it.

## Recording tips

- Portrait 9:16, 1080p, 30 fps, H.264 or HEVC. Audio from the iPhone mic, or an external mic if connected.
- Teleprompter: large white text on a dark band near the lens, adjustable scroll speed and text size, start/pause by tap.
- A 3-second countdown before recording starts.

## Quick test with curl

```bash
curl -H "Authorization: Bearer $KEY" https://tsc-staff.vercel.app/api/recorder/scripts
```
