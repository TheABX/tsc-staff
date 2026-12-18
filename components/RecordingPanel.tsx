"use client";

import { useCallback, useEffect, useState } from "react";
import type { Reel } from "@/lib/reel";
import type { Recording } from "@/lib/recordings";

const STATUS: Record<string, string> = {
  approved: "Approved: waiting in the recording app.",
  uploading: "Uploading from the recording app…",
  uploaded: "Uploaded. Processing will start in a moment…",
  processing: "Processing: transcribing your video and placing the overlays (a minute or two)…",
  ready: "Recorded and processed. The overlays are on the timeline below.",
  error: "Processing failed",
};

/** Sends the transcript to the iPhone recording app and shows how the recording is going. */
export default function RecordingPanel({ reelId, onReady }: { reelId: string; onReady: (r: Reel) => void }) {
  const [rec, setRec] = useState<Recording | null>(null);
  const [changed, setChanged] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const call = useCallback(async (action: string) => {
    const res = await fetch(`/api/studio/reels/${reelId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.error ?? `Error ${res.status}`);
    setRec(j.recording); setChanged(j.script_changed);
    return j.recording as Recording | null;
  }, [reelId]);

  useEffect(() => { setRec(null); setErr(""); call("recording").catch((e) => setErr(e.message)); }, [call]);

  // While the app uploads or the server processes, check every 8 seconds; load the finished reel when it's ready.
  const live = rec && ["uploading", "uploaded", "processing"].includes(rec.status);
  useEffect(() => {
    if (!live) return;
    const t = setInterval(async () => {
      try {
        const x = await call("recording");
        if (x?.status === "ready") {
          const res = await fetch(`/api/studio/reels/${reelId}`);
          if (res.ok) onReady(await res.json());
        }
      } catch { /* try again next tick */ }
    }, 8000);
    return () => clearInterval(t);
  }, [live, call, reelId, onReady]);

  async function act(action: string) {
    setBusy(true); setErr("");
    try { await call(action); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }

  return (
    <div className="stack" style={{ gap: 6, padding: "10px 12px", border: "1px solid var(--line, #e3e6ea)", borderRadius: 10 }}>
      <strong>Record in the recording app</strong>
      {!rec && <p className="muted" style={{ margin: 0 }}>Approve the transcript and it appears in the recording app on your iPhone. When you approve a take there, the video comes back here and the overlays are placed automatically.</p>}
      {rec && <p className={rec.status === "error" ? "errmsg" : rec.status === "ready" ? "okmsg" : "muted"} style={{ margin: 0 }}>{STATUS[rec.status] ?? rec.status}{rec.status === "error" && rec.error ? `: ${rec.error}` : ""}</p>}
      {rec && changed && !live && <p className="muted" style={{ margin: 0 }}>The transcript changed since it was approved. Approve it again to update the recording app.</p>}
      <div className="row">
        {(!rec || changed || rec.status === "error" || rec.status === "ready") && !live &&
          <button className="btn sm" disabled={busy} onClick={() => act("approve-recording")}>{rec ? "Approve again for recording" : "Approve for recording"}</button>}
        {rec && !live && <button className="btn sm ghost" disabled={busy} onClick={() => act("withdraw-recording")}>Remove from the app</button>}
      </div>
      {err && <p className="errmsg" style={{ margin: 0 }}>{err}</p>}
    </div>
  );
}
