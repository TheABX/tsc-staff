import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { generateImage } from "@/lib/studio";
import { deleteCarousel, getCarousel, saveCarousel, saveImage } from "@/lib/studioStore";

export const runtime = "nodejs";
export const maxDuration = 300;

const t = (v: unknown, n: number) => String(v ?? "").slice(0, n);

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  return c ? NextResponse.json(c) : NextResponse.json({ error: "Not found." }, { status: 404 });
}

// Saves staff edits to the text.
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  if (!c) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  if (b.hook) c.hook = { title: t(b.hook.title, 200), sub: t(b.hook.sub, 300) };
  if (Array.isArray(b.slides)) c.slides = b.slides.slice(0, 10).map((s: any) => ({ heading: t(s?.heading, 200), body: t(s?.body, 800) }));
  if (typeof b.caption === "string") c.caption = t(b.caption, 3000);
  if (Array.isArray(b.hashtags)) c.hashtags = b.hashtags.map((h: unknown) => t(h, 60).replace(/^#/, "").replace(/\s+/g, "")).filter(Boolean).slice(0, 30);
  if (typeof b.image_prompt === "string") c.image_prompt = t(b.image_prompt, 2000);
  c.updated = new Date().toISOString();
  await saveCarousel(c);
  return NextResponse.json(c);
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
    c.image = await saveImage(c.id, await generateImage(c.image_prompt));
    delete c.image_error;
    if (old) await del(old).catch(() => {});
  } catch (e: any) {
    c.image_error = String(e.message ?? e).slice(0, 400);
  }
  c.updated = new Date().toISOString();
  await saveCarousel(c);
  return NextResponse.json(c);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const c = await getCarousel(params.id);
  if (!c) return NextResponse.json({ error: "Not found." }, { status: 404 });
  await deleteCarousel(c);
  return NextResponse.json({ ok: true });
}
