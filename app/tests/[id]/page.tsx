import Link from "next/link";
import { notFound } from "next/navigation";
import { SPORTS, TESTS } from "@/lib/sports";
import { TEST_GUIDES } from "@/lib/testGuides";
import { embedUrl, getTestVideos } from "@/lib/testVideos";
import { saveTestVideo } from "@/lib/testActions";
import { dbConfigured } from "@/lib/bk/db";
import { TestDiagram, hasDiagram } from "@/components/TestDiagram";
import { ActionForm } from "@/components/forms";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { id: string } }) {
  return { title: `${TESTS[params.id]?.name ?? "Test"} · Test guide` };
}

function List({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return <Tag style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>{items.map((x, i) => <li key={i}>{x}</li>)}</Tag>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel" style={{ marginBottom: 16 }}>
      <header><h2>{title}</h2></header>
      <div className="body">{children}</div>
    </div>
  );
}

export default async function TestGuidePage({ params }: { params: { id: string } }) {
  const t = TESTS[params.id];
  const g = TEST_GUIDES[params.id];
  if (!t || !g) notFound();
  const videos = await getTestVideos();
  const video = videos[t.id];
  const embed = video ? embedUrl(video) : null;
  const usedBy = SPORTS.filter((s) => s.tests.some((x) => x.id === t.id));

  return (
    <>
      <Link href="/tests" className="back">← All test guides</Link>
      <h1>{t.name}</h1>
      <p className="lead">{g.purpose}</p>
      <p>
        {t.equipment.map((e) => <span key={e} className="tag">{e}</span>)}
        <span className="tag">{g.trials}</span>
        <span className="muted" style={{ fontSize: 13 }}> · File code <code>{t.code}</code></span>
      </p>

      <div className="cols" style={{ marginTop: 16 }}>
        <div>
          {hasDiagram(t.id) && (
            <Panel title="Diagram"><TestDiagram testId={t.id} /></Panel>
          )}
          <Panel title="Set up">
            <ul style={{ listStyle: "none", margin: 0, padding: 0, lineHeight: 1.7 }}>
              {g.setup.map((x, i) => (
                <li key={i}><label><input type="checkbox" style={{ marginRight: 8 }} />{x}</label></li>
              ))}
            </ul>
          </Panel>
          <Panel title="Step by step"><List items={g.steps} ordered /></Panel>
          <Panel title="What to say">{g.say.map((x, i) => <p key={i} style={{ margin: "0 0 6px" }}>{x}</p>)}</Panel>
        </div>
        <div>
          <Panel title="Demo video">
            {embed ? (
              <div style={{ position: "relative", paddingTop: "56.25%", marginBottom: 12 }}>
                <iframe src={embed} title={`${t.name} demo`} allow="encrypted-media; picture-in-picture; fullscreen" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, borderRadius: 8 }} />
              </div>
            ) : video ? (
              <p><a href={video} target="_blank" rel="noreferrer">Open the demo video ↗</a></p>
            ) : (
              <p className="muted" style={{ marginTop: 0 }}>No video yet. Film a clean demo (or find a good one) and paste the YouTube, Vimeo or Drive link.</p>
            )}
            {dbConfigured ? (
              <ActionForm action={saveTestVideo.bind(null, t.id)} className="form" reset={false}>
                <label><span>Video link</span><input type="url" name="url" defaultValue={video ?? ""} placeholder="https://youtu.be/…" /></label>
                <div><button className="btn" type="submit">Save</button> <span className="muted" style={{ fontSize: 12 }}>Clear the box and save to remove it.</span></div>
              </ActionForm>
            ) : (
              <p className="muted" style={{ fontSize: 12 }}>Connect the database to save video links.</p>
            )}
          </Panel>
          <Panel title="Watch for"><List items={g.watch} /></Panel>
          {g.safety && (
            <div className="panel" style={{ marginBottom: 16, borderColor: "#f0c7b5" }}>
              <header><h2>Safety</h2></header>
              <div className="body"><List items={g.safety} /></div>
            </div>
          )}
          <Panel title="Record and upload"><List items={g.record} /></Panel>
          {usedBy.length > 0 && (
            <Panel title="Used in">
              {usedBy.map((s) => <Link key={s.slug} href={`/sports/${s.slug}`} className="tag">{s.name}{s.squad.includes(t.id) ? " · squad" : ""}</Link>)}
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
