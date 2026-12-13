"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { SPORTS, TESTS } from "@/lib/sports";

type Found = { key: string; name: string; metrics: number; screenshots: number; status?: string; pdf?: string };

const typeOf = (name: string) =>
  /\.png$/i.test(name) ? "image/png" : /\.jpe?g$/i.test(name) ? "image/jpeg" : /\.csv$/i.test(name) ? "text/csv" : /\.json$/i.test(name) ? "application/json" : "application/octet-stream";
const wanted = (name: string) => /\.(png|jpe?g|csv|json|fighttech)$/i.test(name) && !name.startsWith(".");

// Collect files from a dropped folder (or loose files).
async function filesFromDrop(e: React.DragEvent): Promise<File[]> {
  const out: File[] = [];
  const walk = async (entry: any): Promise<void> => {
    if (entry.isFile) out.push(await new Promise<File>((res, rej) => entry.file(res, rej)));
    else if (entry.isDirectory) {
      const reader = entry.createReader();
      let batch: any[];
      do {
        batch = await new Promise<any[]>((res, rej) => reader.readEntries(res, rej));
        for (const child of batch) await walk(child);
      } while (batch.length);
    }
  };
  const items = Array.from(e.dataTransfer.items);
  const entries = items.map((i) => (i as any).webkitGetAsEntry?.()).filter(Boolean);
  if (entries.length) for (const en of entries) await walk(en);
  else out.push(...Array.from(e.dataTransfer.files));
  return out;
}

export default function UploadPage() {
  const [sport, setSport] = useState(SPORTS[0].slug);
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [found, setFound] = useState<Found[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const add = (fs: File[]) => setFiles(fs.filter((f) => wanted(f.name)));
  const say = (m: string) => setLog((l) => [...l, m]);

  async function run() {
    setBusy(true);
    setLog([]);
    setFound([]);
    const sessionId = `${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      say(`Uploading ${files.length} files…`);
      const uploaded: { pathname: string; name: string }[] = [];
      let done = 0;
      const queue = [...files];
      const worker = async () => {
        while (queue.length) {
          const f = queue.shift()!;
          const r = await upload(`uploads/${sessionId}/${f.name}`, f, { access: "private", handleUploadUrl: "/api/blob-upload", contentType: typeOf(f.name) });
          uploaded.push({ pathname: r.pathname, name: f.name });
          done++;
          if (done % 5 === 0 || done === files.length) say(`  ${done}/${files.length} uploaded`);
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);

      say("Reading the session…");
      const res = await fetch("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId, sport, files: uploaded }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Session failed");
      (data.log as string[]).forEach(say);
      const list: Found[] = data.athletes;
      if (!list.length) throw new Error("No athletes found. Check the backup file and the screenshot names.");
      setFound(list);
      say(`Found ${list.length} athletes. Making reports…`);

      for (const a of list) {
        setFound((fs) => fs.map((x) => (x.key === a.key ? { ...x, status: "Working…" } : x)));
        const r = await fetch("/api/process", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId, athleteKey: a.key }) });
        const d = await r.json().catch(() => ({}));
        setFound((fs) => fs.map((x) => (x.key === a.key ? { ...x, status: r.ok ? (d.writtenBy === "claude" ? "Done" : "Done (rule-based wording)") : `Failed: ${d.error ?? r.status}`, pdf: d.pdf } : x)));
      }
      say("Finished. Reports are on the Athletes page.");
    } catch (e: any) {
      say(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  const tests = SPORTS.find((s) => s.slug === sport)!.tests.map((t) => TESTS[t.id]);

  return (
    <>
      <h1>Upload results</h1>
      <p className="lead">Drop in one session folder: the Fight Tech backup file, the screenshots, and the manual results sheet if you used one. Each athlete gets a PDF.</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <label><strong>Sport</strong>{" "}
          <select value={sport} onChange={(e) => setSport(e.target.value)} disabled={busy}>
            {SPORTS.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </label>
      </div>

      <div
        className={`drop${over ? " over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={async (e) => { e.preventDefault(); setOver(false); add(await filesFromDrop(e)); }}
      >
        <p style={{ margin: "0 0 10px" }}><strong>Drag the session folder here</strong></p>
        <button className="btn ghost" type="button" onClick={() => input.current?.click()} disabled={busy}>Or choose a folder</button>
        <input ref={input} type="file" multiple hidden
          // @ts-expect-error folder picking is supported by all modern browsers
          webkitdirectory=""
          onChange={(e) => add(Array.from(e.target.files ?? []))} />
        {files.length ? (
          <p className="muted" style={{ marginTop: 12 }}>
            {files.length} files ready: {files.filter((f) => /\.(fighttech|json)$/i.test(f.name)).length} backup,{" "}
            {files.filter((f) => /\.csv$/i.test(f.name)).length} sheet, {files.filter((f) => /\.(png|jpe?g)$/i.test(f.name)).length} screenshots
          </p>
        ) : null}
      </div>

      <p style={{ marginTop: 16 }}>
        <button className="btn" onClick={run} disabled={busy || !files.length}>{busy ? "Working…" : "Make reports"}</button>
      </p>

      {found.length ? (
        <table style={{ marginTop: 10 }}>
          <thead><tr><th>Athlete</th><th>Results</th><th>Screenshots</th><th>Status</th><th>PDF</th></tr></thead>
          <tbody>
            {found.map((a) => (
              <tr key={a.key}>
                <td>{a.name}</td><td>{a.metrics}</td><td>{a.screenshots}</td><td>{a.status ?? "Waiting"}</td>
                <td>{a.pdf ? <a href={a.pdf} target="_blank">Open</a> : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {log.length ? <div className="log" style={{ marginTop: 14 }}>{log.join("\n")}</div> : null}

      <h2>Naming the screenshots</h2>
      <div className="card">
        <p style={{ marginTop: 0 }}>Name each screenshot <code>First-Last_CODE_number.png</code>. Add <code>-L</code> or <code>-R</code> for one side.</p>
        <p className="muted">Examples: <code>Sam-Carter_CMJ_1.png</code>, <code>Sam-Carter_SOL-L_1.png</code>, <code>Sam-Carter_SLCMJ-R_2.png</code></p>
        <p className="muted" style={{ marginBottom: 6 }}>Codes for this sport:</p>
        {tests.map((t) => <span key={t.id} className="tag" title={t.name}><code>{t.code}</code> {t.name}</span>)}
      </div>

      <h2>Manual results sheet (optional)</h2>
      <div className="card">
        <p style={{ marginTop: 0 }}>For timing gates, grip strength and the movement screen, add a CSV with the columns <code>athlete, metric, value</code>.</p>
        <p className="muted">Common metrics: <code>sprint_10</code>, <code>sprint_20</code>, <code>sprint_30</code>, <code>fly_20</code> (seconds), <code>grip_L</code>, <code>grip_R</code> (kg), <code>body_mass</code> (kg), <code>movement_score</code>.</p>
        <a className="btn ghost" href="/manual-template.csv" download>Download template</a>
      </div>
    </>
  );
}
