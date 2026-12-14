import type { ReactNode } from "react";
import { completeTask } from "@/lib/bk/actions";
import { Badge } from "./ui";

export interface TimelineItem { at: string; key: string; icon: string; title: ReactNode; body?: string | null; meta?: ReactNode; taskId?: string; done?: boolean; due?: string | null }

const fmt = (iso: string) => new Date(iso).toLocaleString("en-AU", { timeZone: "Australia/Hobart", day: "numeric", month: "short", year: "2-digit", hour: "numeric", minute: "2-digit" });

export function Timeline({ items }: { items: TimelineItem[] }) {
  if (!items.length) return <p className="muted">Nothing yet.</p>;
  return (
    <ul className="tl">
      {[...items].sort((a, b) => b.at.localeCompare(a.at)).map((i) => (
        <li key={i.key}>
          <span className="ic" aria-hidden>{i.icon}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="between"><span className={i.done ? "done" : ""}>{i.title}</span><span className="m">{fmt(i.at)}</span></div>
            {i.meta && <div className="m">{i.meta}</div>}
            {i.body && <details className="m"><summary style={{ cursor: "pointer" }}>Show</summary><p style={{ whiteSpace: "pre-wrap", color: "var(--ink)" }}>{i.body}</p></details>}
            {i.taskId && !i.done && <form action={completeTask.bind(null, i.taskId)} className="row">{i.due && <Badge tone="warn">due {i.due}</Badge>}<button className="btn plain">Mark done</button></form>}
          </div>
        </li>
      ))}
    </ul>
  );
}
