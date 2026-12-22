import Link from "next/link";
import { notFound } from "next/navigation";
import { ASYM_BANDS, ASYM_METRICS, ASYM_OK, LAYERS, SPORTS, TESTS, TIERS, getSport, type Layer } from "@/lib/sports";

export function generateStaticParams() {
  return SPORTS.map((s) => ({ slug: s.slug }));
}

export default function SportPage({ params }: { params: { slug: string } }) {
  const sport = getSport(params.slug);
  if (!sport) notFound();

  const byLayer = (layer: Layer) => sport.tests.filter((t) => TESTS[t.id]?.layer === layer);
  const equipment = Array.from(new Set(sport.tests.flatMap((t) => TESTS[t.id].equipment)));

  return (
    <>
      <h1>{sport.name}</h1>
      <p className="lead">{sport.intro}</p>
      <p className="muted">Equipment: {equipment.map((e) => <span key={e} className="tag">{e}</span>)}</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 14, margin: "18px 0 8px" }}>
        {(["squad", "full"] as const).map((k) => {
          const tier = TIERS[k];
          const list = k === "squad" ? sport.squad : sport.tests.map((t) => t.id);
          return (
            <div key={k} className="card" style={k === "squad" ? { borderColor: "#0f766e", borderWidth: 2 } : undefined}>
              <h2 style={{ margin: "0 0 4px" }}>{tier.name}</h2>
              <div><strong>{tier.price}</strong></div>
              <div className="muted" style={{ fontSize: 13 }}>{tier.time}</div>
              <p style={{ fontSize: 14 }}>{tier.blurb}</p>
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14 }}>
                {list.map((id) => <li key={id}><Link href={`/tests/${id}`}>{TESTS[id]?.name ?? id}</Link></li>)}
              </ol>
            </div>
          );
        })}
      </div>
      <p className="muted" style={{ fontSize: 13 }}>Tests marked <span className="tag" style={{ background: "#ccfbf1", color: "#0f766e" }}>Squad</span> below are in the squad screen. Every test is in the full profile.</p>

      {(Object.keys(LAYERS) as Layer[]).map((layer) => {
        const rows = byLayer(layer);
        if (!rows.length) return null;
        return (
          <section key={layer}>
            <div className="layer">
              <h2>{LAYERS[layer].title}</h2>
              <p>{LAYERS[layer].blurb}</p>
            </div>
            <table>
              <thead>
                <tr><th style={{ width: "26%" }}>Test</th><th>What it measures</th><th style={{ width: "28%" }}>Why it matters</th><th style={{ width: "16%" }}>Equipment</th></tr>
              </thead>
              <tbody>
                {rows.map(({ id, why }) => {
                  const t = TESTS[id];
                  return (
                    <tr key={id}>
                      <td><Link href={`/tests/${id}`}><strong>{t.name}</strong></Link>{sport.squad.includes(id) ? <> <span className="tag" style={{ background: "#ccfbf1", color: "#0f766e" }}>Squad</span></> : null}<div className="muted">File code: <code>{t.code}</code></div></td>
                      <td>{t.measures}</td>
                      <td>{why}</td>
                      <td>{t.equipment.map((e) => <span key={e} className="tag">{e}</span>)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        );
      })}

      <h2>Benchmarks used in reports</h2>
      <p className="muted">Where a measure has groups, the athlete is scored against the group for their sex and age (from date of birth and sex in the CRM). Anyone outside every group gets a baseline: the result is reported and compared with retests, not scored.</p>
      <table>
        <thead><tr><th>Measure</th><th>Group</th><th>On benchmark</th><th>Strength from</th><th>Source</th></tr></thead>
        <tbody>
          {Object.values(sport.benchmarks).flatMap((b) => {
            const lines = b.bands ? [...b.bands.map((x) => ({ ...x })), { group: "everyone else", lo: undefined, hi: undefined, source: "Baseline" }] : [{ group: "all", lo: b.lo, hi: b.hi, source: b.source }];
            return lines.map((x, i) => (
              <tr key={`${b.label}-${i}`}>
                <td>{i === 0 ? b.label : ""}</td>
                <td>{x.group}</td>
                {x.lo === undefined && x.hi === undefined ? (
                  <td colSpan={2} className="muted">No benchmark: baseline ({b.unit}), compared with retests</td>
                ) : (
                  <>
                    <td>{b.better === "lower" ? `≤ ${x.hi} ${b.unit}` : `≥ ${x.lo} ${b.unit}`}</td>
                    <td>{b.better === "lower" ? `≤ ${x.lo} ${b.unit}` : `≥ ${x.hi} ${b.unit}`}</td>
                  </>
                )}
                <td><span className="tag">{x.source}</span></td>
              </tr>
            ));
          })}
          <tr><td>Left–right asymmetry</td><td>all</td><td>&lt; {ASYM_OK}%</td><td>—</td><td><span className="tag">Common practice</span></td></tr>
          {Object.entries(ASYM_BANDS).map(([id, t]) => (
            <tr key={id}><td>{ASYM_METRICS[id]}</td><td>all</td><td>&lt; {t.ok}%</td><td>—</td><td><span className="tag">Provisional</span></td></tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Asymmetry: 15–20% monitor, 20% or more address (hamstring: 5–15% monitor; knee extension: 14–20%; 505: 5–10%, from the research cards); 10–15% is monitored only when the same side was lower at the last test. CMJ landing asymmetry is shown but not scored. Reports also say whether each change since the last test is bigger than the test&apos;s normal variation. Bands come from the research library (Philosophy → Research library); edit them in <code>lib/sports.ts</code>.</p>
    </>
  );
}
