"use client";
import { useState } from "react";
import Link from "next/link";
import type { Proposal } from "@/lib/philosophyChat";

const STATUS: Record<Proposal["status"], string> = { pending: "Waiting for approval", approved: "Approved", rejected: "Rejected", failed: "Approval failed" };

export default function ProposalCard({ proposal, showQuestion = false }: { proposal: Proposal; showQuestion?: boolean }) {
  const [p, setP] = useState(proposal);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  async function decide(action: "approve" | "reject") {
    if (action === "approve" && !confirm("Approve this update? It will be committed to the philosophy and the site will redeploy.")) return;
    setBusy(true);
    setNote("");
    try {
      const res = await fetch(`/api/philosophy-proposals/${p.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const j = await res.json();
      if (j.proposal) setP(j.proposal);
      if (!res.ok) setNote(j.error || `Error ${res.status}`);
      else if (action === "approve") setNote(j.deploys ? "Committed. The site redeploys with the change in a couple of minutes." : "Saved to the local files.");
    } catch (e: any) {
      setNote(e?.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const pending = p.status === "pending" || p.status === "failed";
  return (
    <div className={`card proposal ${p.status}`}>
      <div className="proposal-head">
        <span className="muted">Proposed update · {STATUS[p.status]}{p.decided ? ` ${new Date(p.decided).toLocaleDateString("en-AU")}` : ""}</span>
        <span className={`conf ${p.confidence}`}>{p.confidence} evidence</span>
      </div>
      <strong>{p.title}</strong>
      {showQuestion && <p className="muted" style={{ margin: "4px 0 0" }}>From the question: “{p.question.slice(0, 200)}” · <Link href={`/philosophy/chat?id=${p.chatId}`}>open chat</Link></p>}
      <p style={{ margin: "8px 0" }}>{p.summary}</p>
      <p className="muted" style={{ margin: 0 }}>
        {p.edits.length} change{p.edits.length === 1 ? "" : "s"} to {Array.from(new Set(p.edits.map((e) => e.page))).map((s, i) => (
          <span key={s}>{i ? ", " : ""}<Link href={s === "overview" ? "/philosophy" : `/philosophy/${s}`}>{s}</Link></span>
        ))}
        {p.new_sources.length ? ` · ${p.new_sources.length} new source${p.new_sources.length === 1 ? "" : "s"}` : ""}
        {" · "}<button type="button" className="btn plain" onClick={() => setOpen(!open)}>{open ? "Hide details" : "Show exact changes"}</button>
      </p>

      {open && (
        <div className="proposal-detail">
          {p.edits.map((e, i) => (
            <div key={i}>
              <div className="muted">Change {i + 1} · {e.page}</div>
              <div className="diff"><div className="del">{e.find}</div><div className="add">{e.replace}</div></div>
            </div>
          ))}
          {p.new_sources.length > 0 && <div className="muted" style={{ marginTop: 8 }}>New sources</div>}
          {p.new_sources.map((s) => (
            <div key={s.id} className="newsrc">
              <strong>{s.label}</strong> (grade {s.evidence}, {s.type}, {s.read} read) – <a href={s.url ?? "#"} target="_blank" rel="noreferrer">{s.title}</a>. <em>{s.journal}</em>
              <div className="muted">{s.key_findings}</div>
            </div>
          ))}
        </div>
      )}

      {p.error && <p className="errmsg">{p.error}</p>}
      {note && <p className={p.status === "approved" ? "okmsg" : "errmsg"}>{note}</p>}
      {p.commit && p.commit !== "local" && <p className="muted" style={{ margin: "6px 0 0" }}>Commit {p.commit.slice(0, 7)}</p>}
      {pending && (
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button type="button" className="btn sm" disabled={busy} onClick={() => decide("approve")}>{busy ? "Working…" : p.status === "failed" ? "Try approving again" : "Approve"}</button>
          <button type="button" className="btn sm ghost" disabled={busy} onClick={() => decide("reject")}>Reject</button>
        </div>
      )}
    </div>
  );
}
