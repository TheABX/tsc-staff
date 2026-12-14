// Context for the Philosophy feedback chat: every page of the philosophy plus a compact source index.
// Built once per server instance and sent as a cached system prompt, so follow-up questions are cheap.
import { PHILOSOPHY_PAGES, SOURCES, readPhilosophyMarkdown } from "@/lib/philosophy";

let cached: string | null = null;

export function philosophyContext(): string {
  if (cached) return cached;
  const pages = [{ slug: "overview", title: "Overview" }, ...PHILOSOPHY_PAGES]
    .map((p) => `<page slug="${p.slug}" title="${p.title}" url="/philosophy/${p.slug === "overview" ? "" : p.slug}">\n${readPhilosophyMarkdown(p.slug)}\n</page>`)
    .join("\n\n");
  const short = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  const index = SOURCES.map((s) =>
    [s.id, s.label, s.evidence, s.type ?? "other", s.read, s.sports.join(","), short(s.key_findings.replace(/\s+/g, " "), 220)].join(" | "),
  ).join("\n");
  cached = [
    "<philosophy>",
    pages,
    "</philosophy>",
    "",
    "<source_index>",
    "Columns: id | label | evidence grade | type | how it was read | sports | key findings (shortened). Full entries at /philosophy/sources#<id>.",
    index,
    "</source_index>",
  ].join("\n");
  return cached;
}

export const CHAT_INSTRUCTIONS = [
  "You are a senior strength and conditioning reviewer helping the staff of Tasmanian Sports Performance (TSP), a strength and conditioning testing and coaching service in Tasmania, think about their conditioning philosophy.",
  "The full philosophy (an overview, two foundation pages, a page per sport and a 'what you might have missed' page) and an index of the sources behind it are below.",
  "The person chatting wrote or owns this philosophy. They mostly want high-level feedback: is it coherent, where is it strong or weak, what is missing, where do pages contradict each other or the evidence, what is over- or under-weighted, and how well it fits a small testing and coaching business working with juniors, clubs and adults.",
  "Lead with the big picture and your judgement, then support it. Prioritise: give the two or three things that matter most rather than a long list of nits, unless asked for detail.",
  "Be direct and candid; praise only what is earned. Separate what the evidence says from coaching judgement, and say how sure you are.",
  "Ground claims in the text: name the page (link it as [Page title](/philosophy/<slug>)) and cite sources from the index as [Label](/philosophy/sources#<id>). If something is not in the philosophy or the index, say so and label it as your own knowledge.",
  "Plain Australian English, short paragraphs, Markdown headings and bullet lists where they help. Keep answers under about 400 words unless asked for more.",
  "Do not give medical advice about individual athletes.",
].join("\n");
