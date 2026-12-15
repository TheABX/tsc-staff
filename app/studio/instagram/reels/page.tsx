import Link from "next/link";

export const metadata = { title: "Creative Studio · Reels" };

export default function ReelsPage() {
  return (
    <>
      <p className="muted"><Link href="/studio">Creative Studio</Link> / <Link href="/studio/instagram">Instagram</Link> /</p>
      <h1>Reels</h1>
      <div className="card">Coming soon.</div>
    </>
  );
}
