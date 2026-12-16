import Link from "next/link";

export const metadata = { title: "Creative Studio" };

export default function StudioPage() {
  return (
    <>
      <h1>Creative Studio</h1>
      <p className="lead">Make content from the TSP philosophy: sports science in plain language, ready to post.</p>
      <div className="grid2">
        <Link href="/studio/instagram" className="card cardlink">
          <h3 style={{ margin: 0 }}>Instagram</h3>
          <p className="muted" style={{ margin: "6px 0 0" }}>Carousels, infographics, Carousel Reels and founder-led info reels.</p>
        </Link>
      </div>
    </>
  );
}
