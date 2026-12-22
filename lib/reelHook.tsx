// Renders an Info Reel hook as a transparent 1080×1920 layer (next/og). The browser draws it over the first seconds of the
// video, in the editor and in the exported MP4. Server only.
// Text stays inside x 60–960 and y 250–1500: clear of Instagram's buttons and inside the 3:4 profile-grid crop.
import React from "react";
import { ImageResponse } from "next/og";
import { HOOK_COLORS, type Hook } from "./hookStyles";
import { studyFor } from "./reel";
import { loadFonts } from "./studioSlide";

export const HW = 1080;
export const HH = 1920;
const TOP = 250, BOTTOM = 420, LEFT = 60, RIGHT = 120;
const SPLIT = 860; // height of the picture half
const SHADOW = "0 4px 18px rgba(0,0,0,0.75)";

const plain = (t: string) => t.replace(/\*/g, "");
/** Font size that fits the length of the text and its longest word. */
function size(t: string, max: number, min: number, width = HW - LEFT - RIGHT) {
  const p = plain(t);
  const longest = Math.max(1, ...p.split(/\s+/).map((w) => w.length));
  const byLen = p.length <= 16 ? max : p.length <= 32 ? max * 0.82 : p.length <= 55 ? max * 0.66 : max * 0.52;
  return Math.round(Math.max(Math.min(min, width / (longest * 0.68)), Math.min(byLen, width / (longest * 0.68))));
}
/** Splits "Is it *slow*?" into words; each word is made of pieces marked as coloured or not (so "?" stays on "slow"). */
function marked(t: string): { w: string; on: boolean }[][] {
  let on = false;
  return t.trim().split(/\s+/).map((word) => word.split("*").flatMap((w, i) => {
    if (i) on = !on;
    return w ? [{ w, on }] : [];
  })).filter((x) => x.length);
}
const wordText = (t: string) => plain(t).trim().split(/\s+/).filter(Boolean);

function Words({ t, fs, color, on, weight = 900, center, shadow, upper, lh = 1.08 }: { t: string; fs: number; color: string; on: string; weight?: number; center?: boolean; shadow?: boolean; upper?: boolean; lh?: number }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: center ? "center" : "flex-start", columnGap: fs * 0.26, fontSize: fs, fontWeight: weight, lineHeight: lh, letterSpacing: -fs * 0.02, ...(shadow ? { textShadow: SHADOW } : {}) }}>
      {marked(t).map((x, i) => <div key={i} style={{ display: "flex" }}>{x.map((p, j) => <div key={j} style={{ display: "flex", color: p.on ? on : color }}>{upper ? p.w.toUpperCase() : p.w}</div>)}</div>)}
    </div>
  );
}

