// Carousel Reel: turns a stills carousel into a vertical reel.
// Slide 1 becomes a 5-second AI video (prompt written by Claude) with the hook text over it; the text slides follow,
// each held while an AI voice reads it. Voice comes from ElevenLabs/OpenAI, video from fal.ai; the server renders the MP4 (lib/reelRender.ts, lib/reelJob.ts).
import Anthropic from "@anthropic-ai/sdk";
import { writeBlob } from "@/lib/blob";
import { logClaude, logCost } from "@/lib/costs";
import { gatewayToken, scopeLabel, type Carousel } from "@/lib/studio";

export const CAROUSEL_REEL_CATEGORY = "carousel-reel";
export const CAROUSEL_REEL_LABEL = "Carousel Reel";
export const HOOK_SECONDS = 5;

/** Media the browser may fetch or upload for a carousel reel (hook video, voice clips, rendered reel). */
export const CAROUSEL_MEDIA = /^studio\/carousels\/media\/([a-z0-9-]{8,64})-[a-z0-9]+\.(mp4|webm|mp3)$/;

/** One voice clip covering slides n..to (0 = hook). Usually the whole reel is one clip; the browser finds each slide's part from the pauses. */
export interface Narration { n: number; to: number; lines: string[]; voice: string; path: string }
export interface CarouselReel {
  voice: string;
  video_prompt: string;
  /** What the voice says over each slide (0 = hook): presenter-style, written by Claude, editable. */
  script: string[];
  video_model?: string;
  /** Gateway job while the hook video is being made. */
  video_job?: { operation: unknown; model: string; prompt: string; started: string } | null;
  video?: { path: string; prompt: string; model: string } | null;
  video_error?: string;
  narration: Narration[];
  narration_error?: string;
  export?: { path: string; type: string; made: string } | null;
  saved_at?: string;
  /** Server-side render job (lib/reelJob.ts): waits for the hook video, renders with ffmpeg, saves to the library. */
  render?: ReelRender | null;
}
export interface ReelRender {
  state: "waiting" | "rendering" | "done" | "error";
  stage?: string;
  use_video: boolean;
  used_photo?: boolean;
  error?: string;
  started: string;
  /** Last sign of life from the worker; a stale one gets restarted. */
  beat: string;
}

// ---------------------------------------------------------------- voices

export interface Voice { id: string; label: string; model: string; voice: string; usdPerChar: number }
export const VOICES: Voice[] = [
  { id: "eleven-charlie", label: "Charlie · Australian male, relaxed (ElevenLabs)", model: "elevenlabs/eleven-v3", voice: "IKne3meq5aSn9XLyUdCD", usdPerChar: 0.00008 },
  { id: "eleven-george", label: "George · British male, warm (ElevenLabs)", model: "elevenlabs/eleven-v3", voice: "JBFqnCBsd6RMkjVDRZzb", usdPerChar: 0.00008 },
  { id: "eleven-rachel", label: "Rachel · American female, calm (ElevenLabs)", model: "elevenlabs/eleven-v3", voice: "21m00Tcm4TlvDq8ikWAM", usdPerChar: 0.00008 },
  { id: "openai-onyx", label: "Onyx · deep male (OpenAI)", model: "openai/tts-1-hd", voice: "onyx", usdPerChar: 0.00003 },
  { id: "openai-echo", label: "Echo · male (OpenAI)", model: "openai/tts-1-hd", voice: "echo", usdPerChar: 0.00003 },
  { id: "openai-fable", label: "Fable · British, storyteller (OpenAI)", model: "openai/tts-1-hd", voice: "fable", usdPerChar: 0.00003 },
  { id: "openai-nova", label: "Nova · bright female (OpenAI)", model: "openai/tts-1-hd", voice: "nova", usdPerChar: 0.00003 },
  { id: "openai-shimmer", label: "Shimmer · soft female (OpenAI)", model: "openai/tts-1-hd", voice: "shimmer", usdPerChar: 0.00003 },
  { id: "openai-alloy", label: "Alloy · neutral (OpenAI)", model: "openai/tts-1-hd", voice: "alloy", usdPerChar: 0.00003 },
];
export const DEFAULT_VOICE = "eleven-charlie";
export const voiceFor = (id: string) => VOICES.find((v) => v.id === id) ?? VOICES[0];

