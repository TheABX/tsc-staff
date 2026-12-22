// The athlete training program PDF, in the same style as the test report (lib/pdf.tsx). Server only.
import React from "react";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { SOURCES } from "./philosophy";
import { equipmentLabel, phaseLabel, type ProgramRecord } from "./program";
import { GLOSSARY, MODEL_INTRO, MODEL_LAYERS, MODEL_PRINCIPLES } from "./programModel";
import { BRAND } from "./sports";

const C = { ink: "#111418", grey: "#5F6670", line: "#E3E6EA", brand: "#0B5D6B", row: "#F3F5F7", good: "#1E7A46", warn: "#C98A00", bad: "#D64545" };

const s = StyleSheet.create({
  page: { paddingTop: 34, paddingBottom: 46, paddingHorizontal: 34, fontSize: 9, color: C.ink, fontFamily: "Helvetica" },
  bar: { position: "absolute", top: 0, left: 0, right: 0, height: 5, backgroundColor: C.brand },
  top: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1.2, borderBottomColor: C.ink, paddingBottom: 6, marginBottom: 2 },
  brand: { color: C.brand, fontFamily: "Helvetica-Bold", fontSize: 11 },
  sub: { color: C.grey, fontSize: 7.5 },
  title: { fontFamily: "Helvetica-Bold", fontSize: 11, textAlign: "right" },
  info: { flexDirection: "row", flexWrap: "wrap", borderWidth: 0.6, borderColor: "#C9CED4", marginTop: 8, padding: 6 },
  infoCell: { width: "25%", paddingVertical: 3, paddingRight: 6 },
  k: { color: C.grey, fontSize: 6.5, fontFamily: "Helvetica-Bold" },
  v: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  h3: { backgroundColor: C.row, fontFamily: "Helvetica-Bold", fontSize: 8, paddingVertical: 4, paddingHorizontal: 6, marginTop: 12, marginBottom: 4, letterSpacing: 0.5 },
  box: { borderWidth: 1, borderColor: C.brand, borderLeftWidth: 4, padding: 8, marginTop: 10 },
  boxTitle: { color: C.brand, fontFamily: "Helvetica-Bold", fontSize: 9.5, marginBottom: 3 },
  p: { fontSize: 9, lineHeight: 1.45 },
  small: { fontSize: 7.5, color: C.grey, lineHeight: 1.4 },
  th: { flexDirection: "row", borderBottomWidth: 0.8, borderBottomColor: C.ink, paddingBottom: 3 },
  tr: { flexDirection: "row", borderBottomWidth: 0.4, borderBottomColor: C.line, paddingVertical: 4 },
  thText: { color: C.grey, fontSize: 6.8, fontFamily: "Helvetica-Bold" },
  cols: { flexDirection: "row", gap: 8, marginTop: 6 },
  col: { flex: 1, borderWidth: 0.6, borderColor: "#C9CED4", padding: 7 },
  bullet: { flexDirection: "row", marginBottom: 2.5 },
  sessionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottomWidth: 1.2, borderBottomColor: C.brand, paddingBottom: 3, marginTop: 14 },
  foot: { position: "absolute", bottom: 18, left: 34, right: 34, flexDirection: "row", justifyContent: "space-between", fontSize: 6.5, color: C.grey, borderTopWidth: 0.5, borderTopColor: "#C9CED4", paddingTop: 3 },
});

const Bullets = ({ items, style }: { items: string[]; style?: any }) => (
  <View>
    {items.map((t, i) => (
      <View key={i} style={s.bullet}>
        <Text style={{ width: 9 }}>•</Text>
        <Text style={[s.p, { flex: 1 }, style]}>{t}</Text>
      </View>
    ))}
  </View>
);

