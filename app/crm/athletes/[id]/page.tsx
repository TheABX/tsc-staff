import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityForm } from "@/components/activity-form";
import { EmailComposer } from "@/components/email-composer";
import { ProgramPanel } from "@/components/ProgramPanel";
import { GrowthPanel } from "@/components/GrowthPanel";
import { ScreeningPanel } from "@/components/ScreeningPanel";
import { headers } from "next/headers";
import { listScreenings, parentHeights } from "@/lib/onboarding";
import { makeOnboardToken } from "@/lib/onboardToken";
import { summariseGrowth } from "@/lib/growth";
import { listGrowth } from "@/lib/growthStore";
import { ActionForm } from "@/components/forms";
import { Timeline, type TimelineItem } from "@/components/timeline";
import { Badge, PageHeader, Panel, Stat } from "@/components/ui";
import { updateAthlete } from "@/lib/bk/actions";
import { catalog, when } from "@/lib/bk/booking";
import { ATHLETE_STAGES, RETEST_WEEKS, athleteTemplates, followUpLabel, fullName, getAthlete, retestDue, summarise, today } from "@/lib/bk/crm";
import { select } from "@/lib/bk/db";
import { ageOn, money } from "@/lib/bk/engine";
import { EQUIPMENT, PHASES } from "@/lib/program";
import { listPrograms } from "@/lib/programStore";

export const dynamic = "force-dynamic";
export const metadata = { title: "CRM · Athlete" };
const ICON: Record<string, string> = { email: "✉️", note: "📝", call: "📞", meeting: "🤝", task: "☑️", stage: "➜" };

