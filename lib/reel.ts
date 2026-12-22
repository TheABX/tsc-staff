// Creative Studio · Instagram · Info Reel (Founder led).
// 1. Claude writes a talking-to-camera script from the philosophy, with a suggested visual for some lines.
// 2. Staff film it and upload the video. The browser pulls out the audio (16 kHz WAV) and the server transcribes it
//    (AI Gateway speech-to-text) to get timings.
// 3. Claude places overlays on the real timings: study cards, simple charts and the odd AI illustration, only where they help.
// 4. Staff adjust them on the timeline (or prompt changes), the browser renders the final MP4, and it can be saved to the library.
import Anthropic from "@anthropic-ai/sdk";
import { logClaude, logCost } from "@/lib/costs";
import { SOURCES } from "@/lib/philosophy";
import { context } from "@/lib/program";
import type { Hook, HookIdeas } from "@/lib/hookStyles";
import { gatewayToken, scopeLabel } from "@/lib/studio";

export const REEL_CATEGORY = "info-reel-founder";
export const REEL_CATEGORY_LABEL = "Info Reel (Founder Led)";

export const LENGTHS = {
  short: { label: "Short · about 20–30 s", words: "55–75", seconds: 25 },
  medium: { label: "Medium · about 40–50 s", words: "100–125", seconds: 45 },
  long: { label: "Long · about 60–75 s", words: "150–185", seconds: 70 },
} as const;
export type ReelLength = keyof typeof LENGTHS;

export type VisualKind = "none" | "study" | "chart" | "illustration";
export interface Chart { type: "bar" | "line"; title: string; unit: string; labels: string[]; values: number[] }
export interface Beat {
  text: string;
  visual: { kind: VisualKind; source_id: string; finding: string; chart: Chart; image_prompt: string; why: string };
}
export interface Segment { start: number; end: number; text: string }
export type OverlayKind = "study" | "chart" | "illustration" | "text";
export type OverlayPos = "top" | "middle" | "full";
export interface Overlay {
  id: string;
  start: number; // seconds into the video
  end: number;
  kind: OverlayKind;
  position: OverlayPos;
  source_id: string; // study
  finding: string; // study: the finding in plain words; text: the words shown
  chart: Chart; // chart
  image_prompt: string; // illustration
  image: string | null; // blob path of the illustration
  image_error?: string;
  why: string;
}
export interface Reel {
  id: string;
  created: string;
  updated: string;
  scope: string;
  topic: string;
  angle: string;
  length: ReelLength;
  title: string;
  beats: Beat[];
  caption: string;
  hashtags: string[];
  evidence: string[];
  written_by: "claude";
  video: { path: string; name: string; type: string; duration: number; width: number; height: number } | null;
  audio: string | null;
  transcript: { text: string; segments: Segment[]; model: string } | null;
  overlays: Overlay[];
  hook?: Hook | null; // shown from the first frame, over everything else
  hook_ideas?: HookIdeas | null; // Claude's wording for every hook style
  export: { path: string; type: string; made: string } | null;
  saved_at?: string;
}

export const scriptText = (r: Pick<Reel, "beats">) => r.beats.map((b) => b.text.trim()).filter(Boolean).join(" ");
export const newOverlayId = () => Math.random().toString(36).slice(2, 10);
export const blankChart = (): Chart => ({ type: "bar", title: "", unit: "", labels: [], values: [] });

// ---------------------------------------------------------------- schemas

