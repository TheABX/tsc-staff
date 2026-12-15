// Saved feedback chats and change proposals for the Philosophy section, kept in private Vercel Blob storage.
import { listAll, readBlob, writeBlob } from "@/lib/blob";
import type { Proposal } from "@/lib/philosophyChat";

export interface ChatTurn { role: "user" | "assistant"; content: string; proposalId?: string; researched?: string[] }
export interface Chat { id: string; title: string; page?: string; created: string; updated: string; messages: ChatTurn[] }

const CHATS = "philosophy/chats/";
const PROPOSALS = "philosophy/proposals/";
export const validId = (id: string) => /^[a-z0-9-]{8,64}$/.test(id);

async function readJson<T>(pathname: string): Promise<T | null> {
  try { return JSON.parse((await readBlob(pathname)).toString("utf8")) as T; } catch { return null; }
}
async function readAll<T>(prefix: string, limit: number): Promise<T[]> {
  const blobs = (await listAll(prefix)).sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(0, limit);
  return (await Promise.all(blobs.map((b) => readJson<T>(b.pathname)))).filter((x): x is Awaited<T> => !!x) as T[];
}

export const getChat = (id: string) => readJson<Chat>(`${CHATS}${id}.json`);
export const saveChat = (c: Chat) => writeBlob(`${CHATS}${c.id}.json`, JSON.stringify(c), "application/json");
export const listChats = () => readAll<Chat>(CHATS, 200);

export const getProposal = (id: string) => readJson<Proposal>(`${PROPOSALS}${id}.json`);
export const saveProposal = (p: Proposal) => writeBlob(`${PROPOSALS}${p.id}.json`, JSON.stringify(p), "application/json");
export const listProposals = () => readAll<Proposal>(PROPOSALS, 500);
