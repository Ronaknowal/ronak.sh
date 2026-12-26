/* Models of the three labs of Learned Optimizers & Learning to Optimize. */

/** Two turns on one string with the rule: turn = −p · (slope now) − q · (slope before). Start error 1. */
export function twoTurns(p, q, h) {
  const e1 = 1 - p * h, e2 = e1 - p * h * e1 - q * h, score = (h * e2 * e2) / 2, d1 = -h;
  return { e1, e2, score, slopeP: h * e2 * ((1 - p * h) * d1 - h * e1), slopeQ: h * e2 * -h, dropped: h * e2 * (d1 - h * e1) };
}

/** Pins: a sharp string (sharpness 1) and a sluggish one; expected squared errors, exact. */
export const strings = (sluggish, noise) => ({ h: [1, sluggish], n: [noise, noise * sluggish], A: [1, 1 / sluggish] });
const scoreOf = (A, h) => (h[0] * A[0] + h[1] * A[1]) / 2;
const turn = (A, a, { h, n }) => A.map((v, i) => (1 - a * h[i]) ** 2 * v + a * a * n[i]);
export function follow(steps, world) {
  let A = world.A; const path = [scoreOf(A, world.h)];
  for (const a of steps) { A = turn(A, a, world); path.push(scoreOf(A, world.h)); }
  return path;
}
export function greedy(turns, world) {
  const { h, n } = world, steps = []; let A = world.A;
  for (let t = 0; t < turns; t += 1) {
    const below = h[0] ** 3 * A[0] + h[1] ** 3 * A[1] + h[0] * n[0] + h[1] * n[1], a = below > 0 ? (h[0] ** 2 * A[0] + h[1] ** 2 * A[1]) / below : 0; // 0: already in tune
    steps.push(a); A = turn(A, a, world);
  }
  return steps;
}
/** Best single step for the score after `turns`: a coarse list, then a fine one around its best. */
export function bestSingle(turns, world) {
  let lo = Math.log(1e-3), hi = Math.log(1.99), best = null;
  for (const size of [300, 200]) {
    best = null; const wide = (hi - lo) / (size - 1);
    for (let i = 0; i < size; i += 1) {
      const a = Math.exp(lo + i * wide); let A = world.A, early = 0;
      for (let t = 0; t < turns; t += 1) { A = turn(A, a, world); if (t === 4) early = scoreOf(A, world.h); }
      const s = scoreOf(A, world.h); // practically 0 for several steps: the quicker one
      if (!best || (s < 1e-30 && best.score < 1e-30 ? early < best.early : s < best.score)) best = { step: a, score: s, early };
    }
    lo = Math.log(best.step) - wide; hi = Math.min(Math.log(1.99), Math.log(best.step) + wide);
  }
  return best;
}

/* Mirrored pairs, cut in windows. Step .05 on the pins of the text, 200 turns, spread .1 in the log of the step. */
function normals(seed) {
  let state = seed >>> 0;
  const uniform = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
}
export function windows(window, pairs, seed) {
  const total = 200, s = 0.1, log = Math.log(0.05), draw = normals(seed), G = 0.05; // sluggish string: sharpness .05
  // One roll of a window: returns the sum of scores and leaves the end state in x, y.
  let x = 0, y = 0;
  const roll = (u, a0, b0) => {
    const a = Math.exp(u), c = (1 - a) ** 2, d = (1 - a * G) ** 2, n = a * a; let sum = 0; x = a0; y = b0;
    for (let t = 0; t < window; t += 1) { x = c * x + n * 0.2; y = d * y + n * 0.01; sum += (x + G * y) / 2; }
    return sum;
  };
  let truncated = 0, persistent = 0;
  for (let k = 0; k < pairs; k += 1) {
    let hx = 1, hy = 20, ux = 1, uy = 20, dx = 1, dy = 20, xi = 0;
    for (let t = 0; t < total; t += window) {
      const e = s * draw(); xi += e;
      truncated += (roll(log + e, hx, hy) - roll(log - e, hx, hy)) * e;
      const up = roll(log + e, ux, uy); ux = x; uy = y;
      const down = roll(log - e, dx, dy); dx = x; dy = y;
      persistent += (up - down) * xi;
      roll(log, hx, hy); hx = x; hy = y;
    }
  }
  const scale = 2 * s * s * total * pairs;
  return { truncated: truncated / scale, persistent: persistent / scale };
}
