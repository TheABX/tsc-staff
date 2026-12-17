"use client";

import { upload } from "@vercel/blob/client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Carousel } from "@/lib/studio";
import type { CarouselReel } from "@/lib/carouselReel";
import { downloadSaved } from "@/components/ReelStudio";

const W = 1080;
const H = 1920;
const HOOK_SECONDS = 5;
const LEAD = 0.35; // pause before the voice starts on each slide
const TAIL = 0.8; // pause after it finishes
const FADE = 0.35;
const mediaUrl = (p: string) => `/api/studio/reels/media?p=${encodeURIComponent(p)}`;
const frameUrl = (c: Carousel, n: number, part: "text" | "bg") => `/api/studio/slide?id=${c.id}&n=${n}&reel=${part}&v=${encodeURIComponent(c.updated)}`;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error("A slide image couldn't be loaded.")); i.src = src; });
}

/**
 * Finds where each slide's part starts in one voice clip that reads several slides.
 * The voice pauses between slides (a blank line in the text), so each boundary is the pause nearest to where the
 * slide's share of the text says it should be. Returns [start, end] in seconds for each line.
 */
export function splitClip(buf: AudioBuffer, lines: string[]): [number, number][] {
  const data = buf.getChannelData(0);
  const step = Math.round(buf.sampleRate * 0.01); // 10 ms frames
  const rms: number[] = [];
  for (let i = 0; i + step <= data.length; i += step) {
    let s = 0;
    for (let j = i; j < i + step; j++) s += data[j] * data[j];
    rms.push(Math.sqrt(s / step));
  }
  const sorted = [...rms].sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.95)] || 1;
  const quiet = (k: number) => rms[k] < loud * 0.06;
  let a = 0; while (a < rms.length && quiet(a)) a++; // first and last sound
  let z = rms.length - 1; while (z > a && quiet(z)) z--;
  const gaps: { mid: number; len: number; from: number; to: number }[] = [];
  for (let k = a; k <= z; k++) {
    if (!quiet(k)) continue;
    let e = k; while (e <= z && quiet(e)) e++;
    if (e - k >= 15) gaps.push({ mid: (k + e) / 2, len: e - k, from: k, to: e }); // pauses of 150 ms or more
    k = e;
  }
  const chars = lines.map((l) => l.length + 12); // a little extra per slide for the pause itself
  const totalChars = chars.reduce((x, y) => x + y, 0);
  const span = z - a;
  const cuts: { from: number; to: number }[] = [];
  let used = 0, after = a;
  for (let i = 0; i < lines.length - 1; i++) {
    used += chars[i];
    const expect = a + (span * used) / totalChars;
    // Longer pauses near the expected spot win; a pause can't be before the previous cut.
    const best = gaps.filter((g) => g.from > after && Math.abs(g.mid - expect) < span * 0.2)
      .sort((x, y) => (y.len - Math.abs(y.mid - expect) * 0.15) - (x.len - Math.abs(x.mid - expect) * 0.15))[0];
    const cut = best ? { from: best.from, to: best.to } : { from: Math.round(expect), to: Math.round(expect) };
    cuts.push(cut);
    after = cut.to;
  }
  const out: [number, number][] = [];
  let start = a;
  for (let i = 0; i < lines.length; i++) {
    const end = i < cuts.length ? cuts[i].from : z + 1;
    out.push([start / 100, end / 100]);
    if (i < cuts.length) start = cuts[i].to;
  }
  return out;
}

/** Renders the reel in the browser: hook video (or photo) with the hook text, then each slide while its voice clip plays. */
/** Browsers (Safari above all) only let a page play sound or video right after a click. Called at the very start of a
 *  click handler, before any await, this unlocks one AudioContext and one video element that the render then reuses. */
