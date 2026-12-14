import Link from "next/link";
import { Badge, Empty, NotConnected, PageHeader, Panel, Stat } from "@/components/ui";
import { clearFollowUp, completeTask, importClubs } from "@/lib/bk/actions";
import { catalog, when } from "@/lib/bk/booking";
import { ATHLETE_STAGES, ORG_STAGES, agenda, crmBookings, followUpLabel, fullName, retestDue, summarise, today, type ActivityRow, type AthleteRow, type OrgRow } from "@/lib/bk/crm";
import { dbConfigured, select } from "@/lib/bk/db";
import { addDays, money } from "@/lib/bk/engine";

export const dynamic = "force-dynamic";
export const metadata = { title: "CRM" };
const dayLabel = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-AU", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });

export default async function CrmHome() {
  if (!dbConfigured) return <NotConnected title="CRM" />;
  const t = today();
  const [cat, orgs, athletes, tasks, bookings, cal, avail] = await Promise.all([
    catalog(),
    select<OrgRow>("crm_orgs", "order=name", "id,name,kind,sport,town,stage,next_follow_up,do_not_contact,emails,contact_person"),
    select<AthleteRow>("athletes", "order=last_name", "id,first_name,last_name,stage,marketing_opt_in,do_not_contact,next_follow_up,org_id,guardian_name,email"),
    select<ActivityRow>("crm_activities", `kind=eq.task&done=is.false&due_on=lte.${addDays(t, 7)}&order=due_on`),
    crmBookings(), agenda(14),
    select<{ date: string; region_id: string | null }>("availability", `date=gte.${t}&date=lte.${addDays(t, 42)}&order=date`, "date,region_id"),
  ]);
  const sums = summarise(bookings);
  const orgDue = orgs.filter((o) => o.next_follow_up && o.next_follow_up <= t && !o.do_not_contact);
  const athDue = athletes.filter((a) => a.next_follow_up && a.next_follow_up <= t && !a.do_not_contact);
  const retests = athletes.filter((a) => a.marketing_opt_in && !a.do_not_contact && retestDue(sums.get(a.id)));
  const afterSquad = athletes.filter((a) => a.marketing_opt_in && !a.do_not_contact && a.stage === "tested" && !a.next_follow_up && !retestDue(sums.get(a.id)) && !sums.get(a.id)?.next);
  const orgName = new Map(orgs.map((o) => [o.id, o.name]));
  const athName = new Map(athletes.map((a) => [a.id, fullName(a)]));
  const town = (id: string) => cat.locations.find((l) => l.id === id)?.town ?? id;
  const region = (id: string | null) => (id ? cat.regions.find((r) => r.id === id)?.name.replace(/ \(.*\)$/, "") : "Open");
  const openDays = Array.from(new Map(avail.map((a) => [a.date, a.region_id])).entries()).slice(0, 12);
  const revenue = Array.from(sums.values()).reduce((n, s) => n + s.spend, 0);
  const agendaItems = [
    ...cal.bookings.map((b) => ({ at: b.start_at, key: b.id, el: <>{b.athlete_id ? <Link href={`/crm/athletes/${b.athlete_id}`}>{b.athlete_name}</Link> : b.athlete_name} <span className="muted">· {town(b.location_id)}</span> {b.status !== "confirmed" && <Badge tone="warn">{b.status.replace("_", " ")}</Badge>}</> })),
    ...cal.clubs.map((c) => ({ at: c.start_at, key: c.id, el: <>{c.org_id ? <Link href={`/crm/clubs/${c.org_id}`}>{c.club_name}</Link> : c.club_name} <span className="muted">squad · {town(c.location_id)}</span></> })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  return (
    <>
      <PageHeader title="CRM" sub="Clubs, athletes and who to follow up today. Bookings and test history are pulled in live." acts={<><Link href="/crm/clubs">Clubs & organisations →</Link><Link href="/crm/athletes">Athletes →</Link></>} />
      {orgs.length === 0 && (
        <div className="card" style={{ marginBottom: 16, background: "var(--brand-2)" }}>
          <strong>Your 79 clubs from the outreach sheet aren&apos;t in the CRM yet.</strong>
          <p className="muted">This brings in each club with its contacts and the three email drafts, ready to send from here.</p>
          <form action={importClubs}><button className="btn">Import clubs</button></form>
        </div>
      )}
      <div className="stats">
        <Stat label="To do today" value={tasks.filter((x) => x.due_on! <= t).length + orgDue.length + athDue.length} hint="Tasks and follow-ups" />
        <Stat label="Retests due" value={retests.length} hint="Opted in, last test 10+ weeks ago" href="/crm/athletes?filter=retest" />
        <Stat label="Clubs in play" value={orgs.filter((o) => ["contacted", "replied", "booked"].includes(o.stage)).length} hint={`${orgs.filter((o) => o.stage === "not_contacted").length} not contacted yet`} href="/crm/clubs" />
        <Stat label="Athlete revenue" value={money(revenue)} hint={`${athletes.length} athletes on file`} />
      </div>
      <div className="cols">
        <div className="stack">
          <Panel title="Today">
            {tasks.length + orgDue.length + athDue.length === 0 ? <Empty>Nothing due. Nice.</Empty> : (
              <ul className="list">
                {tasks.map((x) => (
                  <li key={x.id} className="between">
                    <span><Badge tone={x.due_on! < t ? "bad" : x.due_on === t ? "warn" : "neutral"}>{x.due_on === t ? "today" : x.due_on! < t ? "overdue" : dayLabel(x.due_on!)}</Badge> {x.subject} · <Link href={x.org_id ? `/crm/clubs/${x.org_id}` : `/crm/athletes/${x.athlete_id}`}>{x.org_id ? orgName.get(x.org_id) : athName.get(x.athlete_id!)}</Link></span>
                    <form action={completeTask.bind(null, x.id)}><button className="btn plain">Done</button></form>
                  </li>
                ))}
                {orgDue.map((o) => <li key={o.id} className="between"><span><Badge tone={followUpLabel(o.next_follow_up)!.tone}>follow up {followUpLabel(o.next_follow_up)!.text}</Badge> <Link href={`/crm/clubs/${o.id}`}>{o.name}</Link> <span className="muted">· {ORG_STAGES.find(([k]) => k === o.stage)?.[1]}</span></span><form action={clearFollowUp.bind(null, "crm_orgs", o.id)}><button className="btn plain">Clear</button></form></li>)}
                {athDue.map((a) => <li key={a.id} className="between"><span><Badge tone={followUpLabel(a.next_follow_up)!.tone}>follow up {followUpLabel(a.next_follow_up)!.text}</Badge> <Link href={`/crm/athletes/${a.id}`}>{fullName(a)}</Link></span><form action={clearFollowUp.bind(null, "athletes", a.id)}><button className="btn plain">Clear</button></form></li>)}
              </ul>
            )}
          </Panel>
          <Panel title="Athletes to reach out to">
            {retests.length + afterSquad.length === 0 ? <Empty>No one waiting. Athletes appear here once they&apos;ve tested and ticked the box to hear from you.</Empty> : (
              <ul className="list">
                {retests.map((a) => <li key={a.id}><Badge tone="brand">retest due</Badge> <Link href={`/crm/athletes/${a.id}`}>{fullName(a)}</Link> <span className="muted">· last test {new Date(sums.get(a.id)!.last!).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart" })}</span></li>)}
                {afterSquad.map((a) => <li key={a.id}><Badge tone="info">tested, opted in</Badge> <Link href={`/crm/athletes/${a.id}`}>{fullName(a)}</Link>{a.org_id && <span className="muted"> · {orgName.get(a.org_id)}</span>}</li>)}
              </ul>
            )}
          </Panel>
          <Panel title="Pipelines">
            <div className="grid3" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div><div className="muted">Clubs & organisations</div><ul className="list">{ORG_STAGES.map(([k, l]) => <li key={k} className="between"><Link href={`/crm/clubs?stage=${k}`}>{l}</Link><strong>{orgs.filter((o) => o.stage === k).length}</strong></li>)}</ul></div>
              <div><div className="muted">Athletes</div><ul className="list">{ATHLETE_STAGES.map(([k, l]) => <li key={k} className="between"><Link href={`/crm/athletes?stage=${k}`}>{l}</Link><strong>{athletes.filter((a) => a.stage === k).length}</strong></li>)}<li className="between"><span className="muted">Opted in to emails</span><strong>{athletes.filter((a) => a.marketing_opt_in).length}</strong></li></ul></div>
            </div>
          </Panel>
        </div>
        <div className="stack">
          <Panel title="Next 14 days (booking calendar)" acts={<Link href="/schedule" className="muted">Schedule →</Link>}>
            {agendaItems.length === 0 ? <Empty>Nothing booked in the next fortnight.</Empty> : <ul className="list">{agendaItems.map((i) => <li key={i.key}><div className="muted">{when({ start_at: i.at }, cat)}</div>{i.el}</li>)}</ul>}
          </Panel>
          <Panel title="Open days to offer (next 6 weeks)">
            {openDays.length === 0 ? <Empty>No open days set. Add some on the Schedule page so you can offer clubs dates.</Empty> : <div className="grid3" style={{ gridTemplateColumns: "1fr 1fr", gap: 4, fontSize: 13 }}>{openDays.map(([d, r]) => <span key={d}>{dayLabel(d)} <span className="muted">· {region(r)}</span></span>)}</div>}
          </Panel>
        </div>
      </div>
    </>
  );
}
