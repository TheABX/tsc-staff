import { readBlob } from "@/lib/blob";
import { TESTS } from "@/lib/sports";
import type { Screenshot } from "@/lib/parse";
import type { SessionFile } from "@/lib/pipeline";

export const dynamic = "force-dynamic";

const file = (p: string) => `/api/file?p=${encodeURIComponent(p)}`;

// The original screenshots and export behind one report, kept in storage for good.
export default async function Originals({ searchParams }: { searchParams: { r?: string } }) {
  const r = searchParams.r ?? "";
  if (!/^reports\/[A-Za-z0-9-]+\/[0-9-]+_[a-z-]+\.json$/.test(r)) return <p>Not found.</p>;
  let rep: { name: string; sport: string; date: string; sessionId?: string; screenshots?: Screenshot[] };
  try {
    rep = JSON.parse((await readBlob(r)).toString("utf8"));
  } catch {
    return <p>This report has no saved originals (it was made before originals were kept).</p>;
  }
  let others: SessionFile[] = [];
  if (rep.sessionId && /^[a-z0-9-]+$/i.test(rep.sessionId)) {
    try {
      const s = JSON.parse((await readBlob(`sessions/${rep.sessionId}.json`)).toString("utf8"));
      others = (s.files as SessionFile[]).filter((f) => !/\.(png|jpe?g)$/i.test(f.name));
    } catch { /* session record missing */ }
  }
  const shots = rep.screenshots ?? [];
  return (
    <>
      <h1>{rep.name}: originals</h1>
      <p className="lead">{rep.sport} · {rep.date} · the files this report was made from. Tap one to open or save it.</p>
      {others.length ? (
        <div className="card" style={{ marginBottom: 16 }}>
          <strong>Session files</strong>
          <ul style={{ margin: "6px 0 0" }}>{others.map((f) => <li key={f.pathname}><a href={file(f.pathname)} download={f.name}>{f.name}</a></li>)}</ul>
        </div>
      ) : null}
      {!shots.length ? <div className="card">No screenshots for this report.</div> : null}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 10 }}>
        {shots.map((s) => (
          <a key={s.pathname} href={file(s.pathname)} target="_blank" className="card" style={{ padding: 8, fontSize: 12, textDecoration: "none", color: "inherit" }}>
            <img src={file(s.pathname)} alt="" style={{ width: "100%", height: 200, objectFit: "contain", background: "#f3f4f6", borderRadius: 6 }} />
            <div style={{ marginTop: 6 }}><strong>{s.testId ? TESTS[s.testId]?.name ?? s.testId : "Unknown test"}{s.side ? ` (${s.side === "L" ? "left" : "right"})` : ""}</strong></div>
            <div className="muted">{s.name}</div>
          </a>
        ))}
      </div>
    </>
  );
}
