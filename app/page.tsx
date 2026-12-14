import Link from "next/link";
import { BRAND, LAYERS, SPORTS, type Layer } from "@/lib/sports";

export default function Home() {
  return (
    <>
      <h1>{BRAND.name}</h1>
      <p className="lead">Staff site for athlete testing. Pick a sport to see its test battery, upload a session to make the reports, or open an athlete&apos;s report.</p>

      <div className="grid3">
        {(Object.keys(LAYERS) as Layer[]).map((k) => (
          <div className="card" key={k}>
            <strong>{LAYERS[k].title}</strong>
            <p className="muted" style={{ margin: "6px 0 0" }}>{LAYERS[k].blurb}</p>
          </div>
        ))}
      </div>

      <h2>Sports testing</h2>
      <div className="grid3">
        {SPORTS.map((s) => (
          <Link key={s.slug} href={`/sports/${s.slug}`} className="card" style={{ textDecoration: "none", color: "inherit" }}>
            <strong>{s.name}</strong>
            <p className="muted" style={{ margin: "6px 0 0" }}>{s.tests.length} tests · {s.intro}</p>
          </Link>
        ))}
      </div>

      <h2>Conditioning philosophy</h2>
      <Link href="/philosophy" className="card" style={{ display: "block", textDecoration: "none", color: "inherit" }}>
        <strong>How we train and test, from the evidence</strong>
        <p className="muted" style={{ margin: "6px 0 0" }}>General strength and conditioning, athlete development by age, then each sport, with age tables, example programs and the full source database.</p>
      </Link>

      <h2>After a session</h2>
      <div className="card">
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>Put the Fight Tech backup file, the screenshots and (if used) the manual results sheet in one folder.</li>
          <li>Go to <Link href="/upload">Upload results</Link>, pick the sport and drop the folder in.</li>
          <li>Each athlete&apos;s PDF appears on the <Link href="/athletes">Athletes</Link> page.</li>
        </ol>
      </div>
    </>
  );
}
