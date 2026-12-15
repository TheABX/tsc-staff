// Commits approved Philosophy changes to the repository, so Vercel redeploys the site with them.
// Env: GITHUB_TOKEN (fine-grained token with Contents read/write on the repo),
// GITHUB_REPO (default TheABX/tsc-staff), GITHUB_BRANCH (default main).
import fs from "fs";
import path from "path";

const repo = () => process.env.GITHUB_REPO || "TheABX/tsc-staff";
const branch = () => process.env.GITHUB_BRANCH || "main";

async function gh(pathname: string, init?: RequestInit) {
  const res = await fetch(`https://api.github.com/repos/${repo()}${pathname}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GitHub ${init?.method ?? "GET"} ${pathname}: ${res.status} ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** True when approvals commit to GitHub; false when running locally, where files are written to disk instead. */
export const commitsToGitHub = () => !!process.env.GITHUB_TOKEN;

/** Reads a repository file as it is now on the branch (or from disk when running locally without a token). */
export async function readRepoFile(file: string): Promise<string> {
  if (!commitsToGitHub()) return fs.readFileSync(path.join(process.cwd(), file), "utf8");
  const r = await gh(`/contents/${file}?ref=${encodeURIComponent(branch())}`);
  return Buffer.from(r.content, "base64").toString("utf8");
}

/** Writes several files in one commit. Returns the commit sha (or "local"). */
export async function commitFiles(files: Record<string, string>, message: string): Promise<string> {
  if (!commitsToGitHub()) {
    if (process.env.VERCEL) throw new Error("Approving needs GITHUB_TOKEN set in Vercel, so the change can be committed and deployed.");
    for (const [file, text] of Object.entries(files)) fs.writeFileSync(path.join(process.cwd(), file), text);
    return "local";
  }
  const ref = await gh(`/git/ref/heads/${encodeURIComponent(branch())}`);
  const parent = ref.object.sha as string;
  const base = await gh(`/git/commits/${parent}`);
  const tree = await gh(`/git/trees`, {
    method: "POST",
    body: JSON.stringify({ base_tree: base.tree.sha, tree: Object.entries(files).map(([p, content]) => ({ path: p, mode: "100644", type: "blob", content })) }),
  });
  const commit = await gh(`/git/commits`, { method: "POST", body: JSON.stringify({ message, tree: tree.sha, parents: [parent] }) });
  await gh(`/git/refs/heads/${encodeURIComponent(branch())}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha }) });
  return commit.sha as string;
}
