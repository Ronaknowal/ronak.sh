/* The lists and the wiping rules of the lesson Memory-Augmented Neural Networks, as in laundry.py and slate.py. */

export const BASKETS = 5;

/** Best mean at first sight with perfect eyes: the m-th newcomer is right with chance 1/(n − m). */
export function firstSightCeiling(n = 5, pieces = 25) {
  let p = Array.from({ length: n + 1 }, (_, k) => (k ? 0 : 1));
  for (let t = 0; t < pieces; t += 1) p = p.map((q, k) => q * k / n + (k ? p[k - 1] * (n - k + 1) / n : 0));
  const comes = Array.from({ length: n }, (_, m) => p.slice(m + 1).reduce((a, b) => a + b, 0));
  return comes.reduce((s, c, m) => s + c / (n - m), 0) / comes.reduce((a, b) => a + b, 0);
}

/** What every basket scores for piece t. `like[t][i]`: likeness of piece t and the earlier piece i. */
export function basketScores(day, t, rule, dials) {
  return Array.from({ length: BASKETS }, (_, b) => {
    const lines = []; for (let i = 0; i < t; i += 1) if (day.basket[i] === b) lines.push(day.like[t][i]);
    if (!lines.length) return { lines: 0, score: rule === 'nearest' ? -9 : 0 };
    if (rule === 'nearest') return { lines: lines.length, score: Math.max(...lines) };
    if (rule === 'cut') return { lines: lines.length, score: Math.max(...lines) - dials.cut };
    const [a, c, d] = dials.curve;
    return { lines: lines.length, score: lines.reduce((s, x) => s + a + c * x + d * x * x, 0) / lines.length ** dials.power };
  });
}
/** Ties go to the lowest free number here; the programs draw lots. */
export function guess(scores) {
  let best = 0; scores.forEach((s, b) => { if (s.score > scores[best].score + 1e-9) best = b; });
  return best;
}

export function randomNumbers(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function stream(random, kind, customers, pieces) {
  const total = Array.from({ length: customers }, (_, k) => 1 / (k + 1)).reduce((a, b) => a + b, 0), out = [];
  let recent = [];
  for (let t = 0; t < pieces; t += 1) {
    let c;
    if (kind === 'favourites') { let u = random() * total; c = 0; while (c < customers - 1 && (u -= 1 / (c + 1)) > 0) c += 1; }
    else if (kind === 'visits' && recent.length === 3 && random() < 0.7) c = recent[Math.floor(random() * 3)];
    else c = Math.floor(random() * customers);
    recent = [c, ...recent.filter(r => r !== c)].slice(0, 3); out.push(c);
  }
  return out;
}
const FADE = 0.99; // of the usage in the published rule
/** Share of pieces, from a customer's second on, whose customer is still on the slate. As still_there in slate.py.
 *  wipe 'order' | 'recent' | 'usage'; known 'new' (one more line) | 'old' (nothing wiped, our repair) | 'published' (the least used line is wiped all the same). */
export function stillThere(day, lines, wipe, known) {
  const slate = Array(lines).fill(-1), written = slate.map((_, i) => i - 1e6), touched = [...written], use = Array(lines).fill(0), seen = new Set();
  let found = 0, asked = 0, late = -1;
  day.forEach((c, t) => {
    for (let i = 0; i < lines; i += 1) use[i] *= FADE;
    if (late >= 0) use[late] += 1;
    let k = -1; slate.forEach((s, i) => { if (s === c && (k < 0 || written[i] > written[k])) k = i; });
    if (seen.has(c)) { asked += 1; if (k >= 0) found += 1; }
    seen.add(c);
    if (k >= 0) { touched[k] = t; use[k] += 1; }
    const age = { order: written, recent: touched, usage: use }[wipe]; let v = 0; age.forEach((a, i) => { if (a < age[v]) v = i; });
    if (k >= 0 && known !== 'new') { if (known === 'published' && v !== k) slate[v] = -1; touched[k] = t + 0.5; late = k; return; }
    slate[v] = c; written[v] = t + 0.5; touched[v] = t + 0.5; late = v;
  });
  return asked ? found / asked : 1;
}
const kept = new Map();
export function slateCurve(kind, customers, wipe, known, days = 120, pieces = 60) {
  const key = [kind, customers, wipe, known].join();
  if (!kept.has(key)) {
    const random = randomNumbers(7), made = Array.from({ length: days }, () => stream(random, kind, customers, pieces));
    kept.set(key, Array.from({ length: 11 }, (_, i) => made.reduce((s, d) => s + stillThere(d, i + 2, wipe, known), 0) / days));
  }
  return kept.get(key);
}
