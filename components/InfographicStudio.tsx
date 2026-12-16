"use client";

import { useCallback, useEffect, useState } from "react";
import type { Infographic } from "@/lib/infographic";

interface Props {
  scopes: { slug: string; title: string }[];
  topics: Record<string, string[]>;
  accents: string[];
}
type Summary = { id: string; created: string; updated: string; scope: string; topic: string; title: string };
type BatchItem = { scope: string; topic: string; angle: string; status: "waiting" | "writing" | "done" | "failed"; id?: string; title?: string; error?: string };
type LibItem = { id: string; category: string; category_label: string; topic: string; title: string; saved_at: string };

const imgUrl = (g: { id: string; updated: string }, dl = false) => `/api/studio/infographic?id=${g.id}&v=${encodeURIComponent(g.updated)}${dl ? "&dl=1" : ""}`;
const LAYOUT: Record<string, string> = { hero: "One big drawing", compare: "Side by side", steps: "Step by step", stats: "Striking numbers" };
const AUTO_TOPIC = "Choose the single most interesting idea in the philosophy for this audience that is best shown visually (a comparison, a sequence, striking numbers or how the body works).";

/** Instagram infographic stills: one image that shows an idea from the philosophy with simple white line drawings on black. */
export default function InfographicStudio({ scopes, topics, accents }: Props) {
  const [list, setList] = useState<Summary[]>([]);
  const [g, setG] = useState<Infographic | null>(null);
  const [draft, setDraft] = useState<Infographic | null>(null);
  const [scope, setScope] = useState("general");
  const [topic, setTopic] = useState("__auto");
  const [custom, setCustom] = useState("");
  const [angle, setAngle] = useState("");
  const [mode, setMode] = useState<"one" | "batch">("one");
  const [howMany, setHowMany] = useState(4);
  const [batch, setBatch] = useState<{ planning: boolean; items: BatchItem[]; error?: string } | null>(null);
  const [busy, setBusy] = useState<"" | "write" | "save" | "revise">("");
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [change, setChange] = useState("");
  const [copied, setCopied] = useState(false);
  const [lib, setLib] = useState<{ items: LibItem[]; source: string } | null>(null);
  const [libCat, setLibCat] = useState("all");
  const [saveCat, setSaveCat] = useState("general");
  const label = (s: string) => (s === "general" ? "General training" : scopes.find((x) => x.slug === s)?.title ?? s);

  const loadList = useCallback(() => {
    fetch("/api/studio/infographics").then((r) => r.json()).then(setList).catch(() => {});
    fetch("/api/studio/infographics/library").then((r) => r.json()).then(setLib).catch(() => {});
  }, []);
  const open = useCallback(async (id: string) => {
    setErr(""); setNote("");
    const r = await fetch(`/api/studio/infographics/${id}`);
    if (!r.ok) return setErr("Couldn't open that infographic.");
    const j = await r.json();
    setG(j); setDraft(j); setSaveCat(j.category ?? j.scope); setChange("");
    history.replaceState(null, "", `?id=${id}`);
  }, []);
  useEffect(() => {
    loadList();
    const id = new URLSearchParams(location.search).get("id");
    if (id) open(id);
  }, [loadList, open]);
  useEffect(() => {
    if (!busy) return;
    setSecs(0);
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  const make = async (body: object) => {
    const r = await fetch("/api/studio/infographics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({ error: `The server stopped responding (${r.status}).` }));
    if (!r.ok || j.error) throw new Error(j.error);
    return j.id as string;
  };

  async function createBatch() {
    setErr(""); setBatch({ planning: true, items: [] });
    let items: BatchItem[] = [];
    try {
      const r = await fetch("/api/studio/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "infographic", scope, n: howMany, angle }) });
      const j = await r.json().catch(() => ({ error: `The server stopped responding (${r.status}).` }));
      if (!r.ok || j.error) throw new Error(j.error);
      items = j.posts.map((p: any) => ({ ...p, status: "waiting" }));
    } catch (e: any) { return setBatch({ planning: false, items: [], error: e.message }); }
    setBatch({ planning: false, items: [...items] });
    const update = (i: number, patch: Partial<BatchItem>) => { items[i] = { ...items[i], ...patch }; setBatch((b) => b && { ...b, items: [...items] }); };
    let next = 0;
    const worker = async () => {
      while (next < items.length) {
        const i = next++;
        update(i, { status: "writing" });
        try {
          const it = items[i];
          const id = await make({ scope: it.scope, topic: it.topic, angle: [it.angle, angle].filter(Boolean).join("\n") });
          const x = await fetch(`/api/studio/infographics/${id}`).then((r) => r.json()).catch(() => null);
          update(i, { status: "done", id, title: x?.title });
          loadList();
        } catch (e: any) { update(i, { status: "failed", error: e.message }); }
      }
    };
    await Promise.all([worker(), worker()]);
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "batch") return createBatch();
    const t = (topic === "__custom" ? custom : topic === "__auto" ? AUTO_TOPIC : topic).trim();
    if (!t) return setErr("Choose a topic or type your own.");
    setBusy("write"); setErr("");
    try { const id = await make({ scope, topic: t, angle }); await open(id); loadList(); } catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  }

  async function put(body: object) {
    if (!draft) return null;
    const r = await fetch(`/api/studio/infographics/${draft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) { setErr("Couldn't save."); return null; }
    const { db_status, ...j } = await r.json();
    setG(j); setDraft(j); loadList();
    return db_status as string | null;
  }

  async function save(library: boolean) {
    if (!draft) return;
    setBusy("save"); setErr(""); setNote("");
    const db = await put({ ...draft, library, category: saveCat });
    if (library && db !== null) setNote(db === "saved" ? "Saved to the content library." : `Saved to the content library (${db}).`);
    setBusy("");
  }

  async function revise() {
    if (!draft || !change.trim()) return;
    setBusy("revise"); setErr("");
    const r = await fetch(`/api/studio/infographics/${draft.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "revise", instruction: change }) });
    const j = await r.json().catch(() => ({ error: `The server stopped responding (${r.status}).` }));
    if (!r.ok || j.error) setErr(j.error); else { setG(j); setDraft(j); setChange(""); loadList(); }
    setBusy("");
  }

  async function remove() {
    if (!g || !confirm("Delete this infographic?")) return;
    await fetch(`/api/studio/infographics/${g.id}`, { method: "DELETE" });
    setG(null); setDraft(null); history.replaceState(null, "", location.pathname); loadList();
  }

  const dirty = !!g && !!draft && JSON.stringify({ ...g, updated: "" }) !== JSON.stringify({ ...draft, updated: "" });
  const setItem = (i: number, k: "label" | "value" | "text" | "color", v: string) => draft && setDraft({ ...draft, items: draft.items.map((x, j) => (j === i ? { ...x, [k]: v } : x)) as Infographic["items"] });
  const libItems = (lib?.items ?? []).filter((x) => libCat === "all" || x.category === libCat);
  const groups = Array.from(new Set(libItems.map((x) => x.category_label))).map((l) => ({ label: l, items: libItems.filter((x) => x.category_label === l) }));
  const running = !!batch && (batch.planning || batch.items.some((x) => x.status === "waiting" || x.status === "writing"));

  return (
    <div className="studio">
      <aside className="studio-side">
        <button className="btn sm" onClick={() => { setG(null); setDraft(null); history.replaceState(null, "", location.pathname); }}>+ New infographic</button>
        <h4>Previous infographics</h4>
        {list.length ? list.map((p) => (
          <button key={p.id} className={`studio-item${g?.id === p.id ? " on" : ""}`} onClick={() => open(p.id)}>
            <strong>{p.title || p.topic}</strong>
            <span className="muted">{label(p.scope)} · {new Date(p.created).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}</span>
          </button>
        )) : <p className="muted">None yet.</p>}
      </aside>

      <section className="studio-main">
        {batch && (
          <div className="card batch">
            <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <h3 style={{ margin: 0 }}>Batch {batch.planning ? "· planning a varied set…" : `· ${batch.items.filter((x) => x.status === "done").length} of ${batch.items.length} done`}</h3>
              {!running && <button className="chip" onClick={() => setBatch(null)}>Close</button>}
            </div>
            {batch.error && <p className="errmsg">{batch.error}</p>}
            {batch.items.some((x) => x.status === "writing") && <p className="muted" style={{ margin: "4px 0" }}>Drawing two at a time, about 1–3 minutes each. Keep this page open; you can open finished ones meanwhile.</p>}
            <ol className="batch-list">
              {batch.items.map((x, i) => (
                <li key={i} className={x.status}>
                  <span className="batch-st">{x.status === "done" ? "✓" : x.status === "failed" ? "✕" : x.status === "writing" ? "…" : "·"}</span>
                  <div>
                    {x.id ? <a href="#" onClick={(e) => { e.preventDefault(); open(x.id!); }}><strong>{x.title || x.topic}</strong></a> : <strong>{x.topic}</strong>}
                    <div className="muted">{label(x.scope)} · {x.angle}</div>
                    {x.error && <div className="errmsg" style={{ margin: 0 }}>{x.error}</div>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
        {!g ? (
          <form onSubmit={create} className="card form two">
            <div className="full row" style={{ justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>New infographic</h3>
              <div className="filters">
                <button type="button" className={mode === "one" ? "on" : ""} onClick={() => { setMode("one"); if (scope === "mix") setScope("general"); }}>One infographic</button>
                <button type="button" className={mode === "batch" ? "on" : ""} onClick={() => setMode("batch")}>Several varied</button>
              </div>
            </div>
            <label><span>Audience</span>
              <select value={scope} onChange={(e) => { setScope(e.target.value); setTopic("__auto"); }}>
                {mode === "batch" && <option value="mix">Mix: general and every sport</option>}
                <option value="general">General training (any sport)</option>
                {scopes.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
              </select>
            </label>
            {mode === "batch"
              ? <label><span>How many?</span><input type="number" min={2} max={10} value={howMany} onChange={(e) => setHowMany(Math.min(10, Math.max(2, Number(e.target.value) || 2)))} /></label>
              : <label><span>Topic, from the philosophy</span>
                <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                  <option value="__auto">Surprise me: Claude picks something visual</option>
                  {(topics[scope] ?? []).map((t) => <option key={t} value={t}>{t}</option>)}
                  <option value="__custom">My own topic…</option>
                </select>
              </label>}
            {mode === "one" && topic === "__custom" && <label className="full"><span>Your topic</span><input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. What a growth spurt does to jumping" /></label>}
            <label className="full"><span>Angle or notes (optional)</span><textarea rows={2} value={angle} onChange={(e) => setAngle(e.target.value)} placeholder="e.g. Side-by-side: what most teens do vs what works. Aim at parents." /></label>
            <div className="full">
              {mode === "one"
                ? <button className="btn" disabled={!!busy}>{busy === "write" ? `Writing and drawing… ${secs}s` : "Create infographic"}</button>
                : <button className="btn" disabled={running}>Create {howMany} varied infographics</button>}
              {busy === "write" && <span className="muted"> Usually 1–3 minutes.</span>}
            </div>
            {err && <p className="errmsg full">{err}</p>}
          </form>
        ) : draft && (
          <>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <div><h2 style={{ margin: 0 }}>{g.title}</h2><p className="muted" style={{ margin: "4px 0 0" }}>{label(g.scope)} · {LAYOUT[g.layout]} · {g.topic}</p></div>
              <div className="row">
                <a className="btn sm" href={imgUrl(g, true)}>Download PNG</a>
                <button className="btn sm ghost" onClick={remove}>Delete</button>
              </div>
            </div>
            <div className="ig-wrap">
              <img className="ig-preview" key={g.updated} src={imgUrl(g)} alt={g.title} />
              <div className="stack" style={{ flex: 1, minWidth: 0 }}>
                <div className="card form">
                  <h3 style={{ margin: 0 }}>Ask for changes</h3>
                  <textarea rows={3} value={change} onChange={(e) => setChange(e.target.value)} placeholder="e.g. Make the left figure a netballer landing. Use pink for the risky side. Make it steps instead." />
                  <div><button className="btn sm" disabled={!!busy || !change.trim()} onClick={revise}>{busy === "revise" ? `Redrawing… ${secs}s` : "Make the change"}</button></div>
                  <p className="muted" style={{ margin: 0 }}>Claude redraws the drawings or layout; edit the words directly below.</p>
                </div>
                <div className="card form">
                  <h3 style={{ margin: 0 }}>Words</h3>
                  <label><span>Title</span><input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
                  <label><span>Subtitle</span><input value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} /></label>
                  {draft.items.map((it, i) => (
                    <div key={i} className="ig-item">
                      <input value={it.label} onChange={(e) => setItem(i, "label", e.target.value)} placeholder="Label" />
                      <input value={it.value} onChange={(e) => setItem(i, "value", e.target.value)} placeholder="Number" style={{ width: 90 }} />
                      <select value={it.color} onChange={(e) => setItem(i, "color", e.target.value)}>{accents.map((a) => <option key={a}>{a}</option>)}</select>
                      <textarea rows={2} value={it.text} onChange={(e) => setItem(i, "text", e.target.value)} />
                    </div>
                  ))}
                  <label><span>Takeaway</span><input value={draft.takeaway} onChange={(e) => setDraft({ ...draft, takeaway: e.target.value })} /></label>
                  {dirty && <div><button className="btn sm" disabled={!!busy} onClick={() => save(false)}>{busy === "save" ? "Saving…" : "Update the image"}</button></div>}
                </div>
              </div>
            </div>
            <div className="cols" style={{ marginTop: 12 }}>
              <div className="card form">
                <h3 style={{ margin: 0 }}>Caption</h3>
                <textarea rows={8} value={draft.caption} onChange={(e) => setDraft({ ...draft, caption: e.target.value })} />
                <label><span>Hashtags (space-separated)</span><input value={draft.hashtags.map((h) => `#${h}`).join(" ")} onChange={(e) => setDraft({ ...draft, hashtags: e.target.value.split(/[\s,]+/).map((h) => h.replace(/^#/, "")).filter(Boolean) })} /></label>
                <div><button type="button" className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(`${draft.caption}\n\n${draft.hashtags.map((h) => `#${h}`).join(" ")}`); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "Copied" : "Copy caption + hashtags"}</button></div>
              </div>
              <div className="stack">
                {draft.evidence.length > 0 && (
                  <div className="card">
                    <h3 style={{ marginTop: 0 }}>Evidence behind it</h3>
                    <ul>{draft.evidence.map((id) => <li key={id}><a href={`/philosophy/sources#${id}`} target="_blank">{id}</a></li>)}</ul>
                  </div>
                )}
                <div className="studio-save card">
                  <label><span>Library category</span>
                    <select value={saveCat} onChange={(e) => setSaveCat(e.target.value)}>
                      <option value="general">General training</option>
                      {scopes.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
                    </select>
                  </label>
                  <button className="btn" disabled={!!busy} onClick={() => save(true)}>{busy === "save" ? "Saving…" : g.saved_at ? (dirty ? "Save changes" : "Saved ✓ · save again") : "Save to content library"}</button>
                  {note && <p className="okmsg">{note}</p>}
                  {err && <p className="errmsg">{err}</p>}
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      <section className="studio-lib">
        <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
          <h2 style={{ margin: 0 }}>Infographic library</h2>
          <div className="filters">
            <button className={libCat === "all" ? "on" : ""} onClick={() => setLibCat("all")}>All</button>
            <button className={libCat === "general" ? "on" : ""} onClick={() => setLibCat("general")}>General training</button>
            {scopes.map((s) => <button key={s.slug} className={libCat === s.slug ? "on" : ""} onClick={() => setLibCat(s.slug)}>{s.title}</button>)}
          </div>
        </div>
        {!lib ? <p className="muted">Loading…</p> : !libItems.length ? <p className="muted">Nothing saved here yet. Open an infographic and click “Save to content library”.</p> : groups.map((grp) => (
          <div key={grp.label}>
            <h3 className="lib-h">{grp.label} <span className="muted">({grp.items.length})</span></h3>
            <div className="lib-grid">
              {grp.items.map((x) => (
                <button key={x.id} className={`lib-card${g?.id === x.id ? " on" : ""}`} onClick={() => { open(x.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  <img src={imgUrl({ id: x.id, updated: x.saved_at })} alt="" loading="lazy" />
                  <strong>{x.title}</strong>
                  <span className="muted">{new Date(x.saved_at).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
