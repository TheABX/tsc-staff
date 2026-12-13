import { notFound } from "next/navigation";
import { LAYERS, SPORTS, TESTS, getSport, type Layer } from "@/lib/sports";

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
                      <td><strong>{t.name}</strong><div className="muted">File code: <code>{t.code}</code></div></td>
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
      <table>
        <thead><tr><th>Measure</th><th>On benchmark</th><th>Strength from</th><th>Source</th></tr></thead>
        <tbody>
          {Object.values(sport.benchmarks).map((b) => (
            <tr key={b.label}>
              <td>{b.label}</td>
              <td>{b.better === "lower" ? `≤ ${b.hi} ${b.unit}` : `≥ ${b.lo} ${b.unit}`}</td>
              <td>{b.better === "lower" ? `≤ ${b.lo} ${b.unit}` : `≥ ${b.hi} ${b.unit}`}</td>
              <td><span className="tag">{b.source}</span></td>
            </tr>
          ))}
          <tr><td>Left–right asymmetry</td><td>&lt; 10%</td><td>—</td><td><span className="tag">Common practice</span></td></tr>
        </tbody>
      </table>
      <p className="muted">Provisional benchmarks will be replaced by TSP&apos;s own percentiles as testing data builds. Edit them in <code>lib/sports.ts</code>.</p>
    </>
  );
}
