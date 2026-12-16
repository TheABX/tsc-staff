import Link from "next/link";

export const metadata = { title: "Creative Studio · Instagram" };

export default function InstagramPage() {
  return (
    <>
      <p className="muted"><Link href="/studio">Creative Studio</Link> /</p>
      <h1>Instagram</h1>
      <div className="grid2">
        <Link href="/studio/instagram/stills" className="card cardlink">
          <h3 style={{ margin: 0 }}>Stills</h3>
          <p className="muted" style={{ margin: "6px 0 0" }}>Carousels: a hook slide over a photo, then white-on-black slides that explain one idea from the philosophy. Turn any carousel into a narrated Carousel Reel.</p>
        </Link>
        <Link href="/studio/instagram/infographics" className="card cardlink">
          <h3 style={{ margin: 0 }}>Infographics</h3>
          <p className="muted" style={{ margin: "6px 0 0" }}>One image that shows an idea visually: simple white line drawings on black, with a touch of colour.</p>
        </Link>
        <Link href="/studio/instagram/reels" className="card cardlink">
          <h3 style={{ margin: 0 }}>Reels</h3>
          <p className="muted" style={{ margin: "6px 0 0" }}>Info Reels (founder led): a script to film, then overlays timed to your video.</p>
        </Link>
      </div>
    </>
  );
}
