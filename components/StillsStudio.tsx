"use client";

import { useCallback, useEffect, useState } from "react";
import type { Carousel } from "@/lib/studio";
import CarouselReelPanel from "@/components/CarouselReelPanel";

interface Props {
  scopes: { slug: string; title: string }[];
  topics: Record<string, string[]>;
  voices: { id: string; label: string }[];
}
type Summary = { id: string; created: string; scope: string; topic: string; hook: { title: string } };
type BatchItem = { scope: string; topic: string; angle: string; status: "waiting" | "writing" | "done" | "failed"; id?: string; title?: string; error?: string };
type LibItem = { id: string; carousel_id: string; reel: boolean; category: string; category_label: string; topic: string; title: string; saved_at: string; has_image: boolean };

const slideUrl = (c: Carousel, n: number, dl = false) => `/api/studio/slide?id=${c.id}&n=${n}&v=${encodeURIComponent(c.updated)}${dl ? "&dl=1" : ""}`;

/** Instagram stills: make a carousel from the philosophy, edit its text, swap the hook photo, download the slides. */
export default function StillsStudio({ scopes, topics, voices }: Props) {
  const [list, setList] = useState<Summary[]>([]);
  const [c, setC] = useState<Carousel | null>(null);
  const [draft, setDraft] = useState<Carousel | null>(null);
  const [scope, setScope] = useState("general");
  const [topic, setTopic] = useState("");
  const [custom, setCustom] = useState("");
  const [angle, setAngle] = useState("");
  const [count, setCount] = useState(6);
  const [busy, setBusy] = useState<"" | "write" | "save" | "image">("");
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [lib, setLib] = useState<{ items: LibItem[]; source: string } | null>(null);
  const [libCat, setLibCat] = useState("all");
  const [saveCat, setSaveCat] = useState("general");
  const [note, setNote] = useState("");
  const [mode, setMode] = useState<"one" | "batch">("one");
  const [howMany, setHowMany] = useState(4);
  const [batch, setBatch] = useState<{ planning: boolean; items: BatchItem[]; error?: string } | null>(null);
  const label = (s: string) => (s === "general" ? "General training" : scopes.find((x) => x.slug === s)?.title ?? s);

  const loadList = useCallback(() => {
    fetch("/api/studio/carousels").then((r) => r.json()).then(setList).catch(() => {});
    fetch("/api/studio/library").then((r) => r.json()).then(setLib).catch(() => {});
  }, []);
  const open = useCallback(async (id: string) => {
    setErr("");
    const r = await fetch(`/api/studio/carousels/${id}`);
    if (!r.ok) return setErr("Couldn't open that post.");
    const j = await r.json();
    setC(j); setDraft(j); setNote(""); setSaveCat(j.category ?? j.scope);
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

  /** Plans a varied set of posts, then writes them two at a time. */
  async function createBatch() {
    setErr(""); setBatch({ planning: true, items: [] });
    let items: BatchItem[] = [];
    try {
      const r = await fetch("/api/studio/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scope, n: howMany, angle }) });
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
          const r = await fetch("/api/studio/carousels", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ scope: it.scope, topic: it.topic, angle: [it.angle, angle].filter(Boolean).join("\n"), count }) });
          const j = await r.json().catch(() => ({ error: `The server stopped responding (${r.status}).` }));
          if (!r.ok || j.error) throw new Error(j.error);
          const c2 = await fetch(`/api/studio/carousels/${j.id}`).then((x) => x.json()).catch(() => null);
          update(i, { status: "done", id: j.id, title: c2?.hook?.title });
          loadList();
        } catch (e: any) { update(i, { status: "failed", error: e.message }); }
      }
    };
    await Promise.all([worker(), worker()]);
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "batch") return createBatch();
    const t = (topic === "__custom" ? custom : topic === "__auto" ? "Choose the single most valuable, practical idea in the philosophy for this audience that most athletes get wrong." : topic).trim();
    if (!t) return setErr("Choose a topic or type your own.");
    setBusy("write"); setErr("");
    try {
      const r = await fetch("/api/studio/carousels", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scope, topic: t, angle, count }) });
      const j = await r.json().catch(() => ({ error: `The server stopped responding (${r.status}).` }));
      if (!r.ok || j.error) throw new Error(j.error);
      await open(j.id); loadList();
    } catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  }

  /** Saves the edits and puts the post in the content library (Blob + Supabase). */
  async function save() {
    if (!draft) return;
    setBusy("save"); setErr(""); setNote("");
    const r = await fetch(`/api/studio/carousels/${draft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...draft, library: true, category: saveCat }) });
    if (r.ok) {
      const { db_status, ...j } = await r.json();
      setC(j); setDraft(j); loadList();
      setNote(db_status === "saved" ? "Saved to the content library." : `Saved to the content library (${db_status}).`);
    } else setErr("Couldn't save.");
    setBusy("");
  }

  /** Saves text edits without adding to the library (used before making a reel). */
  async function saveText(): Promise<Carousel | null> {
    if (!draft) return null;
    const r = await fetch(`/api/studio/carousels/${draft.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...draft, reel: undefined }) });
    if (!r.ok) return null;
    const { db_status, reel_db_status, ...j } = await r.json();
    setC(j); setDraft(j); loadList();
    return j;
  }
  const reelChanged = useCallback((j: Carousel) => {
    setC((old) => (old && old.id === j.id ? { ...old, reel: j.reel, updated: j.updated } : old));
    setDraft((d) => (d && d.id === j.id ? { ...d, reel: j.reel, updated: j.updated } : d));
  }, []);

  async function newImage() {
    if (!draft) return;
    setBusy("image"); setErr("");
    const r = await fetch(`/api/studio/carousels/${draft.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "image", image_prompt: draft.image_prompt }) });
    if (r.ok) { const j = await r.json(); setC(j); setDraft({ ...draft, image: j.image, image_error: j.image_error, updated: j.updated }); } else setErr("Couldn't make a new image.");
    setBusy("");
  }

  async function remove() {
    if (!c || !confirm("Delete this post and its slides?")) return;
    await fetch(`/api/studio/carousels/${c.id}`, { method: "DELETE" });
    setC(null); setDraft(null); history.replaceState(null, "", location.pathname); loadList();
  }

  function downloadAll() {
    if (!c) return;
    for (let n = 0; n <= c.slides.length; n++) {
      setTimeout(() => { const a = document.createElement("a"); a.href = slideUrl(c, n, true); a.download = ""; document.body.appendChild(a); a.click(); a.remove(); }, n * 600);
    }
  }

  const dirty = !!c && !!draft && JSON.stringify({ ...c, updated: "" }) !== JSON.stringify({ ...draft, updated: "" });
  const libItems = (lib?.items ?? []).filter((x) => libCat === "all" || x.category === libCat);
  const groups = Array.from(new Set(libItems.map((x) => x.category_label))).map((g) => ({ label: g, items: libItems.filter((x) => x.category_label === g) }));
  const setSlide = (i: number, k: "heading" | "body", v: string) => draft && setDraft({ ...draft, slides: draft.slides.map((s, j) => (j === i ? { ...s, [k]: v } : s)) });
  const opts = topics[scope] ?? [];

  return (
    <div className="studio">
      <aside className="studio-side">
        <button className="btn sm" onClick={() => { setC(null); setDraft(null); history.replaceState(null, "", location.pathname); }}>+ New post</button>
        <h4>Previous posts</h4>
        {list.length ? list.map((p) => (
          <button key={p.id} className={`studio-item${c?.id === p.id ? " on" : ""}`} onClick={() => open(p.id)}>
            <strong>{p.hook?.title || p.topic}</strong>
            <span className="muted">{label(p.scope)} · {new Date(p.created).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}</span>
          </button>
        )) : <p className="muted">None yet.</p>}
      </aside>

      <section className="studio-main">
        {batch && (
          <div className="card batch">
            <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <h3 style={{ margin: 0 }}>Batch {batch.planning ? "· planning a varied set…" : `· ${batch.items.filter((x) => x.status === "done").length} of ${batch.items.length} done`}</h3>
              {!batch.planning && !batch.items.some((x) => x.status === "waiting" || x.status === "writing") && <button className="chip" onClick={() => setBatch(null)}>Close</button>}
            </div>
            {batch.error && <p className="errmsg">{batch.error}</p>}
            {batch.items.some((x) => x.status === "writing") && <p className="muted" style={{ margin: "4px 0" }}>Writing two at a time, about 1–2 minutes each. Keep this page open; you can open finished posts meanwhile.</p>}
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
        {!c ? (
          <form onSubmit={create} className="card form two">
            <div className="full row" style={{ justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>New carousel</h3>
              <div className="filters">
                <button type="button" className={mode === "one" ? "on" : ""} onClick={() => { setMode("one"); if (scope === "mix") setScope("general"); }}>One post</button>
                <button type="button" className={mode === "batch" ? "on" : ""} onClick={() => setMode("batch")}>Several varied posts</button>
              </div>
            </div>
            <label><span>Audience</span>
              <select value={scope} onChange={(e) => { setScope(e.target.value); setTopic(""); }}>
                {mode === "batch" && <option value="mix">Mix: general and every sport</option>}
                <option value="general">General training (any sport)</option>
                {scopes.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
              </select>
            </label>
            <label><span>Text slides after the hook</span>
              <select value={count} onChange={(e) => setCount(Number(e.target.value))}>{[3, 4, 5, 6, 7, 8].map((n) => <option key={n}>{n}</option>)}</select>
            </label>
            {mode === "batch" && <label className="full"><span>How many posts?</span><input type="number" min={2} max={10} value={howMany} onChange={(e) => setHowMany(Math.min(10, Math.max(2, Number(e.target.value) || 2)))} /></label>}
            {mode === "one" && <label className="full"><span>Topic, from the philosophy</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">Choose a topic…</option>
                <option value="__auto">Surprise me: Claude picks a high-value topic</option>
                {opts.map((t) => <option key={t} value={t}>{t}</option>)}
                <option value="__custom">My own topic…</option>
              </select>
            </label>}
            {mode === "one" && topic === "__custom" && <label className="full"><span>Your topic</span><input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. Why young runners should lift weights" /></label>}
            <label className="full"><span>Angle or notes (optional)</span><textarea rows={2} value={angle} onChange={(e) => setAngle(e.target.value)} placeholder="e.g. Aim at parents of 13–16-year-olds. Bust the 'weights stunt growth' myth." /></label>
            <div className="full">
              {mode === "one"
                ? <button className="btn" disabled={!!busy}>{busy === "write" ? `Writing slides and making the photo… ${secs}s` : "Create carousel"}</button>
                : <button className="btn" disabled={!!batch && (batch.planning || batch.items.some((x) => x.status === "waiting" || x.status === "writing"))}>Create {howMany} varied posts</button>}
              {busy === "write" && <span className="muted"> Usually 1–2 minutes.</span>}
            </div>
            {err && <p className="errmsg full">{err}</p>}
          </form>
        ) : draft && (
          <>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <div><h2 style={{ margin: 0 }}>{c.hook.title}</h2><p className="muted" style={{ margin: "4px 0 0" }}>{label(c.scope)} · {c.topic}</p></div>
              <div className="row">
                <button className="btn sm" onClick={downloadAll}>Download all slides</button>
                <button className="btn sm ghost" onClick={remove}>Delete</button>
              </div>
            </div>
            {c.image_error && <p className="errmsg">The hook photo couldn&apos;t be made: {c.image_error}</p>}
            <div className="slides">
              {Array.from({ length: c.slides.length + 1 }, (_, n) => (
                <figure key={`${n}-${c.updated}`}>
                  <img src={slideUrl(c, n)} alt={`Slide ${n + 1}`} loading="lazy" />
                  <figcaption><span>{n === 0 ? "Hook" : `Slide ${n + 1}`}</span><a href={slideUrl(c, n, true)}>Download</a></figcaption>
                </figure>
              ))}
            </div>
            {dirty && <p className="muted">You have unsaved changes. Save to update the slides.</p>}
            <div id="carousel-reel"><CarouselReelPanel c={c} voices={voices} dirty={dirty} saveFirst={saveText} onChange={reelChanged} onLibrary={loadList} /></div>

            <div className="cols" style={{ marginTop: 12 }}>
              <div className="stack">
                <div className="card form">
                  <h3 style={{ margin: 0 }}>Hook slide</h3>
                  <label><span>Headline</span><input value={draft.hook.title} onChange={(e) => setDraft({ ...draft, hook: { ...draft.hook, title: e.target.value } })} /></label>
                  <label><span>Sub-line</span><input value={draft.hook.sub} onChange={(e) => setDraft({ ...draft, hook: { ...draft.hook, sub: e.target.value } })} /></label>
                  <label><span>Photo prompt</span><textarea rows={3} value={draft.image_prompt} onChange={(e) => setDraft({ ...draft, image_prompt: e.target.value })} /></label>
                  <div><button type="button" className="btn sm ghost" disabled={!!busy} onClick={newImage}>{busy === "image" ? `Making a new photo… ${secs}s` : "Make a new photo"}</button></div>
                </div>
                {draft.slides.map((s, i) => (
                  <div key={i} className="card form">
                    <h3 style={{ margin: 0 }}>Slide {i + 2}</h3>
                    <label><span>Heading</span><input value={s.heading} onChange={(e) => setSlide(i, "heading", e.target.value)} /></label>
                    <label><span>Text <span className="muted">({s.body.split(/\s+/).filter(Boolean).length} words; aim for 40 or fewer)</span></span><textarea rows={3} value={s.body} onChange={(e) => setSlide(i, "body", e.target.value)} /></label>
                  </div>
                ))}
              </div>
              <div className="stack">
                <div className="card form">
                  <h3 style={{ margin: 0 }}>Caption</h3>
                  <textarea rows={9} value={draft.caption} onChange={(e) => setDraft({ ...draft, caption: e.target.value })} />
                  <label><span>Hashtags (space-separated)</span><input value={draft.hashtags.map((h) => `#${h}`).join(" ")} onChange={(e) => setDraft({ ...draft, hashtags: e.target.value.split(/[\s,]+/).map((h) => h.replace(/^#/, "")).filter(Boolean) })} /></label>
                  <div><button type="button" className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(`${draft.caption}\n\n${draft.hashtags.map((h) => `#${h}`).join(" ")}`); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "Copied" : "Copy caption + hashtags"}</button></div>
                </div>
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
                  <button className="btn" disabled={!!busy} onClick={save}>{busy === "save" ? "Saving…" : c.saved_at ? (dirty ? "Save changes" : "Saved ✓ · save again") : "Save to content library"}</button>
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
          <h2 style={{ margin: 0 }}>Content library</h2>
          <div className="filters">
            <button className={libCat === "all" ? "on" : ""} onClick={() => setLibCat("all")}>All</button>
            <button className={libCat === "general" ? "on" : ""} onClick={() => setLibCat("general")}>General training</button>
            {scopes.map((s) => <button key={s.slug} className={libCat === s.slug ? "on" : ""} onClick={() => setLibCat(s.slug)}>{s.title}</button>)}
            <button className={libCat === "carousel-reel" ? "on" : ""} onClick={() => setLibCat("carousel-reel")}>Carousel Reels</button>
          </div>
        </div>
        {!lib ? <p className="muted">Loading…</p> : !libItems.length ? <p className="muted">Nothing saved here yet. Open a post and click “Save to content library”.</p> : groups.map((g) => (
          <div key={g.label}>
            <h3 className="lib-h">{g.label} <span className="muted">({g.items.length})</span></h3>
            <div className="lib-grid">
              {g.items.map((x) => (
                <button key={x.id} className={`lib-card${x.reel ? " creel-card" : ""}${c?.id === x.carousel_id ? " on" : ""}`} onClick={async () => {
                  await open(x.carousel_id);
                  if (x.reel) setTimeout(() => document.getElementById("carousel-reel")?.scrollIntoView({ behavior: "smooth" }), 300);
                  else window.scrollTo({ top: 0, behavior: "smooth" });
                }}>
                  {x.reel && <span className="creel-badge">▶ Reel</span>}
                  <img src={`/api/studio/slide?id=${x.carousel_id}&n=0&v=${encodeURIComponent(x.saved_at)}`} alt="" loading="lazy" />
                  <strong>{x.title}</strong>
                  <span className="muted">{new Date(x.saved_at).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {lib?.source === "blob" && (lib.items.length > 0) && <p className="muted" style={{ fontSize: 12 }}>Listed from file storage because the Supabase database key isn&apos;t set in Vercel yet; saved posts are copied to Supabase once it is (save them again).</p>}
      </section>
    </div>
  );
}
