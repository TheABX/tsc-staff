import Link from "next/link";

export const metadata = { title: "Creative Studio · Reels" };

export default function ReelsPage() {
  return (
    <>
      <p className="muted"><Link href="/studio">Creative Studio</Link> / <Link href="/studio/instagram">Instagram</Link> /</p>
      <h1>Reels</h1>
      <div className="grid2">
        <Link href="/studio/instagram/reels/info" className="card cardlink">
          <h3 style={{ margin: 0 }}>Info Reel (Founder led)</h3>
          <p className="muted" style={{ margin: "6px 0 0" }}>Generate a transcript from the philosophy, film yourself saying it, upload the video, and study cards, charts and illustrations are added where they help. Fine-tune them on a timeline, render the reel and save it to the library.</p>
        </Link>
      </div>
    </>
  );
}
