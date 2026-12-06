// Recomputes practices 2–5 and checks that no lab state, figure or programme prints their answers.
// Run from the repository root: node docs/teaching/skill-conformance-review/multimodal-tokenization-visual-audio-video/practice-leak-check.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as m from '../../../../src/learn/data/multimodal-tokenization-models.js';

const close = (a, b) => Math.abs(a - b) < 1e-12;
const sq = (p, q) => p.reduce((s, v, i) => s + (v - q[i]) ** 2, 0);

// Practice 2: four ±1 corners plus a centre entry k 4.
const book5 = [...m.CODEBOOK, [0, 0]];
const p2 = [[0.45, 0.35], [0.55, 0.62]].map(z => m.nearestCode(z, book5));
assert.equal(p2[0].index, 4); assert.ok(close(p2[0].distance, 0.325));
assert.equal(p2[1].index, 3); assert.ok(close(p2[1].distance, 0.3469));
assert.ok(close(m.nearestCode([0.45, 0.35]).distance, 0.725));
assert.ok(close(sq([0.55, 0.62], [0, 0]), 0.6869));

// Practice 3: zst = zq + (ze - zq).detach() with ze=.8, e=1, identity decoder, target 0.
const ze = 0.8, e = 1;
const forward = e + (ze - e);
assert.ok(close(forward, 0.8)); assert.ok(close(forward ** 2, 0.64)); assert.ok(close(2 * forward, 1.6));

// Practice 4: 16 kHz, stride 320, K=2048, seven levels, seven seconds.
const fps = 16000 / 320, ids = fps * 7, bits = ids * Math.ceil(Math.log2(2048)), frames = 7 * fps, total = frames * 7;
assert.deepEqual([fps, ids, bits, frames, total, ids * 10], [50, 350, 3850, 350, 2450, 3500]);

// Practice 5: text 0..99, image 100..355, audio level 0 356..1379, level 1 1380..2403.
const p5 = [7, 100 + 7, 1380 + 7, 356 + 7];
assert.deepEqual(p5, [7, 107, 1387, 363]);

// Every value the budget lab can print (duration 0..10 step .1, L in {2,4,8,16}).
const budget = new Set();
for (let i = 0; i <= 100; i++) for (const L of [2, 4, 8, 16]) {
  const r = m.inputBudget(i / 10, L);
  [r.audio, r.total, r.remaining, r.total - r.budget, Math.ceil((i / 10) * 75)].forEach(v => budget.add(v));
}
for (const v of [50, 350, 3850, 2450, 3500, 2000]) assert.ok(!budget.has(v), `budget lab prints ${v}`);

// Every squared distance the quantization lab can print (x, y in -1.5..1.5 step .1).
const quant = new Set();
for (let xi = -15; xi <= 15; xi++) for (let yi = -15; yi <= 15; yi++) {
  m.nearestCode([xi / 10, yi / 10]).distances.forEach(d => quant.add(Number(d.toFixed(4))));
}
for (const v of [0.325, 0.3469, 0.725, 0.6869]) assert.ok(!quant.has(v), `quantization lab prints ${v}`);

// Namespace figure and the shipped programmes must not print practice 5's ranges or answers.
const sources = [
  'src/learn/data/topics/multimodal-tokenization.jsx',
  'src/learn/components/lesson-labs/MultimodalTokenizationFlow.jsx',
  ...fs.readdirSync('public/learn-code/multimodal-tokenization').map(f => `public/learn-code/multimodal-tokenization/${f}`),
];
const body = sources.map(f => {
  let text = fs.readFileSync(f, 'utf8');
  if (f.endsWith('multimodal-tokenization.jsx')) text = text.slice(0, text.indexOf('data-lesson-ending="practice"'));
  return text;
}).join('\n');
for (const needle of ['1,387', '1387', '3,850', '2,450', '.3469', '.6869', 'k 4', 'zq + (ze - zq)', '0.64', '.64', '1.6']) {
  // A needle counts only as a whole number: not inside a longer decimal such as 0.6431.
  const escaped = needle.replace(/[.()+]/g, c => '\\' + c);
  const pattern = new RegExp('(?<![0-9.])' + escaped + '(?![0-9])');
  assert.ok(!pattern.test(body), `answer text found outside practice: ${needle}`);
}
console.log('practice-leak-check: all practice answers recomputed; none printed by labs, figures, body or programmes');
