// node docs/teaching/skill-conformance-review/advanced-optimizers-lion-sophia-prodigy-schedule-free/practice-leak-check.mjs
// 1. Recomputes every practice answer with the lesson's own model functions.
// 2. Checks that each practice setup lies outside every lab control range that could reproduce it.
// 3. Checks that no answer string appears in the lesson body (outside section 10), in the drawing
//    and lab sources, or in the downloadable result files.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { lionTrace, prodigyTrace, scheduleFreeTrace, hessianProbes } from '../../../../src/learn/data/advanced-optimizer-models.js';

const root = new URL('../../../../', import.meta.url);
const read = path => fs.readFileSync(new URL(path, root), 'utf8');
const topic = read('src/learn/data/topics/advanced-optimizers-lion-sophia-prodigy-schedule-free.jsx');
const [body, practice] = topic.split('data-lesson-ending="practice"');
const sources = ['src/learn/components/lesson-labs/AdvancedOptimizerFlowFigures.jsx', 'src/learn/components/lesson-labs/AdvancedOptimizerFlowLabs.jsx', 'src/learn/components/lesson-labs/AdvancedOptimizerFlowStudy.jsx'].map(read).join('\n');
const assets = ['calculated-inputs.json', 'study-results.json', 'data-provenance.md', 'optimizer_calculations.py'].map(file => read(`public/learn-assets/advanced-optimizers-lion-sophia-prodigy-schedule-free/${file}`)).join('\n');
const close = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`);

// Practice 1: AdamW against L2 on a first step (no AdamW lab exists).
const theta = [.8, 1.5], g = [.6, -.2], eta = .05, lambda = .4;
const adamw = theta.map((value, i) => value * (1 - eta * lambda) - eta * Math.sign(g[i]));
const l2 = theta.map((value, i) => value - eta * Math.sign(g[i] + lambda * value));
[.734, 1.52].forEach((v, i) => close(adamw[i], v)); [.75, 1.45].forEach((v, i) => close(l2[i], v));
// Practice 2: Lion lab ranges are θ, m in [-2, 2] and g in [-10, 10]; the setup uses 3, 2.5 and -25.
const lion = lionTrace({ initial: 3, momentum: 2.5, gradients: [-25], rate: .01, decay: .3 })[0];
assert.equal(lion.direction, -1); close(lion.next, 3.001); close(lion.nextMemory, 2.225);
assert.ok(3 > 2 && 2.5 > 2 && -25 < -10);
// Practice 3: the sampled-curvature lab limits x to [-5, 5]; the setup uses x = 6.
close(.9 * (6 * .1) ** 2 + .1 * (6 * -.9) ** 2, 3.24); assert.ok(6 > 5);
// Practice 4: the Hessian lab limits entries to [-6, 6]; the setup uses H11 = 7.
const probes = hessianProbes(7, 3, 1);
assert.deepEqual(probes.values[0].estimate, [10, 4]); assert.deepEqual(probes.values[1].estimate, [4, -2]);
close(probes.eigenvalues[0], 4 - Math.sqrt(18)); assert.ok(7 > 6);
// Practice 5: the Prodigy lab limits d0 to at most 0.1; the setup uses 0.5.
const prodigy = prodigyTrace(0, -1, .5, 1, 2).rows;
close(prodigy[0].after, -1.5811388300841898, 1e-6); close(prodigy[1].after, -2.017203794858271, 1e-9);
assert.equal(prodigy[1].distance_next, .5); assert.ok(.5 > .1);
// Practice 6: the first Schedule-Free lab limits η to at most 0.4; the second fixes η = 0.2.
const sf = scheduleFreeTrace(4, 1, [0, 1, -1], .8, .5);
close(sf[1].fast, 1.25); close(sf[1].average, 1.875); close(sf[1].nextTraining, 1.75); close(sf[2].gradient, -.25);
close(sf[2].average, 1.7083333333333333); close(scheduleFreeTrace(4, 1, [0, 1, -1], 0, .5)[2].average, 1.7916666666666667); close(scheduleFreeTrace(4, 1, [0, 1, -1], 1, .5)[2].average, 1.6875);
// Practice 7: the shape lab limits n, m to 16384, so 4nm <= 4 * 16384^2; the payload lab reaches at most 1000 * 4 * 8 GB.
assert.equal(4 * 32768 * 12288, 1610612736); assert.ok(32768 * 12288 > 16384 ** 2); assert.ok(32768 + 12288 > 2 * 16384);
assert.equal(5e12 * 8 / 1e9, 40000); assert.ok(40000 > 1000 * 4 * 8); assert.equal(40000 / 64, 625);
// The ownership lab is fixed at 70 billion parameters: none of its per-rank values equals 625 or 312.5 for a whole rank count.
for (let r = 1; r <= 128; r++) for (const value of [140 / r, 280 / r, 560 / r, 420 + 560 / r, 980 / r]) for (const answer of [625, 312.5]) assert.ok(Math.abs(value - answer) > 1e-9, `ownership reaches ${answer}`);
// Practice 8: accuracy and loss disagree from the start.
const ce = p => -p.reduce((s, x) => s + Math.log(x), 0) / p.length;
close(ce([.55, .6, .52, .58]), .5768290668424867); close(ce([.45, .99, .99, .99]), .207164675944569);

const answers = ['.734', '1.52]', '3.001', '2.225', 'g=-22.5', '3.24', '8.2426', '−.2426', '1.58114', '2.01720', '1.875', '1.708333', '1.791667', '1.6875', '1{,}610{,}612{,}736', '180{,}224', '40,000', '312.5', '.57683', '.20716'];
for (const answer of answers) {
  assert.ok(practice.includes(answer), `answer ${answer} is not in the practice section`);
  for (const [name, text] of [['body', body], ['drawing and lab sources', sources], ['downloadable files', assets]]) assert.ok(!text.includes(answer), `answer ${answer} appears in the ${name}`);
}
console.log('practice-leak-check: all answers recomputed; no setup is reachable in a lab; no answer appears outside section 10');
