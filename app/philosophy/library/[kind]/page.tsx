import Link from "next/link";
import { notFound } from "next/navigation";
import { LIBRARIES, LibraryKind, listCards, progress, readResearchFile } from "@/lib/research";
import { renderMarkdown } from "@/lib/markdown";

export const dynamicParams = false;
export function generateStaticParams() {
  return LIBRARIES.map((l) => ({ kind: l.kind }));
}

export default function LibraryKindPage({ params }: { params: { kind: string } }) {
  const lib = LIBRARIES.find((l) => l.kind === params.kind);
  if (!lib) notFound();
  const kind = lib.kind as LibraryKind;
  const cards = listCards(kind);
  const [done, total] = progress(kind);
  const { html } = renderMarkdown(readResearchFile(`${kind}-list`).replace(/^#\s.*\n/, ""));
  return (
    <>
      <p className="muted" style={{ margin: 0 }}><Link href="/philosophy">Philosophy</Link> › <Link href="/philosophy/library">Research library</Link> ›</p>
      <h1>{lib.title}</h1>
      <p className="lead">{lib.blurb}</p>
      {cards.length === 0 ? (
        <p className="muted">No cards written yet.</p>
      ) : (
        <div className="grid2">
          {cards.map((c) => (
            <Link key={c.slug} href={`/philosophy/library/${kind}/${c.slug}`} className="card cardlink">
              <strong>{c.title}</strong>
              {c.summary && <p className="muted" style={{ margin: "6px 0 0" }}>{c.summary.length > 260 ? c.summary.slice(0, 257) + "…" : c.summary}</p>}
              <p className="muted" style={{ margin: "6px 0 0", fontSize: 12 }}>
                {c.researched ? `Researched ${c.researched}` : ""}{c.review ? ` · staff review: ${c.review}` : ""}
              </p>
            </Link>
          ))}
        </div>
      )}
      <h2>Checklist ({done} of {total})</h2>
      <div className="md" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