type Unlocked = { ac: AudioContext; video: HTMLVideoElement };
function unlockMedia(src?: string): Unlocked {
  const ac = new AudioContext();
  void ac.resume().catch(() => {});
  const video = document.createElement("video");
  video.muted = true; video.playsInline = true; video.loop = true; video.preload = "auto";
  video.setAttribute("muted", ""); video.setAttribute("playsinline", "");
  video.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
  document.body.appendChild(video);
  if (src) { video.src = src; video.play().then(() => video.pause(), () => {}); }
  return { ac, video };
}
const NEEDS_CLICK = "The hook video is ready, but this browser only plays video and sound right after a click. Click Re-render only to finish the reel.";

async function renderCarouselReel(c: Carousel, useVideo: boolean, onProgress: (p: number) => void, unlocked?: Unlocked): Promise<Blob> {
  const r = c.reel!;
  const n = c.slides.length + 1;
  const ac = unlocked?.ac ?? new AudioContext();
  if (ac.state === "suspended") { try { await ac.resume(); } catch {} }
  if (ac.state === "suspended") throw new Error(NEEDS_CLICK);
  // Voice: usually one clip for the whole reel, cut into one piece per slide at the pauses.
  const pieces: { buf: AudioBuffer; from: number; dur: number }[] = new Array(n);
  for (const x of r.narration) {
    const res = await fetch(mediaUrl(x.path));
    if (!res.ok) throw new Error("A voice clip couldn't be loaded.");
    const buf = await ac.decodeAudioData(await res.arrayBuffer());
    const lines = Array.isArray(x.lines) ? x.lines : [""];
    splitClip(buf, lines).forEach(([a, b], k) => { if (x.n + k < n) pieces[x.n + k] = { buf, from: a, dur: Math.max(0.1, b - a) }; });
  }
  if (pieces.some((p) => !p)) throw new Error("The voiceover doesn't cover every slide. Click Generate reel again to record it.");
  const hookText = await loadImg(frameUrl(c, 0, "text"));
  const slides = await Promise.all(Array.from({ length: n - 1 }, (_, i) => loadImg(frameUrl(c, i + 1, "text"))));
  let video: HTMLVideoElement | null = null;
  let photo: HTMLImageElement | null = null;
  if (useVideo && r.video) {
    video = unlocked?.video ?? document.createElement("video");
    video.muted = true; video.loop = true; video.playsInline = true; video.preload = "auto";
    const src = mediaUrl(r.video.path);
    if (!video.src.endsWith(src)) video.src = src;
    if (video.readyState < 4) await new Promise<void>((res, rej) => { video!.oncanplaythrough = () => res(); video!.onerror = () => rej(new Error("The hook video couldn't be loaded.")); });
  } else photo = await loadImg(frameUrl(c, 0, "bg"));

  // Timeline: each part lasts as long as its voice clip plus short pauses; the hook at least the video's length.
  const durs = pieces.map((p, i) => Math.max(i === 0 ? HOOK_SECONDS : 3, LEAD + p.dur + TAIL));
  const starts = durs.map((_, i) => durs.slice(0, i).reduce((s, d) => s + d, 0));
  const total = starts[n - 1] + durs[n - 1];

  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d")!;
  const dest = ac.createMediaStreamDestination();
  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mime = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
  const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 10_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise<void>((res) => { rec.onstop = () => res(); });

  const cover = (img: CanvasImageSource, iw: number, ih: number, zoom = 1) => {
    const s = Math.max(W / iw, H / ih) * zoom;
    g.drawImage(img, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
  };
  const part = (i: number, t: number) => {
    if (i === 0) {
      g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
      if (video && video.videoWidth) cover(video, video.videoWidth, video.videoHeight);
      else if (photo) cover(photo, photo.naturalWidth, photo.naturalHeight, 1 + 0.06 * Math.min(1, t / durs[0])); // slow push-in on the photo
      g.drawImage(hookText, 0, 0, W, H);
    } else g.drawImage(slides[i - 1], 0, 0, W, H);
  };
  const draw = (t: number) => {
    let i = 0;
    while (i < n - 1 && t >= starts[i + 1]) i++;
    const into = t - starts[i];
    part(i, into);
    if (i > 0 && into < FADE) { // cross-fade from the slide before
      g.save(); g.globalAlpha = 1 - into / FADE; part(i - 1, durs[i - 1]); g.restore();
    }
    onProgress(Math.min(1, t / total));
  };

  draw(0);
  rec.start(1000);
  const t0 = ac.currentTime + 0.15;
  pieces.forEach((p, i) => { const s = ac.createBufferSource(); s.buffer = p.buf; s.connect(dest); s.start(t0 + starts[i] + LEAD, p.from, p.dur + 0.05); });
  if (video) {
    video.currentTime = 0;
    try { await video.play(); } catch (e: any) {
      rec.stop(); await stopped;
      throw new Error(e?.name === "NotAllowedError" ? NEEDS_CLICK : `The hook video couldn't play: ${e?.message ?? e}`);
    }
  }
  await new Promise<void>((res) => {
    const loop = () => {
      const t = Math.max(0, ac.currentTime - t0);
      draw(Math.min(t, total));
      if (t >= total + 0.3) return res();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  rec.stop();
  await stopped;
  video?.pause();
  await ac.close();
  return new Blob(chunks, { type: (mime || "video/webm").split(";")[0] });
}

interface Props {
  c: Carousel;
  voices: { id: string; label: string }[];
  dirty: boolean;
  /** Saves unsaved slide edits first, so the reel uses the latest text. */
  saveFirst: () => Promise<Carousel | null>;
  onChange: (c: Carousel) => void;
  onLibrary: () => void;
}

type Step = "" | "plan" | "start" | "video" | "render" | "upload";

/** Carousel Reel: AI voice + 5-second hook video, turned into a vertical reel and saved to the library. */
export default function CarouselReelPanel({ c, voices, dirty, saveFirst, onChange, onLibrary }: Props) {
  const r = c.reel;
  const [open, setOpen] = useState(!!r);
  const [voice, setVoice] = useState(r?.voice ?? voices[0]?.id ?? "");
  const [prompt, setPrompt] = useState(r?.video_prompt ?? "");
  const [script, setScript] = useState<string[]>(r?.script ?? []);
  const [step, setStep] = useState<Step>("");
  const [pct, setPct] = useState(0);
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const auto = useRef(false); // render as soon as the video is ready
  const unlocks = useRef<Unlocked | null>(null); // playback unlocked by the last click, for the automatic render
  const cRef = useRef(c);
  cRef.current = c;

  // A different post was opened: show its reel settings.
  useEffect(() => {
    setOpen(!!c.reel); setVoice(c.reel?.voice ?? voices[0]?.id ?? ""); setPrompt(c.reel?.video_prompt ?? ""); setScript(c.reel?.script ?? []);
    setErr(""); setNote(""); auto.current = false;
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

  /** Renders, uploads and saves to the library as a Carousel Reel. */
  const render = useCallback(async (useVideo: boolean, fresh?: Carousel, unlocked?: Unlocked) => {
    const cur = fresh ?? cRef.current; // fresh: the carousel just returned by the server (state may not have caught up yet)
    if (!cur.reel?.narration?.length) return setErr("The voiceover isn't ready.");
    setErr(""); setNote(""); setStep("render"); setPct(0);
    const media = unlocked ?? unlocks.current ?? undefined;
    unlocks.current = null;
    try {
      const blob = await renderCarouselReel(cur, useVideo, setPct, media);
      setStep("upload");
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      const p = `studio/carousels/media/${cur.id}-${Date.now().toString(36)}r.${ext}`;
      await upload(p, blob, { access: "private", handleUploadUrl: "/api/blob-upload", contentType: blob.type, multipart: blob.size > 20 * 1024 * 1024 });
      const res = await fetch(`/api/studio/carousels/${cur.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reel_export: { path: p, type: blob.type }, reel_library: true }) });
      if (!res.ok) throw new Error("The reel was made but couldn't be saved.");
      const { db_status, reel_db_status, ...j } = await res.json();
      onChange(j); onLibrary();
      setNote(`Saved to the content library as a Carousel Reel${reel_db_status && reel_db_status !== "saved" ? ` (${reel_db_status})` : ""}.${ext === "webm" ? " This browser could only record WebM; Instagram wants MP4, so render in a recent Chrome or Safari." : ""}`);
    } catch (e: any) { setErr(e.message ?? String(e)); } finally {
      setStep("");
      if (media) { media.video.remove(); void media.ac.close().catch(() => {}); }
    }
  }, [onChange, onLibrary]);
  /** Click handler for the render buttons: unlock playback first, synchronously. */
  const clickRender = (useVideo: boolean) => {
    const v = cRef.current.reel?.video;
    render(useVideo, undefined, unlockMedia(useVideo && v ? mediaUrl(v.path) : undefined));
  };

  // While the hook video is being made, check every 6 seconds; render once it's ready.
  useEffect(() => {
    if (!c.reel?.video_job) return;
    setStep((s) => s || "video");
    let stop = false;
    const tick = async () => {
      if (stop) return;
      try {
        const j = await post({ action: "reel-status" });
        if (j.reel?.video_job) return void setTimeout(tick, 6000);
        setStep("");
        if (j.reel?.video && auto.current && !j.reel.narration_error) { auto.current = false; render(true, j); }
      } catch (e: any) { setErr(e.message); setStep(""); }
    };
    const t = setTimeout(tick, 6000);
    return () => { stop = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.reel?.video_job ? JSON.stringify(c.reel.video_job.operation) : ""]);

  async function generate(newVideo = false) {
    // Unlock playback while this click still counts, so the automatic render after the video arrives may play it.
    if (unlocks.current) { unlocks.current.video.remove(); void unlocks.current.ac.close().catch(() => {}); }
    const v = cRef.current.reel?.video;
    unlocks.current = unlockMedia(!newVideo && v ? mediaUrl(v.path) : undefined);
    setErr(""); setNote("");
    if (dirty && !(await saveFirst())) return setErr("Couldn't save your slide edits.");
    setStep("start");
    try {
      const j = await post({ action: "reel-start", voice, video_prompt: prompt, script, new_video: newVideo });
      const x = j.reel!;
      if (x.narration_error) { setStep(""); return setErr(`The voiceover couldn't be made: ${x.narration_error}`); }
      if (x.video_job) { auto.current = true; setStep("video"); return; }
      setStep("");
      if (x.video) render(true, j);
      // On a video error the panel offers to render with the hook photo instead.
    } catch (e: any) { setErr(e.message); setStep(""); }
  }

  const busy = !!step;
  const lines = [c.hook.title, ...c.slides.map((s) => s.heading)];
  const estSecs = script.reduce((s, l, i) => s + Math.max(i === 0 ? HOOK_SECONDS : 3, words(l) / 2.6 + LEAD + TAIL), 0);
  const stepText: Record<Step, string> = {
    "": "", plan: `Writing the voiceover and video prompt… ${secs}s`, start: `Recording the voiceover and starting the hook video… ${secs}s`,
    video: `Making the 5-second hook video… ${secs}s (usually 1–4 minutes; keep this page open)`,
    render: `Rendering the reel… ${Math.round(pct * 100)}% (plays in real time; keep this tab visible)`, upload: "Saving the reel…",
  };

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
        {r?.video_error && r.narration?.length > 0 && !busy && <button className="btn ghost" onClick={() => clickRender(false)}>Render with the hook photo instead</button>}
        {r?.narration?.length && r.video && !busy ? <button className="btn ghost" onClick={() => clickRender(true)}>Re-render only</button> : null}
        {step && <span className="muted">{stepText[step]}</span>}
      </div>
      {step === "render" && <div className="creel-bar"><div style={{ width: `${pct * 100}%` }} /></div>}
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
