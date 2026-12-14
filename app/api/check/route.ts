import { head } from "@vercel/blob";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

// Tells the upload page which files are already safely stored (and at what size),
// so a retry only sends what's missing and a half-sent file is caught.
export async function POST(req: Request) {
  const { paths } = (await req.json()) as { paths: string[] };
  if (!Array.isArray(paths) || paths.length > 500 || paths.some((p) => !p.startsWith("uploads/files/") || p.includes("..")))
    return NextResponse.json({ error: "Bad paths" }, { status: 400 });
  const sizes: Record<string, number | null> = {};
  const queue = [...paths];
  const worker = async () => {
    while (queue.length) {
      const p = queue.shift()!;
      try {
        sizes[p] = (await head(p)).size;
      } catch {
        sizes[p] = null; // not stored (yet)
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  return NextResponse.json({ sizes });
}