/** The slide text itself, as a fallback voiceover: 0 = hook, then each slide. */
export function narrationLines(c: Carousel): string[] {
  const end = (t: string) => { const x = t.trim().replace(/\s*[→←↓↑]+\s*/g, " ").trim(); return !x ? "" : /[.!?…:]$/.test(x) ? x : `${x}.`; };
  return [
    [end(c.hook.title), end(c.hook.sub)].filter(Boolean).join(" "),
    ...c.slides.map((s) => [end(s.heading), end(s.body)].filter(Boolean).join(" ")),
  ];
}

const gw = async (spec: Record<string, string>) => ({
  Authorization: `Bearer ${await gatewayToken()}`,
  "ai-gateway-protocol-version": "0.0.1",
  "Content-Type": "application/json",
  ...spec,
});

const mediaPath = (id: string, tag: string, ext: string) => `studio/carousels/media/${id}-${Date.now().toString(36)}${tag}.${ext}`;

/** Most characters sent in one voice request (models cap a request at a few thousand). */
const MAX_CHARS = 2500;

const elevenKey = () => process.env.ELEVENLABS_API_KEY;
const openaiKey = () => process.env.OPENAI_API_KEY;

/** The voice request: straight to ElevenLabs or OpenAI when their key is set (no gateway rate limit), else through AI Gateway. */
async function voiceRequest(v: Voice, text: string): Promise<{ send: () => Promise<Response>; read: (r: Response) => Promise<Buffer> }> {
  const bytes = async (r: Response) => Buffer.from(await r.arrayBuffer());
  if (v.model.startsWith("elevenlabs/") && elevenKey()) {
    const model_id = v.model.replace("elevenlabs/", "").replace(/-/g, "_"); // eleven-v3 → eleven_v3
    return {
      send: () => fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.voice}?output_format=mp3_44100_128`, {
        method: "POST", headers: { "xi-api-key": elevenKey()!, "Content-Type": "application/json", accept: "audio/mpeg" },
        body: JSON.stringify({ text, model_id }),
      }),
      read: bytes,
    };
  }
  if (v.model.startsWith("openai/") && openaiKey()) {
    return {
      send: () => fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST", headers: { Authorization: `Bearer ${openaiKey()}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: v.model.replace("openai/", ""), voice: v.voice, input: text, response_format: "mp3" }),
      }),
      read: bytes,
    };
  }
  const headers = await gw({ "ai-speech-model-specification-version": "4", "ai-model-id": v.model });
  return {
    send: () => fetch("https://ai-gateway.vercel.sh/v4/ai/speech-model", { method: "POST", headers, body: JSON.stringify({ text, voice: v.voice, outputFormat: "mp3" }) }),
    read: async (r) => {
      const audio = String((await r.json()).audio ?? "");
      return audio.startsWith("http") ? Buffer.from(await (await fetch(audio)).arrayBuffer()) : Buffer.from(audio.replace(/^data:[^,]+,/, ""), "base64");
    },
  };
}

/** One voice clip (MP3) for slides n..to; stored privately, cost logged. */
async function speak(c: Carousel, n: number, lines: string[], v: Voice): Promise<Narration> {
  // A blank line between slides makes the voice pause there, which is how the browser finds where each slide starts.
  const text = lines.join("\n\n");
  const { send, read } = await voiceRequest(v, text);
  let res = await send();
  if (res.status === 429) { // rate limited: wait as asked (up to 60 s) and try once more
    const wait = Math.min(60, Number(res.headers.get("retry-after")) || Number(/after (\d+)s/.exec(await res.text())?.[1]) || 30);
    await new Promise((r) => setTimeout(r, wait * 1000));
    res = await send();
  }
  if (!res.ok) throw new Error(`${v.model}: ${res.status} ${gatewayMessage(await res.text())}`);
  const buf = await read(res);
  if (buf.length < 200) throw new Error(`${v.model}: no audio came back.`);
  const path = mediaPath(c.id, `v${n}`, "mp3");
  await writeBlob(path, buf, "audio/mpeg");
  await logCost("content", { usd: text.length * v.usdPerChar, model: v.model, what: "Reel voiceover", estimated: true });
  return { n, to: n + lines.length - 1, lines, voice: v.id, path };
}

