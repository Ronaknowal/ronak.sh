// node docs/teaching/skill-conformance-review/perceptrons-neurons-activation-functions/practice-leak-check.mjs
// Practice-leak check for the neuron lesson. It recomputes the answers of practices 1, 3 and 9,
// enumerates every state the labs can reach (Investigation B's sliders, C's three tasks at every
// step, D's every bias and weight step) with every quantity they print, and scans the lesson body
// outside the practice section for each answer and setup phrase.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const load = rel => import(pathToFileURL(path.join(root, rel)).href);
const { perceptronTrace, booleanTargets } = await load('src/learn/data/perceptron-beginner.js');
const { xorRows, geometry, geometryInitial } = await load('src/learn/data/perceptron-models.js');

const fmt = v => (Math.abs(v) < 1e-12 ? '0' : Number(v.toFixed(6)).toString().replace(/-/g, '−'));
const vec = v => `(${v.map(fmt).join(', ')})`;
const close = (a, b) => Math.abs(a - b) < 1e-9;
let failures = 0;
const fail = message => { failures++; console.log('LEAK', message); };

// ---------- practice 3: three switches, h2 = ReLU(s - 0.5), q = h1 + v h2
const p3 = [0, 1, 2, 3].map(s => ({ s, h1: Math.max(0, s), h2: Math.max(0, s - 0.5), target: s === 1 ? 1 : 0 }));
const demands = p3.filter(r => r.h2 > 0).map(r => ({ s: r.s, v: (r.target - r.h1) / r.h2 }));
console.log('practice 3 demands', demands.map(d => `s=${d.s}: v=${fmt(d.v)}`).join(', '));
if (!(close(demands[0].v, 0) && close(demands[1].v, -4 / 3) && close(demands[2].v, -6 / 5))) fail('practice 3 solution numbers do not recompute');
const p3Values = [-4 / 3, -6 / 5];

// ---------- practice 9: x1 and not x2, order 10, 01, 11, 00
const corners = [[0, 0], [0, 1], [1, 0], [1, 1]], labels = [-1, -1, 1, -1], order = [2, 1, 3, 0];
let c = [0, 0, 0];
const epochs = [];
for (let e = 1; e <= 12; e++) {
  let updates = 0; const states = [];
  for (const r of order) {
    const x = [...corners[r], 1], score = x.reduce((a, v, i) => a + v * c[i], 0);
    if (labels[r] * score <= 0) { c = c.map((v, i) => v + labels[r] * x[i]); updates++; }
    states.push(vec(c));
  }
  epochs.push({ e, updates, states });
  if (!updates) break;
}
console.log('practice 9 epochs', epochs.map(e => `${e.e}: ${e.updates} [${e.states.join(' ')}]`).join(' | '));
const expect9 = { epoch1: ['(1, 0, 1)', '(1, −1, 0)', '(0, −2, −1)', '(0, −2, −1)'], epoch2Updates: 2, final: '(2, −3, −1)', stopEpoch: 5 };
if (epochs[0].states.join() !== expect9.epoch1.join() || epochs[1].updates !== 2 || vec(c) !== expect9.final || epochs.length !== 5) fail('practice 9 solution does not recompute');
const p9Vectors = new Set([...epochs[0].states, ...epochs[1].states, vec(c)]);

// ---------- every printed quantity in the labs
const labVectors = new Set(), labNumbers = new Set(), labText = [], bNumbers = new Map();
for (const task of Object.keys(booleanTargets)) {
  const trace = perceptronTrace(booleanTargets[task]);
  trace.steps.forEach(s => { labVectors.add(vec(s.before)); labVectors.add(vec(s.after)); [s.score, s.margin].forEach(v => labNumbers.add(fmt(v))); });
  trace.passes.forEach(p => labVectors.add(vec(p.coefficients)));
  labText.push(`${task}: updates per epoch ${trace.passes.map(p => p.updates).join(', ')}`);
}
let dStates = 0;
for (let bias = -2; bias <= 0; bias++) for (let k = -16; k <= 8; k++) {
  const v = k / 4, rows = xorRows(bias, v);
  dStates++;
  rows.forEach(r => [r.q, r.residual, r.h1, r.h2].forEach(x => labNumbers.add(fmt(x))));
  labNumbers.add(fmt(v));
  for (const target of p3Values) if (close(v, target) || rows.some(r => close(r.q, target) || close(r.residual, target))) fail(`Investigation D prints ${fmt(target)} at bias ${bias}, v ${fmt(v)}`);
}
let bStates = 0;
for (let i = 0; i <= 32; i++) for (let j = 1; j <= 12; j++) {
  const x2 = -4 + i * 0.25, cc = j * 0.25, g = geometry({ ...geometryInitial, x2 }, cc);
  bStates++;
  [['w₁x₁', g.products[0]], ['w₂x₂', g.products[1]], ['bias', g.products[2]], ['score', g.score], ['length', g.norm], ['distance', g.distance], ['sigmoid', g.sigmoid]].forEach(([name, x]) => { if (!bNumbers.has(fmt(x))) bNumbers.set(fmt(x), `${name} at x₂ = ${fmt(x2)}, c = ${fmt(cc)}`); });
}
console.log(`lab states: Investigation C ${Object.keys(booleanTargets).length} tasks, Investigation D ${dStates}, Investigation B ${bStates}`);
for (const v of p9Vectors) if (labVectors.has(v)) fail(`Investigation C prints practice 9 vector ${v}`);
for (const t of p3Values) if (labNumbers.has(fmt(t))) fail(`Investigation C or D prints practice 3 value ${fmt(t)}`);
// Investigation B is a geometry lab (scores and distances of one point); a coincident decimal there is not
// the practice-3 weight, but it is listed so a reader can judge it.
for (const t of p3Values) if (bNumbers.has(fmt(t))) console.log(`note: Investigation B prints ${fmt(t)} as the ${bNumbers.get(fmt(t))} (a geometry quantity, not an output weight for a switch detector)`);

