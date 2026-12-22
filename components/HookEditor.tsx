"use client";

import { useRef, useState } from "react";
import { HOOK_COLORS, HOOK_MAX, HOOK_MIN, HOOK_ORDER, HOOK_STYLES, hookFor, type Hook, type HookColor, type HookPos, type HookStyle } from "@/lib/hookStyles";
import type { Reel } from "@/lib/reel";

/** Shrinks a photo in the browser so it fits in one request; returns a JPEG data URL. */
async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error("This picture can't be read by the browser. Try a JPG or PNG."); });
  const s = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.88);
}

/** Hook picker: a gallery of styles in this reel's words, then the chosen hook's words, pictures and timing. */
export default function HookEditor({ r, frame, busy, secs, onChange, onAction, onClose, onError }: {
  r: Reel; frame: string | null; busy: string; secs: number;
  onChange: (h: Hook | null) => void;
  onAction: (body: object) => Promise<unknown>;
  onClose: () => void; onError: (m: string) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [itemText, setItemText] = useState<string | null>(null); // raw text while typing the list
  const [making, setMaking] = useState<"" | "a" | "b">("");
  const slot = useRef<"a" | "b">("a");
  const file = useRef<HTMLInputElement>(null);
  const h = r.hook ?? null;
  const info = h && HOOK_STYLES[h.style];
  const ideas = r.hook_ideas ?? null;
  const v = ideas?.made ?? `${r.beats[0]?.text.length ?? 0}`;
  const set = (p: Partial<Hook>) => h && onChange({ ...h, ...p });
  const why = h && ideas?.list.find((x) => x.style === h.style)?.why;
  const writing = busy === "hooks";

  async function picture(s: "a" | "b", body: object) {
    setMaking(s);
    try { await onAction({ action: "hook-image", slot: s, ...body }); } finally { setMaking(""); }
  }
  const pick = (k: HookStyle) => { setItemText(null); onChange(hookFor(r, k, h)); };

  const card = (k: HookStyle) => (
    <button key={k} type="button" className={`hook-card${h?.style === k ? " on" : ""}`} disabled={!!busy} aria-pressed={h?.style === k} title={HOOK_STYLES[k].use} onClick={() => pick(k)}>
      <span className="hook-thumb" style={frame ? { backgroundImage: `url(${frame})` } : undefined}>
        {(ideas || !writing) && <img src={`/api/studio/reel-hook?id=${r.id}&style=${k}&v=${encodeURIComponent(v)}`} alt="" loading="lazy" />}
        {ideas?.best.includes(k) && <em>{ideas.best[0] === k ? "Best fit" : "Good fit"}</em>}
      </span>
      <span>{HOOK_STYLES[k].label}</span>
    </button>
  );
  const pictureField = (s: "a" | "b") => {
    const key = s === "a" ? "image_prompt" : "image_prompt_b";
    const has = s === "a" ? h!.image : h!.image_b;
    const side = info!.images === 2 ? (s === "a" ? "Left picture" : "Right picture") : "Picture";
    return (
      <div key={s} className="hook-pic">
        <label><span>{side}: describe it</span><textarea rows={3} value={h![key]} onChange={(e) => set({ [key]: e.target.value })} placeholder="e.g. Close-up of a sprinter driving out of the blocks" /></label>
        <div className="row">
          <button type="button" className="btn sm" disabled={!!busy || !h![key].trim()} onClick={() => picture(s, {})}>{busy === "hook-image" && making === s ? `Working… ${secs}s` : has ? "Make a new picture" : "Make the picture"}</button>
          <button type="button" className="btn sm ghost" disabled={!!busy} onClick={() => { slot.current = s; file.current?.click(); }}>Use my own photo</button>
        </div>
      </div>
    );
  };

  return (
    <div className="stack form">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
        <strong>Hook at the start of the video</strong>
        <button type="button" className="chip" onClick={onClose}>Close</button>
      </div>
      <div className="row">
        <button type="button" className="btn sm ghost" disabled={!!busy} onClick={() => onAction({ action: "hook-ideas" })}>{writing ? `Writing hooks… ${secs}s` : ideas ? "Write new hooks" : "Write hooks for this reel"}</button>
        <span className="muted" style={{ fontSize: 13 }}>{writing ? "One for every style, usually under a minute." : "Pick a style to put it on the video."}</span>
      </div>

      <div><span className="hook-group">Text</span><div className="hook-grid">{HOOK_ORDER.filter((k) => HOOK_STYLES[k].group === "text").map(card)}</div></div>
      <div><span className="hook-group">With pictures</span><div className="hook-grid">{HOOK_ORDER.filter((k) => HOOK_STYLES[k].group === "image").map(card)}</div></div>

      {h && info && (
        <>
          <div><strong>{info.label}</strong><p className="muted" style={{ margin: "2px 0 0", fontSize: 13 }}>{why || info.use}</p></div>
          <label><span>{info.headline}</span><textarea rows={2} value={h.headline} maxLength={160} onChange={(e) => set({ headline: e.target.value })} /></label>
          <p className="muted" style={{ margin: "-4px 0 0", fontSize: 12 }}>4–7 words reads best. Put *stars* around a word to colour it.</p>
          {info.sub && <label><span>{info.sub}</span><input value={h.sub} maxLength={160} onChange={(e) => set({ sub: e.target.value })} /></label>}
          {info.items && (
            <label><span>{info.items.label}</span>
              <textarea rows={info.items.max} value={itemText ?? h.items.join("\n")} onBlur={() => setItemText(null)}
                onChange={(e) => { setItemText(e.target.value); set({ items: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, info.items!.max) }); }} />
            </label>
          )}
          {info.study && (
            <label><span>Study</span>
              <select value={h.source_id} onChange={(e) => set({ source_id: e.target.value })}>
                <option value="">Choose…</option>
                {Array.from(new Set([...r.evidence, ...r.beats.map((b) => b.visual.source_id), h.source_id])).filter(Boolean).map((id) => <option key={id} value={id}>{id}</option>)}
              </select>
            </label>
          )}
          {info.images > 0 && pictureField("a")}
          {info.images === 2 && pictureField("b")}
          <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; e.target.value = "";
            if (!f) return;
            try { await picture(slot.current, { upload: await shrink(f) }); } catch (x: any) { onError(x.message); }
          }} />
          <div className="hook-opts">
            <label><span>Shows for {h.seconds.toFixed(1)} s</span><input type="range" min={HOOK_MIN} max={HOOK_MAX} step={0.5} value={h.seconds} onChange={(e) => set({ seconds: Number(e.target.value) })} /></label>
            <label><span>{h.style === "split" ? "Picture goes" : "Position"}</span>
              <select value={h.position} onChange={(e) => set({ position: e.target.value as HookPos })}>
                <option value="top">Top</option>{h.style !== "split" && <option value="middle">Middle</option>}{h.style !== "versus" && <option value="bottom">Bottom</option>}
              </select>
            </label>
            {h.style !== "research" && (
              <div><span className="hook-group">Colour</span>
                <div className="row">{(Object.keys(HOOK_COLORS) as HookColor[]).map((k) => <button key={k} type="button" className={`hook-dot${h.color === k ? " on" : ""}`} style={{ background: HOOK_COLORS[k].hex }} aria-label={k} aria-pressed={h.color === k} onClick={() => set({ color: k })} />)}</div>
              </div>
            )}
          </div>
          <label><span>Change it with a prompt</span><textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g. Shorter and punchier · aim it at parents · make it a question" /></label>
          <div className="row">
            <button type="button" className="btn sm" disabled={!!busy || !prompt.trim()} onClick={async () => { if (await onAction({ action: "hook-revise", instruction: prompt })) { setPrompt(""); setItemText(null); } }}>{busy === "hook-revise" ? `Changing… ${secs}s` : "Apply"}</button>
            <button type="button" className="btn sm danger" disabled={!!busy} onClick={() => onChange(null)}>Remove hook</button>
          </div>
        </>
      )}
    </div>
  );
}
