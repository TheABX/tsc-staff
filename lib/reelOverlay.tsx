// Renders one info-reel overlay as a 960×720 PNG card (next/og). The browser draws it over the video,
// both in the editor preview and in the exported MP4. Server only.
import React from "react";
import { ImageResponse } from "next/og";
import { loadFonts } from "./studioSlide";
import { studyFor, type Overlay } from "./reel";

export const OW = 960;
export const OH = 720;

const ACCENT = "#E4572E";

function Study({ o }: { o: Overlay }) {
  const s = studyFor(o.source_id);
  const meta = [s?.authors, s?.year, s?.journal].filter(Boolean).join(" · ");
  const pooled = [s?.pooled ? `${s.pooled} studies` : "", s?.participants ? `${s.participants.toLocaleString("en-AU")} participants` : ""].filter(Boolean).join(" · ");
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#ffffff", borderRadius: 28, padding: "44px 52px", color: "#111" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, fontWeight: 700, letterSpacing: 2, color: "#6b7280" }}>
        <div style={{ display: "flex", background: ACCENT, color: "#fff", borderRadius: 8, padding: "6px 12px", fontSize: 20 }}>RESEARCH</div>
        <div style={{ display: "flex" }}>{(s?.type || "Study").toUpperCase().slice(0, 40)}</div>
      </div>
      <div style={{ display: "flex", fontSize: (s?.title?.length ?? 0) > 110 ? 32 : 38, fontWeight: 700, lineHeight: 1.2, marginTop: 22 }}>{s?.title ?? "Study"}</div>
      <div style={{ display: "flex", fontSize: 24, color: "#4b5563", marginTop: 14 }}>{meta}</div>
      <div style={{ display: "flex", flexGrow: 1 }} />
      {o.finding ? (
        <div style={{ display: "flex", flexDirection: "column", background: "#fff4ef", borderLeft: `10px solid ${ACCENT}`, borderRadius: 14, padding: "20px 26px" }}>
          <div style={{ display: "flex", fontSize: 20, fontWeight: 700, letterSpacing: 2, color: ACCENT }}>KEY FINDING</div>
          <div style={{ display: "flex", fontSize: 36, fontWeight: 700, lineHeight: 1.25, marginTop: 6 }}>{o.finding}</div>
        </div>
      ) : null}
      {pooled ? <div style={{ display: "flex", fontSize: 20, color: "#6b7280", marginTop: 14 }}>{pooled}</div> : null}
    </div>
  );
}

const fmt = (n: number) => (Math.abs(n) >= 100 ? Math.round(n).toLocaleString("en-AU") : String(+n.toFixed(1)));

function ChartCard({ o }: { o: Overlay }) {
  const c = o.chart;
  const max = Math.max(...c.values.map(Math.abs), 1);
  const plotH = 400;
  const plotW = 820;
  const n = c.values.length || 1;
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#0f1115", borderRadius: 28, padding: "40px 50px", color: "#fff" }}>
      <div style={{ display: "flex", fontSize: 40, fontWeight: 900, lineHeight: 1.15 }}>{c.title || o.finding || "Chart"}</div>
      {c.unit ? <div style={{ display: "flex", fontSize: 22, color: "#9ca3af", marginTop: 6 }}>{c.unit}</div> : null}
      <div style={{ display: "flex", flexGrow: 1 }} />
      {c.type === "line" ? (
        <div style={{ display: "flex", position: "relative", width: plotW, height: plotH + 60 }}>
          <svg width={plotW} height={plotH} viewBox={`0 0 ${plotW} ${plotH}`}>
            <polyline fill="none" stroke={ACCENT} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round"
              points={c.values.map((v, i) => `${40 + (i * (plotW - 80)) / Math.max(1, n - 1)},${plotH - 30 - (Math.max(0, v) / max) * (plotH - 80)}`).join(" ")} />
            {c.values.map((v, i) => <circle key={i} cx={40 + (i * (plotW - 80)) / Math.max(1, n - 1)} cy={plotH - 30 - (Math.max(0, v) / max) * (plotH - 80)} r={12} fill={ACCENT} />)}
          </svg>
          {c.values.map((v, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", left: 40 + (i * (plotW - 80)) / Math.max(1, n - 1) - 80, width: 160, top: plotH - 30 - (Math.max(0, v) / max) * (plotH - 80) - 56 }}>
              <div style={{ display: "flex", fontSize: 30, fontWeight: 900 }}>{fmt(v)}</div>
            </div>
          ))}
          {c.labels.map((l, i) => (
            <div key={`l${i}`} style={{ display: "flex", justifyContent: "center", position: "absolute", left: 40 + (i * (plotW - 80)) / Math.max(1, n - 1) - 90, width: 180, top: plotH + 6, fontSize: 22, color: "#d1d5db", textAlign: "center" }}>{l}</div>
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "flex-end", gap: 28, height: plotH + 60, width: plotW }}>
          {c.values.map((v, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", flexGrow: 1, flexBasis: 0, height: "100%" }}>
              <div style={{ display: "flex", fontSize: 32, fontWeight: 900, marginBottom: 8 }}>{fmt(v)}</div>
              <div style={{ display: "flex", width: "100%", height: Math.max(8, (Math.abs(v) / max) * (plotH - 70)), background: i === c.values.indexOf(Math.max(...c.values)) ? ACCENT : "#4b5563", borderRadius: 10 }} />
              <div style={{ display: "flex", fontSize: 22, color: "#d1d5db", marginTop: 10, textAlign: "center", height: 56, overflow: "hidden" }}>{c.labels[i] ?? ""}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Illustration({ o, photo }: { o: Overlay; photo: string | null }) {
  return (
    <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: "#111", borderRadius: 28, overflow: "hidden" }}>
      {photo ? <img src={photo} width={OW} height={OH} style={{ objectFit: "cover", width: OW, height: OH }} /> : (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", fontSize: 30, color: "#9ca3af" }}>{o.image_error ? "The picture couldn't be made" : "Picture being made…"}</div>
      )}
      {o.finding ? (
        <div style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, padding: "22px 34px", background: "rgba(0,0,0,0.72)", color: "#fff", fontSize: 34, fontWeight: 700 }}>{o.finding}</div>
      ) : null}
    </div>
  );
}

function TextCard({ o }: { o: Overlay }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: ACCENT, borderRadius: 28, padding: 60, color: "#fff", textAlign: "center" }}>
      <div style={{ display: "flex", fontSize: o.finding.length > 60 ? 54 : 72, fontWeight: 900, lineHeight: 1.1 }}>{o.finding || "Text"}</div>
    </div>
  );
}

export function renderOverlay(o: Overlay, photo: string | null) {
  const body = o.kind === "study" ? <Study o={o} /> : o.kind === "chart" ? <ChartCard o={o} /> : o.kind === "illustration" ? <Illustration o={o} photo={photo} /> : <TextCard o={o} />;
  return new ImageResponse(<div style={{ display: "flex", width: OW, height: OH, background: "transparent" }}>{body}</div>, { width: OW, height: OH, fonts: loadFonts() });
}
