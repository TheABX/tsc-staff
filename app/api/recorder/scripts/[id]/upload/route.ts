import { NextResponse } from "next/server";
import { MAX_VIDEO_BYTES, VIDEO_TYPES, getRecording, startUpload } from "@/lib/recordings";
import { recorderAuthError } from "@/lib/recorderAuth";

export const runtime = "nodejs";

// POST { content_type: "video/quicktime" | "video/mp4", size: <bytes> } → { upload_id, chunk_size, parts }.
// Starts a new upload (a retake replaces the earlier one).
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const no = recorderAuthError(req); if (no) return no;
  const rec = await getRecording(params.id);
  if (!rec || rec.status === "withdrawn") return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (rec.status === "uploaded" || rec.status === "processing") return NextResponse.json({ error: "The last recording is still being processed." }, { status: 409 });
  const b = await req.json().catch(() => ({}));
  const type = String(b.content_type ?? "");
  const size = Number(b.size);
  if (!VIDEO_TYPES[type]) return NextResponse.json({ error: `content_type must be one of ${Object.keys(VIDEO_TYPES).join(", ")}.` }, { status: 400 });
  if (!Number.isInteger(size) || size <= 0) return NextResponse.json({ error: "size (bytes) is required." }, { status: 400 });
  if (size > MAX_VIDEO_BYTES) return NextResponse.json({ error: `The video is too big (${Math.round(size / 1048576)} MB; the limit is ${MAX_VIDEO_BYTES / 1048576} MB). Record in 1080p.` }, { status: 413 });
  return NextResponse.json(await startUpload(rec, type, size));
}
