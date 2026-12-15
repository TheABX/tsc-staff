import { NextResponse } from "next/server";
import { listProposals } from "@/lib/philosophyStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lists proposed Philosophy updates, pending first, then newest first.
export async function GET() {
  try {
    const order = { pending: 0, failed: 1, approved: 2, rejected: 3 } as const;
    const proposals = (await listProposals()).sort((a, b) => order[a.status] - order[b.status] || b.created.localeCompare(a.created));
    return NextResponse.json({ proposals });
  } catch (err) {
    console.error("Listing proposals failed:", err);
    return NextResponse.json({ proposals: [], error: "Proposals are unavailable (Blob storage not reachable)." });
  }
}
