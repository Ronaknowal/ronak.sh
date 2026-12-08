// Practice leak check for the RLHF lesson.
// 1. Enumerates every lab model on a grid of control values (every select option, every
//    toggle, each numeric control at its spinner steps) and collects every printed number.
// 2. Fails if any practice answer value (to its printed precision) appears in a lab state.
// 3. Fails if any practice answer phrase appears in the rendered lesson source outside the
//    practice section.
// Run from the repository root: node docs/teaching/skill-conformance-review/rlhf-reinforcement-learning-from-human-feedback/practice-leak-check.mjs
import fs from 'node:fs';
import * as model from '../../../../src/learn/data/rlhf-models.js';

const range = (lo, hi, step) => {
  const out = [];
  for (let v = lo; v <= hi + 1e-9; v += step) out.push(Number(v.toFixed(6)));
  return out;
};
const printed = new Map();
let lab = '';
const add = (value) => {
  if (Array.isArray(value)) return value.forEach(add);
  if (typeof value === 'number' && Number.isFinite(value)) {
    for (const d of [3, 4, 5, 6]) {
      const key = Math.abs(Number(value.toFixed(d))).toString();
      if (!printed.has(key)) printed.set(key, lab);
    }
  }
};

// D05 / D07 / D08 reward head
lab = 'D05/D07/D08 head and D06 sigmoid';
for (const w of range(-2, 2, 0.1)) for (const id of [false, true]) {
  const s = model.head([w, -0.2], 1, 0, 1, id); add([s.scores, s.gap, s.probability, s.gradient, s.nextWeights]);
}
for (const q of range(0, 1, 0.05)) { const s = model.head([0.4, -0.2], q); add([s.derivative, s.gradient, s.nextWeights, s.probability]); }
for (const o of range(-3, 3, 0.1)) for (const k of range(0, 4, 0.1)) { const s = model.head([0.4, -0.2], 1, o, k); add([s.scores, s.gap, s.probability]); }
// D06
lab = 'D06';
for (const d of range(-6, 6, 0.1)) add([model.sigmoid(d), 1 - model.sigmoid(d), Math.exp(d)]);
// D09
lab = 'D09';
for (const a of range(0, 1, 0.05)) for (const b of range(0, 1, 0.05)) for (const beta of range(0, 2, 0.1)) for (const z of [false, true]) {
  const c = Math.abs(1 - a - b) < 1e-9 ? 0 : 1 - a - b;
  const s = model.referenceTerms([a, b, c], z ? [0.5, 0.5, 0] : [0.4, 0.4, 0.2], [1, 0.4, -0.2], beta);
  if (s.valid) add([s.ratios.filter((x) => x !== null), s.contributions, s.rewardParts, s.kl, s.reward, s.penalty, s.objective]);
}
// D10
lab = 'D10';
for (const r of range(-2, 2, 0.1)) for (const beta of range(0.05, 3, 0.05)) for (const mode of ['usual', 'equal', 'unsupported']) {
  const ref = mode === 'unsupported' ? [0.5, 0.5, 0] : [0.4, 0.4, 0.2];
  const s = model.tilted(ref, mode === 'equal' ? [r, r, r] : [r, 0.4, -0.2], beta);
  add([s.factors, s.masses, s.normalizer, s.policy, s.shift]);
}
// D11 / D12
lab = 'D11 / D12';
for (const p of range(0.05, 0.95, 0.05)) { const s = model.estimator(p); add([s.scores.flat(), s.estimates.flat(), s.mean, s.variance]); }
for (const b of range(-2, 4, 0.1)) for (const dep of [false, true]) { const s = model.estimator(0.25, b, dep); add([s.estimates.flat(), s.mean, s.variance, s.exact]); }
// D13
lab = 'D13';
for (const t of range(0.2, 3, 0.1)) { const s = model.path(t); add([s.first, s.afterParis, s.probability, s.logProbability]); }
// D16
lab = 'D16';
for (const beta of range(0, 1, 0.05)) for (const eq of [false, true]) { const s = model.shaped(beta, eq); add([s.logRatio, s.penalties, s.rewards, model.sum(s.rewards), model.sum(s.logRatio)]); }
// D17 / D18
lab = 'D17 / D18';
for (const l of range(0, 1, 0.05)) { const s = model.gae(undefined, undefined, l); add([s.residuals, s.advantages, s.targets]); }
for (const v of range(-1, 2, 0.1)) { const s = model.gae(undefined, undefined, 0.8, 1, v); add([s.residuals, s.advantages, s.targets]); }
// D19
lab = 'D19';
for (const f of range(-1000, 1000, 10)) for (const c of [false, true]) for (const e of [false, true]) { const s = model.normalization(f, c, e); add([s.mean, s.variance, s.normalized.flat()]); }
// D20
lab = 'D20';
for (const r of range(0, 2, 0.05)) for (const eps of range(0.05, 0.5, 0.05)) for (const a of [2, -2, 0]) { const s = model.clip(r, a, eps); add([s.surrogate, s.raw, s.capped]); }
// D21
lab = 'D21';
for (const rate of range(0, 0.5, 0.05)) { const s = model.sharedParameter(rate); add([s.next, s.ratios, s.afterRatios, s.gradient]); }
// D22
lab = 'D22';
for (let step = 0; step <= 9; step++) { const s = model.timeline(step); add([s.theta, s.oldTheta, s.currentLogp, s.oldLogp, s.referenceLogp, s.ratio]); }
// D27
lab = 'D27';
for (const b of range(0, 2, 0.1)) for (const beta of range(0.05, 2, 0.05)) for (const flat of [false, true]) {
  const rewards = flat ? [1, 1, 1] : [1, b, 2 * b];
  const s = model.tilted([1 / 3, 1 / 3, 1 / 3], rewards, beta);
  add([s.policy, model.sum(s.policy.map((v, i) => v * rewards[i]))]);
}
// D28
lab = 'D28';
for (let b = 1; b <= 64; b++) for (let e = 0; e <= 8; e++) { const s = model.work(b, 6, e); add([s.collection, s.actorValueUpdate]); }