/** Records the voiceover in as few requests as possible (normally one for the whole reel); reuses the clip if nothing changed. */
export async function makeNarration(c: Carousel, voiceId: string, script: string[], old: Narration[]): Promise<Narration[]> {
  const v = voiceFor(voiceId);
  const lines = narrationLines(c).map((p, i) => script[i]?.trim() || p);
  // Group slides into requests under the length cap.
  const groups: number[][] = [];
  let cur: number[] = [], len = 0;
  lines.forEach((l, i) => {
    if (cur.length && len + l.length + 2 > MAX_CHARS) { groups.push(cur); cur = []; len = 0; }
    cur.push(i); len += l.length + 2;
  });
  if (cur.length) groups.push(cur);
  const out: Narration[] = [];
  for (const g of groups) { // one after another, so a rate limit is never hit by our own parallel requests
    const ls = g.map((i) => lines[i]);
    const prev = old.find((x) => x.n === g[0] && x.voice === v.id && Array.isArray(x.lines) && JSON.stringify(x.lines) === JSON.stringify(ls));
    out.push(prev ?? await speak(c, g[0], ls, v));
  }
  return out;
}

// ---------------------------------------------------------------- hook video

interface VideoModel { id: string; usdPerSec: number; options: Record<string, unknown> }
const VIDEO_MODELS: VideoModel[] = [
  { id: "spacexai/grok-imagine-video-1.5-lite", usdPerSec: 0.03, options: { providerOptions: { xai: { resolution: "720p" } } } },
  { id: "alibaba/wan-v3.0-video", usdPerSec: 0.1, options: { resolution: "1280x720", providerOptions: { alibaba: { promptExtend: true, watermark: false } } } },
  { id: "minimax/minimax-h3-max", usdPerSec: 0.08, options: { providerOptions: { minimax: { resolution: "768P", aigcWatermark: false } } } },
];
const videoModels = () => {
  const want = process.env.STUDIO_VIDEO_MODEL;
  const first = want ? VIDEO_MODELS.find((m) => m.id === want) ?? { id: want, usdPerSec: 0.1, options: {} } : null;
  return first ? [first, ...VIDEO_MODELS.filter((m) => m.id !== first.id)] : VIDEO_MODELS;
};
const videoModel = (id: string) => VIDEO_MODELS.find((m) => m.id === id) ?? FAL_MODELS.find((m) => m.id === id) ?? { id, usdPerSec: 0.1, options: {} };

const videoBody = (m: VideoModel, prompt: string) => JSON.stringify({
  prompt: `${prompt}\n\nVertical 9:16. No on-screen text, captions, letters, logos or watermarks.`,
  n: 1, aspectRatio: "9:16", duration: HOOK_SECONDS, generateAudio: false, ...m.options,
});

/** Pulls a readable message out of a gateway error body. */
function gatewayMessage(body: string) {
  try {
    const j = JSON.parse(body);
    const d = j.detail;
    return String(j.error?.message ?? j.message ?? (typeof d === "string" ? d : d?.message ?? (d ? JSON.stringify(d) : body))).slice(0, 300);
  } catch { return body.slice(0, 300); }
}

// fal.ai (used when FAL_API_KEY is set): cheap text-to-video through fal's queue. Price per second as listed by fal.
interface FalModel { id: string; usdPerSec: number; body: (prompt: string) => Record<string, unknown> }
const FAL_MODELS: FalModel[] = [
  // MiniMax H3 Max Turbo, 768p: $0.04/s → $0.20 for 5 s.
  { id: "minimax/h3-max-turbo/text-to-video", usdPerSec: 0.04, body: (prompt) => ({ prompt, duration: HOOK_SECONDS, resolution: "768P", aspect_ratio: "9:16", prompt_expansion_mode: "balanced" }) },
  // PixVerse V6, 540p, no audio: $0.035/s → $0.175 for 5 s.
  { id: "fal-ai/pixverse/v6/text-to-video", usdPerSec: 0.035, body: (prompt) => ({ prompt, duration: HOOK_SECONDS, resolution: "540p", aspect_ratio: "9:16", generate_audio_switch: false, negative_prompt: "text, letters, captions, logos, watermark, blurry, distorted body" }) },
];
const falKey = () => process.env.FAL_API_KEY || process.env.FAL_KEY;
const falModels = () => {
  const want = process.env.STUDIO_VIDEO_MODEL;
  const first = want ? FAL_MODELS.find((m) => m.id === want) : undefined;
  return first ? [first, ...FAL_MODELS.filter((m) => m !== first)] : FAL_MODELS;
};
const falHeaders = () => ({ Authorization: `Key ${falKey()}`, "Content-Type": "application/json" });
const videoPrompt = (prompt: string) => `${prompt}\n\nVertical 9:16. No on-screen text, captions, letters, logos or watermarks.`;

