import { NextResponse } from "next/server";
import { SPORT_SCOPES } from "@/lib/studio";
import { costScope } from "@/lib/costs";
import { planPosts } from "@/lib/studioPlan";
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
  let topic = String(b.topic ?? "").trim().slice(0, 300);
  let angle = String(b.angle ?? "").trim().slice(0, 1000);
  // "Surprise me": pick a subject that hasn't been covered yet (looks at every post already made).
  if (b.auto) {
    try {
      const [p] = await planPosts({ kind: "infographic", scope, n: 1, angle });
      if (p) { topic = p.topic; angle = [p.angle, angle].filter(Boolean).join("\n"); }
    } catch (e) { console.error("Topic pick failed:", e); }
    if (!topic) return NextResponse.json({ error: "Couldn't pick a topic. Choose one from the list." }, { status: 500 });
  }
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
