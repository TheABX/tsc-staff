import { NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/studio";
import { costScope } from "@/lib/costs";
import { ACCENTS, deleteInfographic, getInfographic, reviseInfographic, saveInfographic, type Accent } from "@/lib/infographic";
import { recordInfographicInLibrary, removeFromLibrary } from "@/lib/studioLibrary";

export const runtime = "nodejs";
export const maxDuration = 300;

const t = (v: unknown, n: number) => String(v ?? "").slice(0, n);

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const g = await getInfographic(params.id);
  return g ? NextResponse.json(g) : NextResponse.json({ error: "Not found." }, { status: 404 });
}

// Saves staff edits to the words (the drawings change only by asking Claude). { library: true, category } saves it to the library.
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const g = await getInfographic(params.id);
  if (!g) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  if (typeof b.title === "string") g.title = t(b.title, 120);
  if (typeof b.subtitle === "string") g.subtitle = t(b.subtitle, 200);
  if (typeof b.takeaway === "string") g.takeaway = t(b.takeaway, 160);
  if (Array.isArray(b.items)) g.items = g.items.map((it, i) => {
    const x = b.items[i] ?? {};
    return { ...it, label: t(x.label ?? it.label, 60), value: t(x.value ?? it.value, 12), text: t(x.text ?? it.text, 200), color: (x.color in ACCENTS ? x.color : it.color) as Accent };
  });
  if (typeof b.caption === "string") g.caption = t(b.caption, 3000);
  if (Array.isArray(b.hashtags)) g.hashtags = b.hashtags.map((h: unknown) => t(h, 60).replace(/^#/, "").replace(/\s+/g, "")).filter(Boolean).slice(0, 30);
  if (b.library) {
    g.category = CATEGORIES.some((x) => x.slug === b.category) ? b.category : g.category ?? g.scope;
    g.saved_at = g.saved_at ?? new Date().toISOString();
  }
  g.updated = new Date().toISOString();
  await saveInfographic(g);
  const db_status = g.saved_at ? await recordInfographicInLibrary(g) : null;
  return NextResponse.json({ ...g, db_status });
}

// { action: "revise", instruction } asks Claude to change it (words, drawings or layout).
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const g = await getInfographic(params.id);
  if (!g) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  const instruction = t(b.instruction, 1500).trim();
  if (b.action !== "revise" || !instruction) return NextResponse.json({ error: "Say what to change." }, { status: 400 });
  try {
    Object.assign(g, await costScope({ ref: g.id, label: g.topic.slice(0, 60) }, () => reviseInfographic(g, instruction)));
  } catch (e: any) {
    return NextResponse.json({ error: `Couldn't make the change: ${e.message ?? e}` }, { status: 500 });
  }
  g.updated = new Date().toISOString();
  await saveInfographic(g);
  if (g.saved_at) await recordInfographicInLibrary(g);
  return NextResponse.json(g);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const g = await getInfographic(params.id);
  if (!g) return NextResponse.json({ error: "Not found." }, { status: 404 });
  await deleteInfographic(g);
  await removeFromLibrary(g.id);
  return NextResponse.json({ ok: true });
}
