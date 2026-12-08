// Checks that practice answers D, F, I and J cannot be read from the lesson body or a lab state.
// Run from the repository root: node docs/teaching/skill-conformance-review/synthetic-data-generation-for-pre-training/practice-leak-check.mjs
import { readFileSync } from 'node:fs';
import { selection, costLedger, selectedMass, familyExposure } from '../../../../src/learn/data/synthetic-data-models.js';

const fmt = (x, d) => Number(x.toFixed(d)).toString();
const grid = (lo, hi, step) => {
  const out = [];
  for (let k = 0; lo + k * step <= hi + 1e-9; k++) out.push(Number((lo + k * step).toFixed(10)));
  return out;
};
const failures = [];

// Practice D: prevalence .35, true-positive .85, false-positive .15, costs .075 + .03.
const D = { acceptance: 0.395, precision: 119 / 158, attempts: 1 / 0.395, cost: 0.105 / 0.395 };
const dStrings = new Set([
  fmt(D.acceptance, 4), fmt(D.acceptance * 100, 4), fmt(D.precision, 4), fmt(D.precision, 6),
  fmt(D.attempts, 6), fmt(D.cost, 6), '29.75', '9.75', '0.2975', '0.0975',
]);
// S08: three sliders on a .1 grid; every printed number.
let s08 = 0;
for (const c of grid(0, 1, 0.1)) for (const r of grid(0, 1, 0.1)) for (const f of grid(0, 1, 0.1)) {
  const s = selection(c, r, f);
  s08++;
  const printed = [s.tp * 100, s.fn * 100, s.fp * 100, s.tn * 100, s.acceptance * 100, s.precision, s.recall]
    .filter((v) => v !== null)
    .map((v) => fmt(v, 4));
  for (const p of printed) if (dStrings.has(p)) failures.push(`S08 c=${c} r=${r} f=${f} prints ${p}`);
}
// S22: generation and check costs on a .01 grid, acceptance on a .01 grid.
let s22 = 0;
for (const g of grid(0, 0.1, 0.01)) for (const v of grid(0, 0.1, 0.01)) for (const a of grid(0, 1, 0.01)) {
  const c = costLedger(g, v, a);
  s22++;
  const printed = [fmt(g, 4), fmt(v, 4), fmt(a, 4)];
  if (c.perKeep !== null) printed.push(fmt(c.perKeep, 6), fmt(c.expectedAttempts, 6));
  for (const p of printed) if (dStrings.has(p)) failures.push(`S22 g=${g} v=${v} a=${a} prints ${p}`);
}
if (Math.abs(selection(0.35, 0.85, 0.15).acceptance - D.acceptance) > 1e-12) failures.push('D acceptance recomputation');
// S09 and S11 cannot produce D's quantities either.
for (const m of grid(0, 1, 0.1)) {
  const s = selectedMass([0.6, 0.3, 0.1], [1, 0.5, m]);
  for (const v of [s.total, ...s.conditional]) if (dStrings.has(fmt(v, 4))) failures.push(`S09 m=${m}`);
}
for (let k = 1; k <= 8; k++) {
  const s = familyExposure(k);
  for (const v of [s.effective, ...s.weights]) if (dStrings.has(fmt(v, 4))) failures.push(`S11 k=${k}`);
}

// Body text outside the practice section must not contain the setups or answers of D, F, I and J.
const source = readFileSync('src/learn/data/topics/synthetic-data-pretraining.jsx', 'utf8');
const body = source.slice(0, source.indexOf('data-lesson-ending="practice"'));
const labs = readFileSync('src/learn/components/lesson-labs/SyntheticDataFlow.jsx', 'utf8');
// Numbers are checked in the body text; lab numbers are covered by the state enumeration above.
const numbers = ['.35', '.85', '.395', '119/158', '.753165', '2.531646', '.265823', '21/79', '.075'];
const words = ['P2', 'Q1', 'R1', 'riverbank', 'ferry', 'bank shut', 'warm-up', 'moment buffer', 'separately seeded',
  'non-deterministic', 'nondeterministic'];
for (const phrase of numbers) if (body.includes(phrase)) failures.push(`body contains "${phrase}"`);
for (const phrase of words) {
  if (body.includes(phrase)) failures.push(`body contains "${phrase}"`);
  if (labs.includes(phrase)) failures.push(`lab source contains "${phrase}"`);
}
// Recorded data the labs display.
for (const file of ['candidates.json', 'audit.json', 'source-records.json', 'program-outputs.json', 'study-recipe.md', 'README.md']) {
  const text = readFileSync(`public/learn-code/synthetic-data/${file}`, 'utf8');
  for (const phrase of ['riverbank', 'ferry', 'bank shut', 'warm-up', 'P2', 'Q1']) if (text.includes(phrase)) failures.push(`${file} contains "${phrase}"`);
}
// J: normalized byte count of the constructed rewrite.
const raw = 'The bank shut  its doors  in the rain.';
const normalized = raw.normalize('NFKC').split(/\s+/).filter(Boolean).join(' ');
if (Buffer.byteLength(raw) !== 38 || Buffer.byteLength(normalized) !== 36) failures.push('J byte counts');

console.log(`S08 states ${s08}, S22 states ${s22}; D = ${fmt(D.acceptance, 6)}, ${fmt(D.precision, 6)}, ${fmt(D.attempts, 6)}, ${fmt(D.cost, 6)}`);
console.log(failures.length ? `FAIL\n${failures.join('\n')}` : 'PASS: no practice setup or answer is reachable');
process.exit(failures.length ? 1 : 0);
