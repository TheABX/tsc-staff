import Link from "next/link";
import { ActionForm, CopyButton } from "@/components/forms";
import { Badge, Empty, NotConnected, PageHeader, Panel } from "@/components/ui";
import { createClubSession, setClubSessionStatus, setInvoiceStatus } from "@/lib/bk/actions";
import { ACTIVE, catalog, nowMs, siteUrl, when, type BookingRow, type ClubSessionRow } from "@/lib/bk/booking";
import { dbConfigured, select } from "@/lib/bk/db";
import { clubSplit, money, zoned } from "@/lib/bk/engine";
import { SPORTS } from "@/lib/sports";

export const dynamic = "force-dynamic";
export const metadata = { title: "Club sessions" };

export default async function ClubSessionsPage() {
  if (!dbConfigured) return <NotConnected title="Club sessions" />;
  const cat = await catalog();
  const [orgs, sessions, regs] = await Promise.all([
    select<{ id: string; name: string }>("crm_orgs", "kind=eq.club&stage=neq.not_interested&order=name", "id,name"),
    select<ClubSessionRow>("club_sessions", "order=start_at.desc&limit=100"),
    select<Pick<BookingRow, "id" | "club_session_id" | "status" | "athlete_name" | "athlete_id">>("bookings", `club_session_id=not.is.null&status=in.(${ACTIVE.join(",")},completed,no_show)`, "id,club_session_id,status,athlete_name,athlete_id"),
  ]);
  const today = zoned(nowMs()).date;
  const town = (id: string) => cat.locations.find((l) => l.id === id)?.town ?? id;
  const squad = cat.services.find((s) => s.id === "squad");

  return (
    <>
      <PageHeader title="Club sessions" sub="Squad testing days. Each one gets a sign-up link for the club to share." back={{ href: "/schedule", label: "Schedule" }} />
      <div className="cols">
        <Panel title="Sessions">
          {sessions.length === 0 ? <Empty>No club sessions yet. Create one once a club says yes.</Empty> : (
            <ul className="list">
              {sessions.map((c) => {
                const mine = regs.filter((r) => r.club_session_id === c.id);
                const confirmed = mine.filter((r) => r.status !== "held" && r.status !== "awaiting_transfer");
                const split = clubSplit(c.payer_mode, c.price_cents, c.club_share_cents);
                const link = `${siteUrl()}/book/club/${c.slug}`;
                return (
                  <li key={c.id}>
                    <div className="between">
                      <div>
                        <strong>{c.org_id ? <Link href={`/crm/clubs/${c.org_id}`}>{c.club_name}</Link> : c.club_name}</strong> <Badge tone={c.status === "open" ? "good" : c.status === "cancelled" ? "bad" : "neutral"}>{c.status}</Badge>
                        <div className="muted">{when(c, cat)} · {[c.venue_detail, town(c.location_id)].filter(Boolean).join(", ")}{c.contact_name ? ` · ${c.contact_name}` : ""}</div>
                      </div>
                      <div className="row"><CopyButton text={link} label="Copy sign-up link" /><a href={link} target="_blank" className="muted">Open</a></div>
                    </div>
                    <div className="row" style={{ marginTop: 6 }}>
                      <span><strong>{confirmed.length}</strong> / {c.capacity} signed up{mine.length > confirmed.length && <span className="muted"> (+{mine.length - confirmed.length} paying)</span>}</span>
                      <span className="muted">· {c.payer_mode === "club" ? "Club pays all" : c.payer_mode === "athletes" ? "Athletes pay" : "Split"} · {money(c.price_cents)} each{split.club ? ` (club ${money(split.club)})` : ""}</span>
                    </div>
                    <details className="muted"><summary style={{ cursor: "pointer" }}>Names</summary>{mine.map((r) => <div key={r.id}>{r.athlete_id ? <Link href={`/crm/athletes/${r.athlete_id}`}>{r.athlete_name}</Link> : r.athlete_name}{r.status !== "confirmed" ? ` (${r.status.replace("_", " ")})` : ""}</div>)}</details>
                    <div className="row" style={{ marginTop: 6 }}>
                      {split.club > 0 && <>
                        <span>Club invoice <strong>{money(split.club * confirmed.length)}</strong> <Badge tone={c.invoice_status === "paid" ? "good" : c.invoice_status === "sent" ? "warn" : "neutral"}>{c.invoice_status === "none" ? "not sent" : c.invoice_status}</Badge></span>
                        <Link href={`/club-sessions/${c.id}/invoice`}>Invoice</Link>
                        {c.invoice_status === "none" && <form action={setInvoiceStatus.bind(null, c.id, "sent")}><button className="btn plain">Mark sent</button></form>}
                        {c.invoice_status !== "paid" && <form action={setInvoiceStatus.bind(null, c.id, "paid")}><button className="btn plain">Mark paid</button></form>}
                      </>}
                      {c.status === "open" && <form action={setClubSessionStatus.bind(null, c.id, "closed")}><button className="btn plain">Close sign-ups</button></form>}
                      {c.status === "closed" && <form action={setClubSessionStatus.bind(null, c.id, "open")}><button className="btn plain">Reopen</button></form>}
                      {c.status !== "completed" && c.status !== "cancelled" && zoned(Date.parse(c.start_at)).date <= today && <form action={setClubSessionStatus.bind(null, c.id, "completed")}><button className="btn plain">Mark done (moves athletes to Tested)</button></form>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title="New club session">
          <ActionForm action={createClubSession} className="form two">
            <label className="full"><span>Club</span><input name="club_name" required placeholder="e.g. Ulverstone Robins" list="crm-clubs" /></label>
            <datalist id="crm-clubs">{orgs.map((o) => <option key={o.id} value={o.name} />)}</datalist>
            <label className="full"><span>Link to CRM club</span><select name="org_id"><option value="">— not linked —</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
            <label className="full"><span>Sport</span><select name="sport"><option value="">—</option>{SPORTS.map((s) => <option key={s.slug} value={s.name}>{s.name}</option>)}</select></label>
            <label className="full"><span>Date</span><input type="date" name="date" min={today} required /></label>
            <label><span>Start</span><input type="time" name="start_time" step={900} defaultValue="17:00" required /></label>
            <label><span>Finish</span><input type="time" name="end_time" step={900} defaultValue="19:00" required /></label>
            <label><span>Town</span><select name="location_id" required>{cat.locations.map((l) => <option key={l.id} value={l.id}>{l.town}</option>)}</select></label>
            <label><span>Capacity</span><input type="number" name="capacity" min={1} max={200} defaultValue={30} /></label>
            <label className="full"><span>Venue</span><input name="venue_detail" placeholder="e.g. Ulverstone Football Ground clubrooms" /></label>
            <fieldset className="full" style={{ border: 0, padding: 0, margin: 0 }}>
              <span className="muted">Who pays?</span>
              {[["athletes", "Athletes pay"], ["club", "Club pays for everyone (invoice the club)"], ["split", "Split: club covers part, athletes pay the rest"]].map(([v, l]) => <label key={v} className="check"><input type="radio" name="payer_mode" value={v} defaultChecked={v === "athletes"} /> {l}</label>)}
            </fieldset>
            <label><span>Price per athlete ($)</span><input type="number" name="price" min={0} step="0.01" defaultValue={squad ? squad.price_cents / 100 : 50} /></label>
            <label><span>Club covers ($, if split)</span><input type="number" name="club_share" min={0} step="0.01" defaultValue={0} /></label>
            <label className="full"><span>Registrations close (hours before)</span><input type="number" name="close_hours" min={0} max={336} defaultValue={24} /></label>
            <label><span>Club contact</span><input name="contact_name" /></label>
            <label><span>Contact email</span><input type="email" name="contact_email" /></label>
            <label className="full"><span>Notes</span><textarea name="notes" rows={2} /></label>
            <div><button className="btn">Create session</button></div>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
