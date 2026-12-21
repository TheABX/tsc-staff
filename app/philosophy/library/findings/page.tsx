import Link from "next/link";
import fs from "fs";
import path from "path";
import { renderMarkdown } from "@/lib/markdown";

export default function LibraryFindings() {
  const { html } = renderMarkdown(fs.readFileSync(path.join(process.cwd(), "research", "FINDINGS.md"), "utf8"));
  return (
    <>
      <p className="muted" style={{ margin: 0 }}><Link href="/philosophy">Philosophy</Link> › <Link href="/philosophy/library">Research library</Link> ›</p>
      <div className="md" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
