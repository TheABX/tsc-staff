import Link from "next/link";
import { readResearchFile } from "@/lib/research";
import { renderMarkdown } from "@/lib/markdown";

export default function LibraryMethod() {
  const { html } = renderMarkdown(readResearchFile("RESEARCH"));
  return (
    <>
      <p className="muted" style={{ margin: 0 }}><Link href="/philosophy">Philosophy</Link> › <Link href="/philosophy/library">Research library</Link> ›</p>
      <div className="md" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
