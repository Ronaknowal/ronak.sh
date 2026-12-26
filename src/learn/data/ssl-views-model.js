/* Exact models of the lesson on views. The same numbers come from public/learn-code/ssl-views/by_hand.py. */

/* ------------------------------------------------ the tin of 100 buttons */
export const PROPERTIES = ['colour', 'holes', 'size'];
export const TIN = [
  { colour: 'amber', holes: 'two', size: 'small', n: 18 }, { colour: 'amber', holes: 'two', size: 'large', n: 4 },
  { colour: 'amber', holes: 'four', size: 'small', n: 14 }, { colour: 'amber', holes: 'four', size: 'large', n: 4 },
  { colour: 'blue', holes: 'two', size: 'small', n: 6 }, { colour: 'blue', holes: 'two', size: 'large', n: 20 },
  { colour: 'blue', holes: 'four', size: 'small', n: 6 }, { colour: 'blue', holes: 'four', size: 'large', n: 28 },
];
/** Piles of buttons that look the same once the merged properties no longer count. */
export function piles(merged, tin = TIN) {
  const kept = PROPERTIES.filter(p => !merged.includes(p)), out = new Map();
  tin.forEach(kind => { const key = kept.map(p => kind[p]).join(' '); out.set(key, [...(out.get(key) ?? []), kind]); });
  return [...out].map(([name, kinds]) => ({ name, kinds, n: kinds.reduce((s, k) => s + k.n, 0) }));
}
/** Best score still possible for a task: the commonest answer of every pile. */
export function ceiling(task, merged, tin = TIN) {
  return piles(merged, tin).reduce((total, { kinds }) => {
    const count = {};
    kinds.forEach(k => { count[k[task]] = (count[k[task]] ?? 0) + k.n; });
    return total + Math.max(...Object.values(count));
  }, 0);
}

/* ------------------------------------------------ the dial */
const rad = d => d * Math.PI / 180;
export const sharedColour = s => (s === 0 ? 1 : (Math.sin(rad(s)) / rad(s)) ** 2);
/** Families half a circle apart, one hue each: how often the best rule names the family from one view. */
export const bestFamily = s => (s <= 90 ? 1 : 90 / s);
/** Hue 0 is amber, 180 is blue: the colour of a button with this grey, turned round the grey axis. */
export function buttonColour(hue, grey = 0.55) {
  const a = rad(hue), c = [0.17, 0, -0.17], k = 1 / Math.sqrt(3), cos = Math.cos(a), sin = Math.sin(a);
  const cross = [k * (c[2] - c[1]), k * (c[0] - c[2]), k * (c[1] - c[0])];
  return `rgb(${c.map((v, i) => Math.round(255 * Math.min(1, Math.max(0, grey + v * cos + cross[i] * sin)))).join(' ')})`;
}
export function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ------------------------------------------------ reading a coin toss */
const BUTTONS = 12, SHOTS = 4, SPREAD = 0.085, SEED = 8;
/** Twelve buttons, four photographs each, as points in a plane. Two holes stand on one side, four on the other. */
export const PHOTOS = (() => {
  const r = random(SEED), bell = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const places = [[0.12, 0.2], [0.3, 0.14], [0.17, 0.5], [0.36, 0.42], [0.13, 0.82], [0.35, 0.78], [0.63, 0.17], [0.85, 0.24], [0.62, 0.5], [0.87, 0.55], [0.66, 0.84], [0.88, 0.84]];
  return places.flatMap(([x, y], button) => Array.from({ length: SHOTS }, (_, shot) => ({ button, shot, x: x + SPREAD * bell(), y: y + SPREAD * bell(), four: button >= 6 ? 1 : 0 })));
})();
const NEW = [2, 5, 7, 10];                                   // the buttons kept apart when the split is by button
export const asked = (photo, split) => (split === 'photograph' ? photo.shot === 3 : NEW.includes(photo.button));
export function coins(toss) { const r = random(1000 + toss); return Array.from({ length: BUTTONS }, () => (r() < 0.5 ? 0 : 1)); }
export function readLabels(label, split, toss) {
  const coin = coins(toss), truth = p => (label === 'coin' ? coin[p.button] : p.four);
  const known = PHOTOS.filter(p => !asked(p, split));
  return PHOTOS.map(p => {
    if (!asked(p, split)) return { ...p, asked: false, label: truth(p) };
    const near = known.reduce((best, q) => { const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; return !best || d < best.d ? { d, q } : best; }, null).q;
    return { ...p, asked: true, label: truth(p), said: truth(near), near };
  });
}
export const share = rows => { const a = rows.filter(r => r.asked); return [a.filter(r => r.said === r.label).length, a.length]; };
export function averageShare(label, split, tosses = 200) {
  let total = 0;
  for (let t = 0; t < tosses; t += 1) { const [right, all] = share(readLabels(label, split, t)); total += right / all; }
  return total / tosses;
}
