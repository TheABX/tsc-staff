// Works out when a screenshot was taken, from the photo's own metadata.
// iPhone screenshots carry it in EXIF (DateTimeOriginal) and/or XMP (DateCreated); both are the phone's local time.
// Runs in the browser, so local time here is the phone's time zone.
import exifr from "exifr";

const FIELDS = ["DateTimeOriginal", "CreateDate", "DateCreated", "DateTimeDigitized", "ModifyDate", "DateTime"];

function toMs(v: unknown): number | null {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.getTime();
  if (typeof v !== "string") return null;
  // "2026:12:12 18:05:31" or "2026-12-12T18:05:31(.sss)(+11:00)"
  const m = v.match(/(\d{4})[:-](\d{2})[:-](\d{2})[ T](\d{2}):(\d{2}):?(\d{2})?(?:\.\d+)?\s*(Z|[+-]\d{2}:?\d{2})?/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s = "0", tz] = m;
  if (tz) return Date.parse(`${y}-${mo}-${d}T${h}:${mi}:${s.padStart(2, "0")}${tz === "Z" ? "Z" : tz.length === 5 ? `${tz.slice(0, 3)}:${tz.slice(3)}` : tz}`);
  return new Date(+y, +mo - 1, +d, +h, +mi, +s).getTime();
}

export async function photoTakenAt(bytes: ArrayBuffer, lastModified?: number): Promise<{ at: number; from: "photo" | "file" } | null> {
  try {
    const meta = await exifr.parse(bytes, { tiff: true, exif: true, xmp: true, ifd0: {}, mergeOutput: true, reviveValues: true } as any);
    if (meta) for (const f of FIELDS) {
      const ms = toMs(meta[f]);
      if (ms && ms > Date.UTC(2015, 0, 1)) return { at: ms, from: "photo" };
    }
  } catch {
    /* no readable metadata */
  }
  // Fallback: the file's own date. Safari sometimes sets this to the moment you picked it, so it's flagged on the review screen.
  return lastModified ? { at: lastModified, from: "file" } : null;
}
