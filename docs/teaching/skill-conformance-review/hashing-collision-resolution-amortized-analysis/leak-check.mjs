// Practice-leak check for the closing tasks A–E.
// Usage (from the repository root): node docs/teaching/skill-conformance-review/hashing-collision-resolution-amortized-analysis/leak-check.mjs [pageUrl]
// 1. Enumerates every reachable lab state from the lab models (default probe script with both deletion rules,
//    every resize comparison and sequence, every dense-set removal, the default hash-family keys) and checks that
//    no state reaches a task's setup. 2. If a page URL is given and PLAYWRIGHT_PACKAGE is set, scans the rendered
//    lesson body (everything before the practice section, plus programme output) for each task's answer phrases.
import assert from 'node:assert/strict';
import { defaultProbeProgram, probeProgramTrace, resizeScenarios, resizeTrace, denseSetTrace, parseProbeProgram } from '../../../../src/learn/data/hashing-amortized-models.js';
import { hashingAmortizedExamples } from '../../../../src/learn/data/hashing-amortized-examples.js';

const results = {};
// A (capacity 7) and B (capacity 5): the lab starts at 8 slots and rebuilds only to 4, 8 or 16.
for (const capacity of [5, 7]) assert.throws(() => parseProbeProgram(`rebuild ${capacity}`));
for (const faulty of [false, true]) {
  const capacities = new Set(probeProgramTrace(defaultProbeProgram, 8, faulty).states.map(s => s.capacity));
  assert.ok(![...capacities].some(c => c === 5 || c === 7));
}
results.probeCapacities = 'lab capacities limited to 4, 8, 16; tasks use 7 (A) and 5 (B)';
// C (33 appends, last cost 33, total 96): the resize lab stops at 24 append operations.
const resizeStates = [];
for (const [ops, policies] of [[resizeScenarios.append, [['never', 'double'], ['never', 'one']]], [resizeScenarios.boundary, [['half', 'double'], ['quarter', 'double']]], [resizeScenarios.drain, [['half', 'double'], ['quarter', 'double']]]]) {
  for (const [policy, growth] of policies) resizeStates.push(...resizeTrace(ops, policy, growth).map(s => ({ ...s, growth })));
}
assert.ok(resizeScenarios.append.length < 33);
// (The half-shrink thrash sequence happens to reach cumulative work 96 at capacity 16; that is a different
// quantity, so the check targets the append-only doubling trace and the 33-unit last append.)
assert.ok(!resizeTrace(resizeScenarios.append, 'never', 'double').some(s => s.total === 96 || s.capacity === 64));
assert.ok(!resizeStates.some(s => s.cost === 33 || s.capacity === 64));
results.resize = `${resizeStates.length} states; no append-only doubling state reaches total 96 or capacity 64, and no operation costs 33`;
// D (tripling growth, capacities 9/27/81): the lab only doubles or adds one slot.
assert.ok(resizeStates.filter(s => s.growth === 'double').every(s => (s.capacity & (s.capacity - 1)) === 0));
assert.ok(!resizeStates.some(s => s.capacity === 27 || s.capacity === 81));
results.tripling = 'doubling states use powers of two only; no state has capacity 27 or 81';
// Dense lab removals do not touch practice F/G setups; recorded for completeness.
results.dense = [10, 30, 20, 40, 99].map(v => denseSetTrace([10, 30, 20, 40], v).length);
// Programme output: the full-table walkthrough removed from probeMap (B).
const output = Object.values(hashingAmortizedExamples).map(e => e.expected).join('\n');
for (const phrase of ['absent in full table', 'full insertion', 'reuse without EMPTY']) assert.ok(!output.includes(phrase), phrase);
results.programmeOutput = 'no full-table lines';

const answers = {
  A: ['6, 0 and 1', 'slot 0 DELETED', 'four slots', 'home 6'],
  B: ['[0, ⊥, ⊥, 10, 25, ⊥, 20]', 'homes 0, 4, 3', 'tombstones in slots 1 and 3'],
  C: ['total is 96', '3×33', '63 entries', '33/96', 'C=64'],
  D: ['C/9', 'tripl', '5t/2', '27/3'],
  E: ['25 operations', '9 tombstones', 'nine times', 'inspects every slot'],
};
const url = process.argv[2];
if (url && process.env.PLAYWRIGHT_PACKAGE) {
  const { createRequire } = await import('node:module');
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('[data-lesson-ending="practice"]');
  const body = await page.evaluate(() => {
    const main = document.querySelector('main');
    const ending = main.querySelector('[data-lesson-ending="practice"]');
    const range = document.createRange();
    range.setStartBefore(main.firstChild);
    range.setEndBefore(ending);
    return range.toString() + '\n' + [...main.querySelectorAll('details')].filter(d => !ending.contains(d)).map(d => d.textContent).join('\n');
  });
  await browser.close();
  const found = {};
  for (const [task, phrases] of Object.entries(answers)) found[task] = phrases.filter(p => body.includes(p));
  results.pageScan = found;
  assert.ok(Object.values(found).every(list => list.length === 0), JSON.stringify(found));
}
console.log(JSON.stringify(results, null, 2));
