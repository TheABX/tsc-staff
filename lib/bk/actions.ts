"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import seed from "@/data/crm-clubs-seed.json";
import { addDays, fromZoned, TZ } from "./engine";
import { cancel, markTransferPaid, reschedule, siteUrl, type BookingRow } from "./booking";
import { ATHLETE_STAGES, ORG_KINDS, ORG_STAGES, fullName, today, type AthleteRow, type OrgRow } from "./crm";
import { DbError, bookingErrorText, insert, one, remove, select, update, upsert } from "./db";
import { sendMail } from "./email";

/**
 * Staff actions for bookings, schedule, club sessions and the CRM.
 * The whole staff site sits behind the login in middleware.ts, so these need no extra check.
 */



const s = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

export type StaffState = { ok?: boolean; error?: string; message?: string } | undefined;

function done(path: string, message: string): StaffState {
  revalidatePath(path);
  return { ok: true, message };
}

// ---------------------------------------------------------------------------
// Availability
// ---------------------------------------------------------------------------

/** Adds availability for a date, or a range of dates on chosen weekdays. */
export async function addAvailability(_p: StaffState, fd: FormData): Promise<StaffState> {
  const from = s(fd, "from", 10);
  const to = s(fd, "to", 10) || from;
  const start = s(fd, "start_time", 5);
  const end = s(fd, "end_time", 5);
  const region = s(fd, "region_id", 40) || null;
  const days = fd.getAll("weekday").map(Number);
  if (!DATE.test(from) || !DATE.test(to) || to < from) return { error: "Choose a valid date or date range." };
  if (!TIME.test(start) || !TIME.test(end) || end <= start) return { error: "Finish time must be after start time." };
  if (addDays(from, 180) < to) return { error: "Add at most six months at a time." };
  const rows: object[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const wd = new Date(`${d}T00:00:00Z`).getUTCDay();
    if (from !== to && days.length && !days.includes(wd)) continue;
    rows.push({ date: d, region_id: region, start_time: start, end_time: end, note: s(fd, "note") || null });
  }
  if (!rows.length) return { error: "No dates matched the weekdays you picked." };
  try {
    await insert("availability", rows);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't save." };
  }
  return done("/schedule", `Added ${rows.length} day${rows.length === 1 ? "" : "s"}.`);
}

export async function removeAvailability(id: string): Promise<void> {
  await remove("availability", `id=eq.${id}`);
  revalidatePath("/schedule");
}

export async function setAvailabilityRegion(id: string, fd: FormData): Promise<void> {
  await update("availability", `id=eq.${id}`, { region_id: s(fd, "region_id", 40) || null });
  revalidatePath("/schedule");
}

// ---------------------------------------------------------------------------
// Club sessions
// ---------------------------------------------------------------------------

function slugify(v: string): string {
  return v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
}

