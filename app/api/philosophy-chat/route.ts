import Anthropic from "@anthropic-ai/sdk";
import { CHAT_INSTRUCTIONS, philosophyContext } from "@/lib/philosophyChat";

export const runtime = "nodejs";
export const maxDuration = 300;

type Msg = { role: "user" | "assistant"; content: string };

// Streams a reply about the Philosophy section. Body: { messages: [{ role, content }], page?: slug }.
export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return new Response("No ANTHROPIC_API_KEY is set on this site.", { status: 503 });
  const body = (await req.json().catch(() => null)) as { messages?: Msg[]; page?: string } | null;
  const messages = (body?.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-30)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 20000) }));
  if (!messages.length || messages[messages.length - 1].role !== "user") return new Response("Bad request", { status: 400 });

  const focus = body?.page ? `\nThe person is currently focused on the page with slug "${body.page}". Centre feedback on it, relating it to the rest where useful.` : "";
  const client = new Anthropic();
  const stream = client.messages.stream({
    model: process.env.ANTHROPIC_CHAT_MODEL || "claude-opus-5-5",
    max_tokens: 4000,
    system: [
      { type: "text", text: CHAT_INSTRUCTIONS },
      { type: "text", text: philosophyContext(), cache_control: { type: "ephemeral" } },
      ...(focus ? [{ type: "text" as const, text: focus }] : []),
    ],
    messages,
  } as any);

  const enc = new TextEncoder();
  const out = new ReadableStream({
    start(controller) {
      let done = false;
      const close = () => { if (!done) { done = true; controller.close(); } };
      stream.on("text", (t: string) => { if (!done) controller.enqueue(enc.encode(t)); });
      stream.on("error", (err: unknown) => {
        console.error("Philosophy chat failed:", err);
        if (!done) controller.enqueue(enc.encode("\n\n_(The reply was cut off by an error. Try again.)_"));
        close();
      });
      stream.on("end", close);
    },
    cancel() { stream.abort(); },
  });
  return new Response(out, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
