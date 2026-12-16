import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { CATEGORIES, generateImage } from "@/lib/studio";
import { costScope } from "@/lib/costs";
import { recordInLibrary, removeFromLibrary } from "@/lib/studioLibrary";
import { deleteCarousel, getCarousel, saveCarousel, saveImage } from "@/lib/studioStore";

export const runtime = "nodejs";
export const maxDuration = 300;

const t = (v: unknown, n: number) => String(v ?? "").slice(0, n);

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  return c ? NextResponse.json(c) : NextResponse.json({ error: "Not found." }, { status: 404 });
}

// Saves staff edits to the text. { library: true, category } also saves the post to the content library.
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  if (!c) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  if (b.hook) c.hook = { title: t(b.hook.title, 200), sub: t(b.hook.sub, 300) };
  if (Array.isArray(b.slides)) c.slides = b.slides.slice(0, 10).map((s: any) => ({ heading: t(s?.heading, 200), body: t(s?.body, 800) }));
  if (typeof b.caption === "string") c.caption = t(b.caption, 3000);
  if (Array.isArray(b.hashtags)) c.hashtags = b.hashtags.map((h: unknown) => t(h, 60).replace(/^#/, "").replace(/\s+/g, "")).filter(Boolean).slice(0, 30);
  if (typeof b.image_prompt === "string") c.image_prompt = t(b.image_prompt, 2000);
  if (b.library) {
    c.category = CATEGORIES.some((x) => x.slug === b.category) ? b.category : c.category ?? c.scope;
    c.saved_at = c.saved_at ?? new Date().toISOString();
  }
  c.updated = new Date().toISOString();
  await saveCarousel(c);
  const db_status = c.saved_at ? await recordInLibrary(c) : null;
  return NextResponse.json({ ...c, db_status });
}

// { action: "image" } makes a new hook photo from the (possibly edited) image prompt.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  if (!c) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  if (b.action !== "image") return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  if (typeof b.image_prompt === "string" && b.image_prompt.trim()) c.image_prompt = t(b.image_prompt, 2000);
  try {
    const old = c.image;
    c.image = await saveImage(c.id, await costScope({ ref: c.id, label: c.topic.slice(0, 60) }, () => generateImage(c.image_prompt)));
    delete c.image_error;
    if (old) await del(old).catch(() => {});
  } catch (e: any) {
    c.image_error = String(e.message ?? e).slice(0, 400);
  }
  c.updated = new Date().toISOString();
  await saveCarousel(c);
  if (c.saved_at) await recordInLibrary(c);
  return NextResponse.json(c);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  if (!c) return NextResponse.json({ error: "Not found." }, { status: 404 });
  await deleteCarousel(c);
  await removeFromLibrary(c.id);
  return NextResponse.json({ ok: true });
}
