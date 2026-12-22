"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Opt = readonly (readonly [string, string])[];
interface Props {
  athleteId: string;
  reports: { path: string; label: string }[];
  programs: { id: string; pdf: string; title: string; phase: string; created: string; writtenBy: string; review: { needed: boolean; reasons: string[]; approvedAt?: string | null; approvedBy?: string | null } | null; reviewPoints: { item: string; reason: string }[]; checkIssues?: { issue: string; rule: string; level: "fix" | "check"; by: string }[] }[];
  phases: Opt;
  equipment: Opt;
  hasDob: boolean;
  hasSport: boolean;
}

const fileUrl = (p: string) => `/api/file?p=${encodeURIComponent(p)}`;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart", day: "numeric", month: "short", year: "numeric" });

/** Test report and program PDFs for one athlete, and the form that writes a new program. */
export function ProgramPanel({ athleteId, reports, programs, phases, equipment, hasDob, hasSport }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");
  const [made, setMade] = useState<{ pdf: string; writtenBy: string } | null>(null);
  const phaseName = (k: string) => phases.find(([v]) => v === k)?.[1] ?? k;

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true); setSecs(0); setErr(""); setMade(null);
    try {
      const res = await fetch("/api/programs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ athleteId, ...Object.fromEntries(fd) }) });
      const j = await res.json().catch(() => ({ error: `The server stopped responding (${res.status}). Try again.` }));
      if (!res.ok || j.error) throw new Error(j.error ?? "Something went wrong.");
      setMade({ pdf: j.pdf, writtenBy: j.writtenBy });
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function approve(id: string) {
    const by = prompt("Approved by (your name):", "");
    if (by === null) return;
    const res = await fetch("/api/programs", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ athleteId, id, by }) });
    if (!res.ok) alert("Couldn't approve it.");
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this program PDF? This can't be undone.")) return;
    const res = await fetch(`/api/programs?athlete=${athleteId}&id=${id}`, { method: "DELETE" });
    if (!res.ok) alert("Couldn't delete it.");
    router.refresh();
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      <div>
        <h4 className="pp-h">Test reports</h4>
        {reports.length ? (
          <ul className="pp-list">{reports.map((r) => <li key={r.path}><a href={fileUrl(r.path)} target="_blank">📊 {r.label}</a></li>)}</ul>
        ) : <p className="muted" style={{ margin: 0 }}>No test reports yet. Reports from an upload session appear here automatically.</p>}
      </div>
      <div>
        <h4 className="pp-h">Training programs</h4>
        {programs.length ? (
          <ul className="pp-list">
            {programs.map((p) => (
              <li key={p.id}>
                <a href={fileUrl(p.pdf)} target="_blank">🏋️ {p.title || phaseName(p.phase)}</a>
                <span className="muted"> · {day(p.created)}{p.writtenBy === "rules" ? " · template" : ""}</span>
                {p.review?.needed && !p.review.approvedAt ? <span className="badge bad" style={{ marginLeft: 6 }}>needs coach review</span> : null}
                {p.review?.approvedAt ? <span className="badge good" style={{ marginLeft: 6 }}>approved{p.review.approvedBy ? ` by ${p.review.approvedBy}` : ""}</span> : null}
                <button type="button" className="chip" style={{ marginLeft: 8 }} onClick={() => remove(p.id)}>Delete</button>
                {p.review?.needed && !p.review.approvedAt ? (
                  <details style={{ marginTop: 4 }}>
                    <summary className="muted" style={{ cursor: "pointer" }}>What to check ({p.review.reasons.length + p.reviewPoints.length + (p.checkIssues?.length ?? 0)})</summary>
                    <ul style={{ margin: "4px 0 6px 18px", fontSize: 13 }}>
                      {p.review.reasons.map((x, i) => <li key={`r${i}`}><strong>{x}</strong></li>)}
                      {(p.checkIssues ?? []).map((x, i) => <li key={`c${i}`}><span className={`badge ${x.level === "fix" ? "bad" : "warn"}`}>{x.level === "fix" ? "fix" : "check"}</span> {x.issue}{x.rule ? <span className="muted"> – {x.rule}</span> : null}</li>)}
                      {p.reviewPoints.map((x, i) => <li key={`p${i}`}>{x.item} <span className="muted">– {x.reason}</span></li>)}
                    </ul>
                    <button type="button" className="btn" onClick={() => approve(p.id)}>Approve program (removes the draft banner)</button>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted" style={{ margin: 0 }}>No programs yet.</p>}
      </div>

      <form onSubmit={create} className="form two">
        <label><span>Phase</span><select name="phase" defaultValue="general">{phases.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label><span>Based on test</span>
          <select name="report" defaultValue={reports[0]?.path ?? "none"}>
            {reports.map((r) => <option key={r.path} value={r.path}>{r.label}</option>)}
            <option value="none">No test (sport, age and phase only)</option>
          </select>
        </label>
        <label><span>Block length (weeks)</span><input type="number" name="weeks" min={2} max={12} defaultValue={6} /></label>
        <label><span>Gym sessions per week</span><select name="sessions" defaultValue="2">{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label className="full"><span>Equipment</span><select name="equipment" defaultValue="gym">{equipment.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="full"><span>Notes for this program (goals, injuries, training week, competition dates)</span>
          <textarea name="notes" rows={3} placeholder="e.g. Trains Tue/Thu with the club, plays Saturday. Sore left Achilles last month, now cleared. Goal: state 1500 m in March." />
        </label>
        {(!hasDob || !hasSport) && <p className="muted full" style={{ margin: 0 }}>Tip: add {[!hasDob && "a date of birth", !hasSport && "a sport"].filter(Boolean).join(" and ")} in Details first. The program uses age and sport to set the dose.</p>}
        <div className="full">
          <button className="btn" disabled={busy}>{busy ? `Writing the program… ${secs}s` : "Create program PDF"}</button>
          {busy && <span className="muted"> Usually 1–3 minutes. Keep this page open.</span>}
        </div>
        {err && <p className="errmsg full">{err}</p>}
        {made && <p className="okmsg full">Program ready: <a href={made.pdf} target="_blank">open the PDF</a>{made.writtenBy === "rules" ? " (written from the standard template; review it before sending)" : ". Check it before you send it to the athlete."} If it says &quot;needs coach review&quot;, open &quot;What to check&quot; above and approve it once you&apos;re happy.</p>}
      </form>
    </div>
  );
}
