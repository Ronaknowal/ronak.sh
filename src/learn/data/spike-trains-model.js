/* Arithmetic of the lesson Spike Trains, Local Field Potentials & Neural Population Activity that
 * runs in the browser: the module's spike shape (template() of the signalling programs, unchanged)
 * and the two rate estimators of world.py on spike times in ms. check_labs.mjs compares them with
 * the programs. */

export const FS = 20000;

/** The module's spike shape at FS, from -0.8 ms to 1.4 ms, trough depth 1. */
export function template(width) {
  const n = Math.round((1.4e-3 + 0.8e-3) * FS - 1e-9 * FS);
  const w = width * 1e-3, y = new Float64Array(n);
  let big = 0;
  for (let i = 0; i < n; i += 1) {
    const t = -0.8e-3 + i / FS;
    y[i] = -Math.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * Math.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2));
    big = Math.max(big, Math.abs(y[i]));
  }
  for (let i = 0; i < n; i += 1) y[i] /= big;
  return y;
}

/** Trial-averaged rate (Hz) at times `at` (ms) from a centred Gaussian kernel of SD sigma (ms).
 *  Spikes outside the scored window still count, as in world.py. */
export function kernelRate(trials, sigma, at) {
  const out = new Float64Array(at.length), norm = 1000 / (sigma * Math.sqrt(2 * Math.PI) * trials.length), reach = 5 * sigma;
  trials.forEach(train => train.forEach(s => {
    for (let i = 0; i < at.length; i += 1) {
      const u = at[i] - s;
      if (u > -reach && u < reach) out[i] += norm * Math.exp(-0.5 * (u / sigma) ** 2);
    }
  }));
  return out;
}

/** Bar histogram over [0, 1200) ms: heights in Hz for bins of `width` ms (a divisor of 1200). */
export function barRate(trials, width) {
  const nb = Math.round(1200 / width), k = new Float64Array(nb);
  trials.forEach(train => train.forEach(s => { if (s >= 0 && s < 1200) k[Math.floor(s / width)] += 1; }));
  return Array.from(k, v => 1000 * v / (trials.length * width));
}

/** A causal exponential kernel of time constant tau (ms), the one an online device can use. */
export function causalRate(trials, tau, at) {
  const out = new Float64Array(at.length), norm = 1000 / (tau * trials.length);
  trials.forEach(train => train.forEach(s => {
    for (let i = 0; i < at.length; i += 1) {
      const u = at[i] - s;
      if (u >= 0 && u < 8 * tau) out[i] += norm * Math.exp(-u / tau);
    }
  }));
  return out;
}
