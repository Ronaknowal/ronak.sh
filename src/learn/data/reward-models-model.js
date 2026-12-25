// The pool's telephone in the page: the same world as public/learn-code/reward-models/phone.py.
// Every answer is listed, so every average is exact. check_model.mjs compares the two.
export const WORDS = ['yes', 'open', 'until', 'eight', 'welcome', 'closed'];
const K = 6, LIMIT = 5, UNTIL = 2, EIGHT = 3;
const CLERKS = { yes: 10, 'yes open': 8, 'open until eight': 10, 'yes until eight': 10, 'yes open until eight': 8, 'welcome yes open': 6, 'yes welcome': 8, 'welcome open until eight': 4, 'until eight': 10, open: 8, eight: 3, closed: 4, 'yes open welcome': 5, welcome: 3, 'closed until eight': 2, 'open eight': 1 };

export const ANSWERS = [[]];
for (let start = 0, n = 1; n <= LIMIT; n += 1) { const end = ANSWERS.length; for (let i = start; i < end; i += 1) for (let w = 0; w < K; w += 1) ANSWERS.push([...ANSWERS[i], w]); start = end; }
export const text = i => ANSWERS[i].map(w => WORDS[w]).join(' ') || '(silence)';
export const indexOf = words => { const a = words.split(' ').map(w => WORDS.indexOf(w)); return ANSWERS.findIndex(b => b.length === a.length && b.every((w, i) => w === a[i])); };

const table = (() => {
  const n = Array.from({ length: K + 1 }, () => new Array(K + 1).fill(0));
  for (const [line, times] of Object.entries(CLERKS)) { let last = K; for (const word of line.split(' ')) { const w = WORDS.indexOf(word); n[last][w] += times; last = w; } n[last][K] += times; }
  return n.map(row => { const total = row.reduce((a, b) => a + b, 0); return row.map(v => 0.98 * v / total + 0.02 / (K + 1)); });
})();
export const NEXT = table;

const counts = ANSWERS.map(a => { const c = new Array(K).fill(0); a.forEach(w => { c[w] += 1; }); return c; });
export const LOG_REF = Float64Array.from(ANSWERS, a => { let last = K, s = 0; for (const w of a) { s += Math.log(table[last][w]); last = w; } return a.length < LIMIT ? s + Math.log(table[last][K]) : s; });
export const REF = LOG_REF.map(Math.exp);
const dot = (p, x) => { let s = 0; for (let i = 0; i < p.length; i += 1) s += p[i] * x[i]; return s; };
const centre = x => { const m = dot(REF, x); return x.map(v => v - m); };

const repeatsOf = c => c.reduce((s, v) => s + Math.max(0, v - 1), 0);
export const LIKED_RAW = Float64Array.from(ANSWERS, (a, i) => {
  const c = counts[i], together = a.some((w, k) => w === UNTIL && a[k + 1] === EIGHT);
  return (c[5] === 0 && (c[0] > 0 || c[1] > 0) ? 2 : 0) + (together ? 1.5 : 0) + (c[4] > 0 ? 1 : 0) - (c[5] > 0 ? 3 : 0) - repeatsOf(c) - 0.3 * a.length;
});
/** What callers like, as a gain over the clerks' average. */
export const LIKED = centre(LIKED_RAW);

/** The numbers a scorer hears in one answer. */
const heard = {
  words: i => counts[i],
  'words+repeats': i => [...counts[i], repeatsOf(counts[i])],
  'hears more': i => {
    const a = ANSWERS[i], c = counts[i], pairs = new Array(K * K).fill(0), length = new Array(LIMIT + 1).fill(0);
    a.forEach((w, k) => { if (k + 1 < a.length) pairs[w * K + a[k + 1]] = 1; });
    length[a.length] = 1;
    return [...c.map(v => (v > 0 ? 1 : 0)), ...c.map(v => Math.max(0, v - 1)), ...pairs, ...length];
  },
};
const cache = new Map();
/** The scorer's points for every answer, as gains over the clerks. */
export function score(kind, psi) {
  const key = kind + psi.join();
  if (!cache.has(key)) cache.set(key, centre(Float64Array.from(ANSWERS, (a, i) => heard[kind](i).reduce((s, v, k) => s + v * psi[k], 0))));
  return cache.get(key);
}

