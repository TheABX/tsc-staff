import { NextResponse } from "next/server";
import { addSources, applyEdits } from "@/lib/philosophyChat";
import { getProposal, saveProposal, validId } from "@/lib/philosophyStore";
import { commitFiles, commitsToGitHub, readRepoFile } from "@/lib/github";

export const runtime = "nodejs";
export const maxDuration = 60;

const pageFile = (slug: string) => `content/philosophy/${slug}.md`;
const SOURCES_FILE = "data/philosophy/sources.json";

// POST { action: "approve" | "reject" }. Approving applies the edits to the pages as they are now in the
// repository, adds the new sources and commits both in one commit; Vercel then redeploys the site.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!validId(params.id)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
  const { action } = (await req.json().catch(() => ({}))) as { action?: string };
  const p = await getProposal(params.id).catch(() => null);
  if (!p) return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  if (p.status === "approved" || p.status === "rejected") return NextResponse.json({ error: `Already ${p.status}`, proposal: p }, { status: 409 });

  if (action === "reject") {
    const done = { ...p, status: "rejected" as const, decided: new Date().toISOString(), error: undefined };
    await saveProposal(done);
    return NextResponse.json({ proposal: done });
  }
  if (action !== "approve") return NextResponse.json({ error: "Unknown action" }, { status: 400 });

  try {
    const slugs = Array.from(new Set(p.edits.map((e) => e.page)));
    const current: Record<string, string> = {};
    for (const s of slugs) current[s] = await readRepoFile(pageFile(s));
    const { files, problems } = applyEdits(p.edits, (s) => current[s]);
    if (problems.length) throw new Error(`The page has changed since this was proposed, so it no longer applies cleanly. ${problems.join(" ")}`);

    const out: Record<string, string> = {};
    for (const [slug, text] of Object.entries(files)) out[pageFile(slug)] = text;
    if (p.new_sources.length) out[SOURCES_FILE] = addSources(await readRepoFile(SOURCES_FILE), p.new_sources);

    const message = `Philosophy: ${p.title}\n\nApproved on the staff site from the feedback chat.\nQuestion: ${p.question.slice(0, 500)}\n\n${p.summary}`;
    const commit = await commitFiles(out, message);
    const done = { ...p, status: "approved" as const, decided: new Date().toISOString(), commit, error: undefined };
    await saveProposal(done);
    return NextResponse.json({ proposal: done, deploys: commitsToGitHub() });
  } catch (err: any) {
    console.error("Approving proposal failed:", err);
    const failed = { ...p, status: "failed" as const, error: String(err?.message ?? err) };
    await saveProposal(failed).catch(() => {});
    return NextResponse.json({ error: failed.error, proposal: failed }, { status: 500 });
  }
}
