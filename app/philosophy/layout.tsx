import Link from "next/link";
import { PHILOSOPHY_PAGES } from "@/lib/philosophy";

export default function PhilosophyLayout({ children }: { children: React.ReactNode }) {
  const group = (g: string) => PHILOSOPHY_PAGES.filter((p) => p.group === g);
  return (
    <div className="philo">
      <aside className="philo-nav">
        <Link href="/philosophy"><strong>Overview</strong></Link>
        <Link href="/philosophy/chat">Feedback chat</Link>
        <Link href="/philosophy/updates">Proposed updates</Link>
        <div className="philo-nav-h">Foundations</div>
        {group("foundation").map((p) => <Link key={p.slug} href={`/philosophy/${p.slug}`}>{p.title}</Link>)}
        <div className="philo-nav-h">Sports</div>
        {group("sport").map((p) => <Link key={p.slug} href={`/philosophy/${p.slug}`}>{p.title}</Link>)}
        <div className="philo-nav-h">Evidence</div>
        <Link href="/philosophy/sources">Source database</Link>
        <Link href="/philosophy/library">Research library</Link>
        <Link href="/philosophy/evidence">Evidence strength</Link>
        {group("extra").map((p) => <Link key={p.slug} href={`/philosophy/${p.slug}`}>{p.title}</Link>)}
      </aside>
      <div className="philo-main">{children}</div>
    </div>
  );
}
