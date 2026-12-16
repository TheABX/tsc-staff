import { dbConfigured, select } from "./bk/db";
import type { GrowthRow } from "./growth";

export async function listGrowth(athleteId: string): Promise<GrowthRow[]> {
  if (!dbConfigured) return [];
  const rows = await select<GrowthRow>("athlete_growth", `athlete_id=eq.${athleteId}&order=measured_on.asc`);
  return rows.map((r) => ({ ...r, height_cm: Number(r.height_cm), sitting_height_cm: r.sitting_height_cm === null ? null : Number(r.sitting_height_cm), mass_kg: r.mass_kg === null ? null : Number(r.mass_kg) }));
}
