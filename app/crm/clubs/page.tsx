import Link from "next/link";
import { ActionForm } from "@/components/forms";
import { Badge, NotConnected, PageHeader, Panel } from "@/components/ui";
import { createOrg, importClubs, moveOrg } from "@/lib/bk/actions";
import { catalog } from "@/lib/bk/booking";
import { ORG_KINDS, ORG_STAGES, followUpLabel, type OrgRow } from "@/lib/bk/crm";
import { dbConfigured, select } from "@/lib/bk/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "CRM · Clubs" };

export default async function ClubsBoard({ searchParams: sp }: { searchParams: Record<string, string | undefined> }) {
  if (!dbConfigured) return <NotConnected title="Clubs & organisations" />;
  const [cat, all] = await Promise.all([catalog(), select<OrgRow>("crm_orgs", "order=name", "id,name,kind,sport,town,region_id,stage,next_follow_up,do_not_contact,emails,contact_person,phone")]);
  const q = (sp.q ?? "").toLowerCase();
  const orgs = all.filter((o) =>
    (!q || [o.name, o.town, o.sport, o.contact_person, o.emails].some((v) => v?.toLowerCase().includes(q))) &&
    (!sp.region || o.region_id === sp.region) && (!sp.sport || o.sport === sp.sport) && (!sp.kind || o.kind === sp.kind) &&
    (!sp.email || (sp.email === "yes" ? !!o.emails : !o.emails)));
  const sports = Array.from(new Set(all.map((o) => o.sport).filter(Boolean))).sort() as string[];
  const stages = sp.stage ? ORG_STAGES.filter(([k]) => k === sp.stage) : ORG_STAGES.filter(([k]) => k !== "not_interested");
  const regionName = (id: string | null) => cat.regions.find((r) => r.id === id)?.name.replace(/ \(.*\)$/, "") ?? "";

  return (
    <>
      <PageHeader title="Clubs & organisations" sub={`${orgs.length} of ${all.length}. Move a card along as things progress, or open it to email and log calls.`} back={{ href: "/crm", label: "CRM" }} />
      {all.length === 0 && <form action={importClubs} style={{ marginBottom: 16 }}><button className="btn">Import the 79 clubs from your outreach sheet</button></form>}
      <form className="row" style={{ marginBottom: 14 }}>
        <input name="q" defaultValue={sp.q} placeholder="Search name, town, contact…" className="in" style={{ width: 220 }} />
        <select name="region" defaultValue={sp.region ?? ""}><option value="">All regions</option>{cat.regions.map((r) => <option key={r.id} value={r.id}>{regionName(r.id)}</option>)}</select>
        <select name="sport" defaultValue={sp.sport ?? ""}><option value="">All sports</option>{sports.map((x) => <option key={x}>{x}</option>)}</select>
        <select name="kind" defaultValue={sp.kind ?? ""}><option value="">All types</option>{ORG_KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select name="email" defaultValue={sp.email ?? ""}><option value="">Any contact</option><option value="yes">Has email</option><option value="no">No email</option></select>
        <select name="stage" defaultValue={sp.stage ?? ""}><option value="">All stages (board)</option>{ORG_STAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <button className="btn sm ghost">Filter</button>
        {Object.values(sp).some(Boolean) && <Link href="/crm/clubs" className="muted">Clear</Link>}
      </form>
      <div className="board">
        {stages.map(([k, l]) => {
          const col = orgs.filter((o) => o.stage === k);
          return (
            <section key={k} className={sp.stage ? "full" : ""}>
              <header><span>{l}</span><span className="muted">{col.length}</span></header>
              <ul>
                {col.map((o) => {
                  const f = followUpLabel(o.next_follow_up);
                  const idx = ORG_STAGES.findIndex(([s]) => s === o.stage);
                  const next = ORG_STAGES[idx + 1];
                  return (
                    <li key={o.id}>
                      <Link href={`/crm/clubs/${o.id}`} className="t">{o.name}</Link>
                      <div className="muted">{[o.sport, o.town].filter(Boolean).join(" · ")}</div>
                      <div className="muted" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.emails ? "✉ " + o.emails.split(",")[0] : o.phone ? "☎ " + o.phone : "no direct contact"}</div>
                      <div className="row" style={{ marginTop: 4 }}>
                        {f && <Badge tone={f.tone}>{f.text}</Badge>}
                        {o.do_not_contact && <Badge tone="bad">do not contact</Badge>}
                        {next && next[0] !== "not_interested" && <form action={moveOrg.bind(null, o.id, next[0])}><button className="btn plain" style={{ fontSize: 12 }}>→ {next[1]}</button></form>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <Panel title="Add an organisation" style={{ maxWidth: 680 }}>
        <p className="muted" style={{ marginTop: 0 }}>Clubs, schools, physios or gyms you want to work with.</p>
        <ActionForm action={createOrg} className="form two">
          <label className="full"><span>Name</span><input name="name" required /></label>
          <label><span>Type</span><select name="kind">{ORG_KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label><span>Sport</span><input name="sport" list="sports" /><datalist id="sports">{sports.map((x) => <option key={x} value={x} />)}</datalist></label>
          <label><span>Town</span><input name="town" /></label>
          <label><span>Region</span><select name="region_id"><option value="">—</option>{cat.regions.map((r) => <option key={r.id} value={r.id}>{regionName(r.id)}</option>)}</select></label>
          <label><span>Email(s)</span><input name="emails" /></label>
          <label><span>Phone</span><input name="phone" /></label>
          <label className="full"><span>Contact person</span><input name="contact_person" /></label>
          <label className="full"><span>Notes</span><textarea name="notes" rows={2} /></label>
          <div><button className="btn">Add</button></div>
        </ActionForm>
      </Panel>
    </>
  );
}
