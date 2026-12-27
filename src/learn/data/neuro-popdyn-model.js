/* Model arithmetic for the lesson Neural Population Dynamics & Latent-State Models, the same rules as
 * public/learn-code/neuro-popdyn/popdyn.py: the free chair's step, eigenvalues of a 2 x 2 step read
 * as shrink and turn per bin, half-life and period, a seeded random stream for the illustrative
 * drawings and Lab 0, and the forward pass of the saved flow network. */

export const DT = 0.05;                       // bin width, s
export const PERIOD = 3.0;                    // the chair's period, s
export const TAU_DECAY = 15;                  // s
export const FREE_SHRINK = Math.exp(-DT / TAU_DECAY);
export const FREE_TURN = 2 * Math.PI * DT / PERIOD;
export const WALK_SHRINK = 0.85;
export const PUSH_BIN = 10;

/** One step of a shrinking turn: [x1, x2] -> shrink * rotation(turn) [x1, x2]. */
export const turnStep = (x, shrink, turn) => [shrink * (Math.cos(turn) * x[0] - Math.sin(turn) * x[1]), shrink * (Math.sin(turn) * x[0] + Math.cos(turn) * x[1])];

/** Eigenvalues of a 2 x 2 matrix [[a, b], [c, d]] as {shrink, turn} (largest modulus first). */
export function eig2([[a, b], [c, d]]) {
  const tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
  if (disc >= 0) {
    const s = Math.sqrt(disc), l1 = tr / 2 + s, l2 = tr / 2 - s;
    return [l1, l2].map(l => ({ shrink: Math.abs(l), turn: l < 0 ? Math.PI : 0 })).sort((p, q) => q.shrink - p.shrink);
  }
  const re = tr / 2, im = Math.sqrt(-disc);
  const e = { shrink: Math.hypot(re, im), turn: Math.abs(Math.atan2(im, re)) };
  return [e, e];
}

export const halfLife = (shrink, dt = DT) => (shrink >= 1 ? Infinity : dt * Math.log(2) / -Math.log(shrink));
export const periodOf = (turn, dt = DT) => (turn > 0 ? 2 * Math.PI * dt / turn : Infinity);

/** A small seeded random stream (mulberry32) with a normal draw; for drawings and Lab 0 only. */
export function stream(seed) {
  let a = seed >>> 0;
  const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const n = () => { const v = Math.max(u(), 1e-12); return Math.sqrt(-2 * Math.log(v)) * Math.cos(2 * Math.PI * u()); };
  return { u, n };
}

/** Lab 0: one free-chair trial of T bins; push (speed units) at 0.5 s or none; nudges of size sig. */
export function chairTrial({ T = 120, push = 0.8, sig = 0.01, seed = 7 }) {
  const r = stream(seed), out = [];
  let x = [0, 0];
  for (let t = 0; t < T; t += 1) {
    if (t > 0) { x = turnStep(x, FREE_SHRINK, FREE_TURN); x = [x[0] + sig * r.n(), x[1] + sig * r.n()]; }
    if (t === PUSH_BIN) x = [x[0], x[1] + push];
    out.push(x);
  }
  return out;
}

/** Forty boards: each creaks more for its own mix of tilt and speed (log rate = b + c . x). */
export function boards(seed = 3, n = 40) {
  const r = stream(seed), out = [];
  for (let i = 0; i < n; i += 1) {
    const ang = 2 * Math.PI * r.u(), g = 1.2 * Math.exp(0.3 * r.n());
    out.push({ c: [g * Math.cos(ang), g * Math.sin(ang)], b: 0.2 * r.n() });
  }
  return out;
}

/** Poisson draw with the seeded stream (Knuth; rates here stay small). */
export function poissonDraw(rate, r) {
  const L = Math.exp(-rate); let k = 0, p = 1;
  do { k += 1; p *= r.u(); } while (p > L && k < 200);
  return k - 1;
}

/** Forward pass of the saved flow network: x + W2 tanh(W1 x + b1) + b2 (row vectors, as in popdyn.py). */
export function flowStep(w, x) {
  const [W1, b1, W2, b2] = w, H = b1.length, h = new Array(H);
  for (let j = 0; j < H; j += 1) h[j] = Math.tanh(x[0] * W1[0][j] + x[1] * W1[1][j] + b1[j]);
  const out = [x[0] + b2[0], x[1] + b2[1]];
  for (let j = 0; j < H; j += 1) { out[0] += h[j] * W2[j][0]; out[1] += h[j] * W2[j][1]; }
  return out;
}
