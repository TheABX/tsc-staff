import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { BRAND, SPORTS } from "@/lib/sports";

export const metadata: Metadata = { title: `${BRAND.name} · Staff`, robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
            </nav>
          </div>
        </header>
        <main><div className="wrap">{children}</div></main>
      </body>
    </html>
  );
}
