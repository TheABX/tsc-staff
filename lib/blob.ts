import { get, list, put } from "@vercel/blob";

export async function readBlob(pathname: string): Promise<Buffer> {
  const res = await get(pathname, { access: "private", useCache: false });
  if (!res || res.statusCode !== 200) throw new Error(`Not found: ${pathname}`);
  return Buffer.from(await new Response(res.stream).arrayBuffer());
}

export async function writeBlob(pathname: string, body: Buffer | string, contentType: string) {
  return put(pathname, body, { access: "private", contentType, allowOverwrite: true, addRandomSuffix: false });
}

export async function listAll(prefix: string) {
  const out: { pathname: string; uploadedAt: Date; size: number }[] = [];
  let cursor: string | undefined;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}
