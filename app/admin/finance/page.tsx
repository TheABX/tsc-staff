import Link from "next/link";
import { Empty, PageHeader, Panel, Stat, Warning } from "@/components/ui";
import { listAll } from "@/lib/blob";
import { KIND_LABEL, parseCostPath, type CostKind } from "@/lib/costs";
import { listCarousels } from "@/lib/studioStore";
import { listReels } from "@/lib/reelStore";
import { listInfographics } from "@/lib/infographic";

export const dynamic = "force-dynamic";
export const metadata = { title: "Finance" };

type Entry = NonNullable<ReturnType<typeof parseCostPath>>;

// Approximate: set FINANCE_AUD_PER_USD in Vercel to match the card statement.
const AUD = Number(process.env.FINANCE_AUD_PER_USD) || 1.55;
const usd = (n: number) => `US$${n < 1 && n > 0 ? n.toFixed(3) : n.toFixed(2)}`;
const aud = (n: number) => `A$${(n * AUD).toFixed(2)}`;
const both = (n: number) => <>{usd(n)} <span className="muted">≈ {aud(n)}</span></>;
const sum = (xs: { usd: number }[]) => xs.reduce((n, e) => n + e.usd, 0);
const day = (ms: number) => new Date(ms).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart", day: "numeric", month: "short", year: "numeric" });
const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-AU", { timeZone: "UTC", month: "long", year: "numeric" });
const isPhoto = (e: Entry) => /^(Hook photo|Hook video|Overlay illustration)/.test(e.what ?? "");

function group(xs: Entry[], key: (e: Entry) => string) {
  const m = new Map<string, Entry[]>();
  for (const e of xs) m.set(key(e), [...(m.get(key(e)) ?? []), e]);
  return m;
}

