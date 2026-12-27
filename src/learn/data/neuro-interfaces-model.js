/* Arithmetic of the lesson Electrode-Tissue Interfaces, Impedance and Electrochemistry.
 * The same formulas as public/learn-code/neuro-interfaces/interface.py (the Randles circuit)
 * and pores.py (the pore line); check_labs.mjs compares both with results.json. */

export const F0 = 1000;
export const RHO_EL = 0.6;          // ohm m, from a published 5 mm disc and Newman's formula
export const CDL = 20e-6;           // F per cm^2 of real area [choice, inside the by-hand range]
export const N_CPE = 0.9;           // constant-phase exponent [choice]

/* ---------------------------------------------------------------- complex numbers */
export const cx = (re, im = 0) => ({ re, im });
export const add = (a, b) => cx(a.re + b.re, a.im + b.im);
export const mul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const div = (a, b) => { const d = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
export const inv = a => div(cx(1), a);
export const abs = a => Math.hypot(a.re, a.im);
export const phaseDeg = a => Math.atan2(a.im, a.re) * 180 / Math.PI;
const expC = a => cx(Math.exp(a.re) * Math.cos(a.im), Math.exp(a.re) * Math.sin(a.im));
const sqrtC = a => { const r = Math.sqrt(abs(a)), t = Math.atan2(a.im, a.re) / 2; return cx(r * Math.cos(t), r * Math.sin(t)); };
const tanhC = a => {
  if (a.re > 15) return cx(1);
  const e2 = expC(cx(2 * a.re, 2 * a.im));
  return div(add(e2, cx(-1)), add(e2, cx(1)));
};

/** Z_c (j f/f0)^-n */
export const cpe = (f, zC, n) => {
  const mag = zC * (f / F0) ** (-n), ang = -n * Math.PI / 2;
  return cx(mag * Math.cos(ang), mag * Math.sin(ang));
};
/** R_d tanh(s)/s, s = sqrt(j 2 pi f tau_d) */
export const diffusion = (f, rD, tauD) => {
  if (!(rD > 0)) return cx(0);
  const s = sqrtC(cx(0, 2 * Math.PI * f * tauD));
  return mul(cx(rD), div(tanhC(s), s));
};
/** The Randles circuit with a finite diffusion part: R_s + [ Z_cpe^-1 + (R_ct + Z_d)^-1 ]^-1 */
export function randles(f, { rS, zC, n, rCt, rD = 0, tauD = 10 }) {
  const branch = add(cx(rCt), diffusion(f, rD, tauD));
  return add(cx(rS), inv(add(inv(cpe(f, zC, n)), inv(branch))));
}

/** An electrode from its geometry: disc radius (m), real-area factor, leak times area (ohm cm^2), diffusion share. */
export function electrodeOf({ radius, roughness, leakArea, share = 0, tauD = 10 }) {
  const area = Math.PI * radius * radius * 1e4;             // cm^2, geometric
  const rS = RHO_EL / (4 * radius);                          // Newman, disc
  const zC = 1 / (2 * Math.PI * F0 * CDL * area * roughness); // CPE reading like C_dl at 1 kHz
  const rCt = leakArea / (area * roughness);
  return { rS, zC, n: N_CPE, rCt, rD: share * rCt, tauD, area };
}
/** where |Z_cpe| = R_ct */
export const cornerOf = e => F0 * (e.zC / e.rCt) ** (1 / e.n);

/* ---------------------------------------------------------------- the pore line (pores.py) */
const TERMS = 4000;
/** V_mouth * C_tot / I (seconds) for a current step, at time t >= 0 */
export function mouth(t, tau) {
  if (tau === 0) return t;
  let sum = 0;
  for (let m = 1; m <= TERMS; m += 1) {
    const e = Math.exp(-m * m * Math.PI * Math.PI * t / tau);
    if (e < 1e-18) break;
    sum += e / (m * m);
  }
  return t + tau / 3 - (2 * tau / (Math.PI * Math.PI)) * sum;
}
/** Double-layer voltage at depth xi (0 = mouth, 1 = bottom), in units of I R_p, for a current step */
export function profile(xi, t, tau) {
  let sum = 0;
  for (let m = 1; m <= TERMS; m += 1) {
    const e = Math.exp(-m * m * Math.PI * Math.PI * t / tau);
    if (e < 1e-18) break;
    sum += Math.cos(m * Math.PI * xi) * e / (m * m);
  }
  return t / tau + (1 / 3 - xi + xi * xi / 2) - (2 / (Math.PI * Math.PI)) * sum;
}
export function poreImpedance(f, cTot, tau, rS) {
  if (tau === 0) return add(cx(rS), inv(cx(0, 2 * Math.PI * f * cTot)));
  const q = sqrtC(cx(0, 2 * Math.PI * f * tau));
  return add(cx(rS), div(cx(tau / cTot), mul(tanhC(q), q)));
}
export const apparentC = (f, cTot, tau, rS) => -1 / (2 * Math.PI * f * poreImpedance(f, cTot, tau, rS).im);

/** Ratio of each reading's charge to the true limit (the same as pores.py's ratios). */
export function poreRatios(tau, tw, { cArea = 1e-3, radius = 25e-6, delay = 10e-6 } = {}) {
  const cTot = cArea * Math.PI * radius * radius * 1e4, rS = RHO_EL / (4 * radius), dv = 0.6;
  const qLim = dv * cTot * tw / mouth(tw, tau);
  const after = mouth(tw + delay, tau) - mouth(delay, tau);
  return {
    storage: dv * cTot / qLim,
    cE1k: dv / (2 * Math.PI * F0 * abs(poreImpedance(F0, cTot, tau, rS))) / qLim,
    imag1k: dv * apparentC(F0, cTot, tau, rS) / qLim,
    naive: dv * apparentC(1 / (2 * Math.PI * tw), cTot, tau, rS) / qLim,
    matched: dv * apparentC(4 / (Math.PI * Math.PI * tw), cTot, tau, rS) / qLim,
    measured: dv * cTot * tw / after / qLim,
  };
}

/* ---------------------------------------------------------------- the recording path (lab B) */
/** In-place radix-2 FFT of arrays re, im (length a power of two); sign -1 forward, +1 inverse (unscaled). */
export function fft(re, im, sign = -1) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = sign * 2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const ar = re[i + k], ai = im[i + k], br = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, bi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ar + br; im[i + k] = ai + bi; re[i + k + len / 2] = ar - br; im[i + k + len / 2] = ai - bi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}
/** Input impedance: C_in in parallel with a DC path R_in. */
export const inputImpedance = (f, cIn, rIn) => inv(add(cx(1 / rIn), cx(0, 2 * Math.PI * f * cIn)));
/** The share Z_in / (Z_e + Z_in) at frequency f. */
export const shareAt = (f, e, cIn, rIn) => { const zi = inputImpedance(f, cIn, rIn); return div(zi, add(randles(f, e), zi)); };

