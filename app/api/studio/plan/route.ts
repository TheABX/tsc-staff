import Anthropic from "@anthropic-ai/sdk";
import { logClaude } from "@/lib/costs";
import { NextResponse } from "next/server";
import { SPORT_SCOPES, scopeLabel, topicsFor } from "@/lib/studio";
import { listCarousels } from "@/lib/studioStore";
import { listInfographics } from "@/lib/infographic";

export const runtime = "nodejs";
export const maxDuration = 120;

const str = { type: "string" } as const;
const SCHEMA = {
  type: "object", additionalProperties: false, required: ["posts"],
  properties: { posts: { type: "array", items: { type: "object", additionalProperties: false, required: ["scope", "topic", "angle"], properties: { scope: str, topic: str, angle: str } } } },
};

// Plans a varied batch of carousel posts: which audience, topic and angle each one takes.
// The client then writes each post with POST /api/studio/carousels.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const n = Math.min(10, Math.max(2, Math.round(Number(b.n) || 4)));
  const mode = b.scope === "mix" || b.scope === "general" || SPORT_SCOPES.some((s) => s.slug === b.scope) ? String(b.scope) : "general";
  const scopes = mode === "mix" ? ["general", ...SPORT_SCOPES.map((s) => s.slug)] : [mode];
  const angle = String(b.angle ?? "").slice(0, 1000);
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "ANTHROPIC_API_KEY is not set." }, { status: 500 });

  const menu = scopes.map((s) => `<audience scope="${s}" name="${scopeLabel(s)}">\n${topicsFor(s).map((t) => `- ${t}`).join("\n")}\n</audience>`).join("\n");
  const infographic = b.kind === "infographic";
  const done = infographic
    ? (await listInfographics().catch(() => [])).slice(0, 60).map((g) => `- [${g.scope}] ${g.title} (topic: ${g.topic})`).join("\n")
    : (await listCarousels().catch(() => [])).slice(0, 60).map((c) => `- [${c.scope}] ${c.hook.title} (topic: ${c.topic})`).join("\n");
  const what = infographic
    ? "single-image Instagram infographics (each shows one idea visually with simple line drawings: a comparison, a step-by-step, striking numbers, or one explanatory illustration)"
    : "Instagram carousel posts";
  const formats = infographic
    ? 'side-by-side comparison (myth vs fact, before vs after, option A vs B), step-by-step sequence, striking numbers, one explanatory drawing of a body or movement'
    : 'myth-buster, common mistake, "how much is enough" numbers, step-by-step how-to, by age or stage, injury prevention, what testing shows, quick checklist';

  try {
    const client = new Anthropic();
    const stream = client.beta.messages.stream({
      model: process.env.ANTHROPIC_STUDIO_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
      max_tokens: 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      messages: [{
        role: "user",
        content: `You plan ${what} for Tasmanian Sports Performance, a strength and conditioning testing and coaching service. Each post turns one idea from TSP's training philosophy into plain-language sports science for athletes, parents and coaches.

Plan ${n} posts that are clearly different from each other and from the posts already made. Vary:
- the idea (different principles, not the same point reworded);
- the format of the angle: ${formats};
- the audience where several are available${mode === "mix" ? " (spread the posts across general training and different sports)" : ""}.

Use "scope" exactly as given in the audience tags. "topic" is the principle or idea (you may reword or combine items from the menu, but stay within it). "angle" is one sentence telling the writer the format and who it's for.${angle ? `\n\nStaff direction for the whole batch: ${angle}` : ""}

Topic menu:
${menu}

Posts already made (don't repeat these):
${done || "- none yet"}`,
      }],
    } as any);
    const msg: any = await stream.finalMessage();
    await logClaude("content", `Batch plan (${n} ${infographic ? "infographics" : "posts"})`, msg, { ref: "batch-plan" });
    const p = JSON.parse(msg.content.filter((x: any) => x.type === "text").map((x: any) => x.text).join(""));
    const posts = (p.posts ?? [])
      .map((x: any) => ({ scope: scopes.includes(x.scope) ? x.scope : scopes[0], topic: String(x.topic ?? "").slice(0, 300), angle: String(x.angle ?? "").slice(0, 600) }))
      .filter((x: any) => x.topic)
      .slice(0, n);
    return NextResponse.json({ posts });
  } catch (e: any) {
    console.error("Batch plan failed:", e);
    return NextResponse.json({ error: `Couldn't plan the batch: ${e.message ?? e}` }, { status: 500 });
  }
}
