/* The knocks through the sleeper-train partition, as in world.py (public/learn-code/neuro-information/):
 * exact tables and entropies for the drawings. Bits throughout. */

export const N_S = 8;
export const MEANS = Array.from({ length: N_S }, (_, i) => 1 + (11 * i) / (N_S - 1)); // 1 ... 12 knocks in the window

export function poissonPmf(k, mu) {
  let logp = -mu + k * Math.log(mu);
  for (let j = 2; j <= k; j += 1) logp -= Math.log(j);
  return Math.exp(logp);
}

/** P(K = k | S = s), counts of `top` and above pooled into the last column. */
export function exactTable(mu = MEANS, top = 20) {
  return mu.map(m => {
    const row = Array.from({ length: top + 1 }, (_, k) => poissonPmf(k, m));
    row[top] = 1 - row.slice(0, top).reduce((a, b) => a + b, 0);
    return row;
  });
}

export const entropy = p => p.reduce((h, x) => (x > 0 ? h - x * Math.log2(x) : h), 0);

/** MI of a table of probabilities or counts (rows signals, columns responses). */
export function miOfTable(T) {
  const tot = T.flat().reduce((a, b) => a + b, 0);
  const P = T.map(r => r.map(x => x / tot));
  const rows = P.map(r => r.reduce((a, b) => a + b, 0));
  const cols = P[0].map((_, j) => P.reduce((a, r) => a + r[j], 0));
  return entropy(rows) + entropy(cols) - entropy(P.flat());
}

/** Posterior over the eight signals after one count k (equal priors). */
export function posterior(k, mu = MEANS, top = 20) {
  const T = exactTable(mu, top);
  const like = T.map(r => r[Math.min(k, top)]);
  const z = like.reduce((a, b) => a + b, 0);
  return { like, post: like.map(x => x / z) };
}

/** Wolpaw's bits per selection (Thompson et al. 2014, eq. 1), 0 at or below chance. */
export function formulaBits(p, n) {
  if (p <= 1 / n) return 0;
  if (p >= 1) return Math.log2(n);
  return Math.log2(n) + p * Math.log2(p) + (1 - p) * Math.log2((1 - p) / (n - 1));
}

export const N_SYM = 28;
export const PAUSE = 2.0, PER_REP = 1.2;
export const tSel = nRep => PAUSE + PER_REP * nRep;
/** Bits per minute typed with k right selections needed to clear each wrong one. */
export const walkRate = (p, nRep, k = 1) => Math.max(1 - (k + 1) * (1 - p), 0) * Math.log2(N_SYM - 1) * 60 / tSel(nRep);

/** A small seeded generator for drawings (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const poisson = mu => { let L = Math.exp(-mu), k = 0, p = 1; do { k += 1; p *= next(); } while (p > L); return k - 1; };
  return { next, poisson };
}
