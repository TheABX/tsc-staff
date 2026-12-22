// Saves the public onboarding form. The signed token (lib/onboardToken.ts) names the athlete; no staff login.
import { NextResponse } from "next/server";
import { dbConfigured, select } from "@/lib/bk/db";
import { submitOnboarding } from "@/lib/onboardingSave";
import { readOnboardToken } from "@/lib/onboardToken";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: { token: string } }) {
  const id = readOnboardToken(params.token);
  if (!id || !dbConfigured) return NextResponse.json({ error: "This link has expired or isn't valid." }, { status: 403 });
  const text = await req.text();
  if (text.length > 100_000) return NextResponse.json({ error: "Too much text." }, { status: 413 });
  // One save a minute per athlete through the link (stops double submits and floods).
  const recent = await select<{ id: string }>("screenings", `athlete_id=eq.${id}&source=eq.onboarding-link&created_at=gt.${new Date(Date.now() - 60_000).toISOString()}&limit=1`, "id").catch(() => []);
  if (recent.length) return NextResponse.json({ error: "Already saved a moment ago. Thanks!" }, { status: 429 });
  let body: any = {};
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const r = await submitOnboarding(id, body.answers, "onboarding-link");
  if ("errors" in r && r.errors) return NextResponse.json({ errors: r.errors }, { status: 400 });
  return NextResponse.json({ ok: true }); // flags are for staff, not shown to the family
}
