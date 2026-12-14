"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { SPORTS, TESTS } from "@/lib/sports";
import { photoTakenAt } from "@/lib/photoTime";
import type { AthleteReview, Override, SessionFile, ShotReview } from "@/lib/pipeline";
import type { ScreenRead } from "@/lib/readShot";

type Kind = "image" | "export" | "csv";
type Status = "ready" | "reading" | "uploading" | "done" | "failed";
interface Item {
  id: string; file: File; kind: Kind; status: Status; note?: string;
  hash?: string; pathname?: string; takenAt?: number; timeFrom?: "photo" | "file"; url?: string; screen?: ScreenRead | null;
}

const kindOf = (name: string): Kind | null =>
  /\.(png|jpe?g)$/i.test(name) ? "image" : /\.(fighttech|json)$/i.test(name) ? "export" : /\.csv$/i.test(name) ? "csv" : null;
const extOf = (name: string) => (name.match(/\.([a-z0-9]+)$/i)?.[1] ?? "bin").toLowerCase();
const typeOf = (name: string) =>
  /\.png$/i.test(name) ? "image/png" : /\.jpe?g$/i.test(name) ? "image/jpeg" : /\.csv$/i.test(name) ? "text/csv" : /\.json$/i.test(name) ? "application/json" : "application/octet-stream";
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
const time = (ms?: number) => (ms ? new Date(ms).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", second: "2-digit" }) : "no time");
const testLabel = (id: string | null, side?: string) => `${id ? TESTS[id]?.name ?? id : "Unknown test"}${side ? ` (${side === "L" ? "left" : "right"})` : ""}`;
const post = async (url: string, body: unknown) => {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `${url} failed (${r.status})`);
  return d;
};

// Collect files from a dropped folder (or loose files) on a computer.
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
  const entries = Array.from(e.dataTransfer.items).map((i) => (i as any).webkitGetAsEntry?.()).filter(Boolean);
  if (entries.length) for (const en of entries) await walk(en);
  else out.push(...Array.from(e.dataTransfer.files));
  return out;
}

