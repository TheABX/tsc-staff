import { dbConfigured, enc, insert, one, select, update, upsert } from "./db";

/**
 * Records a finished report against the shared athlete record (creating the athlete if new),
 * so it appears on their CRM profile. Never throws: reports must not fail because of this.
 */
export async function recordReport(name: string, sportName: string, date: string, pdfPath: string, jsonPath: string): Promise<void> {
  if (!dbConfigured) return;
  try {
    const [first, ...rest] = name.trim().split(/\s+/);
    const last = rest.join(" ") || "-";
    const matches = await select<{ id: string; stage: string }>("athletes", `first_name=ilike.${enc(first)}&last_name=ilike.${enc(last)}&order=updated_at.desc`, "id,stage");
    let athleteId = matches[0]?.id;
    if (!athleteId) [{ id: athleteId }] = await insert<{ id: string }>("athletes", { first_name: first, last_name: last, sport: sportName, stage: "tested" });
    else await update("athletes", `id=eq.${athleteId}&stage=in.(lead,booked)`, { stage: "tested" });
    // Link the booking for that day, if there is one.
    const booking = await one<{ id: string }>("bookings", `athlete_id=eq.${athleteId}&local_date=eq.${date}&status=in.(confirmed,completed)`, "id");
    if (booking) await update("bookings", `id=eq.${booking.id}&status=eq.confirmed`, { status: "completed" });
    await upsert("reports", { athlete_id: athleteId, booking_id: booking?.id ?? null, athlete_name: name, sport: sportName, test_date: date, pdf_path: pdfPath, json_path: jsonPath }, "pdf_path");
  } catch (e) {
    console.error("recordReport", e);
  }
}

/** The CRM athlete for a report name (Fight Tech name or first + last), for growth lookups. Null when not found or no DB. */
export type CrmMatch = { id: string; dob: string | null; sex: "female" | "male" | null; dominant_arm?: "left" | "right" | "both" | null; kicking_leg?: "left" | "right" | "both" | null };

export async function findAthlete(name: string): Promise<CrmMatch | null> {
  if (!dbConfigured) return null;
  try {
    const cols = "id,dob,sex,dominant_arm,kicking_leg";
    const byFt = await select<CrmMatch>("athletes", `fight_tech_name=ilike.${enc(name.trim())}&order=updated_at.desc&limit=1`, cols);
    if (byFt[0]) return byFt[0];
    const [first, ...rest] = name.trim().split(/\s+/);
    const m = await select<CrmMatch>("athletes", `first_name=ilike.${enc(first)}&last_name=ilike.${enc(rest.join(" ") || "-")}&order=updated_at.desc&limit=1`, cols);
    return m[0] ?? null;
  } catch {
    return null;
  }
}
