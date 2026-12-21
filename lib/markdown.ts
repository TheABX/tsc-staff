// A small Markdown-to-HTML converter for the Philosophy pages.
// It only needs what those pages use: headings, paragraphs, nested lists,
// tables, bold, italics, inline code, links and horizontal rules.
// Everything is HTML-escaped first, and links are limited to site paths and https.
// A line "[[figure:<name>]]" inserts a diagram from lib/figures.ts.
import { FIGURES } from "@/lib/figures";

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function inline(raw: string): string {
  let s = esc(raw);
  const codes: string[] = [];
  s = s.replace(/`([^`]+)`/g, (_m, c) => {
    codes.push(`<code>${c}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = s.replace(/\[([^\[\]]+)\]\(([^)\s]+)\)/g, (m, text, href) => {
    const h = String(href).replace(/&amp;/g, "&");
    if (h.startsWith("/") || h.startsWith("#")) return `<a href="${esc(h)}">${text}</a>`;
    if (h.startsWith("https://")) return `<a href="${esc(h)}" target="_blank" rel="noreferrer">${text}</a>`;
    return m;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[\s(>])\*([^*\s][^*]*?)\*(?=[\s).,;:!?<]|$)/g, "$1<em>$2</em>");
  s = s.replace(/\u0000(\d+)\u0000/g, (_m, i) => codes[Number(i)]);
  return s;
}

function slugify(t: string) {
  return t
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export interface Heading { level: number; text: string; id: string }

export function renderMarkdown(md: string): { html: string; headings: Heading[] } {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  const headings: Heading[] = [];
  let para: string[] = [];
  let i = 0;

  const flushPara = () => {
    if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`);
    para = [];
  };

  const isList = (l: string) => /^\s*([-*]|\d+\.)\s+/.test(l);
  const isTableRow = (l: string) => /^\s*\|.*\|\s*$/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { flushPara(); i++; continue; }

    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      flushPara();
      const level = Math.min(4, Math.max(2, h[1].length));
      const text = h[2].trim();
      let id = slugify(text);
      let n = 2;
      while (headings.some((x) => x.id === id)) id = `${slugify(text)}-${n++}`;
      headings.push({ level, text: text.replace(/\*\*/g, ""), id });
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    // Fenced code block (the research cards end with a ```json block of numbers).
    if (/^\s*```/.test(line)) {
      flushPara();
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
      i++;
      out.push(`<pre class="mdcode"><code>${esc(code.join("\n"))}</code></pre>`);
      continue;
    }

    // Blockquote: consecutive "> " lines become one quote.
    if (/^\s*>\s?/.test(line)) {
      flushPara();
      const q: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ""));
      out.push(`<blockquote>${inline(q.join(" "))}</blockquote>`);
      continue;
    }

    const fig = /^\s*\[\[figure:([a-z0-9-]+)\]\]\s*$/.exec(line);
    if (fig) { flushPara(); if (FIGURES[fig[1]]) out.push(FIGURES[fig[1]]); i++; continue; }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { flushPara(); out.push("<hr/>"); i++; continue; }

    if (isTableRow(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      flushPara();
      const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(cells(lines[i++]));
      out.push(
        `<div class="tablewrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>` +
          rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("") +
          `</tbody></table></div>`,
      );
      continue;
    }

    if (isList(line)) {
      flushPara();
      // Collect the whole list block (including indented continuation lines).
      const block: string[] = [];
      while (i < lines.length && (isList(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && block.length))) block.push(lines[i++]);
      out.push(renderList(block));
      continue;
    }

    para.push(line.trim());
    i++;
  }
  flushPara();
  return { html: out.join("\n"), headings };
}

function renderList(block: string[]): string {
  type Item = { indent: number; ordered: boolean; text: string };
  const items: Item[] = [];
  for (const l of block) {
    const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(l);
    if (m) items.push({ indent: m[1].replace(/\t/g, "  ").length, ordered: /\d/.test(m[2]), text: m[3].replace(/^\[ \]\s+/, "☐ ").replace(/^\[x\]\s+/i, "☑ ") });
    else if (items.length) items[items.length - 1].text += " " + l.trim();
  }
  let html = "";
  const stack: { indent: number; tag: string }[] = [];
  for (const it of items) {
    while (stack.length && it.indent < stack[stack.length - 1].indent) {
      html += `</li></${stack.pop()!.tag}>`;
    }
    const top = stack[stack.length - 1];
    if (!top || it.indent > top.indent) {
      const tag = it.ordered ? "ol" : "ul";
      stack.push({ indent: it.indent, tag });
      html += `<${tag}><li>${inline(it.text)}`;
    } else {
      html += `</li><li>${inline(it.text)}`;
    }
  }
  while (stack.length) html += `</li></${stack.pop()!.tag}>`;
  return html;
}
