import { NextResponse } from "next/server";
import { listReelLibrary } from "@/lib/studioLibrary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ items: await listReelLibrary() });
  } catch (e: any) {
    return NextResponse.json({ items: [], error: String(e.message ?? e) });
  }
}