function ProgramDoc({ rec }: { rec: ProgramRecord }) {
  const { athlete: a, program: p, request: r } = rec;
  const date = rec.created.slice(0, 10);
  const evidence = p.evidence.map((id) => SOURCES.find((x) => x.id === id)).filter(Boolean) as typeof SOURCES;
  const info: [string, string][] = [
    ["ATHLETE", a.name],
    ["SPORT", a.sport ?? "—"],
    ["AGE", a.age !== null ? String(a.age) : "—"],
    ["DATE", date],
    ["PHASE", phaseLabel(r.phase)],
    ["BLOCK", `${r.weeks} weeks · ${r.sessions}× gym / week`],
    ["CLUB", a.club ?? "—"],
    ["BASED ON TEST", a.test ? `${a.test.date} · ${a.test.sport}` : "No test linked"],
    ...(a.growth?.line ? ([["GROWTH", a.growth.line]] as [string, string][]) : []),
  ];

  const draft = !!rec.review?.needed && !rec.review?.approvedAt;
  const Header = () => (
    <>
      <View style={s.bar} fixed />
      {draft ? (
        <View fixed style={{ backgroundColor: "#b3261e", paddingVertical: 4, paddingHorizontal: 8, marginBottom: 6 }}>
          <Text style={{ color: "#ffffff", fontFamily: "Helvetica-Bold", fontSize: 8 }}>DRAFT – AWAITING COACH REVIEW. Not for handing to the athlete until a TSP coach approves it.</Text>
        </View>
      ) : null}
      <View style={s.top} fixed>
        <View>
          <Text style={s.brand}>{BRAND.name.toUpperCase()}</Text>
          <Text style={s.sub}>{a.club ? `Strength & conditioning program · in partnership with ${a.club}` : "Strength & conditioning program"}</Text>
        </View>
        <View>
          <Text style={s.title}>TRAINING PROGRAM</Text>
          <Text style={[s.sub, { textAlign: "right" }]}>{a.name} · {date}</Text>
        </View>
      </View>
    </>
  );
  const Footer = () => (
    <View style={s.foot} fixed>
      <Text>Stop and tell your coach if anything causes pain. This program is training advice, not medical advice.</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );

  return (
    <Document title={`${a.name} – training program`} author={BRAND.name}>
      <Page size="A4" style={s.page}>
        <Header />
        <View style={s.info}>
          {info.map(([k, v]) => (
            <View key={k} style={s.infoCell}><Text style={s.k}>{k}</Text><Text style={[s.v, v.length > 20 ? { fontSize: 8 } : {}]}>{v}</Text></View>
          ))}
        </View>

        <View style={s.box}>
          <Text style={s.boxTitle}>{p.title || phaseLabel(r.phase)}</Text>
          <Text style={s.p}>{p.summary}</Text>
        </View>

        {p.phase_explained ? (
          <View wrap={false}>
            <Text style={s.h3}>THIS PHASE</Text>
            <Text style={s.p}>{p.phase_explained}</Text>
          </View>
        ) : null}

        {p.goals.length ? (
          <View wrap={false}>
            <Text style={s.h3}>GOALS FOR THIS BLOCK</Text>
            <Bullets items={p.goals} />
          </View>
        ) : null}

        {p.from_testing.length ? (
          <View>
            <Text style={s.h3}>WHAT YOUR TESTING TOLD US</Text>
            <View style={s.th}>
              <Text style={[s.thText, { width: "42%" }]}>FINDING</Text>
              <Text style={[s.thText, { width: "58%" }]}>WHAT WE DO ABOUT IT</Text>
            </View>
            {p.from_testing.map((f, i) => (
              <View key={i} style={s.tr} wrap={false}>
                <Text style={{ width: "42%", fontFamily: "Helvetica-Bold", paddingRight: 6 }}>{f.finding}</Text>
                <Text style={[s.p, { width: "58%" }]}>{f.response}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {p.week.length ? (
          <View wrap={false}>
            <Text style={s.h3}>YOUR WEEK</Text>
            {p.week.map((w, i) => (
              <View key={i} style={s.tr}>
                <Text style={{ width: "22%", fontFamily: "Helvetica-Bold" }}>{w.day}</Text>
                <Text style={[s.p, { width: "78%" }]}>{w.plan}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {p.sessions.map((ses, si) => (
          <View key={si} break={si === 0}>
            <View style={s.sessionHead} wrap={false}>
              <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 11, color: C.brand }}>{ses.name.toUpperCase()}</Text>
              <Text style={s.sub}>{[ses.focus, ses.duration].filter(Boolean).join(" · ")}</Text>
            </View>
            {ses.warmup.length ? (
              <View style={{ marginTop: 4 }} wrap={false}>
                <Text style={[s.k, { marginBottom: 2 }]}>WARM-UP</Text>
                <Text style={s.p}>{ses.warmup.join(" · ")}</Text>
              </View>
            ) : null}
            <View style={[s.th, { marginTop: 6 }]}>
              <Text style={[s.thText, { width: "4%" }]}>#</Text>
              <Text style={[s.thText, { width: "26%" }]}>EXERCISE</Text>
              <Text style={[s.thText, { width: "8%" }]}>SETS</Text>
              <Text style={[s.thText, { width: "14%" }]}>REPS</Text>
              <Text style={[s.thText, { width: "16%" }]}>LOAD / EFFORT</Text>
              <Text style={[s.thText, { width: "9%" }]}>REST</Text>
              <Text style={[s.thText, { width: "23%" }]}>WHY</Text>
            </View>
            {ses.exercises.map((e, ei) => (
              <View key={ei} style={s.tr} wrap={false}>
                <Text style={{ width: "4%", color: C.grey }}>{ei + 1}</Text>
                <View style={{ width: "26%", paddingRight: 4 }}>
                  <Text style={{ fontFamily: "Helvetica-Bold" }}>{e.name}</Text>
                  {e.cues ? <Text style={[s.small, { marginTop: 1.5 }]}>{e.cues}</Text> : null}
                </View>
                <Text style={{ width: "8%", fontFamily: "Courier" }}>{e.sets}</Text>
                <Text style={{ width: "14%", fontSize: 8, paddingRight: 3 }}>{e.reps}</Text>
                <Text style={{ width: "16%", fontSize: 8, paddingRight: 3 }}>{e.load}</Text>
                <Text style={{ width: "9%", fontSize: 8 }}>{e.rest}</Text>
                <Text style={{ width: "23%", fontSize: 7.5, lineHeight: 1.35 }}>{e.why}</Text>
              </View>
            ))}
          </View>
        ))}

        {p.progression.length ? (
          <View wrap={false}>
            <Text style={s.h3}>HOW THE BLOCK PROGRESSES</Text>
            {p.progression.map((g, i) => (
              <View key={i} style={s.tr}>
                <Text style={{ width: "18%", fontFamily: "Helvetica-Bold" }}>Week {g.weeks}</Text>
                <Text style={[s.p, { width: "82%" }]}>{g.change}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View wrap={false}>
          <Text style={s.h3}>WHEN TO PUSH ON, HOLD OR PULL BACK</Text>
          <View style={s.cols}>
            <View style={s.col}><Text style={[s.boxTitle, { color: C.good }]}>Progress</Text><Bullets items={p.adjust.progress} style={{ fontSize: 8 }} /></View>
            <View style={s.col}><Text style={[s.boxTitle, { color: C.warn }]}>Hold</Text><Bullets items={p.adjust.hold} style={{ fontSize: 8 }} /></View>
            <View style={s.col}><Text style={[s.boxTitle, { color: C.bad }]}>Pull back</Text><Bullets items={p.adjust.pull_back} style={{ fontSize: 8 }} /></View>
          </View>
        </View>

        {p.recommendations.length || p.retest ? (
          <View wrap={false}>
            <Text style={s.h3}>OTHER RECOMMENDATIONS</Text>
            <Bullets items={p.recommendations} />
            {p.retest ? <Text style={[s.p, { marginTop: 3 }]}><Text style={{ fontFamily: "Helvetica-Bold", color: C.brand }}>Retest: </Text>{p.retest}</Text> : null}
          </View>
        ) : null}

        {/* Why we train this way */}
        <View break>
          <Text style={[s.h3, { marginTop: 8 }]}>WHY WE TRAIN THIS WAY: THE TSP MODEL</Text>
          <Text style={s.p}>{MODEL_INTRO}</Text>
          <View style={s.cols} wrap={false}>
            {MODEL_LAYERS.map((l) => (
              <View key={l.title} style={[s.col, { borderTopWidth: 3, borderTopColor: C.brand }]}>
                <Text style={[s.boxTitle, { fontSize: 9 }]}>{l.title}</Text>
                <Text style={[s.p, { fontSize: 8 }]}>{l.text}</Text>
              </View>
            ))}
          </View>
          {p.why_this_way ? (
            <View style={s.box} wrap={false}>
              <Text style={s.boxTitle}>For you, {a.name.split(" ")[0]}</Text>
              <Text style={s.p}>{p.why_this_way}</Text>
            </View>
          ) : null}
          <View style={{ marginTop: 6 }}>
            {MODEL_PRINCIPLES.map((m) => (
              <View key={m.title} style={{ marginTop: 6 }} wrap={false}>
                <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 9 }}>{m.title}</Text>
                <Text style={s.p}>{m.text}</Text>
              </View>
            ))}
          </View>
        </View>

        <View wrap={false}>
          <Text style={s.h3}>READING YOUR PROGRAM</Text>
          {GLOSSARY.map(([k, v]) => (
            <View key={k} style={s.tr}>
              <Text style={{ width: "18%", fontFamily: "Helvetica-Bold" }}>{k}</Text>
              <Text style={[s.p, { width: "82%" }]}>{v}</Text>
            </View>
          ))}
        </View>

        {evidence.length ? (
          <View wrap={false}>
            <Text style={s.h3}>THE EVIDENCE BEHIND THIS PROGRAM</Text>
            {evidence.map((src) => (
              <Text key={src.id} style={[s.small, { marginBottom: 2 }]}>
                {[src.authors, src.year ? `(${src.year})` : null, src.title, src.journal].filter(Boolean).join(" ")}
              </Text>
            ))}
          </View>
        ) : null}

        <View wrap={false} style={{ marginTop: 14 }}>
          <Text style={[s.p, { color: C.grey, fontSize: 7 }]}>
            Equipment: {equipmentLabel(r.equipment)}.{p.written_by === "claude" ? " Program drafted with AI assistance from the TSP philosophy and reviewed by TSP staff." : ""}
          </Text>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
            <View style={{ borderTopWidth: 0.6, borderTopColor: C.ink, width: "55%", paddingTop: 3 }}>
              <Text style={s.sub}>Programmed by</Text>
              <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 8 }}>{BRAND.reviewer}</Text>
            </View>
            <View style={{ borderTopWidth: 0.6, borderTopColor: C.ink, width: "30%", paddingTop: 3 }}>
              <Text style={s.sub}>Program date</Text>
              <Text style={{ fontFamily: "Courier", fontSize: 8 }}>{date}</Text>
            </View>
          </View>
        </View>
        <Footer />
      </Page>
    </Document>
  );
}

export async function renderProgram(rec: ProgramRecord): Promise<Buffer> {
  return await renderToBuffer(<ProgramDoc rec={rec} />);
}
