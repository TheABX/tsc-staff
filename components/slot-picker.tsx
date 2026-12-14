"use client";

import { useEffect, useState } from "react";
import { cx } from "./ui";

type Day =
  | { state: "closed" }
  | { state: "other_region"; region_id: string }
  | { state: "full" }
  | { state: "open"; slots: string[]; clustered: boolean };

interface Props {
  service: string;
  location: string;
  value: { date: string; time: string };
  onChange: (v: { date: string; time: string }) => void;
  regionNames: Record<string, string>;
  /** Tells the parent whether any day at all is open, so it can offer the enquiry fallback. */
  onEmpty?: (empty: boolean) => void;
  /** Availability endpoint (same-origin on the staff site). */
  endpoint?: string;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
function monthStart(date: string): string {
  return `${date.slice(0, 7)}-01`;
}
function addMonths(date: string, n: number): string {
  const [y, m] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10);
}
function weekday(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // Monday = 0
}
function daysIn(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
function label12(t: string): string {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
}
function longDate(d: string): string {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString("en-AU", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
}
function hobartToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Hobart" }).format(new Date());
}

export function SlotPicker({ service, location, value, onChange, regionNames, onEmpty, endpoint = "/api/availability" }: Props) {
  const [today] = useState(hobartToday);
  const [month, setMonth] = useState(monthStart(value.date || today));
  const [days, setDays] = useState<Record<string, Day>>({});
  // Which month request has finished, and the first open day per service/location (derived, so no setState in effects).
  const [loaded, setLoaded] = useState<{ key: string; error: boolean }>({ key: "", error: false });
  const [first, setFirst] = useState<{ key: string; date: string | null }>({ key: "", date: null });
  const pair = `${service}|${location}`;
  const monthKey = `${pair}|${month}`;
  const loading = Boolean(service && location) && loaded.key !== monthKey;
  const error = loaded.key === monthKey && loaded.error ? "Couldn't load availability. Check your connection and try again." : "";
  const firstOpen: string | null | undefined = first.key === pair ? first.date : undefined;

  // Load the visible month (plus a little either side so the grid edges are filled).
  useEffect(() => {
    if (!service || !location) return;
    const from = month < today ? today : month;
    const n = daysIn(month) - Number(from.slice(8)) + 1;
    let gone = false;
    fetch(`${endpoint}?service=${encodeURIComponent(service)}&location=${encodeURIComponent(location)}&from=${from}&days=${n}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: { days: { date: string; day: Day }[] }) => {
        if (gone) return;
        setDays((prev) => {
          const next = { ...prev };
          for (const d of j.days) next[`${location}|${d.date}`] = d.day;
          return next;
        });
      })
      .then(() => !gone && setLoaded({ key: `${service}|${location}|${month}`, error: false }))
      .catch(() => !gone && setLoaded({ key: `${service}|${location}|${month}`, error: true }));
    return () => {
      gone = true;
    };
  }, [service, location, month, today]);

  // On first load, jump to the first month that has an open day (looks up to 4 months ahead).
  useEffect(() => {
    if (!service || !location) return;
    let gone = false;
    fetch(`${endpoint}?service=${encodeURIComponent(service)}&location=${encodeURIComponent(location)}&from=${today}&days=62`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(async (j: { days: { date: string; day: Day }[] }) => {
        let first = j.days.find((d) => d.day.state === "open")?.date ?? null;
        if (!first) {
          const r2 = await fetch(`${endpoint}?service=${encodeURIComponent(service)}&location=${encodeURIComponent(location)}&from=${addDays(today, 62)}&days=62`, { cache: "no-store" });
          const j2 = r2.ok ? ((await r2.json()) as typeof j) : { days: [] };
          first = j2.days.find((d) => d.day.state === "open")?.date ?? null;
        }
        if (gone) return;
        setFirst({ key: `${service}|${location}`, date: first });
        onEmpty?.(!first);
        if (first && !value.date) setMonth(monthStart(first));
      })
      .catch(() => !gone && setFirst({ key: `${service}|${location}`, date: null }));
    return () => {
      gone = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service, location, today]);

  const day = (d: string): Day | undefined => days[`${location}|${d}`];
  const selected = value.date ? day(value.date) : undefined;
  const lead = weekday(month);
  const count = daysIn(month);
  const canPrev = month > monthStart(today);
  const canNext = month < addMonths(monthStart(today), 5);

  return (
    <div className="cols" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div>
        <div className="between" style={{ marginBottom: 8 }}>
          <button type="button" className="chip" onClick={() => setMonth(addMonths(month, -1))} disabled={!canPrev}>←</button>
          <strong>{new Date(`${month}T00:00:00Z`).toLocaleDateString("en-AU", { timeZone: "UTC", month: "long", year: "numeric" })}{loading && <span className="muted"> loading…</span>}</strong>
          <button type="button" className="chip" onClick={() => setMonth(addMonths(month, 1))} disabled={!canNext}>→</button>
        </div>
        <div className="cal">
          {WEEKDAYS.map((w) => <div key={w} className="wd">{w}</div>)}
          {Array.from({ length: lead }, (_, i) => <div key={`b${i}`} />)}
          {Array.from({ length: count }, (_, i) => {
            const d = `${month.slice(0, 8)}${String(i + 1).padStart(2, "0")}`;
            const s = day(d);
            const open = s?.state === "open";
            const title = !s ? "" : s.state === "open" ? `${s.slots.length} times` : s.state === "other_region" ? `Booked in ${regionNames[s.region_id] ?? "another region"}` : s.state === "full" ? "Full" : "Not available";
            return (
              <button key={d} type="button" disabled={!open} title={title} onClick={() => onChange({ date: d, time: "" })} className={cx(open && "open", value.date === d && "sel")}>
                {i + 1}{open && s.clustered && value.date !== d && <span className="dot" />}
              </button>
            );
          })}
        </div>
        {error && <p className="errmsg">{error}</p>}
        {firstOpen === null && !loading && <p className="muted">No open times here in the next few months. Add days on the Schedule page.</p>}
      </div>
      <div>
        {!value.date ? (
          <p className="muted">{firstOpen ? <>Pick a date. Next available: <button type="button" className="btn plain" onClick={() => { setMonth(monthStart(firstOpen)); onChange({ date: firstOpen, time: "" }); }}>{longDate(firstOpen)}</button></> : "Pick a date."}</p>
        ) : selected?.state === "open" ? (
          <>
            <p style={{ margin: "0 0 8px", fontWeight: 600 }}>{longDate(value.date)}</p>
            <div className="times">
              {selected.slots.map((t) => <button key={t} type="button" className={cx(value.time === t && "sel")} onClick={() => onChange({ date: value.date, time: t })}>{label12(t)}</button>)}
            </div>
          </>
        ) : <p className="muted">That day isn&apos;t available.</p>}
      </div>
    </div>
  );
}

export { label12, longDate };
