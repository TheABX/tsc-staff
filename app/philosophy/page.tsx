import Link from "next/link";
import { PHILOSOPHY_PAGES, readPhilosophyMarkdown, stats } from "@/lib/philosophy";
import { renderMarkdown } from "@/lib/markdown";

export default function PhilosophyOverview() {
  const s = stats();
  const { html } = renderMarkdown(readPhilosophyMarkdown("overview"));
  const fmt = (n: number) => n.toLocaleString("en-AU");
  return (
    <>
      <h1>Conditioning philosophy</h1>
      <p className="lead">
        How Tasmanian Sports Performance trains and tests athletes, built from the published evidence. It starts with general strength and
        conditioning, then athlete development by age, then each sport, with age tables, example programs and key challenges.
      </p>

      <div className="pstats">
        <div className="card"><div className="big">{fmt(s.total)}</div><div className="muted">publications opened and read</div></div>
        <div className="card"><div className="big">{fmt(s.byEvidence.A ?? 0)}</div><div className="muted">grade A: position stands, consensus statements, meta-analyses, systematic reviews</div></div>
        <div className="card"><div className="big">{fmt(s.studiesPooled)}</div><div className="muted">studies pooled inside the {s.reviews} reviews (with overlap; not read one by one)</div></div>
        <div className="card"><div className="big">{fmt(s.byRead["full text"] ?? 0)}</div><div className="muted">read in full text ({s.byRead.abstract ?? 0} abstract only, {s.byRead.summary ?? 0} summary only)</div></div>
      </div>

      <div className="md" dangerouslySetInnerHTML={{ __html: html }} />

      <h2>Foundations</h2>
      <div className="grid2">
        {PHILOSOPHY_PAGES.filter((p) => p.group === "foundation").map((p) => (
          <Link key={p.slug} href={`/philosophy/${p.slug}`} className="card cardlink">
            <strong>{p.title}</strong>
            <p className="muted" style={{ margin: "6px 0 0" }}>{p.blurb}</p>
          </Link>
        ))}
      </div>

      <h2>Sports</h2>
      <div className="grid3">
        {PHILOSOPHY_PAGES.filter((p) => p.group === "sport").map((p) => (
          <Link key={p.slug} href={`/philosophy/${p.slug}`} className="card cardlink">
            <strong>{p.title}</strong>
            <p className="muted" style={{ margin: "6px 0 0" }}>{p.blurb}</p>
          </Link>
        ))}
      </div>

      <h2>Evidence</h2>
      <div className="grid2">
        <Link href="/philosophy/sources" className="card cardlink">
          <strong>Source database</strong>
          <p className="muted" style={{ margin: "6px 0 0" }}>All {s.total} publications, searchable and filterable by sport, evidence grade and type, with the key findings of each.</p>
        </Link>
        <Link href="/philosophy/library" className="card cardlink">
          <strong>Research library</strong>
          <p className="muted" style={{ margin: "6px 0 0" }}>One card per test, exercise and injury: protocols, reliability and the smallest real change, norms, return-to-play criteria.</p>
        </Link>
        <Link href="/philosophy/missed" className="card cardlink">
          <strong>What you might have missed</strong>
          <p className="muted" style={{ margin: "6px 0 0" }}>What the evidence says TSP could do differently, tests worth adding, and the gaps to research next.</p>
        </Link>
        <Link href="/philosophy/chat" className="card cardlink">
          <strong>Feedback chat</strong>
          <p className="muted" style={{ margin: "6px 0 0" }}>Ask questions or for feedback. When the philosophy doesn't cover something well, Claude researches it and proposes an update for you to approve.</p>
        </Link>
      </div>
    </>
  );
}
