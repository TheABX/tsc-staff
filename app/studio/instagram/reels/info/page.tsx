import Link from "next/link";
import ReelStudio from "@/components/ReelStudio";
import { SOURCES } from "@/lib/philosophy";
import { LENGTHS } from "@/lib/reel";
import { SPORT_SCOPES, topicsFor } from "@/lib/studio";

export const metadata = { title: "Creative Studio · Info Reel (Founder led)" };

export default function InfoReelPage() {
  const topics: Record<string, string[]> = { general: topicsFor("general") };
  for (const s of SPORT_SCOPES) topics[s.slug] = topicsFor(s.slug);
  const sources = SOURCES.map((s) => ({ id: s.id, label: s.label }));
  return (
    <>
      <p className="muted"><Link href="/studio">Creative Studio</Link> / <Link href="/studio/instagram">Instagram</Link> / <Link href="/studio/instagram/reels">Reels</Link> /</p>
      <h1>Info Reel (Founder led)</h1>
      <p className="lead">Pick an audience, topic and length; Claude writes what to say. Film it, upload the video, and overlays (study cards, charts, the odd illustration) are timed to what you say. Adjust them on the timeline, then render and save.</p>
      <ReelStudio scopes={SPORT_SCOPES} topics={topics} lengths={LENGTHS} sources={sources} />
    </>
  );
}