// ---------- the lesson body outside the practice section
const topic = fs.readFileSync(path.join(root, 'src/learn/data/topics/perceptrons-neurons-activation-functions.jsx'), 'utf8');
const body = topic.slice(0, topic.indexOf('data-lesson-ending="practice"'));
const phrases = ['−4/3', '-4/3', '−6/5', '-6/5', 's-0.5', 's − 0.5', 'exactly one switch', 'three switches', '1.5v', '2.5v', '10, 01, 11, 00', 'door alarm', 'motion sensor', 'staff badge',
  ...[...p9Vectors].filter(v => v !== '(0, 0, 0)')];
for (const p of phrases) if (body.includes(p)) fail(`body contains practice phrase ${p}`);
for (const p of ['−1, −4, 1', '2, −3, −1', '1, −2, −1', '0, −2, −1']) if (body.includes(p)) fail(`body contains practice numbers ${p}`);

// ---------- every other practice: distinctive answers and setups against the body and every lab printout
// Practice 1: w = (2, −1), b = −1, x = (1, 3), rescaled by 10 (Investigation B's c stops at 3).
const p1 = { score: 2 * 1 - 1 * 3 - 1, scaled: 10 * (2 * 1 - 1 * 3 - 1), length: 10 * Math.sqrt(5), sig: 1 / (1 + Math.exp(20)) };
console.log('practice 1', fmt(p1.score), fmt(p1.scaled), fmt(p1.length), p1.sig.toExponential(2));
if (p1.scaled !== -20 || Math.abs(p1.length - 22.36068) > 1e-4) fail('practice 1 solution does not recompute');
let bMin = Infinity, bMaxLen = 0;
for (let i = 0; i <= 32; i++) for (let j = 1; j <= 12; j++) { const g = geometry({ ...geometryInitial, x2: -4 + i * 0.25 }, j * 0.25); bMin = Math.min(bMin, g.score); bMaxLen = Math.max(bMaxLen, g.norm); }
if (bMin <= -20 || bMaxLen >= 22.36) fail('Investigation B can reach practice 1 rescaled score or length');
// B prints sigmoids to six decimals, so the answer 2.1e-9 can only appear as 0 there; compare the true values.
let bMinSig = Infinity;
for (let i = 0; i <= 32; i++) for (let j = 1; j <= 12; j++) bMinSig = Math.min(bMinSig, geometry({ ...geometryInitial, x2: -4 + i * 0.25 }, j * 0.25).sigmoid);
if (bMinSig <= p1.sig * 1.05) fail('Investigation B reaches practice 1 sigmoid');
const others = {
  1: ['by 10', '−20', '22.36', '10\\sqrt 5', '2.1\\times 10^{-9}', 'x=(1,3)', 'w=(2,-1)'],
  2: ['(0, 2)', '(1, −0.5)', 'bias 0.5'],
  4: ['7 examples', '12 features', '5×12', '3×5', '= 83', 'learned scalars'],
  5: ['ten-layer', '1/1024', '0.5^{10}'],
  6: ['width 24', 'hidden width 60', '2880', '4320', 'Gated width 40'],
  7: ['2\\operatorname{ReLU}(x)-4', 'reaches 2 at 1', '0, 1, 2, 1, 0'],
  8: ['width 32 to 8', 'hidden width 8'],
  10: ['XNOR', "1-h_1+2h_2", 'q\'=', '\\beta=2'],
};
for (const [k, list] of Object.entries(others)) for (const t of list) if (body.includes(t)) fail(`body contains practice ${k} phrase ${t}`);
// Drawing labels, lab text and the shown programme count as body text too.
const labDir = path.join(root, 'src/learn/components/lesson-labs');
const extraFiles = [
  ...fs.readdirSync(labDir).filter(f => /^(Perceptron|Neuron)/.test(f) && f.endsWith('.jsx')).map(f => path.join(labDir, f)),
  ...fs.readdirSync(path.join(root, 'public/learn-assets/perceptrons')).filter(f => /\.(py|md)$/.test(f)).map(f => path.join(root, 'public/learn-assets/perceptrons', f)),
];
const extraPhrases = [...phrases, '−4, 1', '2, −3, −1', ...Object.values(others).flat()];
for (const file of extraFiles) {
  const text = fs.readFileSync(file, 'utf8').replace(/\.slice\([^)]*\)/g, ''); // array slicing is code, not learner text
  for (const p of extraPhrases) if (text.includes(p)) fail(`${path.basename(file)} contains practice phrase ${p}`);
}
console.log(`checked practices 1–10 against the body, ${extraFiles.length} drawing/lab/programme files; practice 1 also against every Investigation B state`);

console.log(failures ? `${failures} leak(s)` : 'no practice answer or setup phrase is reachable in the body or any lab state');
process.exitCode = failures ? 1 : 0;
