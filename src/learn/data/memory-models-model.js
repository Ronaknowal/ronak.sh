/* The working-memory model of public/learn-code/memory-models/wm.py, for the delay-memory lab.
 * Same equations and settings; its own random numbers (a seeded generator), so single trials differ from Python's.
 * check_labs.mjs compares the two with the noise switched off. */

export const WM = {
  tau: 0.010, R_max: 80, theta: 10, k_R: 2, w_iI: 0.15, w_Ii: 1, p_0: 0.2, tau_F: 1.5, tau_D: 0.2,
  sigma: 1.0, cue_on: 0.2, cue_off: 0.45, cue_amp: 25, ping_amp: 10, ping_dur: 0.05, wipe_amp: -40, wipe_dur: 0.2,
  d_dur: 0.25, dt: 1e-3, w_ii: { persistent: 2.0, silent: 1.0 }, cells: 20, delayWin: 0.3, pingWin: 0.1,
};
const P = 4;

export function rng(seed) {
  let a = seed >>> 0;
  const uni = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare = null;
  const normal = () => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let u = 0, v = 0; while (u === 0) u = uni(); v = uni();
    const r = Math.sqrt(-2 * Math.log(u)); spare = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v);
  };
  const poisson = lam => { if (lam <= 0) return 0; if (lam > 30) return Math.max(0, Math.round(lam + Math.sqrt(lam) * normal())); let L = Math.exp(-lam), k = 0, p = 1; do { k += 1; p *= uni(); } while (p > L); return k - 1; };
  return { uni, normal, poisson };
}

const rate = mu => WM.R_max / (1 + Math.exp(-(mu - WM.theta) / WM.k_R));

/** One trial. Returns rates and p_rel every `every` steps, and the mean rate of each population in two windows. */
export function trial({ arm, item, other = (item + 1) % P, T, probe, wipe = null, distract = null, dAmp = 0, sigma = WM.sigma, tauF = WM.tau_F, r, every = 10, dt = WM.dt }) {
  const n = Math.round(T / dt), wii = WM.w_ii[arm];
  const mu = new Float64Array(P), p = new Float64Array(P).fill(WM.p_0), x = new Float64Array(P).fill(1);
  const R = new Float64Array(P);
  const rates = [], prel = [], times = [];
  const win = { delay: new Float64Array(P), ping: new Float64Array(P) };
  const d0 = Math.round((probe - WM.delayWin) / dt), d1 = Math.round(probe / dt), p1 = Math.round((probe + WM.pingWin) / dt);
  for (let s = 0; s < n; s += 1) {
    const t = s * dt;
    let pool = 0;
    for (let i = 0; i < P; i += 1) { R[i] = rate(mu[i]); pool += R[i]; }
    pool *= WM.w_Ii;
    if (s % every === 0) { times.push(t); rates.push(Array.from(R)); }
    if (s >= d0 && s < d1) for (let i = 0; i < P; i += 1) win.delay[i] += R[i] / (d1 - d0);
    if (s >= d1 && s < p1) for (let i = 0; i < P; i += 1) win.ping[i] += R[i] / (p1 - d1);
    const nmu = new Float64Array(P);
    for (let i = 0; i < P; i += 1) {
      let I = 0;
      if (t >= WM.cue_on && t < WM.cue_off && i === item) I += WM.cue_amp;
      if (distract !== null && t >= distract && t < distract + WM.d_dur && i === other) I += dAmp;
      if (t >= probe && t < probe + WM.ping_dur) I += WM.ping_amp;
      if (wipe !== null && t >= wipe && t < wipe + WM.wipe_dur) I += WM.wipe_amp;
      const drive = arm === 'persistent' ? wii * WM.p_0 * R[i] : wii * p[i] * x[i] * R[i];
      const noise = sigma ? sigma * Math.sqrt(dt / WM.tau) * r.normal() : 0;
      nmu[i] = mu[i] + dt / WM.tau * (-mu[i] + drive - WM.w_iI * pool + I) + noise;
    }
    if (arm === 'silent') for (let i = 0; i < P; i += 1) {
      p[i] = p[i] + dt * ((WM.p_0 - p[i]) / tauF + WM.p_0 * (1 - p[i]) * R[i]);
      x[i] = x[i] + dt * ((1 - x[i]) / WM.tau_D - p[i] * x[i] * R[i]);   // with the new p_rel, as wm.py does
    }
    mu.set(nmu);
    if (s % every === 0) prel.push(Array.from(p));   // after the update, as wm.py records it
  }
  return { times, rates, prel, win };
}

/** Train the two readers on nTrain trials and score them on nTest others, as wm.py does (20 Poisson cells each). */
export function readers({ arm, delay, wipe, dAmp, seed = 1, nTrain = 50, nTest = 50 }) {
  const r = rng(seed), probe = WM.cue_off + delay, T = probe + WM.pingWin + 0.01;
  const wipeAt = wipe ? WM.cue_off + delay / 2 - 0.1 : null, distAt = dAmp > 0 ? WM.cue_off + delay / 2 - 0.125 : null;
  const counts = (m, w) => { const c = []; for (let i = 0; i < P; i += 1) for (let k = 0; k < WM.cells; k += 1) c.push(r.poisson(m[i] * w)); return c; };
  const sets = { train: [], test: [] };
  for (const [name, n, withD] of [['train', nTrain, false], ['test', nTest, true]]) {
    for (let j = 0; j < n; j += 1) {
      const item = Math.floor(r.uni() * P), other = (item + 1 + Math.floor(r.uni() * (P - 1))) % P;
      const out = trial({ arm, item, other, T, probe, wipe: wipeAt, distract: withD ? distAt : null, dAmp, r, every: 1000 });
      sets[name].push({ item, other, delay: counts(out.win.delay, WM.delayWin), ping: counts(out.win.ping, WM.pingWin) });
    }
  }
  const score = key => {
    const means = Array.from({ length: P }, (_, k) => { const rows = sets.train.filter(q => q.item === k); return rows.length ? rows[0][key].map((_, j) => rows.reduce((s, q) => s + q[key][j], 0) / rows.length) : null; });
    let first = 0, dist = 0;
    for (const q of sets.test) {
      let best = 0, bd = Infinity;
      means.forEach((m, k) => { if (!m) return; const d = m.reduce((s, v, j) => s + (q[key][j] - v) ** 2, 0); if (d < bd) { bd = d; best = k; } });
      if (best === q.item) first += 1; else if (best === q.other) dist += 1;
    }
    return { first: first / sets.test.length, distractor: dist / sets.test.length };
  };
  return { delay: score('delay'), ping: score('ping'), wipeAt, distAt };
}
