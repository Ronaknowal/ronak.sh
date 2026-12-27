// The five-cell circuit of the lesson Whole-Brain Emulation & Connectomics, ported line for line from
// public/learn-code/neuro-connectome/hub_circuit.py (tested equal on the grid corners by the lesson's record).
// Cells 0 and 1: the fast pair; 2 and 3: the slow pair; 4: the hub, inhibited by cell 0 (g_fast) and cell 2 (g_slow).
// Pair frequencies (Hz, the peak of each pair's own rhythm with both strengths 0) come from hub.json.

export const TAU_R = 0.02, TAU_FAST = 0.25, TAU_HUB = 0.5, B_PAIR = 1.5, W_PAIR = 2.0, MU_EXT = 1.0;
export const T_TOTAL = 40, T_SKIP = 10, DT = 0.001;

export function simulateHub(gFast, gSlow, tauSlow = 1.2, dt = DT, T = T_TOTAL) {
  const tauA = [TAU_FAST, TAU_FAST, tauSlow, tauSlow, TAU_HUB];
  const b = [B_PAIR, B_PAIR, B_PAIR, B_PAIR, 0];
  const R = [0.6, 0, 0.6, 0, 0], a = [0, 0, 0, 0, 0];
  const n = Math.round(T / dt);
  const out = [new Float64Array(n), new Float64Array(n), new Float64Array(n), new Float64Array(n), new Float64Array(n)];
  for (let i = 0; i < n; i += 1) {
    const x = [
      -W_PAIR * R[1] + MU_EXT - a[0],
      -W_PAIR * R[0] + MU_EXT - a[1],
      -W_PAIR * R[3] + MU_EXT - a[2],
      -W_PAIR * R[2] + MU_EXT - a[3],
      -gFast * R[0] - gSlow * R[2] + MU_EXT - a[4],
    ];
    for (let j = 0; j < 5; j += 1) R[j] += dt / TAU_R * (Math.max(x[j], 0) - R[j]);
    for (let j = 0; j < 5; j += 1) a[j] += dt / tauA[j] * (b[j] * R[j] - a[j]);
    for (let j = 0; j < 5; j += 1) out[j][i] = R[j];
  }
  return out;
}

function power(x, k) {
  const n = x.length; let re = 0, im = 0;
  const w = -2 * Math.PI * k / n;
  for (let t = 0; t < n; t += 1) { re += x[t] * Math.cos(w * t); im += x[t] * Math.sin(w * t); }
  return re * re + im * im;
}

/** Share of the hub's power (above 0.05 Hz) within ±15 % of each pair's frequency or its 2nd and 3rd harmonics. */
export function hubShares(trace, fFast, fSlow, dt = DT) {
  const start = Math.round(T_SKIP / dt), n = trace.length - start;
  let mean = 0; for (let t = start; t < trace.length; t += 1) mean += trace[t]; mean /= n;
  const x = new Float64Array(n); let ss = 0;
  for (let t = 0; t < n; t += 1) { x[t] = trace[start + t] - mean; ss += x[t] * x[t]; }
  const sd = Math.sqrt(ss / n);
  if (sd < 1e-3) return { fast: 0, slow: 0, sd };
  const df = 1 / (n * dt), kmax = Math.floor(n / 2);
  // Parseval over the one-sided spectrum, then remove the bins at or below 0.05 Hz (bin 0 carries nothing).
  let total = (n * ss + (n % 2 === 0 ? power(x, kmax) : 0)) / 2;
  for (let k = 1; k * df <= 0.05; k += 1) total -= power(x, k);
  const band = f0 => {
    const ks = new Set();
    for (const h of [1, 2, 3]) {
      const lo = Math.ceil((h * f0 - 0.15 * f0) / df - 1e-9), hi = Math.floor((h * f0 + 0.15 * f0) / df + 1e-9);
      for (let k = Math.max(lo, 1); k <= Math.min(hi, kmax); k += 1) if (k * df > 0.05) ks.add(k);
    }
    let p = 0; for (const k of ks) p += power(x, k);
    return p / total;
  };
  return { fast: band(fFast), slow: band(fSlow), sd };
}

export function hubCall({ fast, slow, sd }) {
  if (sd < 1e-3) return 'steady';
  if (fast > 0.8) return 'fast';
  if (slow > 0.8) return 'slow';
  return 'mixed';
}