export const str = { type: "string" } as const;
const num = { type: "number" } as const;
export const arr = (items: object) => ({ type: "array", items });
export const obj = (properties: Record<string, object>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const CHART = obj({ type: { type: "string", enum: ["bar", "line"] }, title: str, unit: str, labels: arr(str), values: arr(num) });
const VISUAL = obj({ kind: { type: "string", enum: ["none", "study", "chart", "illustration"] }, source_id: str, finding: str, chart: CHART, image_prompt: str, why: str });
const SCRIPT = obj({ title: str, beats: arr(obj({ text: str, visual: VISUAL })), caption: str, hashtags: arr(str), evidence: arr(str) });
const OVERLAY = obj({
  start: num, end: num,
  kind: { type: "string", enum: ["study", "chart", "illustration", "text"] },
  position: { type: "string", enum: ["top", "middle", "full"] },
  source_id: str, finding: str, chart: CHART, image_prompt: str, why: str,
});
const PLACEMENT = obj({ overlays: arr(OVERLAY) });

// ---------------------------------------------------------------- Claude

const VISUAL_RULES = `Visuals are optional overlays shown over the founder's talking-head video. Use them only where they genuinely help the viewer, never on every line:
- "study": a card showing a study from <source_ids> (title, authors, year, journal) with its finding in at most 18 plain words. Use it when the line cites research or a number that comes from a specific study. source_id must be an id from <source_ids>.
- "chart": a very simple bar or line chart (2–5 labels) of numbers that are actually stated in the philosophy or that study. Never invent or estimate numbers; if the numbers aren't in the material, don't make a chart. title at most 8 words; unit e.g. "%", "kg", "cm/yr" (or empty).
- "illustration": an AI-made picture for an idea that is hard to picture (a movement, a body process, a training scene). image_prompt describes a clean, simple, dark-background explanatory illustration or photo with no text, letters or numbers; adults only.
- "none": no visual. Most lines are "none".
For kinds that don't apply, use empty strings, and for chart use {"type":"bar","title":"","unit":"","labels":[],"values":[]}.`;

const SCRIPT_INSTRUCTIONS = `You write scripts for "Info Reels" for Tasmanian Sports Performance (TSP), a strength and conditioning testing and coaching service in Tasmania. The founder films himself talking straight to camera; the script is what he says. TSP's philosophy is given above and is the only source of truth for the content.

Write for the ear and for Instagram:
- The first line is the hook: at most 12 words that stop the scroll (a surprising fact, a myth to bust or a clear promise). No "Hey guys", no greeting.
- Then the idea, explained simply, with one or two real numbers from the philosophy where they help (rounded, in plain words). One idea per line. Short, spoken sentences in first person ("I", "we at TSP"); Australian English; no jargon without a quick explanation.
- End with a concrete takeaway (what to do this week) and a short call to action (follow for more, save this, or book a test with TSP).
- Hit the requested word count. Split the script into beats of one or two sentences each.
- Stay faithful to the philosophy, including its caution where evidence is weak. No medical advice. Don't read out study authors; the on-screen study card shows them.

${VISUAL_RULES}
Plan visuals on at most one beat in three, and at most one illustration per 30 seconds.

Also write: "title" (a short internal name for the reel), "caption" (60–150 words expanding on the reel and ending with a question; at most 3 emoji), "hashtags" (8–15, no #), "evidence" (2–5 source ids from <source_ids> that support the script). Reply with JSON matching the schema only.`;

const PLACE_INSTRUCTIONS = `You place on-screen overlays on a founder-led Instagram reel for Tasmanian Sports Performance (TSP). You get the script with its planned visuals, and the transcript of the video that was actually filmed, with timings in seconds. The founder may have ad-libbed, so follow the transcript, not the script.

Place each worthwhile visual where its point is actually spoken:
- start when the relevant words begin (you may lead by up to 0.3 s); show it for 2.5–6 seconds; end before the next overlay starts (no overlaps).
- Keep the first 2 seconds clear (the hook is the founder's face) and the last 2 seconds clear.
- Drop planned visuals whose point wasn't said. You may add one if the transcript clearly cites a study or a number not planned for. Fewer, well-timed overlays are better than many: at most one per 8 seconds of video.
- position: "top" (card over the upper part of the frame, the default for study and chart cards), "middle", or "full" (covers the frame; only for illustrations that need room).
- Never invent numbers; charts only use numbers stated in the philosophy or the cited study.

${VISUAL_RULES}
Reply with JSON matching the schema only.`;

export async function ask(kind: string, schema: object, system: { type: "text"; text: string; cache_control?: object }[], user: string, effort: "low" | "medium") {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set.");
  const client = new Anthropic();
  const stream = client.beta.messages.stream({
    model: process.env.ANTHROPIC_STUDIO_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort, format: { type: "json_schema", schema } },
    system,
    messages: [{ role: "user", content: user }],
  } as any);
  const msg: any = await stream.finalMessage();
  await logClaude("content", kind, msg);
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") throw new Error(`Claude stopped early (${msg.stop_reason}).`);
  return JSON.parse(msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join(""));
}

export const sys = (scope: string, instructions: string) => [
  { type: "text" as const, text: context(scope === "general" ? null : scope), cache_control: { type: "ephemeral" } },
  { type: "text" as const, text: instructions },
];

const ids = () => new Set(SOURCES.map((s) => s.id));
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function cleanChart(c: any): Chart {
  const labels = Array.isArray(c?.labels) ? c.labels.map(s).slice(0, 6) : [];
  const values = Array.isArray(c?.values) ? c.values.map(Number).filter((n: number) => Number.isFinite(n)).slice(0, labels.length) : [];
  return { type: c?.type === "line" ? "line" : "bar", title: s(c?.title), unit: s(c?.unit), labels: labels.slice(0, values.length), values };
}

