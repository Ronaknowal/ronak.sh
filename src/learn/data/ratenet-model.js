/* The arithmetic of public/learn-code/ratenet/ (lifcurve.py, ratemodel.py, finals_ring.py) for the
 * drawings and labs of the lesson Firing-Rate Models and Recurrent Network Dynamics.
 * Units: mV from rest, ms, Hz.  check_labs.mjs (record folder) compares it with the Python programs. */

export const THETA = 20, V_RESET = 10;

/** e^(x²)·erfc(x). Numerical Recipes' Chebyshev fit of erfc (relative error below 1.2e-7) for x ≥ 0. */
export function erfcx(x) {
  if (x < 0) return 2 * Math.exp(x * x) - erfcx(-x);
  const t = 1 / (1 + 0.5 * x);
  return t * Math.exp(-1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806
    + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
}

/** Rate (Hz) of a leaky integrate-and-fire cell, input mean mu and white noise sigma (mV), Brunel's convention. */
export function Rinf(mu, sigma, tauM, tRef = 2) {
  if (sigma <= 1e-9) return mu <= THETA ? 0 : 1000 / (tRef + tauM * Math.log((mu - V_RESET) / (mu - THETA)));
  const lo = (V_RESET - mu) / sigma, hi = (THETA - mu) / sigma;
  if (hi > 12) return 0;
  const n = 400, h = (hi - lo) / n;
  let s = erfcx(-lo) + erfcx(-hi);
  for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * erfcx(-(lo + i * h));
  return 1000 / (tRef + tauM * Math.sqrt(Math.PI) * s * h / 3);
}

/** The network's settings used on the page (netlib.default_params). */
export const NET = {
  k_E: 80, k_I: 20, dV_EE: 0.5, dV_IE: 0.5, dV_EI: 3, dV_II: 3, tau_m_E: 20, tau_m_I: 10,
  tau_syn_E: 3, tau_syn_I: 6, tref: 2, mu_ext_E: 20, mu_ext_I: 16, sig_ext_E: 4, sig_ext_I: 4,
};

/** Couplings w_ab = tau_m,a dV_ab k_b (mV per Hz) and rate-equation time constants = synaptic decays. */
export function modelParams(p) {
  const tE = p.tau_m_E / 1000, tI = p.tau_m_I / 1000;
  return { w_EE: tE * p.dV_EE * p.k_E, w_EI: tE * p.dV_EI * p.k_I, w_IE: tI * p.dV_IE * p.k_E, w_II: tI * p.dV_II * p.k_I,
    mu_ext_E: p.mu_ext_E, mu_ext_I: p.mu_ext_I, tau_E: p.tau_syn_E, tau_I: p.tau_syn_I };
}

export function sigmaIn(p, RE, RI, own = true) {
  if (!own) return [p.sig_ext_E, p.sig_ext_I];
  const tE = p.tau_m_E / 1000, tI = p.tau_m_I / 1000, a = Math.max(RE, 0), b = Math.max(RI, 0);
  return [Math.sqrt(p.sig_ext_E ** 2 + tE * (p.dV_EE ** 2 * p.k_E * a + p.dV_EI ** 2 * p.k_I * b)),
    Math.sqrt(p.sig_ext_I ** 2 + tI * (p.dV_IE ** 2 * p.k_E * a + p.dV_II ** 2 * p.k_I * b))];
}

export const makeCurve = (p, own = true) => (pop, mu, RE, RI) => {
  const [sE, sI] = sigmaIn(p, RE, RI, own);
  return pop === 'E' ? Rinf(mu, sE, p.tau_m_E, p.tref) : Rinf(mu, sI, p.tau_m_I, p.tref);
};

export const inputs = (RE, RI, m) => [m.mu_ext_E + m.w_EE * RE - m.w_EI * RI, m.mu_ext_I + m.w_IE * RE - m.w_II * RI];
export function targets(RE, RI, m, curve) {
  const [a, b] = inputs(RE, RI, m);
  return [curve('E', a, RE, RI), curve('I', b, RE, RI)];
}

export function simulate(R0, m, curve, T, dt, floor = 0) {
  const f = x => { const [a, b] = targets(x[0], x[1], m, curve); return [(a - x[0]) / m.tau_E, (b - x[1]) / m.tau_I]; };
  const out = [R0.slice()];
  let x = R0.slice();
  for (let k = 0; k < Math.round(T / dt); k += 1) {
    const k1 = f(x), k2 = f(x.map((v, i) => v + dt / 2 * k1[i])), k3 = f(x.map((v, i) => v + dt / 2 * k2[i])), k4 = f(x.map((v, i) => v + dt * k3[i]));
    x = x.map((v, i) => v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    if (floor !== null) x = x.map(v => Math.max(v, floor));
    out.push(x.slice());
  }
  return out;
}

export function slopes(R, m, curve, eps = 1e-4) {
  const S = [[0, 0], [0, 0]];
  for (let b = 0; b < 2; b += 1) {
    const h = eps * Math.max(1, Math.abs(R[b])), up = R.slice(), dn = R.slice();
    up[b] += h; dn[b] -= h;
    const tu = targets(up[0], up[1], m, curve), td = targets(dn[0], dn[1], m, curve);
    S[0][b] = (tu[0] - td[0]) / (2 * h); S[1][b] = (tu[1] - td[1]) / (2 * h);
  }
  return S;
}

export function jacobian(R, m, curve) {
  const S = slopes(R, m, curve);
  return [[(S[0][0] - 1) / m.tau_E, S[0][1] / m.tau_E], [S[1][0] / m.tau_I, (S[1][1] - 1) / m.tau_I]];
}

export function eig(J) {
  const tr = J[0][0] + J[1][1], det = J[0][0] * J[1][1] - J[0][1] * J[1][0], disc = tr * tr - 4 * det;
  return disc >= 0 ? { tr, det, re: [(tr + Math.sqrt(disc)) / 2, (tr - Math.sqrt(disc)) / 2], im: 0 }
    : { tr, det, re: [tr / 2, tr / 2], im: Math.sqrt(-disc) / 2 };
}

export function classify(J) {
  const { tr, det } = eig(J);
  if (det < 0) return 'run away';
  const cx = tr * tr < 4 * det;
  if (tr < 0) return cx ? 'ring' : 'settle';
  return cx ? 'oscillate' : 'run away';
}

/** Newton's method on F(R) − R from a start (the fixed point near it). */
export function newton(x0, m, curve, iters = 40) {
  let x = x0.slice();
  for (let k = 0; k < iters; k += 1) {
    const t = targets(x[0], x[1], m, curve), g = [t[0] - x[0], t[1] - x[1]];
    const S = slopes(x, m, curve), A = [[S[0][0] - 1, S[0][1]], [S[1][0], S[1][1] - 1]];
    const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    if (Math.abs(det) < 1e-14) break;
    const dx = [(A[1][1] * g[0] - A[0][1] * g[1]) / det, (-A[1][0] * g[0] + A[0][0] * g[1]) / det];
    x = [Math.max(x[0] - dx[0], 0), Math.max(x[1] - dx[1], 0)];
    if (Math.hypot(...g) < 1e-10) break;
  }
  return x;
}

/** The low-state fixed point: relax from (1, 1), then Newton. */
export function lowFixedPoint(m, curve) {
  const run = simulate([1, 1], m, curve, 300, 0.25);
  const tail = run.slice(-400);
  const mean = [tail.reduce((s, v) => s + v[0], 0) / tail.length, tail.reduce((s, v) => s + v[1], 0) / tail.length];
  return newton(mean, m, curve);
}

function roots(g, lo, hi, n) {
  const out = []; let xa = lo, ya = g(lo);
  for (let i = 1; i <= n; i += 1) {
    const xb = lo + (hi - lo) * i / n, yb = g(xb);
    if (ya === 0) out.push(xa);
    else if (ya * yb < 0) {
      let a = xa, b = xb, fa = ya;
      for (let k = 0; k < 40; k += 1) { const c = (a + b) / 2, fc = g(c); if (fa * fc <= 0) b = c; else { a = c; fa = fc; } }
      out.push((a + b) / 2);
    }
    xa = xb; ya = yb;
  }
  return out;
}

/** For each R_E: R_I values on the E-nullcline and on the I-nullcline, searched on [0, RImax]. */
export function nullclines(m, curve, grid, RImax, n = 120) {
  return {
    E: grid.map(rE => roots(rI => targets(rE, rI, m, curve)[0] - rE, 0, RImax, n)),
    I: grid.map(rE => roots(rI => targets(rE, rI, m, curve)[1] - rI, 0, RImax, n)),
  };
}

/* ---------------------------------------------------------------- the ring (finals_ring.py) */

/** A small seeded generator (mulberry32) and Gaussian draws (Box-Muller): not NumPy's, so a lab run
 *  is its own sample of the same model; the page's numbers come from finals_ring.py. */
export function rng(seed) {
  let a = seed >>> 0;
  const u = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u());
}

export const RING = { N: 32, tau: 0.02, dt: 0.001, w0: -2, w1: 6, h0: 1, cue: 1 };

export function ringRun(uneven, noise, seed, T = 10, every = 0.1) {
  const { N, tau, dt, w0, w1, h0, cue } = RING, g = rng(seed);
  const th = Array.from({ length: N }, (_, i) => 2 * Math.PI * i / N);
  const W = th.map(a => th.map(b => (w0 + w1 * Math.cos(a - b)) / N));
  const gain = th.map(() => 1 + uneven * g());
  let R = new Array(N).fill(0);
  const step = h => { const nr = R.map((r, i) => { let s = h[i]; for (let j = 0; j < N; j += 1) s += W[i][j] * R[j]; return r + dt / tau * (-r + gain[i] * Math.max(s, 0)); }); R = nr; };
  for (let k = 0; k < 0.5 / dt; k += 1) step(th.map(a => h0 + cue * Math.cos(a - Math.PI)));
  const angle = () => { let c = 0, s = 0; R.forEach((r, i) => { c += r * Math.cos(th[i]); s += r * Math.sin(th[i]); }); const d = Math.atan2(s, c) - Math.PI; return Math.atan2(Math.sin(d), Math.cos(d)) * 180 / Math.PI; };
  const times = [0], angles = [angle()], every_k = Math.round(every / dt), scale = 1 / Math.sqrt(dt / tau);
  for (let k = 1; k <= T / dt; k += 1) {
    step(th.map(() => h0 + noise * g() * scale));
    if (k % every_k === 0) { times.push(k * dt); angles.push(angle()); }
  }
  return { times, angles, R, gain };
}
