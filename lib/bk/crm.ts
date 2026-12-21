import { addDays, zoned } from "./engine";
import { ACTIVE, nowMs, siteUrl, type BookingRow, type ClubSessionRow } from "./booking";
import { enc, one, select } from "./db";

/**
 * CRM over the shared database. Clubs and other organisations live in crm_orgs;
 * individuals are the shared athletes table (the same records the testing site uses).
 * Bookings, club sessions and reports are read live, so the CRM never copies them.
 */

export const ORG_STAGES = [
  ["not_contacted", "Not contacted"],
  ["contacted", "Contacted"],
  ["replied", "Replied"],
  ["booked", "Session booked"],
  ["tested", "Tested"],
  ["rebook", "Rebook"],
  ["not_interested", "Not interested"],
] as const;
export type OrgStage = (typeof ORG_STAGES)[number][0];

export const ATHLETE_STAGES = [
  ["lead", "Lead"],
  ["booked", "Booked"],
  ["tested", "Tested"],
  ["client", "Program client"],
  ["lapsed", "Lapsed"],
] as const;
export type AthleteStage = (typeof ATHLETE_STAGES)[number][0];

export const ORG_KINDS = [["club", "Club"], ["school", "School"], ["physio", "Physio / clinic"], ["gym", "Gym / PT"], ["other", "Other"]] as const;

/** Weeks after a test before a retest is due. */
export const RETEST_WEEKS = 10;

export interface OrgRow {
  id: string; name: string; kind: string; sport: string | null; town: string | null; region_id: string | null; league: string | null;
  emails: string | null; contact_person: string | null; phone: string | null; website: string | null; source_url: string | null;
  stage: OrgStage; next_follow_up: string | null; do_not_contact: boolean; notes: string | null;
  drafts: { subject: string; a: string; b: string; c: string } | null; created_at: string; updated_at: string;
}

export interface AthleteRow {
  id: string; first_name: string; last_name: string; dob: string | null; sport: string | null; email: string | null; phone: string | null;
  guardian_name: string | null; guardian_email: string | null; org_id: string | null; stage: AthleteStage; marketing_opt_in: boolean;
  opt_in_at: string | null; do_not_contact: boolean; next_follow_up: string | null; notes: string | null; unsub_token: string; created_at: string;
  sex?: "female" | "male" | null; // staff site only, for growth estimates
  dominant_arm?: Side | null; // staff site only: throwing / racket / bowling arm (asymmetry by sport)
  kicking_leg?: Side | null;  // staff site only: preferred kicking leg (asymmetry by sport)
}
export type Side = "left" | "right" | "both";

export interface ActivityRow {
  id: string; org_id: string | null; athlete_id: string | null; kind: "note" | "email" | "call" | "meeting" | "task" | "stage";
  subject: string | null; body: string | null; to_email: string | null; status: string | null; due_on: string | null; done: boolean; created_at: string;
}

export interface ReportRow { id: string; athlete_id: string | null; athlete_name: string; sport: string | null; test_date: string; pdf_path: string; created_at: string }

export const today = () => zoned(nowMs()).date;
export const firstEmail = (s: string | null) => (s ?? "").split(/[,;\s]+/).find((x) => x.includes("@")) ?? "";
export const fullName = (a: Pick<AthleteRow, "first_name" | "last_name">) => `${a.first_name} ${a.last_name === "-" ? "" : a.last_name}`.trim();

/** Per-athlete booking summary: last test, next booking, number of tests and spend. */
export interface AthleteSummary { last: string | null; next: string | null; tests: number; spend: number }

export function summarise(bookings: Pick<BookingRow, "athlete_id" | "start_at" | "status" | "paid_cents" | "refund_cents">[]): Map<string, AthleteSummary> {
  const now = new Date(nowMs()).toISOString();
  const out = new Map<string, AthleteSummary>();
  for (const b of bookings) {
    if (!b.athlete_id) continue;
    const s = out.get(b.athlete_id) ?? { last: null, next: null, tests: 0, spend: 0 };
    s.spend += (b.paid_cents ?? 0) - (b.refund_cents ?? 0);
    if (b.start_at < now && ["confirmed", "completed"].includes(b.status)) {
      s.tests++;
      if (!s.last || b.start_at > s.last) s.last = b.start_at;
    }
    if (b.start_at >= now && (ACTIVE as string[]).includes(b.status) && (!s.next || b.start_at < s.next)) s.next = b.start_at;
    out.set(b.athlete_id, s);
  }
  return out;
}

export function retestDue(s: AthleteSummary | undefined): boolean {
  if (!s?.last || s.next) return false;
  return Date.parse(s.last) < nowMs() - RETEST_WEEKS * 7 * 86_400_000;
}

export async function crmBookings() {
  return select<Pick<BookingRow, "athlete_id" | "start_at" | "status" | "paid_cents" | "refund_cents">>(
    "bookings", "athlete_id=not.is.null&status=in.(held,awaiting_transfer,confirmed,completed)", "athlete_id,start_at,status,paid_cents,refund_cents",
  );
}