function cleanScript(p: any) {
  const known = ids();
  return {
    title: s(p.title),
    beats: (p.beats ?? []).map((b: any): Beat => ({
      text: s(b.text),
      visual: {
        kind: ["study", "chart", "illustration"].includes(b.visual?.kind) ? b.visual.kind : "none",
        source_id: known.has(s(b.visual?.source_id)) ? s(b.visual?.source_id) : "",
        finding: s(b.visual?.finding), chart: cleanChart(b.visual?.chart), image_prompt: s(b.visual?.image_prompt), why: s(b.visual?.why),
      },
    })).filter((b: Beat) => b.text),
    caption: s(p.caption),
    hashtags: (p.hashtags ?? []).map((h: unknown) => s(h).replace(/^#/, "").replace(/\s+/g, "")).filter(Boolean).slice(0, 20),
    evidence: (p.evidence ?? []).map(s).filter((id: string) => known.has(id)),
  };
}

export function cleanOverlay(o: any, prev?: Overlay): Overlay {
  const known = ids();
  const kind: OverlayKind = ["study", "chart", "illustration", "text"].includes(o?.kind) ? o.kind : "text";
  const start = Math.max(0, Number(o?.start) || 0);
  return {
    id: prev?.id ?? newOverlayId(),
    start, end: Math.max(start + 0.5, Number(o?.end) || start + 4),
    kind,
    position: ["top", "middle", "full"].includes(o?.position) ? o.position : "top",
    source_id: known.has(s(o?.source_id)) ? s(o?.source_id) : "",
    finding: s(o?.finding),
    chart: cleanChart(o?.chart),
    image_prompt: s(o?.image_prompt),
    image: kind === "illustration" && prev?.kind === "illustration" && prev.image_prompt === s(o?.image_prompt) ? prev.image : null,
    why: s(o?.why),
  };
}

export async function writeScript(scope: string, topic: string, angle: string, length: ReelLength) {
  const L = LENGTHS[length];
  const p = await ask("Reel script", SCRIPT, sys(scope, SCRIPT_INSTRUCTIONS),
    `Audience: ${scope === "general" ? "athletes from any sport, their parents and coaches" : `${scopeLabel(scope)} athletes, their parents and coaches`}.\nTopic: ${topic}\nLength: ${L.words} words spoken (about ${L.seconds} seconds).${angle ? `\nStaff notes on the angle: ${angle}` : ""}`, "medium");
  return cleanScript(p);
}

export async function reviseScript(r: Reel, instruction: string) {
  const L = LENGTHS[r.length];
  const p = await ask("Reel script revision", SCRIPT, sys(r.scope, SCRIPT_INSTRUCTIONS),
    `Here is the current script (JSON):\n${JSON.stringify({ title: r.title, beats: r.beats, caption: r.caption, hashtags: r.hashtags, evidence: r.evidence })}\n\nRevise it following this instruction from staff: ${instruction}\nKeep everything else that works. Target length unless the instruction says otherwise: ${L.words} words.`, "medium");
  return cleanScript(p);
}

const timed = (segs: Segment[]) => segs.map((g) => `[${g.start.toFixed(1)}–${g.end.toFixed(1)}] ${g.text}`).join("\n");

export async function placeOverlays(r: Reel): Promise<Overlay[]> {
  if (!r.transcript || !r.video) throw new Error("Upload the video first.");
  const p = await ask("Reel overlay placement", PLACEMENT, sys(r.scope, PLACE_INSTRUCTIONS),
    `Video length: ${r.video.duration.toFixed(1)} s.${r.hook ? ` A hook graphic covers the first ${r.hook.seconds} s: start no overlay before it ends.` : ""}\n\nScript with planned visuals (JSON):\n${JSON.stringify(r.beats)}\n\nTranscript of the filmed video (${r.transcript.model}):\n${timed(r.transcript.segments)}`, "medium");
  return tidy((p.overlays ?? []).map((o: any) => cleanOverlay(o)), r.video.duration);
}

/** Changes one overlay (or makes a new one at a time) from a staff prompt. */
export async function reviseOverlay(r: Reel, o: Overlay | null, at: number, instruction: string): Promise<Overlay> {
  const near = (r.transcript?.segments ?? []).filter((g) => g.end >= (o?.start ?? at) - 8 && g.start <= (o?.end ?? at) + 8);
  const p = await ask("Reel overlay change", OVERLAY, sys(r.scope, PLACE_INSTRUCTIONS),
    `${o ? `Current overlay (JSON):\n${JSON.stringify({ ...o, id: undefined, image: undefined })}` : `Make a new overlay starting at about ${at.toFixed(1)} s.`}\n\nWhat is being said around it:\n${timed(near) || "(no transcript)"}\n\nStaff instruction: ${instruction}\nReturn the single overlay.`, "low");
  return cleanOverlay(p, o ?? undefined);
}

/** Sorts, clamps to the video and removes overlaps. */
export function tidy(list: Overlay[], duration: number): Overlay[] {
  const out = [...list].sort((a, b) => a.start - b.start).map((o) => ({ ...o, start: Math.min(o.start, Math.max(0, duration - 0.5)), end: Math.min(o.end, duration) }));
  for (let i = 1; i < out.length; i++) if (out[i].start < out[i - 1].end) out[i - 1].end = Math.max(out[i - 1].start + 0.5, out[i].start);
  return out.filter((o) => o.end > o.start);
}

// ---------------------------------------------------------------- speech to text (AI Gateway)

const STT_USD_PER_SEC: Record<string, number> = { "openai/whisper-1": 0.0001, "openai/gpt-transcribe": 0.000075, "elevenlabs/scribe-v2": 0.000061112 };

/** Transcribes the WAV pulled out of the video. Falls back to timings spread evenly over the script. */
/** Straight to OpenAI (used first when OPENAI_API_KEY is set; the gateway's free tier refuses transcription). */
async function openaiTranscribe(wav: Buffer, duration: number): Promise<{ text: string; segments: Segment[]; model: string } | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key || !wav.length) return null;
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(wav)], { type: "audio/wav" }), "audio.wav");
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "segment");
  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form });
  if (!res.ok) { console.error("OpenAI transcription failed:", res.status, (await res.text()).slice(0, 300)); return null; }
  const j = await res.json();
  const secs = Number(j.duration) || duration;
  await logCost("content", { usd: secs * STT_USD_PER_SEC["openai/whisper-1"], model: "openai/whisper-1", what: "Video transcription" });
  const segments: Segment[] = (j.segments ?? [])
    .map((g: any) => ({ start: Number(g.start), end: Number(g.end), text: String(g.text ?? "").trim() }))
    .filter((g: Segment) => Number.isFinite(g.start) && Number.isFinite(g.end) && g.text);
  const text = String(j.text ?? "").trim();
  if (segments.length) return { text, segments, model: "openai/whisper-1" };
  if (text) return { ...evenly(text, duration), model: "openai/whisper-1, timings estimated" };
  return null;
}

