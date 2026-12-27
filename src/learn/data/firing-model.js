/* The arithmetic of public/learn-code/firing/hhlib.py, for the drawings and labs of the lesson
 * Hodgkin-Huxley & Leaky Integrate-and-Fire Models.  Units: mV, ms, mS/cm², µA/cm², µF/cm².
 * Membrane current is outward positive.  check_labs.mjs (record folder) compares it with the
 * saved Python runs. */

/** x / (1 − e^(−x/k)); 0/0 at x = 0, where the limit is k. */
export const xexp = (x, k) => (Math.abs(x) < 1e-7 ? k + x / 2 : x / -Math.expm1(-x / k));

export const squid = (T = 6.3) => {
  const f = 3 ** ((T - 6.3) / 10);
  return {
    name: 'squid', C: 1, gNa: 120, gK: 36, gL: 0.3, ENa: 50, EK: -77, EL: 10.6 - 65, instantM: false, T,
    rates(V) {
      const u = V + 65;
      return [0.01 * xexp(u - 10, 10), 0.125 * Math.exp(-u / 80), 0.1 * xexp(u - 25, 10), 4 * Math.exp(-u / 18),
        0.07 * Math.exp(-u / 20), 1 / (1 + Math.exp(3 - 0.1 * u))].map(r => f * r);
    },
  };
};

export const interneuron = () => ({
  name: 'interneuron', C: 1, gNa: 35, gK: 9, gL: 0.1, ENa: 55, EK: -90, EL: -65, instantM: true,
  rates(V) {
    return [5 * 0.01 * xexp(V + 34, 10), 5 * 0.125 * Math.exp(-(V + 44) / 80), 0.1 * xexp(V + 35, 10), 4 * Math.exp(-(V + 60) / 18),
      5 * 0.07 * Math.exp(-(V + 58) / 20), 5 / (Math.exp(-0.1 * (V + 28)) + 1)];
  },
});

export function steadyGates(M, V) {
  const [an, bn, am, bm, ah, bh] = M.rates(V);
  return { n: an / (an + bn), m: am / (am + bm), h: ah / (ah + bh), tn: 1 / (an + bn), tm: 1 / (am + bm), th: 1 / (ah + bh) };
}

export function steadyCurrent(M, V, gc = 0, Ec = 0) {
  const { n, m, h } = steadyGates(M, V);
  return M.gNa * m ** 3 * h * (V - M.ENa) + M.gK * n ** 4 * (V - M.EK) + M.gL * (V - M.EL) + gc * (V - Ec);
}

/** The lowest voltage where the steady current equals I. */
export function rest(M, I = 0) {
  let lo = -90, hi = -90;
  for (let v = -90; v < -30; v += 0.05) { if (steadyCurrent(M, v) - I > 0) { hi = v; lo = v - 0.05; break; } }
  for (let i = 0; i < 60; i += 1) { const mid = (lo + hi) / 2; if (steadyCurrent(M, mid) - I > 0) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}

/**
 * One membrane, exponential Euler (gates exactly towards their steady value for the voltage at the
 * start of the step, then V exactly towards the voltage the new conductances settle at).
 * drive(t) gives the injected current; gc is a conductance held at Ec (default: rest).
 * Returns samples every `every` steps and the spike times (upward crossings of −20 mV).
 */
export function simulate(M, { drive, T, dt = 0.01, gc = 0, Ec, every = 10, V0 }) {
  const v0 = V0 ?? rest(M);
  const ec = Ec ?? v0;
  let V = v0;
  let { n, m, h } = steadyGates(M, v0);
  let above = V > -20;
  const out = { t: [], V: [], m: [], h: [], n: [], INa: [], IK: [], spikes: [], qNa: 0 };
  const steps = Math.round(T / dt);
  for (let k = 0; k < steps; k += 1) {
    const t = k * dt;
    const [an, bn, am, bm, ah, bh] = M.rates(V);
    n = an / (an + bn) + (n - an / (an + bn)) * Math.exp(-dt * (an + bn));
    m = M.instantM ? am / (am + bm) : am / (am + bm) + (m - am / (am + bm)) * Math.exp(-dt * (am + bm));
    h = ah / (ah + bh) + (h - ah / (ah + bh)) * Math.exp(-dt * (ah + bh));
    const gNa = M.gNa * m ** 3 * h, gK = M.gK * n ** 4, g = gNa + gK + M.gL + gc;
    const I = drive(t);
    const Vinf = (gNa * M.ENa + gK * M.EK + M.gL * M.EL + gc * ec + I) / g;
    const Vnew = Vinf + (V - Vinf) * Math.exp(-dt * g / M.C);
    const iNa = gNa * (V - M.ENa);
    if (iNa < 0) out.qNa -= iNa * dt;
    V = Vnew;
    const up = V > -20;
    if (up && !above) out.spikes.push(t);
    above = up;
    if (k % every === 0) {
      out.t.push(t); out.V.push(V); out.m.push(m); out.h.push(h); out.n.push(n);
      out.INa.push(gNa * (V - M.ENa)); out.IK.push(gK * (V - M.EK));
    }
  }
  return out;
}

/** Exact integrator rate (Hz) for a constant current. */
export function lifRate({ C, gL, EL, theta, Vreset, tref }, I, gc = 0, Ec = EL) {
  const g = gL + gc;
  const Vinf = (gL * EL + gc * Ec + I) / g;
  if (Vinf <= theta) return 0;
  return 1000 / (tref + (C / g) * Math.log((Vinf - Vreset) / (Vinf - theta)));
}

/** The integrator's voltage trace for a constant current (exact between spikes, sampled every dt). */
export function lifTrace({ C, gL, EL, theta, Vreset, tref }, I, T, gc = 0, dt = 0.05) {
  const g = gL + gc, Vinf = (gL * EL + gc * EL + I) / g, tau = C / g;
  const t = [], V = [], spikes = [];
  let v = EL, hold = 0;
  for (let k = 0; k <= Math.round(T / dt); k += 1) {
    if (hold > 0) { v = Vreset; hold -= dt; } else {
      v = Vinf + (v - Vinf) * Math.exp(-dt / tau);
      if (v >= theta) { spikes.push(k * dt); v = Vreset; hold = tref; }
    }
    t.push(k * dt); V.push(v);
  }
  return { t, V, spikes };
}
