"use server";

import { revalidatePath } from "next/cache";
import type { StaffState } from "./bk/actions";
import { DbError, dbConfigured, upsert } from "./bk/db";
import { TESTS } from "./sports";
import { VIDEO_KEY, getTestVideos } from "./testVideos";

/** Saves (or clears) the demo video link for one test. Behind the staff login in middleware.ts. */
export async function saveTestVideo(testId: string, _p: StaffState, fd: FormData): Promise<StaffState> {
  if (!TESTS[testId]) return { error: "Unknown test." };
  if (!dbConfigured) return { error: "Database isn't connected (SUPABASE_URL / SUPABASE_SECRET_KEY), so videos can't be saved yet." };
  const url = String(fd.get("url") ?? "").trim().slice(0, 500);
  if (url) {
    try {
      if (new URL(url).protocol !== "https:") return { error: "Use an https:// link." };
    } catch {
      return { error: "That isn't a valid link." };
    }
  }
  try {
    const videos = await getTestVideos();
    if (url) videos[testId] = url;
    else delete videos[testId];
    await upsert("settings", [{ key: VIDEO_KEY, value: videos }], "key");
  } catch (e) {
    return { error: e instanceof DbError || e instanceof Error ? e.message : "Couldn't save." };
  }
  revalidatePath(`/tests/${testId}`);
  revalidatePath("/tests");
  return { ok: true, message: url ? "Video saved." : "Video removed." };
}
