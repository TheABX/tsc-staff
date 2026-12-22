"use client";

import { upload } from "@vercel/blob/client";
import HookEditor from "@/components/HookEditor";
import RecordingPanel from "@/components/RecordingPanel";
import { useCallback, useEffect, useRef, useState } from "react";
import { HOOK_MAX, HOOK_MIN, HOOK_STYLES, missingPictures, type Hook } from "@/lib/hookStyles";
import type { Beat, Chart, Overlay, OverlayKind, OverlayPos, Reel } from "@/lib/reel";

interface Props {
  scopes: { slug: string; title: string }[];
  topics: Record<string, string[]>;
  lengths: Record<string, { label: string; words: string; seconds: number }>;
  sources: { id: string; label: string }[];
}
type Summary = { id: string; created: string; scope: string; topic: string; title: string; length: string; hasVideo: boolean; saved_at?: string };
type LibItem = { id: string; title: string; topic: string; sport: string; saved_at: string; has_export: boolean };
type Busy = "" | "write" | "script" | "upload" | "transcribe" | "place" | "overlay" | "image" | "render" | "save" | "hooks" | "hook-revise" | "hook-image";

const W = 1080;
const H = 1920;
const mediaUrl = (p: string) => `/api/studio/reels/media?p=${encodeURIComponent(p)}`;
const overlayUrl = (r: Reel, o: Overlay) => `/api/studio/reel-overlay?id=${r.id}&o=${o.id}&v=${encodeURIComponent(r.updated)}`;
const hookUrl = (r: Reel) => `/api/studio/reel-hook?id=${r.id}&v=${encodeURIComponent(r.updated)}`;
/** Marks the hook as the selected block on the timeline. */
const HOOK = "hook";
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const fmtT = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const KIND_LABEL: Record<OverlayKind, string> = { study: "Study", chart: "Chart", illustration: "Illustration", text: "Text" };

/** Where an overlay card sits in the 1080×1920 frame (the card is 4:3). */
function box(pos: OverlayPos) {
  if (pos === "full") { const w = W * 0.96; return { x: (W - w) / 2, y: (H - w * 0.75) / 2, w, h: w * 0.75, dim: true }; }
  const w = W * 0.86;
  return { x: (W - w) / 2, y: pos === "middle" ? (H - w * 0.75) / 2 : H * 0.07, w, h: w * 0.75, dim: false };
}

// ---------------------------------------------------------------- browser media helpers

async function videoInfo(url: string): Promise<{ duration: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => resolve({ duration: v.duration, width: v.videoWidth, height: v.videoHeight });
    v.onerror = () => reject(new Error("This video can't be read by the browser. Try an MP4 (H.264)."));
    v.src = url;
  });
}

/** Pulls the soundtrack out as 16 kHz mono WAV (small enough to transcribe). Null if the browser can't decode it. */
async function extractWav(file: File): Promise<Blob | null> {
  try {
    const ctx = new AudioContext();
    const audio = await ctx.decodeAudioData(await file.arrayBuffer());
    await ctx.close();
    const sr = 16000;
    const off = new OfflineAudioContext(1, Math.ceil(audio.duration * sr), sr);
    const src = off.createBufferSource();
    src.buffer = audio; src.connect(off.destination); src.start();
    const data = (await off.startRendering()).getChannelData(0);
    const buf = new ArrayBuffer(44 + data.length * 2);
    const dv = new DataView(buf);
    const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    str(0, "RIFF"); dv.setUint32(4, 36 + data.length * 2, true); str(8, "WAVE"); str(12, "fmt ");
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); str(36, "data"); dv.setUint32(40, data.length * 2, true);
    for (let i = 0; i < data.length; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
    return new Blob([buf], { type: "audio/wav" });
  } catch (e) {
    console.warn("Couldn't pull the audio out of the video:", e);
    return null;
  }
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error(`Couldn't load ${src}`)); i.src = src; });
}

