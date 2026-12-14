
/**
 * Shared Supabase database (also used by the tsc-staff testing site).
 * Server only: uses the secret key, which bypasses row level security. Every table
 * has RLS on with no policies, so the public (publishable) key can read nothing.
 */

const URL_ = process.env.SUPABASE_URL?.replace(/\/$/, "");
const KEY = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_API_KEY;

export const dbConfigured = Boolean(URL_ && KEY);

export class DbError extends Error {
  constructor(message: string, public code?: string, public status?: number) {
    super(message);
  }
}

function headers(extra: Record<string, string> = {}): Record<string, string> {
  if (!URL_ || !KEY) throw new DbError("Bookings database isn't connected yet (SUPABASE_URL / SUPABASE_SECRET_KEY).", "not_configured");
  const h: Record<string, string> = { apikey: KEY, "Content-Type": "application/json", ...extra };
  // Legacy service_role keys are JWTs and also go in Authorization; new sb_secret_ keys go in apikey only.
  if (KEY.startsWith("eyJ")) h.Authorization = `Bearer ${KEY}`;
  return h;
}

async function call<T>(path: string, init: RequestInit & { prefer?: string } = {}): Promise<T> {
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    ...init,
    headers: headers(init.prefer ? { Prefer: init.prefer } : {}),
    cache: "no-store",
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    // PostgREST error: { code, message, details, hint }. Our functions raise short codes as the message.
    throw new DbError(body?.message ?? `Database error ${res.status}`, body?.code, res.status);
  }
  return body as T;
}

const enc = (v: string | number | boolean) => encodeURIComponent(String(v));

/** select("bookings", "status=eq.confirmed&order=start_at") */
export function select<T>(table: string, query = "", columns = "*"): Promise<T[]> {
  const q = [`select=${enc(columns)}`, query].filter(Boolean).join("&");
  return call<T[]>(`${table}?${q}`);
}

export async function one<T>(table: string, query: string, columns = "*"): Promise<T | null> {
  const rows = await select<T>(table, `${query}&limit=1`, columns);
  return rows[0] ?? null;
}

export function insert<T>(table: string, row: object | object[]): Promise<T[]> {
  return call<T[]>(table, { method: "POST", body: JSON.stringify(row), prefer: "return=representation" });
}

export function upsert<T>(table: string, row: object | object[], onConflict: string): Promise<T[]> {
  return call<T[]>(`${table}?on_conflict=${enc(onConflict)}`, { method: "POST", body: JSON.stringify(row), prefer: "return=representation,resolution=merge-duplicates" });
}

export function update<T>(table: string, query: string, patch: object): Promise<T[]> {
  return call<T[]>(`${table}?${query}`, { method: "PATCH", body: JSON.stringify(patch), prefer: "return=representation" });
}

export function remove(table: string, query: string): Promise<unknown> {
  return call(`${table}?${query}`, { method: "DELETE" });
}

export function rpc<T>(fn: string, args: object): Promise<T> {
  return call<T>(`rpc/${fn}`, { method: "POST", body: JSON.stringify(args) });
}

export { enc };

/** Friendly text for the codes raised by the booking functions. */
export function bookingErrorText(e: unknown): string {
  const code = e instanceof DbError ? e.message : "";
  switch (code) {
    case "slot_taken": return "Sorry — someone has just taken that time. Please pick another.";
    case "region_conflict": return "That day is now booked in another region. Please pick another day.";
    case "not_available": return "That time isn't available any more. Please pick another.";
    case "too_soon": return "That time is too close to now to book online. Please pick a later time or contact us.";
    case "session_full": return "This session is full. Contact us and we'll try to fit you in.";
    case "session_closed": return "Registrations for this session have closed.";
    case "reschedule_limit": return "You've already used your free reschedule.";
    case "too_late": return "Changes close 48 hours before the session.";
    case "not_reschedulable": return "This booking can't be changed online.";
    case "not_configured": return "Online booking is being set up. Please use the enquiry form for now.";
    default: return "Something went wrong saving your booking. Please try again.";
  }
}
