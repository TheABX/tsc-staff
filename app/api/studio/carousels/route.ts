import { NextResponse } from "next/server";
import { SPORT_SCOPES, generateImage, writeCarousel, type Carousel } from "@/lib/studio";
import { costScope } from "@/lib/costs";
import { planPosts } from "@/lib/studioPlan";
import { listCarousels, newCarouselId, saveCarousel, saveImage } from "@/lib/studioStore";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET() {
  const list = await listCarousels().catch(() => []);
  return NextResponse.json(list.map(({ id, created, scope, topic, hook }) => ({ id, created, scope, topic, hook })));
}

// Writes a new carousel from the philosophy, then makes its hook photo. The site is behind the staff login.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const scope = b.scope === "general" || SPORT_SCOPES.some((s) => s.slug === b.scope) ? String(b.scope) : "general";
  let topic = String(b.topic ?? "").trim().slice(0, 300);
  let angle = String(b.angle ?? "").trim().slice(0, 1000);
  const count = Math.min(8, Math.max(3, Math.round(Number(b.count) || 6)));
  // "Surprise me": pick a subject that hasn't been covered yet (looks at every post already made).
  if (b.auto) {
    try {
      const [p] = await planPosts({ kind: "carousel", scope, n: 1, angle });
      if (p) { topic = p.topic; angle = [p.angle, angle].filter(Boolean).join("\n"); }
    } catch (e) { console.error("Topic pick failed:", e); }
    if (!topic) return NextResponse.json({ error: "Couldn't pick a topic. Choose one from the list." }, { status: 500 });
  }
  if (!topic) return NextResponse.json({ error: "Choose or type a topic." }, { status: 400 });

  const id = newCarouselId();
  return costScope({ ref: id, label: topic.slice(0, 60) }, async () => {
  let written;
  try {
    written = await writeCarousel(scope, topic, angle, count);
  } catch (e: any) {
    console.error("Carousel writing failed:", e);
    return NextResponse.json({ error: `Couldn't write the post: ${e.message ?? e}` }, { status: 500 });
  }
  const now = new Date().toISOString();
  const c: Carousel = { id, created: now, updated: now, scope, topic, angle, image: null, ...written };
  try {
    c.image = await saveImage(c.id, await generateImage(c.image_prompt));
  } catch (e: any) {
    console.error("Hook image failed:", e);
    c.image_error = String(e.message ?? e).slice(0, 400);
  }
  await saveCarousel(c);
  return NextResponse.json({ id: c.id });
  });
}
