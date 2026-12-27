/* The arithmetic of public/learn-code/simflow/simlib.py, in JavaScript, for the lesson
 * Brian2, Nengo & Neural Simulation Workflows.  One integrate-and-fire cell (the benchmark cell:
 * tau_m 20 ms, E_L -60 mV, threshold -50 mV, reset -60 mV, refractory 5 ms; C_m 1 uF/cm^2,
 * g_L 0.05 mS/cm^2), a constant current I in uA/cm^2, three ways of stepping it.
 * check_claims.py compares these rates with the saved Python runs (e1.json, "lab"). */

export const CELL = { C: 1, gL: 0.05, EL: -60, theta: -50, vr: -60, tref: 5, tau: 20 };

/** The formula (Hz). */
export function formulaRate(I, c = CELL) {
  const vinf = c.EL + I / c.gL;
  if (vinf <= c.theta) return 0;
  return 1000 / (c.tref + c.tau * Math.log((vinf - c.vr) / (vinf - c.theta)));
}

/** The current at which the formula gives R Hz. */
export function currentForRate(R, c = CELL) {
  const x = Math.exp((1000 / R - c.tref) / c.tau);
  const vinf = (x * c.theta - c.vr) / (x - 1);
  return c.gL * (vinf - c.EL);
}

/** Steps one cell for T ms.  arm: 'exact-tick' | 'euler-tick' | 'exact-inside'.
 *  Returns the rate from the mean interval after the first spike, and (if keep) the trace
 *  [t, v] at every tick, the logged spike times and, for the inside arm, the solved times. */
export function simulate(arm, I, dt, T, { keep = false, keepUntil = Infinity } = {}, c = CELL) {
  const vinf = c.EL + I / c.gL, a = Math.exp(-dt / c.tau);
  let v = c.vr, refLeft = 0, n = 0, tFirst = NaN, tLast = NaN;
  const steps = Math.round(T / dt), trace = keep ? [[0, v]] : null, spikes = [];
  for (let k = 0; k < steps; k += 1) {
    const t0 = k * dt;
    let spk, ts;
    if (arm !== 'exact-inside') {
      const free = refLeft <= 1e-12;
      const vn = arm === 'euler-tick' ? v + dt * (vinf - v) / c.tau : vinf + (v - vinf) * a;
      v = free ? vn : c.vr;
      refLeft = Math.max(refLeft - dt, 0);
      spk = v > c.theta;
      ts = t0 + dt;
      if (spk) { if (keep && t0 + dt <= keepUntil) trace.push([t0 + dt, v]); v = c.vr; refLeft = c.tref; }
    } else {
      const dtFree = Math.min(Math.max(dt - refLeft, 0), dt);
      refLeft = Math.max(refLeft - dt, 0);
      const vn = vinf + (v - vinf) * Math.exp(-dtFree / c.tau);
      spk = vn > c.theta;
      const after = spk ? c.tau * Math.log((vinf - c.theta) / (vinf - vn)) : 0;
      ts = t0 + dt - after;
      if (spk && keep && t0 + dt <= keepUntil) trace.push([t0 + dt, vn]);
      v = spk ? c.vr : vn;
      if (spk) refLeft = Math.max(c.tref - after, 0);
    }
    if (spk) {
      n += 1;
      if (Number.isNaN(tFirst)) tFirst = ts;
      tLast = ts;
      if (keep && ts <= keepUntil) spikes.push(ts);
    }
    if (keep && t0 + dt <= keepUntil) trace.push([t0 + dt, v]);
  }
  return { rate: n >= 2 ? 1000 * (n - 1) / (tLast - tFirst) : 0, n, trace, spikes };
}
