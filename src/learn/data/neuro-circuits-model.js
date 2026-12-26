/* The circuit arithmetic of the lesson "Physical Units and Circuit Foundations for Neural
 * Engineering", for the labs and drawings.  It is the arithmetic of
 * public/learn-code/neuro-circuits/circuits.py, written again in plain JavaScript;
 * check_labs.mjs compares the two at the points the page prints.
 * Impedances in ohms, frequencies in hertz, voltages in microvolts. */

export const K_B = 1.380649e-23;
export const T_BODY = 310.15;
export const F0 = 1000;
export const C_IN = 12e-12;
export const AMP_UV = 2.4;

const complex = (re, im) => ({ re, im });
const add = (a, b) => complex(a.re + b.re, a.im + b.im);
const invert = a => { const d = a.re * a.re + a.im * a.im; return complex(a.re / d, -a.im / d); };
const divide = (a, b) => { const d = b.re * b.re + b.im * b.im; return complex((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
export const magnitude = a => Math.hypot(a.re, a.im);

/** The almost-capacitor: Z_c (j f / f0)^-n. */
export function constantPhase(f, zC, n) {
  const size = zC * (f / F0) ** -n, angle = -n * Math.PI / 2;
  // cos(pi/2) is not exactly 0 in floating point; an ideal capacitor has no real part
  return complex(n === 1 ? 0 : size * Math.cos(angle), size * Math.sin(angle));
}

/** R_s, then the almost-capacitor with the leak beside it. leak = null means none. */
export function electrode(f, rS, zC, n, leak = null) {
  let element = constantPhase(f, zC, n);
  if (leak !== null) element = invert(add(invert(element), complex(1 / leak, 0)));
  return add(complex(rS, 0), element);
}

/** The Z_c that makes the electrode read z1k at 1 kHz, or null when no such electrode exists. */
export function elementFor(z1k, rS, n, leak = null) {
  if (rS >= z1k || (leak !== null && rS + leak <= z1k * 1.0005)) return null;
  let low = 1, high = 1e13;
  for (let i = 0; i < 200; i += 1) {
    const middle = Math.sqrt(low * high);
    if (magnitude(electrode(F0, rS, middle, n, leak)) < z1k) low = middle; else high = middle;
  }
  const zC = Math.sqrt(low * high);
  return Math.abs(magnitude(electrode(F0, rS, zC, n, leak)) / z1k - 1) < 1e-6 ? zC : null;
}

export const amplifierInput = (f, cIn = C_IN) => complex(0, -1 / (2 * Math.PI * f * cIn));
export const share = (zE, zIn) => magnitude(divide(zIn, add(zE, zIn)));
export const shortcutShare = (z1k, cIn = C_IN) => 1 / (1 + z1k * 2 * Math.PI * F0 * cIn);
export const ruleUv = (z1k, f1, f2) => Math.sqrt(4 * K_B * T_BODY * z1k * (f2 - f1)) * 1e6;
export const capUv = z1k => Math.sqrt(K_B * T_BODY * 2 * Math.PI * F0 * z1k) * 1e6;

/** Integral over frequency on a logarithmic grid (trapezoids in ln f). */
function area(value, f1, f2, points = 1201) {
  const step = Math.log(f2 / f1) / (points - 1);
  let sum = 0;
  for (let i = 0; i < points; i += 1) {
    const f = f1 * Math.exp(i * step);
    sum += (i === 0 || i === points - 1 ? 0.5 : 1) * value(f) * f;
  }
  return sum * step;
}

/** Everything at the amplifier's input, in microvolts. Null when no such electrode exists. */
export function budget({ peak, z1k, rS, n, leak = null, f1, f2, hash, amp = AMP_UV, cIn = C_IN }) {
  const zC = elementFor(z1k, rS, n, leak);
  if (zC === null) return null;
  const at = f => { const zE = electrode(f, rS, zC, n, leak); return { zE, beta: share(zE, amplifierInput(f, cIn)) }; };
  const flat = Math.sqrt(area(f => at(f).beta ** 2, f1, f2) / (f2 - f1));
  const thermalInput = Math.sqrt(4 * K_B * T_BODY * area(f => { const p = at(f); return p.beta ** 2 * p.zE.re; }, f1, f2)) * 1e6;
  const thermalTissue = Math.sqrt(4 * K_B * T_BODY * area(f => at(f).zE.re, f1, f2)) * 1e6;
  const hashInput = flat * hash, total = Math.sqrt(thermalInput ** 2 + amp ** 2 + hashInput ** 2);
  return { share: flat, thermalInput, thermalTissue, hashInput, amp, total, ratio: peak * flat / total };
}

/** Ratios from the rivals that use no electrode model. */
export function rivals({ peak, z1k, f1, f2, hash, amp = AMP_UV }) {
  const rule = ruleUv(z1k, f1, f2);
  return {
    peakOverHash: hash > 0 ? peak / hash : Infinity,
    datasheetRival: peak / Math.hypot(hash, amp),
    ruleAmpHash: peak / Math.sqrt(rule ** 2 + amp ** 2 + hash ** 2),
    datasheetAlone: peak / amp,
    rule,
  };
}
