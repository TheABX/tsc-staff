// The Creative Studio content library: saved posts, recorded in Supabase (studio_posts) and in private Blob.
// Blob keeps the post and its photo; the Supabase row lets the library be listed and used elsewhere.
import { dbConfigured, remove, select, upsert } from "@/lib/bk/db";
import { scopeLabel, type Carousel } from "@/lib/studio";
import { listCarousels } from "@/lib/studioStore";
import { REEL_CATEGORY, REEL_CATEGORY_LABEL, scriptText, type Reel } from "@/lib/reel";
import { listReels } from "@/lib/reelStore";
import { listInfographics, type Infographic } from "@/lib/infographic";

import { CAROUSEL_REEL_CATEGORY, CAROUSEL_REEL_LABEL } from "@/lib/carouselReel";

/** reel: a Carousel Reel (id "<carousel id>-reel"); carousel_id is the post it was made from. */
export interface LibraryItem { id: string; carousel_id: string; reel: boolean; category: string; category_label: string; topic: string; title: string; saved_at: string; has_image: boolean }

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

/** Library row for the reel made from a carousel: format "carousel_reel", category "Carousel Reel". */
export async function recordCarouselReelInLibrary(c: Carousel): Promise<string> {
  if (!c.reel?.saved_at) return "not saved";
  if (!dbConfigured) return "not saved to Supabase: the database key isn't set in Vercel (it is saved in Blob)";
  try {
    await upsert("studio_posts", {
      id: `${c.id}-reel`, platform: "instagram", format: "carousel_reel", category: CAROUSEL_REEL_CATEGORY, category_label: CAROUSEL_REEL_LABEL,
      topic: c.topic, title: c.hook.title, caption: c.caption, hashtags: c.hashtags,
      content: { carousel_id: c.id, sport: scopeLabel(c.scope), hook: c.hook, slides: c.slides, ...c.reel }, image_path: c.reel.export?.path ?? null,
      saved_at: c.reel.saved_at, created_at: c.reel.export?.made ?? c.updated, updated_at: c.updated,
    }, "id");
    return "saved";
  } catch (e: any) {
    console.error("studio_posts upsert (carousel reel) failed:", e);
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
      const rows = await select<{ id: string; format: string; category: string; category_label: string; topic: string; title: string; saved_at: string; image_path: string | null }>(
        "studio_posts", "format=in.(carousel,carousel_reel)&order=saved_at.desc", "id,format,category,category_label,topic,title,saved_at,image_path");
      return { source: "supabase", items: rows.map(({ image_path, format, ...r }) => ({
        ...r, reel: format === "carousel_reel", carousel_id: format === "carousel_reel" ? r.id.replace(/-reel$/, "") : r.id, has_image: !!image_path,
      })) };
    } catch (e) {
      console.error("studio_posts read failed, using Blob:", e);
    }
  }
  const all = await listCarousels();
  const posts: LibraryItem[] = all.filter((c) => c.saved_at).map((c) => ({
    id: c.id, carousel_id: c.id, reel: false, category: c.category ?? c.scope, category_label: scopeLabel(c.category ?? c.scope), topic: c.topic, title: c.hook.title, saved_at: c.saved_at!, has_image: !!c.image,
  }));
  const reels: LibraryItem[] = all.filter((c) => c.reel?.saved_at).map((c) => ({
    id: `${c.id}-reel`, carousel_id: c.id, reel: true, category: CAROUSEL_REEL_CATEGORY, category_label: CAROUSEL_REEL_LABEL, topic: c.topic, title: c.hook.title, saved_at: c.reel!.saved_at!, has_image: !!c.reel!.export,
  }));
  return { source: "blob", items: [...posts, ...reels].sort((a, b) => b.saved_at.localeCompare(a.saved_at)) };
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

// ---------------------------------------------------------------- infographic stills

/** Library row for an infographic: format "infographic", category = audience (general or a sport). */
export async function recordInfographicInLibrary(g: Infographic): Promise<string> {
  if (!dbConfigured) return "not saved to Supabase: the database key isn't set in Vercel (it is saved in Blob)";
  const category = g.category ?? g.scope;
  try {
    await upsert("studio_posts", {
      id: g.id, platform: "instagram", format: "infographic", category, category_label: scopeLabel(category), topic: g.topic,
      title: g.title, caption: g.caption, hashtags: g.hashtags, content: g, image_path: null,
      saved_at: g.saved_at, created_at: g.created, updated_at: g.updated,
    }, "id");
    return "saved";
  } catch (e: any) {
    console.error("studio_posts upsert (infographic) failed:", e);
    return `not saved to Supabase: ${String(e.message ?? e).slice(0, 200)}`;
  }
}

export interface InfographicLibraryItem { id: string; category: string; category_label: string; topic: string; title: string; saved_at: string }

/** Saved infographics, newest first. From Supabase when connected, else from Blob. */
export async function listInfographicLibrary(): Promise<{ items: InfographicLibraryItem[]; source: "supabase" | "blob" }> {
  if (dbConfigured) {
    try {
      return { source: "supabase", items: await select<InfographicLibraryItem>("studio_posts", "format=eq.infographic&order=saved_at.desc", "id,category,category_label,topic,title,saved_at") };
    } catch (e) {
      console.error("studio_posts read (infographics) failed, using Blob:", e);
    }
  }
  const all = await listInfographics();
  return {
    source: "blob",
    items: all.filter((g) => g.saved_at).sort((a, b) => b.saved_at!.localeCompare(a.saved_at!)).map((g) => ({
      id: g.id, category: g.category ?? g.scope, category_label: scopeLabel(g.category ?? g.scope), topic: g.topic, title: g.title, saved_at: g.saved_at!,
    })),
  };
}
