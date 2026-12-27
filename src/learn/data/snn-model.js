/* The arithmetic of public/learn-code/snn/demos.py, in JavaScript, for the labs of the lesson
 * Spiking Neural Networks (SNNs). check_claims.py runs these functions with node and compares them
 * with the saved Python output. Voltages in mV from rest, times in ms. */

export const THETA = 20;
export const TAU_M = 10;
export const DT = 0.1;

/** Peak time and peak of one input that makes I_syn jump by 1 mV/ms, from rest, no reset. */
export function pspPeak(tauS, tauM = TAU_M) {
  const tp = tauM * tauS * Math.log(tauM / tauS) / (tauM - tauS);
  return { tp, peak: tauM * tauS / (tauM - tauS) * (Math.exp(-tp / tauM) - Math.exp(-tp / tauS)) };
}

/** The weight at which two coincident inputs peak at 0.9 of the threshold. */
export const weightFor = tauS => 0.45 * THETA / pspPeak(tauS).peak;

/** One cell, inputs at `times` (ms), each of weight w; the network's update at DT. */
export function cell(times, w, tauS, T = 80, tauM = TAU_M, dt = DT) {
  const a = Math.exp(-dt / tauS), b = Math.exp(-dt / tauM), c = tauM * (1 - b);
  const steps = Math.round(T / dt);
  const kick = new Float64Array(steps);
  times.forEach(t => { kick[Math.round(t / dt)] += w; });
  let I = 0, V = 0;
  const spikes = [], v = new Float64Array(steps), cur = new Float64Array(steps);
  for (let k = 0; k < steps; k += 1) {
    if (V > THETA) { spikes.push(Math.round(k * dt * 10) / 10); V = 0; }
    v[k] = V; cur[k] = I;
    const In = a * I + kick[k];
    V = b * V + c * I;
    I = In;
  }
  return { spikes, v, cur };
}

/** Three inputs at 10, 10 + spread/2 and 10 + spread ms. */
export const threeInputs = spread => [10, 10 + spread / 2, 10 + spread];

/** Non-leaky integrate-and-fire unit with input a = A/100 per step, threshold 1, in whole hundredths:
 * exact. reset 'subtract' or 'rest'. Returns the spike count and the voltage after each step. */
export function convert(A, N, reset) {
  let V = 0, s = 0;
  const trace = [];
  for (let k = 0; k < N; k += 1) {
    V += A;
    if (V >= 100) { s += 1; V = reset === 'subtract' ? V - 100 : 0; }
    trace.push(V / 100);
  }
  return { spikes: s, rate: s / N, trace };
}
