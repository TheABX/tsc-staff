import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { dbConfigured } from "@/lib/bk/db";

/** The recording app sends `Authorization: Bearer <RECORDER_API_KEY>`. /api/recorder is outside the site's basic auth. */
export function recorderAuthError(req: Request): NextResponse | null {
  const key = process.env.RECORDER_API_KEY;
  if (!key || key.length < 24) return NextResponse.json({ error: "Recorder access isn't set up: add RECORDER_API_KEY in Vercel." }, { status: 503 });
  const got = Buffer.from((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, ""));
  const want = Buffer.from(key);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return NextResponse.json({ error: "Wrong or missing API key." }, { status: 401 });
  if (!dbConfigured) return NextResponse.json({ error: "The database isn't connected: add SUPABASE_API_KEY in Vercel." }, { status: 503 });
  return null;
}

/** What the app sees for one script. */
export const forApp = (r: { id: string; reel_id: string; title: string; script: string; beats: string[]; status: string; error: string | null; approved_at: string; uploaded_at: string | null; ready_at: string | null; upload_id: string | null; upload_parts: number | null }) => ({
  id: r.id, title: r.title, script: r.script, beats: r.beats, status: r.status, error: r.error,
  approved_at: r.approved_at, uploaded_at: r.uploaded_at, ready_at: r.ready_at, upload_id: r.upload_id, upload_parts: r.upload_parts,
});
