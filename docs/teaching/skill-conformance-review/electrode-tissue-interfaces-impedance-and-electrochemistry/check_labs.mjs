// Compare the page's JavaScript model (neuro-interfaces-model.js) with the Python programs'
// saved values in public/learn-code/neuro-interfaces/results.json.  Fails (exit 1) on a mismatch.
// Run from the repository root:  node docs/teaching/skill-conformance-review/<topic id>/check_labs.mjs
import { readFileSync } from 'node:fs';
import { poreRatios, randles } from '../../../../src/learn/data/neuro-interfaces-model.js';

const res = JSON.parse(readFileSync('public/learn-code/neuro-interfaces/results.json', 'utf8').replace(/\bInfinity\b/g, '1e999').replace(/\bNaN\b/g, 'null'));
let worst = 0, n = 0;
for (const c of res.byhand.lab_checks) {
  const z = randles(c.f, { rS: c.r_s, zC: c.z_c, n: c.n, rCt: c.r_ct, rD: c.r_d, tauD: c.tau_d });
  const err = Math.hypot(z.re - c.re, z.im - c.im) / Math.hypot(c.re, c.im);
  worst = Math.max(worst, err); n += 1;
}
console.log(`Randles circuit: ${n} points, worst relative difference ${worst.toExponential(2)}`);
let worstP = 0, m = 0;
for (const g of res.E3.grid) {
  const r = poreRatios(g.tau, g.t_w, { cArea: g.c_area });
  for (const [js, py] of [['storage', 'storage'], ['cE1k', 'c_e_1k'], ['imag1k', 'imag_1k'], ['naive', 'naive'], ['matched', 'matched'], ['measured', 'measured']]) {
    worstP = Math.max(worstP, Math.abs(r[js] - g[py]) / Math.abs(g[py])); m += 1;
  }
}
console.log(`Pore model: ${m} values, worst relative difference ${worstP.toExponential(2)}`);
const ok = worst < 1e-9 && worstP < 1e-6;
console.log(ok ? 'PASS' : 'FAIL');
process.exit(ok ? 0 : 1);
