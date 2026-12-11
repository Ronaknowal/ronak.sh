// Models behind the Multi-Model Serving & Model Routing lesson's drawings and labs.
// They score routing decisions on the saved evaluation table (model-routing-data.js)
// exactly as public/learn-code/model-routing/routing_data.py does.
import { ROUTER, TEST_ROWS } from './model-routing-data.js';

export const ROWS = TEST_ROWS.map((r, i) => ({
  index: i, category: r[0], smallRight: r[1], largeRight: r[2], confidence: r[3],
  smallTokens: r[4], largeTokens: r[5], routerP: r[6], ruleLarge: r[7] === 1,
  promptTokens: r[8], hasCode: r[9], reasoningWords: r[10], questions: r[11],
}));

export const SMALL_START = 0.15, SMALL_PER_TOKEN = 0.008, LARGE_START = 0.45, LARGE_PER_TOKEN = 0.022;
export const smallLatency = r => SMALL_START + SMALL_PER_TOKEN * r.smallTokens;
export const largeLatency = r => LARGE_START + LARGE_PER_TOKEN * r.largeTokens;

const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
export function percentile(xs, q) {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const k = Math.max(1, Math.ceil(s.length * q / 100));
  return s[k - 1];
}

export const ALWAYS_SMALL_QUALITY = mean(ROWS.map(r => r.smallRight));
export const ALWAYS_LARGE_QUALITY = mean(ROWS.map(r => r.largeRight));

/** Every request tries the small model; answers with confidence below tau go to the large model. */
export function cascade(tau, ratio, rows = ROWS) {
  let right = 0, accepted = 0, wrongKept = 0, keptRight = 0, escalatedSmallRight = 0;
  const direct = [], escalated = [];
  for (const r of rows) {
    if (r.confidence >= tau) {
      accepted += 1; right += r.smallRight; direct.push(smallLatency(r));
      if (r.smallRight) keptRight += 1; else wrongKept += 1;
    } else {
      right += r.largeRight; escalated.push(smallLatency(r) + largeLatency(r));
      if (r.smallRight) escalatedSmallRight += 1;
    }
  }
  const h = accepted / rows.length;
  return {
    h, quality: right / rows.length, cost: ratio + (1 - h), keptRight, wrongKept,
    escalatedSmallRight, escalatedSmallWrong: rows.length - accepted - escalatedSmallRight,
    direct, escalated,
  };
}

/** Route to the large model when the learned router's P(small right) is below theta. */
export function learned(theta, ratio, rows = ROWS) {
  let right = 0, large = 0;
  for (const r of rows) {
    const big = r.routerP < theta;
    if (big) { large += 1; right += r.largeRight; } else right += r.smallRight;
  }
  return { toLarge: large / rows.length, quality: right / rows.length, cost: (large + ratio * (rows.length - large)) / rows.length };
}

export function rules(ratio, rows = ROWS) {
  let right = 0, large = 0;
  for (const r of rows) {
    if (r.ruleLarge) { large += 1; right += r.largeRight; } else right += r.smallRight;
  }
  return { toLarge: large / rows.length, quality: right / rows.length, cost: (large + ratio * (rows.length - large)) / rows.length };
}

/** A router that knew both answers: small whenever the small model is right. */
export function perfect(ratio, rows = ROWS) {
  let right = 0, large = 0;
  for (const r of rows) {
    if (r.smallRight) right += 1; else { large += 1; right += r.largeRight; }
  }
  return { toLarge: large / rows.length, quality: right / rows.length, cost: (large + ratio * (rows.length - large)) / rows.length };
}

export const TAUS = Array.from({ length: 56 }, (_, i) => Math.round((-5.5 + i * 0.1) * 10) / 10);
export const THETAS = Array.from({ length: 101 }, (_, i) => i / 100);

/** The cheapest point of a curve whose quality reaches the target, or null. */
export function cheapest(points, target) {
  let best = null;
  for (const p of points) if (p.quality >= target - 1e-12 && (!best || p.cost < best.cost - 1e-12)) best = p;
  return best;
}

/** The learned router's arithmetic for one row: standardised features, contributions, z and p. */
export const FEATURE_NAMES = ['log prompt tokens', 'has code', 'reasoning phrases', 'questions'];
export function routerTrace(r) {
  const raw = [Math.log(r.promptTokens), r.hasCode, r.reasoningWords, r.questions];
  const x = raw.map((v, j) => (v - ROUTER.mean[j]) / ROUTER.std[j]);
  const parts = x.map((v, j) => ROUTER.w[j] * v);
  const z = ROUTER.b + parts.reduce((a, b) => a + b, 0);
  return { raw, x, parts, b: ROUTER.b, z, p: 1 / (1 + Math.exp(-z)) };
}

/** 32-bit FNV-1a, as in champion_challenger.py. */
export function fnv1a(text) {
  let h = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text)) {
    h ^= byte;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
export const arm = (key, percent) => (fnv1a(key) % 100 < percent ? 'challenger' : 'champion');

export function histogram(values, width, bins) {
  const counts = new Array(bins).fill(0);
  for (const v of values) counts[Math.min(bins - 1, Math.floor(v / width))] += 1;
  return counts;
}
