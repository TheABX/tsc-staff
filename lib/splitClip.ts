// Shared by the server renderer (lib/reelRender.ts).
/**
 * Finds where each slide's part starts in one voice clip that reads several slides.
 * The voice pauses between slides (a blank line in the text), so each boundary is the pause nearest to where the
 * slide's share of the text says it should be. Returns [start, end] in seconds for each line.
 */
export function splitClip(data: Float32Array, sampleRate: number, lines: string[]): [number, number][] {
  const step = Math.round(sampleRate * 0.01); // 10 ms frames
  const rms: number[] = [];
  for (let i = 0; i + step <= data.length; i += step) {
    let s = 0;
    for (let j = i; j < i + step; j++) s += data[j] * data[j];
    rms.push(Math.sqrt(s / step));
  }
  const sorted = [...rms].sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.95)] || 1;
  const quiet = (k: number) => rms[k] < loud * 0.06;
  let a = 0; while (a < rms.length && quiet(a)) a++; // first and last sound
  let z = rms.length - 1; while (z > a && quiet(z)) z--;
  const gaps: { mid: number; len: number; from: number; to: number }[] = [];
  for (let k = a; k <= z; k++) {
    if (!quiet(k)) continue;
    let e = k; while (e <= z && quiet(e)) e++;
    if (e - k >= 15) gaps.push({ mid: (k + e) / 2, len: e - k, from: k, to: e }); // pauses of 150 ms or more
    k = e;
  }
  const chars = lines.map((l) => l.length + 12); // a little extra per slide for the pause itself
  const totalChars = chars.reduce((x, y) => x + y, 0);
  const span = z - a;
  const cuts: { from: number; to: number }[] = [];
  let used = 0, after = a;
  for (let i = 0; i < lines.length - 1; i++) {
    used += chars[i];
    const expect = a + (span * used) / totalChars;
    // Longer pauses near the expected spot win; a pause can't be before the previous cut.
    const best = gaps.filter((g) => g.from > after && Math.abs(g.mid - expect) < span * 0.2)
      .sort((x, y) => (y.len - Math.abs(y.mid - expect) * 0.15) - (x.len - Math.abs(x.mid - expect) * 0.15))[0];
    const cut = best ? { from: best.from, to: best.to } : { from: Math.round(expect), to: Math.round(expect) };
    cuts.push(cut);
    after = cut.to;
  }
  const out: [number, number][] = [];
  let start = a;
  for (let i = 0; i < lines.length; i++) {
    const end = i < cuts.length ? cuts[i].from : z + 1;
    out.push([start / 100, end / 100]);
    if (i < cuts.length) start = cuts[i].to;
  }
  return out;
}

