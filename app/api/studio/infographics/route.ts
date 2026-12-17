import { NextResponse } from "next/server";
import { SPORT_SCOPES } from "@/lib/studio";
import { costScope } from "@/lib/costs";
import { listInfographics, newInfographicId, saveInfographic, writeInfographic, type Infographic } from "@/lib/infographic";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET() {
  const list = await listInfographics().catch(() => []);
  return NextResponse.json(list.map(({ id, created, updated, scope, topic, title }) => ({ id, created, updated, scope, topic, title })));
}

// Claude writes and draws a new infographic from the philosophy. The site is behind the staff login.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const scope = b.scope === "general" || SPORT_SCOPES.some((s) => s.slug === b.scope) ? String(b.scope) : "general";
  const topic = String(b.topic ?? "").trim().slice(0, 300);
  const angle = String(b.angle ?? "").trim().slice(0, 1000);
  if (!topic) return NextResponse.json({ error: "Choose or type a topic." }, { status: 400 });
  const id = newInfographicId();
  return costScope({ ref: id, label: topic.slice(0, 60) }, async () => {
    try {
      const now = new Date().toISOString();
      const g: Infographic = { id, created: now, updated: now, scope, topic, angle, ...(await writeInfographic(scope, topic, angle)) };
      await saveInfographic(g);
      return NextResponse.json({ id });
    } catch (e: any) {
      console.error("Infographic failed:", e);
      return NextResponse.json({ error: `Couldn't make the infographic: ${e.message ?? e}` }, { status: 500 });
    }
  });
}
