import Link from "next/link";
import StillsStudio from "@/components/StillsStudio";
import { SPORT_SCOPES, topicsFor } from "@/lib/studio";

export const metadata = { title: "Creative Studio · Instagram stills" };

export default function StillsPage() {
  const topics: Record<string, string[]> = { general: topicsFor("general") };
  for (const s of SPORT_SCOPES) topics[s.slug] = topicsFor(s.slug);
  return (
    <>
      <p className="muted"><Link href="/studio">Creative Studio</Link> / <Link href="/studio/instagram">Instagram</Link> /</p>
      <h1>Stills · carousels</h1>
      <p className="lead">Pick an audience and a topic from the philosophy. Claude writes the slides in plain language, a photo is made for the hook, and you can edit everything before downloading the slides (1080 × 1350).</p>
      <StillsStudio scopes={SPORT_SCOPES} topics={topics} />
    </>
  );
}
