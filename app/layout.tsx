import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { BRAND, SPORTS } from "@/lib/sports";
import { PHILOSOPHY_PAGES } from "@/lib/philosophy";

export const metadata: Metadata = { title: `${BRAND.name} · Staff`, robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Public pages (athlete onboarding link) get no staff header: middleware.ts marks them.
  if (headers().get("x-tsp-public") === "1")
    return (
      <html lang="en-AU">
        <body><main className="wrap" style={{ maxWidth: 760, paddingTop: 24, paddingBottom: 48 }}>{children}</main></body>
      </html>
    );
  return (
    <html lang="en-AU">
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand">
              {BRAND.name.toUpperCase()}
              <small>Staff site</small>
            </Link>
            <nav className="main">
              <div className="dd">
                <button type="button">Sports testing ▾</button>
                <div className="menu">
                  {SPORTS.map((s) => (
                    <Link key={s.slug} href={`/sports/${s.slug}`}>{s.name}</Link>
                  ))}
                </div>
              </div>
              <div className="dd">
                <button type="button">Philosophy ▾</button>
                <div className="menu">
                  <Link href="/philosophy"><strong>Overview</strong></Link>
                  {PHILOSOPHY_PAGES.filter((p) => p.group !== "extra").map((p) => (
                    <Link key={p.slug} href={`/philosophy/${p.slug}`}>{p.title}</Link>
                  ))}
                  <Link href="/philosophy/sources">Source database</Link>
                  <Link href="/philosophy/evidence">Evidence strength</Link>
                  <Link href="/philosophy/missed">What you might have missed</Link>
                  <Link href="/philosophy/chat">Feedback chat</Link>
                  <Link href="/philosophy/updates">Proposed updates</Link>
                </div>
              </div>
              <Link href="/tests">Test guides</Link>
              <Link href="/upload">Upload results</Link>
              <Link href="/athletes">Reports</Link>
              <Link href="/crm">CRM</Link>
              <div className="dd">
                <button type="button">Bookings ▾</button>
                <div className="menu">
                  <Link href="/schedule">Schedule & trips</Link>
                  <Link href="/bookings">All bookings</Link>
                  <Link href="/club-sessions">Club sessions</Link>
                </div>
              </div>
              <div className="dd">
                <button type="button">Creative Studio ▾</button>
                <div className="menu">
                  <Link href="/studio/instagram/stills">Instagram · Stills</Link>
                  <Link href="/studio/instagram/reels">Instagram · Reels</Link>
                </div>
              </div>
              <div className="dd">
                <button type="button">Admin ▾</button>
                <div className="menu right">
                  <Link href="/admin/finance">Finance</Link>
                </div>
              </div>
            </nav>
          </div>
        </header>
        <main><div className="wrap">{children}</div></main>
      </body>
    </html>
  );
}
