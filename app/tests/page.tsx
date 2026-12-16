import Link from "next/link";
import { LAYERS, SPORTS, TESTS, getSport, type Layer } from "@/lib/sports";
import { TEST_GUIDES } from "@/lib/testGuides";
import { getTestVideos } from "@/lib/testVideos";
import { hasDiagram } from "@/components/TestDiagram";

export const dynamic = "force-dynamic";
export const metadata = { title: "Test guides" };

export default async function TestsPage({ searchParams }: { searchParams: { sport?: string } }) {
  const sport = searchParams.sport ? getSport(searchParams.sport) : undefined;
  const ids = sport ? sport.tests.map((t) => t.id) : Object.keys(TESTS);
  const videos = await getTestVideos();

  return (
    <>
      <h1>Test guides</h1>
      <p className="lead">How to run every test: setup, what to say, what to watch for, and how to name it in Fight Tech so the upload picks it up. Each has a diagram, and you can add a demo video.</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "14px 0 6px" }}>
        <Link href="/tests" className={`chip${sport ? "" : " on"}`} style={{ textDecoration: "none" }}>All tests</Link>
        {SPORTS.map((s) => (
          <Link key={s.slug} href={`/tests?sport=${s.slug}`} className={`chip${sport?.slug === s.slug ? " on" : ""}`} style={{ textDecoration: "none" }}>{s.name}</Link>
        ))}
      </div>
      {sport && <p className="muted">The {sport.name} battery, in testing order within each layer. Squad tests are marked.</p>}

      {(Object.keys(LAYERS) as Layer[]).map((layer) => {
        const rows = ids.filter((id) => TESTS[id]?.layer === layer);
        if (!rows.length) return null;
        return (
          <section key={layer} style={{ marginTop: 18 }}>
            <h2 style={{ fontSize: 16, margin: "0 0 8px" }}>{LAYERS[layer].title}</h2>
            <div className="grid3">
              {rows.map((id) => {
                const t = TESTS[id];
                const g = TEST_GUIDES[id];
                return (
                  <Link key={id} href={`/tests/${id}`} className="card cardlink">
                    <strong>{t.name}</strong>
                    {sport?.squad.includes(id) && <> <span className="tag" style={{ background: "#ccfbf1", color: "#0f766e" }}>Squad</span></>}
                    <p className="muted" style={{ margin: "4px 0 8px", fontSize: 13 }}>{g?.purpose ?? t.measures}</p>
                    <div>
                      {hasDiagram(id) && <span className="tag">Diagram</span>}
                      {videos[id] && <span className="tag">Video</span>}
                      {g && <span className="tag">{g.trials}</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
