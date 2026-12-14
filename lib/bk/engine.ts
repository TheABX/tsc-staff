/**
 * Booking engine: pure functions shared by the public booking flow and the staff views.
 * The database (tsp_check_slot) is the final authority; this mirrors its rules so the
 * calendar only offers times that will go through.
 *
 * Rules
 * - Deon works in one region per day (North-West, North, Far North-West).
 * - Availability days can be fixed to a region, or open (the first booking decides).
 * - Same town: bookings are separated by the service buffer. Another town in the
 *   same region: by the travel gap.
 * - Club sessions block their own time (plus travel when in another town).
 * - Minimum notice and maximum advance window.
 */

export const TZ = "Australia/Hobart";

export interface Policy {
  timezone: string;
  min_notice_hours: number;
  max_advance_days: number;
  hold_minutes: number;
  transfer_hold_hours: number;
  cancel_refund_hours: number;
  free_reschedules: number;
  travel_min_same_region: number;
  slot_step_min: number;
}

export const DEFAULT_POLICY: Policy = {
  timezone: TZ,
  min_notice_hours: 24,
  max_advance_days: 120,
  hold_minutes: 20,
  transfer_hold_hours: 24,
  cancel_refund_hours: 48,
  free_reschedules: 1,
  travel_min_same_region: 45,
  slot_step_min: 15,
};

export interface Region { id: string; name: string }
export interface Location { id: string; region_id: string; town: string; venue_name?: string | null; address?: string | null }
export interface Service { id: string; name: string; kind: "individual" | "club"; summary?: string | null; duration_min: number; buffer_min: number; price_cents: number }
export interface AvailabilityWindow { date: string; region_id: string | null; start_time: string; end_time: string }

/** Something already in the diary. Times are epoch ms. */
export interface Busy {
  start: number;
  end: number;
  location_id: string;
  region_id: string;
  buffer_min: number;
  club: boolean;
}

// ---------------------------------------------------------------------------
// Time zone helpers (no dependencies; Intl handles daylight saving)
// ---------------------------------------------------------------------------

const partsCache = new Map<string, Intl.DateTimeFormat>();
function fmt(tz: string) {
  let f = partsCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-AU", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    partsCache.set(tz, f);
  }
  return f;
}

/** Wall-clock parts of an instant in a time zone. */
export function zoned(ms: number, tz = TZ): { date: string; time: string; minutes: number } {
  const p: Record<string, string> = {};
  for (const x of fmt(tz).formatToParts(new Date(ms))) p[x.type] = x.value;
  const hh = p.hour === "24" ? "00" : p.hour;
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${hh}:${p.minute}`, minutes: Number(hh) * 60 + Number(p.minute) };
}

function offsetMs(ms: number, tz: string): number {
  const z = zoned(ms, tz);
  const [y, m, d] = z.date.split("-").map(Number);
  const asUtc = Date.UTC(y, m - 1, d, Math.floor(z.minutes / 60), z.minutes % 60);
  return asUtc - (ms - (ms % 60_000));
}

/** Instant for a wall-clock date and time in a time zone. */
export function fromZoned(date: string, time: string, tz = TZ): number {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let t = guess - offsetMs(guess, tz);
  const again = guess - offsetMs(t, tz);
  if (again !== t) t = again;
  return t;
}

export function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Slot engine
// ---------------------------------------------------------------------------

export interface DayContext {
  policy: Policy;
  now: number;
  service: Service;
  location: Location;
  windows: AvailabilityWindow[]; // for this date
  busy: Busy[]; // anything on this date (and the day either side is harmless)
}

export type DayState =
  | { state: "closed" }
  | { state: "other_region"; region_id: string }
  | { state: "full" }
  | { state: "open"; slots: string[]; clustered: boolean };

/** The region a day is already committed to, if any. */
export function dayRegion(windows: AvailabilityWindow[], busy: Busy[]): string | null {
  if (busy.length) return busy[0].region_id;
  const fixed = windows.find((w) => w.region_id);
  return fixed?.region_id ?? null;
}

export function overlaps(a1: number, a2: number, b1: number, b2: number): boolean {
  return a1 < b2 && b1 < a2;
}

/** Can [start, end) be booked at this location, given what's already in the diary? */
export function conflicts(start: number, end: number, location: Location, busy: Busy[], policy: Policy): boolean {
  const travel = policy.travel_min_same_region * 60_000;
  for (const b of busy) {
    const same = b.location_id === location.id;
    const pad = b.club ? (same ? 0 : travel) : same ? b.buffer_min * 60_000 : travel;
    if (overlaps(start, end, b.start - pad, b.end + pad)) return true;
  }
  return false;
}

export function dayState(date: string, ctx: DayContext): DayState {
  const { policy, service, location } = ctx;
  const windows = ctx.windows.filter((w) => w.date === date && (!w.region_id || w.region_id === location.region_id));
  if (!ctx.windows.some((w) => w.date === date)) return { state: "closed" };
  const committed = dayRegion(ctx.windows.filter((w) => w.date === date), ctx.busy);
  if (committed && committed !== location.region_id) return { state: "other_region", region_id: committed };
  if (!windows.length) return { state: "closed" };

  const earliest = ctx.now + policy.min_notice_hours * 3_600_000;
  const latest = ctx.now + policy.max_advance_days * 86_400_000;
  const step = Math.max(5, policy.slot_step_min);
  const slots = new Set<string>();
  for (const w of windows) {
    const open = toMinutes(w.start_time);
    const close = toMinutes(w.end_time);
    for (let m = open; m + service.duration_min <= close; m += step) {
      const hhmm = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      const start = fromZoned(date, hhmm, policy.timezone);
      const end = start + service.duration_min * 60_000;
      if (start < earliest || start > latest) continue;
      if (conflicts(start, end, location, ctx.busy, policy)) continue;
      slots.add(hhmm);
    }
  }
  if (!slots.size) return { state: "full" };
  return { state: "open", slots: [...slots].sort(), clustered: ctx.busy.length > 0 };
}

/**
 * Trims a slot list so it reads cleanly: on a day that already has bookings, prefer the
 * times that sit right next to them (keeps Deon's day tight); otherwise offer every step.
 */
export function tidySlots(slots: string[], max = 24): string[] {
  if (slots.length <= max) return slots;
  const keep = slots.filter((s) => s.endsWith(":00") || s.endsWith(":30"));
  return keep.slice(0, max);
}

// ---------------------------------------------------------------------------
// Trips: consecutive days in the same region, so travel can be planned around them
// ---------------------------------------------------------------------------

export interface DaySummary { date: string; region_id: string | null; bookings: number; club_sessions: number }
export interface Trip { region_id: string; start: string; end: string; days: DaySummary[]; bookings: number }

export function groupTrips(days: DaySummary[]): Trip[] {
  const sorted = days.filter((d) => d.region_id && d.bookings + d.club_sessions > 0).sort((a, b) => a.date.localeCompare(b.date));
  const trips: Trip[] = [];
  for (const d of sorted) {
    const last = trips[trips.length - 1];
    if (last && last.region_id === d.region_id && addDays(last.end, 1) >= d.date) {
      last.end = d.date;
      last.days.push(d);
      last.bookings += d.bookings + d.club_sessions;
    } else {
      trips.push({ region_id: d.region_id!, start: d.date, end: d.date, days: [d], bookings: d.bookings + d.club_sessions });
    }
  }
  return trips;
}

/**
 * Suggests which open availability days to fix to a region, so bookings cluster:
 * an open day next to a day already committed to a region is offered to that region first.
 */
export function suggestRegionDays(days: DaySummary[], openDates: string[]): { date: string; region_id: string; reason: string }[] {
  const committed = new Map(days.filter((d) => d.region_id && d.bookings + d.club_sessions > 0).map((d) => [d.date, d.region_id!]));
  const out: { date: string; region_id: string; reason: string }[] = [];
  for (const date of openDates) {
    if (committed.has(date)) continue;
    const prev = committed.get(addDays(date, -1));
    const next = committed.get(addDays(date, 1));
    const region = prev ?? next;
    if (region) out.push({ date, region_id: region, reason: prev ? "day after a booked day there" : "day before a booked day there" });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Money and policies
// ---------------------------------------------------------------------------

export function money(cents: number): string {
  return `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
}