async function startFal(prompt: string) {
  const errors: string[] = [];
  for (const m of falModels()) {
    const res = await fetch(`https://queue.fal.run/${m.id}`, { method: "POST", headers: falHeaders(), body: JSON.stringify(m.body(videoPrompt(prompt))) });
    if (res.ok) {
      const j = await res.json();
      if (j.status_url && j.response_url) return { operation: { provider: "fal", status_url: j.status_url, response_url: j.response_url, request_id: j.request_id }, model: m.id };
      errors.push(`${m.id}: no job came back`);
      continue;
    }
    errors.push(`fal ${m.id}: ${res.status} ${gatewayMessage(await res.text())}`);
  }
  throw new Error(errors.join(" · "));
}

async function checkFal(op: { status_url: string; response_url: string }, model: string): Promise<Buffer | null> {
  const st = await fetch(op.status_url, { headers: falHeaders() });
  if (!st.ok) throw new Error(`fal ${model}: ${st.status} ${gatewayMessage(await st.text())}`);
  const s = await st.json();
  if (s.status !== "COMPLETED") return null;
  if (s.error) throw new Error(`fal ${model}: ${String(s.error).slice(0, 300)}`);
  const res = await fetch(op.response_url, { headers: falHeaders() });
  if (!res.ok) throw new Error(`fal ${model}: ${res.status} ${gatewayMessage(await res.text())}`);
  const url = (await res.json())?.video?.url;
  if (!url) throw new Error(`fal ${model}: no video in the result`);
  const v = await fetch(url);
  if (!v.ok) throw new Error(`fal ${model}: video download failed (${v.status})`);
  return Buffer.from(await v.arrayBuffer());
}

/** Starts the 5-second hook video as a job: on fal.ai when FAL_API_KEY is set, else on AI Gateway; tries the next model if one is refused. */
export async function startHookVideo(prompt: string): Promise<{ operation: unknown; model: string } | { video: Buffer; model: string }> {
  if (falKey()) return startFal(prompt);
  const errors: string[] = [];
  for (const m of videoModels()) {
    const headers = await gw({ "ai-video-model-specification-version": "4", "ai-model-id": m.id });
    const res = await fetch("https://ai-gateway.vercel.sh/v4/ai/video-model/start", { method: "POST", headers, body: videoBody(m, prompt) });
    if (res.ok) {
      const j = await res.json();
      return { operation: j.operation, model: m.id };
    }
    // No job support for this model: make it in one go (can take a few minutes).
    if (res.status === 404 || res.status === 405 || res.status === 501) {
      try { return { video: await videoInOneGo(m, prompt, headers), model: m.id }; } catch (e: any) { errors.push(`${m.id}: ${e.message}`); continue; }
    }
    errors.push(`${m.id}: ${res.status} ${gatewayMessage(await res.text())}`);
  }
  throw new Error(errors.join(" · "));
}

async function videoInOneGo(m: VideoModel, prompt: string, headers: Record<string, string>): Promise<Buffer> {
  const res = await fetch("https://ai-gateway.vercel.sh/v4/ai/video-model", { method: "POST", headers: { ...headers, accept: "text/event-stream" }, body: videoBody(m, prompt) });
  if (!res.ok) throw new Error(`${res.status} ${gatewayMessage(await res.text())}`);
  const text = await res.text();
  const data = text.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).find((l) => l && l !== "[DONE]");
  if (!data) throw new Error("no video came back");
  const ev = JSON.parse(data);
  if (ev.type === "error") throw new Error(ev.message);
  return videoBytes(ev.videos);
}

async function videoBytes(videos: any[]): Promise<Buffer> {
  const v = videos?.[0];
  if (v?.type === "base64") return Buffer.from(v.data, "base64");
  if (v?.type === "url") {
    const r = await fetch(v.url);
    if (!r.ok) throw new Error(`video download failed (${r.status})`);
    return Buffer.from(await r.arrayBuffer());
  }
  throw new Error("the video service returned no downloadable video");
}

export async function saveHookVideo(c: Carousel, video: Buffer, model: string, prompt: string) {
  const path = mediaPath(c.id, "h", "mp4");
  await writeBlob(path, video, "video/mp4");
  const m = videoModel(model);
  await logCost("content", { usd: HOOK_SECONDS * m.usdPerSec, model, what: "Hook video", estimated: true });
  return { path, prompt, model };
}

