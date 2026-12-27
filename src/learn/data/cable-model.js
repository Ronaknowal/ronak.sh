/* The passive multicompartment cell of the lesson "Cable Theory and Multicompartment Neuron Models",
 * in JavaScript, for the labs.  The same arithmetic as public/learn-code/cable/cablesim.py and
 * cells.py: lengths in um, g_L in mS/cm^2, R_cyt in ohm cm, C_m in uF/cm^2, voltages in mV above
 * rest, currents in nA, conductances in uS, capacitances in nF, time in ms; Crank-Nicolson.
 * Compartments are numbered so that every parent comes before its children, which lets the
 * tree be solved in one sweep from the tips to the soma and one back (Hines's ordering).
 * check_labs.mjs compares this file with the saved Python runs. */

export const R_CYT = 100;
export const C_M = 0.9;
export const G_L = { S27: 1 / 30, S10: 0.09, T27: 1 / 30 };
export const SECTION_NAMES = { S27: ['dendrite'], S10: ['dendrite'], T27: ['trunk', 'tip a', 'tip b', 'basal'] };

export function sections(name, dx = 10) {
  const shape = name === 'T27'
    ? [[-1, 2, 600], [0, 0.7, 400], [0, 0.7, 400], [-1, 1, 200]]
    : [[-1, 2, 1200]];
  return shape.map(([parent, diam, L]) => ({ parent, diam, L, nseg: Math.ceil(L / dx - 1e-9) }));
}

export const lambdaM = (diam, gL) => Math.sqrt(diam * 1e-4 / (4 * R_CYT * gL * 1e-3)) * 1e4;
export const lambdaF = (diam, f = 100) => 1e5 * Math.sqrt(diam / (4 * Math.PI * f * R_CYT * C_M));
export const dLambdaN = sec => Math.floor((sec.L / (0.1 * lambdaF(sec.diam)) + 0.9) / 2) * 2 + 1;

/** Build a cell. `nsegs` (optional) overrides the number of compartments per section. */
export function build(name, nsegs) {
  const secs = sections(name).map((s, k) => ({ ...s, nseg: nsegs ? nsegs[k] : s.nseg }));
  const gL = G_L[name];
  const n = 1 + secs.reduce((a, s) => a + s.nseg, 0);
  const area = new Float64Array(n), halfR = new Float64Array(n), parent = new Int32Array(n), gax = new Float64Array(n);
  const where = [{ sec: -1, dist: 0 }], start = [], base = [];
  area[0] = Math.PI * 20 * 20;
  parent[0] = -1;
  let idx = 1;
  secs.forEach((s, k) => {
    start.push(idx);
    const dx = s.L / s.nseg;
    const b = s.parent < 0 ? 0 : base[s.parent] + secs[s.parent].L;
    base.push(b);
    const rh = R_CYT * (dx / 2 * 1e-4) / (Math.PI * (s.diam * 1e-4) ** 2 / 4) / 1e6;
    for (let j = 0; j < s.nseg; j += 1) {
      const i = idx + j;
      area[i] = Math.PI * s.diam * dx;
      halfR[i] = rh;
      where.push({ sec: k, dist: b + (j + 0.5) * dx, x: (j + 0.5) * dx });
      if (j > 0) { parent[i] = i - 1; gax[i] = 1 / (2 * rh); }
    }
    const first = idx;
    if (s.parent < 0) { parent[first] = 0; gax[first] = 1 / rh; }
    else { const last = start[s.parent] + secs[s.parent].nseg - 1; parent[first] = last; gax[first] = 1 / (halfR[last] + rh); }
    idx += s.nseg;
  });
  const C = new Float64Array(n), gl = new Float64Array(n);
  for (let i = 0; i < n; i += 1) { C[i] = C_M * area[i] * 1e-8 * 1e3; gl[i] = gL * 1e-3 * area[i] * 1e-8 * 1e6; }
  const diagG = Float64Array.from(gl);
  for (let i = 1; i < n; i += 1) { diagG[i] += gax[i]; diagG[parent[i]] += gax[i]; }
  return { name, secs, n, parent, gax, C, diagG, where, start, base };
}

