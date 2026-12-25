/* Exact models of the SAC lesson. The same numbers come from public/learn-code/sac/*.py. */

/** tau log sum e^(q/tau); the maximum at temperature 0. */
export const softMax = (q, tau) => {
  const top = Math.max(...q);
  return tau === 0 ? top : top + tau * Math.log(q.reduce((s, v) => s + Math.exp((v - top) / tau), 0));
};
export const softmaxPolicy = (q, tau) => {
  const top = Math.max(...q);
  if (tau === 0) { const n = q.filter(v => v === top).length; return q.map(v => (v === top ? 1 / n : 0)); }
  const v = softMax(q, tau);
  return q.map(x => Math.exp((x - v) / tau));
};
const entropyOf = p => p.reduce((s, x) => s - (x > 0 ? x * Math.log(x) : 0), 0);
const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0);

/* --------------------------------------------------------- supper */
export const GAMMA = 0.9;
const steps = (first, stew, ways) => ({ s2: [first - 1, -1, -1, -1], t2: Array(ways).fill(stew - 1) });

/** Values of a cook. kind: 'soft' (best soft policy), 'now' (random by ordinary values), both at temperature tau. */
export function supper(tau, { souffle = 10, stew = 9, ways = 4, kind = 'soft' } = {}) {
  const { s2, t2 } = steps(souffle, stew, ways), look = kind === 'soft' ? tau : 0;
  const vS2 = softMax(s2, look), qS1 = [-1 + GAMMA * vS2, -1, -1, -1], vS1 = softMax(qS1, look);
  const vT2 = softMax(t2, look), qT1 = Array(ways).fill(-1 + GAMMA * vT2), vT1 = softMax(qT1, look);
  const menu = [-1 + GAMMA * vS1, -1 + GAMMA * vT1];
  const p = { menu: softmaxPolicy(menu, tau), s1: softmaxPolicy(qS1, tau), s2: softmaxPolicy(s2, tau), t1: softmaxPolicy(qT1, tau), t2: softmaxPolicy(t2, tau) };
  const worth = bonus => {
    const v2 = dot(p.s2, s2) + bonus * entropyOf(p.s2), v1 = dot(p.s1, [-1 + GAMMA * v2, -1, -1, -1]) + bonus * entropyOf(p.s1);
    const w2 = dot(p.t2, t2) + bonus * entropyOf(p.t2), w1 = dot(p.t1, Array(ways).fill(-1 + GAMMA * w2)) + bonus * entropyOf(p.t1);
    return dot(p.menu, [-1 + GAMMA * v1, -1 + GAMMA * w1]) + bonus * entropyOf(p.menu);
  };
  return { menu, chance: p.menu, ordinary: worth(0), soft: worth(tau) };
}

/* --------------------------------------------------------- the pot */
export function pot(tau, gamma = 0.9) {
  let v = 0;
  for (let i = 0; i < 20000; i += 1) { const n = softMax([1, ...Array(3).fill(-0.2 + gamma * v)], tau); if (Math.abs(n - v) < 1e-13) break; v = n; }
  const serve = softmaxPolicy([1, ...Array(3).fill(-0.2 + gamma * v)], tau)[0];
  return { serve, moves: 1 / serve, ordinary: (serve - 0.2 * (1 - serve)) / (1 - gamma * (1 - serve)) };
}

/* --------------------------------------------------------- the squashed bell curve */
const LOG2 = Math.log(2), HALF_LOG_2PI = 0.5 * Math.log(2 * Math.PI);
const softplus = x => (x > 0 ? x + Math.log1p(Math.exp(-x)) : Math.log1p(Math.exp(x)));
export const logSlope = u => 2 * (LOG2 - u - softplus(-2 * u));
export const logNormal = (u, m, s) => -0.5 * ((u - m) / s) ** 2 - Math.log(s) - HALF_LOG_2PI;
export const logPi = (u, m, s) => logNormal(u, m, s) - logSlope(u);
export function squash(m, s, n = 4000) {
  const lo = m - 10 * s, du = 20 * s / n;
  let entropy = 0, mean = 0, top = -Infinity, peak = 0;
  for (let i = 0; i <= n; i += 1) {
    const u = lo + i * du, l = logPi(u, m, s), w = Math.exp(logNormal(u, m, s)) * du;
    entropy -= w * l; mean += w * Math.tanh(u);
    if (l > top) { top = l; peak = Math.tanh(u); }
  }
  return { entropy, mean, centre: Math.tanh(m), peak, top: Math.exp(top) };
}

/* --------------------------------------------------------- two humps */
export const humps = a => Math.exp(-(((a - 0.6) / 0.2) ** 2)) + 0.9 * Math.exp(-(((a + 0.6) / 0.2) ** 2));
export function freePolicy(tau, n = 400) {
  const a = Array.from({ length: n + 1 }, (_, i) => -1 + 2 * i / n), w = a.map(x => Math.exp((humps(x) - 1) / tau));
  const area = w.reduce((s, v, i) => s + v * (i % n ? 1 : 0.5), 0) * 2 / n;
  return a.map((x, i) => [x, w[i] / area]);
}

/* --------------------------------------------------------- the temperature that sets itself */
export const SHARPNESS = [50, 0.5];
export const spread = (tau, size) => SHARPNESS.map(c => Math.sqrt(tau / (size * c)));
export const bellEntropy = s => 0.5 + HALF_LOG_2PI + Math.log(s);
const average = (tau, size) => { const [a, b] = spread(tau, size).map(bellEntropy); return (a + b) / 2; };
export const restTemperature = (target, size) => Math.exp(2 * (target - average(1, size)));
/** Plain steps on log tau from 1, one value for every tenth update. */
export function temperaturePath(target, size, updates = 2000, step = 0.01) {
  const out = [1];
  let log = 0;
  for (let i = 1; i <= updates; i += 1) { log -= step * (average(Math.exp(log), size) - target); if (i % 10 === 0) out.push(Math.exp(log)); }
  return out;
}
export const averageEntropy = average;
