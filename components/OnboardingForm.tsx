"use client";

import { useMemo, useState } from "react";
import { formAge, optionLabel, questionShown, sectionShown, type Answers, type Section } from "@/lib/onboardingForm";

interface Props {
  sections: Section[];
  initial: Answers;
  /** Where to POST { answers } (and athleteId for staff). */
  endpoint: string;
  athleteId?: string;
  who: "athlete" | "staff";
}

/** The onboarding / pre-screening form (questions from content/onboarding/tsp-onboarding-v1.json). */
export function OnboardingForm({ sections, initial, endpoint, athleteId, who }: Props) {
  const [a, setA] = useState<Answers>(initial);
  const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState<string[]>([]);
  const [done, setDone] = useState<null | { flags: { level: string; label: string }[] }>(null);
  const set = (k: string, v: Answers[string]) => setA((x) => ({ ...x, [k]: v }));
  const age = formAge(a);
  const shown = useMemo(() => sections.filter((s) => sectionShown(s, a)), [sections, a]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErrs([]);
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: a, athleteId }) });
      const j = await res.json().catch(() => ({ errors: [`The server stopped responding (${res.status}). Try again.`] }));
      if (!res.ok) { setErrs(j.errors ?? [j.error ?? "Something went wrong."]); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      setDone({ flags: j.flags ?? [] });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return who === "athlete" ? (
      <div className="card" style={{ padding: 20 }}>
        <h2 style={{ marginTop: 0 }}>Thanks, that&apos;s saved.</h2>
        <p>Your coach will read your answers before your program is written. If anything needs a check with a doctor or physio first, we&apos;ll be in touch.</p>
      </div>
    ) : (
      <div className="card" style={{ padding: 20 }}>
        <p className="okmsg">Saved to the athlete record.</p>
        {done.flags.length ? <ul>{done.flags.map((f, i) => <li key={i}><strong>[{f.level}]</strong> {f.label}</li>)}</ul> : <p className="muted">No flags.</p>}
        <a className="btn" href={`/crm/athletes/${athleteId}`}>Back to the athlete</a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="stack" style={{ gap: 18 }}>
      {errs.length > 0 && <div className="errmsg"><strong>Please check:</strong><ul style={{ margin: "4px 0 0 18px" }}>{errs.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
      {shown.map((s) => (
        <fieldset key={s.id} className="card" style={{ padding: 16, border: "1px solid #e3e6ea" }}>
          <legend style={{ fontWeight: 700, padding: "0 6px" }}>{s.title}</legend>
          <div className="form">
            {s.questions.filter((q) => questionShown(q, a)).map((q) => {
              const v = a[q.id];
              const label = <span>{q.label}{q.required ? " *" : ""}</span>;
              const help = q.help ? <small className="muted" style={{ display: "block", marginTop: 3 }}>{q.help}</small> : null;
              if (q.type === "select" || q.type === "yesno") {
                const opts = q.type === "yesno" ? ["yes", "no"] : q.options ?? [];
                return (
                  <div key={q.id}>
                    {label}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                      {opts.map((o) => (
                        <label key={o} className={`chip${v === o ? " on" : ""}`} style={{ cursor: "pointer", background: v === o ? "var(--brand-2)" : undefined }}>
                          <input type="radio" name={q.id} value={o} checked={v === o} onChange={() => set(q.id, o)} style={{ marginRight: 5 }} />{optionLabel(o)}
                        </label>
                      ))}
                    </div>
                    {help}
                  </div>
                );
              }
              if (q.type === "multiselect") {
                const cur = Array.isArray(v) ? v : [];
                return (
                  <div key={q.id}>
                    {label}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                      {(q.options ?? []).map((o) => (
                        <label key={o} className="chip" style={{ cursor: "pointer", background: cur.includes(o) ? "var(--brand-2)" : undefined }}>
                          <input type="checkbox" checked={cur.includes(o)} onChange={(e) => set(q.id, e.target.checked ? [...cur, o] : cur.filter((x) => x !== o))} style={{ marginRight: 5 }} />{optionLabel(o)}
                        </label>
                      ))}
                    </div>
                    {help}
                  </div>
                );
              }
              if (q.type === "scale0_10") {
                return (
                  <label key={q.id}>{label}
                    <select value={v === undefined || v === null ? "" : String(v)} onChange={(e) => set(q.id, e.target.value === "" ? null : Number(e.target.value))}>
                      <option value="">–</option>{Array.from({ length: 11 }, (_, i) => <option key={i} value={i}>{i}</option>)}
                    </select>{help}
                  </label>
                );
              }
              if (q.type === "list" || (q.type === "text" && /anything|list|what and when|where and when/i.test(q.label))) {
                return <label key={q.id}>{label}<textarea rows={3} value={(v as string) ?? ""} onChange={(e) => set(q.id, e.target.value.slice(0, 2000))} />{help}</label>;
              }
              return (
                <label key={q.id}>{label}
                  <input type={q.type === "number" ? "number" : q.type === "date" ? "date" : "text"} step="any" value={(v as string | number) ?? ""}
                    onChange={(e) => set(q.id, q.type === "number" ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value.slice(0, 500))} />{help}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div>
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save answers"}</button>
        {age !== null && age < 18 && who === "athlete" && <p className="muted">Under 18: a parent or guardian should fill this in with the athlete.</p>}
      </div>
    </form>
  );
}
