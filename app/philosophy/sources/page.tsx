import { SOURCES, SPORT_TAGS, stats } from "@/lib/philosophy";
import SourcesTable from "@/components/SourcesTable";

export default function SourcesPage({ searchParams }: { searchParams: { sport?: string } }) {
  const s = stats();
  const fmt = (n: number) => n.toLocaleString("en-AU");
  const sportRows = Object.entries(SPORT_TAGS).map(([k, label]) => {
    const list = SOURCES.filter((x) => x.sports.includes(k));
    return { k, label, n: list.length, a: list.filter((x) => x.evidence === "A").length };
  });
  const types = Object.entries(s.byType).sort((a, b) => b[1] - a[1]);
  return (
    <>
      <h1>Source database</h1>
      <p className="lead">
        Every publication opened for the philosophy, with what was read and what it found. Nothing is listed that wasn&apos;t opened.
      </p>

      <div className="pstats">
        <div className="card"><div className="big">{fmt(s.total)}</div><div className="muted">publications, {s.yearMin}–{s.yearMax} ({s.since2015} since 2015)</div></div>
        <div className="card"><div className="big">{fmt(s.reviews)}</div><div className="muted">meta-analyses and systematic reviews</div></div>
        <div className="card"><div className="big">{fmt(s.studiesPooled)}</div><div className="muted">studies pooled inside those reviews</div></div>
        <div className="card"><div className="big">{fmt(s.participantsPooled)}</div><div className="muted">participants pooled inside those reviews</div></div>
      </div>
      <p className="muted">
        Pooled totals add up what each review reported, so a study that appears in several reviews is counted several times. They show the
        breadth the reviews summarise, not studies read individually.
      </p>

      <h2>Analysis</h2>
      <div className="grid2">
        <table>
          <thead><tr><th>Sport / area</th><th>Sources</th><th>Grade A</th></tr></thead>
          <tbody>
            {sportRows.map((r) => (
              <tr key={r.k}><td>{r.label}</td><td>{r.n}</td><td>{r.a}</td></tr>
            ))}
          </tbody>
        </table>
        <table>
          <thead><tr><th>Type</th><th>Sources</th></tr></thead>
          <tbody>
            {types.map(([t, n]) => <tr key={t}><td>{t}</td><td>{n}</td></tr>)}
            <tr><td><strong>Grade A / B / C</strong></td><td>{s.byEvidence.A ?? 0} / {s.byEvidence.B ?? 0} / {s.byEvidence.C ?? 0}</td></tr>
            <tr><td><strong>Full text / abstract / summary</strong></td><td>{s.byRead["full text"] ?? 0} / {s.byRead.abstract ?? 0} / {s.byRead.summary ?? 0}</td></tr>
          </tbody>
        </table>
      </div>
      <p className="muted">A source can cover more than one sport, so the sport counts add up to more than the total.</p>

      <h2>All sources</h2>
      <SourcesTable sources={SOURCES} sportTags={SPORT_TAGS} initialSport={searchParams.sport ?? ""} />
    </>
  );
}
