import { NextResponse } from "next/server";
import { getRecording, kickRecordingWorker, receivedParts, setRecording } from "@/lib/recordings";
import { recorderAuthError } from "@/lib/recorderAuth";

export const runtime = "nodejs";

// POST { duration?: seconds } → checks every piece arrived, then the server joins them, transcribes the video and places
// the overlays in the background. Poll GET /api/recorder/scripts/<id> until status is "ready" (or "error").
export async function POST(req: Request, { params }: { params: { id: string; uploadId: string } }) {
  const no = recorderAuthError(req); if (no) return no;
  const rec = await getRecording(params.id);
  if (!rec || rec.upload_id !== params.uploadId || rec.status !== "uploading") return NextResponse.json({ error: "No upload in progress with that id." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  const got = await receivedParts(rec, params.uploadId);
  const have = new Set(got.map((p) => p.n));
  const missing = Array.from({ length: rec.upload_parts ?? 0 }, (_, n) => n).filter((n) => !have.has(n));
  if (missing.length) return NextResponse.json({ error: "Some pieces are missing.", missing }, { status: 409 });
  const total = got.reduce((s, p) => s + p.size, 0);
  if (total !== Number(rec.video_size)) return NextResponse.json({ error: `The pieces add up to ${total} bytes, not ${rec.video_size}.` }, { status: 409 });
  const duration = Number(b.duration);
  await setRecording(rec.id, { status: "uploaded", uploaded_at: new Date().toISOString(), ...(duration > 0 ? { video_duration: duration } : {}) });
  try { await kickRecordingWorker(new URL(req.url).origin, rec.id); }
  catch (e: any) { await setRecording(rec.id, { status: "error", error: e.message }); return NextResponse.json({ error: e.message }, { status: 502 }); }
  return NextResponse.json({ ok: true, status: "uploaded" });
}
