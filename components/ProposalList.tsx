"use client";
import { useEffect, useState } from "react";
import type { Proposal } from "@/lib/philosophyChat";
import ProposalCard from "@/components/ProposalCard";

export default function ProposalList() {
  const [list, setList] = useState<Proposal[] | null>(null);
  const [note, setNote] = useState("");
  const [show, setShow] = useState<"open" | "all">("open");
  useEffect(() => {
    fetch("/api/philosophy-proposals", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => { setList(j.proposals ?? []); setNote(j.error ?? ""); })
      .catch(() => { setList([]); setNote("Proposals are unavailable."); });
  }, []);
  if (!list) return <p className="muted">Loading…</p>;
  const open = list.filter((p) => p.status === "pending" || p.status === "failed");
  const shown = show === "open" ? open : list;
  return (
    <>
      <div className="filters" style={{ marginBottom: 14 }}>
        <button type="button" className={show === "open" ? "on" : ""} onClick={() => setShow("open")}>Waiting ({open.length})</button>{" "}
        <button type="button" className={show === "all" ? "on" : ""} onClick={() => setShow("all")}>All ({list.length})</button>
      </div>
      {note && <p className="errmsg">{note}</p>}
      {!shown.length && <p className="muted">{show === "open" ? "Nothing waiting for approval." : "No proposals yet."} Ask a question in the <a href="/philosophy/chat">feedback chat</a>.</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 820 }}>
        {shown.map((p) => <ProposalCard key={p.id} proposal={p} showQuestion />)}
      </div>
    </>
  );
}
