// Recomputes every practice answer and looks for it outside the practice section.
// Run from the repository root: node docs/teaching/skill-conformance-review/spectral-normalization-gradient-penalty/practice-leak-check.mjs [lab-states.json]
// The optional file holds the text of every lab state seen in a browser sweep ({ labId: [text, ...] }).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { normalizeMatrix, powerTrace, singular2, smallOperatorNorm } from '../../../../src/learn/data/spectral-regularization-models.js';

const near = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not ${b}`);
const answers = [];

// 1. Frobenius instead of spectral rescaling.
{ const w = [[0, 7], [-3, 0]], s = singular2(w); near(s.values[0], 7); near(s.values[1], 3); near(s.frobenius, Math.sqrt(58));
  near(normalizeMatrix(w, 'frobenius').trueNorm, 0.919, 5e-4); near(1 / Math.sqrt(3), 0.577, 5e-4); answers.push('7.616', '0.919', '.919', '0.577', '√58'); }
// 2. Rounds until the second part of u is below 1 % of the first.
{ const count = (second, start) => { let k = 0, u; do { k++; u = powerTrace([[10, 0], [0, second]], start, k).records.at(-1).u; } while (u[1] / u[0] >= 0.01); return k; };
  assert.deepEqual([count(5, [1, 1]), count(9, [1, 1]), count(5, [1, 100])], [4, 22, 7]); answers.push('22 rounds', '7 rounds', '4 rounds'); }
// 3. Residual path.
near(0.8 * 0.6, 0.48); near(2 * (1 + 0.48), 2.96); answers.push('1.48', '2.96');
// 4. max(x1, 4 x2).
{ const slope = ([a, b]) => (a > 4 * b ? 1 : 4), mean = points => points.reduce((t, p) => t + (slope(p) - 1) ** 2, 0) / points.length;
  near(mean([[2, 0], [1, -1], [5, 1], [3, 0.5]]), 0); near(mean([[2, 0], [1, -1], [5, 1], [1, 1]]), 2.25); answers.push('2.25'); }
// 5. Norm over one dimension.
near((0.25 * Math.sqrt(3) - 1) ** 2, 0.322, 1e-3); near((0.25 * Math.sqrt(48) - 1) ** 2, 0.536, 1e-3); near(Math.sqrt(16), 4); answers.push('1.732', '0.322', '0.536', 'pixel position');
// 6. Two methods.
{ const mean = v => v.reduce((a, b) => a + b) / v.length; near(mean([0.041, 0.043, 0.09]), 0.058); near(mean([0.05, 0.052, 0.055]), 0.0523, 5e-5); answers.push('0.058', '0.0523', 'median'); }
// 7. A kernel with a gap.
{ const map = n => Array.from({ length: n - 2 }, (_, i) => Array.from({ length: n }, (_, j) => (j === i ? 3 : j === i + 2 ? 2 : 0)));
  near(smallOperatorNorm(map(4)), Math.sqrt(13)); near(smallOperatorNorm(map(7)), Math.sqrt(13 + 6 * Math.SQRT2)); near(smallOperatorNorm(map(7)) / Math.sqrt(13), 1.286, 5e-4); near(Math.sqrt(13 + 6 * Math.SQRT2), 4.635, 5e-4); answers.push('4.635', '1.286', '[3, 0, 2]'); }
// 8. Sensor units.
near(0.7 / (1.32 * Math.SQRT2), 0.375, 5e-4); near(5 * 0.7 / (1.32 * Math.SQRT2), 1.87, 6e-3); answers.push('0.375', '1.87', '1.867');

const id = 'spectral-normalization-gradient-penalty', topic = fs.readFileSync(`src/learn/data/topics/${id}.jsx`, 'utf8'), cut = topic.indexOf('data-lesson-ending="practice"'), end = topic.indexOf('data-lesson-ending="resources"');
const labs = 'src/learn/components/lesson-labs/spectral-regularization-reading-flow/', code = `public/learn-code/${id}/`;
const texts = [['lesson', topic.slice(0, cut) + topic.slice(end)], ...fs.readdirSync(labs).filter(f => f.endsWith('.jsx')).map(f => [f, fs.readFileSync(labs + f, 'utf8')]), ...['critic-regularization-study.py', 'sensitivity-calculations.py', 'sensitivity-results.json', 'data-provenance.md'].map(f => [f, fs.readFileSync(code + f, 'utf8')])];
if (process.argv[2]) for (const [lab, states] of Object.entries(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')))) texts.push([`lab ${lab}`, states.join('\n')]);
const found = texts.flatMap(([name, text]) => answers.flatMap(answer => { const at = [...text.matchAll(new RegExp(`(?<![\\d.])${answer.replace(/[[\].]/g, '\\$&')}(?!\\d)`, 'g'))]; return at.length ? [`${name}: ${answer} x${at.length}: ${text.slice(Math.max(0, at[0].index - 50), at[0].index + 30).replace(/\s+/g, ' ')}`] : []; }));
console.log('answers 1-8 recomputed; task 9 has no calculation');
console.log(found.length ? found.join('\n') : 'no answer found outside the practice section');