export function compAt(cell, sec, x) {
  const s = cell.secs[sec];
  return cell.start[sec] + Math.min(Math.floor(x / (s.L / s.nseg)), s.nseg - 1);
}

export const alpha = (t, amp, tau, onset) => (t > onset ? amp * (t - onset) / tau * Math.exp(1 - (t - onset) / tau) : 0);

/** One alpha current of `q` pC at compartment `comp`.  Returns the soma's trace, the input site's
 *  trace (every `every` steps) and, if `field` is given, the voltage of the listed compartments
 *  every `fieldEvery` steps. */
export function run(cell, comp, { q = 1, tau = 0.6, onset = 1, tmax = 60, dt = 0.025, theta = 0.5, every = 1, field = null, fieldEvery = 40 } = {}) {
  const { n, parent, gax, C, diagG } = cell;
  const amp = q / (tau * Math.E);
  const off = new Float64Array(n), d = new Float64Array(n), fac = new Float64Array(n);
  for (let i = 0; i < n; i += 1) d[i] = C[i] / dt + theta * diagG[i];
  for (let i = 1; i < n; i += 1) off[i] = -theta * gax[i];
  for (let i = n - 1; i >= 1; i -= 1) { fac[i] = off[i] / d[i]; d[parent[i]] -= fac[i] * off[i]; }
  const V = new Float64Array(n), r = new Float64Array(n), GV = new Float64Array(n);
  const nt = Math.round(tmax / dt);
  const soma = [0], local = [0], times = [0], maps = field ? [field.map(() => 0)] : null;
  let peakSoma = 0, peakLocal = 0, tPeak = 0;
  for (let it = 0; it < nt; it += 1) {
    for (let i = 0; i < n; i += 1) GV[i] = diagG[i] * V[i];
    for (let i = 1; i < n; i += 1) { GV[i] -= gax[i] * V[parent[i]]; GV[parent[i]] -= gax[i] * V[i]; }
    for (let i = 0; i < n; i += 1) r[i] = C[i] / dt * V[i] - (1 - theta) * GV[i];
    r[comp] += (1 - theta) * alpha(it * dt, amp, tau, onset) + theta * alpha((it + 1) * dt, amp, tau, onset);
    for (let i = n - 1; i >= 1; i -= 1) r[parent[i]] -= fac[i] * r[i];
    V[0] = r[0] / d[0];
    for (let i = 1; i < n; i += 1) V[i] = (r[i] - off[i] * V[parent[i]]) / d[i];
    const t = (it + 1) * dt;
    if (V[0] > peakSoma) { peakSoma = V[0]; tPeak = t - onset; }
    if (V[comp] > peakLocal) peakLocal = V[comp];
    if ((it + 1) % every === 0) { soma.push(V[0]); local.push(V[comp]); times.push(t); }
    if (field && (it + 1) % fieldEvery === 0) maps.push(field.map(i => V[i]));
  }
  return { times, soma, local, peakSoma, peakLocal, tPeak, maps };
}

/** Steady (DC) voltage at every compartment for 1 nA at `comp`: the transfer resistances in MOhm. */
export function steady(cell, comp) {
  const { n, parent, gax, diagG } = cell;
  const d = Float64Array.from(diagG), r = new Float64Array(n), V = new Float64Array(n);
  r[comp] = 1;
  for (let i = n - 1; i >= 1; i -= 1) { const f = -gax[i] / d[i]; d[parent[i]] -= f * -gax[i]; r[parent[i]] -= f * r[i]; }
  V[0] = r[0] / d[0];
  for (let i = 1; i < n; i += 1) V[i] = (r[i] + gax[i] * V[parent[i]]) / d[i];
  return V;
}

/** Compartments along the path from the soma to the end of section `sec`, every `step` um. */
export function path(cell, sec, step = 50) {
  const chain = [];
  for (let k = sec; k >= 0; k = cell.secs[k].parent) chain.unshift(k);
  const out = [{ comp: 0, dist: 0 }];
  chain.forEach(k => {
    const s = cell.secs[k];
    for (let x = step; x <= s.L + 1e-9; x += step) out.push({ comp: compAt(cell, k, Math.min(x, s.L - 1e-6)), dist: cell.base[k] + x });
  });
  return out;
}
