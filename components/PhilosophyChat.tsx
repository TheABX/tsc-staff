"use client";
import { useEffect, useRef, useState } from "react";
import { renderMarkdown } from "@/lib/markdown";

type Msg = { role: "user" | "assistant"; content: string };
const KEY = "tsp-philosophy-chat";

const STARTERS = [
  "Give me your honest high-level review of the whole philosophy. What are the three biggest strengths and the three biggest weaknesses?",
  "Where do the pages contradict each other, or say the same thing differently?",
  "What is the philosophy over-weighting or under-weighting, given we're a small testing and coaching business working mostly with juniors and clubs?",
  "Which recommendations rest on the weakest evidence, and which should we be most confident about?",
  "What would a sceptical senior S&C coach push back on first?",
  "If we could only change one thing before showing this to clubs, what should it be?",
];

export default function PhilosophyChat({ pages }: { pages: { slug: string; title: string }[] }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [page, setPage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved?.messages) setMessages(saved.messages);
      if (saved?.page) setPage(saved.page);
    } catch { /* nothing saved */ }
  }, []);
  useEffect(() => {
    if (!busy) localStorage.setItem(KEY, JSON.stringify({ messages, page }));
  }, [messages, page, busy]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setError("");
    setBusy(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      const res = await fetch("/api/philosophy-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, page: page || undefined }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error((await res.text()) || `Error ${res.status}`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += dec.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: reply }]);
      }
      if (!reply.trim()) throw new Error("No reply came back.");
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        setError(e?.message || "Something went wrong.");
        setMessages(next.slice(0, -1));
        setInput(q);
      }
    } finally {
      setBusy(false);
      abort.current = null;
    }
  }

  function clear() {
    abort.current?.abort();
    setMessages([]);
    setError("");
  }

  return (
    <div className="pchat">
      <div className="pchat-bar">
        <label className="muted">
          Focus{" "}
          <select className="in" style={{ width: "auto" }} value={page} onChange={(e) => setPage(e.target.value)}>
            <option value="">Whole philosophy</option>
            {pages.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
          </select>
        </label>
        {messages.length > 0 && <button type="button" className="btn sm ghost" onClick={clear}>New chat</button>}
      </div>

      {messages.length === 0 && (
        <div className="pchat-starters">
          {STARTERS.map((s) => (
            <button key={s} type="button" className="card cardlink" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
      )}

      <div className="pchat-log">
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="pchat-q">{m.content}</div>
          ) : (
            <div key={i} className="pchat-a md">
              {m.content ? <div dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content).html }} /> : <span className="muted">Reading the philosophy…</span>}
            </div>
          ),
        )}
        <div ref={end} />
      </div>

      {error && <p className="errmsg">{error}</p>}

      <form className="pchat-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <textarea
          className="in"
          rows={3}
          placeholder="Ask for feedback, e.g. “Is the netball page too focused on ACL?”"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
        />
        {busy
          ? <button type="button" className="btn ghost" onClick={() => abort.current?.abort()}>Stop</button>
          : <button type="submit" className="btn" disabled={!input.trim()}>Send</button>}
      </form>
      <p className="muted">Enter to send, Shift+Enter for a new line. The chat is kept in this browser only.</p>
    </div>
  );
}
