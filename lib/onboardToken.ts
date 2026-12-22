// Signed links for the athlete onboarding form (/onboard/<token>), which sits outside the staff login.
// The token names one athlete and an expiry, signed with ONBOARD_SECRET, so it can't be guessed or edited.
import { createHmac, timingSafeEqual } from "crypto";

const DAY = 86_400_000;
export const LINK_DAYS = 30;

function secret(): string {
  const s = process.env.ONBOARD_SECRET;
  if (s && s.length >= 32) return s;
  // Fallback so links still work before ONBOARD_SECRET is set: derived from the staff password (changing it voids old links).
  const p = process.env.STAFF_PASSWORD;
  if (!p) throw new Error("Set ONBOARD_SECRET (or STAFF_PASSWORD) to make onboarding links.");
  return createHmac("sha256", p).update("tsp-onboarding-links").digest("hex");
}

const b64 = (b: Buffer) => b.toString("base64url");
const sign = (payload: string) => b64(createHmac("sha256", secret()).update(payload).digest()).slice(0, 32);

export function makeOnboardToken(athleteId: string, now = Date.now()): string {
  const payload = `${athleteId}.${Math.floor((now + LINK_DAYS * DAY) / 1000).toString(36)}`;
  return `${b64(Buffer.from(payload))}.${sign(payload)}`;
}

/** The athlete id if the token is genuine and not expired, else null. */
export function readOnboardToken(token: string): string | null {
  const [p, sig] = token.split(".");
  if (!p || !sig || sig.length !== 32) return null;
  let payload: string;
  try { payload = Buffer.from(p, "base64url").toString("utf8"); } catch { return null; }
  const good = sign(payload);
  if (!timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return null;
  const [id, exp] = payload.split(".");
  if (!/^[0-9a-f-]{36}$/.test(id ?? "") || !exp || parseInt(exp, 36) * 1000 < Date.now()) return null;
  return id;
}
