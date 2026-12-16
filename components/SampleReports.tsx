"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const SPORTS: [string, string][] = [["sprinting", "Sprinting"], ["middle-distance", "Middle distance"], ["afl", "AFL"], ["hyrox", "Hyrox"]];

/** Makes (or removes) one made-up "Sample …" athlete report per sport, to see how screenings look. */
export default function SampleReports({ hasSamples }: { hasSamples: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function make() {
    setBusy(true);
    await fetch("/api/samples", { method: "DELETE" }); // clear old samples first
    const done: string[] = [];
    // Two sports at a time: each report and program takes a while because Claude writes them.
    const queue = [...SPORTS];
    const work = async () => {
      for (let s = queue.shift(); s; s = queue.shift()) {
        setStatus(`Writing samples… done: ${done.join(", ") || "none yet"}`);
        const post = (part: string) => fetch("/api/samples", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sport: s[0], part }) });
        const r = await post("report");
        const p = r.ok ? await post("program") : null;
        done.push(!r.ok ? `${s[1]} (failed)` : p?.ok ? s[1] : `${s[1]} (report only, program failed)`);
        setStatus(`Writing samples… done: ${done.join(", ")}`);
      }
    };
    await Promise.all([work(), work()]);
    setStatus(`Samples ready (report + program each): ${done.join(", ")}`);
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
      <p className="muted" style={{ margin: "4px 0 10px" }}>One made-up athlete per sport (named “Sample …”), each with its test report and a separate training program, built like the real thing. Takes a few minutes.</p>
      <button className="btn" disabled={busy} onClick={make}>{hasSamples ? "Remake sample reports" : "Make sample reports"}</button>
      {hasSamples ? <button className="chip" style={{ marginLeft: 8 }} disabled={busy} onClick={remove}>Remove samples</button> : null}
      {status ? <p className="muted" style={{ marginTop: 8 }}>{status}</p> : null}
    </div>
  );
}
