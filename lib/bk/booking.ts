import {
  DEFAULT_POLICY, addDays, dayState, fromZoned, ics, makeRef, money, refundFor, zoned,
  type AvailabilityWindow, type Busy, type DayState, type Location, type Policy, type Region, type Service,
} from "./engine";
import { DbError, enc, insert, one, rpc, select, update } from "./db";
import { STAFF_EMAIL, layout, sendMail } from "./email";
import { createCheckout, refund } from "./stripe";

// ---------------------------------------------------------------------------
// Rows
// ---------------------------------------------------------------------------

export type BookingStatus = "held" | "awaiting_transfer" | "confirmed" | "cancelled" | "completed" | "no_show" | "expired";

export interface BookingRow {
  id: string; ref: string; manage_token: string; service_id: string; location_id: string; club_session_id: string | null;
  start_at: string; end_at: string; local_date: string; status: BookingStatus;
  athlete_id: string | null; athlete_name: string; athlete_dob: string | null; sport: string | null;
  contact_name: string; contact_email: string; contact_phone: string | null; guardian_name: string | null; guardian_consent: boolean;
  notes: string | null; price_cents: number; amount_due_cents: number; paid_cents: number;
  payment_method: "card" | "bank_transfer" | "club" | "none"; stripe_session_id: string | null; stripe_payment_intent: string | null;
  hold_expires_at: string | null; reschedules: number; cancelled_at: string | null; refund_cents: number; reminder_sent_at: string | null;
  source: string; created_at: string;
}

export interface ClubSessionRow {
  id: string; slug: string; club_name: string; sport: string | null; location_id: string; venue_detail: string | null;
  start_at: string; end_at: string; payer_mode: "club" | "athletes" | "split"; price_cents: number; club_share_cents: number;
  capacity: number; registration_closes_at: string | null; status: "open" | "closed" | "cancelled" | "completed";
  contact_name: string | null; contact_email: string | null; invoice_number: string | null; invoice_status: "none" | "sent" | "paid"; notes: string | null; org_id: string | null;
}

export interface Bank { account_name: string; bsb: string; account_number: string; note?: string }

export interface Catalog { services: Service[]; locations: Location[]; regions: Region[]; policy: Policy; bank: Bank }

/** Current time. Kept out of components so render stays pure for the React compiler lint. */
export function nowMs(): number {
  return Date.now();
}

export const ACTIVE: BookingStatus[] = ["held", "awaiting_transfer", "confirmed"];

/** The public TSP website (booking, manage and club sign-up links live there). */
export function siteUrl(): string {
  return (process.env.PUBLIC_SITE_URL ?? "https://tsp-omega-ten.vercel.app").replace(/\/$/, "");
}

/** This staff site. */
export function staffUrl(): string {
  const u = process.env.STAFF_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return u.replace(/\/$/, "");
}

export async function catalog(): Promise<Catalog> {
  const [services, locations, regions, settings] = await Promise.all([
    select<Service>("services", "active=eq.true&order=sort"),
    select<Location>("locations", "active=eq.true&order=sort"),
    select<Region>("regions", "order=sort"),
    select<{ key: string; value: unknown }>("settings"),
  ]);
  const policy = { ...DEFAULT_POLICY, ...((settings.find((s) => s.key === "policy")?.value as Partial<Policy>) ?? {}) };
  const bank = (settings.find((s) => s.key === "bank")?.value as Bank) ?? { account_name: "", bsb: "", account_number: "" };
  return { services, locations, regions, policy, bank };
}

export function bankReady(b: Bank): boolean {
  return Boolean(b.account_name && b.bsb && b.account_number);
}

// ---------------------------------------------------------------------------
// Availability
// ---------------------------------------------------------------------------

interface DiaryRow { id: string; location_id: string; start_at: string; end_at: string; local_date?: string; service_id?: string; club_session_id?: string | null }

