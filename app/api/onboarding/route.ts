// Staff fill-in of the onboarding form (behind the staff login).
import { NextResponse } from "next/server";
import { dbConfigured } from "@/lib/bk/db";
import { submitOnboarding } from "@/lib/onboardingSave";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!dbConfigured) return NextResponse.json({ error: "The database isn't connected." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const id = String(body.athleteId ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return NextResponse.json({ error: "Unknown athlete." }, { status: 400 });
  const r = await submitOnboarding(id, body.answers, "staff");
  if ("errors" in r && r.errors) return NextResponse.json({ errors: r.errors }, { status: 400 });
  return NextResponse.json({ ok: true, flags: r.flags });
}
