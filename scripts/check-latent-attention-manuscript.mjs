// Recomputes the numbers printed in the MLA lesson and parses every formula. Writes nothing.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import katex from 'katex';
import { latentManualCase, latentCaseRead } from '../src/learn/data/latent-attention-reading-fixtures.js';
import { latentBudget, latentForecast, rankOne } from '../src/learn/data/latent-attention-models.js';

const id = 'multi-head-latent-attention-mla', source = fs.readFileSync(`src/learn/data/topics/${id}.jsx`, 'utf8'), assets = `public/learn-assets/${id}/`;
const json = name => JSON.parse(fs.readFileSync(assets + name, 'utf8'));
let formulas = 0, values = 0;
for (const match of source.matchAll(/<(InlineMath|MathBlock)>\{("(?:[^"\\]|\\.)*")\}/g)) {
  const tex = JSON.parse(match[2]);
  assert.ok(!/[\x00-\x1f]/.test(tex), `control character in ${tex}`);
  katex.renderToString(tex, { throwOnError: true, strict: 'error', displayMode: match[1] === 'MathBlock' });
  formulas += 1;
}
const printed = (text, actual, digits) => {
  assert.ok(source.includes(text), `${text} is not on the page`);
  const rounded = [actual].flat().map(v => (digits === undefined ? String(v) : v.toFixed(digits)).replace('-', '−'));
  assert.deepEqual(text.match(/−?[\d.,]*\d/g).map(v => v.replace(/,/g, '')).map(Number), rounded.map(v => Number(v.replace('−', '-'))).map(v => v), text);
  values += 1;
};
const manual = latentManualCase(), c = latentCaseRead(manual, { positioned: false }), p = latentCaseRead(manual);
printed('[0.401, 0.198, 0.401]', c.heads[0].weights, 3); printed('[0.892, 0.554]', c.heads[1].mixture, 3); printed('[1.783, 0.337]', c.heads[1].absorbedOutput, 3);
printed('[0.802, 0.599]', c.heads[0].mixture, 3); printed('[1.694, 0.768]', c.absorbedOutput, 3); printed('[0.212, 0.212, 0.576]', p.heads[0].weights, 3);
printed('[0.788, 0.788]', p.heads[0].absorbedOutput, 3); printed('[0.450, 0.100, 0.450]', p.heads[1].weights, 3); printed('[0.900, 0.550]', p.heads[1].mixture, 3);
printed('[1.799, 0.349]', p.heads[1].absorbedOutput, 3); printed('[1.688, 0.963]', p.absorbedOutput, 3);
const rms = Math.sqrt(12.5 + 1e-6); printed('[0.849, 1.131]', [3 / rms, 4 / rms], 3); printed('[0.849, 2.263]', [3 / rms, 8 / rms], 3); printed('[0.632, 1.265]', [1, 2].map(v => v / Math.sqrt(2.5 + 1e-6)), 3);
const budget = latentBudget({ batch: 1, layers: 60, length: 32768, heads: 128, content: 128, value: 128, latent: 512, rotary: 64, bytes: 2, queries: 1 });
printed('2,264,924,160', budget.compact); printed('2.11 GiB', budget.compact / 2 ** 30, 2); printed('120 GiB', budget.mha / 2 ** 30, 0); printed('7.5 GiB', 8 * budget.mqa / 2 ** 30, 1);
printed('2.68 billion', budget.expandedOps / 1e9, 2); printed('9.13 billion', budget.absorbedOps / 1e9, 2); printed('3.4.', budget.absorbedOps / budget.expandedOps, 1);
assert.equal(budget.reconstruction, 1099511627776); assert.equal(2 * 128 * 128 * 512, 16777216); assert.equal(Math.round(32768 / 576), 57); assert.equal(Math.round(40960 / 576), 71); assert.equal(576 / 256, 2.25);
const report = json('latent-forecast-results.json'), model = json('latent-forecast-model.json');
for (const metrics of [report.full_metrics, report.rank4_intervention_metrics]) for (const split of ['validation', 'test']) printed(metrics[split].rmse_original_coordinate.toFixed(6), Math.sqrt(metrics[split].mse_transformed) / 2, 6);
printed('0.026458', report.baselines.test.persistence_rmse_original_coordinate, 6); printed('0.026222', report.baselines.test.affine_rmse_original_coordinate, 6);
printed('4,118', Object.values(model.weights).flat(Infinity).length); assert.equal(report.training.selected_step, 200);
printed('2.863', report.discarded_singular_squared_sum, 3);
printed('[0.600, 0.264]', model.full_investigation.next_prediction, 3); printed('[0.614, 0.261]', model.rank4_investigation.next_prediction, 3); printed('[0.594, 0.250]', model.full_investigation.true_next_point, 3);
printed('[0.601, 0.263]', model.full_investigation.edited_next_prediction, 3);
const runtime = json('runtime.json'), live = latentForecast(runtime.weights, runtime.points.slice(0, 32)).predictions.at(-1);
live.forEach((v, i) => assert.ok(Math.abs(v - model.full_investigation.next_prediction[i]) < 1e-5));
assert.ok(rankOne([[10, 0], [0, 1]], [0, 10]).output.every(v => Math.abs(v) < 1e-9));
const rows = [[0, 0, 0], [0, 1, 2], [0, 2, 4]].map(r => { const e = r.map(Math.exp), z = e.reduce((a, b) => a + b); return e.map(v => v / z); }), [a, b, d] = rows;
printed('0.0244', a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0]), 4);
assert.equal((source.match(/data-lesson-exercise=/g) || []).length, 9);
console.log(`${formulas} formulas parsed, ${values} printed values recomputed.`);
