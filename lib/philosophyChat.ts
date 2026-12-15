// The Philosophy feedback chat: what Claude is told, the context it reads, and the "propose_update" tool
// it uses to suggest a refinement after researching a question the philosophy does not answer well.
import { PHILOSOPHY_PAGES, SOURCES, readPhilosophyMarkdown, type Source } from "@/lib/philosophy";

let cached: string | null = null;

/** Every philosophy page plus a compact source index. Stable text, so it is cached by the API. */
export function philosophyContext(): string {
  if (cached) return cached;
  const pages = [{ slug: "overview", title: "Overview" }, ...PHILOSOPHY_PAGES]
    .map((p) => `<page slug="${p.slug}" title="${p.title}" url="/philosophy/${p.slug === "overview" ? "" : p.slug}">\n${readPhilosophyMarkdown(p.slug)}\n</page>`)
    .join("\n\n");
  const short = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  const index = SOURCES.map((s) =>
    [s.id, s.label, s.evidence, s.type ?? "other", s.read, s.sports.join(","), short(s.key_findings.replace(/\s+/g, " "), 220)].join(" | "),
  ).join("\n");
  cached = [
    "<philosophy>",
    pages,
    "</philosophy>",
    "",
    "<source_index>",
    "Columns: id | label | evidence grade | type | how it was read | sports | key findings (shortened). Full entries at /philosophy/sources#<id>.",
    index,
    "</source_index>",
  ].join("\n");
  return cached;
}

export const CHAT_INSTRUCTIONS = `You are a senior strength and conditioning reviewer helping the staff of Tasmanian Sports Performance (TSP), a strength and conditioning testing and coaching service in Tasmania, think about and improve their conditioning philosophy.

The full philosophy (an overview, two foundation pages, a page per sport and a "what you might have missed" page) and an index of the sources behind it are below. The person chatting owns this philosophy. They ask for high-level feedback and practical coaching questions.

How to answer
- Lead with the direct answer and your judgement, then support it. Give the two or three things that matter most rather than a long list, unless asked for detail.
- Be candid; praise only what is earned. Separate what the evidence says from coaching judgement, and say how sure you are.
- Ground claims in the text: name the page as [Page title](/philosophy/<slug>) and cite indexed sources as [Label](/philosophy/sources#<id>). Cite anything new as [Author Year](https://pubmed.ncbi.nlm.nih.gov/<PMID>/) or a DOI link.
- Plain Australian English, short paragraphs, Markdown headings and bullet lists where they help. Keep answers under about 450 words unless asked for more.
- Do not give medical advice about individual athletes.

When to research
- First decide whether the philosophy and source index already answer the question well.
- If they do, answer from them. Do not search.
- If the question is not covered, only partly covered, rests on weak or old evidence, or the page says something you suspect newer evidence has changed, research it with web search and web fetch before answering.
- Research well: prefer position stands, consensus statements, meta-analyses and systematic reviews, then strong trials. Search PubMed (pubmed.ncbi.nlm.nih.gov), PMC and journal sites. Open the key papers (abstract at least, full text where it is free) rather than relying on search snippets. Note the population (age, sex, training status, sport), because most studies are not on TSP's athletes. Usually 2–6 searches and 2–6 papers is enough.
- Never invent a citation, PMID, DOI or number. If you could not verify it, leave it out.

Proposing a refinement
- After researching, if what you found should change or extend the philosophy, answer the question first, then call propose_update once.
- Also call it, without researching, if the person asks you to change the philosophy or you find a clear error or contradiction while answering.
- Keep proposals small and specific: the fewest edits that fix the gap, written in the same style as the page (short bullet points, a Sources line, a Confidence line, *(practice)* for coaching judgement).
- Each edit replaces one exact, unique passage of the page's current Markdown ("find") with new text ("replace"). To add text, put an existing heading or line in "find" and repeat it in "replace" followed by the new text. Copy "find" exactly, character for character, from the page.
- Any new source you cite in an edit must be added in new_sources with a new id (lowercase-words-and-year, not already in the index) and linked as [Label](/philosophy/sources#<id>). Grade it like the database: A = position stand, consensus statement, meta-analysis or systematic review; B = randomised or controlled trial or large prospective cohort; C = narrative review, cross-sectional or expert opinion. Set "read" honestly to what you actually opened: "full text", "abstract" or "summary".
- The summary is what the owner reads to approve it: 2–5 plain sentences on what changes and why, with no jargon.`;

