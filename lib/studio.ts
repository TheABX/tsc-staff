// Creative Studio · Instagram stills: carousel posts written by Claude from the TSP philosophy.
// Slide 1 is a hook over an AI-generated photo; the rest are white text on black (rendered by /api/studio/slide).
import { logClaude, logCost, imageCost } from "@/lib/costs";
import Anthropic from "@anthropic-ai/sdk";
import { getVercelOidcToken } from "@vercel/oidc";
import { PHILOSOPHY_PAGES, SOURCES, readPhilosophyMarkdown } from "@/lib/philosophy";
import { context } from "@/lib/program";
import type { CarouselReel } from "@/lib/carouselReel";

export interface Slide { heading: string; body: string }
export interface Carousel {
  id: string;
  created: string;
  updated: string;
  scope: string; // "general" or a philosophy sport page slug
  topic: string;
  angle: string;
  hook: { title: string; sub: string };
  slides: Slide[];
  caption: string;
  hashtags: string[];
  image_prompt: string;
  image: string | null; // blob path of the hook photo
  image_error?: string;
  evidence: string[];
  written_by: "claude" | "rules";
  /** Set when staff save it to the content library. */
  saved_at?: string;
  category?: string;
  /** Carousel Reel made from this post (hook video, voiceover, rendered MP4). */
  reel?: CarouselReel;
}

export const SPORT_SCOPES = PHILOSOPHY_PAGES.filter((p) => p.group === "sport").map((p) => ({ slug: p.slug, title: p.title }));
/** Content-library categories: general training plus each researched sport. */
export const CATEGORIES = [{ slug: "general", title: "General training" }, ...SPORT_SCOPES];
export const scopeLabel = (scope: string) => (scope === "general" ? "General training" : SPORT_SCOPES.find((s) => s.slug === scope)?.title ?? scope);

// ---------------------------------------------------------------- topics

const clean = (t: string) => t.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim().replace(/[.:]$/, "");

/** Ready-made topics: the principle statements of the philosophy pages for this scope. */
export function topicsFor(scope: string): string[] {
  const slugs = scope === "general" ? ["general", "load", "development"] : [scope];
  const out: string[] = [];
  for (const slug of slugs) {
    let md = "";
    try { md = readPhilosophyMarkdown(slug); } catch { continue; }
    for (const m of md.matchAll(/^\*\*\d+\.\d+\s+(.+?)\*\*/gm)) out.push(clean(m[1]));
    for (const m of md.matchAll(/^\|\s*\d+\s*\|\s*\*\*(.+?)\*\*/gm)) out.push(clean(m[1]));
    for (const m of md.matchAll(/^- \*\*(.+?)\*\*/gm)) {
      const t = clean(m[1]);
      if (t.split(" ").length >= 5 && !/^(mon|tue|wed|thu|fri|sat|sun|optional|session)\b/i.test(t)) out.push(t);
    }
  }
  return Array.from(new Set(out.filter((t) => t.length > 8 && t.length < 160))).slice(0, 60);
}

// ---------------------------------------------------------------- Claude

const INSTRUCTIONS = `You write Instagram carousel posts for Tasmanian Sports Performance (TSP), a strength and conditioning testing and coaching service in Tasmania. TSP's philosophy is given above; it is the only source of truth for the content. Turn the requested topic into a carousel that gives athletes, parents and coaches genuinely useful sports science in plain language.

Format:
- hook: slide 1, shown over a photo. "title" is a scroll-stopping hook of at most 9 words (a surprising fact, a myth to bust, or a clear promise). "sub" is at most 12 words that make people swipe.
- slides: the requested number of text slides, white text on black. Each has a short "heading" (at most 7 words) and a "body" of at most 40 words. One idea per slide, building logically. Use real numbers from the philosophy where they help (for example "about two-thirds fewer injuries"), rounded and in plain words. Name no study authors on the slides.
- The final slide is a takeaway: what to actually do this week, then a soft call to action (save this, share it with a teammate, or test with TSP).
- caption: 60–150 words expanding on the post, ending with a question to drive comments. Plain Australian English, no emoji overload (at most 3).
- hashtags: 8–15, mixing broad and niche, no #.
- image_prompt: a prompt for an AI image model for the hook photo: a cinematic, dark, moody, high-contrast sports photograph matching the topic and sport. Adult athletes only, no faces in close-up, no text, letters, logos or watermarks, leave the upper third uncluttered for the headline.
- evidence: 2–5 source ids from <source_ids> that support the content.

Rules: stay faithful to the philosophy, including its caution where evidence is weak; never overclaim or give medical advice; no jargon without a short explanation. Reply with JSON matching the schema only.`;

