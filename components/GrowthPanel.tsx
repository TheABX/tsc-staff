import { ActionForm } from "@/components/forms";
import { Badge } from "@/components/ui";
import { addGrowth, deleteGrowth } from "@/lib/bk/actions";
import { FAST_GROWTH_CM_YR, GROWTH_AGE_FROM, GROWTH_AGE_TO, STAGE_LABEL, type GrowthRow, type GrowthSummary } from "@/lib/growth";

const DAY = 86_400_000;

/** Growth & maturation checks for junior athletes (CRM athlete page). */
export function GrowthPanel({ athleteId, rows, g, hasDob, hasSex, today }: { athleteId: string; rows: GrowthRow[]; g: GrowthSummary; hasDob: boolean; hasSex: boolean; today: string }) {
  const sorted = [...rows].sort((a, b) => b.measured_on.localeCompare(a.measured_on));
  return (
    <div className="growth">
      <p className="muted" style={{ marginTop: 0 }}>
        For ages {GROWTH_AGE_FROM}–{GROWTH_AGE_TO}: measure standing height, sitting height and body mass every 3 months. Growth faster than {FAST_GROWTH_CM_YR} cm a year roughly doubles growth-related injuries, so training load is adjusted.
      </p>
      {!hasDob && <p className="warnbox">Add the date of birth in Details to work out age and maturity.</p>}
      {hasDob && !hasSex && <p className="muted">Add sex in Details to estimate maturity (years from the growth spurt).</p>}

      {(g.latest || g.applies) && (
        <div className="growth-sum">
          <div><span className="muted">Height</span><strong>{g.latest ? `${g.latest.height_cm} cm` : "—"}</strong></div>
          <div><span className="muted">Growth rate</span><strong>{g.rate ? `${g.rate.cmPerYear.toFixed(1)} cm/yr` : "—"}</strong>{g.fast ? <Badge tone="bad">growth spurt</Badge> : null}</div>
          <div><span className="muted">Maturity (estimate)</span><strong>{g.stage ? STAGE_LABEL[g.stage].split(" (")[0] : g.latest ? "Not estimated" : "—"}</strong>{g.pah ? <span className="muted"> {g.pah.pct.toFixed(1)}% of predicted adult height ({g.pah.cm.toFixed(0)} cm)</span> : g.offset !== null ? <span className="muted"> {g.offset > 0 ? "+" : ""}{g.offset.toFixed(1)} yrs from peak growth</span> : null}</div>
          <div><span className="muted">Next check</span><strong>{g.nextDue ?? "now"}</strong>{g.due ? <Badge tone="warn">due</Badge> : null}</div>
        </div>
      )}
      {g.flags.length ? <ul className="growth-flags">{g.flags.map((f) => <li key={f}>{f}</li>)}</ul> : null}
      {g.guidance.length ? (
        <>
          <strong>Training changes</strong>
          <ul>{g.guidance.map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      ) : null}
      {g.pah ? <p className="muted" style={{ fontSize: 12 }}>Maturity from % of predicted adult height (Khamis-Roche, using the parents&apos; heights from the onboarding form): under 88% before the spurt, 88–96% around it, over 96% after. Predicted height can be out by about 5 cm, so treat the stage as approximate{g.pah.selfReported ? "; the parents' heights were told to us or guessed, which adds error" : ""}. The growth rate is still the main guide.</p>
        : g.stage ? <p className="muted" style={{ fontSize: 12 }}>Maturity is a rough estimate (Moore 2015), shown only for boys aged 13–15: outside that range, and for girls, it can be out by more than a year. Add the parents&apos; heights (onboarding form) for a better estimate. The growth rate is the main guide.</p> : null}

      <ActionForm action={addGrowth.bind(null, athleteId)} className="form growth-form">
        <label><span>Date</span><input type="date" name="measured_on" defaultValue={today} max={today} required /></label>
        <label><span>Height (cm)</span><input name="height_cm" inputMode="decimal" placeholder="152.4" required /></label>
        <label><span>Sitting height (cm)</span><input name="sitting_height_cm" inputMode="decimal" placeholder="79.0" /></label>
        <label><span>Body mass (kg)</span><input name="mass_kg" inputMode="decimal" placeholder="42.5" /></label>
        <label className="full"><span>Note</span><input name="note" placeholder="e.g. measured without shoes, morning" /></label>
        <div><button className="btn">Save growth check</button></div>
      </ActionForm>

      {sorted.length ? (
        <table style={{ marginTop: 12 }}>
          <thead><tr><th>Date</th><th>Height</th><th>Sitting</th><th>Mass</th><th>Change</th><th /></tr></thead>
          <tbody>
            {sorted.map((r, i) => {
              const prev = sorted[i + 1];
              const gap = prev ? (Date.parse(r.measured_on) - Date.parse(prev.measured_on)) / DAY : 0;
              const d = prev ? r.height_cm - prev.height_cm : null;
              const yr = prev && gap >= 56 ? (d! / gap) * 365.25 : null;
              return (
                <tr key={r.id}>
                  <td>{r.measured_on}{r.note ? <div className="muted" style={{ fontSize: 12 }}>{r.note}</div> : null}</td>
                  <td>{r.height_cm} cm</td>
                  <td>{r.sitting_height_cm ? `${r.sitting_height_cm} cm` : "—"}</td>
                  <td>{r.mass_kg ? `${r.mass_kg} kg` : "—"}</td>
                  <td>{d === null ? "—" : <>{d >= 0 ? "+" : ""}{d.toFixed(1)} cm{yr !== null ? <span className={yr >= FAST_GROWTH_CM_YR ? "bad" : "muted"}> ({yr.toFixed(1)} cm/yr)</span> : null}</>}</td>
                  <td><form action={deleteGrowth.bind(null, r.id, athleteId)}><button className="chip">Delete</button></form></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}
