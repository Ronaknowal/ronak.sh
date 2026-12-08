// node docs/teaching/skill-conformance-review/structured-output-constrained-decoding-outlines-xgrammar/practice-leak-check.mjs
// Recomputes the changed practice answers independently and checks that no lab state reproduces them.
// The labs run the browser models in src/learn/data/constrained-decoding-models.js, so we drive those directly.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {decimalTrace, accepting, tokenTrace, masked, nestedTrace, literalPrefix} from '../../../../src/learn/data/constrained-decoding-models.js';

const manuscript = fs.readFileSync('docs/teaching/llm-architecture-training/structured-output-constrained-decoding-outlines-xgrammar/lesson.md', 'utf8');
const [body, rest] = manuscript.split('## Practice');
const practice = rest.split('## Summary')[0];
const report = {};

// Practice 2: signed decimal -?[0-9]+(\.[0-9]+)?
const signed = /^-?[0-9]+(\.[0-9]+)?$/;
const signedViable = (s) => /^-?([0-9]+(\.[0-9]*)?)?$/.test(s);
const p2 = Object.fromEntries(['-', '-6', '-6.', '-6.0', '6-'].map((s) => [s, {viable: signedViable(s), accepting: signed.test(s)}]));
assert.deepEqual(p2, {'-': {viable: true, accepting: false}, '-6': {viable: true, accepting: true}, '-6.': {viable: true, accepting: false}, '-6.0': {viable: true, accepting: true}, '6-': {viable: false, accepting: false}});
// The decimal labs (D04 typed bytes, D06 mask, D10 index) implement the unsigned language: every signed prefix is dead there,
// so the lab contradicts the practice answer for every viable item rather than revealing it.
for (const s of ['-', '-6', '-6.', '-6.0']) { assert.equal(decimalTrace(s).at(-1), 'dead'); assert.equal(masked(s).total, 0); }
report.practice2 = {answers: p2, labStates: Object.fromEntries(['-', '-6', '-6.', '-6.0', '6-'].map((s) => [s, decimalTrace(s).at(-1)]))};

// Practice 3: #[0-9a-f]{3} at prefix #a; no lab has '#' or hexadecimal letters.
const hexViable = (s) => /^(#[0-9a-f]{0,3})?$/.test(s);
const p3 = Object.fromEntries(['bc', 'b', 'bz', 'bcd'].map((t) => { let fail = null; for (let i = 1; i <= t.length; i++) if (!hexViable('#a' + t.slice(0, i))) { fail = i; break; } return [t, {survives: fail === null, failsAtByte: fail, accepting: fail === null && /^#[0-9a-f]{3}$/.test('#a' + t)}]; }));
assert.deepEqual(p3, {bc: {survives: true, failsAtByte: null, accepting: true}, b: {survives: true, failsAtByte: null, accepting: false}, bz: {survives: false, failsAtByte: 2, accepting: false}, bcd: {survives: false, failsAtByte: 3, accepting: false}});
assert.equal(decimalTrace('#a').at(-1), 'dead');
report.practice3 = p3;

// Practice 9: empty arrays allowed. Independent byte trace with an "open" phase.
function emptyArrayTrace(s, limit = Infinity) {
  const depth = []; let stack = 0, phase = 'value';
  for (const [i, c] of [...s].entries()) {
    if (phase === 'value' || phase === 'open') {
      if (c === '[') { if (stack >= limit) return {depth, rejectAt: i + 1, why: 'depth guard'}; stack++; phase = 'open'; }
      else if (/[0-9]/.test(c)) phase = stack ? 'after' : 'done';
      else if (c === ']' && phase === 'open') { stack--; phase = stack ? 'after' : 'done'; }
      else return {depth, rejectAt: i + 1};
    } else if (phase === 'after') {
      if (c === ',') phase = 'value'; else if (c === ']') { stack--; phase = stack ? 'after' : 'done'; } else return {depth, rejectAt: i + 1};
    } else return {depth, rejectAt: i + 1};
    depth.push(stack);
  }
  return {depth, phase};
}
assert.deepEqual(emptyArrayTrace('[[],[7]]'), {depth: [1, 2, 1, 1, 2, 2, 1, 0], phase: 'done'});
assert.deepEqual(emptyArrayTrace('[[],]').rejectAt, 5);
// D14 (typed array bytes) runs the nonempty grammar: it rejects '[[],[7]]' at byte 3 and '[[],]' at byte 3, not 5.
const labFirstDead = (s) => nestedTrace(s).findIndex((r) => r.state === 'dead');
assert.equal(labFirstDead('[[],[7]]'), 3);
assert.equal(labFirstDead('[[],]'), 3);
report.practice9 = {answer: emptyArrayTrace('[[],[7]]'), reject: emptyArrayTrace('[[],]'), labRejectsAtByte: labFirstDead('[[],]')};

// Practice 10: depth guard of two. The lab guard is fixed at eight pending arrays.
assert.deepEqual(emptyArrayTrace('[6,[[1', 2), {depth: [1, 1, 1, 2], rejectAt: 5, why: 'depth guard'});
assert.deepEqual(emptyArrayTrace('[6,[1]', 2).depth, [1, 1, 1, 2, 2, 1]);
assert.ok(nestedTrace('[6,[[1').every((r) => r.state !== 'dead'));
report.practice10 = {labAcceptsTokenAtGuard8: true};

// Practice 11: priors 0.3/0.7 with future masses 0.8/0.2; D18 fixes the root at 0.5/0.5, so it cannot reach these.
const g = [0.3 * 0.8, 0.7 * 0.2], z = g[0] + g[1];
assert.ok(Math.abs(g[0] / z - 12 / 19) < 1e-12 && Math.abs(g[1] / z - 7 / 19) < 1e-12);

// Practice setups and answers must not appear in the body text before the practice section.
for (const phrase of ['-6.', '#abc', '#a', '[[],[7]]', '[[],]', '[[1', 'virginica, sepal length 7.7', '"sepal_cm":6.1', '12/19', '30/11', '6/10']) assert.ok(!body.includes(phrase), phrase);
// The practice section must not point at a practice-answer program.
assert.ok(!manuscript.includes('practice.py'));
assert.ok(!fs.existsSync('public/learn/examples/constrained-decoding/practice.py'));
report.literalPrefixUnchanged = literalPrefix('ca');
report.tokenTrace = tokenTrace('3.', 3);
report.ok = true;
console.log(JSON.stringify(report, null, 1));
