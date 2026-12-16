// Renders one carousel slide as a 1080×1350 PNG (Instagram portrait) with next/og. Server only.
// Slide 0 is the hook over the photo; slides 1… are white text on black. Fonts: Inter (OFL) in assets/fonts.
// Drop a white logo at assets/brand/logo.png to replace the text wordmark at the bottom of every slide.
import fs from "fs";
import path from "path";
import React from "react";
import { ImageResponse } from "next/og";
import { BRAND } from "./sports";
import { scopeLabel, type Carousel } from "./studio";

export const W = 1080;
export const H = 1350;
/** Reel frames are 1080×1920; Instagram's buttons cover roughly the top 220 px and bottom 400 px. */
export const RH = 1920;
export type ReelPart = "text" | "bg";

let fonts: { name: string; data: Buffer; weight: 400 | 700 | 900; style: "normal" }[] | null = null;
export function loadFonts() {
  if (!fonts) {
    const dir = path.join(process.cwd(), "assets", "fonts");
    fonts = ([400, 700, 900] as const).map((w) => ({ name: "Inter", data: fs.readFileSync(path.join(dir, `Inter-${w}.ttf`)), weight: w, style: "normal" as const }));
  }
  return fonts;
}

let logo: string | null | undefined;
function loadLogo(): string | null {
  if (logo === undefined) {
    const p = path.join(process.cwd(), "assets", "brand", "logo.png");
    logo = fs.existsSync(p) ? `data:image/png;base64,${fs.readFileSync(p).toString("base64")}` : null;
  }
  return logo;
}

export const Brand = ({ right }: { right?: string }) => {
  const l = loadLogo();
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
      {l ? <img src={l} height={56} style={{ objectFit: "contain" }} /> : (
        <div style={{ display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 4, color: "#ffffff" }}>{BRAND.name.toUpperCase()}</div>
      )}
      {right ? <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#ffffff", letterSpacing: 2 }}>{right}</div> : null}
    </div>
  );
};

const headingSize = (t: string) => (t.length <= 18 ? 92 : t.length <= 34 ? 78 : t.length <= 55 ? 66 : 56);
const bodySize = (t: string) => { const w = t.split(/\s+/).length; return w <= 22 ? 50 : w <= 32 ? 44 : w <= 42 ? 40 : 36; };

/** The JSX for slide n (0 = hook). Exported for tests. reel: the 1080×1920 version (hook as a text layer or photo-only background). */
export function slideElement(c: Carousel, n: number, photo: string | null, reel?: ReelPart) {
  const total = c.slides.length;
  const tag = scopeLabel(c.scope).toUpperCase();
  if (reel) return reelElement(c, n, photo, reel, tag, total);
  if (n === 0) {
    return (
      <div style={{ width: W, height: H, display: "flex", position: "relative", backgroundColor: "#000", fontFamily: "Inter" }}>
        {photo ? <img src={photo} width={W} height={H} style={{ position: "absolute", top: 0, left: 0, width: W, height: H, objectFit: "cover" }} /> : null}
        <div style={{ position: "absolute", top: 0, left: 0, width: W, height: H, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.35) 48%, rgba(0,0,0,0.85) 100%)" }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: W, height: H, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: 6, color: "#ffffff", opacity: 0.85, marginBottom: 36 }}>{tag}</div>
            <div style={{ display: "flex", fontSize: Math.round(headingSize(c.hook.title) * 1.15), fontWeight: 900, color: "#ffffff", lineHeight: 1.02, letterSpacing: -2 }}>{c.hook.title}</div>
            {c.hook.sub ? <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#ffffff", opacity: 0.92, marginTop: 32, lineHeight: 1.25 }}>{c.hook.sub}</div> : null}
          </div>
          <Brand right="SWIPE →" />
        </div>
      </div>
    );
  }
  const s = c.slides[n - 1];
  const last = n === total;
  return (
    <div style={{ width: W, height: H, display: "flex", flexDirection: "column", justifyContent: "space-between", backgroundColor: "#000000", color: "#ffffff", padding: 90, fontFamily: "Inter" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 700, letterSpacing: 5, opacity: 0.6 }}>
        <div style={{ display: "flex" }}>{tag}</div>
        <div style={{ display: "flex" }}>{String(n).padStart(2, "0")} / {String(total).padStart(2, "0")}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", width: 96, height: 8, backgroundColor: "#ffffff", marginBottom: 44 }} />
        <div style={{ display: "flex", fontSize: headingSize(s.heading), fontWeight: 900, lineHeight: 1.05, letterSpacing: -1.5 }}>{s.heading}</div>
        <div style={{ display: "flex", fontSize: bodySize(s.body), fontWeight: 400, lineHeight: 1.38, marginTop: 40, color: "#E8E8E8" }}>{s.body}</div>
      </div>
      <Brand right={last ? "SAVE THIS" : "→"} />
    </div>
  );
}

function reelElement(c: Carousel, n: number, photo: string | null, part: ReelPart, tag: string, total: number) {
  const pad = { paddingTop: 230, paddingBottom: 430, paddingLeft: 80, paddingRight: 80 };
  if (n === 0 && part === "bg") {
    return (
      <div style={{ width: W, height: RH, display: "flex", backgroundColor: "#000" }}>
        {photo ? <img src={photo} width={W} height={RH} style={{ width: W, height: RH, objectFit: "cover" }} /> : null}
      </div>
    );
  }
  if (n === 0) {
    return (
      <div style={{ width: W, height: RH, display: "flex", position: "relative", fontFamily: "Inter" }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: W, height: RH, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0.25) 62%, rgba(0,0,0,0.8) 100%)" }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: W, height: RH, display: "flex", flexDirection: "column", justifyContent: "space-between", ...pad }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: 6, color: "#ffffff", opacity: 0.85, marginBottom: 36 }}>{tag}</div>
            <div style={{ display: "flex", fontSize: Math.round(headingSize(c.hook.title) * 1.15), fontWeight: 900, color: "#ffffff", lineHeight: 1.02, letterSpacing: -2 }}>{c.hook.title}</div>
            {c.hook.sub ? <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#ffffff", opacity: 0.92, marginTop: 32, lineHeight: 1.25 }}>{c.hook.sub}</div> : null}
          </div>
          <Brand />
        </div>
      </div>
    );
  }
  const s = c.slides[n - 1];
  return (
    <div style={{ width: W, height: RH, display: "flex", flexDirection: "column", justifyContent: "space-between", backgroundColor: "#000000", color: "#ffffff", fontFamily: "Inter", ...pad }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 700, letterSpacing: 5, opacity: 0.6 }}>
        <div style={{ display: "flex" }}>{tag}</div>
        <div style={{ display: "flex" }}>{String(n).padStart(2, "0")} / {String(total).padStart(2, "0")}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", width: 96, height: 8, backgroundColor: "#ffffff", marginBottom: 44 }} />
        <div style={{ display: "flex", fontSize: headingSize(s.heading), fontWeight: 900, lineHeight: 1.05, letterSpacing: -1.5 }}>{s.heading}</div>
        <div style={{ display: "flex", fontSize: bodySize(s.body), fontWeight: 400, lineHeight: 1.38, marginTop: 40, color: "#E8E8E8" }}>{s.body}</div>
      </div>
      <Brand right={n === total ? "SAVE THIS" : undefined} />
    </div>
  );
}

export function renderSlide(c: Carousel, n: number, photo: string | null, reel?: ReelPart): ImageResponse {
  return new ImageResponse(slideElement(c, n, photo, reel), { width: W, height: reel ? RH : H, fonts: loadFonts() });
}
