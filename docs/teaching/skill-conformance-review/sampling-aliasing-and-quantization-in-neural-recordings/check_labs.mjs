// Compares the labs' arithmetic (src/learn/data/neuro-sampling-model.js) with the programs' saved results.
// Run from the repository root: node docs/teaching/skill-conformance-review/sampling-aliasing-and-quantization-in-neural-recordings/check_labs.mjs
import { readFileSync } from 'node:fs';
import { spike, slowSine, errorHistogram, averaged, seen, butter3Gain, troughToPeak } from '../../../../src/learn/data/neuro-sampling-model.js';
const dir = 'public/learn-code/neuro-sampling/';
const sp = JSON.parse(readFileSync(dir + 'spike_sampling.json', 'utf8'));
const qz = JSON.parse(readFileSync(dir + 'quantize.json', 'utf8'));
const fd = JSON.parse(readFileSync(dir + 'fold.json', 'utf8'));
let worst = 0, bad = 0;
const near = (a, b, tol, what) => { const d = Math.abs(a - b); worst = Math.max(worst, d); if (!(d <= tol)) { bad += 1; console.log('MISMATCH', what, a, b); } };
for (const key of Object.keys(sp.table)) {
  const [w, fs, c] = key.split('|');
  const corner = c === undefined ? 0.25 : c === '0.4' ? 0.4 : null;
  const r = spike(Number(w), Number(fs), corner), p = sp.table[key];
  for (const f of ['kept', 'raw', 'interp']) near(r[f], p[f], 1e-6, `${key} ${f}`);
  for (const f of ['raw_us', 'interp_us']) near(r[f.replace('_us', 'Us')], p[f], 1e-6, `${key} ${f}`);
}
for (const [s, [r, c]] of Object.entries(qz.sine)) { const [a, b] = slowSine(Number(s)); near(a, r, 1e-7, `sine ${s}`); near(b, c, 1e-7, `corr ${s}`); }
for (const [s, h] of Object.entries(qz.hist)) errorHistogram(Number(s)).forEach((v, i) => near(v, h[i], 1e-7, `hist ${s} ${i}`));
for (const [s, row] of Object.entries(qz.avg)) [1, 100, 1000, 10000].forEach((n, i) => near(averaged(Number(s), n).error, row[i], 1e-7, `avg ${s} ${n}`));
for (const [f, fs, s] of fd.tones) near(seen(f, fs), s, 0, `tone ${f}`);
for (const [r, g] of Object.entries(fd.gains)) if (typeof g === 'number') near(butter3Gain(Number(r), 1), g, 1e-12, `gain ${r}`);
for (const [w, t] of [[0.35, 0.32916666666666666], [0.9, 0.8458333333333333]]) near(troughToPeak(w), t, 1e-9, `ttp ${w}`);
console.log(`${bad ? 'FAILED' : 'passed'}: largest difference ${worst.toExponential(2)}`);
process.exit(bad ? 1 : 0);
