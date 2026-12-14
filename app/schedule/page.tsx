import Link from "next/link";
import { ActionForm } from "@/components/forms";
import { Badge, Empty, NotConnected, PageHeader, Panel, Stat, Warning } from "@/components/ui";
import { addAvailability, markPaid, removeAvailability, saveBusiness, setAvailabilityRegion } from "@/lib/bk/actions";
import { ACTIVE, bankReady, catalog, nowMs, siteUrl, type BookingRow, type ClubSessionRow } from "@/lib/bk/booking";
import { dbConfigured, enc, select } from "@/lib/bk/db";
import { addDays, groupTrips, money, suggestRegionDays, zoned, type DaySummary } from "@/lib/bk/engine";
import { stripeConfigured } from "@/lib/bk/stripe";

export const dynamic = "force-dynamic";
export const metadata = { title: "Schedule & trips" };

interface AvailRow { id: string; date: string; region_id: string | null; start_time: string; end_time: string; note: string | null }
const WEEKDAYS: [number, string][] = [[1, "Mon"], [2, "Tue"], [3, "Wed"], [4, "Thu"], [5, "Fri"], [6, "Sat"], [0, "Sun"]];
const dayLabel = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-AU", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString("en-AU", { timeZone: "Australia/Hobart", hour: "numeric", minute: "2-digit" });

