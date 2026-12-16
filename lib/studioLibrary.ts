// The Creative Studio content library: saved posts, recorded in Supabase (studio_posts) and in private Blob.
// Blob keeps the post and its photo; the Supabase row lets the library be listed and used elsewhere.
import { dbConfigured, remove, select, upsert } from "@/lib/bk/db";
import { scopeLabel, type Carousel } from "@/lib/studio";
import { listCarousels } from "@/lib/studioStore";
import { REEL_CATEGORY, REEL_CATEGORY_LABEL, scriptText, type Reel } from "@/lib/reel";
import { listReels } from "@/lib/reelStore";

export interface LibraryItem { id: string; category: string; category_label: string; topic: string; title: string; saved_at: string; has_image: boolean }

/** Writes the library row. Returns "saved", or why it wasn't written to the database. */
export async function recordInLibrary(c: Carousel): Promise<string> {
  if (!dbConfigured) return "not saved to Supabase: the database key isn't set in Vercel (it is saved in Blob)";
  const category = c.category ?? c.scope;
  try {
    await upsert("studio_posts", {
      id: c.id, platform: "instagram", format: "carousel", category, category_label: scopeLabel(category), topic: c.topic,
      title: c.hook.title, caption: c.caption, hashtags: c.hashtags, content: c, image_path: c.image,
      saved_at: c.saved_at, created_at: c.created, updated_at: c.updated,
    }, "id");
    return "saved";
  } catch (e: any) {
    console.error("studio_posts upsert failed:", e);
    return `not saved to Supabase: ${String(e.message ?? e).slice(0, 200)}`;
  }
}

export async function removeFromLibrary(id: string) {
  if (dbConfigured) await remove("studio_posts", `id=eq.${encodeURIComponent(id)}`).catch(() => {});
}

/** Saved posts, newest first. From Supabase when connected, else from Blob. */
export async function listLibrary(): Promise<{ items: LibraryItem[]; source: "supabase" | "blob" }> {
  if (dbConfigured) {
    try {
      const rows = await select<LibraryItem & { image_path: string | null }>("studio_posts", "format=eq.carousel&order=saved_at.desc", "id,category,category_label,topic,title,saved_at,image_path");
      return { source: "supabase", items: rows.map(({ image_path, ...r }) => ({ ...r, has_image: !!image_path })) };
    } catch (e) {
      console.error("studio_posts read failed, using Blob:", e);
    }
  }
  const all = await listCarousels();
  return {
    source: "blob",
    items: all.filter((c) => c.saved_at).sort((a, b) => b.saved_at!.localeCompare(a.saved_at!)).map((c) => ({
      id: c.id, category: c.category ?? c.scope, category_label: scopeLabel(c.category ?? c.scope), topic: c.topic, title: c.hook.title, saved_at: c.saved_at!, has_image: !!c.image,
    })),
  };
}

// ---------------------------------------------------------------- info reels

export interface ReelLibraryItem { id: string; title: string; topic: string; sport: string; saved_at: string; has_export: boolean }

/** Library row for an info reel: format "info_reel_founder", category "Info Reel (Founder Led)". */
export async function recordReelInLibrary(r: Reel): Promise<string> {
  if (!dbConfigured) return "not saved to Supabase: the database key isn't set in Vercel (it is saved in Blob)";
  try {
    await upsert("studio_posts", {
      id: r.id, platform: "instagram", format: "info_reel_founder", category: REEL_CATEGORY, category_label: REEL_CATEGORY_LABEL,
      topic: r.topic, title: r.title, caption: r.caption, hashtags: r.hashtags,
      content: { ...r, script: scriptText(r), sport: scopeLabel(r.scope) }, image_path: r.export?.path ?? r.video?.path ?? null,
      saved_at: r.saved_at, created_at: r.created, updated_at: r.updated,
    }, "id");
    return "saved";
  } catch (e: any) {
    console.error("studio_posts upsert (reel) failed:", e);
    return `not saved to Supabase: ${String(e.message ?? e).slice(0, 200)}`;
  }
}

/** Saved info reels, newest first (from Blob, which always has them). */
export async function listReelLibrary(): Promise<ReelLibraryItem[]> {
  return (await listReels()).filter((r) => r.saved_at).sort((a, b) => b.saved_at!.localeCompare(a.saved_at!))
    .map((r) => ({ id: r.id, title: r.title, topic: r.topic, sport: scopeLabel(r.scope), saved_at: r.saved_at!, has_export: !!r.export }));
}
