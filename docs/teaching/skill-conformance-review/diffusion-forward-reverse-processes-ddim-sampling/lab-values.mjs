// node lab-values.mjs : every number the DDIM labs can print, over all reachable states.
// Runs the browser model module (src/learn/data/ddim-models.js) directly.
import * as m from '../../../../src/learn/data/ddim-models.js';
const out = [];
const p = (...a) => { const line = a.join(' '); out.push(line); console.log(line); };
const pct = v => (100 * v).toFixed(1) + '%';
const every10 = new Set(Array.from({ length: 101 }, (_, i) => i * 10));
// FamilyLab: eta x step (every 10)
for (const eta of [0, 0.5, 1]) {
  const f = m.forwardFamily(eta, 2000, 11, every10);
  for (const t of every10) {
    const later = Math.min(1000, t + 100);
    const corr = t > 0 && t < 1000 ? m.noiseCorrelation(f, t, later).toFixed(3) : '-';
    p('family', eta, t, pct(m.shareBelow(f.states.get(t))), pct(m.exactShareBelow(m.linear().alphaBar[t])), corr);
  }
}
// SamplerLab: S x eta
for (const S of [1, 2, 5, 10, 20, 50, 100, 1000]) for (const eta of [0, 0.5, 1]) {
  const r = m.ddimChain(S, eta), s = m.summary(r.samples);
  p('sampler', S, eta, pct(s.share), s.w1.toFixed(4));
}
// MapLab
const grid = Array.from({ length: 121 }, (_, i) => -3 + 6 * i / 120), exact = grid.map(m.quantileMap);
for (const S of [2, 5, 10, 20, 100, 1000]) {
  const det = m.ddimMap(grid, S), gap = det.reduce((a, v, i) => a + Math.abs(v - exact[i]), 0) / det.length;
  const crossed = det.filter((v, i) => (v < 0) !== (exact[i] < 0)).length;
  const starts = m.evenStarts(300), dots = starts.map((x, i) => [x, m.ddimNoisy([x], S, 100 + i)[0]]);
  const flipped = dots.filter(([x, v]) => (m.quantileMap(x) < 0) !== (v < 0)).length;
  p('map', S, gap.toFixed(4), crossed, flipped);
}
// OdeLab
const starts = m.spreadStarts(9), fine = m.scaledPaths(starts, 1000);
for (const S of [5, 10, 20, 50]) {
  const c = m.scaledPaths(starts, S), gap = Math.max(...c.map((q, i) => Math.abs(q[q.length - 1][1] - fine[i][fine[i].length - 1][1])));
  p('ode', S, m.timesteps(1000, S).filter(t => m.rhoAt(t) <= 2.5).length, gap.toFixed(3));
}
// Agreement with the Python programmes: the deterministic map and the quantile map on the 13 starts
// printed by ddim_1d.py (rows "quantile map" and "eta = 0, S = ...").
const starts13 = Array.from({ length: 13 }, (_, i) => -3 + 0.5 * i);
p('check quantile', starts13.map(v => m.quantileMap(v).toFixed(3)).join(' '));
for (const S of [1000, 100, 10]) p('check map S', S, m.ddimMap(starts13, S).map(v => v.toFixed(3)).join(' '));
// sigma(eta) on the hand example: sigma^2 = 0.0179 (eta 0.5) and 0.0714 (eta 1) for 0.72 -> 0.9
p('check sigma2', (m.sigmaEta(0.72, 0.9, 0.5) ** 2).toFixed(4), (m.sigmaEta(0.72, 0.9, 1) ** 2).toFixed(4));
p('check rho_100', m.rhoAt(100).toFixed(4), 'timesteps(1000,10)', m.timesteps(1000, 10).join(','));
