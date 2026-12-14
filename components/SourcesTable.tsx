"use client";
import { useEffect, useMemo, useState } from "react";

interface Source {
  id: string;
  label: string;
  authors: string | null;
  year: number | null;
  title: string | null;
  journal: string | null;
  type: string | null;
  url: string | null;
  doi: string | null;
  read: string;
  studies_pooled: number | null;
  participants_pooled: number | null;
  evidence: string;
  key_findings: string;
  sports: string[];
  topics: string[];
  note?: string;
}

const GRADE_TEXT: Record<string, string> = {
  A: "A: position stand, consensus, guideline, meta-analysis or systematic review",
  B: "B: randomised trial or large cohort",
  C: "C: smaller study, cross-sectional data or narrative review",
};

export default function SourcesTable({
  sources,
  sportTags,
  initialSport,
}: {
  sources: Source[];
  sportTags: Record<string, string>;
  initialSport: string;
}) {
  const [sport, setSport] = useState(initialSport);
  const [grade, setGrade] = useState("");
  const [type, setType] = useState("");
  const [read, setRead] = useState("");
  const [q, setQ] = useState("");
  const [hash, setHash] = useState("");

  // A link to /philosophy/sources#id shows that source even when filters would hide it.
  useEffect(() => {
    const go = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      setHash(h);
      if (h) setTimeout(() => document.getElementById(h)?.scrollIntoView({ block: "center" }), 50);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);

  const types = useMemo(() => Array.from(new Set(sources.map((s) => s.type ?? "other"))).sort(), [sources]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return sources
      .filter((s) => s.id === hash || (
        (!sport || s.sports.includes(sport)) &&
        (!grade || s.evidence === grade) &&
        (!type || (s.type ?? "other") === type) &&
        (!read || s.read === read) &&
        (!needle || [s.label, s.authors, s.title, s.journal, s.key_findings, s.topics.join(" ")].join(" ").toLowerCase().includes(needle))
      ))
      .sort((a, b) => (a.evidence + a.label).localeCompare(b.evidence + b.label));
  }, [sources, sport, grade, type, read, q, hash]);

  const reset = () => { setSport(""); setGrade(""); setType(""); setRead(""); setQ(""); };

  return (
    <>
      <div className="filters">
        <input placeholder="Search title, author, finding…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={sport} onChange={(e) => setSport(e.target.value)}>
          <option value="">All sports and areas</option>
          {Object.entries(sportTags).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">All grades</option>
          {["A", "B", "C"].map((g) => <option key={g} value={g}>Grade {g}</option>)}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={read} onChange={(e) => setRead(e.target.value)}>
          <option value="">Any read level</option>
          <option value="full text">Full text</option>
          <option value="abstract">Abstract</option>
          <option value="summary">Summary</option>
        </select>
        <button type="button" onClick={reset}>Clear</button>
      </div>
      <p className="muted">Showing {shown.length} of {sources.length}. Sorted by grade, then name.</p>

      <div className="sources">
        {shown.map((s) => {
          const link = s.doi ? `https://doi.org/${s.doi}` : s.url;
          return (
            <div key={s.id} id={s.id} className={`card source${s.id === hash ? " hit" : ""}`}>
              <div className="source-head">
                <span className={`grade g${s.evidence}`} title={GRADE_TEXT[s.evidence]}>{s.evidence}</span>
                <strong>{s.label}</strong>
                <span className="muted">{s.type}</span>
                <span className="muted">· read: {s.read}</span>
                {s.studies_pooled ? <span className="muted">· pools {s.studies_pooled} studies{s.participants_pooled ? `, ${s.participants_pooled.toLocaleString("en-AU")} people` : ""}</span> : null}
              </div>
              <div className="source-title">
                {link ? <a href={link} target="_blank" rel="noopener noreferrer">{s.title ?? link}</a> : s.title}
              </div>
              <div className="muted small">
                {[s.authors, s.journal, s.year].filter(Boolean).join(" · ")}
              </div>
              <p className="source-find">{s.key_findings}</p>
              {s.note && <p className="muted small">{s.note}</p>}
              <div className="small">
                {s.sports.map((t) => <span key={t} className="tag">{sportTags[t] ?? t}</span>)}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
