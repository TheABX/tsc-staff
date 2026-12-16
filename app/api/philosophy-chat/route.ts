import Anthropic from "@anthropic-ai/sdk";
import { logClaude } from "@/lib/costs";
import { NextResponse } from "next/server";
import { SOURCES, readPhilosophyMarkdown } from "@/lib/philosophy";
import { CHAT_INSTRUCTIONS, PROPOSE_TOOL, checkProposal, philosophyContext, type Proposal } from "@/lib/philosophyChat";
import { getChat, listChats, saveChat, saveProposal, validId, type Chat, type ChatTurn } from "@/lib/philosophyStore";

export const runtime = "nodejs";
export const maxDuration = 300;

// GET ?id=<chat id> returns one saved chat; without id, the list of saved chats (newest first).
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  try {
    if (id) {
      const chat = validId(id) ? await getChat(id) : null;
      return chat ? NextResponse.json({ chat }) : NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const chats = (await listChats()).map((c) => ({
      id: c.id, title: c.title, page: c.page, updated: c.updated,
      questions: c.messages.filter((m) => m.role === "user").length,
      proposals: c.messages.filter((m) => m.proposalId).length,
    }));
    return NextResponse.json({ chats });
  } catch (err) {
    console.error("Listing philosophy chats failed:", err);
    return NextResponse.json({ chats: [], error: "Saved chats are unavailable (Blob storage not reachable)." });
  }
}

type Body = { chatId: string; messages: ChatTurn[]; page?: string; research?: "auto" | "always" | "off" };

