"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const SPORTS: [string, string][] = [["sprinting", "Sprinting"], ["middle-distance", "Middle distance"], ["afl", "AFL"], ["hyrox", "Hyrox"]];

/** Makes (or removes) one made-up "Sample Athlete" report per sport, to see how screenings look. */
export default function SampleReports({ hasSamples }: { hasSamples: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function make() {
    setBusy(true);
    const done: string[] = [];
    // Two at a time: each report takes a while because Claude writes the wording.
    const queue = [...SPORTS];
    const work = async () => {
      for (let s = queue.shift(); s; s = queue.shift()) {
        setStatus(`Writing sample reports… done: ${done.join(", ") || "none yet"}`);
        const r = await fetch("/api/samples", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sport: s[0] }) });
        done.push(r.ok ? s[1] : `${s[1]} (failed)`);
        setStatus(`Writing sample reports… done: ${done.join(", ")}`);
      }
    };
    await Promise.all([work(), work()]);
    setStatus(`Sample reports ready: ${done.join(", ")}`);
    setBusy(false);
    router.refresh();
  }

  async function remove() {
    setBusy(true);
    await fetch("/api/samples", { method: "DELETE" });
    setStatus("Sample reports removed.");
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <strong>Sample reports</strong>
      <p className="muted" style={{ margin: "4px 0 10px" }}>One made-up “Sample Athlete” screening per sport, built exactly like a real upload, so you can see how reports look.</p>
      <button className="btn" disabled={busy} onClick={make}>{hasSamples ? "Remake sample reports" : "Make sample reports"}</button>
      {hasSamples ? <button className="chip" style={{ marginLeft: 8 }} disabled={busy} onClick={remove}>Remove samples</button> : null}
      {status ? <p className="muted" style={{ marginTop: 8 }}>{status}</p> : null}
    </div>
  );
}
