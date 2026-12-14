import Link from "next/link";
import type { ReactNode } from "react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function PageHeader({ title, sub, acts, back }: { title: ReactNode; sub?: ReactNode; acts?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="ph">
      <div>
        {back && <Link href={back.href} className="back">← {back.label}</Link>}
        <h1>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {acts && <div className="acts">{acts}</div>}
    </div>
  );
}

export function Panel({ title, acts, children, style }: { title?: ReactNode; acts?: ReactNode; children: ReactNode; style?: React.CSSProperties }) {
  return (
    <section className="panel" style={style}>
      {(title || acts) && <header><h2>{title}</h2>{acts}</header>}
      <div className="body">{children}</div>
    </section>
  );
}

export type Tone = "neutral" | "good" | "warn" | "bad" | "brand" | "info" | "ember";
export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return <span className={cx("badge", tone !== "neutral" && (tone === "ember" ? "brand" : tone))}>{children}</span>;
}

export function Stat({ label, value, hint, href }: { label: string; value: ReactNode; hint?: string; href?: string }) {
  const body = <><div className="l">{label}</div><div className="v">{value}</div>{hint && <div className="h">{hint}</div>}</>;
  return href ? <Link href={href} className="stat">{body}</Link> : <div className="stat">{body}</div>;
}

export const Empty = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>;
export const Warning = ({ children }: { children: ReactNode }) => <div className="warnbox">{children}</div>;

export function NotConnected({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <Warning>The bookings database isn&apos;t connected to this site yet. In Vercel → tsc-staff → Environment Variables, add SUPABASE_URL and SUPABASE_API_KEY (same values as the TSP project), then redeploy.</Warning>
    </>
  );
}
