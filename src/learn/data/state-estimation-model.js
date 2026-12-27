/* Small exact computations for the lesson State Estimation and System Identification for Neural
 * Dynamics, run in the browser: the punchbag's two hidden numbers (angle and speed), its glimpses and
 * the Kalman filter on them. The same equations as public/learn-code/state-estimation/lds.py
 * (kalman_filter), written for two hidden numbers and one reader. */

/** A seeded generator (mulberry32) and standard normal draws (Box-Muller), so a lab shows one fixed run. */
export function seeded(seed) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => {
    const u = Math.max(uniform(), 1e-12), v = uniform();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return { uniform, normal };
}

/** The punchbag's step: turn by 2π/period, keep `keep` of the size. State [angle, speed], speed > 0 outwards. */
export function stepMatrix(period = 10, keep = 0.97) {
  const t = 2 * Math.PI / period, c = Math.cos(t), s = Math.sin(t);
  return [[keep * c, keep * s], [-keep * s, keep * c]];
}

const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((acc, v, k) => acc + v * B[k][j], 0)));
const tr = A => A[0].map((_, j) => A.map(r => r[j]));
const mv = (A, x) => A.map(r => r[0] * x[0] + r[1] * x[1]);

/** Stationary spread of the hidden state: Σ = AΣAᵀ + Q, by repeated steps. */
export function stationarySpread(A, q) {
  let S = [[q, 0], [0, q]];
  for (let i = 0; i < 4000; i += 1) {
    const n = mul(mul(A, S), tr(A));
    S = [[n[0][0] + q, n[0][1]], [n[1][0], n[1][1] + q]];
  }
  return S;
}

/** One fixed run of the bag: pushes of variance q per tick (scaled by `push`), glimpses of the angle with
 *  reading SD `blur`; ticks in [gapFrom, gapTo) are hidden behind the pillar. The draws are the same for
 *  every setting (seed fixed); only their scale changes. */
export function bagRun({ ticks = 120, push = 1, blur = 0.5, gapFrom = 40, gapTo = 52, seed = 2023 } = {}) {
  const A = stepMatrix();
  const q = (1 - 0.97 ** 2) * push;
  const rng = seeded(seed);
  const S = stationarySpread(A, q);
  const z1 = rng.normal(), z2 = rng.normal();
  const l11 = Math.sqrt(S[0][0]), l21 = S[1][0] / l11, l22 = Math.sqrt(Math.max(S[1][1] - l21 * l21, 0));
  let x = [l11 * z1, l21 * z1 + l22 * z2];
  const truth = [], glimpse = [];
  for (let t = 0; t < ticks; t += 1) {
    if (t > 0) { const m = mv(A, x); x = [m[0] + Math.sqrt(q) * rng.normal(), m[1] + Math.sqrt(q) * rng.normal()]; }
    const noise = rng.normal();
    truth.push(x.slice());
    glimpse.push(t >= gapFrom && t < gapTo ? null : x[0] + blur * noise);
  }
  return { A, q, truth, glimpse, spread: S };
}

/** Kalman filter for one reader of the angle (readout [1, 0], reading variance r). Starts from the
 *  stationary spread. Returns per tick: predicted and corrected angle and their SD, and the gains. */
export function filterBag(glimpse, A, q, r, S) {
  let m = [0, 0], P = S.map(row => row.slice());
  const out = [];
  glimpse.forEach((y, t) => {
    if (t > 0) {
      m = mv(A, m);
      const n = mul(mul(A, P), tr(A));
      P = [[n[0][0] + q, n[0][1]], [n[1][0], n[1][1] + q]];
    }
    const pred = { m: m.slice(), sd: Math.sqrt(P[0][0]) };
    let gain = [0, 0];
    if (y !== null) {
      const s = P[0][0] + r;
      gain = [P[0][0] / s, P[1][0] / s];
      const e = y - m[0];
      m = [m[0] + gain[0] * e, m[1] + gain[1] * e];
      P = [[P[0][0] - gain[0] * P[0][0], P[0][1] - gain[0] * P[0][1]], [P[1][0] - gain[1] * P[0][0], P[1][1] - gain[1] * P[0][1]]];
    }
    out.push({ pred, m: m.slice(), sd: Math.sqrt(P[0][0]), sdSpeed: Math.sqrt(P[1][1]), gain });
  });
  return out;
}

/** The settled gain on the angle, from running the covariance alone until it stops changing. */
export function settledGain(A, q, r, S) {
  let P = S.map(row => row.slice()), g = 0;
  for (let i = 0; i < 3000; i += 1) {
    const n = mul(mul(A, P), tr(A));
    P = [[n[0][0] + q, n[0][1]], [n[1][0], n[1][1] + q]];
    const s = P[0][0] + r, k0 = P[0][0] / s, k1 = P[1][0] / s;
    P = [[P[0][0] - k0 * P[0][0], P[0][1] - k0 * P[0][1]], [P[1][0] - k1 * P[0][0], P[1][1] - k1 * P[0][1]]];
    g = k0;
  }
  return g;
}

/** Eigenvalues of a 2 × 2 matrix as [modulus, |angle|] (complex pair or two real values). */
export function eig2(M) {
  const a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1];
  const tr2 = (a + d) / 2, det = a * d - b * c, disc = tr2 * tr2 - det;
  if (disc < 0) return [{ mod: Math.sqrt(det), ang: Math.atan2(Math.sqrt(-disc), tr2) }];
  return [{ mod: Math.abs(tr2 + Math.sqrt(disc)), ang: tr2 + Math.sqrt(disc) < 0 ? Math.PI : 0 }, { mod: Math.abs(tr2 - Math.sqrt(disc)), ang: tr2 - Math.sqrt(disc) < 0 ? Math.PI : 0 }];
}

/** A change of hidden coordinates: turn by `angle` (rad) and stretch the first axis by `stretch`. */
export function transform(angle, stretch) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [[stretch * c, -stretch * s], [s, c]];
}
export function inv2(M) {
  const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  return [[M[1][1] / det, -M[0][1] / det], [-M[1][0] / det, M[0][0] / det]];
}
export { mul, tr, mv };
