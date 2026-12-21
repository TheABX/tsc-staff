import React from "react";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { ForceTime, SideBySide } from "./pdfCharts";
import type { AthleteData } from "./parse";
import type { Interpretation, Row, Status } from "./report";
import { STATUS_LABEL } from "./report";
import { BRAND, LAYERS, TESTS, type SportDef } from "./sports";

const C = { ink: "#111418", grey: "#5F6670", line: "#E3E6EA", brand: "#0B5D6B", row: "#F3F5F7" };
const STATUS_COLOR: Record<Status, string> = { strength: "#1E7A46", ok: "#2E9E5B", monitor: "#C98A00", address: "#D64545", baseline: "#5F6670" };

const s = StyleSheet.create({
  page: { paddingTop: 34, paddingBottom: 46, paddingHorizontal: 34, fontSize: 9, color: C.ink, fontFamily: "Helvetica" },
  bar: { position: "absolute", top: 0, left: 0, right: 0, height: 5, backgroundColor: C.brand },
  top: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1.2, borderBottomColor: C.ink, paddingBottom: 6 },
  brand: { color: C.brand, fontFamily: "Helvetica-Bold", fontSize: 11 },
  sub: { color: C.grey, fontSize: 7.5 },
  title: { fontFamily: "Helvetica-Bold", fontSize: 11, textAlign: "right" },
  info: { flexDirection: "row", flexWrap: "wrap", borderWidth: 0.6, borderColor: "#C9CED4", marginTop: 8, padding: 6 },
  infoCell: { width: "25%", paddingVertical: 3 },
  k: { color: C.grey, fontSize: 6.5, fontFamily: "Helvetica-Bold" },
  v: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  h3: { backgroundColor: C.row, fontFamily: "Helvetica-Bold", fontSize: 8, paddingVertical: 4, paddingHorizontal: 6, marginTop: 12, marginBottom: 4, letterSpacing: 0.5 },
  box: { borderWidth: 1, borderColor: C.brand, borderLeftWidth: 4, padding: 8, marginTop: 10 },
  boxTitle: { color: C.brand, fontFamily: "Helvetica-Bold", fontSize: 9.5, marginBottom: 3 },
  p: { fontSize: 9, lineHeight: 1.45 },
  th: { flexDirection: "row", borderBottomWidth: 0.8, borderBottomColor: C.ink, paddingBottom: 3 },
  tr: { flexDirection: "row", borderBottomWidth: 0.4, borderBottomColor: C.line, paddingVertical: 4, alignItems: "center" },
  thText: { color: C.grey, fontSize: 6.8, fontFamily: "Helvetica-Bold" },
  pill: { color: "#fff", fontSize: 6.8, fontFamily: "Helvetica-Bold", paddingVertical: 1.5, paddingHorizontal: 5, borderRadius: 6, alignSelf: "flex-start" },
  cols: { flexDirection: "row", gap: 10, marginTop: 8 },
  col: { flex: 1, borderWidth: 0.6, borderColor: "#C9CED4", padding: 7 },
  bullet: { flexDirection: "row", marginBottom: 2.5 },
  shots: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  shot: { width: "48%", borderWidth: 0.5, borderColor: C.line },
  cap: { fontSize: 6.8, color: C.grey, marginTop: 2 },
  foot: { position: "absolute", bottom: 18, left: 34, right: 34, flexDirection: "row", justifyContent: "space-between", fontSize: 6.5, color: C.grey, borderTopWidth: 0.5, borderTopColor: "#C9CED4", paddingTop: 3 },
});

const Bullets = ({ items }: { items: string[] }) => (
  <View>
    {items.map((t, i) => (
      <View key={i} style={s.bullet}>
        <Text style={{ width: 9 }}>•</Text>
        <Text style={[s.p, { flex: 1 }]}>{t}</Text>
      </View>
    ))}
  </View>
);

export interface PdfInput {
  athlete: AthleteData;
  sport: SportDef;
  rows: Row[];
  interp: Interpretation;
  images: { data: Buffer; format: "png" | "jpg"; label: string; testId: string | null }[];
  reportId: string;
}