/** Plays the video once into a canvas with the overlays drawn on top and records it (real time). */
async function renderReel(src: string, r: Reel, onProgress: (p: number) => void): Promise<Blob> {
  const imgs = new Map<string, HTMLImageElement>();
  for (const o of r.overlays) imgs.set(o.id, await loadImg(overlayUrl(r, o)));
  const hook = r.hook ? { img: await loadImg(hookUrl(r)), end: r.hook.seconds } : null;
  const v = document.createElement("video");
  v.src = src; v.playsInline = true; v.preload = "auto";
  await new Promise<void>((res, rej) => { v.oncanplay = () => res(); v.onerror = () => rej(new Error("The video couldn't be loaded for rendering.")); });
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d")!;
  const ac = new AudioContext();
  const dest = ac.createMediaStreamDestination();
  ac.createMediaElementSource(v).connect(dest);
  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mime = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
  const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 10_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise<void>((res) => { rec.onstop = () => res(); });

  const draw = () => {
    const t = v.currentTime;
    const s = Math.max(W / v.videoWidth, H / v.videoHeight);
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    g.drawImage(v, (W - v.videoWidth * s) / 2, (H - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
    if (hook && t < hook.end) {
      // Fully visible from the first frame (it is also the cover), with a quick settle for movement; fades at the end.
      const k = 1 + 0.06 * (1 - Math.min(1, t / 0.25)) ** 2;
      g.save();
      g.globalAlpha = Math.min(1, (hook.end - t) / 0.2);
      g.drawImage(hook.img, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k);
      g.restore();
    } else for (const o of r.overlays) {
      if (t < o.start || t > o.end) continue;
      const a = Math.min(1, (t - o.start) / 0.25, (o.end - t) / 0.25);
      const b = box(o.position);
      g.save();
      g.globalAlpha = Math.max(0, a);
      if (b.dim) { g.fillStyle = "rgba(0,0,0,0.85)"; g.fillRect(0, 0, W, H); }
      g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 40;
      g.drawImage(imgs.get(o.id)!, b.x, b.y, b.w, b.h);
      g.restore();
    }
    onProgress(Math.min(1, t / (v.duration || 1)));
  };
  let live = true;
  const loop = () => { if (!live) return; draw(); requestAnimationFrame(loop); };
  rec.start(1000);
  await v.play();
  loop();
  await new Promise<void>((res) => { v.onended = () => res(); });
  draw();
  live = false;
  rec.stop();
  await done;
  await ac.close();
  return new Blob(chunks, { type: (mime || "video/webm").split(";")[0] });
}

/** Downloads a saved reel file in 4 MB pieces (the media route serves byte ranges). */
export async function downloadSaved(p: string, name: string) {
  const parts: Blob[] = [];
  let from = 0;
  let total = Infinity;
  let type = "video/mp4";
  while (from < total) {
    const res = await fetch(mediaUrl(p), { headers: { Range: `bytes=${from}-` } });
    if (!res.ok) throw new Error("Download failed.");
    const cr = res.headers.get("content-range");
    type = res.headers.get("content-type") || type;
    const b = await res.blob();
    parts.push(b);
    from += b.size;
    total = cr ? Number(cr.split("/")[1]) : from;
    if (!b.size) break;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(parts, { type }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
}

// ---------------------------------------------------------------- component

/** Info Reel (Founder led): script → film → upload → overlays on a timeline → rendered MP4 → library. */
export default function ReelStudio({ scopes, topics, lengths, sources }: Props) {
  const [list, setList] = useState<Summary[]>([]);
  const [lib, setLib] = useState<LibItem[] | null>(null);
  const [r, setR] = useState<Reel | null>(null);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState("");
  const [scope, setScope] = useState("general");
  const [topic, setTopic] = useState("");
  const [custom, setCustom] = useState("");
  const [angle, setAngle] = useState("");
  const [length, setLength] = useState("medium");
  const [busy, setBusy] = useState<Busy>("");
  const [progress, setProgress] = useState("");
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [revise, setRevise] = useState("");
  const [localVideo, setLocalVideo] = useState<string | null>(null);
  const [rendered, setRendered] = useState<{ url: string; type: string } | null>(null);
  const [now, setNow] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [ovPrompt, setOvPrompt] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [frame, setFrame] = useState<string | null>(null); // first frame of the video, behind the hook previews
  const pending = useRef<{ overlays?: Overlay[]; hook?: Hook | null }>({}); // edits not sent yet
  const queue = useRef<Promise<unknown>>(Promise.resolve()); // saves run one at a time
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const label = (s: string) => (s === "general" ? "General training" : scopes.find((x) => x.slug === s)?.title ?? s);

  const loadList = useCallback(() => {
    fetch("/api/studio/reels").then((x) => x.json()).then(setList).catch(() => {});
    fetch("/api/studio/reels/library").then((x) => x.json()).then((j) => setLib(j.items ?? [])).catch(() => setLib([]));
  }, []);
  const show = useCallback((j: Reel) => {
    setR(j); setBeats(j.beats); setCaption(j.caption); setTags(j.hashtags.map((h) => `#${h}`).join(" "));
  }, []);
  /** The recording app's video was processed: show the reel with its new video and overlays. */
  const onRecorded = useCallback((j: Reel) => { setLocalVideo(null); show(j); }, [show]);
  const open = useCallback(async (id: string) => {
    setErr(""); setNote(""); setRendered(null); setLocalVideo(null); setSel(null); setFrame(null); setNow(0);
    const x = await fetch(`/api/studio/reels/${id}`);
    if (!x.ok) return setErr("Couldn't open that reel.");
    show(await x.json());
    history.replaceState(null, "", `?id=${id}`);
  }, [show]);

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

  async function call(body: object, what: Busy): Promise<Reel | null> {
    if (!r) return null;
    setBusy(what); setErr("");
    try {
      await flush();
      const x = await fetch(`/api/studio/reels/${r.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await x.json().catch(() => ({ error: `The server stopped responding (${x.status}).` }));
      if (!x.ok || j.error) throw new Error(j.error);
      if (what.startsWith("hook")) setR({ ...j, ...pending.current }); // leaves unsaved script edits alone
      else show(j);
      return j;
    } catch (e: any) { setErr(e.message); return null; } finally { setBusy(""); }
  }
  /** Sends waiting overlay and hook edits now. */
  async function flush(): Promise<void> {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    const p = pending.current;
    pending.current = {};
    if (Object.keys(p).length) await put(p); else await queue.current;
  }
  function saveSoon(p: { overlays?: Overlay[]; hook?: Hook | null }, immediate = false) {
    pending.current = { ...pending.current, ...p };
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { flush(); }, immediate ? 0 : 700);
  }
  function put(body: object): Promise<Reel | null> {
    const run = queue.current.then(() => send(body));
    queue.current = run.catch(() => {});
    return run;
  }
  async function send(body: object): Promise<Reel | null> {
    if (!r) return null;
    const x = await fetch(`/api/studio/reels/${r.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!x.ok) { setErr("Couldn't save."); return null; }
    const { db_status, ...j } = await x.json();
    setR({ ...(j as Reel), ...pending.current }); // keeps what was typed while this was saving
    if (db_status) setNote(db_status === "saved" ? "Saved to the content library as Info Reel (Founder Led)." : `Saved to the content library (${db_status}).`);
    return j as Reel;
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const t = (topic === "__custom" ? custom : topic === "__auto" ? "Choose the single most valuable, practical idea in the philosophy for this audience that most athletes get wrong." : topic).trim();
    if (!t) return setErr("Choose a topic or type your own.");
    setBusy("write"); setErr("");
    try {
      const x = await fetch("/api/studio/reels", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scope, topic: t, angle, length }) });
      const j = await x.json().catch(() => ({ error: `The server stopped responding (${x.status}).` }));
      if (!x.ok || j.error) throw new Error(j.error);
      await open(j.id); loadList();
    } catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  }

  async function saveScript() {
    setBusy("save");
    await put({ beats, caption, hashtags: tags.split(/[\s,]+/).filter(Boolean) });
    setNote("Script saved."); setBusy("");
  }

  /** Upload → transcribe → place overlays. */
  async function onVideo(file: File) {
    if (!r) return;
    setErr(""); setNote(""); setRendered(null);
    const url = URL.createObjectURL(file);
    setLocalVideo(url);
    try {
      setBusy("upload");
      const info = await videoInfo(url);
      const stamp = Date.now().toString(36);
      const ext = (/\.(mp4|mov|m4v|webm)$/i.exec(file.name)?.[1] ?? "mp4").toLowerCase();
      setProgress("Pulling out the audio…");
      const wav = await extractWav(file);
      setProgress("Uploading the video… 0%");
      const vPath = `studio/reels/media/${r.id}-${stamp}.${ext}`;
      await upload(vPath, file, {
        access: "private", handleUploadUrl: "/api/blob-upload", contentType: file.type || "video/mp4", multipart: file.size > 20 * 1024 * 1024,
        onUploadProgress: (p) => setProgress(`Uploading the video… ${Math.round(p.percentage)}%`),
      });
      let aPath: string | null = null;
      if (wav) {
        aPath = `studio/reels/media/${r.id}-${stamp}a.wav`;
        await upload(aPath, wav, { access: "private", handleUploadUrl: "/api/blob-upload", contentType: "audio/wav" });
      }
      await put({ video: { path: vPath, name: file.name, type: file.type, ...info }, audio: aPath });
      setProgress("Transcribing what you said…");
      const t = await call({ action: "transcribe" }, "transcribe");
      if (!t) return;
      setProgress("Placing study cards, charts and illustrations…");
      await call({ action: "place" }, "place");
      loadList();
    } catch (e: any) {
      setErr(e.message ?? String(e));
    } finally { setBusy(""); setProgress(""); }
  }

  // ---- overlays (saved automatically, which refreshes the previews)
  function setOverlays(next: Overlay[], immediate = false) {
    if (!r) return;
    setR({ ...r, overlays: next });
    saveSoon({ overlays: next }, immediate);
  }
  function setHook(h: Hook | null) {
    if (!r) return;
    const changed = h?.style !== r.hook?.style;
    setR({ ...r, hook: h });
    saveSoon({ hook: h }, changed);
    if (changed && videoRef.current) videoRef.current.currentTime = 0;
  }
  function openHook() {
    setSel(HOOK);
    if (videoRef.current) videoRef.current.currentTime = 0;
    if (r && !r.hook_ideas && !busy) call({ action: "hook-ideas" }, "hooks");
  }
  /** Grabs the first frame once, so the hook previews sit on the real video. */
  function grab(v: HTMLVideoElement) {
    if (frame || !v.videoWidth || v.currentTime > 1) return;
    try {
      const c = document.createElement("canvas");
      c.width = 270; c.height = 480;
      const s = Math.max(270 / v.videoWidth, 480 / v.videoHeight);
      const g = c.getContext("2d")!;
      g.drawImage(v, (270 - v.videoWidth * s) / 2, (480 - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
      if (!g.getImageData(0, 0, 270, 480).data.some((x, i) => i % 4 < 3 && x > 16)) return; // not painted yet: try again on the next event
      setFrame(c.toDataURL("image/jpeg", 0.8));
    } catch { /* previews stay on a plain background */ }
  }
  function dragHook(e: React.PointerEvent) {
    if (!r?.video || !r.hook) return;
    e.stopPropagation(); e.preventDefault();
    const rect = tlRef.current!.getBoundingClientRect();
    const dur = r.video.duration;
    const h = r.hook, x0 = e.clientX;
    let last = h;
    const move = (ev: PointerEvent) => {
      last = { ...h, seconds: +Math.max(HOOK_MIN, Math.min(HOOK_MAX, dur, h.seconds + ((ev.clientX - x0) / rect.width) * dur)).toFixed(1) };
      setR({ ...r, hook: last });
    };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); setHook(last); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
  const patch = (id: string, p: Partial<Overlay>) => r && setOverlays(r.overlays.map((o) => (o.id === id ? { ...o, ...p } : o)));
  function addOverlay(kind: OverlayKind) {
    if (!r) return;
    const id = Math.random().toString(36).slice(2, 10);
    const o: Overlay = { id, start: +now.toFixed(1), end: +(now + 4).toFixed(1), kind, position: "top", source_id: r.evidence[0] ?? "", finding: "", chart: { type: "bar", title: "", unit: "", labels: [], values: [] }, image_prompt: "", image: null, why: "Added by staff" };
    setOverlays([...r.overlays, o].sort((a, b) => a.start - b.start), true);
    setSel(id);
  }

  // timeline dragging
  const tlRef = useRef<HTMLDivElement>(null);
  function startDrag(e: React.PointerEvent, o: Overlay, edge: "move" | "end") {
    if (!r?.video) return;
    e.stopPropagation(); e.preventDefault();
    setSel(o.id);
    const rect = tlRef.current!.getBoundingClientRect();
    const dur = r.video.duration;
    const x0 = e.clientX;
    const { start, end } = o;
    let last = r.overlays;
    const move = (ev: PointerEvent) => {
      const dt = ((ev.clientX - x0) / rect.width) * dur;
      const len = end - start;
      const ns = edge === "move" ? Math.max(0, Math.min(dur - len, start + dt)) : start;
      const ne = edge === "move" ? ns + len : Math.max(start + 0.5, Math.min(dur, end + dt));
      last = r.overlays.map((x) => (x.id === o.id ? { ...x, start: +ns.toFixed(2), end: +ne.toFixed(2) } : x));
      setR({ ...r, overlays: last });
    };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); setOverlays(last, true); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
  function seek(e: React.MouseEvent) {
    if (!r?.video || !videoRef.current) return;
    const rect = tlRef.current!.getBoundingClientRect();
    videoRef.current.currentTime = Math.max(0, Math.min(r.video.duration, ((e.clientX - rect.left) / rect.width) * r.video.duration));
  }

  async function render() {
    if (!r?.video) return;
    if (r.hook && missingPictures(r.hook)) { setSel(HOOK); return setErr("Your hook needs a picture. Make one, use your own photo, or pick a text style."); }
    setBusy("render"); setErr(""); setNote("");
    try {
      await flush();
      const blob = await renderReel(localVideo ?? mediaUrl(r.video.path), { ...r, updated: `${r.updated}-${Date.now()}` }, (p) => setProgress(`Rendering… ${Math.round(p * 100)}% (plays in real time; keep this tab open and visible)`));
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      setRendered({ url: URL.createObjectURL(blob), type: blob.type });
      setProgress("Saving the rendered reel…");
      const p = `studio/reels/media/${r.id}-${Date.now().toString(36)}r.${ext}`;
      await upload(p, blob, { access: "private", handleUploadUrl: "/api/blob-upload", contentType: blob.type, multipart: blob.size > 20 * 1024 * 1024 });
      await put({ export: { path: p, type: blob.type } });
      if (ext === "webm") setNote("This browser can only record WebM. Instagram needs MP4: render in Chrome (recent) or Safari for an MP4.");
    } catch (e: any) { setErr(e.message ?? String(e)); } finally { setBusy(""); setProgress(""); }
  }

  async function saveToLibrary() {
    setBusy("save"); setErr("");
    await put({ beats, caption, hashtags: tags.split(/[\s,]+/).filter(Boolean), library: true });
    setBusy(""); loadList();
  }

  async function remove() {
    if (!r || !confirm("Delete this reel, its video and overlays?")) return;
    await fetch(`/api/studio/reels/${r.id}`, { method: "DELETE" });
    setR(null); history.replaceState(null, "", location.pathname); loadList();
  }

  const opts = topics[scope] ?? [];
  const script = beats.map((b) => b.text).join(" ");
  const sec = Math.round(words(script) / 2.5);
  const o = r?.overlays.find((x) => x.id === sel) ?? null;
  const hookOn = !!r?.hook && now < r.hook.seconds;
  const active = hookOn ? [] : r?.overlays.filter((x) => now >= x.start && now <= x.end) ?? [];
  const dur = r?.video?.duration ?? 1;
  const working = busy === "upload" || busy === "transcribe" || busy === "place" || busy === "render";

  return (
    <div className="studio">
      <aside className="studio-side">
        <button className="btn sm" onClick={() => { setR(null); setLocalVideo(null); history.replaceState(null, "", location.pathname); }}>+ New reel</button>
        <h4>Previous reels</h4>
        {list.length ? list.map((p) => (
          <button key={p.id} className={`studio-item${r?.id === p.id ? " on" : ""}`} onClick={() => open(p.id)}>
            <strong>{p.title || p.topic}</strong>
            <span className="muted">{label(p.scope)} · {new Date(p.created).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}{p.hasVideo ? " · video" : ""}{p.saved_at ? " · saved" : ""}</span>
          </button>
        )) : <p className="muted">None yet.</p>}
      </aside>

      <section className="studio-main">
        {!r ? (
          <form onSubmit={create} className="card form two">
            <h3 className="full" style={{ margin: 0 }}>New Info Reel (Founder led)</h3>
            <label><span>Audience</span>
              <select value={scope} onChange={(e) => { setScope(e.target.value); setTopic(""); }}>
                <option value="general">General training (any sport)</option>
                {scopes.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
              </select>
            </label>
            <label><span>Length</span>
              <select value={length} onChange={(e) => setLength(e.target.value)}>
                {Object.entries(lengths).map(([k, v]) => <option key={k} value={k}>{v.label} ({v.words} words)</option>)}
              </select>
            </label>
            <label className="full"><span>Topic, from the philosophy</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">Choose a topic…</option>
                <option value="__auto">Surprise me: Claude picks a high-value topic</option>
                {opts.map((t) => <option key={t} value={t}>{t}</option>)}
                <option value="__custom">My own topic…</option>
              </select>
            </label>
            {topic === "__custom" && <label className="full"><span>Your topic</span><input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. Why young runners should lift weights" /></label>}
            <label className="full"><span>Angle or notes (optional)</span><textarea rows={2} value={angle} onChange={(e) => setAngle(e.target.value)} placeholder="e.g. Talk to parents of 13–16-year-olds. Bust the 'weights stunt growth' myth." /></label>
            <div className="full">
              <button className="btn" disabled={!!busy}>{busy === "write" ? `Writing the transcript… ${secs}s` : "Generate transcript"}</button>
              {busy === "write" && <span className="muted"> Usually under a minute.</span>}
            </div>
            {err && <p className="errmsg full">{err}</p>}
          </form>
        ) : (
          <>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <div><h2 style={{ margin: 0 }}>{r.title}</h2><p className="muted" style={{ margin: "4px 0 0" }}>Info Reel (Founder led) · {label(r.scope)} · {r.topic}</p></div>
              <button className="btn sm ghost" onClick={remove}>Delete</button>
            </div>

            {/* 1 · Script */}
            <div className="card form" style={{ marginTop: 12 }}>
              <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
                <h3 style={{ margin: 0 }}>1 · Transcript to read</h3>
                <span className="muted">{words(script)} words · about {sec} s</span>
              </div>
              <div className="reel-script">
                {beats.map((b, i) => (
                  <div key={i} className="reel-beat">
                    <textarea rows={2} value={b.text} onChange={(e) => setBeats(beats.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
                    {b.visual.kind !== "none" && <span className={`reel-vis ${b.visual.kind}`} title={b.visual.why}>{KIND_LABEL[b.visual.kind as OverlayKind]}{b.visual.kind === "study" && b.visual.source_id ? `: ${b.visual.source_id}` : ""}</span>}
                  </div>
                ))}
              </div>
              <div className="row">
                <button type="button" className="btn sm" disabled={!!busy} onClick={saveScript}>Save script</button>
                <button type="button" className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(beats.map((b) => b.text).join("\n\n")); setNote("Script copied."); }}>Copy script</button>
              </div>
              <label><span>Change the script with a prompt</span>
                <div className="row" style={{ flexWrap: "nowrap" }}>
                  <input value={revise} onChange={(e) => setRevise(e.target.value)} placeholder="e.g. Make it shorter and punchier · stronger hook · mention netball" />
                  <button type="button" className="btn sm" disabled={!!busy || !revise.trim()} onClick={async () => { if (await call({ action: "revise-script", instruction: revise }, "script")) setRevise(""); }}>{busy === "script" ? `Rewriting… ${secs}s` : "Rewrite"}</button>
                </div>
              </label>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Tags on the right of a line show where a study card, chart or illustration is planned. They&apos;re placed on the video after you upload it.</p>
            </div>

            {/* 2 · Video */}
            <div className="card form" style={{ marginTop: 12 }}>
              <h3 style={{ margin: 0 }}>2 · Record your video</h3>
              <RecordingPanel reelId={r.id} onReady={onRecorded} />
              <p className="muted" style={{ margin: 0 }}>Or upload a video you filmed yourself (portrait, 9:16, MP4 or MOV). You can ad-lib: overlays follow what you actually say.</p>
              <label className="reel-upload">
                <input type="file" accept="video/mp4,video/quicktime,video/*" disabled={!!busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) onVideo(f); e.target.value = ""; }} />
                <span className="btn sm">{r.video ? "Replace video" : "Choose video"}</span>
                {r.video && <span className="muted">{r.video.name} · {fmtT(r.video.duration)}</span>}
              </label>
              {working && <p className="okmsg">{progress || "Working…"} <span className="muted">{secs}s</span></p>}
              {r.transcript && <p className="muted" style={{ margin: 0, fontSize: 13 }}>Timings from: {r.transcript.model}.</p>}
            </div>

            {/* 3 · Timeline */}
            {r.video && (
              <div className="card" style={{ marginTop: 12 }}>
                <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
                  <h3 style={{ margin: 0 }}>3 · Hook and overlays</h3>
                  <div className="row">
                    <button className="btn sm ghost" disabled={!!busy || !r.transcript} onClick={() => call({ action: "place" }, "place")}>{busy === "place" ? `Placing… ${secs}s` : r.overlays.length ? "Re-place all automatically" : "Place overlays"}</button>
                  </div>
                </div>
                <div className="reel-edit">
                  <div className="reel-frame">
                    <video ref={videoRef} src={localVideo ?? mediaUrl(r.video.path)} controls playsInline onLoadedData={(e) => grab(e.currentTarget)} onTimeUpdate={(e) => { setNow(e.currentTarget.currentTime); grab(e.currentTarget); }} onSeeked={(e) => { setNow(e.currentTarget.currentTime); grab(e.currentTarget); }} />
                    {hookOn && <div className="reel-ov reel-hook"><img src={hookUrl(r)} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} onLoad={(e) => { e.currentTarget.style.visibility = "visible"; }} /></div>}
                    {active.map((x) => {
                      const b = box(x.position);
                      return (
                        <div key={x.id} className={`reel-ov${b.dim ? " dim" : ""}`}>
                          <img src={overlayUrl(r, x)} alt="" style={{ left: `${(b.x / W) * 100}%`, top: `${(b.y / H) * 100}%`, width: `${(b.w / W) * 100}%` }} />
                        </div>
                      );
                    })}
                  </div>
                  <div className="reel-side">
                    {sel === HOOK ? (
                      <HookEditor r={r} frame={frame} busy={busy} secs={secs} onChange={setHook} onClose={() => setSel(null)} onError={setErr}
                        onAction={(body) => call(body, ({ "hook-ideas": "hooks", "hook-revise": "hook-revise", "hook-image": "hook-image" } as Record<string, Busy>)[(body as { action: string }).action])} />
                    ) : !o ? (
                      <div className="stack">
                        <div className="hook-start">
                          <strong>Hook at the start</strong>
                          <p className="muted" style={{ margin: "2px 0 8px", fontSize: 13 }}>{r.hook ? `${HOOK_STYLES[r.hook.style].label}, first ${r.hook.seconds} s.` : "Stops people scrolling: text or a picture over the first few seconds."}</p>
                          <button className="btn sm" disabled={!!busy} onClick={openHook}>{r.hook ? "Change hook" : "Choose a hook"}</button>
                        </div>
                        <p className="muted" style={{ margin: 0 }}>Click a block on the timeline to edit it, drag it to move it, drag its right edge to change how long it shows.</p>
                        <div>
                          <strong style={{ fontSize: 13 }}>Add at {fmtT(now)}:</strong>
                          <div className="row" style={{ marginTop: 6 }}>
                            {(["study", "chart", "illustration", "text"] as OverlayKind[]).map((k) => <button key={k} className="btn sm ghost" onClick={() => addOverlay(k)}>{KIND_LABEL[k]}</button>)}
                          </div>
                        </div>
                        <label className="form"><span>Or ask for one at {fmtT(now)}</span>
                          <textarea rows={2} value={ovPrompt} onChange={(e) => setOvPrompt(e.target.value)} placeholder="e.g. Show the study on Nordic hamstring curls here" />
                        </label>
                        <div><button className="btn sm" disabled={!!busy || !ovPrompt.trim()} onClick={async () => { if (await call({ action: "revise-overlay", at: now, instruction: ovPrompt }, "overlay")) setOvPrompt(""); }}>{busy === "overlay" ? `Making… ${secs}s` : "Make overlay"}</button></div>
                      </div>
                    ) : (
                      <OverlayEditor key={o.id} o={o} r={r} sources={sources} busy={busy} secs={secs}
                        onChange={(p) => patch(o.id, p)}
                        onDelete={() => { setSel(null); setOverlays(r.overlays.filter((x) => x.id !== o.id), true); }}
                        onClose={() => setSel(null)}
                        onSeek={() => { if (videoRef.current) videoRef.current.currentTime = o.start; }}
                        onPrompt={(instruction) => call({ action: "revise-overlay", overlayId: o.id, instruction }, "overlay")}
                        onImage={async (prompt) => { return call({ action: "image", overlayId: o.id, image_prompt: prompt }, "image"); }} />
                    )}
                  </div>
                </div>

                {err && <p className="errmsg">{err}</p>}
                <div className="tl" ref={tlRef} onClick={seek}>
                  <div className="tl-segs">
                    {(r.transcript?.segments ?? []).map((g, i) => (
                      <span key={i} style={{ left: `${(g.start / dur) * 100}%`, width: `${((g.end - g.start) / dur) * 100}%` }} title={`${fmtT(g.start)} ${g.text}`}>{g.text}</span>
                    ))}
                  </div>
                  <div className="tl-track">
                    {r.hook && (
                      <div className={`tl-block hook${sel === HOOK ? " on" : ""}`} style={{ left: 0, width: `${(r.hook.seconds / dur) * 100}%` }} title={`Hook: ${r.hook.headline}`} onClick={(e) => { e.stopPropagation(); if (!busy) openHook(); }}>
                        <span>Hook</span><i onPointerDown={dragHook} onClick={(e) => e.stopPropagation()} />
                      </div>
                    )}
                    {r.overlays.map((x) => (
                      <div key={x.id} className={`tl-block ${x.kind}${sel === x.id ? " on" : ""}`} style={{ left: `${(x.start / dur) * 100}%`, width: `${((x.end - x.start) / dur) * 100}%` }}
                        onPointerDown={(e) => startDrag(e, x, "move")} onClick={(e) => e.stopPropagation()} title={x.why}>
                        <img src={overlayUrl(r, x)} alt="" draggable={false} />
                        <span>{KIND_LABEL[x.kind]}</span>
                        <i onPointerDown={(e) => startDrag(e, x, "end")} />
                      </div>
                    ))}
                  </div>
                  <div className="tl-head" style={{ left: `${(now / dur) * 100}%` }} />
                  <div className="tl-ticks">{Array.from({ length: Math.floor(dur / 5) + 1 }, (_, i) => <span key={i} style={{ left: `${((i * 5) / dur) * 100}%` }}>{i * 5}s</span>)}</div>
                </div>
              </div>
            )}

            {/* 4 · Render and save */}
            <div className="cols" style={{ marginTop: 12 }}>
              <div className="stack">
                <div className="card form">
                  <h3 style={{ margin: 0 }}>Caption</h3>
                  <textarea rows={8} value={caption} onChange={(e) => setCaption(e.target.value)} />
                  <label><span>Hashtags</span><input value={tags} onChange={(e) => setTags(e.target.value)} /></label>
                  <div><button type="button" className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(`${caption}\n\n${tags}`); setNote("Caption copied."); }}>Copy caption + hashtags</button></div>
                </div>
              </div>
              <div className="stack">
                <div className="card form">
                  <h3 style={{ margin: 0 }}>4 · Render and save</h3>
                  {!r.video ? <p className="muted" style={{ margin: 0 }}>Upload your video first.</p> : (
                    <>
                      <p className="muted" style={{ margin: 0 }}>Renders a 1080 × 1920 video with the hook and overlays. It plays through once in real time, so a 45-second reel takes about 45 seconds.</p>
                      <div className="row">
                        <button className="btn" disabled={!!busy} onClick={render}>{busy === "render" ? "Rendering…" : r.export ? "Render again" : "Render video"}</button>
                        {rendered ? <a className="btn ghost" href={rendered.url} download={`${r.id}.${rendered.type.includes("mp4") ? "mp4" : "webm"}`}>Download</a>
                          : r.export && <button className="btn ghost" onClick={() => downloadSaved(r.export!.path, `${r.id}.${r.export!.type.includes("mp4") ? "mp4" : "webm"}`).catch((e) => setErr(e.message))}>Download rendered video</button>}
                      </div>
                      {rendered && <video className="reel-result" src={rendered.url} controls playsInline />}
                    </>
                  )}
                  <div className="reel-save">
                    <span className="muted">Library category: <strong>Info Reel (Founder Led)</strong></span>
                    <button className="btn" disabled={!!busy} onClick={saveToLibrary}>{busy === "save" ? "Saving…" : r.saved_at ? "Saved ✓ · save again" : "Save to content library"}</button>
                  </div>
                  {note && <p className="okmsg">{note}</p>}
                  {err && <p className="errmsg">{err}</p>}
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      <section className="studio-lib">
        <h2 style={{ margin: 0 }}>Content library · Info Reel (Founder Led)</h2>
        {!lib ? <p className="muted">Loading…</p> : !lib.length ? <p className="muted">No reels saved yet.</p> : (
          <div className="lib-grid">
            {lib.map((x) => (
              <button key={x.id} className={`lib-card reel${r?.id === x.id ? " on" : ""}`} onClick={() => { open(x.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                <strong>{x.title}</strong>
                <span className="muted">{x.sport} · {new Date(x.saved_at).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}{x.has_export ? " · rendered" : ""}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function OverlayEditor({ o, r, sources, busy, secs, onChange, onDelete, onClose, onSeek, onPrompt, onImage }: {
  o: Overlay; r: Reel; sources: { id: string; label: string }[]; busy: Busy; secs: number;
  onChange: (p: Partial<Overlay>) => void; onDelete: () => void; onClose: () => void; onSeek: () => void;
  onPrompt: (instruction: string) => Promise<unknown>; onImage: (prompt: string) => Promise<unknown>;
}) {
  const [prompt, setPrompt] = useState("");
  const [rows, setRows] = useState(o.chart.labels.map((l, i) => `${l} = ${o.chart.values[i] ?? ""}`).join("\n"));
  const setChart = (p: Partial<Chart>) => onChange({ chart: { ...o.chart, ...p } });
  const cited = new Set(r.evidence);
  const srcs = [...sources.filter((s) => cited.has(s.id)), ...sources.filter((s) => !cited.has(s.id))];
  return (
    <div className="stack form">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
        <strong>{KIND_LABEL[o.kind]} · {fmtT(o.start)}–{fmtT(o.end)}</strong>
        <button className="chip" onClick={onClose}>Close</button>
      </div>
      {o.why && <p className="muted" style={{ margin: 0, fontSize: 13 }}>{o.why}</p>}
      <div className="grid3" style={{ gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <label><span>Starts (s)</span><input type="number" step={0.1} value={o.start} onChange={(e) => onChange({ start: Number(e.target.value) })} /></label>
        <label><span>Ends (s)</span><input type="number" step={0.1} value={o.end} onChange={(e) => onChange({ end: Number(e.target.value) })} /></label>
        <label><span>Type</span>
          <select value={o.kind} onChange={(e) => onChange({ kind: e.target.value as OverlayKind })}>
            {(["study", "chart", "illustration", "text"] as OverlayKind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
          </select>
        </label>
        <label><span>Position</span>
          <select value={o.position} onChange={(e) => onChange({ position: e.target.value as OverlayPos })}>
            <option value="top">Top</option><option value="middle">Middle</option><option value="full">Full screen</option>
          </select>
        </label>
      </div>
      {o.kind === "study" && (
        <label><span>Study</span>
          <select value={o.source_id} onChange={(e) => onChange({ source_id: e.target.value })}>
            <option value="">Choose…</option>
            {srcs.map((s) => <option key={s.id} value={s.id}>{cited.has(s.id) ? "★ " : ""}{s.label}</option>)}
          </select>
        </label>
      )}
      {o.kind !== "chart" && (
        <label><span>{o.kind === "study" ? "Key finding (plain words)" : o.kind === "illustration" ? "Caption on the picture (optional)" : "Text shown"}</span>
          <textarea rows={2} value={o.finding} onChange={(e) => onChange({ finding: e.target.value })} />
        </label>
      )}
      {o.kind === "chart" && (
        <>
          <div className="grid3" style={{ gridTemplateColumns: "2fr 1fr 1fr", gap: 8 }}>
            <label><span>Chart title</span><input value={o.chart.title} onChange={(e) => setChart({ title: e.target.value })} /></label>
            <label><span>Unit</span><input value={o.chart.unit} onChange={(e) => setChart({ unit: e.target.value })} /></label>
            <label><span>Style</span><select value={o.chart.type} onChange={(e) => setChart({ type: e.target.value as "bar" | "line" })}><option value="bar">Bars</option><option value="line">Line</option></select></label>
          </div>
          <label><span>Data, one per line: label = number</span>
            <textarea rows={4} value={rows} onChange={(e) => {
              setRows(e.target.value);
              const pairs = e.target.value.split("\n").map((l) => l.split("=")).filter((p) => p.length === 2 && p[0].trim() && Number.isFinite(Number(p[1])) && p[1].trim());
              setChart({ labels: pairs.map((p) => p[0].trim()), values: pairs.map((p) => Number(p[1])) });
            }} />
          </label>
        </>
      )}
      {o.kind === "illustration" && (
        <>
          <label><span>Picture prompt</span><textarea rows={3} value={o.image_prompt} onChange={(e) => onChange({ image_prompt: e.target.value })} /></label>
          {o.image_error && <p className="errmsg" style={{ margin: 0 }}>{o.image_error}</p>}
          <div><button className="btn sm ghost" disabled={!!busy || !o.image_prompt.trim()} onClick={() => onImage(o.image_prompt)}>{busy === "image" ? `Making the picture… ${secs}s` : o.image ? "Make a new picture" : "Make the picture"}</button></div>
        </>
      )}
      <label><span>Change it with a prompt</span>
        <textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g. Make this a bar chart of the injury numbers · show it 2 s later · shorter finding" />
      </label>
      <div className="row">
        <button className="btn sm" disabled={!!busy || !prompt.trim()} onClick={async () => { if (await onPrompt(prompt)) setPrompt(""); }}>{busy === "overlay" ? `Changing… ${secs}s` : "Apply"}</button>
        <button className="btn sm ghost" onClick={onSeek}>Jump to it</button>
        <button className="btn sm danger" onClick={onDelete}>Remove</button>
      </div>
    </div>
  );
}