export async function createClubSession(_p: StaffState, fd: FormData): Promise<StaffState> {
  const club = s(fd, "club_name", 120);
  const date = s(fd, "date", 10);
  const start = s(fd, "start_time", 5);
  const end = s(fd, "end_time", 5);
  const location = s(fd, "location_id", 40);
  const payer = s(fd, "payer_mode", 10) as "club" | "athletes" | "split";
  const price = Math.round(Number(s(fd, "price", 10)) * 100);
  const share = Math.round(Number(s(fd, "club_share", 10) || 0) * 100);
  const capacity = Number(s(fd, "capacity", 5) || 30);
  if (!club || !location) return { error: "Club and location are required." };
  if (!DATE.test(date) || !TIME.test(start) || !TIME.test(end) || end <= start) return { error: "Check the date and times." };
  if (!["club", "athletes", "split"].includes(payer)) return { error: "Choose who pays." };
  if (!(price >= 0) || !(share >= 0) || share > price) return { error: "Club share can't be more than the price." };
  if (!(capacity > 0)) return { error: "Capacity must be at least 1." };
  const startAt = fromZoned(date, start, TZ);
  const closeHours = Number(s(fd, "close_hours", 4) || 24);
  const orgId = /^[0-9a-f-]{36}$/.test(s(fd, "org_id", 40)) ? s(fd, "org_id", 40) : null;
  const slug = `${slugify(club)}-${date.slice(5).replace("-", "")}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    await insert("club_sessions", {
      slug, club_name: club, sport: s(fd, "sport", 80) || null, location_id: location, venue_detail: s(fd, "venue_detail", 200) || null,
      start_at: new Date(startAt).toISOString(), end_at: new Date(fromZoned(date, end, TZ)).toISOString(),
      payer_mode: payer, price_cents: price, club_share_cents: payer === "split" ? share : payer === "club" ? price : 0,
      capacity, registration_closes_at: new Date(startAt - closeHours * 3_600_000).toISOString(),
      contact_name: s(fd, "contact_name", 120) || null, contact_email: s(fd, "contact_email", 200) || null, notes: s(fd, "notes", 1000) || null,
      org_id: orgId,
    });
    if (orgId) {
      await update("crm_orgs", `id=eq.${orgId}`, { stage: "booked", updated_at: new Date().toISOString() });
      await insert("crm_activities", { org_id: orgId, kind: "stage", subject: `Squad session booked for ${date}` });
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't save." };
  }
  return done("/club-sessions", "Club session created. Copy the sign-up link and send it to the club.");
}

export async function setClubSessionStatus(id: string, status: "open" | "closed" | "cancelled" | "completed"): Promise<void> {
  const [c] = await update<{ org_id: string | null }>("club_sessions", `id=eq.${id}`, { status });
  if (c?.org_id && status === "completed") {
    await update("crm_orgs", `id=eq.${c.org_id}&stage=in.(not_contacted,contacted,replied,booked)`, { stage: "tested", updated_at: new Date().toISOString() });
    // Everyone tested at the session moves from booked to tested.
    const regs = await select<{ athlete_id: string | null }>("bookings", `club_session_id=eq.${id}&status=eq.confirmed`, "athlete_id");
    await update("bookings", `club_session_id=eq.${id}&status=eq.confirmed`, { status: "completed" });
    const ids = regs.map((r) => r.athlete_id).filter(Boolean);
    if (ids.length) await update("athletes", `id=in.(${ids.join(",")})&stage=in.(lead,booked)`, { stage: "tested" });
  }
  revalidatePath("/club-sessions");
}

export async function setInvoiceStatus(id: string, status: "none" | "sent" | "paid"): Promise<void> {
  const c = await one<{ invoice_number: string | null; start_at: string }>("club_sessions", `id=eq.${id}`, "invoice_number,start_at");
  const patch: Record<string, unknown> = { invoice_status: status };
  if (status !== "none" && !c?.invoice_number) {
    const year = new Date().getFullYear();
    const existing = await select<{ invoice_number: string }>("club_sessions", `invoice_number=like.INV-${year}-*`, "invoice_number");
    const n = existing.reduce((m, r) => Math.max(m, Number(r.invoice_number.split("-")[2]) || 0), 0) + 1;
    patch.invoice_number = `INV-${year}-${String(n).padStart(4, "0")}`;
  }
  await update("club_sessions", `id=eq.${id}`, patch);
  revalidatePath("/club-sessions");
}

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------

async function bookingById(id: string): Promise<BookingRow | null> {
  return one<BookingRow>("bookings", `id=eq.${id}`);
}

export async function markPaid(id: string): Promise<void> {
  const b = await bookingById(id);
  if (b) await markTransferPaid(b.id, b.amount_due_cents, `Marked paid by staff · ${b.ref}`);
  revalidatePath("/schedule");
  revalidatePath("/bookings");
}

export async function setOutcome(id: string, status: "completed" | "no_show"): Promise<void> {
  const [b] = await update<{ athlete_id: string | null }>("bookings", `id=eq.${id}&status=eq.confirmed`, { status, updated_at: new Date().toISOString() });
  if (b?.athlete_id && status === "completed") await update("athletes", `id=eq.${b.athlete_id}&stage=in.(lead,booked)`, { stage: "tested" });
  revalidatePath("/bookings");
}

export async function staffCancel(id: string, _p: StaffState, fd: FormData): Promise<StaffState> {
  const b = await bookingById(id);
  if (!b) return { error: "Booking not found." };
  try {
    const r = await cancel(b, true, s(fd, "reason") || "Cancelled by TSP");
    return done("/bookings", r.refunded ? `Cancelled and refunded $${(r.refunded / 100).toFixed(2)}.` : "Cancelled.");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't cancel." };
  }
}

export async function staffReschedule(id: string, _p: StaffState, fd: FormData): Promise<StaffState> {
  const b = await bookingById(id);
  const date = s(fd, "date", 10);
  const time = s(fd, "time", 5);
  if (!b || !DATE.test(date) || !TIME.test(time)) return { error: "Choose a date and time." };
  try {
    await reschedule(b, date, time, true);
  } catch (e) {
    return { error: e instanceof DbError ? bookingErrorText(e) : "Couldn't move it." };
  }
  return done("/bookings", "Moved, and the athlete has been emailed.");
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function saveBusiness(_p: StaffState, fd: FormData): Promise<StaffState> {
  const bsb = s(fd, "bsb", 10).replace(/\D/g, "");
  const acct = s(fd, "account_number", 12).replace(/\D/g, "");
  if (bsb && bsb.length !== 6) return { error: "BSB is 6 digits." };
  if (acct && (acct.length < 5 || acct.length > 10)) return { error: "Check the account number." };
  try {
    await upsert("settings", [
      { key: "bank", value: { account_name: s(fd, "account_name", 120), bsb: bsb ? `${bsb.slice(0, 3)}-${bsb.slice(3)}` : "", account_number: acct, note: "Use your booking reference as the payment reference." } },
      { key: "business", value: { name: s(fd, "business_name", 120), abn: s(fd, "abn", 20), email: s(fd, "email", 200), phone: s(fd, "phone", 40), gst: fd.get("gst") === "on" ? "yes" : "no" } },
    ], "key");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't save." };
  }
  return done("/schedule", "Saved.");
}

/** Looks a booking up by its reference and jumps to the athlete's manage page (handy on the phone). */
export async function findBooking(fd: FormData): Promise<void> {
  const ref = s(fd, "ref", 20).toUpperCase();
  const b = await one<BookingRow>("bookings", `ref=eq.${encodeURIComponent(ref)}`, "manage_token");
  if (b) redirect(`${siteUrl()}/book/manage/${b.manage_token}`);
  redirect(`/bookings?missing=${encodeURIComponent(ref)}`);
}




const orNull = (v: string) => v || null;
const UUID = /^[0-9a-f-]{36}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const orgStages = ORG_STAGES.map(([v]) => v as string);
const athleteStages = ATHLETE_STAGES.map(([v]) => v as string);

function refresh(...paths: string[]) {
  for (const p of ["/crm", ...paths]) revalidatePath(p);
}

async function log(target: { org_id?: string | null; athlete_id?: string | null }, kind: string, subject: string, body: string | null = null, extra: Record<string, unknown> = {}) {
  await insert("crm_activities", { org_id: target.org_id ?? null, athlete_id: target.athlete_id ?? null, kind, subject, body, ...extra });
}

// ---------------------------------------------------------------------------
// Organisations
// ---------------------------------------------------------------------------

/** One-off import of the outreach list (clubs, contacts and the three email drafts each). */
export async function importClubs(): Promise<void> {
  const existing = await select<{ name: string }>("crm_orgs", "kind=eq.club", "name");
  const have = new Set(existing.map((o) => o.name.toLowerCase()));
  const rows = (seed as Record<string, unknown>[]).filter((o) => !have.has(String(o.name).toLowerCase()));
  for (let i = 0; i < rows.length; i += 40) await insert("crm_orgs", rows.slice(i, i + 40));
  refresh("/crm/clubs");
}

export async function createOrg(_p: StaffState, fd: FormData): Promise<StaffState> {
  const name = s(fd, "name", 120);
  const kind = s(fd, "kind", 20);
  if (!name) return { error: "Name is required." };
  if (!ORG_KINDS.some(([k]) => k === kind)) return { error: "Choose a type." };
  let id: string;
  try {
    const [o] = await insert<{ id: string }>("crm_orgs", {
      name, kind, sport: orNull(s(fd, "sport", 60)), town: orNull(s(fd, "town", 60)), region_id: orNull(s(fd, "region_id", 40)),
      emails: orNull(s(fd, "emails", 300)), contact_person: orNull(s(fd, "contact_person", 300)), phone: orNull(s(fd, "phone", 60)), notes: orNull(s(fd, "notes", 2000)),
    });
    id = o.id;
  } catch (e) {
    return { error: e instanceof Error && /duplicate/.test(e.message) ? "That organisation is already in the CRM." : "Couldn't save." };
  }
  redirect(`/crm/clubs/${id}`);
}

export async function updateOrg(id: string, _p: StaffState, fd: FormData): Promise<StaffState> {
  if (!UUID.test(id)) return { error: "Not found." };
  const before = await one<OrgRow>("crm_orgs", `id=eq.${id}`, "stage");
  const stage = s(fd, "stage", 20);
  const follow = s(fd, "next_follow_up", 10);
  if (!orgStages.includes(stage)) return { error: "Choose a stage." };
  if (follow && !DATE.test(follow)) return { error: "Check the follow-up date." };
  await update("crm_orgs", `id=eq.${id}`, {
    name: s(fd, "name", 120) || undefined, sport: orNull(s(fd, "sport", 60)), town: orNull(s(fd, "town", 60)), region_id: orNull(s(fd, "region_id", 40)),
    league: orNull(s(fd, "league", 120)), emails: orNull(s(fd, "emails", 300)), contact_person: orNull(s(fd, "contact_person", 300)),
    phone: orNull(s(fd, "phone", 60)), website: orNull(s(fd, "website", 200)), notes: orNull(s(fd, "notes", 4000)),
    stage, next_follow_up: orNull(follow), do_not_contact: fd.get("do_not_contact") === "on", updated_at: new Date().toISOString(),
  });
  if (before && before.stage !== stage) await log({ org_id: id }, "stage", `Stage: ${label(ORG_STAGES, before.stage)} → ${label(ORG_STAGES, stage)}`);
  refresh(`/crm/clubs/${id}`, "/crm/clubs");
  return { ok: true, message: "Saved." };
}

/** Quick stage change from the pipeline board. */
export async function moveOrg(id: string, stage: string): Promise<void> {
  if (!UUID.test(id) || !orgStages.includes(stage)) return;
  const before = await one<OrgRow>("crm_orgs", `id=eq.${id}`, "stage");
  await update("crm_orgs", `id=eq.${id}`, { stage, updated_at: new Date().toISOString() });
  if (before && before.stage !== stage) await log({ org_id: id }, "stage", `Stage: ${label(ORG_STAGES, before.stage)} → ${label(ORG_STAGES, stage)}`);
  refresh("/crm/clubs", `/crm/clubs/${id}`);
}

function label(list: readonly (readonly [string, string])[], v: string) {
  return list.find(([k]) => k === v)?.[1] ?? v;
}

// ---------------------------------------------------------------------------
// Individuals
// ---------------------------------------------------------------------------

export async function createAthlete(_p: StaffState, fd: FormData): Promise<StaffState> {
  const first = s(fd, "first_name", 60);
  const last = s(fd, "last_name", 60);
  const email = s(fd, "email", 200).toLowerCase();
  if (!first || !last) return { error: "First and last name are required." };
  if (email && !EMAIL.test(email)) return { error: "Check the email." };
  const consent = fd.get("marketing_opt_in") === "on";
  const [a] = await insert<{ id: string }>("athletes", {
    first_name: first, last_name: last, dob: orNull(s(fd, "dob", 10)), sport: orNull(s(fd, "sport", 60)), email: orNull(email), phone: orNull(s(fd, "phone", 40)),
    guardian_name: orNull(s(fd, "guardian_name", 120)), org_id: UUID.test(s(fd, "org_id", 40)) ? s(fd, "org_id", 40) : null,
    notes: orNull(s(fd, "notes", 2000)), marketing_opt_in: consent, opt_in_at: consent ? new Date().toISOString() : null, stage: "lead",
  });
  if (consent) await log({ athlete_id: a.id }, "note", "Consent to marketing emails recorded by staff", s(fd, "consent_note", 300) || null);
  redirect(`/crm/athletes/${a.id}`);
}

export async function updateAthlete(id: string, _p: StaffState, fd: FormData): Promise<StaffState> {
  if (!UUID.test(id)) return { error: "Not found." };
  const before = await one<AthleteRow>("athletes", `id=eq.${id}`);
  if (!before) return { error: "Not found." };
  const stage = s(fd, "stage", 20);
  const follow = s(fd, "next_follow_up", 10);
  if (!athleteStages.includes(stage)) return { error: "Choose a stage." };
  if (follow && !DATE.test(follow)) return { error: "Check the follow-up date." };
  const optIn = fd.get("marketing_opt_in") === "on";
  const email = s(fd, "email", 200).toLowerCase();
  if (email && !EMAIL.test(email)) return { error: "Check the email." };
  const dob = s(fd, "dob", 10);
  if (dob && (!DATE.test(dob) || dob > today())) return { error: "Check the date of birth." };
  const sex = s(fd, "sex", 10);
  const side = (k: string) => { const v = s(fd, k, 10); return v === "left" || v === "right" || v === "both" ? v : null; };
  await update("athletes", `id=eq.${id}`, {
    dob: dob || before.dob, sex: sex === "female" || sex === "male" ? sex : null,
    dominant_arm: side("dominant_arm"), kicking_leg: side("kicking_leg"),
    email: orNull(email), phone: orNull(s(fd, "phone", 40)), sport: orNull(s(fd, "sport", 60)), guardian_name: orNull(s(fd, "guardian_name", 120)),
    org_id: UUID.test(s(fd, "org_id", 40)) ? s(fd, "org_id", 40) : null, stage, next_follow_up: orNull(follow), notes: orNull(s(fd, "notes", 4000)),
    marketing_opt_in: optIn, opt_in_at: optIn ? before.opt_in_at ?? new Date().toISOString() : null,
    do_not_contact: fd.get("do_not_contact") === "on", updated_at: new Date().toISOString(),
  });
  if (before.stage !== stage) await log({ athlete_id: id }, "stage", `Stage: ${label(ATHLETE_STAGES, before.stage)} → ${label(ATHLETE_STAGES, stage)}`);
  if (before.marketing_opt_in !== optIn) await log({ athlete_id: id }, "note", optIn ? "Marked as opted in to marketing emails" : "Opted out of marketing emails");
  refresh(`/crm/athletes/${id}`, "/crm/athletes");
  return { ok: true, message: "Saved." };
}

// ---------------------------------------------------------------------------
// Growth checks (junior athletes): height, sitting height, mass every 3 months
// ---------------------------------------------------------------------------

export async function addGrowth(athleteId: string, _p: StaffState, fd: FormData): Promise<StaffState> {
  if (!UUID.test(athleteId)) return { error: "Not found." };
  const on = s(fd, "measured_on", 10);
  const num = (k: string) => { const v = parseFloat(s(fd, k, 10)); return Number.isFinite(v) ? Math.round(v * 10) / 10 : null; };
  const height = num("height_cm"), sitting = num("sitting_height_cm"), mass = num("mass_kg");
  if (!DATE.test(on) || on > today()) return { error: "Choose the date measured." };
  if (!height || height < 80 || height > 230) return { error: "Height should be in cm (80–230)." };
  if (sitting !== null && (sitting < 40 || sitting > 130 || sitting >= height)) return { error: "Sitting height should be in cm and less than standing height." };
  if (mass !== null && (mass < 15 || mass > 200)) return { error: "Body mass should be in kg (15–200)." };
  try {
    await insert("athlete_growth", { athlete_id: athleteId, measured_on: on, height_cm: height, sitting_height_cm: sitting, mass_kg: mass, note: orNull(s(fd, "note", 300)) });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't save." };
  }
  refresh(`/crm/athletes/${athleteId}`);
  return { ok: true, message: "Growth check saved." };
}

export async function deleteGrowth(id: string, athleteId: string): Promise<void> {
  if (!UUID.test(id) || !UUID.test(athleteId)) return;
  await remove("athlete_growth", `id=eq.${id}&athlete_id=eq.${athleteId}`);
  refresh(`/crm/athletes/${athleteId}`);
}

// ---------------------------------------------------------------------------
// Activity: notes, calls, meetings, tasks
// ---------------------------------------------------------------------------

export async function addActivity(_p: StaffState, fd: FormData): Promise<StaffState> {
  const org_id = UUID.test(s(fd, "org_id", 40)) ? s(fd, "org_id", 40) : null;
  const athlete_id = UUID.test(s(fd, "athlete_id", 40)) ? s(fd, "athlete_id", 40) : null;
  const kind = s(fd, "kind", 10);
  const subject = s(fd, "subject", 200);
  const due = s(fd, "due_on", 10);
  if (!org_id && !athlete_id) return { error: "Missing record." };
  if (!["note", "call", "meeting", "task"].includes(kind)) return { error: "Choose a type." };
  if (!subject) return { error: kind === "task" ? "What needs doing?" : "Add a short summary." };
  if (kind === "task" && !DATE.test(due)) return { error: "Tasks need a due date." };
  await log({ org_id, athlete_id }, kind, subject, orNull(s(fd, "body", 4000)), { due_on: kind === "task" ? due : null });
  // A logged call or meeting with a club that hasn't been contacted moves it along.
  if (org_id && (kind === "call" || kind === "meeting")) await update("crm_orgs", `id=eq.${org_id}&stage=eq.not_contacted`, { stage: "contacted" });
  refresh(org_id ? `/crm/clubs/${org_id}` : `/crm/athletes/${athlete_id}`);
  return { ok: true, message: "Logged." };
}

export async function completeTask(id: string): Promise<void> {
  const t = await one<{ org_id: string | null; athlete_id: string | null }>("crm_activities", `id=eq.${id}`, "org_id,athlete_id");
  await update("crm_activities", `id=eq.${id}`, { done: true });
  refresh(t?.org_id ? `/crm/clubs/${t.org_id}` : `/crm/athletes/${t?.athlete_id}`);
}

export async function clearFollowUp(table: "crm_orgs" | "athletes", id: string): Promise<void> {
  if (!UUID.test(id)) return;
  await update(table, `id=eq.${id}`, { next_follow_up: null });
  refresh();
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function toHtml(text: string): string {
  const linked = esc(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
  return `<!doctype html><html><body style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#18181b;max-width:600px">${linked.split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("")}</body></html>`;
}