export const RATE = 32768, SAMPLES = 8192;                  // 0.25 s at 32.768 kHz
/** A synthetic tissue voltage (microvolts): a 4 Hz wave of 300 uV and two 1 ms spikes of 120 uV. */
export function tissueSignal() {
  const v = new Float64Array(SAMPLES);
  for (let i = 0; i < SAMPLES; i += 1) {
    const t = i / RATE;
    v[i] = 300 * Math.sin(2 * Math.PI * 4 * t);
    for (const t0 of [0.08, 0.17]) {
      const u = (t - t0) / 0.00025;
      v[i] += -120 * Math.exp(-u * u) + 50 * Math.exp(-(((t - t0 - 0.0006) / 0.0004) ** 2));
    }
  }
  return v;
}
/** The voltage at the input, by multiplying each frequency of the (periodic) signal by the share. */
export function measuredSignal(v, e, cIn, rIn) {
  const re = Float64Array.from(v), im = new Float64Array(v.length), n = v.length;
  fft(re, im, -1);
  for (let k = 0; k < n; k += 1) {
    const kk = k <= n / 2 ? k : n - k;
    if (kk === 0) { re[k] = 0; im[k] = 0; continue; }       // no DC in the tissue signal
    const h = shareAt(kk * RATE / n, e, cIn, rIn), hc = k <= n / 2 ? h : cx(h.re, -h.im);
    const a = re[k], b = im[k];
    re[k] = a * hc.re - b * hc.im; im[k] = a * hc.im + b * hc.re;
  }
  fft(re, im, 1);
  return re.map(x => x / n);
}
