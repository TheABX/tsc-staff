// Charts drawn into the test report PDF (react-pdf SVG). Left is always blue, right orange.
import React from "react";
import { Circle, G, Line, Polyline, Rect, Svg, Text as SvgText, Text, View } from "@react-pdf/renderer";
import type { Curve } from "./parse";

export const SIDE_COLOR = { L: "#2563EB", R: "#EA7A1A" } as const;
const GRID = "#E3E6EA";
const GREY = "#5F6670";

export const Legend = () => (
  <View style={{ flexDirection: "row", gap: 12, marginBottom: 3 }}>
    {(["L", "R"] as const).map((k) => (
      <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
        <View style={{ width: 8, height: 8, backgroundColor: SIDE_COLOR[k] }} />
        <Text style={{ fontSize: 7, color: GREY }}>{k === "L" ? "Left" : "Right"}</Text>
      </View>
    ))}
  </View>
);

/** One chart with every left/right measure: blue and orange bars side by side, scaled within each measure. */
export function SideBySide({ pairs }: { pairs: { label: string; unit: string; L: number; R: number; dp: number }[] }) {
  const W = 527, rowH = 26, labelW = 150, valueW = 58, barW = W - labelW - valueW - 60;
  const H = pairs.length * rowH + 4;
  return (
    <View wrap={false}>
      <Legend />
      <Svg width={W} height={H}>
        {pairs.map((p, i) => {
          const y = i * rowH + 2;
          const max = Math.max(p.L, p.R) || 1;
          const asym = ((p.L - p.R) / max) * 100;
          const bar = (v: number, k: "L" | "R", dy: number) => (
            <G key={k}>
              <Rect x={labelW} y={y + dy} width={Math.max(1, (v / max) * barW)} height={9} fill={SIDE_COLOR[k]} />
              <SvgText x={labelW + barW + 6} y={y + dy + 7.5} style={{ fontSize: 7.5 }} fill={SIDE_COLOR[k]}>{`${v.toFixed(p.dp)} ${p.unit}`}</SvgText>
            </G>
          );
          return (
            <G key={p.label}>
              <SvgText x={0} y={y + 13} style={{ fontSize: 8, fontFamily: "Helvetica-Bold" }} fill="#111418">{p.label}</SvgText>
              {bar(p.L, "L", 1)}
              {bar(p.R, "R", 12)}
              <SvgText x={W - 2} y={y + 13} textAnchor="end" style={{ fontSize: 7.5, fontFamily: "Helvetica-Bold" }} fill={Math.abs(asym) >= 10 ? "#C98A00" : GREY}>
                {`${Math.abs(asym).toFixed(0)}% ${asym > 0 ? "L" : asym < 0 ? "R" : ""}`}
              </SvgText>
              <Line x1={0} x2={W} y1={y + rowH - 2} y2={y + rowH - 2} stroke={GRID} strokeWidth={0.5} />
            </G>
          );
        })}
      </Svg>
      <Text style={{ fontSize: 6.5, color: GREY, marginTop: 2 }}>Bars are scaled to the stronger side of each measure. The right-hand number is the difference between sides (10% or more is flagged).</Text>
    </View>
  );
}

const stepFor = (v: number) => (v <= 4 ? 0.5 : v <= 10 ? 2 : v <= 25 ? 5 : v <= 60 ? 10 : v <= 150 ? 25 : v <= 300 ? 50 : 100);
const niceMax = (v: number) => Math.ceil(v / stepFor(v)) * stepFor(v);

/** Force over time for one test, left and right on the same axes. */
export function ForceTime({ curves }: { curves: Curve[] }) {
  const W = 527, H = 150, padL = 30, padB = 22, padT = 8, padR = 10;
  const maxKg = niceMax(Math.max(...curves.map((c) => c.peakKg)) * 1.1);
  const maxMs = niceMax(Math.max(400, ...curves.flatMap((c) => c.points.map((p) => p.ms))) / 1000 * 1.05) * 1000;
  const x = (ms: number) => padL + (ms / maxMs) * (W - padL - padR);
  const y = (kg: number) => padT + (1 - kg / maxKg) * (H - padT - padB);
  const yStep = stepFor(maxKg * 0.9);
  const yTicks = Array.from({ length: Math.floor(maxKg / yStep) + 1 }, (_, i) => i * yStep);
  const xTicks = Array.from({ length: 6 }, (_, i) => (i / 5) * maxMs);
  return (
    <View wrap={false}>
      <Legend />
      <Svg width={W} height={H}>
        {yTicks.map((t) => (
          <G key={`y${t}`}>
            <Line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={0.5} />
            <SvgText x={padL - 4} y={y(t) + 2.5} textAnchor="end" style={{ fontSize: 6.5 }} fill={GREY}>{Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1)}</SvgText>
          </G>
        ))}
        {xTicks.map((t) => (
          <SvgText key={`x${t}`} x={x(t)} y={H - padB + 10} textAnchor="middle" style={{ fontSize: 6.5 }} fill={GREY}>{(t / 1000).toFixed(1)}</SvgText>
        ))}
        <SvgText x={(W + padL) / 2} y={H - 3} textAnchor="middle" style={{ fontSize: 6.5 }} fill={GREY}>Time from start of pull (s)</SvgText>
        <SvgText x={2} y={padT + 4} style={{ fontSize: 6.5 }} fill={GREY}>kg</SvgText>
        <Line x1={padL} x2={padL} y1={padT} y2={H - padB} stroke={GREY} strokeWidth={0.6} />
        <Line x1={padL} x2={W - padR} y1={H - padB} y2={H - padB} stroke={GREY} strokeWidth={0.6} />
        {curves.map((c) => {
          const col = SIDE_COLOR[c.side ?? "L"];
          const pts = [...c.points].sort((a, b) => a.ms - b.ms);
          const peak = pts.reduce((b, p) => (p.kg > b.kg ? p : b), pts[0]);
          return (
            <G key={c.side ?? "both"}>
              <Polyline points={pts.map((p) => `${x(p.ms)},${y(p.kg)}`).join(" ")} stroke={col} strokeWidth={1.6} fill="none" />
              {pts.map((p) => <Circle key={p.ms} cx={x(p.ms)} cy={y(p.kg)} r={1.8} fill={col} />)}
              <Circle cx={x(peak.ms)} cy={y(peak.kg)} r={3} fill={col} />
              <SvgText x={x(peak.ms) > W - 120 ? x(peak.ms) - 4 : x(peak.ms) + 4} textAnchor={x(peak.ms) > W - 120 ? "end" : "start"} y={y(peak.kg) - 5} style={{ fontSize: 7, fontFamily: "Helvetica-Bold" }} fill={col}>
                {`Peak ${peak.kg.toFixed(1)} kg at ${(peak.ms / 1000).toFixed(2)} s`}
              </SvgText>
            </G>
          );
        })}
      </Svg>
      <Text style={{ fontSize: 6.5, color: GREY, marginTop: 2 }}>Force at 0.1, 0.2 and 0.3 s and the peak, as the app measured them, joined with straight lines. A steeper early rise means force is produced faster.</Text>
    </View>
  );
}
