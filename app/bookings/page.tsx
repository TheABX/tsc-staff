import Link from "next/link";
import { BookingRowActions } from "@/components/booking-row-actions";
import { Badge, Empty, NotConnected, PageHeader, Panel, Warning, type Tone } from "@/components/ui";
import { findBooking, markPaid, setOutcome } from "@/lib/bk/actions";
import { catalog, nowMs, when, type BookingRow } from "@/lib/bk/booking";
import { dbConfigured, enc, select } from "@/lib/bk/db";
import { ageOn, money, zoned } from "@/lib/bk/engine";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bookings" };

const TONE: Record<string, Tone> = { confirmed: "good", awaiting_transfer: "warn", held: "neutral", cancelled: "neutral", expired: "neutral", completed: "good", no_show: "bad" };

export default async function BookingsPage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  if (!dbConfigured) return <NotConnected title="Bookings" />;
  const sp = searchParams;
  const view = sp.view === "past" ? "past" : sp.view === "cancelled" ? "cancelled" : "upcoming";
  const now = new Date(nowMs() - 3 * 3_600_000).toISOString();
  const q = view === "upcoming" ? `start_at=gte.${enc(now)}&status=in.(held,awaiting_transfer,confirmed)&order=start_at`
    : view === "past" ? `start_at=lt.${enc(now)}&status=in.(confirmed,completed,no_show)&order=start_at.desc&limit=200`
    : "status=in.(cancelled,expired)&order=updated_at.desc&limit=200";
  const [cat, rows] = await Promise.all([catalog(), select<BookingRow>("bookings", q)]);
  const today = zoned(nowMs()).date;
  const town = (id: string) => cat.locations.find((l) => l.id === id)?.town ?? id;
  const svc = (id: string) => cat.services.find((s) => s.id === id)?.name ?? id;
  const regionNames = Object.fromEntries(cat.regions.map((r) => [r.id, r.name.replace(/ \(.*\)$/, "")]));

  return (
    <>
      <PageHeader title="Bookings" sub="Everything booked through the website, including club sign-ups." back={{ href: "/schedule", label: "Schedule" }}
        acts={<form action={findBooking} className="row"><input name="ref" placeholder="TSP-XXXXXX" className="in" style={{ width: 140, textTransform: "uppercase" }} /><button className="btn sm ghost">Find</button></form>} />
      {sp.missing && <Warning>No booking with reference {sp.missing}.</Warning>}
      <div className="tabs">{([["upcoming", "Upcoming"], ["past", "Past"], ["cancelled", "Cancelled & expired"]] as const).map(([v, l]) => <Link key={v} href={`/bookings?view=${v}`} className={v === view ? "on" : ""}>{l}</Link>)}</div>
      <Panel>
        {rows.length === 0 ? <Empty>Nothing here.</Empty> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>When</th><th>Athlete</th><th>Session</th><th>Contact</th><th>Payment</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {rows.map((b) => {
                  const age = b.athlete_dob ? ageOn(b.athlete_dob, today) : null;
                  return (
                    <tr key={b.id}>
                      <td><div>{when(b, cat)}</div><code>{b.ref}</code></td>
                      <td>
                        {b.athlete_id ? <Link href={`/crm/athletes/${b.athlete_id}`}><strong>{b.athlete_name}</strong></Link> : <strong>{b.athlete_name}</strong>}
                        <div className="muted">{[b.sport, age !== null ? `age ${age}` : null].filter(Boolean).join(" · ")}</div>
                        {age !== null && age < 18 && <Badge tone={b.guardian_consent ? "neutral" : "warn"}>{b.guardian_consent ? `Guardian: ${b.guardian_name}` : "No consent"}</Badge>}
                        {b.notes && <div className="muted" style={{ whiteSpace: "pre-wrap", maxWidth: 260 }}>{b.notes}</div>}
                      </td>
                      <td>{b.club_session_id ? "Club squad" : svc(b.service_id)}<div className="muted">{town(b.location_id)}{b.reschedules ? ` · moved ${b.reschedules}×` : ""}</div></td>
                      <td>{b.contact_name}<div><a href={`mailto:${b.contact_email}`} className="muted">{b.contact_email}</a></div>{b.contact_phone && <div><a href={`tel:${b.contact_phone}`} className="muted">{b.contact_phone}</a></div>}</td>
                      <td>{b.amount_due_cents === 0 ? "Club pays" : b.paid_cents ? `${money(b.paid_cents)} ${b.payment_method === "card" ? "card" : "transfer"}` : `${money(b.amount_due_cents)} due`}{b.refund_cents > 0 && <div className="muted">{money(b.refund_cents)} refunded</div>}</td>
                      <td><Badge tone={TONE[b.status] ?? "neutral"}>{b.status.replace("_", " ")}</Badge></td>
                      <td>
                        {b.status === "awaiting_transfer" && <form action={markPaid.bind(null, b.id)}><button className="btn sm ghost">Mark paid</button></form>}
                        {view === "past" && b.status === "confirmed" && <div className="row"><form action={setOutcome.bind(null, b.id, "completed")}><button className="btn sm ghost">Done</button></form><form action={setOutcome.bind(null, b.id, "no_show")}><button className="btn plain">No-show</button></form></div>}
                        {view === "upcoming" && ["confirmed", "awaiting_transfer"].includes(b.status) && <BookingRowActions id={b.id} service={b.service_id} location={b.location_id} club={Boolean(b.club_session_id)} paid={b.paid_cents} regionNames={regionNames} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
