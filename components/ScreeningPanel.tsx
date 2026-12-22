// Onboarding / pre-screening on the CRM athlete page: link to send, latest answers and flags, review.
import { CopyButton } from "@/components/forms";
import { Badge } from "@/components/ui";
import { reviewScreening } from "@/lib/onboardingActions";
import { SECTIONS, answerText } from "@/lib/onboardingForm";
import type { ScreeningRow } from "@/lib/onboarding";

const TONE = { stop: "bad", review: "warn", note: "info" } as const;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart", day: "numeric", month: "short", year: "numeric" });

export function ScreeningPanel({ athleteId, link, rows }: { athleteId: string; link: string | null; rows: ScreeningRow[] }) {
  const r = rows[0] ?? null;
  const flags = Array.isArray(r?.flags) ? r!.flags : [];
  return (
    <div className="stack" style={{ gap: 12 }}>
      <p className="muted" style={{ margin: 0 }}>
        Health check, injuries, training history, growth (parents&apos; heights) and goals. Programs and reports use the latest answers; flags make a program need coach review.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        {link ? <><CopyButton text={link} label="Copy link for athlete / parent" /><span className="muted" style={{ fontSize: 12 }}>Valid 30 days. Opens without the staff login.</span></> : <span className="muted">Links need ONBOARD_SECRET set.</span>}
        <a className="chip" href={`/crm/athletes/${athleteId}/onboarding`}>Fill in with the athlete</a>
      </div>
      {!r ? <p className="warnbox" style={{ margin: 0 }}>No onboarding answers yet. Programs will be written conservatively and marked for coach review.</p> : (
        <div>
          <p style={{ margin: "0 0 6px" }}>
            <strong>Latest: {day(r.created_at)}</strong> <span className="muted">({r.source === "onboarding-link" ? "athlete / parent link" : "staff"})</span>{" "}
            {r.reviewed_at ? <Badge tone="good">reviewed {day(r.reviewed_at)}</Badge> : <Badge tone="warn">not reviewed</Badge>}
          </p>
          {flags.length ? (
            <ul style={{ margin: "0 0 8px 18px", padding: 0 }}>
              {flags.map((f) => <li key={f.id} style={{ marginBottom: 4 }}><Badge tone={TONE[f.level]}>{f.level}</Badge> <strong>{f.label}</strong><br /><span className="muted" style={{ fontSize: 13 }}>{f.effect}</span></li>)}
            </ul>
          ) : <p className="muted">No flags.</p>}
          {!r.reviewed_at && (
            <form action={reviewScreening.bind(null, r.id, athleteId)}><button className="btn">Mark reviewed</button></form>
          )}
          <details style={{ marginTop: 8 }}>
            <summary style={{ cursor: "pointer" }}>All answers</summary>
            {SECTIONS.map((s) => {
              const qs = s.questions.filter((q) => answerText(q, (r.answers as any)?.[q.id]));
              return qs.length ? (
                <div key={s.id} style={{ marginTop: 8 }}>
                  <strong style={{ fontSize: 13 }}>{s.title}</strong>
                  <dl style={{ margin: "4px 0", fontSize: 13 }}>{qs.map((q) => <div key={q.id}><dt className="muted" style={{ display: "inline" }}>{q.label} </dt><dd style={{ display: "inline", margin: 0 }}>{answerText(q, (r.answers as any)[q.id])}</dd></div>)}</dl>
                </div>
              ) : null;
            })}
            {rows.length > 1 && <p className="muted" style={{ fontSize: 12 }}>Earlier forms: {rows.slice(1).map((x) => day(x.created_at)).join(", ")}</p>}
          </details>
        </div>
      )}
    </div>
  );
}
