import { dbConfigured, select } from "./bk/db";

/** Staff-added demo video links per test, stored in the shared settings table. */
export const VIDEO_KEY = "staff_test_videos";

export async function getTestVideos(): Promise<Record<string, string>> {
  if (!dbConfigured) return {};
  try {
    const rows = await select<{ value: Record<string, string> }>("settings", `key=eq.${VIDEO_KEY}`);
    return rows[0]?.value ?? {};
  } catch {
    return {};
  }
}

/** Turns a YouTube or Vimeo link into an embeddable URL; anything else is shown as a plain link. */
export function embedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let yt: string | null = null;
    if (host === "youtu.be") yt = u.pathname.slice(1);
    else if (host === "youtube.com") yt = u.searchParams.get("v") ?? (u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] ?? null);
    if (yt && /^[\w-]{6,}$/.test(yt)) return `https://www.youtube-nocookie.com/embed/${yt}`;
    if (host === "vimeo.com") {
      const id = u.pathname.match(/^\/(\d+)/)?.[1];
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    /* not a URL */
  }
  return null;
}