/** Checks the job. Returns the video once done, null while it's still being made. */
export async function checkHookVideo(job: { operation: unknown; model: string }): Promise<Buffer | null> {
  const op = job.operation as any;
  if (op?.provider === "fal") return checkFal(op, job.model);
  const res = await fetch("https://ai-gateway.vercel.sh/v4/ai/video-model/status", {
    method: "POST",
    headers: await gw({ "ai-video-model-specification-version": "4", "ai-model-id": job.model }),
    body: JSON.stringify({ operation: job.operation }),
  });
  if (!res.ok) throw new Error(`${job.model}: ${res.status} ${gatewayMessage(await res.text())}`);
  const j = await res.json();
  if (j.status === "completed") return videoBytes(j.videos);
  if (j.status === "error") throw new Error(`${job.model}: ${String(j.error).slice(0, 300)}`);
  if (j.status === "cancelled") throw new Error(`${job.model}: the video job was cancelled.`);
  return null;
}

// ---------------------------------------------------------------- Claude: hook video prompt + spoken voiceover

const PLAN_SCHEMA = {
  type: "object", additionalProperties: false, required: ["video_prompt", "script"],
  properties: { video_prompt: { type: "string" }, script: { type: "array", items: { type: "string" } } },
};

/** Claude writes the 5-second hook video prompt and a presenter-style voiceover: one line per slide (0 = hook). */
export async function writeReelPlan(c: Carousel): Promise<{ video_prompt: string; script: string[] }> {
  const fallback = { video_prompt: `${c.image_prompt || c.topic}. Slow cinematic push-in, natural light, shallow depth of field, realistic motion.`, script: narrationLines(c) };
  if (!process.env.ANTHROPIC_API_KEY) return fallback;
  const client = new Anthropic();
  const msg: any = await client.beta.messages.stream({
    model: process.env.ANTHROPIC_STUDIO_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: PLAN_SCHEMA } },
    system: `You turn an Instagram carousel by Tasmanian Sports Performance (TSP), a strength and conditioning testing and coaching service in Tasmania, into a short narrated reel. Each slide is shown on screen while a voice talks over it. You write two things.

1. "video_prompt": a prompt for a text-to-video model for the first ${HOOK_SECONDS} seconds (the hook slide's background; the hook headline is laid over it, so the clip must grab attention without words). 40–90 words: one continuous shot, one clear subject and action that shows the idea of the hook, realistic athletic movement, camera movement (e.g. slow push-in, tracking, low angle), lighting and mood. Keep the upper and lower thirds fairly calm and dark so white text stays readable. Photorealistic. Adults only, no faces in close-up, no brand logos, no text, letters or numbers anywhere in the frame.

2. "script": the voiceover, exactly one entry per slide in order (entry 0 = the hook slide, then one per text slide). Speak like a good coach presenting slides: talk about each slide's point in your own words, never read the slide out word for word, but stay on that slide's point so what's heard matches what's on screen. Natural spoken Australian English, first person ("we at TSP", "I"), short sentences, contractions, no jargon without a quick explanation, no headings or symbols, no emoji, numbers written as they're said. Keep the facts and numbers on the slides exactly; add no new claims or numbers and no medical advice.
- Entry 0: 8–14 words that hook the viewer in under ${HOOK_SECONDS} seconds; no greeting.
- Each text slide: 18–45 words (about 6–14 seconds), linking naturally from the slide before.
- The last entry ends with a short call to action (save this, follow, or book a test with TSP).
Reply with JSON only.`,
    messages: [{ role: "user", content: `Audience: ${scopeLabel(c.scope)}\nTopic: ${c.topic}\n\nSlide 0 (hook): ${c.hook.title} / ${c.hook.sub}\nHook photo prompt (for the look): ${c.image_prompt}\n\n${c.slides.map((s, i) => `Slide ${i + 1}: ${s.heading}\n${s.body}`).join("\n\n")}\n\nWrite ${c.slides.length + 1} script entries.` }],
  } as any).finalMessage();
  await logClaude("content", "Reel voiceover script + video prompt", msg);
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") return fallback;
  try {
    const j = JSON.parse(msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join(""));
    const lines: string[] = (j.script ?? []).map((x: unknown) => String(x ?? "").trim());
    const script = fallback.script.map((f, i) => lines[i] || f); // one per slide; fill any gap with the slide text
    return { video_prompt: String(j.video_prompt ?? "").trim() || fallback.video_prompt, script };
  } catch { return fallback; }
}
