"use client";

import { useState } from "react";
import { sendCrmEmail } from "@/lib/bk/actions";
import { ActionForm } from "./forms";
import { cx } from "./ui";

export interface Template { key: string; label: string; subject: string; body: string }

export function EmailComposer({ orgId, athleteId, to, templates, blocked }: { orgId?: string; athleteId?: string; to: string; templates: Template[]; blocked?: string }) {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(templates[0]?.subject ?? "");
  const [body, setBody] = useState(templates[0]?.body ?? "");
  const [picked, setPicked] = useState(templates[0]?.key ?? "");
  if (blocked) return <p className="muted">{blocked}</p>;
  if (!open) return <button type="button" className="btn" onClick={() => setOpen(true)}>Write email</button>;
  return (
    <ActionForm action={sendCrmEmail} reset={false} className="form">
      {orgId && <input type="hidden" name="org_id" value={orgId} />}
      {athleteId && <input type="hidden" name="athlete_id" value={athleteId} />}
      <div className="row">
        {templates.map((t) => <button key={t.key} type="button" className={cx("chip", picked === t.key && "on")} onClick={() => { setPicked(t.key); setSubject(t.subject); setBody(t.body); }}>{t.label}</button>)}
      </div>
      <label><span>To</span><input name="to" defaultValue={to} /></label>
      <label><span>Subject</span><input name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
      <label><span>Message</span><textarea name="body" value={body} onChange={(e) => setBody(e.target.value)} rows={16} /></label>
      {/\[[^\]]+\]/.test(body) && <p className="errmsg">Fill in the [placeholders] before sending.</p>}
      <div className="row">
        <label className="row muted">Follow up in <select name="follow_days" defaultValue="7" className="in" style={{ width: "auto" }}><option value="0">—</option><option value="3">3 days</option><option value="7">7 days</option><option value="14">14 days</option></select></label>
        <button className="btn">Send</button>
        <button type="button" className="btn ghost" onClick={() => navigator.clipboard?.writeText(`${subject}\n\n${body}`)}>Copy</button>
        <button type="button" className="btn plain" onClick={() => setOpen(false)}>Close</button>
      </div>
    </ActionForm>
  );
}
