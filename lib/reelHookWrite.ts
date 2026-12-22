// Writes, changes and illustrates the hook of an Info Reel (styles in lib/hookStyles.ts). Server only.
import { HOOK_COLORS, HOOK_MAX, HOOK_MIN, HOOK_ORDER, HOOK_STYLES, isHookStyle, type Hook, type HookCopy, type HookIdeas } from "@/lib/hookStyles";
import { SOURCES } from "@/lib/philosophy";
import { arr, ask, obj, scriptText, str, sys, type Reel } from "@/lib/reel";
import { saveReelImage } from "@/lib/reelStore";
import { generateImage } from "@/lib/studio";

const COPY = { headline: str, sub: str, items: arr(str), source_id: str, image_prompt: str, image_prompt_b: str };
const STYLE = { type: "string", enum: HOOK_ORDER };
const IDEAS = obj({ hooks: arr(obj({ style: STYLE, ...COPY, why: str })), best: arr(STYLE) });
const ONE = obj({ style: STYLE, ...COPY });

const INSTRUCTIONS = `You write the on-screen hook for a founder-led Instagram reel by Tasmanian Sports Performance (TSP). The hook is laid over the first 2–4 seconds of the founder talking to camera and decides whether people keep watching. Many watch with the sound off, so it must make sense on its own.

Rules for every hook:
- 4–7 words in the headline is the target, 10 is the limit. Plain words a 15-year-old athlete or a parent gets at once. Australian English. No emoji, no hashtags, no full stop at the end.
- It must fit what is said in the first seconds of the video and what the video actually delivers. Don't promise anything the video doesn't cover.
- Stay faithful to the philosophy, including its caution. Never invent or stretch a number or a finding. No medical claims, no fear about children.
- Put *asterisks* around the one or two words to colour in.
- Make the hooks different from each other: vary the angle (curiosity, mistake, proof, benefit), not only the layout.

The styles and their fields:
${HOOK_ORDER.map((k) => {
  const s = HOOK_STYLES[k];
  return `- "${k}" (${s.label}): ${s.use} headline = ${s.headline}${s.sub ? `; sub = ${s.sub}, at most 9 words` : ""}${s.items ? `; items = ${s.items.label}, at most ${s.items.max}, 1–4 words each` : ""}${s.study ? "; source_id = the study, an id from <source_ids>; the card prints the study's title itself" : ""}${s.images ? `; image_prompt = the picture${s.images === 2 ? " on the left, image_prompt_b = the picture on the right (same scene and framing, one clear difference)" : ""}` : ""}.`;
}).join("\n")}
For "stat" the headline is only the number with its unit ("3%", "2×", "13–15"), and it must be stated in the philosophy. For "list" the title carries the number of items and the last item is "?". For "myth" the headline is the myth as people say it, without the word "myth".
Picture prompts: one clear subject, close and dramatic, high contrast, readable in half a second at phone size, subject centred so it can be cropped; adults only; no text, letters, numbers or logos in the picture; nothing gory or injured.
Fields a style doesn't use: empty string or empty list.`;

const s = (v: unknown, max = 400) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const known = new Set(SOURCES.map((x) => x.id));

function cleanCopy(x: any): HookCopy {
  return {
    headline: s(x?.headline, 160), sub: s(x?.sub, 160),
    items: (Array.isArray(x?.items) ? x.items : []).map((i: unknown) => s(i, 60)).filter(Boolean).slice(0, 4),
    source_id: known.has(s(x?.source_id)) ? s(x?.source_id) : "",
    image_prompt: s(x?.image_prompt, 2000), image_prompt_b: s(x?.image_prompt_b, 2000),
  };
}

/** Checks a hook sent by the browser. Pictures must belong to this reel. */
export function cleanHook(x: any, r: Reel): Hook | null {
  if (!x || !isHookStyle(x.style)) return null;
  const mine = (p: unknown) => (typeof p === "string" && p.startsWith(`studio/reels/images/${r.id}-`) ? p : null);
  const secs = Math.max(HOOK_MIN, Math.min(HOOK_MAX, r.video?.duration || HOOK_MAX, Number(x.seconds) || HOOK_STYLES[x.style as Hook["style"]].seconds));
  return {
    style: x.style, ...cleanCopy(x), seconds: +secs.toFixed(2),
    position: ["top", "middle", "bottom"].includes(x.position) ? x.position : "top",
    color: Object.keys(HOOK_COLORS).includes(x.color) ? x.color : "orange",
    image: mine(x.image), image_b: mine(x.image_b),
  };
}

function brief(r: Reel) {
  const opening = (r.transcript?.segments ?? []).filter((g) => g.start < 8).map((g) => `[${g.start.toFixed(1)}–${g.end.toFixed(1)}] ${g.text}`).join("\n");
  return `Topic: ${r.topic}\nStudies cited: ${r.evidence.join(", ") || "none"}\n\nWhat is said first in the filmed video:\n${opening || "(not filmed yet)"}\n\nThe whole video:\n${r.transcript?.text || scriptText(r)}`;
}

/** One hook per style in this reel's own words, plus the styles that suit it best. */
export async function writeHooks(r: Reel): Promise<HookIdeas> {
  const p = await ask("Reel hooks", IDEAS, sys(r.scope, INSTRUCTIONS),
    `${brief(r)}\n\nWrite exactly one hook for each of the ${HOOK_ORDER.length} styles. In "best" list the 3 styles that suit this video most, strongest first; leave out any style that had to be forced. "why" is one short sentence for staff.`, "medium");
  const seen = new Set<string>();
  const list = (p.hooks ?? []).filter((x: any) => isHookStyle(x?.style) && s(x.headline) && !seen.has(x.style) && seen.add(x.style)).map((x: any) => ({ style: x.style, ...cleanCopy(x), why: s(x.why, 300) }));
  if (!list.length) throw new Error("Claude didn't return any hooks. Try again.");
  return { made: new Date().toISOString(), best: Array.from(new Set<Hook["style"]>((p.best ?? []).filter((k: unknown) => isHookStyle(k) && seen.has(k)))).slice(0, 3), list };
}

/** Rewrites the current hook from a staff instruction. Pictures stay unless their prompt changed. */
export async function reviseHook(r: Reel, h: Hook, instruction: string): Promise<Hook> {
  const { image, image_b, seconds, position, color, ...copy } = h;
  const p = await ask("Reel hook change", ONE, sys(r.scope, INSTRUCTIONS),
    `${brief(r)}\n\nCurrent hook (JSON):\n${JSON.stringify(copy)}\n\nStaff instruction: ${instruction}\nReturn the changed hook. Keep the style and the picture prompts word for word unless the instruction asks to change them.`, "low");
  const next = cleanCopy(p);
  return {
    style: isHookStyle(p.style) ? p.style : h.style, ...next, seconds, position, color,
    image: next.image_prompt === h.image_prompt ? image : null,
    image_b: next.image_prompt_b === h.image_prompt_b ? image_b : null,
  };
}

const LOOK = "Portrait framing with the subject centred and room around it. Photorealistic, dramatic light, high contrast.";
/** Makes one picture ("a" or "b") and returns its blob path. */
export async function hookPicture(r: Reel, slot: "a" | "b", prompt: string): Promise<string> {
  return saveReelImage(r.id, `hook${slot}`, await generateImage(prompt, LOOK, "Reel hook picture"));
}
