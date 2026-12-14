import { createHmac, timingSafeEqual } from "node:crypto";

/** Stripe over its REST API (no SDK). Keys: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET. */

const KEY = process.env.STRIPE_SECRET_KEY;
export const stripeConfigured = Boolean(KEY);

function form(obj: Record<string, unknown>, prefix = "", out = new URLSearchParams()): URLSearchParams {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") form(v as Record<string, unknown>, key, out);
    else out.append(key, String(v));
  }
  return out;
}

async function stripe<T>(path: string, body: Record<string, unknown>, idempotencyKey?: string): Promise<T> {
  if (!KEY) throw new Error("Card payments aren't connected yet (STRIPE_SECRET_KEY).");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: form(body),
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message ?? `Stripe error ${res.status}`);
  return json as T;
}

export interface CheckoutInput {
  bookingId: string;
  ref: string;
  amountCents: number;
  title: string;
  description: string;
  email: string;
  successUrl: string;
  cancelUrl: string;
  expiresAt: number; // ms; Stripe needs 30 min – 24 h from now
}

export async function createCheckout(i: CheckoutInput): Promise<{ id: string; url: string }> {
  const minExpiry = Date.now() + 31 * 60_000;
  const expires = Math.floor(Math.max(i.expiresAt, minExpiry) / 1000);
  return stripe<{ id: string; url: string }>("checkout/sessions", {
    mode: "payment",
    client_reference_id: i.bookingId,
    customer_email: i.email,
    expires_at: expires,
    success_url: i.successUrl,
    cancel_url: i.cancelUrl,
    payment_intent_data: { description: `${i.title} · ${i.ref}`, metadata: { booking_id: i.bookingId, ref: i.ref } },
    metadata: { booking_id: i.bookingId, ref: i.ref },
    line_items: { 0: { quantity: 1, price_data: { currency: "aud", unit_amount: i.amountCents, product_data: { name: i.title, description: i.description } } } },
  }, `checkout-${i.bookingId}`);
}

export async function refund(paymentIntent: string, amountCents: number, bookingId: string): Promise<{ id: string; status: string }> {
  return stripe("refunds", { payment_intent: paymentIntent, amount: amountCents, metadata: { booking_id: bookingId } }, `refund-${bookingId}-${amountCents}`);
}

/** Verifies the Stripe-Signature header (v1 scheme, 5-minute tolerance). */
export function verifyWebhook(payload: string, header: string | null, secret = process.env.STRIPE_WEBHOOK_SECRET): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  return sigs.some((s) => s.length === expected.length && timingSafeEqual(Buffer.from(s), Buffer.from(expected)));
}
