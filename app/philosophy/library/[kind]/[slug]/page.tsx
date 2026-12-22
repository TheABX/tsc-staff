import Link from "next/link";
import { notFound } from "next/navigation";
import { LIBRARIES, LibraryKind, getCard, listCards } from "@/lib/research";
import { SOURCES, citedIds } from "@/lib/philosophy";
import { renderMarkdown } from "@/lib/markdown";

export const dynamicParams = false;
export function generateStaticParams() {
  const out = LIBRARIES.flatMap((l) => listCards(l.kind).map((c) => ({ kind: l.kind, slug: c.slug })));
  // Next needs at least one path per dynamic segment when dynamicParams is false.
  return out.length ? out : [{ kind: "tests", slug: "none" }];
}

export default function LibraryCardPage({ params }: { params: { kind: string; slug: string } }) {
  const lib = LIBRARIES.find((l) => l.kind === params.kind);
  if (!lib) notFound();
  const card = getCard(lib.kind as LibraryKind, params.slug);
  if (!card) notFound();
  // The title is shown by the page; drop it from the Markdown.
  const { html, headings } = renderMarkdown(card.md.replace(/^#\s.*\n/, ""));
  const cited = new Set(citedIds(card.md));
  const list = SOURCES.filter((s) => cited.has(s.id));
  const grade = (g: string) => list.filter((s) => s.evidence === g).length;
  const missing = Array.from(cited).filter((id) => !SOURCES.some((s) => s.id === id));
  return (
    <>
      <p className="muted" style={{ margin: 0 }}>
        <Link href="/philosophy">Philosophy</Link> › <Link href="/philosophy/library">Research library</Link> ›{" "}
        <Link href={`/philosophy/library/${lib.kind}`}>{lib.title}</Link> ›
      </p>
      <h1>{card.title}</h1>
      <div className="card readme">
        <strong>Reading this card.</strong> {list.length} sources cited ({grade("A")} grade A, {grade("B")} grade B, {grade("C")} grade C).
        Lines marked <em>(practice)</em> are coaching judgement. Programs and report write-ups use this card&apos;s key sections (lib/researchDigest.ts); what it changes is summarised for approval in research/APPLIED.md.
        {missing.length > 0 && <> <span style={{ color: "var(--bad)" }}>Missing from the source database: {missing.join(", ")}.</span></>}
      </div>
      {headings.filter((h) => h.level === 2).length > 3 && (
        <nav className="toc">
          {headings.filter((h) => h.level === 2).map((h) => <a key={h.id} href={`#${h.id}`}>{h.text}</a>)}
        </nav>
      )}
      <div className="md" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
