// Compares the labs' and drawings' arithmetic (src/learn/data/neuro-frontend-model.js and the INA128 fit typed into
// NfeFigures.jsx) with the programs' saved output (public/learn-code/neuro-frontend/budget.json).
// Run from the repository root: node docs/teaching/skill-conformance-review/biopotential-amplifiers-analog-front-ends-and-adc-design/check_labs.mjs
import { readFileSync } from 'node:fs';
import { bitsNeeded, electrode, elementFor, hpGain, inputReferred, limitAt, parallelMag, recovery, settleFor, sigmaQConv } from '../../../../src/learn/data/neuro-frontend-model.js';
const B = JSON.parse(readFileSync('public/learn-code/neuro-frontend/budget.json', 'utf8'));
const fig = readFileSync('src/learn/components/lesson-labs/neurofrontend-reading-flow/NfeFigures.jsx', 'utf8');
let worst = 0, bad = 0;
const near = (a, b, tol, what) => { const d = Math.abs(a - b) / Math.max(1e-30, Math.abs(b)); worst = Math.max(worst, d); if (!(d <= tol)) { bad += 1; console.log('MISMATCH', what, a, b); } };
for (const [key, t] of Object.entries(B.highpass.blind)) { const [fl, dv] = key.split('|').map(Number); near(recovery(dv, fl), t, 1e-12, `blind ${key}`); }
for (const [fl, row] of Object.entries(B.highpass.gain)) for (const [f, g] of Object.entries(row)) near(hpGain(Number(f), Number(fl)), g, 1e-12, `gain ${fl} ${f}`);
for (const [key, b] of Object.entries(B.bits.rows)) { const [floor, mv] = key.split('|').map(Number); near(bitsNeeded(mv, floor), b, 1e-12, `bits ${key}`); }
for (const [db, k] of Object.entries(B.settle.rows)) near(settleFor(Number(db)), k, 1e-12, `settle ${db}`);
near(sigmaQConv, B.stages.sigma_q_conv, 1e-12, 'sigma_q');
for (const r of B.stages.rows) near(inputReferred([2.4, 20, sigmaQConv], [r.g1, 192 / r.g1]), r.sigma, 1e-12, `stages ${r.g1}`);
near(limitAt(187.5), B.highpass.v_lim_mv, 1e-12, 'limit at the AC gain');
// the INA128 fit typed into the density drawing, against the program's fit
const f = B.noise.ina128_fit;
for (const [typed, value] of [['7.977e-9', f.e_w * 1e-9], ['5.71 / f', f.f_fl], ['0.2876e-12', f.i_w * 1e-12], ['87.9 / f', f.f_fl_i]]) {
  if (!fig.includes(typed)) { bad += 1; console.log('MISSING in NfeFigures.jsx', typed); }
  near(parseFloat(typed), value, 2e-3, `typed fit ${typed}`);
}
// the current-noise integral of the drawing's curve, on the program's log grid, against the table (INA333 on the wire)
const zc = elementFor(1.2e6, 50e3, 0.9);
const n = 3001, fs = Array.from({ length: n }, (_, k) => 10 ** (Math.log10(300) + (Math.log10(5000) - Math.log10(300)) * k / (n - 1)));
let area = 0;
for (let k = 1; k < n; k += 1) {
  const g = x => (100e-15) ** 2 * parallelMag(electrode(x, 50e3, zc, 0.9), x, 3e-12) ** 2;
  area += 0.5 * (g(fs[k]) * fs[k] + g(fs[k - 1]) * fs[k - 1]) * Math.log(fs[k] / fs[k - 1]);
}
near(Math.sqrt(area) * 1e6, B.noise.table['300-5000|1.2 Mohm wire|none|INA333'].current, 1e-3, 'INA333 current term on the wire');
console.log(`${bad ? 'FAILED' : 'passed'}: largest relative difference ${worst.toExponential(2)}`);
process.exit(bad ? 1 : 0);
