// The athlete's most recent earlier report for a sport (reports/<folder>/<date>_<sport>.json), for "change since last test".
import { listAll, readBlob } from "@/lib/blob";

export async function previousReport(folder: string, sport: string, before: string): Promise<{ date: string; metrics: Record<string, number> } | null> {
  const files = (await listAll(`reports/${folder}/`))
    .map((b) => ({ path: b.pathname, m: /\/(\d{4}-\d{2}-\d{2})_([a-z-]+)\.json$/.exec(b.pathname) }))
    .filter((x) => x.m && x.m[2] === sport && x.m[1] < before)
    .sort((x, y) => (x.m![1] < y.m![1] ? 1 : -1));
  if (!files[0]) return null;
  const j = JSON.parse((await readBlob(files[0].path)).toString("utf8")) as { date?: string; metrics?: Record<string, number> };
  return j.metrics ? { date: j.date ?? files[0].m![1], metrics: j.metrics } : null;
}
