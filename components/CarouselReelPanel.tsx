"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Carousel } from "@/lib/studio";
import type { CarouselReel } from "@/lib/carouselReel";
import { downloadSaved } from "@/components/ReelStudio";

const HOOK_SECONDS = 5;
const LEAD = 0.35; // pause before the voice starts on each slide (keep in step with lib/reelRender.ts)
const TAIL = 0.8;
const mediaUrl = (p: string) => `/api/studio/reels/media?p=${encodeURIComponent(p)}`;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

interface Props {
  c: Carousel;
  voices: { id: string; label: string }[];
  dirty: boolean;
  /** Saves unsaved slide edits first, so the reel uses the latest text. */
  saveFirst: () => Promise<Carousel | null>;
  onChange: (c: Carousel) => void;
  onLibrary: () => void;
}

type Step = "" | "plan" | "start";

/** Carousel Reel: AI voice + 5-second hook video, turned into a vertical reel and saved to the library. */
export default function CarouselReelPanel({ c, voices, dirty, saveFirst, onChange, onLibrary }: Props) {
  const r = c.reel;
  const [open, setOpen] = useState(!!r);
  const [voice, setVoice] = useState(r?.voice ?? voices[0]?.id ?? "");
  const [prompt, setPrompt] = useState(r?.video_prompt ?? "");
  const [script, setScript] = useState<string[]>(r?.script ?? []);
  const [step, setStep] = useState<Step>("");
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const cRef = useRef(c);
  cRef.current = c;

  // A different post was opened: show its reel settings.
  useEffect(() => {
    setOpen(!!c.reel); setVoice(c.reel?.voice ?? voices[0]?.id ?? ""); setPrompt(c.reel?.video_prompt ?? ""); setScript(c.reel?.script ?? []);
    setErr(""); setNote("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.id]);
  useEffect(() => {
    if (!step) return;
    setSecs(0);
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [step]);

  const post = useCallback(async (body: object) => {
    const res = await fetch(`/api/studio/carousels/${cRef.current.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({ error: `The server stopped responding (${res.status}).` }));
    if (!res.ok || j.error) throw new Error(j.error);
    onChange(j);
    return j as Carousel;
  }, [onChange]);

  async function plan() {
    setStep("plan"); setErr("");
    try {
      const j = await post({ action: "reel-plan", voice });
      setPrompt(j.reel!.video_prompt); setScript(j.reel!.script);
    } catch (e: any) { setErr(e.message); } finally { setStep(""); }
  }

  async function openPanel() {
    setOpen(true);
    if (!r?.script?.length) await plan();
  }

  // The server finishes the reel (hook video → render → library). While it works, check in every 6 seconds.
  const job = r?.render;
  const running = !!job && (job.state === "waiting" || job.state === "rendering");
  const watching = running || !!r?.video_job;
  const [since, setSince] = useState(0);
  useEffect(() => {
    if (!watching) return;
    const t0 = job?.started ? Date.parse(job.started) : Date.now();
    const s = setInterval(() => setSince(Math.max(0, Math.round((Date.now() - t0) / 1000))), 1000);
    let stop = false;
    const tick = async () => {
      if (stop) return;
      try {
        const j = await post({ action: "reel-status" });
        const st = j.reel?.render?.state;
        if (st === "done") { setNote("Saved to the content library as a Carousel Reel."); onLibrary(); return; }
        if (st === "error") return;
        if (st === "waiting" || st === "rendering" || j.reel?.video_job) setTimeout(tick, 6000);
      } catch { if (!stop) setTimeout(tick, 10000); }
    };
    const t = setTimeout(tick, 4000);
    return () => { stop = true; clearTimeout(t); clearInterval(s); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watching, job?.started]);

  async function generate(newVideo = false) {
    setErr(""); setNote("");
    if (dirty && !(await saveFirst())) return setErr("Couldn't save your slide edits.");
    setStep("start");
    try {
      const j = await post({ action: "reel-start", voice, video_prompt: prompt, script, new_video: newVideo });
      if (j.reel?.narration_error) setErr(`The voiceover couldn't be made: ${j.reel.narration_error}`);
    } catch (e: any) { setErr(e.message); } finally { setStep(""); }
  }
  async function rerender(useVideo: boolean) {
    setErr(""); setNote("");
    try { await post({ action: "reel-render", use_video: useVideo }); } catch (e: any) { setErr(e.message); }
  }

  const busy = !!step || running;
  const lines = [c.hook.title, ...c.slides.map((s) => s.heading)];
  const estSecs = script.reduce((s, l, i) => s + Math.max(i === 0 ? HOOK_SECONDS : 3, words(l) / 2.6 + LEAD + TAIL), 0);
  const stepText: Record<Step, string> = {
    "": "", plan: `Writing the voiceover and video prompt… ${secs}s`, start: `Recording the voiceover and starting the hook video… ${secs}s`,
  };
  const stageText: Record<string, string> = { voice: "preparing the voice", frames: "drawing the slides", encode: "encoding the video", upload: "saving" };
  const jobText = !running ? "" : r?.video_job
    ? `Making the 5-second hook video… ${since}s (usually 1–4 minutes)`
    : job!.state === "rendering" ? `Rendering the reel on the server: ${stageText[job!.stage ?? ""] ?? "working"}… ${since}s` : `Starting the render… ${since}s`;

  if (!open) {
    return (
      <div className="card creel">
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div><h3 style={{ margin: 0 }}>Carousel Reel</h3><p className="muted" style={{ margin: "4px 0 0" }}>Turn this post into a narrated vertical reel: an AI voice talks through each slide, and a 5-second AI video plays behind the hook.</p></div>
          <button className="btn" onClick={openPanel}>Generate reel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card creel form">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
        <h3 style={{ margin: 0 }}>Carousel Reel</h3>
        {r?.saved_at && <span className="okmsg" style={{ margin: 0 }}>In the library as a Carousel Reel</span>}
      </div>
      <div className="creel-grid">
        <div className="stack">
          <label><span>AI voice</span>
            <select value={voice} onChange={(e) => setVoice(e.target.value)} disabled={busy}>
              {voices.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
          </label>
          <label><span>Hook video prompt <span className="muted">(5 seconds, behind the hook slide; the hook text stays on top)</span></span>
            <textarea rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} disabled={busy} />
          </label>
          {r?.video && <p className="muted" style={{ margin: 0 }}>Hook video ready{r.video.prompt !== prompt ? " (from an earlier prompt; a new one is made when you generate)" : ""}. <a href={mediaUrl(r.video.path)} target="_blank">Watch it</a></p>}
          {r?.video_error && <div className="errmsg">The hook video couldn&apos;t be made: {r.video_error}</div>}
        </div>
        <div className="stack">
          <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
            <strong>Voiceover <span className="muted" style={{ fontWeight: 400 }}>· about {Math.round(estSecs)} s</span></strong>
            <button type="button" className="chip" disabled={busy} onClick={plan}>{step === "plan" ? "Writing…" : "Rewrite voiceover"}</button>
          </div>
          <p className="muted" style={{ margin: 0 }}>Spoken like a presenter: it talks about each slide rather than reading it out. Edit anything.</p>
          {script.length ? script.map((l, i) => (
            <label key={i}><span>{i === 0 ? "Hook" : `Slide ${i + 1}`} · <span className="muted">{lines[i]}</span> <span className="muted">({words(l)} words)</span></span>
              <textarea rows={i === 0 ? 2 : 3} value={l} disabled={busy} onChange={(e) => setScript(script.map((x, j) => (j === i ? e.target.value : x)))} />
            </label>
          )) : <p className="muted">{step === "plan" ? "Writing…" : "No voiceover yet."}</p>}
          {script.length > 0 && script.length !== c.slides.length + 1 && <p className="errmsg">The slides changed since this voiceover was written. Click “Rewrite voiceover”.</p>}
        </div>
      </div>
      <div className="row" style={{ alignItems: "center", flexWrap: "wrap" }}>
        <button className="btn" disabled={busy || !prompt.trim() || script.length !== c.slides.length + 1} onClick={() => generate(false)}>{r?.export ? "Generate the reel again" : "Generate reel"}</button>
        {r?.video && !busy && <button className="btn ghost" onClick={() => generate(true)}>New hook video</button>}
        {r?.video_error && r.narration?.length > 0 && !busy && <button className="btn ghost" onClick={() => rerender(false)}>Render with the hook photo instead</button>}
        {r?.narration?.length && r.video && !busy ? <button className="btn ghost" onClick={() => rerender(true)}>Re-render only</button> : null}
        {step && <span className="muted">{stepText[step]}</span>}
        {!step && running && <span className="muted">{jobText}</span>}
      </div>
      {running && <p className="muted" style={{ margin: 0 }}>This runs on the server: you can close this page. The reel appears here and in the content library when it&apos;s done.</p>}
      {job?.state === "error" && !busy && <p className="errmsg">The reel couldn&apos;t be rendered: {job.error}</p>}
      {job?.state === "done" && job.used_photo && r?.video_error && !busy && <p className="muted" style={{ margin: 0 }}>The hook video failed, so the hook photo was used instead.</p>}
      {err && <p className="errmsg">{err}</p>}
      {note && <p className="okmsg">{note}</p>}
      {r?.export && !busy && (
        <div className="row" style={{ alignItems: "flex-start", gap: 16 }}>
          <video key={r.export.path} className="reel-result" src={mediaUrl(r.export.path)} controls playsInline />
          <div className="stack">
            <button className="btn sm" onClick={() => downloadSaved(r.export!.path, `${c.id}-reel.${r.export!.type.includes("mp4") ? "mp4" : "webm"}`).catch((e) => setErr(e.message))}>Download reel</button>
            <span className="muted">Made {new Date(r.export.made).toLocaleString("en-AU", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
            <span className="muted">Caption and hashtags: use the post&apos;s caption.</span>
          </div>
        </div>
      )}
    </div>
  );
}

export type { CarouselReel };
