import Link from "next/link";
import { ActionForm } from "@/components/forms";
import { Badge, NotConnected, PageHeader, Panel } from "@/components/ui";
import { createAthlete } from "@/lib/bk/actions";
import { ATHLETE_STAGES, crmBookings, followUpLabel, fullName, retestDue, summarise, today, type AthleteRow } from "@/lib/bk/crm";
import { dbConfigured, select } from "@/lib/bk/db";
import { ageOn, money } from "@/lib/bk/engine";

export const dynamic = "force-dynamic";
export const metadata = { title: "CRM · Athletes" };
const d = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart", day: "numeric", month: "short", year: "2-digit" }) : "—");

export default async function AthletesList({ searchParams: sp }: { searchParams: Record<string, string | undefined> }) {
  if (!dbConfigured) return <NotConnected title="Athletes" />;
  const [all, orgs, bookings] = await Promise.all([select<AthleteRow>("athletes", "order=last_name,first_name"), select<{ id: string; name: string }>("crm_orgs", "order=name", "id,name"), crmBookings()]);
  const sums = summarise(bookings);
  const orgName = new Map(orgs.map((o) => [o.id, o.name]));
  const q = (sp.q ?? "").toLowerCase();
  const t = today();
  const list = all.filter((a) =>
    (!q || [fullName(a), a.email, a.phone, a.guardian_name, a.sport].some((v) => v?.toLowerCase().includes(q))) &&
    (!sp.stage || a.stage === sp.stage) && (!sp.org || a.org_id === sp.org) &&
    (sp.filter !== "optin" || a.marketing_opt_in) && (sp.filter !== "retest" || (a.marketing_opt_in && retestDue(sums.get(a.id)))) && (sp.filter !== "upcoming" || !!sums.get(a.id)?.next));

  return (
    <>
      <PageHeader title="Athletes" sub={`${list.length} of ${all.length}. Everyone who has booked, registered through a club, been tested, or been added by you.`} back={{ href: "/crm", label: "CRM" }} />
      <form className="row" style={{ marginBottom: 14 }}>
        <input name="q" defaultValue={sp.q} placeholder="Search name, email, parent…" className="in" style={{ width: 220 }} />
        <select name="stage" defaultValue={sp.stage ?? ""}><option value="">All stages</option>{ATHLETE_STAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select name="org" defaultValue={sp.org ?? ""}><option value="">All clubs</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
        <select name="filter" defaultValue={sp.filter ?? ""}><option value="">Everyone</option><option value="optin">Opted in to emails</option><option value="retest">Retest due</option><option value="upcoming">Has a booking coming up</option></select>
        <button className="btn sm ghost">Filter</button>
        {Object.values(sp).some(Boolean) && <Link href="/crm/athletes" className="muted">Clear</Link>}
      </form>
      {list.length === 0 ? <p className="empty">No athletes match.</p> : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead><tr><th>Athlete</th><th>Club</th><th>Stage</th><th>Tests</th><th>Last test</th><th>Next booking</th><th>Spend</th><th>Emails</th><th>Follow up</th></tr></thead>
            <tbody>
              {list.map((a) => {
                const s = sums.get(a.id);
                const f = followUpLabel(a.next_follow_up);
                return (
                  <tr key={a.id}>
                    <td><Link href={`/crm/athletes/${a.id}`}><strong>{fullName(a)}</strong></Link><div className="muted">{[a.sport, a.dob ? `age ${ageOn(a.dob, t)}` : null, a.guardian_name ? `parent ${a.guardian_name}` : null].filter(Boolean).join(" · ")}</div></td>
                    <td>{a.org_id ? <Link href={`/crm/clubs/${a.org_id}`}>{orgName.get(a.org_id)}</Link> : "—"}</td>
                    <td><Badge>{ATHLETE_STAGES.find(([k]) => k === a.stage)?.[1]}</Badge>{retestDue(s) && <> <Badge tone="brand">retest due</Badge></>}</td>
                    <td>{s?.tests ?? 0}</td><td>{d(s?.last)}</td><td>{d(s?.next)}</td><td>{s?.spend ? money(s.spend) : "—"}</td>
                    <td>{a.do_not_contact ? <Badge tone="bad">no contact</Badge> : a.marketing_opt_in ? <Badge tone="good">opted in</Badge> : "—"}</td>
                    <td>{f ? <Badge tone={f.tone}>{f.text}</Badge> : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Panel title="Add an athlete or lead" style={{ marginTop: 16, maxWidth: 680 }}>
        <ActionForm action={createAthlete} className="form two">
          <label><span>First name</span><input name="first_name" required /></label>
          <label><span>Last name</span><input name="last_name" required /></label>
          <label><span>Email</span><input type="email" name="email" /></label>
          <label><span>Phone</span><input name="phone" /></label>
          <label><span>Date of birth</span><input type="date" name="dob" /></label>
          <label><span>Sport</span><input name="sport" /></label>
          <label><span>Parent / guardian (if under 18)</span><input name="guardian_name" /></label>
          <label><span>Club</span><select name="org_id"><option value="">—</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
          <label className="full"><span>Notes</span><textarea name="notes" rows={2} /></label>
          <label className="check full"><input type="checkbox" name="marketing_opt_in" /> They (or their parent) asked to hear about testing and programs</label>
          <label className="full"><span>How they asked (kept as a record)</span><input name="consent_note" placeholder="e.g. asked me at Ulverstone squad day, 3 Feb" /></label>
          <div><button className="btn">Add</button></div>
        </ActionForm>
      </Panel>
    </>
  );
}