// POST streams one reply as newline-delimited JSON events:
// {type:"status",text} while researching, {type:"text",text} for reply text, {type:"proposal",proposal},
// {type:"error",text}, then {type:"done"}. The chat is saved when the reply ends.
export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return new Response("No ANTHROPIC_API_KEY is set on this site.", { status: 503 });
  const body = (await req.json().catch(() => null)) as Body | null;
  if (!body || !validId(body.chatId ?? "")) return new Response("Bad request", { status: 400 });
  const history = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-30);
  if (!history.length || history[history.length - 1].role !== "user") return new Response("Bad request", { status: 400 });
  const question = history[history.length - 1].content;

  const notes: string[] = [];
  if (body.page) notes.push(`The person is focused on the page with slug "${body.page}". Centre the answer on it, relating it to the rest where useful.`);
  if (body.research === "always") notes.push("The person asked for research on this question: research it with web search and web fetch even if the philosophy seems to cover it, then propose an update if the evidence warrants one.");
  if (body.research === "off") notes.push("The person turned research off for this question: answer from the philosophy and source index only, without web search. You may still propose an update if asked.");

  const messages: any[] = history.map((m) => ({ role: m.role, content: m.content.slice(0, 20000) }));
  if (notes.length) messages.push({ role: "system", content: notes.join("\n") });

  const tools: any[] = [PROPOSE_TOOL];
  if (body.research !== "off") {
    tools.unshift(
      { type: "web_search_20260318", name: "web_search", max_uses: 8 },
      { type: "web_fetch_20260318", name: "web_fetch", max_uses: 8, max_content_tokens: 30000 },
    );
  }

  const client = new Anthropic();
  const enc = new TextEncoder();
  let cancelled = false;
  let current: { abort: () => void } | null = null;

  const out = new ReadableStream({
    async start(controller) {
      const send = (e: object) => { if (!cancelled) controller.enqueue(enc.encode(JSON.stringify(e) + "\n")); };
      let reply = "";
      let proposalId: string | undefined;
      const researched: string[] = [];
      try {
        let container: string | undefined;
        let proposalTries = 0;
        for (let round = 0; round < 8 && !cancelled; round++) {
          const stream = client.beta.messages.stream({
            model: process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
            max_tokens: 32000,
            output_config: { effort: "high" },
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            system: [
              { type: "text", text: CHAT_INSTRUCTIONS },
              { type: "text", text: philosophyContext(), cache_control: { type: "ephemeral" } },
            ],
            tools,
            messages,
            ...(container ? { container } : {}),
          } as any);
          current = stream;
          stream.on("text", (t: string) => { reply += t; send({ type: "text", text: t }); });
          stream.on("contentBlock", (b: any) => {
            if (b.type === "server_tool_use" && b.name === "web_search" && b.input?.query) {
              researched.push(`Searched: ${b.input.query}`);
              send({ type: "status", text: `Searching: ${b.input.query}` });
            } else if (b.type === "server_tool_use" && b.name === "web_fetch" && b.input?.url) {
              researched.push(`Read: ${b.input.url}`);
              send({ type: "status", text: `Reading: ${b.input.url}` });
            } else if (b.type === "tool_use" && b.name === "propose_update") {
              send({ type: "status", text: "Drafting a proposed update…" });
            }
          });
          const msg: any = await stream.finalMessage();
          await logClaude("philosophy", "Chat reply", msg, { ref: body.chatId, label: history.find((m) => m.role === "user")?.content.slice(0, 60) ?? "" });
          if (msg.container?.id) container = msg.container.id;
          if (reply && !reply.endsWith("\n")) { reply += "\n\n"; send({ type: "text", text: "\n\n" }); }

          if (msg.stop_reason === "pause_turn") { messages.push({ role: "assistant", content: msg.content }); continue; }
          if (msg.stop_reason === "refusal") { send({ type: "error", text: "Claude declined to answer this one." }); break; }
          if (msg.stop_reason === "max_tokens") { send({ type: "error", text: "The reply hit its length limit." }); break; }

          const use = msg.content.find((b: any) => b.type === "tool_use" && b.name === "propose_update");
          if (msg.stop_reason !== "tool_use" || !use) break;

          const existing = new Set(SOURCES.map((s) => s.id));
          const problems = checkProposal(use.input, existing, readPhilosophyMarkdown);
          messages.push({ role: "assistant", content: msg.content });
          if (problems.length && proposalTries++ < 2) {
            messages.push({ role: "user", content: [{ type: "tool_result", tool_use_id: use.id, is_error: true, content: `Not saved. Fix these and call propose_update again:\n- ${problems.join("\n- ")}` }] });
            continue;
          }
          if (problems.length) { send({ type: "error", text: `The proposed update could not be checked: ${problems.join(" ")}` }); break; }

          const p: Proposal = {
            id: crypto.randomUUID(), chatId: body.chatId, question,
            title: use.input.title, summary: use.input.summary, confidence: use.input.confidence,
            edits: use.input.edits, new_sources: use.input.new_sources,
            status: "pending", created: new Date().toISOString(),
          };
          try {
            await saveProposal(p);
            proposalId = p.id;
            send({ type: "proposal", proposal: p });
          } catch (err) {
            console.error("Saving proposal failed:", err);
            send({ type: "error", text: "The proposed update could not be saved (Blob storage not reachable)." });
          }
          break;
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error("Philosophy chat failed:", err);
          send({ type: "error", text: err instanceof Anthropic.APIError ? `Claude API error ${err.status ?? ""}: ${err.message}` : "The reply was cut off by an error. Try again." });
        }
      }

      if (reply.trim() || proposalId) {
        try {
          const prev = await getChat(body.chatId);
          const now = new Date().toISOString();
          const chat: Chat = {
            id: body.chatId,
            title: prev?.title ?? history.find((m) => m.role === "user")!.content.slice(0, 120),
            page: body.page || prev?.page,
            created: prev?.created ?? now,
            updated: now,
            messages: [...history, { role: "assistant", content: reply.trim(), proposalId, researched: researched.length ? researched : undefined }],
          };
          await saveChat(chat);
        } catch (err) {
          console.error("Saving philosophy chat failed:", err);
          send({ type: "error", text: "This chat could not be saved (Blob storage not reachable)." });
        }
      }
      send({ type: "done" });
      if (!cancelled) controller.close();
    },
    cancel() { cancelled = true; current?.abort(); },
  });
  return new Response(out, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