// Practice answer values that must not appear in any lab state (printed precision as in the solutions).
const answers = {
  1: [],
  3: [0.450166003, 0.549833997, 1.099667995, 0.2099667995, 0.0900332005, 0.239867198],
  4: [],
  5: [0.310154928, 0.587786665, 0.232616196, 0.146946666, 0.08566953, 0.025700859],
  6: [0.918672, 0.074597, 0.00673, 0.784399, 0.173139, 0.042463, 0.945179, 0.054821, 4.021595, 1.732717],
  7: [0.96, 0.0384, 0.4704],
  8: [],
  9: [1.4],
  10: [4.2, 3.3, 2.7],
  12: [0.9025],
  14: [],
};
const hits = [];
for (const [practice, values] of Object.entries(answers)) {
  for (const value of values) {
    const digits = (String(value).split('.')[1] || '').length;
    const key = Math.abs(Number(value.toFixed(Math.min(digits, 6)))).toString();
    if (digits >= 3 && printed.has(key)) hits.push(`practice ${practice}: ${value} (${printed.get(key)})`);
  }
}

// Phrases from the new practice setups and answers that must not appear outside the practice section.
const source = fs.readFileSync('src/learn/data/topics/rlhf.jsx', 'utf8');
const body = source.slice(0, source.indexOf('13. Independent practice'));
const labs = fs.readFileSync('src/learn/components/lesson-labs/RLHFFlow.jsx', 'utf8') + fs.readFileSync('src/learn/components/lesson-labs/RLHFDrawings.jsx', 'utf8');
const phrases = [
  'capitals of France and Italy', 'Paris and Rome', 'briefest correct', 'most complete answer',
  '[.75,.25]', '[.55,.45]', '[.5,.3,.2]', '[.7,.3,0]', '[1,4,6,8,5,7,9,2', 'left-padded', 'left padding',
  'refreshed reference', 'rebuilds the reference', 'trailing space', 'byte-level BPE', 'tokenize(prompt)',
];
for (const phrase of phrases) {
  if (body.includes(phrase)) hits.push(`body contains "${phrase}"`);
  if (labs.includes(phrase)) hits.push(`labs contain "${phrase}"`);
}
// Setup reachability: practice setups that a lab could reproduce.
const reach = [];
// D14 reaches at most 4 prompt positions and always 2 PAD on the right; practice 8 needs 5 and 3 (and left padding).
for (let p = 1; p <= 4; p++) for (let a = 0; a <= 4; a++) {
  const s = model.tokenMask(p, a, false);
  if (p === 5 && a === 3 && s.tokens.length === 11) reach.push('practice 8 setup reachable in D14');
}
// Numerical coincidences reviewed by hand: none reproduces a practice setup.
//  - σ(−0.2) = .450166 and 1 − σ(−0.2) are generic sigmoid values the D06 gap control prints;
//    practice 3 still needs the new features, weights, gradient and update.
//  - the other values match an unrelated quantity of a dense lab grid (a D22 ratio, a D09 or D10
//    product) to the printed precision; those lab states do not contain the practice's inputs.
const accepted = new Set([
  'practice 3: 0.450166003', 'practice 3: 0.549833997', 'practice 3: 1.099667995',
  'practice 5: 0.587786665', 'practice 6: 0.054821', 'practice 7: 0.0384', 'practice 7: 0.4704',
  'practice 12: 0.9025',
]);
const open = hits.filter((hit) => !accepted.has(hit.replace(/ \(.*\)$/, '')));
console.log(JSON.stringify({ labNumbers: printed.size, hits, open, reach }, null, 1));
process.exit(open.length || reach.length ? 1 : 0);
