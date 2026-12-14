import { notFound } from "next/navigation";
import { clubSplit, money } from "@/lib/bk/engine";
import { catalog, when, type BookingRow, type ClubSessionRow, nowMs } from "@/lib/bk/booking";
import { one, select } from "@/lib/bk/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice" };

/** Printable tax invoice for the club's share. Use the browser's Print → Save as PDF. */
export default async function InvoicePage({ params }: { params: { id: string } }) {
  const { id } = params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const c = await one<ClubSessionRow>("club_sessions", `id=eq.${id}`);
  if (!c) notFound();
  const [cat, regs, biz] = await Promise.all([
    catalog(),
    select<Pick<BookingRow, "athlete_name" | "status">>("bookings", `club_session_id=eq.${c.id}&status=in.(confirmed,completed,no_show)&order=athlete_name`, "athlete_name,status"),
    one<{ value: Record<string, string> }>("settings", "key=eq.business"),
  ]);
  const b = biz?.value ?? {};
  const split = clubSplit(c.payer_mode, c.price_cents, c.club_share_cents);
  const total = split.club * regs.length;
  const gstRegistered = b.gst === "yes";
  const gst = gstRegistered ? Math.round(total / 11) : 0;
  const issued = new Date().toLocaleDateString("en-AU", { timeZone: "Australia/Hobart", day: "numeric", month: "long", year: "numeric" });
  const due = new Date(nowMs() + 14 * 86_400_000).toLocaleDateString("en-AU", { timeZone: "Australia/Hobart", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="inv">
      <div className="between" style={{ alignItems: "flex-start" }}>
        <div>
          <p style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{b.name || "Tasmanian Sports Performance"}</p>
          {b.abn && <p>ABN {b.abn}</p>}
          {b.email && <p>{b.email}</p>}
          {b.phone && <p>{b.phone}</p>}
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{gstRegistered ? "Tax invoice" : "Invoice"}</p>
          <p>{c.invoice_number ?? "Not yet issued — mark as sent to number it"}</p>
          <p>Issued {issued}</p>
          <p>Due {due}</p>
        </div>
      </div>
      <div style={{ marginTop: 28 }}>
        <p className="muted">Bill to</p>
        <p style={{ fontWeight: 700, margin: 0 }}>{c.club_name}</p>
        {c.contact_name && <p>Attn: {c.contact_name}</p>}
        {c.contact_email && <p>{c.contact_email}</p>}
      </div>
      <table style={{ marginTop: 28 }}>
        <thead><tr><th>Description</th><th style={{ textAlign: "right" }}>Qty</th><th style={{ textAlign: "right" }}>Unit</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
        <tbody>
          <tr>
            <td>Squad performance testing — {when(c, cat)}{c.payer_mode === "split" ? ` (club contribution of ${money(split.club)} per athlete)` : ""}</td>
            <td style={{ textAlign: "right" }}>{regs.length}</td>
            <td style={{ textAlign: "right" }}>{money(split.club)}</td>
            <td style={{ textAlign: "right" }}>{money(total)}</td>
          </tr>
        </tbody>
      </table>
      <div style={{ marginTop: 14, marginLeft: "auto", width: 260 }}>
        <div className="between" style={{ alignItems: "flex-start" }}><span>Total{gstRegistered ? " (inc. GST)" : ""}</span><strong>{money(total)}</strong></div>
        {gstRegistered && <div className="between muted"><span>Includes GST</span><span>{money(gst)}</span></div>}
        {!gstRegistered && <p className="muted">No GST has been charged.</p>}
      </div>
      {cat.bank.account_number && (
        <div className="card" style={{ marginTop: 28 }}>
          <p style={{ fontWeight: 700, margin: 0 }}>Payment by bank transfer</p>
          <p>Account name: {cat.bank.account_name}</p>
          <p>BSB: {cat.bank.bsb} · Account: {cat.bank.account_number}</p>
          <p>Reference: {c.invoice_number ?? c.club_name}</p>
        </div>
      )}
      <div className="muted" style={{ marginTop: 28 }}>
        <p>Athletes tested: {regs.map((r) => r.athlete_name).join(", ") || "—"}</p>
      </div>
      <p className="noprint" style={{ marginTop: 28 }}><button className="btn" id="print">Print / save as PDF</button></p>
      <script dangerouslySetInnerHTML={{ __html: "document.getElementById('print')?.addEventListener('click',()=>print())" }} />
    </div>
  );
}
