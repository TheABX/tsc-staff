import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { REEL_MEDIA } from "@/lib/reelStore";
import { CAROUSEL_MEDIA } from "@/lib/carouselReel";

// Issues short-lived upload tokens so the browser can send files straight to Blob storage
// (avoids Vercel's 4.5 MB request limit). The whole site sits behind the staff login.
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // Info reel media: the founder's video, its extracted audio and the rendered reel (private, up to 1 GB).
        if (REEL_MEDIA.test(pathname)) {
          return {
            allowedContentTypes: ["video/mp4", "video/quicktime", "video/x-m4v", "video/webm", "audio/wav", "audio/x-wav", "application/octet-stream"],
            maximumSizeInBytes: 1024 * 1024 * 1024,
            addRandomSuffix: false,
            allowOverwrite: true,
          };
        }
        // Carousel Reel: the reel rendered in the browser (MP4, or WebM where the browser can't record MP4).
        if (CAROUSEL_MEDIA.test(pathname) && /\.(mp4|webm)$/.test(pathname)) {
          return { allowedContentTypes: ["video/mp4", "video/webm", "application/octet-stream"], maximumSizeInBytes: 500 * 1024 * 1024, addRandomSuffix: false, allowOverwrite: true };
        }
        if (!/^uploads\/files\/[a-f0-9]{64}\.(png|jpe?g|csv|json|fighttech)$/.test(pathname)) throw new Error("Bad path");
        return {
          allowedContentTypes: ["image/png", "image/jpeg", "text/csv", "application/json", "application/octet-stream"],
          maximumSizeInBytes: 25 * 1024 * 1024,
          addRandomSuffix: false,
          allowOverwrite: true, // same name = same content, so overwriting a half-sent copy is safe
        };
      },
    });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
