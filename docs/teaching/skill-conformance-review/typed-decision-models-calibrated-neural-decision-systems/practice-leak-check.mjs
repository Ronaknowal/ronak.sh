// node docs/teaching/skill-conformance-review/typed-decision-models-calibrated-neural-decision-systems/practice-leak-check.mjs
// Checks that the changed practices (P2, P3, P5, P6, P10, P16) cannot be read off a lab state,
// a lab source file, the shipped programmes or their saved results, and recomputes their answers.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as m from '../../../../src/learn/data/typed-decision-models.js';

const close = (a, b, tol = 5e-6) => Math.abs(a - b) <= tol;
const softmax = z => { const top = Math.max(...z); const e = z.map(x => Math.exp(x - top)); const s = e.reduce((a, b) => a + b, 0); return e.map(x => x / s); };
const results = {};

// P3: three valid of four slots. D04 is a fixed 3-slot row; D07 reaches any shifted 3-row (0, b-a, -a) on a 0.25 grid.
const p3 = softmax([1.3, 2, .6]);
const p3Unmasked = softmax([1.3, 2, .6, 6]);
results.P3 = { masked: p3, unmasked: p3Unmasked, leftover: p3Unmasked.slice(0, 3).reduce((a, b) => a + b, 0) };
assert.ok(close(p3[0], .28487) && close(p3[1], .57366) && close(p3[2], .14146) && close(p3Unmasked[3], .96906) && close(results.P3.leftover, .03094));
const reachable = target => {
  const want = [...target].sort((x, y) => y - x);
  for (let a = -8; a <= 8; a += .25) for (let b = -8; b <= 8; b += .25) for (const invalid of [false, true]) {
    const got = m.softmaxTrace([a, b, 0], [true, true, !invalid]).probabilities.filter((_, i) => !(invalid && i === 2));
    if (got.length !== want.length) continue;
    const sorted = [...got].sort((x, y) => y - x);
    if (sorted.every((x, i) => close(x, want[i], 5e-4))) return true;
  }
  return false;
};
assert.equal(reachable(p3), false, 'P3 answer reachable in D07');
assert.equal(reachable(p3Unmasked.slice(0, 3)), false, 'P3 unmasked row reachable in D07');

// P5: D07 reaches shifted rows (0, b-a, -a) with a, b on a 0.25 grid in [-8, 8] at T = 1 (any permutation).
const p5 = softmax([0, -.9, -1.5]);
results.P5 = p5;
assert.equal(reachable(p5), false, 'P5 answer reachable in D07');

// P6: four levels; D09 shows three levels only.
const idx = [0, 1, 2, 3], rubric = [0, 2, 5, 12];
const a = [.25, .25, .25, .25], b = [0, .5, .5, 0];
results.P6 = { indexA: m.dot(a, idx), indexB: m.dot(b, idx), valueA: m.dot(a, rubric), valueB: m.dot(b, rubric) };
assert.deepEqual(Object.values(results.P6), [1.5, 1.5, 4.75, 3.5]);

// P10: D19 fixes truth at 1e-6 with coefficients 0.5/0.75; P10 uses 2e-5 truth, 0.5e-5 report, coefficient 0.6.
const truth = [1 - 2e-5, 2e-5], report = [1 - .5e-5, .5e-5];
results.P10 = { gain: m.clippedReward(truth, report, .6) - m.clippedReward(truth, truth, .6), unclippedChange: -m.scores(truth, report).kl };
assert.ok(close(results.P10.gain, 1.49998e-5, 1e-10) && close(results.P10.unclippedChange, -1.2726e-5, 1e-9));

// Answer strings that must not appear in any lab file, the programmes or their saved results.
const files = ['Shared', 'Foundations', 'Probability', 'Study', 'Native'].map(n => `src/learn/components/lesson-labs/TypedDecision${n}.jsx`)
  .concat(fs.readdirSync('public/learn/examples/typed-decision-systems').filter(f => f.endsWith('.py')).map(f => `public/learn/examples/typed-decision-systems/${f}`))
  .concat(['public/learn/examples/typed-decision-systems/results/math-results.json', 'public/learn/examples/typed-decision-systems/README.md']);
const needles = ['0.28487', '0.57366', '0.14146', '0.96906', '0.61361', '0.24948', '4.75', '1.49998', '4,614', '4614', 'card kept by an ATM', 'clipped_rare_class_reward_gain', "'tie':'cheap'"];
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const needle of needles) assert.ok(!text.includes(needle), `${needle} found in ${file}`);
}
results.scannedFiles = files.length;
console.log(JSON.stringify(results, null, 2));
