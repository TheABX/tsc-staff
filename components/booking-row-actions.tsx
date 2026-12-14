"use client";

import { useState } from "react";
import { staffCancel, staffReschedule } from "@/lib/bk/actions";
import { ActionForm } from "./forms";
import { SlotPicker } from "./slot-picker";

export function BookingRowActions({ id, service, location, club, paid, regionNames }: { id: string; service: string; location: string; club: boolean; paid: number; regionNames: Record<string, string> }) {
  const [open, setOpen] = useState<"" | "move" | "cancel">("");
  const [slot, setSlot] = useState({ date: "", time: "" });
  return (
    <div>
      <div className="row">
        {!club && <button type="button" className="btn plain" onClick={() => setOpen(open === "move" ? "" : "move")}>Move</button>}
        <button type="button" className="btn plain" onClick={() => setOpen(open === "cancel" ? "" : "cancel")}>Cancel</button>
      </div>
      {open === "move" && (
        <ActionForm action={staffReschedule.bind(null, id)} className="card" >
          <div style={{ width: "min(80vw,620px)" }}><SlotPicker service={service} location={location} value={slot} onChange={setSlot} regionNames={regionNames} /></div>
          <input type="hidden" name="date" value={slot.date} /><input type="hidden" name="time" value={slot.time} />
          <p className="muted">Staff moves don&apos;t use the athlete&apos;s free reschedule. They&apos;re emailed the new time.</p>
          <button className="btn sm" disabled={!slot.time}>Move booking</button>
        </ActionForm>
      )}
      {open === "cancel" && (
        <ActionForm action={staffCancel.bind(null, id)} className="card form">
          <input name="reason" placeholder="Reason (sent to the athlete)" className="in" />
          <p className="muted">{paid ? `Refunds the full $${(paid / 100).toFixed(2)} (card refunds are automatic; transfer refunds you pay back yourself).` : "Nothing paid, nothing to refund."}</p>
          <div><button className="btn sm danger">Cancel booking</button></div>
        </ActionForm>
      )}
    </div>
  );
}