/** Refund for a cancellation by the athlete: full more than the refund window out, none after. */
export function refundFor(paidCents: number, startMs: number, now: number, policy: Policy): number {
  return startMs - now >= policy.cancel_refund_hours * 3_600_000 ? paidCents : 0;
}

export function canReschedule(b: { reschedules: number; start_ms: number; status: string; club: boolean }, now: number, policy: Policy): { ok: boolean; reason?: string } {
  if (b.club) return { ok: false, reason: "Club session bookings move with the club session." };
  if (!["confirmed", "awaiting_transfer"].includes(b.status)) return { ok: false, reason: "This booking can't be changed." };
  if (b.reschedules >= policy.free_reschedules) return { ok: false, reason: "You've used your free reschedule. Reply to your confirmation email and we'll sort it out." };
  if (b.start_ms - now < policy.cancel_refund_hours * 3_600_000) return { ok: false, reason: `Changes close ${policy.cancel_refund_hours} hours before the session.` };
  return { ok: true };
}

/** What each party pays for a club session. */
export function clubSplit(payerMode: "club" | "athletes" | "split", priceCents: number, clubShareCents: number) {
  const club = payerMode === "club" ? priceCents : payerMode === "split" ? Math.min(clubShareCents, priceCents) : 0;
  return { club, athlete: priceCents - club };
}

/** Booking reference: short, unambiguous, easy to read over the phone. */
export function makeRef(rand: () => number = Math.random): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "TSP-";
  for (let i = 0; i < 6; i++) s += alphabet[Math.floor(rand() * alphabet.length)];
  return s;
}

export function ageOn(dob: string, onDate: string): number {
  const [y, m, d] = dob.split("-").map(Number);
  const [y2, m2, d2] = onDate.split("-").map(Number);
  let age = y2 - y;
  if (m2 < m || (m2 === m && d2 < d)) age--;
  return age;
}

// ---------------------------------------------------------------------------
// Calendar file (.ics)
// ---------------------------------------------------------------------------

function icsDate(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function icsText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

export interface IcsEvent { uid: string; start: number; end: number; title: string; location?: string; description?: string; cancelled?: boolean }

export function ics(events: IcsEvent[], name = "Tasmanian Sports Performance"): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TSP//Bookings//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${icsText(name)}`];
  const stamp = icsDate(Date.now());
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(e.start)}`,
      `DTEND:${icsDate(e.end)}`,
      `SUMMARY:${icsText(e.title)}`,
    );
    if (e.location) lines.push(`LOCATION:${icsText(e.location)}`);
    if (e.description) lines.push(`DESCRIPTION:${icsText(e.description)}`);
    if (e.cancelled) lines.push("STATUS:CANCELLED");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map((l) => (l.length > 74 ? l.match(/.{1,74}/g)!.join("\r\n ") : l)).join("\r\n") + "\r\n";
}
