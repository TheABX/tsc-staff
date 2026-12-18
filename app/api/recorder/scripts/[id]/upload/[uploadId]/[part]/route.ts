import { NextResponse } from "next/server";
import { CHUNK_BYTES, getRecording, savePart } from "@/lib/recordings";
import { recorderAuthError } from "@/lib/recorderAuth";

export const runtime = "nodejs";

// PUT raw bytes (Content-Type: application/octet-stream) → stores piece <part> (0-based). Every piece is exactly
// chunk_size bytes except the last. Sending a piece again replaces it.
export async function PUT(req: Request, { params }: { params: { id: string; uploadId: string; part: string } }) {
  const no = recorderAuthError(req); if (no) return no;
  const rec = await getRecording(params.id);
  if (!rec || rec.upload_id !== params.uploadId || rec.status !== "uploading") return NextResponse.json({ error: "No upload in progress with that id. Start a new one." }, { status: 404 });
  const n = Number(params.part);
  const parts = rec.upload_parts ?? 0;
  if (!Number.isInteger(n) || n < 0 || n >= parts) return NextResponse.json({ error: `part must be 0–${parts - 1}.` }, { status: 400 });
  const body = Buffer.from(await req.arrayBuffer());
  const expect = n < parts - 1 ? CHUNK_BYTES : Number(rec.video_size) - CHUNK_BYTES * (parts - 1);
  if (body.length !== expect) return NextResponse.json({ error: `Piece ${n} should be ${expect} bytes, got ${body.length}.` }, { status: 400 });
  await savePart(rec, params.uploadId, n, body);
  return NextResponse.json({ ok: true, part: n });
}
