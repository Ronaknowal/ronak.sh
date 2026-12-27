/* The arithmetic of the lesson Biopotential Amplifiers, Analog Front Ends and ADC Design, written
 * again in JavaScript from public/learn-code/neuro-frontend/ (frontend.py, budget.py and N6's
 * circuits.py).  check_labs.mjs in the record folder compares it with the programs' saved output. */

export const V_CONV = 2.4;          // V, converter full scale at its own input [choice]
export const SPAN_AC = 6.4;         // mV, input-referred half span of the chain that removes the offset first
export const F_H = 7500;            // Hz, upper corner; the reset holds for 2.5 / F_H
export const V0 = 100;              // mV, standing offset [choice]
export const FLOOR = 10;            // uV r.m.s., the tissue floor used by the labs [choice, N6's hash level]
export const AMP = 2.4;             // uV r.m.s., first stage [source: datasheet, typical]

export const tauL = fL => 1 / (2 * Math.PI * fL);
/** The recovery rule: t_blind = tau_L ln(dV_out / V_lim), 0 if the step stays inside (seconds). */
export const recovery = (stepMv, fL, vlimMv = SPAN_AC) => (stepMv > vlimMv ? tauL(fL) * Math.log(stepMv / vlimMv) : 0);
/** The bits rule: 2^B >= 2 V_largest / sigma_tot. */
export const bitsNeeded = (largestMv, floorUv) => Math.log2(2 * largestMv * 1000 / floorUv);
/** sigma_in^2 = sigma_1^2 + (sigma_2 / G_1)^2 + ... */
export function inputReferred(sigmas, gains) {
  let total = 0, g = 1;
  sigmas.forEach((s, k) => { total += (s / g) ** 2; if (k < gains.length) g *= gains[k]; });
  return Math.sqrt(total);
}
export const hpGain = (f, fL) => f / Math.hypot(f, fL);
export const settleFor = db => db / 20 * Math.LN10;
export const crosstalkDb = tOverTau => 20 * tOverTau / Math.LN10;
export const sigmaQConv = V_CONV / 2 ** 16 / Math.sqrt(12) * 1e6;          // uV at the converter
export const stepAt = (gain, bits = 16) => V_CONV / (gain * 2 ** bits) * 1e6;  // uV at the electrode
export const limitAt = gain => V_CONV / (2 * gain) * 1e3;                     // mV at the electrode

/* ---------------------------------------------------------------- N6's electrode, and the input */
const F0 = 1000;
const cpe = (f, zc, n) => { const m = zc * (F0 / f) ** n, ph = -n * Math.PI / 2; return [m * Math.cos(ph), m * Math.sin(ph)]; };
const inv = ([a, b]) => { const d = a * a + b * b; return [a / d, -b / d]; };
export function electrode(f, rs, zc, n, rct = null) {
  let z = cpe(f, zc, n);
  if (rct) { const y = inv(z); z = inv([y[0] + 1 / rct, y[1]]); }
  return [rs + z[0], z[1]];
}
/** The Z_c that makes the electrode read z1k at 1 kHz (bisection on a log scale, as circuits.py). */
export function elementFor(z1k, rs, n, rct = null) {
  let lo = 1, hi = 1e13;
  for (let k = 0; k < 200; k += 1) {
    const mid = Math.sqrt(lo * hi), z = electrode(F0, rs, mid, n, rct);
    if (Math.hypot(z[0], z[1]) > z1k) hi = mid; else lo = mid;
  }
  return Math.sqrt(lo * hi);
}
/** |Z_e parallel Z_in| (ohm), Z_in a capacitance c (F). */
export function parallelMag(ze, f, c) {
  const zin = [0, -1 / (2 * Math.PI * f * c)];
  const y = inv(ze), yi = inv(zin);
  const z = inv([y[0] + yi[0], y[1] + yi[1]]);
  return Math.hypot(z[0], z[1]);
}

/* ---------------------------------------------------------------- lab A: the ladder */
export const LAB_T = 3;            // s shown
export const JUMP_T = 0.5;         // s, when the jump happens
export const HOLD = 2.5 / F_H;     // s

/** One chain over LAB_T seconds.  fL null = convert the offset (no high-pass).  Returns the clipped
 * stretches (s) and samplers of the electrode voltage, the stage output and the input-referred numbers. */
export function ladder({ gain, fL, jump, reset }) {
  const lim = fL === null ? limitAt(gain) : Math.min(limitAt(gain), limitAt(gain));
  const electrodeMv = t => V0 + (t >= JUMP_T ? jump : 0);
  let blind = [];
  let afterHp;
  if (fL === null) {
    afterHp = electrodeMv;
    if (V0 > lim) blind = [[0, LAB_T]];
    else if (V0 + jump > lim || V0 + jump < -lim) blind = [[JUMP_T, LAB_T]];
  } else if (reset && Math.abs(jump) > lim) {
    afterHp = t => 0;
    blind = [[JUMP_T, JUMP_T + HOLD]];
  } else {
    const tau = tauL(fL);
    afterHp = t => (t >= JUMP_T ? jump * Math.exp(-(t - JUMP_T) / tau) : 0);
    const tb = recovery(Math.abs(jump), fL, lim);
    if (tb > 0) blind = [[JUMP_T, Math.min(LAB_T, JUMP_T + tb)]];
  }
  const out = t => Math.max(-lim, Math.min(lim, afterHp(t)));
  return { lim, blind, electrodeMv, afterHp, out, step: stepAt(gain), sigmaIn: inputReferred([AMP, sigmaQConv], [gain]) };
}
