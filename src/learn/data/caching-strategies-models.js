// Browser models for the caching lesson. Each mirrors a Python programme in
// public/learn-code/caching-strategies/ (semantic_cache.py, kv_sharing.py).
import { CACHE_DATA } from './caching-strategies-data.js';

/** The stored questions ranked by similarity to query q, nearest first. */
export function neighbours(q) {
  const row = CACHE_DATA.similarity[q];
  return CACHE_DATA.stored.map((s, j) => ({ ...s, sim: row[j] })).sort((a, b) => b.sim - a.sim);
}

/** What the cache does for query q at threshold tau: served entry (or null) and whether it is right. */
export function decide(q, tau) {
  const best = neighbours(q)[0];
  if (best.sim < tau) return { served: null, best, right: false };
  return { served: best, best, right: best.id === CACHE_DATA.queries[q].label };
}

/** Hits, right hits and wrong hits over all queries at threshold tau (same rule as semantic_cache.py). */
export function sweepAt(tau) {
  let right = 0, wrong = 0;
  CACHE_DATA.queries.forEach((_, q) => {
    const d = decide(q, tau);
    if (d.served) { if (d.right) right += 1; else wrong += 1; }
  });
  return { hits: right + wrong, right, wrong };
}

export const ANSWERABLE = CACHE_DATA.queries.filter(q => q.label !== null).length;

/* Fetch or recompute a prefix's KV cache (kv_sharing.py). */
export const KV_MODELS = {
  '8B': { layers: 32, kvHeads: 8, headDim: 128, params: 8.03e9 },
  '70B': { layers: 80, kvHeads: 8, headDim: 128, params: 70.6e9 },
};
export const PEAK = 989.5e12, MFU = 0.5, LATENCY = 0.001, BYTES = 2;
export const kvBytesPerToken = m => 2 * m.layers * m.kvHeads * m.headDim * BYTES;
export const recomputeSeconds = (m, tokens) => 2 * m.params * tokens / (PEAK * MFU);
export const fetchSeconds = (m, tokens, gbit) => LATENCY + kvBytesPerToken(m) * tokens / (gbit * 1e9 / 8);
export const breakEvenGbit = m => kvBytesPerToken(m) * PEAK * MFU / (2 * m.params) * 8 / 1e9;