export const PROPOSE_TOOL = {
  name: "propose_update",
  description:
    "Propose a refinement to the TSP philosophy for the owner to approve. Use after researching a question the philosophy does not answer well, or when asked to change it. Nothing changes until the owner approves.",
  input_schema: {
    type: "object",
    properties: {
      title: { type: "string", description: "Short title, e.g. 'Separate power from strength in reps-in-reserve guidance'." },
      summary: { type: "string", description: "2–5 plain sentences: what changes, why, and how strong the evidence is." },
      confidence: { type: "string", enum: ["strong", "moderate", "emerging", "contested"] },
      edits: {
        type: "array",
        items: {
          type: "object",
          properties: {
            page: { type: "string", description: "Page slug, e.g. general, middle-distance, overview." },
            find: { type: "string", description: "Exact passage of the page's current Markdown that appears once." },
            replace: { type: "string", description: "The new text for that passage." },
          },
          required: ["page", "find", "replace"],
          additionalProperties: false,
        },
      },
      new_sources: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            label: { type: "string", description: "e.g. 'Pareja-Blanco 2017'" },
            authors: { type: "string" },
            year: { type: "integer" },
            title: { type: "string" },
            journal: { type: "string" },
            type: { type: "string", description: "e.g. meta-analysis, systematic review, position stand, randomised controlled trial, cohort, narrative review" },
            url: { type: "string" },
            doi: { type: ["string", "null"] },
            read: { type: "string", enum: ["full text", "abstract", "summary"] },
            studies_pooled: { type: ["integer", "null"] },
            participants_pooled: { type: ["integer", "null"] },
            evidence: { type: "string", enum: ["A", "B", "C"] },
            key_findings: { type: "string" },
            sports: { type: "array", items: { type: "string" }, description: "Tags: general, youth, sprinting, middle-distance, aussie-rules, soccer, netball, basketball, hockey, tennis, cricket" },
            topics: { type: "array", items: { type: "string" } },
          },
          required: ["id", "label", "authors", "year", "title", "journal", "type", "url", "doi", "read", "studies_pooled", "participants_pooled", "evidence", "key_findings", "sports", "topics"],
          additionalProperties: false,
        },
      },
    },
    required: ["title", "summary", "confidence", "edits", "new_sources"],
    additionalProperties: false,
  },
} as const;

export interface ProposalEdit { page: string; find: string; replace: string }
export interface Proposal {
  id: string;
  chatId: string;
  question: string;
  title: string;
  summary: string;
  confidence: string;
  edits: ProposalEdit[];
  new_sources: Source[];
  status: "pending" | "approved" | "rejected" | "failed";
  created: string;
  decided?: string;
  commit?: string;
  error?: string;
}

const PAGE_SLUGS = new Set(["overview", ...PHILOSOPHY_PAGES.map((p) => p.slug)]);

/** Applies edits to page Markdown. Returns the new text per page, or the problems found. */
export function applyEdits(edits: ProposalEdit[], read: (slug: string) => string): { files: Record<string, string>; problems: string[] } {
  const files: Record<string, string> = {};
  const problems: string[] = [];
  edits.forEach((e, i) => {
    if (!PAGE_SLUGS.has(e.page)) return problems.push(`Edit ${i + 1}: unknown page "${e.page}".`);
    const cur = files[e.page] ?? read(e.page);
    const count = e.find ? cur.split(e.find).length - 1 : 0;
    if (count !== 1) return problems.push(`Edit ${i + 1} (${e.page}): the "find" text appears ${count} times in the page; it must appear exactly once. Copy it exactly from the current page.`);
    files[e.page] = cur.replace(e.find, () => e.replace);
  });
  return { files, problems };
}

/** Checks a proposal from Claude before it is saved. */
export function checkProposal(input: any, existingIds: Set<string>, read: (slug: string) => string): string[] {
  const problems: string[] = [];
  if (!input || typeof input.title !== "string" || typeof input.summary !== "string" || !Array.isArray(input.edits) || !Array.isArray(input.new_sources)) {
    return ["The proposal is missing title, summary, edits or new_sources."];
  }
  if (!input.edits.length && !input.new_sources.length) problems.push("The proposal has no edits and no new sources.");
  problems.push(...applyEdits(input.edits, read).problems);
  const newIds = new Set<string>();
  for (const s of input.new_sources) {
    if (!/^[a-z0-9-]+$/.test(s?.id ?? "")) problems.push(`Source id "${s?.id}" must be lowercase letters, digits and hyphens.`);
    else if (existingIds.has(s.id) || newIds.has(s.id)) problems.push(`Source id "${s.id}" already exists; use a new id or cite the existing one.`);
    newIds.add(s?.id);
  }
  const cited = new Set(input.edits.flatMap((e: ProposalEdit) => Array.from(String(e.replace).matchAll(/\/philosophy\/sources#([a-z0-9-]+)/g)).map((m) => m[1])));
  for (const id of Array.from(cited)) if (!existingIds.has(id as string) && !newIds.has(id as string)) problems.push(`The edits cite /philosophy/sources#${id}, which is neither in the index nor in new_sources.`);
  return problems;
}

/** Adds new sources to sources.json text, keeping the file's existing layout and key order. */
export function addSources(json: string, add: Source[]): string {
  const list = JSON.parse(json) as Source[];
  const ids = new Set(list.map((s) => s.id));
  for (const s of add) {
    if (ids.has(s.id)) continue;
    list.push({
      authors: s.authors, year: s.year, title: s.title, journal: s.journal, type: s.type, url: s.url, doi: s.doi ?? null,
      read: s.read, studies_pooled: s.studies_pooled ?? null, participants_pooled: s.participants_pooled ?? null, evidence: s.evidence,
      key_findings: s.key_findings, id: s.id, sports: s.sports, topics: s.topics, label: s.label,
    } as Source);
  }
  return JSON.stringify(list, null, 1);
}
