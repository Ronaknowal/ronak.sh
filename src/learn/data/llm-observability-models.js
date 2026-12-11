// Models behind the Observability & LLM Monitoring labs. Each function mirrors a programme in
// public/learn-code/llm-observability/ and is checked against it by verify-models.mjs in
// docs/teaching/skill-conformance-review/observability-llm-monitoring/.
import { DRIFT, LAYOUTS, SAMPLING, TTFT_SAMPLES } from './llm-observability-data.js';

export { DRIFT, LAYOUTS, SAMPLING, TTFT_SAMPLES };
export const LAYOUT_NAMES = Object.keys(LAYOUTS);

/* latency_histogram.py */
export function exactQuantile(xs, q) {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.max(0, Math.ceil(q * s.length) - 1)];
}

export function bucketCounts(xs, bounds) {
  return bounds.map(b => xs.filter(x => b === null || x <= b).length);
}

/** Prometheus histogram_quantile on cumulative counts; null in `bounds` stands for +Inf. */
export function estimateQuantile(q, bounds, cumulative) {
  const total = cumulative[cumulative.length - 1];
  const rank = q * total;
  for (let i = 0; i < bounds.length; i += 1) {
    if (cumulative[i] >= rank) {
      if (bounds[i] === null) return { value: bounds[i - 1], inInf: true, bucket: i };
      const lower = i ? bounds[i - 1] : 0;
      const below = i ? cumulative[i - 1] : 0;
      const inside = cumulative[i] - below;
      return { value: lower + (bounds[i] - lower) * (inside ? (rank - below) / inside : 0), inInf: false, bucket: i };
    }
  }
  return { value: NaN, inInf: false, bucket: -1 };
}

/* sampling.py: keep when the trace ID's low 64 bits, as a fraction of 2^64, are below the rate. */
export const headKeeps = (trace, rate) => trace[2] < rate;
export const tailKeeps = (trace, rate) => Boolean(trace[0] || trace[1]) || trace[2] < rate;
export const expectedShare = (policy, rate) => (policy === 'head' ? rate : SAMPLING.eitherShare + (1 - SAMPLING.eitherShare) * rate);
export const gbPerDay = (qps, share) => qps * 86400 * share * SAMPLING.spansPerTrace * SAMPLING.bytesPerSpan / 1e9;

/* drift.py */
export const BINS = 21;
export function driftCounts(xs) {
  const c = new Array(BINS).fill(0);
  xs.forEach(x => { c[Math.min(BINS - 1, Math.floor(x / 50))] += 1; });
  return c;
}
// Python's round() rounds halves to even; lengths are integers times a scale with two decimals.
export function roundHalfEven(v) {
  const f = Math.floor(v), d = v - f;
  if (d === 0.5) return f % 2 === 0 ? f : f + 1;
  return d > 0.5 ? f + 1 : f;
}
export const scaled = (xs, s) => xs.map(x => Math.max(1, roundHalfEven(x * s)));
export function probs(c, alpha) {
  const total = c.reduce((a, b) => a + b, 0) + alpha * c.length;
  return c.map(k => (k + alpha) / total);
}
export function psiParts(cToday, cBase, alpha) {
  const q = probs(cToday, alpha), p = probs(cBase, alpha);
  return q.map((qi, i) => (qi - p[i]) * Math.log(qi / p[i]));
}
export const psi = (cToday, cBase, alpha) => psiParts(cToday, cBase, alpha).reduce((a, b) => a + b, 0);
export function naiveKl(cToday, cBase, eps) {
  const nq = cToday.reduce((a, b) => a + b, 0), np = cBase.reduce((a, b) => a + b, 0);
  let s = 0;
  cToday.forEach((k, i) => { if (k > 0) { const q = k / nq, p = cBase[i] / np || eps; s += q * Math.log(q / p); } });
  return s;
}

/* burn_rate.py */
export const BURN = { budget: 0.01, perMinute: 1000, baseBad: 0.002, day: 1440 };
export const BURN_RULES = [
  { name: 'page 1h/5m', long: 60, short: 5, rate: 14.4 },
  { name: 'page 6h/30m', long: 360, short: 30, rate: 6 },
  { name: 'ticket 3d/6h', long: 4320, short: 360, rate: 1 },
];
export const HORIZON = 3 * 1440;

export function burnSeries(start, length, share, window, horizon = HORIZON, history = 3 * 1440) {
  const prefix = new Float64Array(history + horizon + 1);
  for (let k = 0; k < history + horizon; k += 1) {
    const m = k - history;
    prefix[k + 1] = prefix[k] + (m >= start && m < start + length ? share : BURN.baseBad);
  }
  const out = new Float64Array(horizon);
  for (let m = 0; m < horizon; m += 1) out[m] = (prefix[history + m + 1] - prefix[history + m + 1 - window]) / window / BURN.budget;
  return out;
}

export function burnAlerts(start, length, share, horizon = HORIZON) {
  return BURN_RULES.map(rule => {
    const lw = burnSeries(start, length, share, rule.long, horizon), sw = burnSeries(start, length, share, rule.short, horizon);
    const firing = [];
    for (let m = 0; m < horizon; m += 1) if (lw[m] > rule.rate && sw[m] > rule.rate) firing.push(m);
    return { ...rule, span: firing.length ? [firing[0], firing[firing.length - 1] + 1] : null, firing };
  });
}

export const budgetUsed = (length, share) => share * BURN.perMinute * length / (BURN.budget * BURN.perMinute * 30 * BURN.day);