const str = { type: "string" } as const;
const arr = (items: object) => ({ type: "array", items });
const obj = (properties: Record<string, object>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const SCHEMA = obj({
  hook: obj({ title: str, sub: str }),
  slides: arr(obj({ heading: str, body: str })),
  caption: str,
  hashtags: arr(str),
  image_prompt: str,
  evidence: arr(str),
});

export async function writeCarousel(scope: string, topic: string, angle: string, count: number): Promise<Omit<Carousel, "id" | "created" | "updated" | "image" | "scope" | "topic" | "angle">> {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set, so posts can't be written.");
  const client = new Anthropic();
  const stream = client.beta.messages.stream({
    model: process.env.ANTHROPIC_STUDIO_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
    system: [
      { type: "text", text: context(scope === "general" ? null : scope), cache_control: { type: "ephemeral" } },
      { type: "text", text: INSTRUCTIONS },
    ],
    messages: [{
      role: "user",
      content: `Audience: ${scope === "general" ? "athletes from any sport" : `${scopeLabel(scope)} athletes`}.\nTopic: ${topic}\nText slides after the hook: ${count}.${angle ? `\nStaff notes on the angle: ${angle}` : ""}`,
    }],
  } as any);
  const msg: any = await stream.finalMessage();
  await logClaude("content", "Post text", msg);
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") throw new Error(`Claude stopped early (${msg.stop_reason}).`);
  const p = JSON.parse(msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join(""));
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const ids = new Set(SOURCES.map((x) => x.id));
  return {
    hook: { title: s(p.hook?.title), sub: s(p.hook?.sub) },
    slides: (p.slides ?? []).map((x: any) => ({ heading: s(x.heading), body: s(x.body) })).filter((x: Slide) => x.heading || x.body).slice(0, 10),
    caption: s(p.caption),
    hashtags: (p.hashtags ?? []).map((h: unknown) => s(h).replace(/^#/, "").replace(/\s+/g, "")).filter(Boolean).slice(0, 20),
    image_prompt: s(p.image_prompt),
    evidence: (p.evidence ?? []).map(s).filter((id: string) => ids.has(id)),
    written_by: "claude",
  };
}

// ---------------------------------------------------------------- hook image (Vercel AI Gateway)

/** Generates the hook photo through Vercel AI Gateway. Auth: AI_GATEWAY_API_KEY, else the deployment's OIDC token. */
export async function gatewayToken(): Promise<string> {
  let token = process.env.AI_GATEWAY_API_KEY;
  if (!token) {
    try { token = await getVercelOidcToken(); } catch { token = undefined; }
  }
  if (!token) throw new Error("No AI Gateway access: deploy on Vercel (uses its OIDC token) or set AI_GATEWAY_API_KEY.");
  return token;
}

/** Straight to OpenAI's image API (used first when OPENAI_API_KEY is set). */
async function openaiImage(full: string, what: string, errors: string[]): Promise<Buffer | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  for (const name of [process.env.STUDIO_OPENAI_IMAGE_MODEL || "gpt-image-2", "gpt-image-1"]) {
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: name, prompt: full, n: 1, size: "1024x1536", quality: "medium" }),
    });
    if (!res.ok) { errors.push(`OpenAI ${name}: ${res.status} ${(await res.text()).slice(0, 160)}`); if (res.status === 401) return null; continue; }
    const j = await res.json();
    const b64 = j.data?.[0]?.b64_json;
    if (!b64) { errors.push(`OpenAI ${name}: no image returned`); continue; }
    const c = imageCost(`openai/${name}`, j);
    await logCost("content", { usd: c.usd, model: `openai/${name}`, what, estimated: c.estimated, usage: j.usage });
    return Buffer.from(b64, "base64");
  }
  return null;
}

export async function generateImage(prompt: string, style = "Portrait 4:5 framing. Photorealistic.", what = "Hook photo"): Promise<Buffer> {
  const full = `${prompt}\n\n${style} Absolutely no text, letters, numbers, logos or watermarks.`;
  const errors: string[] = [];
  const direct = await openaiImage(full, what, errors);
  if (direct) return direct;
  let token: string;
  try { token = await gatewayToken(); } catch (e: any) { throw new Error(`Image generation failed. ${[...errors, e.message].join(" | ")}`); }
  // Try the chosen model first, then fallbacks (a model can be refused, e.g. one tied to a provider key needing paid credits).
  const models = Array.from(new Set([process.env.STUDIO_IMAGE_MODEL || "openai/gpt-image-2", "bfl/flux-3.1-image", "bytedance/seedream-5.5"]));
  for (const model of models) {
    const openai = model.startsWith("openai/");
    const res = await fetch("https://ai-gateway.vercel.sh/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt: full, n: 1, ...(openai ? { size: "1024x1536", response_format: "b64_json" } : {}),
        ...(model.startsWith("bfl/") ? { providerOptions: { blackForestLabs: { outputFormat: "jpeg" } } } : {}) }),
    });
    if (!res.ok) {
      errors.push(`${model}: ${res.status} ${(await res.text()).slice(0, 160)}`);
      if (res.status === 401) break; // no gateway access at all; other models won't help
      continue;
    }
    const j = await res.json();
    if (j.data?.[0]?.b64_json || j.data?.[0]?.url) {
      const c = imageCost(model, j);
      await logCost("content", { usd: c.usd, model, what, estimated: c.estimated, usage: j.usage });
    }
    const b64 = j.data?.[0]?.b64_json;
    if (b64) return Buffer.from(b64, "base64");
    const url = j.data?.[0]?.url;
    if (url) return Buffer.from(await (await fetch(url)).arrayBuffer());
    errors.push(`${model}: no image returned`);
  }
  throw new Error(`Image generation failed. ${errors.join(" | ")}`);
}