function Pic({ src, w, h, label }: { src: string | null; w: number; h: number; label: string }) {
  return src ? <img src={src} width={w} height={h} style={{ width: w, height: h, objectFit: "cover" }} /> : (
    <div style={{ display: "flex", width: w, height: h, alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #475569, #1e293b)", color: "#cbd5e1", fontSize: 40, fontWeight: 700 }}>{label}</div>
  );
}

/** Dark label holding a headline, used over pictures. */
function Plate({ h, center }: { h: Hook; center?: boolean }) {
  const c = HOOK_COLORS[h.color];
  if (!h.headline) return null;
  return (
    <div style={{ display: "flex", background: c.hex, borderRadius: 22, padding: "24px 36px", maxWidth: HW - LEFT - RIGHT, boxShadow: "0 10px 40px rgba(0,0,0,0.4)" }}>
      <Words t={h.headline} fs={size(h.headline, 88, 46, 800)} color={c.ink} on={c.ink} center={center} />
    </div>
  );
}

function body(h: Hook, a: string | null, b: string | null): React.ReactElement {
  const c = HOOK_COLORS[h.color];
  const place = h.position === "top" ? "flex-start" : h.position === "bottom" ? "flex-end" : "center";
  const wrap = (kids: React.ReactNode, align: "flex-start" | "center" = "center") => (
    <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 0, top: 0, width: HW, height: HH, padding: `${TOP}px ${RIGHT}px ${BOTTOM}px ${LEFT}px`, justifyContent: place, alignItems: align }}>{kids}</div>
  );

  switch (h.style) {
    case "headline":
      return wrap(
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "#ffffff", borderRadius: 26, padding: "34px 44px", boxShadow: "0 12px 44px rgba(0,0,0,0.35)" }}>
          <Words t={h.headline} fs={size(h.headline, 104, 52, 810)} color="#111111" on={h.color === "yellow" ? "#B45309" : c.hex} center />
          {h.sub ? <div style={{ display: "flex", marginTop: 16, fontSize: 38, fontWeight: 700, color: "#4b5563", textAlign: "center" }}>{plain(h.sub)}</div> : null}
        </div>);
    case "punch":
      return wrap(<Words t={h.headline} fs={size(h.headline, 190, 84)} color="#ffffff" on={h.color === "blue" ? "#60A5FA" : c.hex} shadow upper lh={0.98} />, "flex-start");
    case "question":
      return wrap(
        <div style={{ display: "flex", flexDirection: "column", width: 860, borderRadius: 34, overflow: "hidden", boxShadow: "0 14px 50px rgba(0,0,0,0.4)" }}>
          <div style={{ display: "flex", justifyContent: "center", background: c.hex, color: c.ink, padding: "24px 30px", fontSize: 40, fontWeight: 700, textAlign: "center" }}>{plain(h.sub) || "Quick question"}</div>
          <div style={{ display: "flex", justifyContent: "center", background: "#ffffff", padding: "46px 44px 52px" }}>
            <Words t={h.headline} fs={size(h.headline, 96, 52, 760)} color="#111111" on={h.color === "yellow" ? "#B45309" : c.hex} center />
          </div>
        </div>);
    case "stat":
      return wrap(
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ display: "flex", fontSize: Math.min(400, Math.round(900 / (Math.max(1, plain(h.headline).length) * 0.66))), fontWeight: 900, lineHeight: 0.95, letterSpacing: -8, color: h.color === "blue" ? "#60A5FA" : c.hex, textShadow: SHADOW }}>{plain(h.headline)}</div>
          {h.sub ? <div style={{ display: "flex", marginTop: 26, background: "rgba(0,0,0,0.82)", borderRadius: 18, padding: "20px 30px" }}><Words t={h.sub} fs={size(h.sub, 78, 46, 820)} color="#ffffff" on="#ffffff" /></div> : null}
        </div>, "flex-start");
    case "myth": {
      const fs = size(h.headline, 92, 50, 800);
      return wrap(
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ display: "flex", background: "#DC2626", color: "#fff", fontSize: 50, fontWeight: 900, letterSpacing: 6, padding: "14px 30px", borderRadius: 14, transform: "rotate(-3deg)", marginBottom: 20 }}>MYTH</div>
          <div style={{ display: "flex", background: "#ffffff", borderRadius: 24, padding: "30px 40px", boxShadow: "0 12px 44px rgba(0,0,0,0.35)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", fontSize: fs, fontWeight: 900, lineHeight: 1.12, letterSpacing: -fs * 0.02 }}>
              {wordText(h.headline).map((x, i, all) => (
                <div key={i} style={{ display: "flex", position: "relative", paddingRight: i < all.length - 1 ? fs * 0.26 : 0, color: "#374151" }}>
                  {x}
                  <div style={{ display: "flex", position: "absolute", left: 0, right: 0, top: fs * 0.55, height: Math.max(8, fs * 0.11), background: "#DC2626" }} />
                </div>
              ))}
            </div>
          </div>
          {h.sub ? <div style={{ display: "flex", background: c.hex, borderRadius: 20, padding: "20px 32px", marginTop: 18 }}><Words t={h.sub} fs={size(h.sub, 72, 44, 800)} color={c.ink} on={c.ink} /></div> : null}
        </div>, "flex-start");
    }
    case "stop":
      return wrap(
        <div style={{ display: "flex", flexDirection: "column", width: 900, background: "#111111", border: "10px solid #DC2626", borderRadius: 30, overflow: "hidden", boxShadow: "0 14px 50px rgba(0,0,0,0.45)" }}>
          <div style={{ display: "flex", justifyContent: "center", background: "#DC2626", color: "#fff", fontSize: 104, fontWeight: 900, letterSpacing: 10, padding: "8px 0 18px" }}>STOP</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "34px 40px 42px" }}>
            <Words t={h.headline.replace(/^\s*stop\s+/i, "")} fs={size(h.headline, 92, 52, 780)} color="#ffffff" on={h.color === "blue" ? "#60A5FA" : c.hex} center />
            {h.sub ? <div style={{ display: "flex", marginTop: 18, fontSize: 40, fontWeight: 700, color: "#d1d5db", textAlign: "center" }}>{plain(h.sub)}</div> : null}
          </div>
        </div>);
    case "list":
      return wrap(
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Plate h={h} />
          {h.items.map((x, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", marginTop: 18, background: "rgba(0,0,0,0.82)", borderRadius: 18, padding: "16px 32px 16px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 74, height: 74, borderRadius: 14, background: c.hex, color: c.ink, fontSize: 46, fontWeight: 900, marginRight: 24 }}>{i + 1}</div>
              {/^\?+$/.test(x) ? <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 360, height: 50, borderRadius: 10, background: "#4b5563", color: "#fff", fontSize: 36, fontWeight: 900 }}>? ? ?</div>
                : <div style={{ display: "flex", color: "#fff", fontSize: x.length > 24 ? 40 : 50, fontWeight: 700 }}>{plain(x)}</div>}
            </div>
          ))}
        </div>, "flex-start");
    case "research": {
      const st = studyFor(h.source_id);
      return wrap(
        <div style={{ display: "flex", flexDirection: "column", width: 900, background: "#FBFAF5", borderRadius: 10, padding: "44px 48px 50px", transform: "rotate(-1.5deg)", boxShadow: "0 18px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#6b7280" }}>{[st?.journal, st?.year].filter(Boolean).join(" · ") || "Research"}</div>
          <div style={{ display: "flex", fontSize: (st?.title.length ?? 0) > 110 ? 36 : 44, fontWeight: 700, lineHeight: 1.2, color: "#111", marginTop: 14 }}>{st?.title ?? "Choose a study"}</div>
          {st?.authors ? <div style={{ display: "flex", fontSize: 28, color: "#4b5563", marginTop: 12 }}>{st.authors}</div> : null}
          <div style={{ display: "flex", height: 3, background: "#d6d3c7", margin: "28px 0" }} />
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: size(h.headline, 84, 50, 780), fontWeight: 900, lineHeight: 1.22, color: "#111" }}>
            {wordText(h.headline).map((x, i) => <div key={i} style={{ display: "flex", background: "#FFE94A", padding: "0 11px" }}>{x}</div>)}
          </div>
        </div>);
    }
    case "popin":
      return wrap(
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", border: "16px solid #ffffff", borderRadius: 26, overflow: "hidden", boxShadow: "0 18px 60px rgba(0,0,0,0.5)" }}><Pic src={a} w={760} h={560} label="Your picture" /></div>
          <div style={{ display: "flex", marginTop: -46 }}><Plate h={h} center /></div>
        </div>);
    case "split": {
      const low = h.position === "bottom";
      return (
        <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: HW, height: HH }}>
          <div style={{ display: "flex", position: "absolute", left: 0, top: low ? HH - SPLIT : 0 }}><Pic src={a} w={HW} h={SPLIT} label="Your picture" /></div>
          <div style={{ display: "flex", position: "absolute", left: 0, top: low ? HH - SPLIT - 6 : SPLIT - 6, width: HW, height: 12, background: HOOK_COLORS[h.color].hex }} />
          <div style={{ display: "flex", position: "absolute", left: 0, top: (low ? HH - SPLIT : SPLIT) - 200, width: HW, height: 400, alignItems: "center", justifyContent: "center" }}><Plate h={h} center /></div>
        </div>
      );
    }
    case "photo":
      return (
        <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: HW, height: HH, background: "#000" }}>
          <Pic src={a} w={HW} h={HH} label="Your picture" />
          <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: HW, height: HH, background: "rgba(0,0,0,0.3)" }} />
          {wrap(<div style={{ display: "flex", flexDirection: "column" }}>
            <Words t={h.headline} fs={size(h.headline, 150, 74)} color="#ffffff" on={h.color === "blue" ? "#60A5FA" : c.hex} shadow lh={1} />
            {h.sub ? <div style={{ display: "flex", marginTop: 24, fontSize: 46, fontWeight: 700, color: "#fff", textShadow: SHADOW }}>{plain(h.sub)}</div> : null}
          </div>, "flex-start")}
        </div>
      );
    case "versus": {
      const tag = (t: string, good: boolean) => t ? <div style={{ display: "flex", position: "absolute", left: 0, width: 540, bottom: BOTTOM + 60, justifyContent: "center" }}><div style={{ display: "flex", background: good ? "#16A34A" : "#DC2626", color: "#fff", borderRadius: 16, padding: "14px 28px", fontSize: t.length > 14 ? 38 : 52, fontWeight: 900 }}>{plain(t)}</div></div> : null;
      return (
        <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: HW, height: HH, background: "#000" }}>
          <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: 536, height: HH }}><Pic src={a} w={536} h={HH} label="Left picture" />{tag(h.items[0], false)}</div>
          <div style={{ display: "flex", position: "absolute", left: 544, top: 0, width: 536, height: HH }}><Pic src={b} w={536} h={HH} label="Right picture" />{tag(h.items[1], true)}</div>
          {h.headline ? <div style={{ display: "flex", position: "absolute", left: 0, top: h.position === "top" ? TOP : 760, width: HW, justifyContent: "center" }}><Plate h={h} center /></div> : null}
        </div>
      );
    }
  }
}

/** scale < 1 draws a small preview, which is much quicker than the full-size layer. */
export function renderHook(h: Hook, a: string | null, b: string | null, scale = 1) {
  const w = Math.round(HW * scale), t = Math.round(HH * scale);
  return new ImageResponse(
    <div style={{ display: "flex", width: w, height: t, fontFamily: "Inter" }}>
      <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: HW, height: HH, ...(scale === 1 ? {} : { transform: `scale(${scale})`, transformOrigin: "top left" }) }}>{body(h, a, b)}</div>
    </div>, { width: w, height: t, fonts: loadFonts() });
}