export default function UploadPage() {
  const [sport, setSport] = useState(SPORTS[0].slug);
  const [day, setDay] = useState(() => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); });
  const [items, setItems] = useState<Item[]>([]);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [stage, setStage] = useState("");
  const [sessionId] = useState(() => `${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 8)}`);
  const [review, setReview] = useState<{ athletes: AthleteReview[]; shots: ShotReview[]; log: string[] } | null>(null);
  const [fixes, setFixes] = useState<Record<string, Override>>({});
  const [skip, setSkip] = useState<Record<string, boolean>>({});
  const [reports, setReports] = useState<Record<string, { status: string; pdf?: string }>>({});
  const photos = useRef<HTMLInputElement>(null);
  const exportFile = useRef<HTMLInputElement>(null);
  const folder = useRef<HTMLInputElement>(null);

  useEffect(() => () => items.forEach((i) => i.url && URL.revokeObjectURL(i.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (id: string, p: Partial<Item>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)));

  function add(fs: File[]) {
    setReview(null);
    setReports({});
    setItems((xs) => {
      const have = new Set(xs.map((x) => x.id));
      const next = [...xs];
      for (const f of fs) {
        const kind = kindOf(f.name);
        const id = `${f.name}|${f.size}|${f.lastModified}`;
        if (!kind || f.name.startsWith(".") || have.has(id)) continue;
        have.add(id);
        next.push({ id, file: f, kind, status: "ready", url: kind === "image" ? URL.createObjectURL(f) : undefined });
      }
      return next;
    });
  }

  const counts = useMemo(() => ({
    images: items.filter((i) => i.kind === "image").length,
    exports: items.filter((i) => i.kind === "export").length,
    csv: items.filter((i) => i.kind === "csv").length,
    done: items.filter((i) => i.status === "done").length,
    failed: items.filter((i) => i.status === "failed").length,
  }), [items]);
  const allUploaded = items.length > 0 && counts.done === items.length;

  /** Upload everything not already stored. Safe to press again after a drop-out: stored files are skipped. */
  async function uploadAll() {
    setBusy(true);
    setError("");
    try {
      // 1. Fingerprint each file (the stored name is its fingerprint, so a file is never stored twice)
      //    and read when each screenshot was taken.
      const ready: Item[] = [];
      for (const it of items) {
        if (it.hash) { ready.push(it); continue; }
        patch(it.id, { status: "reading" });
        const bytes = await it.file.arrayBuffer();
        const hash = hex(await crypto.subtle.digest("SHA-256", bytes));
        const t = it.kind === "image" ? await photoTakenAt(bytes, it.file.lastModified) : null;
        const p: Partial<Item> = { hash, pathname: `uploads/files/${hash}.${extOf(it.file.name)}`, takenAt: t?.at, timeFrom: t?.from };
        patch(it.id, p);
        ready.push({ ...it, ...p });
      }

      // 2. Ask storage what it already has at the right size.
      const check = async (list: Item[]) => {
        const sizes: Record<string, number | null> = {};
        for (let i = 0; i < list.length; i += 400) Object.assign(sizes, (await post("/api/check", { paths: list.slice(i, i + 400).map((x) => x.pathname) })).sizes);
        return sizes;
      };
      const before = await check(ready);
      const todo = ready.filter((it) => before[it.pathname!] !== it.file.size);
      ready.filter((it) => !todo.includes(it)).forEach((it) => patch(it.id, { status: "done", note: "already uploaded" }));

      // 3. Send the rest, 3 at a time, each tried up to 3 times.
      const queue = [...todo];
      const worker = async () => {
        while (queue.length) {
          const it = queue.shift()!;
          patch(it.id, { status: "uploading", note: undefined });
          let ok = false;
          for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
            try {
              await upload(it.pathname!, it.file, { access: "private", handleUploadUrl: "/api/blob-upload", contentType: typeOf(it.file.name) });
              ok = true;
            } catch (e: any) {
              if (attempt === 3) patch(it.id, { status: "failed", note: e.message });
              else await new Promise((r) => setTimeout(r, 1500 * attempt));
            }
          }
          if (ok) patch(it.id, { status: "uploading", note: "checking" });
        }
      };
      await Promise.all([worker(), worker(), worker()]);

      // 4. Confirm every file is stored at its full size before calling it done.
      const after = todo.length ? await check(todo) : {};
      for (const it of todo) {
        const size = after[it.pathname!];
        if (size === it.file.size) patch(it.id, { status: "done", note: undefined });
        else patch(it.id, { status: "failed", note: size == null ? "not stored" : `only ${size} of ${it.file.size} bytes arrived` });
      }
      const failed = todo.filter((it) => after[it.pathname!] !== it.file.size).length;
      if (failed) setError(`${failed} file${failed > 1 ? "s" : ""} didn't upload. Press Upload again and only those will be sent.`);
      else await analyse(await readScreens(ready.map((it) => ({ ...it, status: "done" as Status }))), {});
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  /** Has each screenshot read: whose profile, which exercise and the clock on screen. Cached on the server. */
  async function readScreens(list: Item[]): Promise<Item[]> {
    const todo = list.filter((i) => i.kind === "image" && i.screen === undefined);
    let done = 0, noKey = false;
    const out = new Map<string, ScreenRead | null>();
    const queue = [...todo];
    const worker = async () => {
      while (queue.length && !noKey) {
        const it = queue.shift()!;
        setStage(`Reading screenshots ${done + 1} of ${todo.length}…`);
        const r = await fetch("/api/read-shot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pathname: it.pathname }) });
        if (r.status === 503) { noKey = true; break; }
        const d = await r.json().catch(() => ({}));
        out.set(it.id, r.ok ? d.read ?? null : null);
        patch(it.id, { screen: r.ok ? d.read ?? null : null });
        done++;
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    setStage(noKey ? "Screenshots matched by time only (add the Anthropic key in Vercel to read them)." : "");
    return list.map((i) => (out.has(i.id) ? { ...i, screen: out.get(i.id) } : i));
  }

  const sessionFiles = (list: Item[]): SessionFile[] =>
    list.filter((i) => i.pathname).map((i) => ({ pathname: i.pathname!, name: i.file.name, size: i.file.size, takenAt: i.takenAt, timeFrom: i.timeFrom, screen: i.screen }));

  async function analyse(list: Item[], fx: Record<string, Override>, exclude: string[] = []) {
    const d = await post("/api/session", { sessionId, sport, files: sessionFiles(list), options: { tzOffsetMin: new Date().getTimezoneOffset(), overrides: fx, exclude, sessionDate: day } });
    setReview({ athletes: d.review, shots: d.shots, log: d.log });
    return d as { athletes: string[] };
  }

  async function makeReports() {
    setBusy(true);
    setError("");
    try {
      const exclude = Object.keys(skip).filter((k) => skip[k]);
      const d = await analyse(items, fixes, exclude);
      for (const key of d.athletes) {
        setReports((r) => ({ ...r, [key]: { status: "Working…" } }));
        try {
          const res = await post("/api/process", { sessionId, athleteKey: key });
          setReports((r) => ({ ...r, [key]: { status: res.writtenBy === "claude" ? "Done" : "Done (rule-based wording)", pdf: res.pdf } }));
        } catch (e: any) {
          setReports((r) => ({ ...r, [key]: { status: `Failed: ${e.message}` } }));
        }
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function applyFix(pathname: string, o: Override | null) {
    const next = { ...fixes };
    if (o) next[pathname] = o; else delete next[pathname];
    setFixes(next);
    try { await analyse(items, next); } catch (e: any) { setError(e.message); }
  }

  const sportDef = SPORTS.find((s) => s.slug === sport)!;
  const urlFor = (pathname: string) => items.find((i) => i.pathname === pathname)?.url;
  const athleteNames = review?.athletes.map((a) => a.name) ?? [];
  const unmatched = review?.shots.filter((s) => s.how === "unmatched") ?? [];
  const guessedTimes = items.filter((i) => i.kind === "image" && i.timeFrom === "file" && !i.screen?.athlete).length;

  return (
    <>
      <h1>Upload results</h1>
      <p className="lead">Add the session&apos;s screenshots and the Fight Tech export, straight from your phone. The site reads each screenshot (athlete, exercise, time) and matches it to the export, so there&apos;s no renaming. Everything you upload is kept for good.</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <label><strong>Sport</strong>{" "}
          <select value={sport} onChange={(e) => setSport(e.target.value)} disabled={busy}>
            {SPORTS.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </label>{" "}
        <label style={{ marginLeft: 12 }}><strong>Session date</strong>{" "}
          <input type="date" value={day} onChange={(e) => setDay(e.target.value)} disabled={busy} />
        </label>
        <p className="muted" style={{ margin: "8px 0 0", fontSize: 13 }}>The Fight Tech export holds everything ever recorded; only this day&apos;s trials are used.</p>
      </div>

      <div className={`drop${over ? " over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={async (e) => { e.preventDefault(); setOver(false); add(await filesFromDrop(e)); }}>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn" type="button" onClick={() => photos.current?.click()} disabled={busy}>1. Add screenshots</button>
          <button className="btn" type="button" onClick={() => exportFile.current?.click()} disabled={busy}>2. Add Fight Tech export</button>
        </div>
        <p className="muted" style={{ margin: "12px 0 0" }}>
          On a computer you can also drag a folder here or <a href="#" onClick={(e) => { e.preventDefault(); folder.current?.click(); }}>choose a folder</a>.
        </p>
        <input ref={photos} type="file" accept="image/png,image/jpeg,image/*" multiple hidden onChange={(e) => { add(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
        <input ref={exportFile} type="file" multiple hidden onChange={(e) => { add(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
        <input ref={folder} type="file" multiple hidden
          // @ts-expect-error folder picking is supported by all modern desktop browsers
          webkitdirectory="" onChange={(e) => { add(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
        {items.length ? (
          <p style={{ margin: "12px 0 0" }}>
            <strong>{counts.images}</strong> screenshots · <strong>{counts.exports}</strong> export{counts.exports === 1 ? "" : "s"}{counts.csv ? <> · <strong>{counts.csv}</strong> results sheet</> : null}
            {!counts.exports ? <span style={{ color: "#b45309" }}> · add the Fight Tech export so screenshots can be matched</span> : null}
          </p>
        ) : null}
      </div>

      {items.length ? (
        <>
          <p style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <button className="btn" onClick={uploadAll} disabled={busy || allUploaded}>
              {busy && !review ? "Uploading…" : counts.failed ? `Upload the ${counts.failed} missing again` : allUploaded ? "All uploaded" : "Upload"}
            </button>
            <span><strong>{counts.done} of {items.length}</strong> uploaded{counts.failed ? <span style={{ color: "#b91c1c" }}> · {counts.failed} failed</span> : null}</span>
            {!busy ? <button className="btn ghost" type="button" onClick={() => { setItems([]); setReview(null); setFixes({}); setSkip({}); setReports({}); setError(""); }}>Clear list</button> : null}
          </p>
          {stage ? <p className="muted">{stage}</p> : null}
          {error ? <div className="card" style={{ borderColor: "#fca5a5", background: "#fef2f2", marginBottom: 12 }}>{error}</div> : null}
          <details open={!allUploaded} className="card" style={{ padding: 12 }}>
            <summary style={{ cursor: "pointer" }}><strong>Files</strong> <span className="muted">(tick = stored safely)</span></summary>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 8, marginTop: 10 }}>
              {items.map((i) => (
                <div key={i.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, border: "1px solid var(--line)", borderRadius: 8, padding: 6, background: i.status === "failed" ? "#fef2f2" : "#fff" }}>
                  {i.url ? <img src={i.url} alt="" style={{ width: 28, height: 50, objectFit: "cover", borderRadius: 4 }} /> : <span style={{ width: 28, textAlign: "center" }}>📄</span>}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.file.name}</div>
                    <div className="muted">{i.kind === "image" ? time(i.takenAt) : i.kind === "export" ? "export" : "sheet"}{i.note ? ` · ${i.note}` : ""}</div>
                  </div>
                  <span style={{ fontSize: 16 }} title={i.status}>{i.status === "done" ? "✅" : i.status === "failed" ? "❌" : i.status === "ready" ? "⏳" : "🔄"}</span>
                </div>
              ))}
            </div>
          </details>
        </>
      ) : null}

      {review ? (
        <>
          <h2>Check before making reports</h2>
          {guessedTimes ? <div className="card" style={{ marginBottom: 12, background: "#fffbeb", borderColor: "#fcd34d" }}>{guessedTimes} screenshot{guessedTimes > 1 ? "s" : ""} couldn&apos;t be read and had no time saved in the photo, so the file date was used. Check those matches below.</div> : null}
          <div style={{ overflowX: "auto" }}><table style={{ minWidth: 560 }}>
            <thead><tr><th>Report</th><th>Athlete</th><th>Tests in export</th><th>Screenshots</th><th>Missing screenshots</th><th>PDF</th></tr></thead>
            <tbody>
              {review.athletes.map((a) => (
                <tr key={a.key}>
                  <td><input type="checkbox" checked={!skip[a.key]} disabled={busy} onChange={(e) => setSkip((s) => ({ ...s, [a.key]: !e.target.checked }))} /></td>
                  <td><strong>{a.name}</strong><div className="muted">{a.trials} trials · {a.metrics} results</div></td>
                  <td>{a.tests.length ? a.tests.join(", ") : <span className="muted">—</span>}</td>
                  <td>{a.screenshots}</td>
                  <td>{a.missing.length ? <span style={{ color: "#b91c1c" }}>❌ {a.missing.join(", ")}</span> : a.tests.length ? "✅ none" : <span className="muted">—</span>}</td>
                  <td>{reports[a.key]?.pdf ? <a href={reports[a.key].pdf} target="_blank">Open</a> : reports[a.key]?.status ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <p className="muted" style={{ fontSize: 13 }}>Untick anyone who shouldn&apos;t get a report (test profiles, warm-up trials). Missing screenshots don&apos;t stop a report; it just won&apos;t have that picture.</p>

          <h2>Screenshots {unmatched.length ? <span style={{ color: "#b91c1c", fontSize: 15 }}>· {unmatched.length} not matched</span> : <span style={{ color: "#15803d", fontSize: 15 }}>· all matched</span>}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 10 }}>
            {[...review.shots].sort((a, b) => Number(b.how === "unmatched") - Number(a.how === "unmatched") || (a.takenAt ?? 0) - (b.takenAt ?? 0)).map((s) => (
              <ShotCard key={s.pathname} shot={s} url={urlFor(s.pathname)} athletes={athleteNames} tests={sportDef.tests.map((t) => t.id)} busy={busy}
                onFix={(o) => applyFix(s.pathname, o)} fixed={!!fixes[s.pathname]} />
            ))}
          </div>

          <p style={{ marginTop: 18 }}>
            <button className="btn" onClick={makeReports} disabled={busy}>{busy ? "Working…" : `Make reports for ${review.athletes.filter((a) => !skip[a.key]).length} athletes`}</button>
          </p>
          <div className="log">{review.log.join("\n")}</div>
        </>
      ) : null}

      <h2>How to run a session</h2>
      <div className="card">
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>Select the athlete&apos;s profile in Fight Tech before they start.</li>
          <li>Screenshot each result with the athlete&apos;s name and the exercise showing at the top (the site reads them). Blank screens are skipped.</li>
          <li>After the session, export the Fight Tech data and save it to Files.</li>
          <li>Here: add the screenshots and the export, press Upload, check the list, make reports.</li>
        </ol>
        <p className="muted" style={{ marginBottom: 0 }}>Optional: naming a screenshot <code>First-Last_CODE_1.png</code> (e.g. <code>Sam-Carter_SOL-L_1.png</code>) overrides the time match.</p>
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

function ShotCard({ shot, url, athletes, tests, busy, onFix, fixed }: {
  shot: ShotReview; url?: string; athletes: string[]; tests: string[]; busy: boolean; fixed: boolean; onFix: (o: Override | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [athlete, setAthlete] = useState(shot.athlete ?? athletes[0] ?? "");
  const [test, setTest] = useState(`${shot.testId ?? tests[0]}|${shot.side ?? ""}`);
  const bad = shot.how === "unmatched";
  const options = tests.flatMap((id) => (["slcmj", "soleus", "hamstring", "grip", "knee_ext"].includes(id) ? [`${id}|L`, `${id}|R`] : [`${id}|`]));
  return (
    <div className="card" style={{ padding: 8, fontSize: 12, borderColor: bad ? "#fca5a5" : undefined, background: bad ? "#fef2f2" : shot.how === "ignored" ? "#f3f4f6" : undefined }}>
      {url ? <img src={url} alt="" style={{ width: "100%", height: 150, objectFit: "contain", background: "#f3f4f6", borderRadius: 6 }} /> : null}
      <div style={{ marginTop: 6 }}><strong>{shot.how === "ignored" ? "Left out" : shot.athlete ?? "Not matched"}</strong></div>
      {shot.athlete ? <div>{testLabel(shot.testId, shot.side)}</div> : null}
      <div className="muted">{time(shot.takenAt)} · {shot.how === "screen" ? "read from screen" : shot.how === "time" ? "matched by time" : shot.how === "name" ? "matched by name" : shot.how === "manual" ? "set by you" : shot.reason ?? ""}</div>
      {shot.reason && shot.how !== "unmatched" ? <div style={{ color: "#b45309" }}>{shot.reason}</div> : null}
      {editing ? (
        <div style={{ display: "grid", gap: 4, marginTop: 6 }}>
          <select value={athlete} onChange={(e) => setAthlete(e.target.value)}>{athletes.map((a) => <option key={a}>{a}</option>)}</select>
          <select value={test} onChange={(e) => setTest(e.target.value)}>{options.map((o) => { const [id, side] = o.split("|"); return <option key={o} value={o}>{testLabel(id, side)}</option>; })}</select>
          <div style={{ display: "flex", gap: 4 }}>
            <button className="btn" style={{ padding: "4px 8px" }} disabled={busy || !athlete} onClick={() => { const [id, side] = test.split("|"); onFix({ athlete, testId: id, side: (side || undefined) as any }); setEditing(false); }}>Save</button>
            <button className="btn ghost" style={{ padding: "4px 8px" }} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
          <button className="btn ghost" style={{ padding: "3px 8px", fontSize: 12 }} disabled={busy} onClick={() => setEditing(true)}>Change</button>
          {shot.how !== "ignored" ? <button className="btn ghost" style={{ padding: "3px 8px", fontSize: 12 }} disabled={busy} onClick={() => onFix("ignore")}>Leave out</button> : null}
          {fixed ? <button className="btn ghost" style={{ padding: "3px 8px", fontSize: 12 }} disabled={busy} onClick={() => onFix(null)}>Undo</button> : null}
        </div>
      )}
    </div>
  );
}