export default async function Finance({ searchParams }: { searchParams: { m?: string } }) {
  let all: Entry[] = [];
  let error = "";
  try {
    all = (await listAll("costs/")).map((b) => parseCostPath(b.pathname)).filter((e): e is Entry => !!e).sort((a, b) => b.at - a.at);
  } catch {
    error = "The cost log couldn't be read (Blob storage not reachable).";
  }
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthOf = (e: Entry) => new Date(e.at).toISOString().slice(0, 7);
  const months = Array.from(new Set([thisMonth, ...all.map(monthOf)])).sort().reverse();
  const sel = searchParams.m === "all" ? "all" : months.includes(searchParams.m ?? "") ? searchParams.m! : thisMonth;
  const period = sel === "all" ? all : all.filter((e) => monthOf(e) === sel);
  const periodName = sel === "all" ? "all time" : monthName(sel);

  // Content creation, per post (text + every hook photo made for it, regenerations included).
  const content = period.filter((e) => e.kind === "content");
  const planning = content.filter((e) => e.ref === "batch-plan");
  const carousels = new Map((await listCarousels().catch(() => [])).map((c) => [c.id, { title: c.hook.title || c.topic, href: `/studio/instagram/stills?id=${c.id}`, type: c.reel?.export ? "Carousel + Carousel Reel" : "Carousel" }]));
  for (const g of await listInfographics().catch(() => [])) carousels.set(g.id, { title: g.title || g.topic, href: `/studio/instagram/infographics?id=${g.id}`, type: "Infographic" });
  for (const r of await listReels().catch(() => [])) carousels.set(r.id, { title: r.title || r.topic, href: `/studio/instagram/reels/info?id=${r.id}`, type: "Info Reel (Founder Led)" });
  const postRows = Array.from(group(content.filter((e) => e.ref !== "batch-plan"), (e) => e.ref || "unknown").entries()).map(([ref, xs]) => {
    const photos = xs.filter(isPhoto);
    return {
      ref, c: carousels.get(ref), label: xs[0].label, at: Math.min(...xs.map((e) => e.at)),
      text: sum(xs.filter((e) => !isPhoto(e))), photos: sum(photos), nPhotos: photos.length,
      est: photos.some((e) => (e.what ?? "").includes("(est.)")), total: sum(xs),
    };
  }).sort((a, b) => b.at - a.at);
  const postsTotal = postRows.reduce((n, r) => n + r.total, 0);

  const programRows = Array.from(group(period.filter((e) => e.kind === "program"), (e) => e.ref || `x${e.at}`).entries())
    .map(([ref, xs]) => ({ ref, label: xs[0].label, at: xs[0].at, total: sum(xs) }))
    .sort((a, b) => b.at - a.at);
  const programsTotal = programRows.reduce((n, r) => n + r.total, 0);

  const other = period.filter((e) => e.kind !== "content" && e.kind !== "program");
  const byKind = (Object.keys(KIND_LABEL) as CostKind[]).map((k) => ({ k, xs: period.filter((e) => e.kind === k) })).filter((r) => r.xs.length);
  const byModel = Array.from(group(period, (e) => e.model).entries()).map(([m, xs]) => ({ m, n: xs.length, total: sum(xs) })).sort((a, b) => b.total - a.total);
  const avg = (n: number, d: number) => (d ? n / d : 0);

  return (
    <>
      <PageHeader title="Finance" sub="What the AI features on this site cost to run. Each call is logged as it happens." />
      {error && <Warning>{error}</Warning>}

      <p style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "0 0 14px" }}>
        {months.map((m) => <Link key={m} href={`?m=${m}`} className={`btn sm${sel === m ? "" : " ghost"}`}>{monthName(m)}</Link>)}
        <Link href="?m=all" className={`btn sm${sel === "all" ? "" : " ghost"}`}>All time</Link>
      </p>

      <div className="stats">
        <Stat label={sel === "all" ? "All time" : monthName(sel)} value={usd(sum(period))} hint={`≈ ${aud(sum(period))} · ${period.length} paid calls`} />
        <Stat label="Content creation" value={usd(sum(content))} hint={`${postRows.length} posts · avg ${usd(avg(postsTotal, postRows.length))} per post`} />
        <Stat label="Training programs" value={usd(programsTotal)} hint={`${programRows.length} programs · avg ${usd(avg(programsTotal, programRows.length))} each`} />
        <Stat label="Everything, all time" value={usd(sum(all))} hint={`≈ ${aud(sum(all))}`} />
      </div>

      <Panel title={`By category · ${periodName}`}>
        {byKind.length === 0 ? <Empty>No costs logged for {periodName} yet.</Empty> : (
          <table>
            <thead><tr><th>Category</th><th>Calls</th><th>Cost</th></tr></thead>
            <tbody>
              {byKind.map(({ k, xs }) => <tr key={k}><td>{KIND_LABEL[k]}</td><td>{xs.length}</td><td>{both(sum(xs))}</td></tr>)}
              <tr><td><strong>Total</strong></td><td>{period.length}</td><td><strong>{both(sum(period))}</strong></td></tr>
            </tbody>
          </table>
        )}
      </Panel>

      <Panel title={`Content creation per post · ${periodName}`}>
        {postRows.length === 0 && planning.length === 0 ? <Empty>No Instagram posts made in this period.</Empty> : (
          <table>
            <thead><tr><th>Post</th><th>Type</th><th>Made</th><th>Writing, voice &amp; transcription</th><th>Images &amp; video</th><th>Total</th></tr></thead>
            <tbody>
              {postRows.map((r) => (
                <tr key={r.ref}>
                  <td>{r.c ? <Link href={r.c.href}>{r.c.title}</Link> : <>{r.label || r.ref} <span className="muted">(deleted)</span></>}</td>
                  <td>{r.c?.type ?? (r.ref.startsWith("reel-") ? "Info Reel (Founder Led)" : r.ref.startsWith("ig-") ? "Infographic" : "Carousel")}</td>
                  <td>{day(r.at)}</td>
                  <td>{r.text ? usd(r.text) : "—"}</td>
                  <td>{r.nPhotos ? <>{usd(r.photos)} <span className="muted">· {r.nPhotos} image{r.nPhotos > 1 ? "s" : ""}{r.est ? " (est.)" : ""}</span></> : "—"}</td>
                  <td><strong>{both(r.total)}</strong></td>
                </tr>
              ))}
              {planning.length > 0 && (
                <tr><td>Batch planning <span className="muted">(picking topics for &quot;several varied posts&quot;, {planning.length}×)</span></td><td>Carousel</td><td /><td>{usd(sum(planning))}</td><td>—</td><td><strong>{both(sum(planning))}</strong></td></tr>
              )}
            </tbody>
          </table>
        )}
      </Panel>

      <Panel title={`Training programs · ${periodName}`}>
        {programRows.length === 0 ? <Empty>No programs made in this period.</Empty> : (
          <table>
            <thead><tr><th>Athlete</th><th>Made</th><th>Cost</th></tr></thead>
            <tbody>{programRows.map((r) => <tr key={r.ref}><td>{r.label || "—"}</td><td>{day(r.at)}</td><td>{both(r.total)}</td></tr>)}</tbody>
          </table>
        )}
      </Panel>

      <Panel title={`Other AI costs · ${periodName}`}>
        {other.length === 0 ? <Empty>None in this period.</Empty> : (
          <table>
            <thead><tr><th>When</th><th>Category</th><th>What</th><th>Cost</th></tr></thead>
            <tbody>
              {other.slice(0, 300).map((e, i) => (
                <tr key={i}><td>{day(e.at)}</td><td>{KIND_LABEL[e.kind]}</td><td>{e.what}{e.label ? <span className="muted"> · {e.label}</span> : null}</td><td>{usd(e.usd)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      <Panel title={`By model · ${periodName}`}>
        {byModel.length === 0 ? <Empty>Nothing yet.</Empty> : (
          <table>
            <thead><tr><th>Model</th><th>Calls</th><th>Cost</th></tr></thead>
            <tbody>{byModel.map((r) => <tr key={r.m}><td>{r.m}</td><td>{r.n}</td><td>{both(r.total)}</td></tr>)}</tbody>
          </table>
        )}
      </Panel>

      <p className="muted" style={{ fontSize: 13 }}>
        Claude costs are worked out from the tokens each reply used; video transcription is charged per second of audio, at Anthropic&apos;s list prices (cache reads and writes and web searches included).
        Images (hook photos, reel illustrations) use the usage the image service reports, or its list price when it reports none (marked &quot;est.&quot;). Carousel Reel hook videos (per second) and AI voiceovers (per character) are logged at list price (est.).
        Prices are in US dollars; the A$ figure uses {AUD} A$ per US$ (set FINANCE_AUD_PER_USD in Vercel to change it).
        Logging started with this page, so earlier use isn&apos;t included. Not tracked here: Vercel hosting, Blob storage, Supabase, email (Resend) and Stripe fees. Check those on their own bills.
      </p>
    </>
  );
}
