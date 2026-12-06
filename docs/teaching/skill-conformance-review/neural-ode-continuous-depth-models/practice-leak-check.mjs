// Practice leak check for the Neural ODE lesson.
// Run from the repository root: node docs/teaching/skill-conformance-review/neural-ode-continuous-depth-models/practice-leak-check.mjs
// 1. Every practice setup lies outside what the investigations can reach (control ranges read from each lab's source).
// 2. Distinctive practice answers do not appear in the lesson body before the practice section,
//    nor in any downloadable programme or result file.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { scalarOdeGradient } from '../../../../src/learn/data/neural-ode-models.js';

const id = 'neural-ode-continuous-depth-models';
const labs = fs.readFileSync('src/learn/components/lesson-labs/NeuralOdeFlowLabs.jsx', 'utf8');
const topic = fs.readFileSync(`src/learn/data/topics/${id}.jsx`, 'utf8');
const labSource = name => {
  const start = labs.indexOf(`export function ${name}(`);
  assert.ok(start >= 0, name);
  const end = labs.indexOf('export function', start + 10);
  return labs.slice(start, end < 0 ? undefined : end);
};
const range = (label, lab) => {
  const at = labSource(lab).indexOf(`"${label}`);
  assert.ok(at >= 0, `${label} in ${lab}`);
  const match = labSource(lab).slice(at).match(/min=\{(-?[\d.]+)\} max=\{(-?[\d.]+)\}/);
  assert.ok(match, `range for ${label}`);
  return [Number(match[1]), Number(match[2])];
};
const outside = (value, [lo, hi]) => value < lo || value > hi;
const checks = [];

// Practice 1: z0 = 3, rate −5, two Euler steps of 0.05.
assert.ok(outside(3, range('Starting value', 'OdeFixedFieldLab')) && outside(-5, range('Coefficient value', 'OdeFixedFieldLab')));
assert.ok(outside(3, range('Starting value', 'OdeAdaptiveCaseLab')));
assert.ok(outside(-5, range('Field weight θ', 'OdeGradientLab')) && outside(3, range('Initial state', 'OdeGradientLab')));
checks.push('1: start 3 is outside every lab; rate −5 is outside the fixed-solver and gradient labs (the adaptive lab prints only adaptive Heun results from starts within ±2)');

// Practice 4: z0 = 20; prediction 16 and exact 20e^(−0.2) exceed the largest reachable gradient-lab endpoint.
const [z0lo, z0hi] = range('Initial state', 'OdeGradientLab');
const [thlo, thhi] = range('Field weight θ', 'OdeGradientLab');
const [, Thi] = range('Final depth T', 'OdeGradientMethodLab');
const [, nhi] = range('Intervals', 'OdeGradientMethodLab');
let largest = 0;
for (const method of ['euler', 'rk4']) for (let n = 1; n <= nhi; n++) for (const theta of [thlo, thhi]) {
  const r = scalarOdeGradient(theta, Math.max(Math.abs(z0lo), Math.abs(z0hi)), 0, Thi, n, method);
  largest = Math.max(largest, Math.abs(r.prediction), Math.abs(r.exactPrediction));
}
assert.ok(outside(20, [z0lo, z0hi]) && largest < 16, `largest gradient-lab endpoint ${largest}`);
checks.push(`4: z0 = 20 outside [${z0lo}, ${z0hi}]; largest reachable endpoint ${largest.toFixed(4)} < 16`);

// Practice 5: inputs −4 and 5, lift (x − 1)², heights 12.5 and 8. The lab lifts x² with |x| ≤ 3 and depth ≤ 1.
const [xlo, xhi] = range('Horizontal start', 'OdeLiftLab');
const [, depthHi] = range('Depth T', 'OdeLiftLab');
assert.ok(outside(-4, [xlo, xhi]) && outside(5, [xlo, xhi]) && depthHi * Math.max(xlo * xlo, xhi * xhi) < 12.5);
assert.ok(/endpoint \* value \* value/.test(labs), 'lab lifts x squared');
checks.push(`5: inputs −4 and 5 outside [${xlo}, ${xhi}]; lab heights stay at most ${depthHi * xhi * xhi} < 12.5`);

// Practice 6: readings 50 and 0; answers 5.39 and 8.99. Lab values stay in [−3, 3], so |h| ≤ 3.
const [vlo, vhi] = range('Measured value', 'OdeObservationEventsLab');
assert.ok(outside(50, [vlo, vhi]) && Math.max(-vlo, vhi) < 5.39);
checks.push(`6: reading 50 outside [${vlo}, ${vhi}]; reachable hidden states stay within ±${vhi}`);

// Distinctive answers must not appear before the practice section or in downloadable files.
const answers = ['1.6875', '1.819591979', '0.132091979', '12.5', '5.391947569', '8.986579282', '0.90909', '1.568312185',
  '0.637628152', '0.9625', '0.4125', '0.02578125', '1.025', '0.445833333', '0.0557291667', '(x-1)^2'];
const exact = answer => new RegExp('(?<![\\d.])' + answer.replace(/[.()^+-]/g, c => '\\' + c) + '(?!\\d)');
const practiceStart = topic.indexOf('12. Practice: transfer the mechanism');
assert.ok(practiceStart > 0);
const body = topic.slice(0, practiceStart);
for (const answer of answers) assert.ok(!exact(answer).test(body), `body contains ${answer}`);
const assets = `public/learn-assets/${id}`;
const files = fs.readdirSync(assets);
for (const file of files) {
  const text = fs.readFileSync(`${assets}/${file}`, 'utf8');
  for (const answer of answers.filter(value => value.length > 5)) assert.ok(!exact(answer).test(text), `${file} contains ${answer}`);
}
checks.push(`${answers.length} distinctive answers absent from the body and from ${files.length} downloadable files`);
console.log(JSON.stringify({ passed: true, checks }, null, 1));
