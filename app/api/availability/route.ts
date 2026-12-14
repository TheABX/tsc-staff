import { NextRequest } from "next/server";
import { addDays, zoned } from "@/lib/bk/engine";
import { availabilityFor } from "@/lib/bk/booking";
import { dbConfigured } from "@/lib/bk/db";

export const dynamic = "force-dynamic";

/** Free days and times, for moving bookings from the staff site. */
export async function GET(req: NextRequest) {
  if (!dbConfigured) return Response.json({ error: "not_configured" }, { status: 503 });
  const q = req.nextUrl.searchParams;
  const today = zoned(Date.now()).date;
  let from = q.get("from") ?? today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || from < today) from = today;
  const days = Math.min(Math.max(Number(q.get("days")) || 42, 1), 62);
  if (from > addDays(today, 180)) return Response.json({ days: [] });
  return Response.json({ days: await availabilityFor(q.get("service") ?? "", q.get("location") ?? "", from, days) });
}
