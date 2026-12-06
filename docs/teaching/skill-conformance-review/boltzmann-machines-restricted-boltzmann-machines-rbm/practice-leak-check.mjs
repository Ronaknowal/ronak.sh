// Run from the repository root. Recomputes the practice answers, then lists any number a
// three-switch lab can print (every slider step) that equals one at the printed precision.
// A match is a coincidence: the practices use models with three switches or an edited visible bias.
import { readFileSync } from 'node:fs';
import { rbmDefault, tinyDistribution, hiddenProbabilities, statistics, probabilityFlow } from '../../../../src/learn/data/rbm-models.js';
const f = (v, d = 6) => Number(v.toFixed(d)).toString(), range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => Number((a + i * s).toFixed(6)));
const states = Array.from({ length: 8 }, (_, i) => [i >> 2 & 1, i >> 1 & 1, i & 1]), n = v => v[0] + v[1] + v[2];
const mass = states.map(v => 1 + 2 ** n(v)), total = mass.reduce((a, b) => a + b), low = mass.map((m, i) => states[i][2] ? m / 2 : m), lowTotal = low.reduce((a, b) => a + b);
const answers = {
  p1: [mass[0] / total, mass[7] / total, low[0] / lowTotal, low[7] / lowTotal],
  p2: [4 / 5 - 18 / total, -18 / total, 1 - 22 / total, -22 / total, 4 / 5 - 27 / total],
  p4: [32 / 40, 6 / 8],
  p5: [-(2 * Math.log(.4) + Math.log(.001)) / 3, -Math.log(.1)],
  library: [0.08576398, 0.34412681, 0.11342931, 0.4566799],
};
console.log(answers);
const target = new Map(Object.entries(answers).filter(([k]) => k !== 'p4').flatMap(([k, xs]) => xs.map(x => [f(x), k])));
const hits = new Set(), see = (where, x) => { const k = target.get(f(x)); if (k) hits.add(`${k} ${f(x)} in ${where}`); };
const scan = (where, model) => { const d = tinyDistribution(model); [...d.p, ...d.marginals, d.covariance, d.hidden, ...d.joint.map(r => r.probability)].forEach(x => see(where, x)); };
const base = rbmDefault();
for (const a of [...range(-6, 6, .05), Math.log(3)]) {
  scan('hidden bias', { ...base, b: [a] });
  for (const b of [...range(-6, 6, .05), Math.log(3)]) { scan('weights', { ...base, w: [[a], [b]] }); scan('visible biases', { ...base, a: [a, b] }); }
}
for (const m of range(0, 1, .01)) statistics(base, [0, 0, 1 - m, m]).gradient.forEach(x => see('gradient lab', x));
for (let i = 0; i < 4; i++) for (const m of range(0, 10, .1)) { const c = [0, 0, 0, 1]; c[i] = m; if (c.some(Boolean)) statistics(base, c).gradient.forEach(x => see('data-mass lab', x)); }
for (let i = 0; i < 4; i++) probabilityFlow(base, [0, 1, 2, 3].map(k => Number(k === i)), 30).traces.forEach(t => t.mass.forEach(x => see('chain lab', x)));
const library = { w: [[0.11558127007091851], [0.11787879388008614]], a: [.22, .23], b: [0.004195696491550352] };
for (const b of range(-3, 3, .05)) { const m = { ...library, b: [library.b[0] + b] }; tinyDistribution(m).p.forEach(x => see('library lab', x)); for (const v of [[0, 0], [0, 1], [1, 0], [1, 1]]) see('library lab', hiddenProbabilities(v, m)[0]); }
const id = 'boltzmann-machines-restricted-boltzmann-machines-rbm', source = readFileSync(`src/learn/data/topics/${id}.jsx`, 'utf8').split('10. Practice')[0].replace(/<details>[\s\S]*?<\/details>/g, '');
for (const phrase of ['2.913', '2.303', '0.4567', '0.1875', '0.0571', 'three sensors', 'default_rng(0)', '100 million']) if (source.includes(phrase)) hits.add('text: ' + phrase);
console.log(hits.size ? [...hits].join('\n') : 'no practice answer found outside the practice section');