export default async function SchedulePage() {
  if (!dbConfigured) return <NotConnected title="Schedule & trips" />;
  const cat = await catalog();
  const today = zoned(nowMs()).date;
  const from = new Date(nowMs() - 12 * 3_600_000).toISOString();
  const [avail, bookings, clubs, business] = await Promise.all([
    select<AvailRow>("availability", `date=gte.${today}&date=lte.${addDays(today, 70)}&order=date,start_time`),
    select<BookingRow>("bookings", `start_at=gte.${enc(from)}&status=in.(${ACTIVE.join(",")})&order=start_at`),
    select<ClubSessionRow>("club_sessions", `start_at=gte.${enc(from)}&status=neq.cancelled&order=start_at`),
    select<{ value: Record<string, string> }>("settings", "key=eq.business"),
  ]);
  const regionName = (id: string | null) => (id ? cat.regions.find((r) => r.id === id)?.name.replace(/ \(.*\)$/, "") ?? id : "Open");
  const town = (id: string) => cat.locations.find((l) => l.id === id)?.town ?? id;
  const region = (loc: string) => cat.locations.find((l) => l.id === loc)?.region_id ?? null;
  const svc = (id: string) => cat.services.find((s) => s.id === id)?.name ?? id;
  const individual = bookings.filter((b) => !b.club_session_id);
  const byDate = new Map<string, { b: BookingRow[]; c: ClubSessionRow[] }>();
  for (const b of individual) { const d = zoned(Date.parse(b.start_at)).date; byDate.set(d, { b: [...(byDate.get(d)?.b ?? []), b], c: byDate.get(d)?.c ?? [] }); }
  for (const c of clubs) { const d = zoned(Date.parse(c.start_at)).date; byDate.set(d, { b: byDate.get(d)?.b ?? [], c: [...(byDate.get(d)?.c ?? []), c] }); }
  const summaries: DaySummary[] = Array.from(byDate.entries()).map(([date, v]) => ({ date, region_id: region(v.b[0]?.location_id ?? v.c[0]?.location_id ?? ""), bookings: v.b.length, club_sessions: v.c.length }));
  const trips = groupTrips(summaries);
  const suggestions = suggestRegionDays(summaries, Array.from(new Set(avail.filter((a) => !a.region_id).map((a) => a.date))));
  const unpaid = individual.filter((b) => b.status === "awaiting_transfer");
  const feedKey = process.env.CALENDAR_FEED_KEY;
  const biz = business[0]?.value ?? {};

  return (
    <>
      <PageHeader title="Schedule & trips" sub="Where you are each day, who's booked, and the days you're open for bookings." acts={<><Link href="/bookings">All bookings →</Link><Link href="/club-sessions">Club sessions →</Link></>} />
      {(!stripeConfigured || !bankReady(cat.bank)) && (
        <Warning>
          {!stripeConfigured && <>Card refunds won&apos;t work from here until STRIPE_SECRET_KEY is added to this project in Vercel. </>}
          {!bankReady(cat.bank) && <>Bank transfer is off on the booking site until you add bank details below.</>}
        </Warning>
      )}
      <div className="stats">
        <Stat label="Upcoming sessions" value={individual.length} hint="Individual bookings" href="/bookings" />
        <Stat label="Club registrations" value={bookings.length - individual.length} hint={`${clubs.length} club session${clubs.length === 1 ? "" : "s"}`} href="/club-sessions" />
        <Stat label="Awaiting transfer" value={unpaid.length} hint={unpaid.length ? `${money(unpaid.reduce((n, b) => n + b.amount_due_cents, 0))} to come in` : "All paid"} />
        <Stat label="Open days" value={new Set(avail.map((a) => a.date)).size} hint="Next 10 weeks" />
      </div>

      <div className="cols">
        <div className="stack">
          <Panel title="Trips">
            {trips.length === 0 ? <Empty>No bookings yet. Consecutive days in the same region are grouped into trips here.</Empty> : trips.map((t) => (
              <div key={t.start} className="card" style={{ marginBottom: 12 }}>
                <div className="row"><Badge tone="brand">{regionName(t.region_id)}</Badge><strong>{dayLabel(t.start)}{t.end !== t.start && ` – ${dayLabel(t.end)}`}</strong><span className="muted">{t.bookings} session{t.bookings === 1 ? "" : "s"}</span></div>
                {t.days.map((d) => {
                  const v = byDate.get(d.date)!;
                  const items = [
                    ...v.b.map((b) => ({ at: b.start_at, key: b.id, b, line: <><strong>{b.athlete_name}</strong> · {svc(b.service_id)} · {town(b.location_id)} {b.status === "awaiting_transfer" && <Badge tone="warn">unpaid</Badge>} {b.status === "held" && <Badge>paying now</Badge>}</> })),
                    ...v.c.map((c) => ({ at: c.start_at, key: c.id, b: null as BookingRow | null, line: <><strong>{c.club_name}</strong> squad · {town(c.location_id)} · until {hhmm(c.end_at)}</> })),
                  ].sort((a, b) => a.at.localeCompare(b.at));
                  return (
                    <div key={d.date} style={{ marginTop: 10 }}>
                      <div className="muted" style={{ textTransform: "uppercase", fontSize: 11, letterSpacing: ".08em" }}>{dayLabel(d.date)}</div>
                      <ul className="list">
                        {items.map((i) => (
                          <li key={i.key} className="between">
                            <span><code>{hhmm(i.at)}</code> {i.line}</span>
                            {i.b?.status === "awaiting_transfer" && <form action={markPaid.bind(null, i.b.id)}><button className="btn sm ghost">Mark paid</button></form>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            ))}
            {suggestions.length > 0 && (
              <div className="card" style={{ background: "var(--brand-2)" }}>
                <strong>Keep trips tight</strong>
                <ul className="list">
                  {suggestions.map((s) => {
                    const a = avail.find((x) => x.date === s.date && !x.region_id)!;
                    return (
                      <li key={s.date} className="between">
                        <span>{dayLabel(s.date)} is open ({s.reason}). Lock it to {regionName(s.region_id)}?</span>
                        <form action={setAvailabilityRegion.bind(null, a.id)}><input type="hidden" name="region_id" value={s.region_id} /><button className="btn sm ghost">Lock to {regionName(s.region_id)}</button></form>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </Panel>

          <Panel title="Open days (next 10 weeks)">
            {avail.length === 0 ? <Empty>No availability yet. Nobody can book online until you add some days.</Empty> : (
              <ul className="list">
                {avail.map((a) => {
                  const booked = byDate.get(a.date);
                  return (
                    <li key={a.id} className="between">
                      <span><strong style={{ display: "inline-block", width: 110 }}>{dayLabel(a.date)}</strong><code>{a.start_time.slice(0, 5)}–{a.end_time.slice(0, 5)}</code>{booked && <span className="badge warn" style={{ marginLeft: 8 }}>{booked.b.length + booked.c.length} booked</span>}{a.note && <span className="muted"> {a.note}</span>}</span>
                      <span className="row">
                        <form action={setAvailabilityRegion.bind(null, a.id)} className="row">
                          <select name="region_id" defaultValue={a.region_id ?? ""}><option value="">Open (first booking decides)</option>{cat.regions.map((r) => <option key={r.id} value={r.id}>{regionName(r.id)} only</option>)}</select>
                          <button className="btn sm ghost">Save</button>
                        </form>
                        {!booked && <form action={removeAvailability.bind(null, a.id)}><button className="btn sm danger">Remove</button></form>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>

        <div className="stack">
          <Panel title="Add availability">
            <ActionForm action={addAvailability} className="form two">
              <label><span>From</span><input type="date" name="from" min={today} required /></label>
              <label><span>To (optional)</span><input type="date" name="to" min={today} /></label>
              <label><span>Start</span><input type="time" name="start_time" defaultValue="08:00" step={900} required /></label>
              <label><span>Finish</span><input type="time" name="end_time" defaultValue="17:00" step={900} required /></label>
              <div className="full"><span className="muted">On these days (for a range)</span><div className="row" style={{ marginTop: 4 }}>{WEEKDAYS.map(([n, l]) => <label key={n} className="chip"><input type="checkbox" name="weekday" value={n} defaultChecked={n >= 1 && n <= 5} /> {l}</label>)}</div></div>
              <label className="full"><span>Region</span><select name="region_id"><option value="">Open (the first booking decides)</option>{cat.regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
              <label className="full"><span>Note (only you see this)</span><input name="note" placeholder="e.g. staying at Mum's" /></label>
              <div><button className="btn">Add days</button></div>
            </ActionForm>
          </Panel>
          <Panel title="Your calendar">
            {feedKey ? <><p className="muted">Subscribe to this in Apple or Google Calendar to see every booking on your phone:</p><code style={{ display: "block", wordBreak: "break-all", padding: 8 }}>{siteUrl().replace(/^https?/, "webcal")}/api/calendar/{feedKey}</code></> : <p className="muted">Add CALENDAR_FEED_KEY to get a private calendar link for your phone.</p>}
          </Panel>
          <Panel title="Payment & invoice details">
            <ActionForm action={saveBusiness} reset={false} className="form two">
              <p className="muted full" style={{ margin: 0 }}>Shown to people who pay by bank transfer, and on club invoices.</p>
              <label className="full"><span>Business name</span><input name="business_name" defaultValue={biz.name ?? ""} /></label>
              <label><span>ABN</span><input name="abn" defaultValue={biz.abn ?? ""} /></label>
              <label><span>Phone</span><input name="phone" defaultValue={biz.phone ?? ""} /></label>
              <label className="full"><span>Email</span><input type="email" name="email" defaultValue={biz.email ?? ""} /></label>
              <label className="check full"><input type="checkbox" name="gst" defaultChecked={biz.gst === "yes"} /> Registered for GST (invoices show GST)</label>
              <label className="full"><span>Account name</span><input name="account_name" defaultValue={cat.bank.account_name} /></label>
              <label><span>BSB</span><input name="bsb" inputMode="numeric" defaultValue={cat.bank.bsb} /></label>
              <label><span>Account number</span><input name="account_number" inputMode="numeric" defaultValue={cat.bank.account_number} /></label>
              <div><button className="btn">Save</button></div>
            </ActionForm>
          </Panel>
        </div>
      </div>
    </>
  );
}
