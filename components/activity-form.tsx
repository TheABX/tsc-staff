"use client";

import { useState } from "react";
import { addActivity } from "@/lib/bk/actions";
import { ActionForm } from "./forms";
import { cx } from "./ui";

const KINDS = [["note", "Note"], ["call", "Call"], ["meeting", "Meeting"], ["task", "Task / reminder"]] as const;

export function ActivityForm({ orgId, athleteId }: { orgId?: string; athleteId?: string }) {
  const [kind, setKind] = useState<string>("note");
  return (
    <ActionForm action={addActivity} className="form">
      {orgId && <input type="hidden" name="org_id" value={orgId} />}
      {athleteId && <input type="hidden" name="athlete_id" value={athleteId} />}
      <input type="hidden" name="kind" value={kind} />
      <div className="row">{KINDS.map(([v, l]) => <button key={v} type="button" className={cx("chip", kind === v && "on")} onClick={() => setKind(v)}>{l}</button>)}</div>
      <input name="subject" placeholder={kind === "task" ? "What needs doing?" : kind === "call" ? "e.g. Spoke to president, keen for Feb" : "Summary"} />
      <textarea name="body" rows={2} placeholder="Details (optional)" />
      {kind === "task" && <label className="row"><span style={{ margin: 0 }}>Due</span><input type="date" name="due_on" style={{ width: "auto" }} /></label>}
      <div><button className="btn sm">Add</button></div>
    </ActionForm>
  );
}
