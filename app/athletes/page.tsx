import { listAll } from "@/lib/blob";
import { SPORTS } from "@/lib/sports";
import SampleReports from "@/components/SampleReports";
import { SAMPLE_PREFIX } from "@/lib/samples";

export const dynamic = "force-dynamic";

const sportName = (slug: string) => SPORTS.find((s) => s.slug === slug)?.name ?? slug;

export default async function AthletesPage() {
  let blobs: { pathname: string; uploadedAt: Date }[] = [];
  let error = "";
  try {
    blobs = (await listAll("reports/")).filter((b) => b.pathname.endsWith(".pdf"));
  } catch (e: any) {
    error = e.message;
  }

  // reports/<First-Last>/<date>_<sport>.pdf
  // A sample's training program sits beside its report as <date>_<sport>.program.pdf.
  const programs = new Set(blobs.filter((b) => b.pathname.endsWith(".program.pdf")).map((b) => b.pathname));
  blobs = blobs.filter((b) => !b.pathname.endsWith(".program.pdf"));
  const byAthlete = new Map<string, { date: string; sport: string; path: string }[]>();
  for (const b of blobs) {
    const [, folder, file] = b.pathname.split("/");
    const [date, sport] = file.replace(/\.pdf$/, "").split("_");
    const name = folder.replace(/-/g, " ");
    byAthlete.set(name, [...(byAthlete.get(name) ?? []), { date, sport, path: b.pathname }]);
  }
  const names = Array.from(byAthlete.keys()).sort((a, b) => a.localeCompare(b));

  return (
    <>
      <h1>Athletes</h1>
      <p className="lead">Every athlete with a report, newest report first.</p>
      {!error ? <SampleReports hasSamples={blobs.some((b) => b.pathname.startsWith(`reports/${SAMPLE_PREFIX}`))} /> : null}
      {error ? <div className="card">Storage isn&apos;t connected yet ({error}). Connect a Blob store in Vercel, then redeploy.</div> : null}
      {!error && !names.length ? <div className="card">No reports yet. Upload a session to make the first ones.</div> : null}
      {names.length ? (
        <table>
          <thead><tr><th>Athlete</th><th>Latest report</th><th>Earlier reports</th></tr></thead>
          <tbody>
            {names.map((n) => {
              const reps = byAthlete.get(n)!.sort((a, b) => b.date.localeCompare(a.date));
              const [latest, ...rest] = reps;
              const prog = (r: typeof latest) => r.path.replace(/\.pdf$/, ".program.pdf");
              const link = (r: typeof latest) => <>
                <a href={`/api/file?p=${encodeURIComponent(r.path)}`} target="_blank">{r.date} · {sportName(r.sport)} report</a>
                {programs.has(prog(r)) ? <> · <a href={`/api/file?p=${encodeURIComponent(prog(r))}`} target="_blank">program</a></> : null}
              </>;
              const originals = (r: typeof latest) => <a className="muted" style={{ fontSize: 12 }} href={`/athletes/originals?r=${encodeURIComponent(r.path.replace(/\.pdf$/, ".json"))}`}>originals</a>;
              return (
                <tr key={n}>
                  <td><strong>{n}</strong></td>
                  <td>{link(latest)} · {originals(latest)}</td>
                  <td>{rest.length ? rest.map((r, i) => <span key={r.path}>{i ? ", " : ""}{link(r)}</span>) : <span className="muted">—</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
    </>
  );
}
