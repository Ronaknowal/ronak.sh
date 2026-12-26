/* The arithmetic behind the labs of the lesson on listening without a transcript. */

const CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** base64 of one byte for each cell -> numbers 0 to 255. */
export function unpack(text) {
  const out = [], where = new Map([...CODE].map((c, i) => [c, i]));
  for (let i = 0; i < text.length; i += 4) {
    const [a, b, c, d] = [0, 1, 2, 3].map(k => where.get(text[i + k]) ?? 0), v = (a << 18) | (b << 12) | (c << 6) | d;
    out.push(v >> 16); if (text[i + 2] !== '=') out.push((v >> 8) & 255); if (text[i + 3] !== '=') out.push(v & 255);
  }
  return out;
}
/** A grey picture (rows of numbers 0 to 255) as a data address (BMP). */
export function pictureAddress(values, width, height) {
  const wide = Math.ceil(width / 4) * 4, offset = 1078, size = offset + wide * height, bytes = new Uint8Array(size);
  const put = (at, v, n) => { for (let i = 0; i < n; i += 1) bytes[at + i] = (v >>> (8 * i)) & 255; };
  bytes[0] = 66; bytes[1] = 77; put(2, size, 4); put(10, offset, 4); put(14, 40, 4); put(18, width, 4); put(22, height, 4); put(26, 1, 2); put(28, 8, 2); put(34, wide * height, 4); put(46, 256, 4);
  for (let i = 0; i < 256; i += 1) { bytes[54 + 4 * i] = i; bytes[55 + 4 * i] = i; bytes[56 + 4 * i] = i; }
  for (let i = 0; i < height; i += 1) for (let j = 0; j < width; j += 1) bytes[offset + (height - 1 - i) * wide + j] = Math.max(0, Math.min(255, Math.round(values[i * width + j])));
  let text = '';
  for (let i = 0; i < size; i += 3) { const v = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0); text += CODE[v >> 18] + CODE[(v >> 12) & 63] + (i + 1 < size ? CODE[(v >> 6) & 63] : '=') + (i + 2 < size ? CODE[v & 63] : '='); }
  return `data:image/bmp;base64,${text}`;
}

function random(seed) {
  let a = seed * 0x9e3779b1 >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Chance that a stretch of M frames starts at a frame, if a share of all frames is to be hidden. */
export const startChance = (share, M) => 1 - (1 - share) ** (1 / M);
/** Average number of hidden frames in a row, far from the ends of a recording. */
export const meanRun = (share, M) => share / ((1 - share) * startChance(share, M));

/** Which of T frames are hidden. Stretches may overlap and may start before the first frame. */
export function drawHoles(T, M, share, seed) {
  const next = random(seed), p = startChance(share, M), hidden = Array(T).fill(false);
  for (let s = 1 - M; s < T; s += 1) if (next() < p) for (let t = Math.max(0, s); t < Math.min(T, s + M); t += 1) hidden[t] = true;
  return hidden;
}
/** For every hidden frame: does its nearest visible frame belong to the same sound? (The earlier one, if both are equally near.) */
export function neighbour(sounds, hidden) {
  const seen = hidden.flatMap((h, t) => (h ? [] : [t]));
  if (!seen.length) return { same: 0, count: 0, runs: 1 };
  let same = 0, count = 0, runs = 0;
  hidden.forEach((h, t) => { if (!h) return; count += 1; if (t === 0 || !hidden[t - 1]) runs += 1; const near = seen.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a)); if (sounds[near] === sounds[t]) same += 1; });
  return { same, count, runs };
}
/** The same, over many draws of holes on one strip. */
export function neighbourOften(sounds, M, share, draws = 300) {
  let same = 0, count = 0;
  for (let i = 0; i < draws; i += 1) { const v = neighbour(sounds, drawHoles(sounds.length, M, share, 1000 + i)); same += v.same; count += v.count; }
  return same / count;
}

const doubt = counts => { const n = counts.reduce((a, b) => a + b, 0); return n ? -counts.reduce((a, c) => a + (c ? c / n * Math.log(c / n) : 0), 0) : 0; };
/** Share of the doubt about the sound that the name takes away. table[name][sound] = number of frames. */
export function tell(table) {
  const total = table.flat().reduce((a, b) => a + b, 0), sounds = table[0].map((_, s) => table.reduce((a, r) => a + r[s], 0)), before = doubt(sounds);
  const after = table.reduce((a, r) => a + r.reduce((x, y) => x + y, 0) / total * doubt(r), 0);
  return { before, after, told: before ? 1 - after / before : 0 };
}

/** Written minutes at which a measured curve first reaches an error. Nothing is invented between the measured points. */
export function minutesFor(errors, minutes, goal) {
  const i = errors.findIndex(e => e <= goal);
  if (i < 0) return { reached: false, above: minutes[minutes.length - 1] };
  return { reached: true, at: minutes[i], above: i ? minutes[i - 1] : null };
}