function ReportDoc({ athlete: a, sport, rows, interp, images, reportId }: PdfInput) {
  const date = (a.date ?? new Date().toISOString()).slice(0, 10);
  // Screenshots are read for the numbers but not printed: the report draws its own graphs.
  void images;
  const curves = a.curves ?? [];
  const testIds = Array.from(new Set([...sport.tests.map((t) => t.id), ...curves.map((c) => c.testId)]));
  const testsWithContent = testIds.filter((id) => TESTS[id] && (curves.some((c) => c.testId === id) || interp.test_notes.some((n) => n.test_id === id)));
  const PAIRS: [string, string, string][] = [["slcmj", "Single-leg CMJ", "cm"], ["sol", "Soleus push", "×BW"], ["ham", "Hamstring 90:90", "N/kg"], ["knee", "Knee extension", "N/kg"], ["isq", "Isometric squat", "×BW"], ["ssq", "Split squat (front leg)", "×BW"], ["grip", "Grip", "kg"]];
  const pairs = PAIRS.filter(([p]) => a.metrics[`${p}_L`] && a.metrics[`${p}_R`]).map(([p, label, unit]) => {
    const u = sport.benchmarks[`${p}_L`]?.unit ?? unit;
    return { label, unit: u, L: a.metrics[`${p}_L`], R: a.metrics[`${p}_R`], dp: u === "×BW" ? 2 : 1 };
  });

  const Header = () => (
    <>
      <View style={s.bar} fixed />
      <View style={s.top} fixed>
        <View>
          <Text style={s.brand}>{BRAND.name.toUpperCase()}</Text>
          <Text style={s.sub}>{BRAND.tagline}</Text>
        </View>
        <View>
          <Text style={s.title}>PERFORMANCE TEST REPORT</Text>
          <Text style={[s.sub, { textAlign: "right" }]}>{reportId}</Text>
        </View>
      </View>
    </>
  );
  const Footer = () => (
    <View style={s.foot} fixed>
      <Text>Results relate only to the trials tested. Strength screening, not a medical diagnosis.</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );

  return (
    <Document title={`${a.name} – ${sport.name} report`} author={BRAND.name}>
      <Page size="A4" style={s.page}>
        <Header />
        <View style={s.info}>
          {[["ATHLETE", a.name], ["SPORT", sport.name], ["TEST DATE", date], ["BODY MASS", a.massKg ? `${a.massKg.toFixed(1)} kg` : "—"], ...(a.growth?.line ? [["GROWTH", a.growth.line]] : [])].map(([k, v]) => (
            <View key={k} style={s.infoCell}><Text style={s.k}>{k}</Text><Text style={s.v}>{v}</Text></View>
          ))}
        </View>

        <View style={s.box}>
          <Text style={s.boxTitle}>Summary</Text>
          <Text style={s.p}>{interp.summary}</Text>
        </View>

        <Text style={s.h3}>RESULTS</Text>
        {rows.length ? (
          <View>
            <View style={s.th}>
              <Text style={[s.thText, { width: "34%" }]}>MEASURE</Text>
              <Text style={[s.thText, { width: "15%" }]}>RESULT</Text>
              <Text style={[s.thText, { width: "17%" }]}>BENCHMARK</Text>
              <Text style={[s.thText, { width: "20%" }]}>SOURCE</Text>
              <Text style={[s.thText, { width: "14%" }]}>STATUS</Text>
            </View>
            {rows.map((r) => (
              <View key={r.id} style={s.tr} wrap={false}>
                <View style={{ width: "34%" }}>
                  <Text style={{ fontFamily: "Helvetica-Bold" }}>{r.label}</Text>
                  {r.change ? <Text style={{ fontSize: 6.5, color: r.change.better === true ? "#1f7a3a" : r.change.better === false ? "#b3261e" : C.grey }}>{r.change.text}</Text> : null}
                </View>
                <Text style={{ width: "15%", fontFamily: "Courier" }}>{r.shown}</Text>
                <Text style={{ width: "17%", color: C.grey, fontFamily: "Courier", fontSize: 8 }}>{r.benchmark}</Text>
                <View style={{ width: "20%" }}>
                  <Text style={{ color: C.grey, fontSize: 7.5 }}>{r.source}</Text>
                  {r.group && !r.source.includes(r.group) ? <Text style={{ color: C.grey, fontSize: 6.5 }}>{r.group}</Text> : null}
                </View>
                <View style={{ width: "14%" }}><Text style={[s.pill, { backgroundColor: STATUS_COLOR[r.status] }]}>{STATUS_LABEL[r.status]}</Text></View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={s.p}>No scored results for this athlete in this session.</Text>
        )}

        {pairs.length ? (
          <View wrap={false}>
            <Text style={s.h3}>LEFT VS RIGHT</Text>
            <SideBySide pairs={pairs} />
          </View>
        ) : null}

        <View style={s.cols} wrap={false}>
          <View style={s.col}><Text style={[s.boxTitle, { color: "#1E7A46" }]}>Strengths</Text><Bullets items={interp.strengths.length ? interp.strengths : ["None flagged this session."]} /></View>
          <View style={s.col}><Text style={[s.boxTitle, { color: "#D64545" }]}>Priorities</Text><Bullets items={interp.priorities.length ? interp.priorities : ["Nothing below benchmark."]} /></View>
        </View>

        {testsWithContent.map((id) => {
          const t = TESTS[id];
          const note = interp.test_notes.find((n) => n.test_id === id)?.note;
          const tc = curves.filter((c) => c.testId === id);
          return (
            <View key={id} wrap={false}>
              <Text style={s.h3}>{t.name.toUpperCase()} · {LAYERS[t.layer].title.replace(/^\d · /, "").toUpperCase()}</Text>
              <Text style={[s.p, { color: C.grey, marginBottom: 3 }]}>{t.measures}</Text>
              {note ? <Text style={[s.p, { marginBottom: 4 }]}>{note}</Text> : null}
              {tc.length ? <ForceTime curves={tc} /> : null}
            </View>
          );
        })}

        <View wrap={false}>
          <Text style={s.h3}>NEXT STEPS</Text>
          <Bullets items={interp.recommendations} />
        </View>

        {interp.data_quality_notes.length ? (
          <View wrap={false}>
            <Text style={s.h3}>DATA NOTES</Text>
            <Bullets items={interp.data_quality_notes} />
          </View>
        ) : null}

        <View wrap={false} style={{ marginTop: 14 }}>
          <Text style={[s.p, { color: C.grey, fontSize: 7 }]}>
            Asymmetry = (L - R) ÷ max(L, R) × 100; under 15% on benchmark, 15–20% monitor, 20% or more address (10–15% is monitored only when the same side was lower at the last test). Benchmarks are chosen for the athlete's sex and age where published data exist; otherwise the result is a baseline to retest against. A change since the last test is called real only when it is bigger than the test's normal test-to-test variation.
            {interp.written_by === "claude" ? " Interpretation drafted with AI assistance and reviewed by TSP staff." : ""}
          </Text>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
            <View style={{ borderTopWidth: 0.6, borderTopColor: C.ink, width: "55%", paddingTop: 3 }}>
              <Text style={s.sub}>Tested and reviewed by</Text>
              <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 8 }}>{BRAND.reviewer}</Text>
            </View>
            <View style={{ borderTopWidth: 0.6, borderTopColor: C.ink, width: "30%", paddingTop: 3 }}>
              <Text style={s.sub}>Report date</Text>
              <Text style={{ fontFamily: "Courier", fontSize: 8 }}>{date}</Text>
            </View>
          </View>
        </View>
        <Footer />
      </Page>
    </Document>
  );
}

export async function renderReport(input: PdfInput): Promise<Buffer> {
  return await renderToBuffer(<ReportDoc {...input} />);
}
