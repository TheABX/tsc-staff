import { NextResponse } from "next/server";
import { listLibrary } from "@/lib/studioLibrary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await listLibrary());
  } catch (e: any) {
    return NextResponse.json({ items: [], source: "blob", error: String(e.message ?? e) });
  }
}
