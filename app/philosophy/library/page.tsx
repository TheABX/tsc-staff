import Link from "next/link";
import { LIBRARIES, listCards, progress } from "@/lib/research";

export default function LibraryIndex() {
  return (
    <>
      <p className="muted" style={{ margin: 0 }}><Link href="/philosophy">Philosophy</Link> ›</p>
      <h1>Research library</h1>
      <p className="lead">
        The detail behind the philosophy, one card per test, exercise and injury, all built the same way. Every number links to the source
        database; lines marked <em>(practice)</em> are coaching judgement. Cards are researched in batches and checked by staff before they
        are used in reports or programs.
      </p>
      <div className="grid3">
        {LIBRARIES.map((l) => {
          const [done, total] = progress(l.kind);
          const n = listCards(l.kind).length;
          return (
            <Link key={l.kind} href={`/philosophy/library/${l.kind}`} className="card cardlink">
              <strong>{l.title}</strong>
              <p className="muted" style={{ margin: "6px 0" }}>{l.blurb}</p>
              <span className="muted"><strong>{n} cards</strong> · {done} of {total} on the checklist</span>
            </Link>
          );
        })}
      </div>
      <p style={{ marginTop: 24 }}><Link href="/philosophy/library/findings"><strong>What the research says TSP should change ›</strong></Link></p>
      <p><Link href="/philosophy/library/method">How the cards are researched ›</Link></p>
    </>
  );
}
