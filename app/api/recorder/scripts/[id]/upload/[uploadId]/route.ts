import { NextResponse } from "next/server";
import { getRecording, receivedParts } from "@/lib/recordings";
import { recorderAuthError } from "@/lib/recorderAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET → { parts, received: [n, …] } so the app can resend only what's missing after a dropped connection.
export async function GET(req: Request, { params }: { params: { id: string; uploadId: string } }) {
  const no = recorderAuthError(req); if (no) return no;
  const rec = await getRecording(params.id);
  if (!rec || rec.upload_id !== params.uploadId) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const got = await receivedParts(rec, params.uploadId);
  return NextResponse.json({ parts: rec.upload_parts, received: got.map((p) => p.n) });
}
