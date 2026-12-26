/* What the drawings and labs of the lesson on joint embedding predictive architectures compute.
 * The hand case follows under_the_cat.py, the holes follow holes.py, the quilts follow quilts.py. */

export function dice(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ------------------------------------------------ four hidden threads */
const CLOTH = { narrow: [1, -1, 1, -1], wide: [1, 1, -1, -1] };
export const changes = v => v.slice(1).filter((x, i) => x !== v[i]).length;
export function ways(cloth, all) {
  const offsets = all ? [0, 1, 2, 3] : cloth === 'narrow' ? [0, 1] : [0, 2];
  return offsets.map(o => CLOTH[cloth].map((_, i) => CLOTH[cloth][(i + o) % 4]));
}
const ASK = { drawing: v => v, count: v => [changes(v)], both: v => [changes(v), v[0]], word: () => [0] };
/** The best single answer under squared error is the mean; what is left is the variance, averaged over the numbers of the answer. */
export function best(cloth, all, asked) {
  const w = ways(cloth, all), a = w.map(ASK[asked]), answer = a[0].map((_, i) => a.reduce((s, v) => s + v[i], 0) / a.length);
  const left = a.reduce((s, v) => s + v.reduce((t, x, i) => t + (x - answer[i]) ** 2, 0) / v.length, 0) / a.length;
  return { ways: w, answers: a, answer, left };
}
/** Cost of a pair: what is seen, and what is hidden. */
export function energy(seen, hidden, asked) {
  if (asked === 'word') return 0;
  if (asked === 'drawing') return hidden.reduce((s, x) => s + x * x, 0) / 4;
  return ({ narrow: 3, wide: 1 }[seen] - changes(hidden)) ** 2;
}
export const HIDDEN = [['narrow, way 1', [1, -1, 1, -1]], ['narrow, way 2', [-1, 1, -1, 1]], ['wide, way 1', [1, 1, -1, -1]], ['wide, way 2', [-1, -1, 1, 1]], ['even grey', [0, 0, 0, 0]]];

/* ------------------------------------------------ holes on an 8 x 8 grid, pieces of 2 x 2 patches */
export const SHOWN = 20;
export function holes({ count, size, how, seed }) {
  const luck = dice(seed), asked = Array(64).fill(false);
  for (let b = 0; b < count; b += 1) {
    const area = 64 * size, ratio = 0.75 + 0.75 * luck(), side = v => Math.max(1, Math.min(8, Math.round(v)));
    const tall = side(Math.sqrt(area * ratio)), wide = side(Math.sqrt(area / ratio)), top = Math.floor(luck() * (9 - tall)), left = Math.floor(luck() * (9 - wide));
    for (let r = top; r < top + tall; r += 1) for (let c = left; c < left + wide; c += 1) asked[r * 8 + c] = true;
  }
  const shuffle = list => { const v = [...list]; for (let i = v.length - 1; i > 0; i -= 1) { const j = Math.floor(luck() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
  const all = Array.from({ length: 64 }, (_, i) => i), targets = how === 'scattered' ? shuffle(all).slice(0, asked.filter(Boolean).length) : all.filter(i => asked[i]);
  const free = shuffle(all.filter(i => !targets.includes(i))), shown = free.slice(0, SHOWN), piece = p => Math.floor(p / 16) * 4 + Math.floor((p % 8) / 2);
  const seen = new Set(shown.map(piece)), blind = targets.filter(p => !seen.has(piece(p)));
  return { targets, shown, blind, share: targets.length ? blind.length / targets.length : 0 };
}
/** Average over many drawings, so that one lucky drawing does not mislead. */
export function averageShare(setting, times = 400) {
  let blind = 0, targets = 0;
  for (let s = 1; s <= times; s += 1) { const h = holes({ ...setting, seed: 1000 + s }); blind += h.blind.length; targets += h.targets.length; }
  return blind / targets;
}

/* ------------------------------------------------ a quilt */
/** Brightness between 0 and 255. kind 0 to 7: four directions, two widths. pieces: threads in the side of a piece (32: uncut). */
export function quilt({ kind = 0, seed = 1, grain = 0.1, side = 32, piece = 8, stripe = 0.1 }) {
  const luck = dice(seed), angle = (kind % 4) * Math.PI / 4, width = kind < 4 ? 5 : 8, n = Math.ceil(side / piece), offset = Array.from({ length: n * n }, () => 2 * Math.PI * luck());
  const normal = () => Math.sqrt(-2 * Math.log(1 - luck())) * Math.cos(2 * Math.PI * luck());
  return Array.from({ length: side * side }, (_, p) => { const r = Math.floor(p / side), c = p % side;
    return 128 + 330 * (stripe * Math.sin(2 * Math.PI / width * (Math.cos(angle) * c + Math.sin(angle) * r) + offset[Math.floor(r / piece) * n + Math.floor(c / piece)]) + (grain ? grain * normal() : 0)); });
}

const CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** A square grey picture as a data address (a small bitmap file). */
export function pictureAddress(values, side) {
  const wide = Math.ceil(side / 4) * 4, offset = 1078, size = offset + wide * side, bytes = new Uint8Array(size);
  const put = (at, v, n) => { for (let i = 0; i < n; i += 1) bytes[at + i] = (v >>> (8 * i)) & 255; };
  bytes[0] = 66; bytes[1] = 77; put(2, size, 4); put(10, offset, 4); put(14, 40, 4); put(18, side, 4); put(22, side, 4); put(26, 1, 2); put(28, 8, 2); put(34, wide * side, 4); put(46, 256, 4);
  for (let i = 0; i < 256; i += 1) { bytes[54 + 4 * i] = i; bytes[55 + 4 * i] = i; bytes[56 + 4 * i] = i; }
  for (let i = 0; i < side; i += 1) for (let j = 0; j < side; j += 1) bytes[offset + (side - 1 - i) * wide + j] = Math.max(0, Math.min(255, Math.round(values[i * side + j])));
  let text = '';
  for (let i = 0; i < size; i += 3) { const v = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0); text += CODE[v >> 18] + CODE[(v >> 12) & 63] + (i + 1 < size ? CODE[(v >> 6) & 63] : '=') + (i + 2 < size ? CODE[v & 63] : '='); }
  return `data:image/bmp;base64,${text}`;
}