export default async function AthletePage({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/.test(params.id)) notFound();
  const [data, cat, orgs] = await Promise.all([getAthlete(params.id), catalog(), select<{ id: string; name: string }>("crm_orgs", "order=name", "id,name")]);
  if (!data) notFound();
  const { athlete: a, bookings, reports, activities, org } = data;
  const [programs, growth, screenings] = await Promise.all([listPrograms(a.id).catch(() => []), listGrowth(a.id).catch(() => []), listScreenings(a.id).catch(() => [])]);
  const host = headers().get("x-forwarded-host") ?? headers().get("host");
  let onboardLink: string | null = null;
  try { onboardLink = `${host?.startsWith("localhost") ? "http" : "https"}://${host}/onboard/${makeOnboardToken(a.id)}`; } catch { onboardLink = null; }
  const s = summarise(bookings).get(a.id);
  const t = today();
  const svc = (sid: string) => cat.services.find((x) => x.id === sid)?.name ?? sid;
  const town = (lid: string) => cat.locations.find((l) => l.id === lid)?.town ?? lid;
  const hasBooked = bookings.some((b) => ["confirmed", "completed", "no_show", "awaiting_transfer"].includes(b.status)) || reports.length > 0;
  const to = a.email ?? bookings[0]?.contact_email ?? "";
  const blocked = a.do_not_contact ? "Marked do-not-contact." : !to ? "No email on file. Add one in Details." : !a.marketing_opt_in && !hasBooked ? "They haven't opted in or been tested yet, so marketing emails aren't allowed. Record their consent in Details if they've asked you." : undefined;
  const items: TimelineItem[] = [
    ...activities.map((x) => ({ at: x.created_at, key: x.id, icon: ICON[x.kind] ?? "•", body: x.body, taskId: x.kind === "task" ? x.id : undefined, done: x.done, due: x.due_on,
      title: x.kind === "email" ? <>Email: {x.subject}</> : x.subject,
      meta: x.kind === "email" ? <>to {x.to_email} · {x.status === "sent" ? "sent" : <span style={{ color: "var(--warn)" }}>not sent (logged only)</span>}</> : null })),
    ...bookings.map((b) => ({ at: b.start_at, key: b.id, icon: "📅", title: <>{b.club_session_id ? "Club squad testing" : svc(b.service_id)} · {town(b.location_id)}</>, body: b.notes,
      meta: <>{when(b, cat)} · {b.ref} · {b.status.replace("_", " ")}{b.paid_cents ? ` · ${money(b.paid_cents)} paid` : ""}{b.refund_cents ? ` · ${money(b.refund_cents)} refunded` : ""}</> })),
    ...reports.map((r) => ({ at: `${r.test_date}T12:00:00Z`, key: r.id, icon: "📊", title: <a href={`/api/file?p=${encodeURIComponent(r.pdf_path)}`} target="_blank">Test report · {r.sport ?? ""}</a>, meta: <>{r.test_date}</> })),
    ...programs.map((p) => ({ at: p.created, key: p.id, icon: "🏋️", title: <a href={`/api/file?p=${encodeURIComponent(p.pdf)}`} target="_blank">Training program · {p.title}</a>, meta: null })),
  ];
  const f = followUpLabel(a.next_follow_up);
  const g = summariseGrowth(a.dob, a.sex ?? null, growth, t, parentHeights(screenings[0] ?? null));
  const stopFlag = (screenings[0]?.flags ?? []).some((x) => x.level === "stop");
  const showGrowth = g.applies || growth.length > 0 || !a.dob;

  return (
    <>
      <PageHeader back={{ href: "/crm/athletes", label: "Athletes" }}
        title={<>{fullName(a)} <Badge tone="brand">{ATHLETE_STAGES.find(([k]) => k === a.stage)?.[1]}</Badge>{retestDue(s) && <> <Badge tone="warn">retest due</Badge></>}{g.fast && <> <Badge tone="bad">growth spurt</Badge></>}{stopFlag && <> <Badge tone="bad">screening: clearance needed</Badge></>}{!screenings.length && <> <Badge tone="warn">no onboarding</Badge></>}{g.applies && g.due && <> <Badge tone="warn">growth check due</Badge></>}{a.marketing_opt_in && <> <Badge tone="good">opted in</Badge></>}{a.do_not_contact && <> <Badge tone="bad">do not contact</Badge></>}{f && <> <Badge tone={f.tone}>follow up {f.text}</Badge></>}</>}
        sub={<>{[a.sport, a.dob ? `age ${ageOn(a.dob, t)}` : null, a.guardian_name ? `parent/guardian ${a.guardian_name}` : null].filter(Boolean).join(" · ")}{org && <> · <Link href={`/crm/clubs/${org.id}`}>{org.name}</Link></>}</>} />
      <div className="stats">
        <Stat label="Tests" value={Math.max(s?.tests ?? 0, reports.length)} />
        <Stat label="Last test" value={<span style={{ fontSize: 17 }}>{s?.last ? new Date(s.last).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart" }) : reports[0]?.test_date ?? "—"}</span>} />
        <Stat label="Next booking" value={<span style={{ fontSize: 17 }}>{s?.next ? when({ start_at: s.next }, cat) : "—"}</span>} />
        <Stat label="Total spend" value={s?.spend ? money(s.spend) : "—"} />
      </div>
      <div className="cols">
        <div className="stack">
          <Panel title="Reports & programs">
            <ProgramPanel athleteId={a.id} programs={programs} phases={PHASES} equipment={EQUIPMENT} hasDob={!!a.dob} hasSport={!!a.sport}
              reports={reports.map((r) => ({ path: r.pdf_path, label: `${r.test_date} · ${r.sport ?? "Test"}` }))} />
          </Panel>
          <Panel title="Onboarding & screening">
            <ScreeningPanel athleteId={a.id} link={onboardLink} rows={screenings} />
          </Panel>
          {showGrowth && (
            <Panel title="Growth & maturation">
              <GrowthPanel athleteId={a.id} rows={growth} g={g} hasDob={!!a.dob} hasSex={!!a.sex} today={t} />
            </Panel>
          )}
          <Panel title="Email">
            <EmailComposer athleteId={a.id} to={to} templates={athleteTemplates(a, s)} blocked={blocked} />
            {!blocked && !a.marketing_opt_in && <p className="muted">They haven&apos;t ticked the opt-in box, but they&apos;re an existing customer, so a relevant follow-up is fine. An unsubscribe link is added automatically.</p>}
          </Panel>
          <Panel title="Log a call, note or reminder"><ActivityForm athleteId={a.id} /></Panel>
          <Panel title="History (bookings, tests, emails, notes)"><Timeline items={items} /></Panel>
        </div>
        <div className="stack">
          <Panel title="Details">
            <ActionForm action={updateAthlete.bind(null, a.id)} reset={false} className="form two">
              <label><span>Stage</span><select name="stage" defaultValue={a.stage}>{ATHLETE_STAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
              <label><span>Follow up on</span><input type="date" name="next_follow_up" defaultValue={a.next_follow_up ?? ""} /></label>
              <label><span>Email</span><input type="email" name="email" defaultValue={a.email ?? ""} /></label>
              <label><span>Phone</span><input name="phone" defaultValue={a.phone ?? ""} /></label>
              <label><span>Sport</span><input name="sport" defaultValue={a.sport ?? ""} /></label>
              <label><span>Date of birth</span><input type="date" name="dob" defaultValue={a.dob ?? ""} max={t} /></label>
              <label><span>Sex (for growth estimates)</span><select name="sex" defaultValue={a.sex ?? ""}><option value="">—</option><option value="female">Female</option><option value="male">Male</option></select></label>
              <label><span>Dominant arm (throw / racket / bowl)</span><select name="dominant_arm" defaultValue={a.dominant_arm ?? ""}><option value="">—</option><option value="left">Left</option><option value="right">Right</option><option value="both">Both / no preference</option></select></label>
              <label><span>Kicking leg</span><select name="kicking_leg" defaultValue={a.kicking_leg ?? ""}><option value="">—</option><option value="left">Left</option><option value="right">Right</option><option value="both">Both / two-footed</option></select></label>
              <label><span>Parent / guardian</span><input name="guardian_name" defaultValue={a.guardian_name ?? ""} /></label>
              <label className="full"><span>Club</span><select name="org_id" defaultValue={a.org_id ?? ""}><option value="">—</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
              <label className="full"><span>Notes</span><textarea name="notes" rows={4} defaultValue={a.notes ?? ""} /></label>
              <label className="check full"><input type="checkbox" name="marketing_opt_in" defaultChecked={a.marketing_opt_in} /> Opted in to emails about testing and programs{a.opt_in_at && <span className="muted"> (since {new Date(a.opt_in_at).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart" })})</span>}</label>
              <label className="check full"><input type="checkbox" name="do_not_contact" defaultChecked={a.do_not_contact} /> Do not contact</label>
              <div><button className="btn">Save</button></div>
            </ActionForm>
          </Panel>
          <Panel title="Retest"><p className="muted" style={{ margin: 0 }}>{s?.last ? (s.next ? "Already booked in." : retestDue(s) ? `Last test was over ${RETEST_WEEKS} weeks ago, so a retest is due.` : `Retest becomes due ${RETEST_WEEKS} weeks after the last test.`) : "No booked test yet."}</p></Panel>
        </div>
      </div>
    </>
  );
}
