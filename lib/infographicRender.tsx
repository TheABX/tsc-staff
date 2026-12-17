// Lays out an infographic as a 1080×1350 PNG with next/og: black background, Claude's white line drawings, short words.
import React from "react";
import { ImageResponse } from "next/og";
import { Brand, loadFonts } from "./studioSlide";
import { scopeLabel } from "./studio";
import { ACCENTS, HERO_BOX, type Infographic, type Item } from "./infographic";

const W = 1080;
const H = 1350;
const svgSrc = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const Pic = ({ svg, w, h }: { svg: string; w: number; h: number }) =>
  svg ? <img src={svgSrc(svg)} width={w} height={h} style={{ width: w, height: h }} /> : <div style={{ display: "flex", width: w, height: h }} />;
const col = (i: Item) => ACCENTS[i.color] ?? "#FFFFFF";
const titleSize = (t: string) => (t.length <= 22 ? 76 : t.length <= 38 ? 64 : 54);

function Fact({ i, icon, big }: { i: Item; icon?: number; big?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, textAlign: "center", padding: "0 10px" }}>
      {icon ? <Pic svg={i.svg} w={icon} h={icon} /> : null}
      {i.value ? <div style={{ display: "flex", fontSize: big ? 84 : 60, fontWeight: 900, color: col(i), letterSpacing: -2, marginTop: icon ? 8 : 0 }}>{i.value}</div> : null}
      <div style={{ display: "flex", fontSize: 30, fontWeight: 700, marginTop: 6, justifyContent: "center" }}>{i.label}</div>
      <div style={{ display: "flex", fontSize: 24, color: "#BDBDBD", marginTop: 8, lineHeight: 1.3, justifyContent: "center" }}>{i.text}</div>
    </div>
  );
}

function body(g: Infographic) {
  const items = g.items;
  if (g.layout === "compare") {
    const [a, b] = items;
    const side = (i?: Item) => i ? (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 430, textAlign: "center" }}>
        <div style={{ display: "flex", fontSize: 38, fontWeight: 900, color: col(i), marginBottom: 12, justifyContent: "center" }}>{i.label}</div>
        <Pic svg={i.svg} w={380} h={380} />
        {i.value ? <div style={{ display: "flex", fontSize: 64, fontWeight: 900, color: col(i), marginTop: 8 }}>{i.value}</div> : null}
        <div style={{ display: "flex", fontSize: 27, color: "#D0D0D0", marginTop: 10, lineHeight: 1.3, justifyContent: "center" }}>{i.text}</div>
      </div>
    ) : <div style={{ display: "flex", width: 430 }} />;
    return (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", position: "relative" }}>
        {side(a)}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", alignSelf: "stretch" }}>
          <div style={{ display: "flex", flex: 1, width: 2, backgroundColor: "#444" }} />
          <div style={{ display: "flex", fontSize: 26, fontWeight: 900, color: "#888", margin: "14px 0" }}>VS</div>
          <div style={{ display: "flex", flex: 1, width: 2, backgroundColor: "#444" }} />
        </div>
        {side(b)}
      </div>
    );
  }
  if (g.layout === "steps") {
    const n = items.length;
    const icon = n <= 3 ? 200 : n === 4 ? 165 : 130;
    return (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", gap: n <= 3 ? 30 : 18 }}>
        {items.map((i, k) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ display: "flex", width: 64, height: 64, borderRadius: 32, border: `4px solid ${col(i)}`, alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900, color: col(i) }}>{k + 1}</div>
            <Pic svg={i.svg} w={icon} h={icon} />
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ display: "flex", fontSize: 38, fontWeight: 900 }}>{i.label}{i.value ? <span style={{ color: col(i), marginLeft: 14 }}>{i.value}</span> : null}</div>
              <div style={{ display: "flex", fontSize: 28, color: "#C8C8C8", marginTop: 6, lineHeight: 1.3 }}>{i.text}</div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (g.layout === "stats") {
    const hero = g.hero_svg ? 340 : 0;
    const two = items.length === 4;
    const icon = hero ? 120 : two ? 150 : 200;
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
        {hero ? <Pic svg={g.hero_svg} w={Math.round((hero * HERO_BOX.w) / HERO_BOX.h)} h={hero} /> : null}
        <div style={{ display: "flex", flexWrap: "wrap", width: "100%", marginTop: hero ? 20 : 0, rowGap: 30 }}>
          {items.map((i, k) => <div key={k} style={{ display: "flex", width: two ? "50%" : `${100 / items.length}%` }}><Fact i={i} icon={icon} big /></div>)}
        </div>
      </div>
    );
  }
  // hero
  const h = items.length ? 520 : 700;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <Pic svg={g.hero_svg} w={Math.round((h * HERO_BOX.w) / HERO_BOX.h)} h={h} />
      {items.length ? <div style={{ display: "flex", width: "100%", marginTop: 26 }}>{items.map((i, k) => <Fact key={k} i={i} />)}</div> : null}
    </div>
  );
}

export function infographicElement(g: Infographic) {
  return (
    <div style={{ width: W, height: H, display: "flex", flexDirection: "column", justifyContent: "space-between", backgroundColor: "#000", color: "#fff", fontFamily: "Inter", padding: "70px 72px 60px" }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 6, opacity: 0.6, marginBottom: 20 }}>{scopeLabel(g.scope).toUpperCase()}</div>
        <div style={{ display: "flex", fontSize: titleSize(g.title), fontWeight: 900, lineHeight: 1.04, letterSpacing: -1.5 }}>{g.title}</div>
        {g.subtitle ? <div style={{ display: "flex", fontSize: 32, color: "#CFCFCF", marginTop: 16, lineHeight: 1.3 }}>{g.subtitle}</div> : null}
      </div>
      {body(g)}
      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        {g.takeaway ? (
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", width: 10, height: 64, backgroundColor: ACCENTS.orange }} />
            <div style={{ display: "flex", fontSize: 32, fontWeight: 700, flex: 1, lineHeight: 1.25 }}>{g.takeaway}</div>
          </div>
        ) : null}
        <Brand right="SAVE THIS" />
      </div>
    </div>
  );
}

export function renderInfographic(g: Infographic): ImageResponse {
  return new ImageResponse(infographicElement(g), { width: W, height: H, fonts: loadFonts() });
}
