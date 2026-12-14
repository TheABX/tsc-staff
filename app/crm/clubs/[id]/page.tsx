import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityForm } from "@/components/activity-form";
import { EmailComposer, type Template } from "@/components/email-composer";
import { ActionForm, CopyButton } from "@/components/forms";
import { Timeline, type TimelineItem } from "@/components/timeline";
import { Badge, PageHeader, Panel } from "@/components/ui";
import { updateOrg } from "@/lib/bk/actions";
import { catalog, siteUrl, when } from "@/lib/bk/booking";
import { ATHLETE_STAGES, ORG_KINDS, ORG_STAGES, firstEmail, followUpLabel, fullName, getOrg, today } from "@/lib/bk/crm";
import { select } from "@/lib/bk/db";
import { addDays, clubSplit, money } from "@/lib/bk/engine";

export const dynamic = "force-dynamic";
export const metadata = { title: "CRM · Club" };
const ICON: Record<string, string> = { email: "✉️", note: "📝", call: "📞", meeting: "🤝", task: "☑️", stage: "➜" };
const dayLabel = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-AU", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });

export default async function OrgPage({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/.test(params.id)) notFound();
  const [data, cat, bizRows] = await Promise.all([getOrg(params.id), catalog(), select<{ value: Record<string, string> }>("settings", "key=eq.business")]);
  if (!data) notFound();
  const { org, activities, sessions, athletes, regs } = data;
  const biz = bizRows[0]?.value ?? {};
  const t = today();
  const open = await select<{ date: string; region_id: string | null; start_time: string; end_time: string }>("availability", `date=gte.${addDays(t, 2)}&date=lte.${addDays(t, 56)}&order=date`, "date,region_id,start_time,end_time");
  const offer = Array.from(new Map(open.filter((a) => !a.region_id || a.region_id === org.region_id).map((a) => [a.date, a])).values()).slice(0, 10);
  const regionName = (rid: string | null) => cat.regions.find((r) => r.id === rid)?.name.replace(/ \(.*\)$/, "") ?? "—";
  const fill = (txt: string) => txt.replace(/\[website link\]/gi, siteUrl()).replace(/\[phone\]/gi, biz.phone || "[phone]");
  const to = firstEmail(org.emails);
  const first = org.contact_person?.split(/[;(:,]/)[0].trim() ?? "";
  const greet = /^[A-Z][a-z]+(\s|$)/.test(first) && !/club|association|email|president|secretary|seniors|phone|website|no |past/i.test(first) ? first.split(/\s/)[0] : null;
  const hi = greet ?? `${org.name} team`;
  const templates: Template[] = [
    ...(org.drafts ? [
      { key: "a", label: "Full intro", subject: org.drafts.subject, body: fill(org.drafts.a) },
      { key: "b", label: "Short", subject: org.drafts.subject, body: fill(org.drafts.b) },
      { key: "c", label: "Club subsidy", subject: org.drafts.subject, body: fill(org.drafts.c) },
    ] : []),
    { key: "dates", label: "Offer dates", subject: `Testing dates for ${org.name}`, body: `Hi ${hi},\n\nThanks for getting back to me. These dates are open for a squad testing session${org.town ? ` near ${org.town}` : ""}:\n\n${offer.slice(0, 5).map((a) => `- ${dayLabel(a.date)}, between ${a.start_time.slice(0, 5)} and ${a.end_time.slice(0, 5)}`).join("\n") || "- [dates]"}\n\nGroups of 4–6 rotate through in about an hour, so a squad of 25 takes around 2 hours on a training night. Once you pick a date I'll send a sign-up link your players can use, and you can choose whether the club covers the cost, players pay, or a split.\n\nDeon` },
    { key: "followup", label: "Gentle follow-up", subject: `Re: ${org.drafts?.subject ?? `Testing for ${org.name}`}`, body: `Hi ${hi},\n\nJust following up on my email about preseason testing. Happy to answer any questions, or to drop by a training night to show you how it works.\n\nIf it's not for the club right now, no worries at all. Just let me know and I won't follow up again.\n\nDeon` },
    { key: "blank", label: "Blank", subject: "", body: `Hi ${hi},\n\n\n\nDeon` },
  ];
  const items: TimelineItem[] = [
    ...activities.map((a) => ({ at: a.created_at, key: a.id, icon: ICON[a.kind] ?? "•", body: a.body, taskId: a.kind === "task" ? a.id : undefined, done: a.done, due: a.due_on,
      title: a.kind === "email" ? <>Email: {a.subject}</> : a.subject,
      meta: a.kind === "email" ? <>to {a.to_email} · {a.status === "sent" ? "sent" : <span style={{ color: "var(--warn)" }}>not sent (logged only)</span>}</> : null })),
    ...sessions.map((s) => ({ at: s.start_at, key: s.id, icon: "📅", title: <>Squad session · {when(s, cat)}</>, meta: <>{regs.filter((r) => r.club_session_id === s.id).length} / {s.capacity} registered · {s.status}{s.invoice_status !== "none" ? ` · invoice ${s.invoice_status}` : ""}</> })),
  ];
  const f = followUpLabel(org.next_follow_up);

  return (
    <>
      <PageHeader back={{ href: "/crm/clubs", label: "Clubs" }}
        title={<>{org.name} <Badge tone="brand">{ORG_STAGES.find(([k]) => k === org.stage)?.[1]}</Badge>{org.do_not_contact && <> <Badge tone="bad">do not contact</Badge></>}{f && <> <Badge tone={f.tone}>follow up {f.text}</Badge></>}</>}
        sub={[ORG_KINDS.find(([k]) => k === org.kind)?.[1], org.sport, org.town, org.league].filter(Boolean).join(" · ")} />
      <div className="cols">
        <div className="stack">
          <Panel title="Email">
            <EmailComposer orgId={org.id} to={to} templates={templates} blocked={org.do_not_contact ? "Marked do-not-contact." : !to ? `No email on file${org.phone ? `. Call ${org.phone}` : ""}. Add one in Details, or message them on Facebook and log it as a note.` : undefined} />
          </Panel>
          <Panel title="Log a call, note or reminder"><ActivityForm orgId={org.id} /></Panel>
          <Panel title="History"><Timeline items={items} /></Panel>
        </div>
        <div className="stack">
          <Panel title="Details">
            <ActionForm action={updateOrg.bind(null, org.id)} reset={false} className="form two">
              <label><span>Stage</span><select name="stage" defaultValue={org.stage}>{ORG_STAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
              <label><span>Follow up on</span><input type="date" name="next_follow_up" defaultValue={org.next_follow_up ?? ""} /></label>
              <label className="full"><span>Name</span><input name="name" defaultValue={org.name} /></label>
              <label className="full"><span>Email(s)</span><input name="emails" defaultValue={org.emails ?? ""} /></label>
              <label className="full"><span>Contact person</span><input name="contact_person" defaultValue={org.contact_person ?? ""} /></label>
              <label><span>Phone</span><input name="phone" defaultValue={org.phone ?? ""} /></label>
              <label><span>Website / Facebook</span><input name="website" defaultValue={org.website ?? ""} /></label>
              <label><span>Sport</span><input name="sport" defaultValue={org.sport ?? ""} /></label>
              <label><span>Town</span><input name="town" defaultValue={org.town ?? ""} /></label>
              <label><span>Region</span><select name="region_id" defaultValue={org.region_id ?? ""}><option value="">—</option>{cat.regions.map((r) => <option key={r.id} value={r.id}>{regionName(r.id)}</option>)}</select></label>
              <label><span>League</span><input name="league" defaultValue={org.league ?? ""} /></label>
              <label className="full"><span>Notes</span><textarea name="notes" rows={3} defaultValue={org.notes ?? ""} /></label>
              <label className="check full"><input type="checkbox" name="do_not_contact" defaultChecked={org.do_not_contact} /> Do not contact (they said no thanks)</label>
              {org.source_url && <p className="muted full" style={{ margin: 0 }}>Contact found at <a href={org.source_url} target="_blank">{new URL(org.source_url).hostname}</a></p>}
              <div><button className="btn">Save</button></div>
            </ActionForm>
          </Panel>
          <Panel title="Squad sessions" acts={<Link href="/club-sessions">New session</Link>}>
            {sessions.length === 0 ? <p className="muted">None yet. When they say yes, create a session (pick this club under &quot;Link to CRM club&quot;) and send them the sign-up link.</p> : (
              <ul className="list">
                {sessions.map((s) => {
                  const split = clubSplit(s.payer_mode, s.price_cents, s.club_share_cents);
                  return <li key={s.id}><strong>{when(s, cat)}</strong><div className="muted">{regs.filter((r) => r.club_session_id === s.id).length}/{s.capacity} registered · {money(s.price_cents)} each{split.club ? ` (club ${money(split.club)})` : ""} · {s.status}</div><CopyButton text={`${siteUrl()}/book/club/${s.slug}`} label="Copy sign-up link" /></li>;
                })}
              </ul>
            )}
          </Panel>
          <Panel title={`Open days to offer${org.region_id ? ` (${regionName(org.region_id)})` : ""}`}>
            {offer.length === 0 ? <p className="muted">No open days in the next 8 weeks for this region. Add some on the Schedule page.</p> : <div className="grid3" style={{ gridTemplateColumns: "1fr 1fr", gap: 4, fontSize: 13 }}>{offer.map((a) => <span key={a.date}>{dayLabel(a.date)} <span className="muted">{a.start_time.slice(0, 5)}–{a.end_time.slice(0, 5)}</span></span>)}</div>}
            <p className="muted">The &quot;Offer dates&quot; email template fills these in for you.</p>
          </Panel>
          <Panel title={`Athletes from this club (${athletes.length})`}>
            {athletes.length === 0 ? <p className="muted">Athletes appear here when they register through this club&apos;s sign-up link.</p> : <ul className="list">{athletes.map((a) => <li key={a.id} className="between"><Link href={`/crm/athletes/${a.id}`}>{fullName(a)}</Link><span><Badge>{ATHLETE_STAGES.find(([k]) => k === a.stage)?.[1]}</Badge>{a.marketing_opt_in && <> <Badge tone="good">opted in</Badge></>}</span></li>)}</ul>}
          </Panel>
        </div>
      </div>
    </>
  );
}
