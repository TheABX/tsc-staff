"use server";
// Staff actions for onboarding screenings (the staff site is behind the login in middleware.ts).
import { revalidatePath } from "next/cache";
import { insert } from "@/lib/bk/db";
import { getScreening, markScreeningReviewed } from "@/lib/onboarding";

export async function reviewScreening(id: string, athleteId: string, _fd?: FormData) {
  const row = await getScreening(id);
  if (!row || row.athlete_id !== athleteId) return;
  await markScreeningReviewed(id);
  await insert("crm_activities", { athlete_id: athleteId, org_id: null, kind: "note", subject: "Onboarding screening reviewed", body: null }).catch(() => {});
  revalidatePath(`/crm/athletes/${athleteId}`);
}