/** Everything in the diary between two dates, as Busy entries keyed by local date. */
export async function diary(from: string, to: string, cat: Catalog): Promise<{ windows: AvailabilityWindow[]; busy: Map<string, Busy[]> }> {
  const start = new Date(fromZoned(from, "00:00", cat.policy.timezone)).toISOString();
  const end = new Date(fromZoned(addDays(to, 1), "00:00", cat.policy.timezone)).toISOString();
  await rpc("tsp_expire_holds", {}).catch(() => 0);
  const [windows, bookings, clubs] = await Promise.all([
    select<AvailabilityWindow>("availability", `date=gte.${from}&date=lte.${to}&order=date,start_time`, "date,region_id,start_time,end_time"),
    select<DiaryRow>("bookings", `start_at=gte.${enc(start)}&start_at=lt.${enc(end)}&club_session_id=is.null&status=in.(${ACTIVE.join(",")})`, "id,location_id,start_at,end_at,service_id"),
    select<DiaryRow>("club_sessions", `start_at=gte.${enc(start)}&start_at=lt.${enc(end)}&status=neq.cancelled`, "id,location_id,start_at,end_at"),
  ]);
  const region = new Map(cat.locations.map((l) => [l.id, l.region_id]));
  const buffer = new Map(cat.services.map((s) => [s.id, s.buffer_min]));
  const busy = new Map<string, Busy[]>();
  const add = (r: DiaryRow, club: boolean) => {
    const s = Date.parse(r.start_at);
    const date = zoned(s, cat.policy.timezone).date;
    const list = busy.get(date) ?? [];
    list.push({ start: s, end: Date.parse(r.end_at), location_id: r.location_id, region_id: region.get(r.location_id) ?? "", buffer_min: club ? 0 : buffer.get(r.service_id ?? "") ?? 15, club });
    busy.set(date, list);
  };
  bookings.forEach((b) => add(b, false));
  clubs.forEach((c) => add(c, true));
  return { windows, busy };
}

