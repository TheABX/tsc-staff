// Creative Studio · Instagram infographic stills: one 1080×1350 image that shows an idea from the philosophy visually.
// Claude writes the words and draws simple 2D line illustrations as SVG (white on black, a few accent colours);
// lib/infographicRender.tsx lays them out. No image model needed.
import Anthropic from "@anthropic-ai/sdk";
import { listAll, readBlob, writeBlob } from "@/lib/blob";
import { del } from "@vercel/blob";
import { logClaude } from "@/lib/costs";
import { SOURCES } from "@/lib/philosophy";
import { context } from "@/lib/program";
import { scopeLabel } from "@/lib/studio";

export type Layout = "hero" | "compare" | "steps" | "stats";
export const ACCENTS = { white: "#FFFFFF", orange: "#FF7A3D", blue: "#4DA3FF", teal: "#2EC4B6", yellow: "#FFC93C", pink: "#FF5C8A" } as const;
export type Accent = keyof typeof ACCENTS;
export interface Item { label: string; value: string; text: string; color: Accent; svg: string }
export interface Infographic {
  id: string;
  created: string;
  updated: string;
  scope: string;
  topic: string;
  angle: string;
  layout: Layout;
  title: string;
  subtitle: string;
  hero_svg: string;
  items: Item[];
  takeaway: string;
  caption: string;
  hashtags: string[];
  evidence: string[];
  saved_at?: string;
  category?: string;
}

export const INFOGRAPHIC_ID = /^ig-[a-z0-9-]{8,64}$/;
export const newInfographicId = () => `ig-${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 10)}`;
/** Size of the drawing areas, in SVG units (the renderer scales them). */
export const HERO_BOX = { w: 900, h: 560 };
export const ICON_BOX = { w: 240, h: 240 };

// ---------------------------------------------------------------- SVG safety

