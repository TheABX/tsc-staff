import { NextResponse } from "next/server";
import { listForApp } from "@/lib/recordings";
import { forApp, recorderAuthError } from "@/lib/recorderAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET → approved scripts, newest first (also uploaded / processing / ready / error ones, so the app can show progress).
export async function GET(req: Request) {
  const no = recorderAuthError(req); if (no) return no;
  try { return NextResponse.json({ scripts: (await listForApp()).map(forApp) }); }
  catch (e: any) { return NextResponse.json({ error: String(e.message ?? e) }, { status: 500 }); }
}
