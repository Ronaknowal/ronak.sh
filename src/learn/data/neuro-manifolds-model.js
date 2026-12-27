/* The rain gun on an even ring, computed exactly (no sampling), for the lesson
 * Dimensionality Reduction & Manifold Analysis for Neural Data.
 *
 * Gauge i at direction 2*pi*(i + 1/2)/N, all of the same size A (peak clicks per bin), background R0.
 * Jet direction uniform; pressure G lognormal with mean 1 and log-SD sigPres, independent of the jet.
 * The axes are the mean pattern (all gauges wetter) and pairs of Fourier axes cos/sin(n xi_i):
 *   pair n >= 1, each axis:  N * E[G^2] * A^2 * (I_n(nu) e^-nu)^2
 *   mean pattern:            N * Var(G) * (R0 + A I_0(nu) e^-nu)^2
 * (derivations 6.4 and 6.5 of the lesson record). I_n e^-nu is computed by the integral
 * (1/pi) * int_0^pi exp(nu (cos t - 1)) cos(n t) dt, by the trapezoid rule on 4,000 steps. */

export const N_EVEN = 60, R0 = 0.1, A = 2;

export function besselScaled(n, nu, steps = 4000) {
  let s = 0;
  for (let k = 0; k <= steps; k += 1) {
    const t = Math.PI * k / steps;
    const f = Math.exp(nu * (Math.cos(t) - 1)) * Math.cos(n * t);
    s += (k === 0 || k === steps ? 0.5 : 1) * f;
  }
  return s / steps;
}

/** Axis variances in decreasing order, each tagged with its kind ('pattern' or harmonic n). */
export function ringSpectrum(nu, sigPres = 0, nmax = 40) {
  const eg2 = Math.exp(sigPres * sigPres), vg = eg2 - 1;
  const axes = [];
  for (let n = 1; n <= nmax; n += 1) {
    const v = N_EVEN * eg2 * (A * besselScaled(n, nu)) ** 2;
    axes.push({ kind: n, part: 'cos', v }, { kind: n, part: 'sin', v });
  }
  if (vg > 0) axes.push({ kind: 'pattern', part: '', v: N_EVEN * vg * (R0 + A * besselScaled(0, nu)) ** 2 });
  return axes.sort((a, b) => b.v - a.v);
}

export const participation = vs => vs.reduce((a, b) => a + b, 0) ** 2 / vs.reduce((a, b) => a + b * b, 0);
export function countFor(vs, share) {
  const total = vs.reduce((a, b) => a + b, 0);
  let c = 0;
  for (let i = 0; i < vs.length; i += 1) { c += vs[i]; if (c / total >= share - 1e-12) return i + 1; }
  return vs.length;
}

/** Tuning bump of one gauge, relative to its peak: exp(nu (cos d - 1)). */
export const bump = (d, nu) => Math.exp(nu * (Math.cos(d) - 1));

/** Score of a clean state (jet xi, pressure G) on an axis of the exact spectrum, in sqrt(clicks^2) units. */
export function axisScore(axis, xi, G, nu) {
  if (axis.kind === 'pattern') return (G - 1) * Math.sqrt(N_EVEN) * (R0 + A * besselScaled(0, nu));
  const amp = G * 2 * A * besselScaled(axis.kind, nu) * Math.sqrt(N_EVEN / 2);
  return amp * (axis.part === 'cos' ? Math.cos(axis.kind * xi) : Math.sin(axis.kind * xi));
}
