// Info Reel hooks: the styles staff can put over the first seconds of the video. No server code, so the browser can import it.
// Shared rules: on screen from the first frame, few words, clear of Instagram's own buttons (see lib/reelHook.tsx).

export type HookStyle = "headline" | "punch" | "question" | "stat" | "myth" | "stop" | "list" | "research" | "popin" | "split" | "photo" | "versus";
export type HookPos = "top" | "middle" | "bottom";
export type HookColor = "orange" | "yellow" | "green" | "blue";

/** The words and pictures of one hook. What each field means depends on the style (see HOOK_STYLES). */
export interface HookCopy {
  headline: string;
  sub: string;
  items: string[];
  source_id: string;
  image_prompt: string;
  image_prompt_b: string;
}
export interface Hook extends HookCopy {
  style: HookStyle;
  seconds: number; // shown from 0 to here
  position: HookPos;
  color: HookColor;
  image: string | null; // blob path
  image_b: string | null; // blob path, "versus" only
}
export interface HookIdea extends HookCopy { style: HookStyle; why: string }
export interface HookIdeas { made: string; best: HookStyle[]; list: HookIdea[] }

export interface HookStyleInfo {
  label: string;
  group: "text" | "image";
  use: string; // when to pick it (shown to staff and given to Claude)
  headline: string; // field label
  sub?: string;
  items?: { label: string; max: number };
  study?: boolean;
  images: 0 | 1 | 2;
  seconds: number; // default length
}

export const HOOK_STYLES: Record<HookStyle, HookStyleInfo> = {
  headline: { label: "Headline", group: "text", use: "Works for almost anything: says what the video is about in one glance.", headline: "Headline", sub: "Second line (optional)", images: 0, seconds: 3 },
  punch: { label: "Big words", group: "text", use: "A bold claim in very few words.", headline: "Words (2–5 is best)", images: 0, seconds: 2.5 },
  question: { label: "Question", group: "text", use: "Asks something the viewer wants answered.", headline: "Question", sub: "Label above it (optional)", images: 0, seconds: 3 },
  stat: { label: "Big number", group: "text", use: "Opens on one surprising, real number.", headline: "Number, e.g. 3%", sub: "What the number means", images: 0, seconds: 3 },
  myth: { label: "Myth buster", group: "text", use: "Crosses out something people believe.", headline: "The myth", sub: "The truth, or a tease of it", images: 0, seconds: 3.5 },
  stop: { label: "Stop / mistake", group: "text", use: "Calls out a common mistake.", headline: "What to stop doing", sub: "Second line (optional)", images: 0, seconds: 3 },
  list: { label: "List teaser", group: "text", use: "Promises a set number of tips and hides the last one.", headline: "List title", items: { label: "Items, one per line (? hides one)", max: 4 }, images: 0, seconds: 3.5 },
  research: { label: "Study highlight", group: "text", use: "Shows the real study with the finding highlighted.", headline: "Finding, in plain words", study: true, images: 0, seconds: 3.5 },
  popin: { label: "Picture card", group: "image", use: "Keeps your face on screen with a picture above it.", headline: "Headline", images: 1, seconds: 3 },
  split: { label: "Split screen", group: "image", use: "A picture in one half, you in the other.", headline: "Headline", images: 1, seconds: 3 },
  photo: { label: "Full picture", group: "image", use: "A striking picture fills the screen while you talk, then cuts to you.", headline: "Headline", sub: "Second line (optional)", images: 1, seconds: 2.5 },
  versus: { label: "This vs that", group: "image", use: "Two pictures side by side: right and wrong, before and after.", headline: "Headline", items: { label: "Picture labels: left, then right", max: 2 }, images: 2, seconds: 3 },
};
export const HOOK_ORDER = Object.keys(HOOK_STYLES) as HookStyle[];
export const HOOK_COLORS: Record<HookColor, { hex: string; ink: string }> = {
  orange: { hex: "#E4572E", ink: "#ffffff" },
  yellow: { hex: "#FFD60A", ink: "#111111" },
  green: { hex: "#22C55E", ink: "#0b1f12" },
  blue: { hex: "#2563EB", ink: "#ffffff" },
};
export const HOOK_MIN = 1;
export const HOOK_MAX = 8;

export const isHookStyle = (v: unknown): v is HookStyle => typeof v === "string" && Object.prototype.hasOwnProperty.call(HOOK_STYLES, v);
/** Pictures the hook still needs before it can go in the video. */
export const missingPictures = (h: Hook) => (HOOK_STYLES[h.style].images >= 1 && !h.image) || (HOOK_STYLES[h.style].images === 2 && !h.image_b);

type Src = { title: string; beats: { text: string }[]; evidence: string[]; hook_ideas?: HookIdeas | null };

/** A hook in this style: Claude's wording when it has been written, else the script's opening line. */
export function hookFor(r: Src, style: HookStyle, cur?: Hook | null): Hook {
  const info = HOOK_STYLES[style];
  const idea = r.hook_ideas?.list.find((x) => x.style === style);
  const first = (r.beats[0]?.text ?? r.title).split(/(?<=[.!?])\s/)[0].replace(/\.$/, "");
  const copy: HookCopy = idea
    ? { headline: idea.headline, sub: idea.sub, items: idea.items, source_id: idea.source_id, image_prompt: idea.image_prompt, image_prompt_b: idea.image_prompt_b }
    : { headline: style === "stat" ? "?" : first, sub: style === "stat" ? first : "", items: style === "list" ? ["First tip", "Second tip", "?"] : style === "versus" ? ["This", "That"] : [], source_id: info.study ? r.evidence[0] ?? "" : "", image_prompt: "", image_prompt_b: "" };
  const h: Hook = { style, ...copy, seconds: info.seconds, position: cur?.position ?? "top", color: cur?.color ?? "orange", image: null, image_b: null };
  // Changing style keeps pictures that were already made or uploaded.
  if (cur && info.images && (cur.image || cur.image_b)) Object.assign(h, { image: cur.image, image_b: cur.image_b, image_prompt: cur.image_prompt || h.image_prompt, image_prompt_b: cur.image_prompt_b || h.image_prompt_b });
  return h;
}
