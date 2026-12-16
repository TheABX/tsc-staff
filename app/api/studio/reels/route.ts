import { NextResponse } from "next/server";
import { costScope } from "@/lib/costs";
import { LENGTHS, writeScript, type Reel, type ReelLength } from "@/lib/reel";
import { SPORT_SCOPES } from "@/lib/studio";
import { listReels, newReelId, saveReel } from "@/lib/reelStore";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET() {
  const list = await listReels().catch(() => []);
  return NextResponse.json(list.map(({ id, created, scope, topic, title, video, saved_at, length }) => ({ id, created, scope, topic, title, length, hasVideo: !!video, saved_at })));
}

// Writes a new info-reel script from the philosophy.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const scope = b.scope === "general" || SPORT_SCOPES.some((s) => s.slug === b.scope) ? String(b.scope) : "general";
  const topic = String(b.topic ?? "").trim().slice(0, 300);
  const angle = String(b.angle ?? "").trim().slice(0, 1000);
  const length: ReelLength = b.length in LENGTHS ? b.length : "medium";
  if (!topic) return NextResponse.json({ error: "Choose or type a topic." }, { status: 400 });
  const id = newReelId();
  return costScope({ ref: id, label: topic.slice(0, 60) }, async () => {
    try {
      const w = await writeScript(scope, topic, angle, length);
      const now = new Date().toISOString();
      const r: Reel = { id, created: now, updated: now, scope, topic, angle, length, ...w, written_by: "claude", video: null, audio: null, transcript: null, overlays: [], export: null };
      await saveReel(r);
      return NextResponse.json({ id });
    } catch (e: any) {
      console.error("Reel script failed:", e);
      return NextResponse.json({ error: `Couldn't write the script: ${e.message ?? e}` }, { status: 500 });
    }
  });
}
