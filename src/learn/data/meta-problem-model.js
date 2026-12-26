/* The walkers of the lesson Meta-Learning Problem Formulation, in exact formulas. Paces in minutes per kilometre. */
export const MU = 12, SIGMA_TASK = 1.5, SIGMA = 3;

export const bestWeight = (k, spread = SIGMA_TASK) => spread ** 2 / (spread ** 2 + SIGMA ** 2 / k);
/** Avoidable error over the whole family. */
export const familyError = (theta, alpha, k, spread = SIGMA_TASK) => (1 - alpha) ** 2 * (spread ** 2 + (theta - MU) ** 2) + alpha ** 2 * SIGMA ** 2 / k;
/** The same for one person with a known typical pace. */
export const personError = (pace, alpha, k) => (1 - alpha) ** 2 * (pace - MU) ** 2 + alpha ** 2 * SIGMA ** 2 / k;

const uniform = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Standard normal draws from a fixed seed. */
export function normals(n, seed) {
  const u = uniform(seed), out = [];
  while (out.length < n) { const r = Math.sqrt(-2 * Math.log(1 - u())), a = 2 * Math.PI * u(); out.push(r * Math.cos(a), r * Math.sin(a)); }
  return out.slice(0, n);
}

const z = normals(180, 8);
/** 60 people: [mean of k support walks, mean of 5 later walks, typical pace]. The same draws at every setting. */
export const people = (spread, k) => Array.from({ length: 60 }, (_, i) => {
  const pace = MU + spread * z[3 * i];
  return [pace + SIGMA / Math.sqrt(k) * z[3 * i + 1], pace + SIGMA / Math.sqrt(5) * z[3 * i + 2], pace];
});

/* ---- the two loops: 200 stored people, four in each outer step */
const w = normals(200 * 8, 21);
export const PAST = Array.from({ length: 200 }, (_, i) => {
  const pace = MU + SIGMA_TASK * w[8 * i], walk = j => pace + SIGMA * w[8 * i + j];
  return { support: [walk(1), walk(2)], query: [3, 4, 5, 6, 7].map(walk) };
});
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
export const groupAt = step => [0, 1, 2, 3].map(j => (4 * step + j) % 200);
export const START = { step: 0, theta: 8, alpha: 0.5 };
export const OUTER = { theta: 0.1, alpha: 0.004 };
export function outerStep({ step, theta, alpha }, scoreOn) {
  let a = 0, b = 0;
  for (const i of groupAt(step)) {
    const { support, query } = PAST[i], m = mean(support), e = theta - alpha * (theta - m) - mean(scoreOn === 'query' ? query : support);
    a += e * (1 - alpha) / 4; b += e * (m - theta) / 4;
  }
  return { step: step + 1, theta: theta - OUTER.theta * a, alpha: alpha - OUTER.alpha * b };
}

/* ---- half the people are runners with average typical pace r */
const S2 = SIGMA ** 2 / 2, W = SIGMA_TASK ** 2 / (SIGMA_TASK ** 2 + S2), V = SIGMA_TASK ** 2 + S2;
const bell = (m, c) => Math.exp(-((m - c) ** 2) / (2 * V)) / Math.sqrt(2 * Math.PI * V);
export function bestCurve(m, r) {
  const a = bell(m, MU), b = bell(m, r), p = a + b > 0 ? a / (a + b) : m > (MU + r) / 2 ? 1 : 0;
  return p * (MU + W * (m - MU)) + (1 - p) * (r + W * (m - r));
}
export function mixtureErrors(r) {
  let doubt = 0;
  for (let i = 0; i <= 2000; i += 1) { const m = r - 14 + i * (MU - r + 28) / 2000, a = bell(m, MU), b = bell(m, r); if (a + b > 0) doubt += 0.5 * a * b / (a + b) * (MU - r + 28) / 2000; }
  const between = SIGMA_TASK ** 2 + ((MU - r) / 2) ** 2, slope = between / (between + S2);
  return { best: W * S2 + doubt * ((1 - W) * (MU - r)) ** 2, line: slope * S2, slope, centre: (MU + r) / 2, alone: S2 };
}
const v = normals(360, 5);
export const mixedPeople = r => Array.from({ length: 120 }, (_, i) => {
  const runner = i % 2 === 1, pace = (runner ? r : MU) + SIGMA_TASK * v[3 * i];
  return { runner, m: pace + SIGMA / Math.SQRT2 * v[3 * i + 1], later: pace + SIGMA / Math.sqrt(5) * v[3 * i + 2] };
});
