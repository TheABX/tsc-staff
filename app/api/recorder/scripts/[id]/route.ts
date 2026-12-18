import { NextResponse } from "next/server";
import { getRecording } from "@/lib/recordings";
import { forApp, recorderAuthError } from "@/lib/recorderAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET → one script and its status.
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const no = recorderAuthError(req); if (no) return no;
  const rec = await getRecording(params.id);
  if (!rec || rec.status === "withdrawn") return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json(forApp(rec));
}
