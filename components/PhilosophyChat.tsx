"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { renderMarkdown } from "@/lib/markdown";
import type { Proposal } from "@/lib/philosophyChat";
import ProposalCard from "@/components/ProposalCard";

type Turn = { role: "user" | "assistant"; content: string; proposalId?: string; researched?: string[] };
type ChatSummary = { id: string; title: string; page?: string; updated: string; questions: number; proposals: number };

const STARTERS = [
  "Give me your honest high-level review of the whole philosophy. What are the three biggest strengths and the three biggest weaknesses?",
  "Where do the pages contradict each other, or say the same thing differently?",
  "What is the philosophy over-weighting or under-weighting, given we're a small testing and coaching business working mostly with juniors and clubs?",
  "Which recommendations rest on the weakest evidence, and which should we be most confident about?",
  "What would a sceptical senior S&C coach push back on first?",
  "If we could only change one thing before showing this to clubs, what should it be?",
];

const newId = () => crypto.randomUUID();

export default function PhilosophyChat({ pages }: { pages: { slug: string; title: string }[] }) {
  const [chatId, setChatId] = useState<string>("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [proposals, setProposals] = useState<Record<string, Proposal>>({});
  const [status, setStatus] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [page, setPage] = useState("");
  const [research, setResearch] = useState<"auto" | "always" | "off">("auto");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [chatsNote, setChatsNote] = useState("");
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const loadChats = useCallback(async () => {
    try {
      const j = await (await fetch("/api/philosophy-chat", { cache: "no-store" })).json();
      setChats(j.chats ?? []);
      setChatsNote(j.error ?? "");
    } catch { setChatsNote("Saved chats are unavailable."); }
  }, []);

  const loadProposals = useCallback(async (ids: string[]) => {
    if (!ids.length) return;
    try {
      const j = await (await fetch("/api/philosophy-proposals", { cache: "no-store" })).json();
      const map: Record<string, Proposal> = {};
      for (const p of j.proposals ?? []) if (ids.includes(p.id)) map[p.id] = p;
      setProposals((cur) => ({ ...cur, ...map }));
    } catch { /* cards just won't show */ }
  }, []);

  const openChat = useCallback(async (id: string) => {
    abort.current?.abort();
    setError("");
    setStatus([]);
    try {
      const res = await fetch(`/api/philosophy-chat?id=${id}`, { cache: "no-store" });
      if (!res.ok) throw new Error("That chat could not be found.");
      const { chat } = await res.json();
      setChatId(chat.id);
      setTurns(chat.messages);
      setPage(chat.page ?? "");
      history.replaceState(null, "", `/philosophy/chat?id=${chat.id}`);
      loadProposals(chat.messages.map((m: Turn) => m.proposalId).filter(Boolean));
    } catch (e: any) {
      setError(e?.message || "Could not open that chat.");
    }
  }, [loadProposals]);

  useEffect(() => {
    loadChats();
    const id = new URLSearchParams(location.search).get("id");
    if (id) openChat(id);
    else setChatId(newId());
  }, [loadChats, openChat]);
  useEffect(() => { if (busy) end.current?.scrollIntoView({ block: "end" }); }, [turns, status, busy]);

  function newChat() {
    abort.current?.abort();
    setChatId(newId());
    setTurns([]);
    setStatus([]);
    setError("");
    history.replaceState(null, "", "/philosophy/chat");
  }

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Turn[] = [...turns, { role: "user", content: q }];
    let reply = "";
    const researched: string[] = [];
    let proposalId: string | undefined;
    const show = () => setTurns([...next, { role: "assistant", content: reply, proposalId, researched: [...researched] }]);
    show();
    setInput("");
    setError("");
    setStatus([]);
    setBusy(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      const res = await fetch("/api/philosophy-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, messages: next.map(({ role, content }) => ({ role, content })), page: page || undefined, research }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error((await res.text()) || `Error ${res.status}`);
      history.replaceState(null, "", `/philosophy/chat?id=${chatId}`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const e = JSON.parse(line);
          if (e.type === "text") reply += e.text;
          else if (e.type === "status") {
            if (/^(Searching|Reading)/.test(e.text)) researched.push(e.text.replace(/^Searching/, "Searched").replace(/^Reading/, "Read"));
            setStatus((s) => [...s, e.text]);
          } else if (e.type === "proposal") {
            proposalId = e.proposal.id;
            setProposals((cur) => ({ ...cur, [e.proposal.id]: e.proposal }));
          } else if (e.type === "error") setError(e.text);
          show();
        }
      }
      if (!reply.trim() && !proposalId) throw new Error("No reply came back.");
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        setError(e?.message || "Something went wrong.");
        if (!reply.trim()) { setTurns(next.slice(0, -1)); setInput(q); }
      }
    } finally {
      setBusy(false);
      setStatus([]);
      abort.current = null;
      loadChats();
    }
  }

  return (
    <div className="pchat-wrap">
      <aside className="pchat-history">
        <button type="button" className="btn sm" onClick={newChat} style={{ width: "100%" }}>New chat</button>
        <div className="philo-nav-h">Previous questions</div>
        {chatsNote && <p className="muted">{chatsNote}</p>}
        {!chats.length && !chatsNote && <p className="muted">None yet.</p>}
        {chats.map((c) => (
          <button key={c.id} type="button" className={`pchat-item${c.id === chatId ? " sel" : ""}`} onClick={() => openChat(c.id)}>
            <span>{c.title}</span>
            <span className="muted">
              {new Date(c.updated).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
              {c.questions > 1 ? ` · ${c.questions} questions` : ""}{c.proposals ? ` · ${c.proposals} update${c.proposals > 1 ? "s" : ""}` : ""}
            </span>
          </button>
        ))}
      </aside>

      <div className="pchat">
        <div className="pchat-bar">
          <label className="muted">
            Focus{" "}
            <select className="in" style={{ width: "auto" }} value={page} onChange={(e) => setPage(e.target.value)}>
              <option value="">Whole philosophy</option>
              {pages.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            </select>
          </label>
          <label className="muted">
            Research{" "}
            <select className="in" style={{ width: "auto" }} value={research} onChange={(e) => setResearch(e.target.value as any)}>
              <option value="auto">When not covered</option>
              <option value="always">Always</option>
              <option value="off">Off (philosophy only)</option>
            </select>
          </label>
        </div>

        {turns.length === 0 && (
          <div className="pchat-starters">
            {STARTERS.map((s) => <button key={s} type="button" className="card cardlink" onClick={() => send(s)}>{s}</button>)}
          </div>
        )}

        <div className="pchat-log">
          {turns.map((m, i) => {
            if (m.role === "user") return <div key={i} className="pchat-q">{m.content}</div>;
            const live = busy && i === turns.length - 1;
            const p = m.proposalId ? proposals[m.proposalId] : undefined;
            return (
              <div key={i} className="pchat-turn">
                {live && status.length > 0 && (
                  <ul className="pchat-status">{status.slice(-6).map((s, j) => <li key={j}>{s}</li>)}</ul>
                )}
                {!live && m.researched && m.researched.length > 0 && (
                  <details className="pchat-status"><summary>Research behind this answer ({m.researched.length} step{m.researched.length > 1 ? "s" : ""})</summary>
                    <ul>{m.researched.map((s, j) => <li key={j}>{s}</li>)}</ul>
                  </details>
                )}
                <div className="pchat-a md">
                  {m.content
                    ? <div dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content).html }} />
                    : <span className="muted">{live ? (status.length ? "Researching…" : "Reading the philosophy…") : "(no text)"}</span>}
                </div>
                {p && <ProposalCard key={p.id + p.status} proposal={p} />}
              </div>
            );
          })}
          <div ref={end} />
        </div>

        {error && <p className="errmsg">{error}</p>}

        <form className="pchat-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <textarea
            className="in"
            rows={3}
            placeholder="Ask a question or for feedback, e.g. “Should explosive work for a 1500 m runner stop further from failure?”"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
          />
          {busy
            ? <button type="button" className="btn ghost" onClick={() => abort.current?.abort()}>Stop</button>
            : <button type="submit" className="btn" disabled={!input.trim() || !chatId}>Send</button>}
        </form>
        <p className="muted">
          Enter to send, Shift+Enter for a new line. If the philosophy doesn&apos;t cover a question well, Claude researches it (this can take a
          minute or two) and proposes an update for you to approve. All proposals are listed under <a href="/philosophy/updates">Proposed updates</a>.
        </p>
      </div>
    </div>
  );
}
