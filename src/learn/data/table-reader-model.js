/* Made-up melon carts for the lesson Transformer-Based Meta-Learners: the rules of carts.py, their exact share,
 * and one trained table reader run in the page. Same formulas as public/learn-code/table-reader. */

const SURE = [0.8, 0.9, 0.97];
const steps = (n, lo, hi) => Array.from({ length: n }, (_, i) => lo + (hi - lo) * i / (n - 1));

const make = {
  step: () => [0, 1].flatMap(m => [-1, 1].flatMap(s => steps(39, -0.76, 0.76).flatMap(c => SURE.map(h => ['step', m, s, c, h])))),
  slope: () => Array.from({ length: 48 }, (_, i) => i * Math.PI / 24).flatMap(a => steps(21, -0.8, 0.8).flatMap(c => [2, 4, 8, 16].map(k => ['slope', Math.cos(a), Math.sin(a), c, k]))),
  ring: () => steps(5, -0.5, 0.5).flatMap(u => steps(5, -0.5, 0.5).flatMap(v => [0.4, 0.5, 0.6, 0.7].flatMap(r => [1, -1].flatMap(s => SURE.map(h => ['ring', u, v, r, s, h]))))),
};
const cache = {};
export const rules = kind => (cache[kind] ??= make[kind]());

export function chance(rule, [tone, patch]) {
  if (rule[0] === 'step') return rule[2] * ((rule[1] ? patch : tone) - rule[3]) > 0 ? rule[4] : 1 - rule[4];
  if (rule[0] === 'slope') return 1 / (1 + Math.exp(-rule[4] * (rule[1] * tone + rule[2] * patch - rule[3])));
  return rule[4] * (rule[3] - Math.hypot(tone - rule[1], patch - rule[2])) > 0 ? rule[5] : 1 - rule[5];
}

export const PROGRAMS = { both: ['step', 'slope'], steps: ['step'], slopes: ['slope'], all: ['step', 'slope', 'ring'] };

/** Every rule of the program counts as much as it explains the cut melons. known: [[tone, patch], sweet]; asked: [[tone, patch]]. */
export function exactShare(program, known, asked) {
  const kinds = PROGRAMS[program], fits = [];
  let best = -Infinity;
  for (const kind of kinds) for (const rule of rules(kind)) {
    let fit = -Math.log(rules(kind).length);
    for (const [x, sweet] of known) { const p = chance(rule, x); fit += Math.log(Math.max(1e-9, sweet ? p : 1 - p)); }
    fits.push([rule, fit]);
    if (fit > best) best = fit;
  }
  const out = new Float64Array(asked.length);
  let total = 0;
  for (const [rule, fit] of fits) {
    const w = Math.exp(fit - best);
    total += w;
    if (w > 1e-7) for (let i = 0; i < asked.length; i++) out[i] += w * chance(rule, asked[i]);
  }
  return Array.from(out, v => v / total);
}

/** Near neighbours, with the setting tuned in tune_rivals.py: width .4, weight of doubt .3. */
export const nearShare = (known, asked, width = 0.4, doubt = 0.3) => asked.map(q => {
  let yes = doubt / 2, all = doubt;
  for (const [x, sweet] of known) { const v = Math.exp(-((x[0] - q[0]) ** 2 + (x[1] - q[1]) ** 2) / 2 / width ** 2); all += v; if (sweet) yes += v; }
  return yes / all;
});