export async function transcribe(wav: Buffer, duration: number, script: string): Promise<{ text: string; segments: Segment[]; model: string; error?: string }> {
  const model = process.env.STUDIO_TRANSCRIBE_MODEL || "openai/whisper-1";
  try {
    const direct = await openaiTranscribe(wav, duration).catch((e) => { console.error("OpenAI transcription failed:", e); return null; });
    if (direct) return direct;
    const res = await fetch("https://ai-gateway.vercel.sh/v4/ai/transcription-model", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await gatewayToken()}`,
        "ai-gateway-protocol-version": "0.0.1",
        "ai-transcription-model-specification-version": "4",
        "ai-model-id": model,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ audio: wav.toString("base64"), mediaType: "audio/wav", providerOptions: { openai: { timestampGranularities: ["segment"] } } }),
    });
    if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
    const j = await res.json();
    const secs = Number(j.durationInSeconds) || duration;
    await logCost("content", { usd: secs * (STT_USD_PER_SEC[model] ?? 0.0001), model, what: "Video transcription", estimated: !(model in STT_USD_PER_SEC) });
    const segments: Segment[] = (j.segments ?? [])
      .map((g: any) => ({ start: Number(g.startSecond ?? g.start), end: Number(g.endSecond ?? g.end), text: String(g.text ?? "").trim() }))
      .filter((g: Segment) => Number.isFinite(g.start) && Number.isFinite(g.end) && g.text);
    const text = String(j.text ?? "").trim();
    if (segments.length) return { text, segments, model };
    if (text) return { ...evenly(text, duration), model: `${model}, timings estimated` };
    throw new Error("no speech found");
  } catch (e: any) {
    console.error("Transcription failed, spreading the script over the video:", e);
    return { ...evenly(script, duration), model: "script spread evenly over the video (transcription unavailable)", error: String(e.message ?? e).slice(0, 300) };
  }
}

function evenly(text: string, duration: number): { text: string; segments: Segment[] } {
  const words = text.split(/\s+/).filter(Boolean);
  const per = duration / Math.max(1, words.length);
  const segments: Segment[] = [];
  for (let i = 0; i < words.length; i += 8) {
    segments.push({ start: +(i * per).toFixed(2), end: +(Math.min(words.length, i + 8) * per).toFixed(2), text: words.slice(i, i + 8).join(" ") });
  }
  return { text, segments };
}

/** Study details for a card. */
export function studyFor(id: string) {
  const x = SOURCES.find((q) => q.id === id);
  if (!x) return null;
  const authors = x.authors ? (x.authors.split(/,|;| and /).length > 2 ? `${x.authors.split(/,|;| and /)[0].trim()} et al.` : x.authors) : "";
  return { title: x.title ?? x.label, authors, year: x.year, journal: x.journal ?? "", type: x.type ?? "", pooled: x.studies_pooled, participants: x.participants_pooled };
}