const TAGS = new Set(["svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon"]);
const ATTRS = new Set(["d", "cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "x1", "y1", "x2", "y2", "points", "fill", "stroke", "stroke-width",
  "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "transform", "fill-rule"]);

/** Keeps only plain drawing tags and attributes (no text, images, links, scripts or styles), inside a fresh root with the given box. */
export function cleanSvg(svg: string, box: { w: number; h: number }): string {
  if (!svg || !/<svg[\s>]/i.test(svg)) return "";
  const out: string[] = [];
  let depth = 0;
  for (const m of svg.slice(0, 20000).matchAll(/<(\/?)([a-zA-Z]+)([^<>]*?)(\/?)>/g)) {
    const [, close, tagRaw, rest, self] = m;
    const tag = tagRaw.toLowerCase();
    if (!TAGS.has(tag) || tag === "svg") continue;
    if (close) { if (tag === "g" && depth > 0) { out.push("</g>"); depth--; } continue; }
    const attrs: string[] = [];
    for (const a of rest.matchAll(/([a-zA-Z][a-zA-Z0-9:-]*)\s*=\s*"([^"]*)"/g)) {
      const k = a[1].toLowerCase();
      if (!ATTRS.has(k) || /url\(|javascript:|[<>]/i.test(a[2])) continue;
      attrs.push(`${k}="${a[2].replace(/&(?!(amp|quot|lt|gt|#\d+);)/g, "&amp;")}"`);
    }
    if (tag === "g" && !self) { out.push(`<g ${attrs.join(" ")}>`); depth++; } else out.push(`<${tag} ${attrs.join(" ")}/>`);
  }
  while (depth-- > 0) out.push("</g>");
  if (!out.length) return "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box.w} ${box.h}">${out.join("")}</svg>`;
}

// ---------------------------------------------------------------- Claude

const str = { type: "string" } as const;
const arr = (items: object) => ({ type: "array", items });
const obj = (properties: Record<string, object>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const SCHEMA = obj({
  layout: { type: "string", enum: ["hero", "compare", "steps", "stats"] },
  title: str, subtitle: str, hero_svg: str,
  items: arr(obj({ label: str, value: str, text: str, color: { type: "string", enum: Object.keys(ACCENTS) }, svg: str })),
  takeaway: str, caption: str, hashtags: arr(str), evidence: arr(str),
});

const INSTRUCTIONS = `You make single-image Instagram infographics for Tasmanian Sports Performance (TSP), a strength and conditioning testing and coaching service in Tasmania. TSP's philosophy is given above and is the only source of truth for the content. The infographic must make one idea interesting by SHOWING it: the drawings carry the idea, the words stay short.

Style: simple, clean 2D line illustration, mostly white lines on a black background, like a smart explainer graphic. Use one or two accent colours only where colour means something (e.g. the risky option in pink, the better option in teal, a key number in orange). Never cluttered.

Pick the layout that shows the idea best:
- "hero": one big illustration (hero_svg) that explains the idea (e.g. a body with the working muscles highlighted, a jump with force arrows, a growth curve with the spurt marked), plus 2–4 items as short labelled facts under it.
- "compare": exactly 2 items side by side (e.g. "Light & fast" vs "Heavy & slow", "Before" vs "After", myth vs fact), each with its own illustration (svg).
- "steps": 3–5 items as a sequence (a how-to, a progression, a warm-up), each with a small illustration (svg).
- "stats": 2–4 items whose "value" is a striking number from the philosophy, each with a small illustration (svg); hero_svg may add a simple picture above them or be "".

Words: "title" at most 8 words, scroll-stopping. "subtitle" at most 16 words. Each item: "label" at most 5 words, "value" a short number or word (at most 8 characters, e.g. "2×", "−65%", "8 wks", or "" if none), "text" at most 16 words. "takeaway": at most 14 words, what to do. Real numbers only from the philosophy (rounded, plain words); never invent numbers. "color" is the item's accent ("white" if none).

Drawings (SVG): write complete <svg> elements.
- hero_svg uses viewBox="0 0 ${HERO_BOX.w} ${HERO_BOX.h}"; item svgs use viewBox="0 0 ${ICON_BOX.w} ${ICON_BOX.h}". Fill the box well, leave a small margin.
- Only <g>, <path>, <circle>, <ellipse>, <rect>, <line>, <polyline>, <polygon>. Absolutely no <text>, letters or numbers inside the drawings (the words are laid out separately), no images, gradients, filters, styles or CSS.
- Line art: fill="none", stroke="#FFFFFF", stroke-width 4–8 (hero) or 5–8 (icons), stroke-linecap="round", stroke-linejoin="round". Accent colours only from: ${Object.entries(ACCENTS).map(([k, v]) => `${k} ${v}`).join(", ")}; solid fills only for small accent shapes (arrows, highlights, bars).
- Draw recognisable, well-proportioned figures and objects (athletes as clean simple figures with a round head and limb lines, barbells, boxes, arrows, simple graphs drawn as shapes). Keep it simple enough to read on a phone. Use "" for an svg that the layout doesn't use.

Also write: "caption" (60–150 words expanding on the graphic, ending with a question; at most 3 emoji), "hashtags" (8–15, no #), "evidence" (2–5 source ids from <source_ids> that support it).
Stay faithful to the philosophy, including its caution where evidence is weak; no medical advice. Reply with JSON matching the schema only.`;

async function ask(what: string, scope: string, user: string) {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set, so infographics can't be made.");
  const client = new Anthropic();
  const msg: any = await client.beta.messages.stream({
    model: process.env.ANTHROPIC_STUDIO_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
    max_tokens: 32000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
    system: [
      { type: "text", text: context(scope === "general" ? null : scope), cache_control: { type: "ephemeral" } },
      { type: "text", text: INSTRUCTIONS },
    ],
    messages: [{ role: "user", content: user }],
  } as any).finalMessage();
  await logClaude("content", what, msg);
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") throw new Error(`Claude stopped early (${msg.stop_reason}).`);
  return clean(JSON.parse(msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("")));
}

const s = (v: unknown, n = 400) => (typeof v === "string" ? v.trim().slice(0, n) : "");
function clean(p: any): Pick<Infographic, "layout" | "title" | "subtitle" | "hero_svg" | "items" | "takeaway" | "caption" | "hashtags" | "evidence"> {
  const layout: Layout = ["hero", "compare", "steps", "stats"].includes(p.layout) ? p.layout : "hero";
  const max = layout === "compare" ? 2 : layout === "steps" ? 5 : 4;
  const ids = new Set(SOURCES.map((x) => x.id));
  return {
    layout,
    title: s(p.title, 120), subtitle: s(p.subtitle, 200),
    hero_svg: cleanSvg(s(p.hero_svg, 20000), HERO_BOX),
    items: (p.items ?? []).slice(0, max).map((x: any): Item => ({
      label: s(x.label, 60), value: s(x.value, 12), text: s(x.text, 200),
      color: (x.color in ACCENTS ? x.color : "white") as Accent, svg: cleanSvg(s(x.svg, 20000), ICON_BOX),
    })).filter((x: Item) => x.label || x.text),
    takeaway: s(p.takeaway, 160), caption: s(p.caption, 3000),
    hashtags: (p.hashtags ?? []).map((h: unknown) => s(h, 60).replace(/^#/, "").replace(/\s+/g, "")).filter(Boolean).slice(0, 20),
    evidence: (p.evidence ?? []).map((x: unknown) => s(x, 80)).filter((id: string) => ids.has(id)),
  };
}

export function writeInfographic(scope: string, topic: string, angle: string) {
  return ask("Infographic", scope, `Audience: ${scope === "general" ? "athletes from any sport" : `${scopeLabel(scope)} athletes`}.\nTopic: ${topic}${angle ? `\nStaff notes on the angle: ${angle}` : ""}`);
}

/** Redoes the infographic following staff's instruction; keeps what they didn't ask to change. */
export function reviseInfographic(g: Infographic, instruction: string) {
  const current = { layout: g.layout, title: g.title, subtitle: g.subtitle, hero_svg: g.hero_svg, items: g.items, takeaway: g.takeaway, caption: g.caption, hashtags: g.hashtags, evidence: g.evidence };
  return ask("Infographic change", g.scope, `Audience: ${scopeLabel(g.scope)}.\nTopic: ${g.topic}\n\nThe current infographic:\n${JSON.stringify(current)}\n\nStaff want this change: ${instruction}\n\nReturn the whole infographic with the change made. Keep everything they didn't ask to change exactly as it is (including drawings).`);
}

// ---------------------------------------------------------------- storage (private Blob: studio/infographics/<id>.json)

const path = (id: string) => `studio/infographics/${id}.json`;

export async function getInfographic(id: string): Promise<Infographic | null> {
  if (!INFOGRAPHIC_ID.test(id)) return null;
  try { return JSON.parse((await readBlob(path(id))).toString("utf8")); } catch { return null; }
}
export const saveInfographic = (g: Infographic) => writeBlob(path(g.id), JSON.stringify(g), "application/json");
export async function listInfographics(): Promise<Infographic[]> {
  const blobs = (await listAll("studio/infographics/")).filter((b) => /^studio\/infographics\/ig-[^/]+\.json$/.test(b.pathname));
  const all = await Promise.all(blobs.map(async (b) => { try { return JSON.parse((await readBlob(b.pathname)).toString("utf8")) as Infographic; } catch { return null; } }));
  return all.filter((g): g is Infographic => !!g).sort((a, b) => b.created.localeCompare(a.created));
}
export const deleteInfographic = (g: Infographic) => del([path(g.id)]);
