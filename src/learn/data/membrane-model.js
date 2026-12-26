/* The membrane of the lesson "Membrane Biophysics: Ion Gradients, Reversal Potentials and
 * Conductance", for its labs and drawings.  It is the arithmetic of
 * public/learn-code/membrane/finals.py and byhand.py written again in plain JavaScript;
 * check_labs.mjs compares the two at the points the page prints.
 * Voltages in mV, times in ms, conductances per area in mS/cm², capacitance in µF/cm². */

export const CM = 0.9;        // µF/cm²  [source: Gentet, Stuart & Clements 2000]
export const EL = -65;        // mV      [source: Gerstner et al.]
export const THETA = -50;     // mV      [choice] the mark
export const EE = 0;          // mV      [choice]
export const TAU_E = 2;       // ms      [choice]
export const TAU_C = 10;      // ms      [choice]
export const T_ON = 60;       // ms
export const T_END = 150;     // ms

const E_CHARGE = 1.602176634e-19, K_B = 1.380649e-23;
export const ktE = celsius => K_B * (celsius + 273.15) / E_CHARGE * 1e3;
export const nernst = (out, inside, z, celsius) => ktE(celsius) / z * Math.log(out / inside);

export const alpha = (x, tau) => (x > 0 ? (x / tau) * Math.exp(1 - x / tau) : 0);

/** One run of the membrane.  Returns the largest voltage and, if asked, the trace.
 *  gePeak, gcPeak in mS/cm²; ec in mV; onset of the opening in ms relative to the input. */
export function run({ tauM, gePeak, gcPeak = 0, ec = EL, onset = 0, dt = 0.025, held = 0, keep = false, every = 8 }) {
  const gL = CM / tauM, steps = Math.round(T_END / dt);
  // a conductance held open from long before starts the membrane at its steady state
  let v = (gL * EL + held * ec) / (gL + held), vmax = v;
  const trace = [];
  for (let k = 0; k < steps; k += 1) {
    const t = k * dt;
    const ge = gePeak * alpha(t - T_ON, TAU_E);
    const gc = gcPeak * alpha(t - (T_ON + onset), TAU_C) + held;
    const g = gL + ge + gc;
    const vinf = (gL * EL + ge * EE + gc * ec) / g;
    v = vinf + (v - vinf) * Math.exp(-g * dt / CM);
    if (v > vmax) vmax = v;
    if (keep && k % every === 0) trace.push([t + dt, v]);
  }
  return keep ? { vmax, trace } : { vmax };
}

/** Smallest peak excitatory conductance that brings the voltage to the mark (30 halvings). */
export function needed({ tauM, gcPeak = 0, ec = EL, onset = 0, held = 0, iters = 30 }) {
  const gL = CM / tauM;
  let lo = 0, hi = 80 * gL;
  for (let i = 0; i < iters; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (run({ tauM, gePeak: mid, gcPeak, ec, onset, held }).vmax >= THETA) hi = mid; else lo = mid;
  }
  return hi;
}

/** Natural log of (needed with the opening) / (needed without): > 0 hinders, < 0 helps. */
export function effect({ tauM, strength, ec, onset }) {
  const gL = CM / tauM;
  return Math.log(needed({ tauM, gcPeak: strength * gL, ec, onset }) / needed({ tauM }));
}

/** Steady state of the membrane with the leak and one extra conductance held open (mS/cm²). */
export function steady({ tauM, gc, ec }) {
  const gL = CM / tauM, g = gL + gc;
  return { v: (gL * EL + gc * ec) / g, tau: CM / g, gTot: g };
}

/** GHK current of one ion, outward positive, in arbitrary units (byhand.py's ghk_current). */
export function ghkCurrent(v, out, inside, z, celsius) {
  let u = z * v / ktE(celsius);
  if (Math.abs(u) < 1e-9) u = 1e-9;
  return z * u * (inside - out * Math.exp(-u)) / (1 - Math.exp(-u));
}
