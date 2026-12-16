// Cost log for Admin → Finance. Every paid API call (Claude, AI Gateway images) writes one small private blob.
// The fields the finance page needs are in the blob's name, so the page only lists, never reads, the log:
//   costs/<YYYY-MM>/<ms>~<kind>~<micro-USD>~<ref>~<model>~<label b64url>.json
// Logging never throws: a failed log must not break the work it measures.
import { AsyncLocalStorage } from "node:async_hooks";
import { writeBlob } from "@/lib/blob";

export type CostKind = "content" | "program" | "report" | "screenshot" | "philosophy" | "samples";

export const KIND_LABEL: Record<CostKind, string> = {
  content: "Content creation (Instagram)",
  program: "Training programs",
  report: "Test report write-ups",
  screenshot: "Screenshot reading",
  philosophy: "Philosophy feedback chat",
  samples: "Sample reports & programs",
};

/** USD per million tokens. Cache writes are 5-minute writes. Source: Anthropic price list (Dec 2026). */
const CLAUDE: [prefix: string, p: { in: number; out: number; cw: number; cr: number }][] = [
  ["claude-fable-5-2", { in: 8, out: 40, cw: 10, cr: 0.2 }],
  ["claude-mythos-5-2", { in: 8, out: 40, cw: 10, cr: 0.2 }],
  ["claude-fable-5", { in: 10, out: 50, cw: 12.5, cr: 1 }],
  ["claude-opus-5-5", { in: 4, out: 20, cw: 5, cr: 0.2 }],
  ["claude-opus-5", { in: 5, out: 25, cw: 6.25, cr: 0.5 }],
  ["claude-opus-4", { in: 5, out: 25, cw: 6.25, cr: 0.5 }],
  ["claude-sonnet-5-5", { in: 2, out: 10, cw: 2.5, cr: 0.1 }],
  ["claude-sonnet-5", { in: 2, out: 10, cw: 2.5, cr: 0.2 }],
  ["claude-sonnet-4", { in: 3, out: 15, cw: 3.75, cr: 0.3 }],
  ["claude-haiku-5-5", { in: 0.1, out: 0.5, cw: 0.125, cr: 0.01 }],
  ["claude-haiku-4", { in: 1, out: 5, cw: 1.25, cr: 0.1 }],
];
const WEB_SEARCH_USD = 0.01; // $10 per 1,000 searches; web fetch costs tokens only

/** Estimated USD per image when the gateway doesn't report usage (portrait, default quality). */
const IMAGE_USD: Record<string, number> = {
  "openai/gpt-image-2": 0.19,
  "bfl/flux-3.1-image": 0.015,
  "bytedance/seedream-5.5": 0.02,
};
const GPT_IMAGE = { in: 5, out: 30 }; // USD per million tokens (gpt-image-2 via AI Gateway)

export function claudeCost(model: string, usage: any): number {
  const p = CLAUDE.find(([k]) => model.startsWith(k))?.[1] ?? CLAUDE.find(([k]) => k === "claude-opus-5-5")![1];
  const n = (v: unknown) => (typeof v === "number" ? v : 0);
  const tokens =
    n(usage?.input_tokens) * p.in + n(usage?.output_tokens) * p.out +
    n(usage?.cache_creation_input_tokens) * p.cw + n(usage?.cache_read_input_tokens) * p.cr;
  return tokens / 1e6 + n(usage?.server_tool_use?.web_search_requests) * WEB_SEARCH_USD;
}

export function imageCost(model: string, res: any): { usd: number; estimated: boolean } {
  const reported = Number(res?.providerMetadata?.gateway?.cost ?? res?.cost);
  if (Number.isFinite(reported) && reported > 0) return { usd: reported, estimated: false };
  const u = res?.usage;
  if (model.startsWith("openai/") && u && typeof u.output_tokens === "number") {
    return { usd: ((u.input_tokens ?? 0) * GPT_IMAGE.in + u.output_tokens * GPT_IMAGE.out) / 1e6, estimated: false };
  }
  return { usd: IMAGE_USD[model] ?? 0.05, estimated: true };
}

// ---------------------------------------------------------------- what a call belongs to

type Scope = { kind?: CostKind; ref?: string; label?: string };
const scope = new AsyncLocalStorage<Scope>();

/** Runs fn with the post / program / chat it is working for, so the calls inside are logged against it. */
export function costScope<T>(s: Scope, fn: () => Promise<T>): Promise<T> {
  return scope.run({ ...scope.getStore(), ...s }, fn);
}

// ---------------------------------------------------------------- the log

export interface CostEntry {
  at: number; // ms
  kind: CostKind;
  usd: number;
  ref: string;
  model: string;
  label: string;
  what?: string;
  estimated?: boolean;
  usage?: unknown;
}

const safe = (s: string, max: number) => s.replace(/[^A-Za-z0-9._-]/g, "-").slice(0, max) || "-";
const b64 = (s: string) => Buffer.from(s.slice(0, 80), "utf8").toString("base64url");

export async function logCost(kind: CostKind, e: { usd: number; model: string; what: string; ref?: string; label?: string; estimated?: boolean; usage?: unknown }) {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN || !(e.usd > 0)) return;
    const s = scope.getStore() ?? {};
    const entry: CostEntry = {
      at: Date.now(), kind: s.kind ?? kind, usd: e.usd,
      ref: e.ref ?? s.ref ?? "", model: e.model, label: e.label ?? s.label ?? "",
      what: e.what, estimated: e.estimated, usage: e.usage,
    };
    const month = new Date(entry.at).toISOString().slice(0, 7);
    const name = [entry.at, entry.kind, Math.round(entry.usd * 1e6), safe(entry.ref, 64), safe(entry.model.replace("/", "+"), 40), b64(`${entry.what}${entry.estimated ? " (est.)" : ""}|${entry.label}`)].join("~");
    await writeBlob(`costs/${month}/${name}.json`, JSON.stringify(entry), "application/json");
  } catch (err) {
    console.error("Cost log failed:", err);
  }
}

/** Logs one Claude response (usage comes from the message). */
export function logClaude(kind: CostKind, what: string, msg: any, extra: { ref?: string; label?: string } = {}) {
  if (!msg?.usage) return Promise.resolve();
  const model = String(msg.model ?? "claude-opus-5-5");
  return logCost(kind, { usd: claudeCost(model, msg.usage), model, what, usage: msg.usage, ...extra });
}

/** Reads a log entry back from its blob name (no download needed). */
export function parseCostPath(pathname: string): Omit<CostEntry, "usage"> | null {
  const m = pathname.match(/^costs\/\d{4}-\d{2}\/(\d+)~([a-z]+)~(\d+)~([^~]*)~([^~]*)~([A-Za-z0-9_-]*)\.json$/);
  if (!m || !(m[2] in KIND_LABEL)) return null;
  const [what, ...rest] = Buffer.from(m[6], "base64url").toString("utf8").split("|");
  return {
    at: Number(m[1]), kind: m[2] as CostKind, usd: Number(m[3]) / 1e6,
    ref: m[4] === "-" ? "" : m[4], model: m[5].replace("+", "/"), what, label: rest.join("|"),
  };
}