export function dice(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function drawCart(kind, seed, melons) {
  const next = dice(seed * 7919 + kind.length), list = rules(kind), rule = list[Math.floor(next() * list.length)];
  return { rule, melons: Array.from({ length: melons }, () => { const x = [2 * next() - 1, 2 * next() - 1]; return [x, next() < chance(rule, x) ? 1 : 0]; }) };
}
/** Average log score of forecasts q when the true chances are p; both kept between .01 and .99 as in the tables. */
export const expectedScore = (truth, said) => truth.reduce((sum, p, i) => { const q = Math.min(0.99, Math.max(0.01, said[i])); return sum + p * Math.log(q) + (1 - p) * Math.log(1 - q); }, 0) / truth.length;

/* ------------------------------------------------ ringing and dull melons */

export const FIELDS = [['ringing ones are sweet', 0.5, 0.9, 0.1], ['dull ones are sweet', 0.25, 0.1, 0.9], ['the sound says nothing', 0.25, 0.5, 0.5]];
/** cut: [ringing, sweet]. Returns the weights of the three fields and the exact share for a ringing melon. */
export function tinyShare(cut) {
  const weights = FIELDS.map(([, share, ring, dull]) => cut.reduce((w, [ringing, sweet]) => { const p = ringing ? ring : dull; return w * (sweet ? p : 1 - p); }, share));
  const total = weights.reduce((a, b) => a + b, 0);
  return { weights: weights.map(w => w / total), share: weights.reduce((sum, w, i) => sum + w * FIELDS[i][2], 0) / total };
}

/* ------------------------------------------------ the trained reader */

const erf = v => { const t = 1 / (1 + 0.3275911 * Math.abs(v)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-v * v); return v < 0 ? -y : y; };
const gelu = v => 0.5 * v * (1 + erf(v / Math.SQRT2));

export function openReader({ d, layers, heads, parts, weights }) {
  const bytes = Uint8Array.from(atob(weights), c => c.charCodeAt(0)), w = {};
  let at = 0;
  for (const [name, size, scale] of parts) { w[name] = Float32Array.from({ length: size }, (_, i) => ((bytes[at + i] << 24) >> 24) * scale); at += size; }
  return { d, layers, heads, w };
}

const line = (x, rows, a, b, W, B) => {
  const out = new Float32Array(rows * b);
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < a; i++) { const v = x[r * a + i]; if (v) for (let j = 0; j < b; j++) out[r * b + j] += v * W[i * b + j]; }
    for (let j = 0; j < b; j++) out[r * b + j] += B[j];
  }
  return out;
};
const norm = (x, rows, d, W, B) => {
  const out = new Float32Array(rows * d);
  for (let r = 0; r < rows; r++) {
    let mean = 0, square = 0;
    for (let i = 0; i < d; i++) mean += x[r * d + i] / d;
    for (let i = 0; i < d; i++) square += (x[r * d + i] - mean) ** 2 / d;
    const scale = 1 / Math.sqrt(square + 1e-5);
    for (let i = 0; i < d; i++) out[r * d + i] = (x[r * d + i] - mean) * scale * W[i] + B[i];
  }
  return out;
};

/** One pass: known melons and the blank row are seen by all, asked melons by nobody. */
export function readTable({ d, layers, heads, w }, known, asked) {
  const seen = 1 + known.length, rows = seen + asked.length, start = new Float32Array(rows * 5), k = d / heads;
  start[4] = 1;
  known.forEach(([x, sweet], i) => start.set([x[0], x[1], sweet ? 1 : -1, 1, 0], 5 * (1 + i)));
  asked.forEach((x, i) => start.set([x[0], x[1]], 5 * (seen + i)));
  let h = line(start, rows, 5, d, w['in.w'], w['in.b']);
  for (let l = 0; l < layers; l++) {
    const q = line(norm(h, rows, d, w[`${l}.norm1.w`], w[`${l}.norm1.b`]), rows, d, 3 * d, w[`${l}.qkv.w`], w[`${l}.qkv.b`]), read = new Float32Array(rows * d), fit = new Float64Array(seen);
    for (let r = 0; r < rows; r++) for (let e = 0; e < heads; e++) {
      let top = -Infinity, total = 0;
      for (let s = 0; s < seen; s++) { let v = 0; for (let i = 0; i < k; i++) v += q[r * 3 * d + e * k + i] * q[s * 3 * d + d + e * k + i]; fit[s] = v / Math.sqrt(k); if (fit[s] > top) top = fit[s]; }
      for (let s = 0; s < seen; s++) { fit[s] = Math.exp(fit[s] - top); total += fit[s]; }
      for (let s = 0; s < seen; s++) for (let i = 0; i < k; i++) read[r * d + e * k + i] += fit[s] / total * q[s * 3 * d + 2 * d + e * k + i];
    }
    const a = line(read, rows, d, d, w[`${l}.out.w`], w[`${l}.out.b`]);
    for (let i = 0; i < h.length; i++) h[i] += a[i];
    const up = line(norm(h, rows, d, w[`${l}.norm2.w`], w[`${l}.norm2.b`]), rows, d, 2 * d, w[`${l}.up.w`], w[`${l}.up.b`]).map(gelu), b = line(up, rows, 2 * d, d, w[`${l}.down.w`], w[`${l}.down.b`]);
    for (let i = 0; i < h.length; i++) h[i] += b[i];
  }
  const last = line(norm(h, rows, d, w['last.w'], w['last.b']), rows, d, 1, w['answer.w'], w['answer.b']);
  return Array.from(last.slice(seen), v => 1 / (1 + Math.exp(-v)));
}
