import Link from "next/link";
import InfographicStudio from "@/components/InfographicStudio";
import { SPORT_SCOPES, topicsFor } from "@/lib/studio";
import { ACCENTS } from "@/lib/infographic";

export const metadata = { title: "Creative Studio · Instagram infographics" };

export default function InfographicsPage() {
  const topics: Record<string, string[]> = { general: topicsFor("general") };
  for (const s of SPORT_SCOPES) topics[s.slug] = topicsFor(s.slug);
  return (
    <>
      <p className="muted"><Link href="/studio">Creative Studio</Link> / <Link href="/studio/instagram">Instagram</Link> /</p>
      <h1>Stills · infographics</h1>
      <p className="lead">One image that shows an idea from the philosophy: simple white line drawings on black, with a touch of colour where it means something. Pick an audience and topic, or let Claude pick; ask for changes in plain words. 1080 × 1350.</p>
      <InfographicStudio scopes={SPORT_SCOPES} topics={topics} accents={Object.keys(ACCENTS)} />
    </>
  );
}
