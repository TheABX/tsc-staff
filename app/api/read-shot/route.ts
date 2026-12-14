import { NextResponse } from "next/server";
import { readBlob, writeBlob } from "@/lib/blob";
import { readShot } from "@/lib/readShot";

export const runtime = "nodejs";
export const maxDuration = 60;

// Reads one uploaded screenshot. Results are cached next to the upload, so a re-run costs nothing.
export async function POST(req: Request) {
  const { pathname } = (await req.json()) as { pathname: string };
  const m = pathname.match(/^uploads\/files\/([a-f0-9]{64})\.(png|jpe?g)$/);
  if (!m) return NextResponse.json({ error: "Bad path" }, { status: 400 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "No Anthropic key" }, { status: 503 });
  const cache = `uploads/reads/${m[1]}.json`;
  try {
    return NextResponse.json({ read: JSON.parse((await readBlob(cache)).toString("utf8")) });
  } catch { /* not read yet */ }
  try {
    const read = await readShot(await readBlob(pathname), m[2] === "png" ? "image/png" : "image/jpeg");
    if (read) await writeBlob(cache, JSON.stringify(read), "application/json");
    return NextResponse.json({ read });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
