import Link from "next/link";
import { notFound } from "next/navigation";
import { PHILOSOPHY_PAGES, SOURCES, citedIds, getPhilosophyPage, readPhilosophyMarkdown } from "@/lib/philosophy";
import { renderMarkdown } from "@/lib/markdown";

export const dynamicParams = false;

export function generateStaticParams() {
  return PHILOSOPHY_PAGES.map((p) => ({ slug: p.slug }));
}

export default function PhilosophySportPage({ params }: { params: { slug: string } }) {
  const page = getPhilosophyPage(params.slug);
  if (!page) notFound();

  const md = readPhilosophyMarkdown(page.slug);
  const { html, headings } = renderMarkdown(md);
  const cited = new Set(citedIds(md));
  const citedSources = SOURCES.filter((s) => cited.has(s.id));
  const grade = (g: string) => citedSources.filter((s) => s.evidence === g).length;
  const idx = PHILOSOPHY_PAGES.findIndex((p) => p.slug === page.slug);
  const next = PHILOSOPHY_PAGES[idx + 1];

  return (
    <>
      <p className="muted" style={{ margin: 0 }}><Link href="/philosophy">Philosophy</Link> ›</p>
      <h1>{page.title}</h1>
      <p className="lead">{page.blurb}</p>

      {page.group !== "extra" && (
        <div className="card readme">
          <strong>Reading this page.</strong> {citedSources.length} sources are cited here ({grade("A")} grade A, {grade("B")} grade B,{" "}
          {grade("C")} grade C). Each citation links to the source database.{" "}
          {page.group === "sport" && <>It builds on <Link href="/philosophy/general">general S&amp;C</Link> and <Link href="/philosophy/development">athlete development by age</Link>, which apply to every sport. </>}
          Lines marked <em>(practice)</em> are coaching judgement, and every example program is practice: the doses come from research, the
          exact sessions do not.
          {page.sportTag && page.group === "sport" && <> <Link href={`/philosophy/sources?sport=${page.sportTag}`}>All sources for this sport ›</Link></>}
        </div>
      )}

      {headings.filter((h) => h.level === 2).length > 2 && (
        <nav className="toc">
          {headings.filter((h) => h.level === 2).map((h) => <a key={h.id} href={`#${h.id}`}>{h.text}</a>)}
        </nav>
      )}

      <div className="md" dangerouslySetInnerHTML={{ __html: html }} />

      {next && (
        <p style={{ marginTop: 32 }}>
          Next: <Link href={`/philosophy/${next.slug}`}>{next.title} ›</Link>
        </p>
      )}
    </>
  );
}
