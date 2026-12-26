/* Calculations behind the drawings and labs of the lesson Prototypical Networks. check_claims.py compares them with the Python programs. */
import signs from './prototypes-signs.js';

const known = new Map();
let bytes;
/** One drawing as a small bitmap address for an <image>. */
export function bitmap(at) {
  if (!bytes) bytes = Uint8Array.from(atob(signs.ink), c => c.charCodeAt(0));
  if (known.has(at)) return known.get(at);
  const file = new Uint8Array(118 + 20 * 12), view = new DataView(file.buffer), from = at * 200;
  file[0] = 66; file[1] = 77; view.setUint32(2, file.length, true); view.setUint32(10, 118, true); view.setUint32(14, 40, true);
  view.setInt32(18, 20, true); view.setInt32(22, 20, true); view.setUint16(26, 1, true); view.setUint16(28, 4, true); view.setUint32(46, 16, true);
  for (let i = 0; i < 16; i += 1) { const v = i / 15; file.set([Math.round(22 + v * 206), Math.round(25 + v * 212), Math.round(26 + v * 215), 0], 54 + 4 * i); }
  for (let y = 0; y < 20; y += 1) file.set(bytes.subarray(from + y * 10, from + y * 10 + 10), 118 + (19 - y) * 12);
  const address = `data:image/bmp;base64,${btoa(String.fromCharCode(...file))}`;
  known.set(at, address);
  return address;
}

export const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
export const average = points => points[0].map((_, k) => mean(points.map(p => p[k])));
export const squared = (a, b) => a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0);

/** What a stand-in at `a` costs for numbers `xs`, by three ways to count a miss. */
export const costs = (xs, a) => ({ squared: xs.reduce((s, x) => s + (x - a) ** 2, 0), plain: xs.reduce((s, x) => s + Math.abs(x - a), 0), largest: Math.max(...xs.map(x => Math.abs(x - a))) });
export const bestStandIns = xs => ({ squared: mean(xs), plain: [...xs].sort((p, q) => p - q)[(xs.length - 1) / 2], largest: (Math.min(...xs) + Math.max(...xs)) / 2 });

/** Weights and bias of the nearest-average rule. */
export const linearForm = c => ({ w: c.map(v => 2 * v), b: -squared(c, c.map(() => 0)) });
export const score = ({ w, b }, x) => w.reduce((s, v, k) => s + v * x[k], b);
/** Class of x if each class keeps a list of averages: [[...], [...]]. A tie goes to the first class. */
export function nearestClass(kept, x) {
  const d = kept.map(list => Math.min(...list.map(c => squared(c, x))));
  return { d, answer: d.indexOf(Math.min(...d)) };
}

export const uniform = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const normal = random => () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

/* One snippet against ten: many made-up pairs of knitters. A snippet has 30 numbers; each number is the
   knitter's own value plus chance of spread 1. Knitters' values have the variance 1 / K0 around 0. */
export const shop = { numbers: 30, K0: 2, pairs: 1500, most: 10 };
let pairs;
function makePairs() {
  const z = normal(uniform(11)), { numbers, K0, most } = shop, own = Math.sqrt(1 / K0);
  return Array.from({ length: shop.pairs }, () => [0, 1].map(() => {
    const centre = Array.from({ length: numbers }, () => own * z());
    const draw = () => centre.map(v => v + z());
    const sums = [centre.map(() => 0)];
    for (let k = 1; k <= most; k += 1) { const x = draw(), last = sums[k - 1]; sums.push(last.map((v, i) => v + x[i])); }
    return { averages: sums.slice(1).map((s, k) => s.map(v => v / (k + 1))), asked: draw() };
  }));
}
/** Margins (squared distance to the wrong stand-in minus the right one) when the first knitter left K snippets and the second ten. */
export function unevenMargins(K, rule) {
  pairs ??= makePairs();
  const { numbers, K0, most } = shop, trust = k => (rule === 'pulled' ? k / (k + K0) : 1), off = k => (rule === 'corrected' ? numbers / k : 0);
  const gap = (x, who, k) => who.averages[k - 1].reduce((s, v, i) => s + (x[i] - trust(k) * v) ** 2, 0) - off(k);
  return { few: pairs.map(([a, b]) => gap(a.asked, b, most) - gap(a.asked, a, K)), many: pairs.map(([a, b]) => gap(b.asked, a, K) - gap(b.asked, b, most)) };
}
export const share = margins => margins.filter(v => v > 0).length / margins.length;