export async function availabilityFor(serviceId: string, locationId: string, from: string, days: number): Promise<{ date: string; day: DayState }[]> {
  const cat = await catalog();
  const service = cat.services.find((s) => s.id === serviceId && s.kind === "individual");
  const location = cat.locations.find((l) => l.id === locationId);
  if (!service || !location) return [];
  const to = addDays(from, days - 1);
  const { windows, busy } = await diary(from, to, cat);
  const now = Date.now();
  const out: { date: string; day: DayState }[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    out.push({ date, day: dayState(date, { policy: cat.policy, now, service, location, windows: windows.filter((w) => w.date === date), busy: busy.get(date) ?? [] }) });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Creating bookings
// ---------------------------------------------------------------------------

export interface PersonInput {
  athlete_name: string; athlete_dob: string; sport: string;
  contact_name: string; contact_email: string; contact_phone: string;
  guardian_name: string; guardian_consent: boolean; notes: string;
  /** Ticked "send me info on individual testing and programs". */
  marketing_opt_in: boolean;
}

export type NextStep = { kind: "pay"; url: string } | { kind: "transfer"; ref: string; token: string } | { kind: "done"; ref: string; token: string };

async function uniqueRef(): Promise<string> {
  for (let i = 0; i < 5; i++) {
    const ref = makeRef();
    if (!(await one("bookings", `ref=eq.${ref}`, "id"))) return ref;
  }
  return makeRef() + Math.floor(Math.random() * 10);
}

export async function createIndividual(input: PersonInput & { service_id: string; location_id: string; date: string; time: string; method: "card" | "bank_transfer" }): Promise<NextStep> {
  const cat = await catalog();
  const service = cat.services.find((s) => s.id === input.service_id);
  if (!service) throw new DbError("unknown_service");
  const startMs = fromZoned(input.date, input.time, cat.policy.timezone);
  const card = input.method === "card";
  const holdMs = card ? cat.policy.hold_minutes * 60_000 : cat.policy.transfer_hold_hours * 3_600_000;
  // A transfer hold can't run past the session itself.
  const holdUntil = Math.min(Date.now() + holdMs, startMs - 2 * 3_600_000);
  const ref = await uniqueRef();
  const b = await rpc<BookingRow>("tsp_create_booking", {
    p: {
      ...input, ref, start_at: new Date(startMs).toISOString(),
      status: card ? "held" : "awaiting_transfer",
      payment_method: card ? "card" : "bank_transfer",
      hold_expires_at: new Date(card ? Date.now() + holdMs : holdUntil).toISOString(),
    },
  });
  await linkAthlete(b, input.marketing_opt_in);
  if (card) {
    const loc = cat.locations.find((l) => l.id === b.location_id)!;
    try {
      const session = await createCheckout({
        bookingId: b.id, ref: b.ref, amountCents: b.amount_due_cents, title: service.name,
        description: `${when(b, cat)} · ${loc.town} · ${b.athlete_name}`, email: b.contact_email,
        successUrl: `${siteUrl()}/book/manage/${b.manage_token}?paid=1`,
        cancelUrl: `${siteUrl()}/book/manage/${b.manage_token}?checkout=cancelled`,
        expiresAt: Date.now() + holdMs,
      });
      await update("bookings", `id=eq.${b.id}`, { stripe_session_id: session.id, hold_expires_at: new Date(Date.now() + 32 * 60_000).toISOString() });
      return { kind: "pay", url: session.url };
    } catch (e) {
      await update("bookings", `id=eq.${b.id}`, { status: "expired", updated_at: new Date().toISOString() });
      throw e;
    }
  }
  await emailTransfer(b, cat);
  await notifyStaff(b, cat, "New booking — awaiting bank transfer");
  return { kind: "transfer", ref: b.ref, token: b.manage_token };
}

export async function registerClub(input: PersonInput & { club_session_id: string; method: "card" | "bank_transfer" }): Promise<NextStep> {
  const cat = await catalog();
  const card = input.method === "card";
  const holdMs = card ? cat.policy.hold_minutes * 60_000 : cat.policy.transfer_hold_hours * 3_600_000;
  const b = await rpc<BookingRow>("tsp_register_club", {
    p: { ...input, ref: await uniqueRef(), status: card ? "held" : "awaiting_transfer", payment_method: card ? "card" : "bank_transfer", hold_expires_at: new Date(Date.now() + holdMs).toISOString() },
  });
  const session = await one<ClubSessionRow>("club_sessions", `id=eq.${b.club_session_id}`);
  await linkAthlete(b, input.marketing_opt_in, session?.org_id ?? null);
  if (b.status === "confirmed") {
    await emailConfirmed(b, cat, session);
    return { kind: "done", ref: b.ref, token: b.manage_token };
  }
  if (card) {
    try {
      const s = await createCheckout({
        bookingId: b.id, ref: b.ref, amountCents: b.amount_due_cents, title: `${session?.club_name} squad testing`,
        description: `${when(b, cat)} · ${b.athlete_name}`, email: b.contact_email,
        successUrl: `${siteUrl()}/book/manage/${b.manage_token}?paid=1`,
        cancelUrl: `${siteUrl()}/book/club/${session?.slug}?checkout=cancelled`,
        expiresAt: Date.now() + holdMs,
      });
      await update("bookings", `id=eq.${b.id}`, { stripe_session_id: s.id, hold_expires_at: new Date(Date.now() + 32 * 60_000).toISOString() });
      return { kind: "pay", url: s.url };
    } catch (e) {
      await update("bookings", `id=eq.${b.id}`, { status: "expired" });
      throw e;
    }
  }
  await emailTransfer(b, cat, session);
  return { kind: "transfer", ref: b.ref, token: b.manage_token };
}

/** Finds or creates the shared athlete record, so the testing site sees the same athlete. */
async function linkAthlete(b: BookingRow, optIn = false, orgId: string | null = null): Promise<void> {
  try {
    const [first, ...rest] = b.athlete_name.trim().split(/\s+/);
    const last = rest.join(" ") || "-";
    const q = `first_name=ilike.${enc(first)}&last_name=ilike.${enc(last)}` + (b.athlete_dob ? `&dob=eq.${b.athlete_dob}` : `&email=ilike.${enc(b.contact_email)}`);
    let athlete = await one<{ id: string }>("athletes", q, "id");
    if (!athlete) {
      [athlete] = await insert<{ id: string }>("athletes", {
        first_name: first, last_name: last, dob: b.athlete_dob, sport: b.sport, email: b.contact_email, phone: b.contact_phone,
        guardian_name: b.guardian_name, guardian_email: b.guardian_name ? b.contact_email : null,
        org_id: orgId, stage: "booked",
      });
    }
    // CRM: a booking moves a lead to "booked"; opting in is never undone by a later booking.
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (optIn) Object.assign(patch, { marketing_opt_in: true, opt_in_at: new Date().toISOString() });
    if (orgId) patch.org_id = orgId;
    await update("athletes", `id=eq.${athlete.id}`, patch);
    await update("athletes", `id=eq.${athlete.id}&stage=eq.lead`, { stage: "booked" });
    await update("bookings", `id=eq.${b.id}`, { athlete_id: athlete.id, marketing_opt_in: optIn });
  } catch {
    // linking is a convenience; never block a booking on it
  }
}

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------

/** Called by the Stripe webhook. Safe to run more than once. */
export async function markCardPaid(bookingId: string, amountCents: number, paymentIntent: string | null, sessionId: string): Promise<void> {
  const b = await one<BookingRow>("bookings", `id=eq.${bookingId}`);
  if (!b || b.status === "confirmed" || b.status === "cancelled") return;
  const cat = await catalog();
  // Paid after the hold lapsed: keep it if the slot is still free, otherwise refund.
  if (b.status === "expired" && !b.club_session_id) {
    try {
      await rpc("tsp_check_slot", { p_location: b.location_id, p_start: b.start_at, p_end: b.end_at, p_exclude: b.id });
    } catch {
      if (paymentIntent) await refund(paymentIntent, amountCents, b.id).catch(() => null);
      await update("bookings", `id=eq.${b.id}`, { status: "cancelled", cancel_reason: "Paid after hold expired; slot taken — refunded", refund_cents: amountCents, cancelled_at: new Date().toISOString() });
      await sendMail({ kind: "late_payment_refund", bookingId: b.id, to: b.contact_email, ...layout({ heading: "Your payment has been refunded", intro: `Your payment for ${b.ref} came through after the time was released, and someone else has since booked it. We've refunded ${money(amountCents)} in full — it can take 5–10 business days to appear.`, button: { label: "Book another time", href: `${siteUrl()}/book` } }) });
      return;
    }
  }
  const [row] = await update<BookingRow>("bookings", `id=eq.${b.id}&status=neq.confirmed`, {
    status: "confirmed", paid_cents: amountCents, stripe_payment_intent: paymentIntent, stripe_session_id: sessionId, hold_expires_at: null, updated_at: new Date().toISOString(),
  });
  if (!row) return;
  await insert("payments", { booking_id: b.id, method: "card", amount_cents: amountCents, status: "succeeded", reference: paymentIntent ?? sessionId });
  const session = row.club_session_id ? await one<ClubSessionRow>("club_sessions", `id=eq.${row.club_session_id}`) : null;
  await emailConfirmed(row, cat, session);
  await notifyStaff(row, cat, "New booking — paid by card");
}

export async function markTransferPaid(bookingId: string, amountCents: number, reference: string): Promise<void> {
  const [row] = await update<BookingRow>("bookings", `id=eq.${bookingId}&status=in.(awaiting_transfer,expired,held)`, {
    status: "confirmed", paid_cents: amountCents, hold_expires_at: null, updated_at: new Date().toISOString(),
  });
  if (!row) return;
  await insert("payments", { booking_id: row.id, method: "bank_transfer", amount_cents: amountCents, status: "succeeded", reference });
  const cat = await catalog();
  const session = row.club_session_id ? await one<ClubSessionRow>("club_sessions", `id=eq.${row.club_session_id}`) : null;
  await emailConfirmed(row, cat, session);
}

// ---------------------------------------------------------------------------
// Changes
// ---------------------------------------------------------------------------

export async function byToken(token: string): Promise<BookingRow | null> {
  if (!/^[a-f0-9]{36}$/.test(token)) return null;
  return one<BookingRow>("bookings", `manage_token=eq.${token}`);
}

export async function cancel(b: BookingRow, byStaff: boolean, reason: string): Promise<{ refunded: number }> {
  const cat = await catalog();
  const start = Date.parse(b.start_at);
  const refundCents = byStaff ? b.paid_cents : refundFor(b.paid_cents, start, Date.now(), cat.policy);
  if (refundCents > 0 && b.stripe_payment_intent) await refund(b.stripe_payment_intent, refundCents, b.id);
  await update("bookings", `id=eq.${b.id}`, { status: "cancelled", cancelled_at: new Date().toISOString(), cancel_reason: reason, refund_cents: refundCents, updated_at: new Date().toISOString() });
  if (refundCents > 0) await insert("payments", { booking_id: b.id, method: b.stripe_payment_intent ? "card" : "bank_transfer", amount_cents: -refundCents, status: "refunded", reference: b.stripe_payment_intent });
  const refundLine = refundCents > 0
    ? b.stripe_payment_intent ? `We've refunded ${money(refundCents)} to your card. It can take 5–10 business days to appear.` : `We'll transfer your ${money(refundCents)} refund back within 3 business days.`
    : b.paid_cents > 0 ? `As this was within ${cat.policy.cancel_refund_hours} hours of the session, it isn't refundable under our cancellation policy.` : "";
  await sendMail({ kind: "cancelled", bookingId: b.id, to: b.contact_email, ...layout({
    heading: `Booking ${b.ref} cancelled`,
    intro: `${byStaff ? "We've had to cancel" : "You've cancelled"} ${b.athlete_name}'s session on ${when(b, cat)}. ${refundLine}`.trim(),
    button: { label: "Book another time", href: `${siteUrl()}/book` },
  }) });
  if (!byStaff) await notifyStaff(b, cat, "Booking cancelled by athlete");
  return { refunded: refundCents };
}

export async function reschedule(b: BookingRow, date: string, time: string, byStaff = false): Promise<BookingRow> {
  const cat = await catalog();
  const start = new Date(fromZoned(date, time, cat.policy.timezone)).toISOString();
  const row = await rpc<BookingRow>("tsp_reschedule", { p_id: b.id, p_start: start, p_by_staff: byStaff });
  await sendMail({ kind: "rescheduled", bookingId: b.id, to: b.contact_email, ics: bookingIcs(row, cat), ...layout({
    heading: "Your session has moved",
    intro: `${row.athlete_name}'s session is now on ${when(row, cat)}.`,
    rows: details(row, cat),
    button: { label: "View or change booking", href: `${siteUrl()}/book/manage/${row.manage_token}` },
  }) });
  if (!byStaff) await notifyStaff(row, cat, "Booking rescheduled by athlete");
  return row;
}

// ---------------------------------------------------------------------------
// Emails
// ---------------------------------------------------------------------------

export function when(b: { start_at: string }, cat: Catalog): string {
  const ms = Date.parse(b.start_at);
  const d = new Date(ms).toLocaleDateString("en-AU", { timeZone: cat.policy.timezone, weekday: "long", day: "numeric", month: "long" });
  const t = new Date(ms).toLocaleTimeString("en-AU", { timeZone: cat.policy.timezone, hour: "numeric", minute: "2-digit" });
  return `${d}, ${t}`;
}

function details(b: BookingRow, cat: Catalog, session?: ClubSessionRow | null): [string, string][] {
  const svc = cat.services.find((s) => s.id === b.service_id);
  const loc = cat.locations.find((l) => l.id === b.location_id);
  const where = session?.venue_detail ?? [loc?.venue_name, loc?.address].filter(Boolean).join(", ") ?? "";
  return [
    ["Reference", b.ref],
    ["Session", session ? `${session.club_name} squad testing` : svc?.name ?? ""],
    ["Athlete", b.athlete_name],
    ["When", when(b, cat)],
    ["Where", where ? `${loc?.town} — ${where}` : `${loc?.town} (venue details to follow)`],
    ["Paid", b.amount_due_cents === 0 ? "Covered by your club" : money(b.paid_cents || b.amount_due_cents)],
  ];
}

export function bookingIcs(b: BookingRow, cat: Catalog, title?: string): string {
  const loc = cat.locations.find((l) => l.id === b.location_id);
  return ics([{ uid: `${b.id}@tsp`, start: Date.parse(b.start_at), end: Date.parse(b.end_at), title: title ?? `Performance testing — ${b.athlete_name}`, location: [loc?.venue_name, loc?.address, loc?.town].filter(Boolean).join(", "), description: `Booking ${b.ref}. Manage: ${siteUrl()}/book/manage/${b.manage_token}`, cancelled: b.status === "cancelled" }]);
}

const WHAT_TO_BRING = [
  "What to bring: running shoes, comfortable training gear, a water bottle, and arrive 10 minutes early to warm up.",
  "Need to change anything? Use the button above — you can reschedule once for free, or cancel for a full refund, up to 48 hours before.",
];

async function emailConfirmed(b: BookingRow, cat: Catalog, session?: ClubSessionRow | null) {
  await sendMail({ kind: "confirmed", bookingId: b.id, to: b.contact_email, ics: bookingIcs(b, cat), ...layout({
    heading: "You're booked in",
    intro: `Thanks ${b.contact_name.split(" ")[0]} — ${b.athlete_name}'s testing is confirmed. A calendar invite is attached.`,
    rows: details(b, cat, session),
    button: { label: "View or change booking", href: `${siteUrl()}/book/manage/${b.manage_token}` },
    outro: WHAT_TO_BRING,
  }) });
}

async function emailTransfer(b: BookingRow, cat: Catalog, session?: ClubSessionRow | null) {
  const until = b.hold_expires_at ? new Date(b.hold_expires_at).toLocaleString("en-AU", { timeZone: cat.policy.timezone, weekday: "short", hour: "numeric", minute: "2-digit", day: "numeric", month: "short" }) : "";
  await sendMail({ kind: "transfer_instructions", bookingId: b.id, to: b.contact_email, ...layout({
    heading: "Your time is held — pay by bank transfer",
    intro: `We're holding ${b.athlete_name}'s session${until ? ` until ${until}` : ""}. Transfer ${money(b.amount_due_cents)} using the details below and we'll confirm as soon as it lands.`,
    rows: [
      ["Account name", cat.bank.account_name],
      ["BSB", cat.bank.bsb],
      ["Account number", cat.bank.account_number],
      ["Amount", money(b.amount_due_cents)],
      ["Payment reference", b.ref],
      ...details(b, cat, session).slice(1, 5),
    ],
    button: { label: "View booking", href: `${siteUrl()}/book/manage/${b.manage_token}` },
    outro: ["Please use the payment reference exactly so we can match it. If the transfer hasn't arrived by then, the time is released."],
  }) });
}

export async function emailReminder(b: BookingRow, cat: Catalog) {
  const session = b.club_session_id ? await one<ClubSessionRow>("club_sessions", `id=eq.${b.club_session_id}`) : null;
  return sendMail({ kind: "reminder", bookingId: b.id, to: b.contact_email, ...layout({
    heading: "See you tomorrow",
    intro: `A reminder that ${b.athlete_name}'s testing is on ${when(b, cat)}.`,
    rows: details(b, cat, session),
    button: { label: "View booking", href: `${siteUrl()}/book/manage/${b.manage_token}` },
    outro: [WHAT_TO_BRING[0]],
  }) });
}

async function notifyStaff(b: BookingRow, cat: Catalog, heading: string) {
  if (!STAFF_EMAIL) return;
  await sendMail({ kind: "staff_notice", bookingId: b.id, to: STAFF_EMAIL, ...layout({
    heading, intro: `${b.athlete_name}${b.sport ? ` (${b.sport})` : ""} — ${when(b, cat)}.`,
    rows: [...details(b, cat), ["Contact", `${b.contact_name} · ${b.contact_email} · ${b.contact_phone ?? ""}`]],
    button: { label: "Open bookings", href: `${staffUrl()}/schedule` },
  }) });
}
