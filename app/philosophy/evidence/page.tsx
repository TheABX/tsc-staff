import Link from "next/link";
import { PageHeader, Panel } from "@/components/ui";
import { LEVELS, NEEDS_REVIEW, evidenceIndex } from "@/lib/evidence";

export const metadata = { title: "Philosophy · Evidence strength" };

const TONE: Record<string, string> = { strong: "good", moderate: "info", emerging: "warn", contested: "bad", practice: "neutral" };

/** How strong the evidence is behind each part of the philosophy, read from its "Confidence" labels (lib/evidence.ts). */
export default function EvidencePage() {
  const { pages, claims } = evidenceIndex();
  const weak = claims.filter((c) => NEEDS_REVIEW.includes(c.level));
  return (
    <>
      <PageHeader back={{ href: "/philosophy", label: "Philosophy" }} title="Evidence strength"
        sub="Read automatically from the Confidence labels on each philosophy page. Programs that lean on emerging, contested or practice-level guidance list it under “What to check” for coach review." />
      <Panel title="By page">
        <table className="tbl">
          <thead><tr><th>Page</th>{LEVELS.map((l) => <th key={l} style={{ textTransform: "capitalize" }}>{l}</th>)}<th>Total</th></tr></thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p.slug}>
                <td><Link href={p.slug === "overview" ? "/philosophy" : `/philosophy/${p.slug}`}>{p.title}</Link></td>
                {LEVELS.map((l) => <td key={l}>{p.counts[l] || ""}</td>)}
                <td><strong>{p.claims.length || "–"}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted" style={{ fontSize: 13 }}>Strong: consensus, meta-analyses or several good trials. Moderate: some good trials or consistent cohorts. Emerging: early or small studies. Contested: studies disagree. Practice: coaching judgement.</p>
      </Panel>
      <Panel title={`Needs a coach's eye (${weak.length})`}>
        <p className="muted">Guidance resting on emerging, contested or practice-level evidence. Fine to use, but don&apos;t present it as proven.</p>
        <table className="tbl">
          <thead><tr><th>Page</th><th>Point</th><th>Level</th><th>Note</th></tr></thead>
          <tbody>
            {weak.map((c, i) => (
              <tr key={i}>
                <td>{pages.find((p) => p.slug === c.page)?.title}</td>
                <td>{c.point || c.section}</td>
                <td><span className={`badge ${TONE[c.level]}`}>{c.level}</span></td>
                <td className="muted" style={{ fontSize: 13 }}>{c.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