/**
 * Sends a one-to-one email from the CRM and logs it on the record.
 * Clubs: blocked if marked do-not-contact. Individuals: needs an opt-in or an existing booking
 * (an existing customer), never if they've opted out, and always carries an unsubscribe link.
 */
export async function sendCrmEmail(_p: StaffState, fd: FormData): Promise<StaffState> {
  const org_id = UUID.test(s(fd, "org_id", 40)) ? s(fd, "org_id", 40) : null;
  const athlete_id = UUID.test(s(fd, "athlete_id", 40)) ? s(fd, "athlete_id", 40) : null;
  const to = s(fd, "to", 200).toLowerCase();
  const subject = s(fd, "subject", 200);
  let body = s(fd, "body", 20000);
  const follow = Number(s(fd, "follow_days", 3) || 0);
  if (!EMAIL.test(to)) return { error: "Check the To address." };
  if (!subject || !body) return { error: "Add a subject and message." };
  if (/\[[^\]]*(phone|website link|name)\]/i.test(body)) return { error: "The message still has a [placeholder] in it. Fill it in first." };

  let headers: Record<string, string> | undefined;
  if (org_id) {
    const o = await one<OrgRow>("crm_orgs", `id=eq.${org_id}`, "id,do_not_contact,stage");
    if (!o) return { error: "Not found." };
    if (o.do_not_contact) return { error: "This organisation is marked do-not-contact." };
  } else if (athlete_id) {
    const a = await one<AthleteRow>("athletes", `id=eq.${athlete_id}`);
    if (!a) return { error: "Not found." };
    if (a.do_not_contact) return { error: `${fullName(a)} is marked do-not-contact.` };
    const booked = (await select("bookings", `athlete_id=eq.${athlete_id}&status=in.(confirmed,completed,no_show,awaiting_transfer)&limit=1`, "id")).length > 0;
    if (!a.marketing_opt_in && !booked) return { error: "They haven't opted in and haven't booked before, so you can't email them marketing yet." };
    const unsub = `${siteUrl()}/api/unsubscribe/${a.unsub_token}`;
    body = `${body}\n\n—\nDon't want these emails? Unsubscribe: ${unsub}`;
    headers = { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
  } else return { error: "Missing record." };

  const sent = await sendMail({ to, subject, text: body, html: toHtml(body), kind: "crm", headers });
  await log({ org_id, athlete_id }, "email", subject, body, { to_email: to, status: sent ? "sent" : "not sent" });
  if (org_id) {
    await update("crm_orgs", `id=eq.${org_id}&stage=eq.not_contacted`, { stage: "contacted" });
    if (follow > 0) await update("crm_orgs", `id=eq.${org_id}`, { next_follow_up: addDays(today(), follow), updated_at: new Date().toISOString() });
  }
  if (athlete_id && follow > 0) await update("athletes", `id=eq.${athlete_id}`, { next_follow_up: addDays(today(), follow) });
  refresh(org_id ? `/crm/clubs/${org_id}` : `/crm/athletes/${athlete_id}`);
  return sent
    ? { ok: true, message: `Sent to ${to}${follow ? `. Follow-up set for ${follow} days.` : "."}` }
    : { ok: false, error: "Logged but NOT sent: email isn't connected yet (RESEND_API_KEY). Copy the text and send it from your inbox for now." };
}
