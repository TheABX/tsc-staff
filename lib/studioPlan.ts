// Picks varied topics for new posts, avoiding what has already been made (carousels or infographics).
// Used by "Several varied" (the batch) and by "Surprise me" on a single post.
import Anthropic from "@anthropic-ai/sdk";
import { logClaude } from "@/lib/costs";
import { SPORT_SCOPES, scopeLabel, topicsFor } from "@/lib/studio";
import { listCarousels } from "@/lib/studioStore";
import { listInfographics } from "@/lib/infographic";

export interface Pick { scope: string; topic: string; angle: string }

const str = { type: "string" } as const;
const SCHEMA = {
  type: "object", additionalProperties: false, required: ["posts"],
  properties: { posts: { type: "array", items: { type: "object", additionalProperties: false, required: ["scope", "topic", "angle"], properties: { scope: str, topic: str, angle: str } } } },
};

export async function planPosts(o: { kind: "carousel" | "infographic"; scope: string; n: number; angle?: string }): Promise<Pick[]> {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set.");
  const mode = o.scope === "mix" || o.scope === "general" || SPORT_SCOPES.some((s) => s.slug === o.scope) ? o.scope : "general";
  const scopes = mode === "mix" ? ["general", ...SPORT_SCOPES.map((s) => s.slug)] : [mode];
  const n = Math.min(10, Math.max(1, Math.round(o.n)));
  const infographic = o.kind === "infographic";
  const menu = scopes.map((s) => `<audience scope="${s}" name="${scopeLabel(s)}">\n${topicsFor(s).map((t) => `- ${t}`).join("\n")}\n</audience>`).join("\n");
  // Everything already made, newest first: carousels and infographics both count, so the feed doesn't repeat itself.
  const made = [
    ...(await listCarousels().catch(() => [])).map((c) => ({ at: c.created, line: `- [carousel · ${c.scope}] ${c.hook.title} (topic: ${c.topic})` })),
    ...(await listInfographics().catch(() => [])).map((g) => ({ at: g.created, line: `- [infographic · ${g.scope}] ${g.title} (topic: ${g.topic})` })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 80).map((x) => x.line).join("\n");
  const what = infographic
    ? "single-image Instagram infographics (each shows one idea visually with simple line drawings: a comparison, a step-by-step, striking numbers, or one explanatory illustration)"
    : "Instagram carousel posts";
  const formats = infographic
    ? "side-by-side comparison (myth vs fact, before vs after, option A vs B), step-by-step sequence, striking numbers, one explanatory drawing of a body or movement"
    : 'myth-buster, common mistake, "how much is enough" numbers, step-by-step how-to, by age or stage, injury prevention, what testing shows, quick checklist';

  const client = new Anthropic();
  const msg: any = await client.beta.messages.stream({
    model: process.env.ANTHROPIC_STUDIO_MODEL || process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    messages: [{
      role: "user",
      content: `You plan ${what} for Tasmanian Sports Performance, a strength and conditioning testing and coaching service. Each post turns one idea from TSP's training philosophy into plain-language sports science for athletes, parents and coaches.

Plan ${n} post${n > 1 ? "s" : ""} on subjects NOT already covered by the posts below. A subject counts as covered if any post (carousel or infographic) is about it, however it was worded or angled: e.g. "stretching doesn't prevent injury" and "strength beats stretching for injuries" are the same subject. Prefer the many principles in the menu that haven't been used at all yet; avoid the subjects of the last 15 posts entirely.
${n > 1 ? "Make the posts clearly different from each other too. " : ""}Vary:
- the idea (different principles, not the same point reworded);
- the format of the angle: ${formats};
- the audience where several are available${mode === "mix" ? " (spread the posts across general training and different sports)" : ""}.

Use "scope" exactly as given in the audience tags. "topic" is the principle or idea (you may reword or combine items from the menu, but stay within it). "angle" is one sentence telling the writer the format and who it's for.${o.angle ? `\n\nStaff direction: ${o.angle}` : ""}

Topic menu:
${menu}

Posts already made, newest first (don't repeat their subjects):
${made || "- none yet"}`,
    }],
  } as any).finalMessage();
  await logClaude("content", n === 1 ? `Topic pick (${o.kind})` : `Batch plan (${n} ${infographic ? "infographics" : "posts"})`, msg, { ref: "batch-plan" });
  const p = JSON.parse(msg.content.filter((x: any) => x.type === "text").map((x: any) => x.text).join(""));
  return (p.posts ?? [])
    .map((x: any) => ({ scope: scopes.includes(x.scope) ? x.scope : scopes[0], topic: String(x.topic ?? "").slice(0, 300), angle: String(x.angle ?? "").slice(0, 600) }))
    .filter((x: Pick) => x.topic)
    .slice(0, n);
}
