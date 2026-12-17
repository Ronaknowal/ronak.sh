// Models behind the Mode Collapse & Training Stability figures and labs. They mirror
// ring_common.py, count_coverage.py and dirac_remedies.py in public/learn-code/mode-collapse/.

export const K = 8;
export const RADIUS = 2;
export const SD = 0.05;
export const NEAR = 3 * SD;
export const MIN_SHARE = 0.01;
export const CENTRES = Array.from({ length: K }, (_, i) => [RADIUS * Math.cos(2 * Math.PI * i / K), RADIUS * Math.sin(2 * Math.PI * i / K)]);
export const LOG4 = Math.log(4);
export const sigmoid = t => 0.5 * (1 + Math.tanh(0.5 * t));

/** A small seeded generator (mulberry32) so every drawing shows the same points on every load. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fixed noise for n points: a uniform number (which mode) and two standard normals each. */
export function fixedNoise(n, seed) {
  const r = seeded(seed);
  return Array.from({ length: n }, () => {
    const u1 = Math.max(r(), 1e-12), u2 = r(), pick = r();
    const m = Math.sqrt(-2 * Math.log(u1));
    return { pick, e1: m * Math.cos(2 * Math.PI * u2), e2: m * Math.sin(2 * Math.PI * u2) };
  });
}

/** Points from a mixture of the chosen modes, each with spread `spread` (in the units of x and y). */
export function mixtureSamples(noise, modes, spread) {
  if (!modes.length) return [];
  return noise.map(({ pick, e1, e2 }) => {
    const c = CENTRES[modes[Math.min(modes.length - 1, Math.floor(pick * modes.length))]];
    return [c[0] + spread * e1, c[1] + spread * e2];
  });
}

/** The counts of ring_common.coverage: good share, good samples per mode, modes covered. */
export function coverage(samples) {
  const perMode = Array(K).fill(0);
  let good = 0;
  samples.forEach(([x, y]) => {
    let best = 0, gap = Infinity;
    CENTRES.forEach(([cx, cy], i) => { const d = Math.hypot(x - cx, y - cy); if (d < gap) { gap = d; best = i; } });
    if (gap < NEAR) { good += 1; perMode[best] += 1; }
  });
  const n = samples.length || 1;
  return { goodShare: good / n, perMode, covered: perMode.filter(c => c >= MIN_SHARE * samples.length && c > 0).length };
}

/* The Dirac game of dirac_remedies.py: one discriminator step, then one generator step. */
function dStep(theta, psi, lr, gamma) {
  return psi + lr * (-theta * sigmoid(psi * theta) - gamma * psi);
}

function gGrad(theta, psi, lr, unroll) {
  let psiK = psi, dpsi = 0;
  for (let k = 0; k < unroll; k += 1) {
    const s = sigmoid(psiK * theta), ds = s * (1 - s);
    dpsi -= lr * (s + theta * ds * (dpsi * theta + psiK));
    psiK -= lr * theta * s;
  }
  const s = sigmoid(psiK * theta);
  return -s * (psiK + theta * dpsi);
}

/** Path of (theta, psi) from (1, 0). remedy: 'none' | 'r1' | 'rates' | 'unrolled'. */
export function diracPath(remedy, strength, steps, lr = 0.5) {
  const gamma = remedy === 'r1' ? strength : 0;
  const ratio = remedy === 'rates' ? strength : 1;
  const unroll = remedy === 'unrolled' ? Math.round(strength) : 0;
  let theta = 1, psi = 0;
  const path = [[theta, psi]];
  for (let i = 0; i < steps; i += 1) {
    psi = dStep(theta, psi, lr * ratio, gamma);
    theta -= lr * gGrad(theta, psi, lr * ratio, unroll);
    if (!Number.isFinite(theta) || !Number.isFinite(psi) || Math.abs(theta) > 1e6 || Math.abs(psi) > 1e6) break;
    path.push([theta, psi]);
  }
  return path;
}

/** Eigenvalues of the linearised R1 game, theta' = psi/2, psi' = -theta/2 - gamma psi. */
export function r1Eigen(gamma, slope = 0.5) {
  const disc = gamma * gamma / 4 - slope * slope;
  return disc >= 0
    ? { re: [-gamma / 2 + Math.sqrt(disc), -gamma / 2 - Math.sqrt(disc)], im: 0 }
    : { re: [-gamma / 2, -gamma / 2], im: Math.sqrt(-disc) };
}