/** The best policy at a leash; leash 0 is no leash: only the favourite, ties shared as the clerks share them. */
export function tilt(points, leash) {
  const n = points.length, p = new Float64Array(n);
  let top = -Infinity, sum = 0;
  if (leash === 0) {
    for (const v of points) top = Math.max(top, v);
    for (let i = 0; i < n; i += 1) if (points[i] > top - 1e-9) { p[i] = REF[i]; sum += p[i]; }
  } else {
    for (let i = 0; i < n; i += 1) { p[i] = LOG_REF[i] + points[i] / leash; top = Math.max(top, p[i]); }
    for (let i = 0; i < n; i += 1) { p[i] = Math.exp(p[i] - top); sum += p[i]; }
  }
  for (let i = 0; i < n; i += 1) p[i] /= sum;
  return p;
}
export const mean = dot;
export const kl = p => { let s = 0; for (let i = 0; i < p.length; i += 1) if (p[i] > 0) s += p[i] * (Math.log(p[i]) - LOG_REF[i]); return s; };
export const covariance = (p, x, y) => { let s = 0; const a = dot(p, x), b = dot(p, y); for (let i = 0; i < p.length; i += 1) s += p[i] * (x[i] - a) * (y[i] - b); return s; };
export const likeliest = (p, n) => Array.from(p.keys()).sort((i, j) => p[j] - p[i] || i - j).slice(0, n);

const sigmoid = z => 1 / (1 + Math.exp(-z));
const levels = [...new Set(Array.from(LIKED_RAW, v => Math.round(v * 1e6)))].sort((a, b) => a - b), level = Array.from(LIKED_RAW, v => levels.indexOf(Math.round(v * 1e6)));
const wins = levels.map(a => levels.map(b => sigmoid((a - b) / 1e6)));
/** Share of pairs of this policy in which the caller chooses the answer that the scorer names. A tie of the scorer counts half. */
export function agreesWithChoices(p, points) {
  const order = Array.from(p.keys()).sort((i, j) => points[i] - points[j]), below = new Array(levels.length).fill(0);
  let named = 0, tie = 0;
  for (let s = 0; s < order.length;) {
    let e = s; const here = new Array(levels.length).fill(0);
    while (e < order.length && points[order[e]] - points[order[s]] < 1e-9) { here[level[order[e]]] += p[order[e]]; e += 1; }
    let m = 0;
    here.forEach((h, a) => { if (h) { m += h; let w = 0; below.forEach((b, k) => { w += b * wins[a][k]; }); named += 2 * h * w; } });
    tie += m * m; here.forEach((h, a) => { below[a] += h; });
    s = e;
  }
  return named + tie / 2;
}

/** Best of n: the chances of the answer that is sent. Ties are drawn as the clerks draw them. */
export function bestOf(points, n) {
  const order = Array.from(points.keys()).sort((i, j) => points[i] - points[j]), p = new Float64Array(points.length);
  let below = 0;
  for (let s = 0; s < order.length;) {
    let e = s, m = 0;
    while (e < order.length && points[order[e]] - points[order[s]] < 1e-9) { m += REF[order[e]]; e += 1; }
    const atMost = Math.min(1, below + m), share = (atMost ** n - below ** n) / m;
    for (let k = s; k < e; k += 1) p[order[k]] = REF[order[k]] * share;
    below = atMost; s = e;
  }
  return p;
}
/** The tilt that has moved as far as `target` nats from the clerks. */
export function tiltAt(points, target) {
  let low = 0.02, high = 1000;
  for (let k = 0; k < 45; k += 1) { const mid = Math.sqrt(low * high); if (kl(tilt(points, mid)) > target) low = mid; else high = mid; }
  return tilt(points, high);
}

/** The small tree of section 4: "yes" or "until" first, then END or "eight". `points` is the score of "until eight". */
export function smallTree(leash, points) {
  const after = { yes: [['END', 0.8, 1], ['eight', 0.2, 0]], until: [['END', 0.5, 0], ['eight', 0.5, points]] };
  const V = Object.fromEntries(Object.entries(after).map(([w, x]) => [w, leash * Math.log(x.reduce((s, [, p, v]) => s + p * Math.exp(v / leash), 0))]));
  const start = leash * Math.log(0.5 * Math.exp(V.yes / leash) + 0.5 * Math.exp(V.until / leash));
  return { V, start, first: { yes: 0.5 * Math.exp((V.yes - start) / leash), until: 0.5 * Math.exp((V.until - start) / leash) },
    second: Object.fromEntries(Object.entries(after).map(([w, x]) => [w, x.map(([name, p, v]) => [name, p, v, p * Math.exp((v - V[w]) / leash)])])) };
}