/** The next fortnight from the booking calendar: individual sessions and club sessions. */
export async function agenda(days = 14) {
  const from = new Date(nowMs() - 2 * 3_600_000).toISOString();
  const to = new Date(nowMs() + days * 86_400_000).toISOString();
  const [bookings, clubs] = await Promise.all([
    select<BookingRow>("bookings", `start_at=gte.${enc(from)}&start_at=lt.${enc(to)}&club_session_id=is.null&status=in.(${ACTIVE.join(",")})&order=start_at`),
    select<ClubSessionRow>("club_sessions", `start_at=gte.${enc(from)}&start_at=lt.${enc(to)}&status=neq.cancelled&order=start_at`),
  ]);
  return { bookings, clubs };
}

export async function getOrg(id: string) {
  const org = await one<OrgRow>("crm_orgs", `id=eq.${id}`);
  if (!org) return null;
  const [activities, sessions, athletes] = await Promise.all([
    select<ActivityRow>("crm_activities", `org_id=eq.${id}&order=created_at.desc&limit=200`),
    select<ClubSessionRow>("club_sessions", `org_id=eq.${id}&order=start_at.desc`),
    select<AthleteRow>("athletes", `org_id=eq.${id}&order=last_name`),
  ]);
  const regs = sessions.length
    ? await select<Pick<BookingRow, "club_session_id" | "status">>("bookings", `club_session_id=in.(${sessions.map((s) => s.id).join(",")})&status=in.(confirmed,completed,no_show,awaiting_transfer)`, "club_session_id,status")
    : [];
  return { org, activities, sessions, athletes, regs };
}

export async function getAthlete(id: string) {
  const athlete = await one<AthleteRow>("athletes", `id=eq.${id}`);
  if (!athlete) return null;
  const [bookings, reports, activities, org] = await Promise.all([
    select<BookingRow>("bookings", `athlete_id=eq.${id}&order=start_at.desc`),
    select<ReportRow>("reports", `athlete_id=eq.${id}&order=test_date.desc`),
    select<ActivityRow>("crm_activities", `athlete_id=eq.${id}&order=created_at.desc&limit=200`),
    athlete.org_id ? one<OrgRow>("crm_orgs", `id=eq.${athlete.org_id}`, "id,name") : Promise.resolve(null),
  ]);
  return { athlete, bookings, reports, activities, org };
}

export function followUpLabel(d: string | null): { text: string; tone: "bad" | "warn" | "neutral" } | null {
  if (!d) return null;
  const t = today();
  if (d < t) return { text: `overdue (${d.slice(8)}/${d.slice(5, 7)})`, tone: "bad" };
  if (d === t) return { text: "today", tone: "warn" };
  if (d <= addDays(t, 7)) return { text: `${d.slice(8)}/${d.slice(5, 7)}`, tone: "warn" };
  return { text: `${d.slice(8)}/${d.slice(5, 7)}`, tone: "neutral" };
}

/** Ready-to-edit emails for individuals. Plain text; the unsubscribe line is added on send. */
export function athleteTemplates(a: AthleteRow, s: AthleteSummary | undefined): { key: string; label: string; subject: string; body: string }[] {
  const to = a.guardian_name ? a.guardian_name.split(" ")[0] : a.first_name;
  const who = a.guardian_name ? a.first_name : "you";
  const whose = a.guardian_name ? `${a.first_name}'s` : "your";
  const last = s?.last ? new Date(s.last).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart", day: "numeric", month: "long" }) : null;
  return [
    {
      key: "followup", label: "After a squad test",
      subject: `${whose === "your" ? "Your" : `${a.first_name}'s`} testing results: what's next`,
      body: `Hi ${to},\n\nThanks for being part of the squad testing${last ? ` on ${last}` : ""}. Hopefully the report gave a clear picture of where ${who === "you" ? "you're" : `${a.first_name} is`} at.\n\nIf ${who === "you" ? "you'd" : "you'd like " + a.first_name + " to"} like to go further, I also run individual sessions: more testing than we can fit into a squad day, a training program built around the results, and a retest after about ${RETEST_WEEKS} weeks to check it's working.\n\nNo pressure at all. Just reply if you'd like to know more, or book a time here: ${siteUrl()}/book\n\nDeon`,
    },
    {
      key: "retest", label: "Retest due",
      subject: `Time for a retest?`,
      body: `Hi ${to},\n\nIt's been about ${RETEST_WEEKS} weeks or more since ${who === "you" ? "your" : `${a.first_name}'s`} last test${last ? ` (${last})` : ""}, which is about when changes from training start to show up in the numbers.\n\nA retest shows what's improved and what to focus on next. You can book a time here: ${siteUrl()}/book\n\nDeon`,
    },
    { key: "blank", label: "Blank", subject: "", body: `Hi ${to},\n\n\n\nDeon` },
  ];
}
