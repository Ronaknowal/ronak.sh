/* Calculations behind the drawings and labs of the lesson Matching Networks. check_claims.py compares them with leaf.py and vote.py. */
import signs from './matching-signs.js';

const known = new Map();
let bytes;
/** One drawing (row and column of make_signs.py) as a small bitmap address for an <image>. */
export function bitmap(sign, writer) {
  if (!bytes) bytes = Uint8Array.from(atob(signs.ink), c => c.charCodeAt(0));
  const name = sign * signs.writers + writer;
  if (known.has(name)) return known.get(name);
  const file = new Uint8Array(118 + 20 * 12), view = new DataView(file.buffer), from = name * 200;
  file[0] = 66; file[1] = 77; view.setUint32(2, file.length, true); view.setUint32(10, 118, true); view.setUint32(14, 40, true);
  view.setInt32(18, 20, true); view.setInt32(22, 20, true); view.setUint16(26, 1, true); view.setUint16(28, 4, true); view.setUint32(46, 16, true);
  for (let i = 0; i < 16; i += 1) { const v = i / 15; file.set([Math.round(22 + v * 206), Math.round(25 + v * 212), Math.round(26 + v * 215), 0], 54 + 4 * i); }
  for (let y = 0; y < 20; y += 1) file.set(bytes.subarray(from + y * 10, from + y * 10 + 10), 118 + (19 - y) * 12);
  const address = `data:image/bmp;base64,${btoa(String.fromCharCode(...file))}`;
  known.set(name, address);
  return address;
}

export const kinds = ['ivy', 'lilac', 'maple'];
export const album = [[8, 10], [7, 9], [1, 6], [1, 8], [2, 9], [3, 8], [9, 10], [8, 11], [9, 12]].map((at, i) => ({ at, kind: Math.floor(i / 3) }));
export const loose = [2, 6];
/** The page full of ivy: one lilac leaf, then ivy leaves in the order in which they arrive. */
export const crowd = [{ at: [3, 8], kind: 1 }, ...[[6, 9], [7, 8], [7, 6], [6, 10], [8, 8], [7, 10]].map(at => ({ at, kind: 0 }))];
export const crowdLeaf = [4, 7];
export const far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

/** Shares of the leaves in the vote, their sum for each kind, and the average share of each kind (scaled to sum to 1). */
export function ballot(leaves, asked, tau, count = kinds.length) {
  const distance = leaves.map(l => far(l.at, asked)), near = Math.min(...distance), raw = distance.map(d => Math.exp((near - d) / tau)), all = raw.reduce((s, v) => s + v, 0);
  const share = raw.map(v => v / all), sum = Array(count).fill(0), voters = Array(count).fill(0);
  leaves.forEach((l, i) => { sum[l.kind] += share[i]; voters[l.kind] += 1; });
  const mean = sum.map((s, k) => (voters[k] ? s / voters[k] : 0)), total = mean.reduce((s, v) => s + v, 0);
  return { distance, share, sum, mean: mean.map(v => v / total), voters };
}
export const best = values => values.indexOf(Math.max(...values));

/** One leaf of each kind; each measurement counts by its variance over the page. */
export function readPage(page, asked) {
  const spread = [0, 1].map(k => { const v = page.map(p => p[k]), m = v.reduce((s, x) => s + x, 0) / v.length; return v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1); });
  const plain = page.map(p => far(p, asked)), weighted = page.map(p => [0, 1].reduce((s, k) => s + spread[k] * (p[k] - asked[k]) ** 2, 0));
  return { spread, plain, weighted };
}

export const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
