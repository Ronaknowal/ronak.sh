// Practice leak check: enumerate every reachable lab state of the MoE training
// lesson, print each state's quantities with the labs' own formatting, and look
// for practice setups and answers in them. Run from the repository root:
//   node docs/teaching/skill-conformance-review/moe-training-expert-load-balancing/practice-leak-check.mjs [page-text.txt]
import fs from 'node:fs';
import {
  softmax, logsumexp, mixtureTrace, swiglu, capacityTrace, binomialLoad, balance,
  gradientTerms, scopeTrace, biasReplay, expertBudget, systemsTrace,
} from '../../../../src/learn/data/moe-training-models.js';

const number = (value, digits = 4) => Number.isInteger(value)
  ? String(value) : value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
const vector = values => `[${values.map(value => number(value)).join(', ')}]`;
const range = (min, max, step) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => +(min + i * step).toFixed(6));
const out = [];
const put = (lab, state, ...values) => out.push(`${lab} ${state} :: ${values.flat(3).map(v =>
  typeof v === 'number' ? `${number(v)} ${number(v, 6)}` : Array.isArray(v) ? vector(v) : String(v)).join(' | ')}`);

for (const convention of ['selected', 'full']) for (const k of [1, 2, 3]) for (const third of range(-2, 2, .25)) {
  const t = mixtureTrace({ logits: [Math.log(4), Math.log(2), third], k, convention });
  put('routing', [convention, k, third], t.logits, t.affinity, t.gates, t.output, t.ids, t.denominator, ...t.contributions);
}
for (const value of range(-3, 3, .5)) { const t = swiglu([1, value], [[1, 0], [0, 1]], [[1, 0], [0, 1]], [[1, 0], [0, 1]]); put('swiglu', value, t.a, t.activation, t.product, t.output); }
for (const mode of ['selected', 'full']) for (const k of [1, 2, 3]) for (const fixture of ['ordinary', 'equal', 'partial', 'dropped']) {
  const returns = fixture === 'equal' ? [[2, 0], [2, 0], [2, 0]] : [[2, 0], [0, 3], [1, 1]];
  const accepted = fixture === 'partial' ? [false, true, true] : fixture === 'dropped' ? [false, false, false] : [true, true, true];
  const t = mixtureTrace({ k, convention: mode, returns, accepted });
  put('backward', [mode, k, fixture], t.output, t.objective, t.logitGradient, t.gates, ...t.returnGradient);
}
for (const c of [0, 1, 2, 3, 4]) for (const p of [0, 1, 2, 3]) for (const changed of [false, true]) {
  const routes = [[0, 1], [0, 1], [0, 2], changed ? [1, 2] : [0, 2]];
  const t = capacityTrace(routes, c, p); put('capacity', [c, p, changed], t.updates, t.updates.map(v => 10 + v), t.rejected, t.dropped);
}
for (const T of [32, 128, 512]) for (const k of [1, 2, 3, 4]) for (const f of range(.5, 1.5, .05)) {
  const t = binomialLoad(T, 8, k, f); put('randomload', [T, k, f], t.mean, t.variance, t.capacity, t.tail, t.rejectedShare);
}
for (const fixture of ['worked', 'ties', 'counterexample']) for (const logit of range(-1, 1, .05)) {
  const initial = fixture === 'worked' ? [[.6, .3, .1], [.5, .4, .1], [.2, .7, .1], [.1, .2, .7]]
    : fixture === 'ties' ? [[.5, .5], [.5, .5], [.5, .5], [.5, .5]] : [[.51, .49], [.51, .49], [.51, .49], [.001, .999]];
  const rows = initial.map((row, index) => index === 0 ? softmax(row.map((v, id) => Math.log(v) + (id === 0 ? logit : 0))) : row);
  const t = balance(rows); put('balance', [fixture, logit], rows[0], t.hard, t.soft, t.loss, t.cvSquared, t.peak, t.gradient[0], t.hard.map((h, i) => h * t.soft[i]));
}
for (const alpha of range(0, 1, .05)) for (const beta of range(0, .2, .01)) {
  const t = gradientTerms(alpha, beta, 1); put('gradient', [alpha, beta], t.task, t.auxiliary, t.z, t.total, t.updated, t.cosine ?? '-');
}
for (const offset of range(-4, 4, .25)) {
  const logits = [Math.log(.99) + offset, Math.log(.01) + offset]; const l = logsumexp(logits);
  put('zloss', offset, logits, l, l * l, softmax(logits));
}
for (const equal of [false, true]) for (const moved of [false, true]) {
  const t = scopeTrace(equal, moved); put('scope', [equal, moved], t.weightedLocal, t.global.loss, t.global.hard, t.global.soft, t.replicaScales, ...t.local.map(l => [l.hard, l.soft, l.loss]));
}
for (const speed of range(0, .2, .01)) for (const affinity of range(.1, .9, .05)) {
  const r = biasReplay(speed, affinity);
  r.history.forEach(h => put('bias', [speed, affinity, h.step], h.counts, h.bias, h.nextBias,
    r.affinities[0].map((v, id) => v + h.bias[id]), h.routes[0].gates, h.routes[0].ids));
}
for (const r of [1, 2, 3, 4]) for (let shared = 0; shared < 2 * r; shared++) {
  const b = expertBudget(r, shared); put('granularity', [r, shared], b.hidden, b.experts, b.shared, b.selected, b.expertParameters, b.expertWork, b.routerParameters, b.routed);
}
for (const moved of [false, true]) for (const changed of [false, true]) for (const local of [false, true]) {
  const t = systemsTrace(local ? [0, 0, 0, 0] : moved ? [1, 0, 1, 1] : [0, 0, 1, 1], changed, 4, local);
  put('devices', [moved, changed, local], t.remote, t.bytes, t.rankRows, t.output, t.inputGradient, t.counts);
}
for (const block of [1, 2, 4, 8]) { const t = systemsTrace(undefined, false, block); put('blocks', block, t.counts, t.allocated, t.allocated.reduce((a, b) => a + b, 0)); }
for (const moved of [false, true]) for (const time of [1, 2, 3]) {
  const t = systemsTrace(moved ? [1, 0, 1, 1] : [0, 0, 1, 1]); put('costs', [moved, time], t.rankRows, t.rankRows.map(v => v * time), t.remote * 8);
}

const corpus = out.join('\n');
const page = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : '';
// Needles: practice setups and answers, in the forms a lab or the body would print them.
const needles = {
  A: ['[0.5, 0.3333, 0.1667]', '[2.2, 1.2]', '17/5', '−6/25', '[1.8333, 1]'],
  B: ['[13, 14, 12, 13, 10]', '[3, 4, 2, 3, 0]'],
  C: ['144', '151', '136', '0.0475', '0.001748', '0.009092', '0.00907', '.0091'],
  D: ['[0.52, 0.48]', '[0.05, 0.95]', '[0.426, 0.574]', '0.9112', '.9112'],
  E: ['[0.7, 0.2, 0.1]', '[.7,.2,.1]', '[-0.126, 0.084, 0.042]', '[0.63, -0.42, -0.21]', '[−.126,.084,.042]', '[.63,−.42,−.21]'],
  F: ['1.2333', '1.233333', '1.46 ', '1.032', '[0.4, 0.2, 0.4]', '[0.34, 0.28, 0.38]', '[.5,.2,.3]', '[.1,.3,.6]', '[.6,.4,0]', '[0,.4,.6]'],
  G: ['log[.9,.1]', '1.69', '-2.34', '−2.34', '[-2.34, -0.26]'],
  H: ['[.7,.5,.45]', '[0.7, 0.5, 0.45]', '[0.7, 0.4, 0.55]', '14/23', '[0.6087, 0.3913]', '[3, 6, 3]', '[0.03, -0.03, 0.03]', '[+.03,−.03,+.03]'],
  I: ['12000', '12,000', '4800', '4,800', ' 680', '[40', 'd = 40'],
  J: ['[[3,1],[4,0]]', '[[3, 1], [4, 0]]', '80 bytes', 'remote 5', '[5,2,0,3]', '[6,3,0,3]', '[5, 2, 0, 3]', '[6, 3, 0, 3]'],
};
let hits = 0;
for (const [practice, list] of Object.entries(needles)) for (const needle of list) {
  const lines = corpus.split('\n').filter(line => line.includes(needle));
  if (lines.length) { hits++; console.log(`LAB ${practice} "${needle}" ${lines.length} states, e.g. ${lines[0].slice(0, 160)}`); }
  if (page) {
    const body = page.split(/14\. Practice with changed inputs/)[0];
    if (body.includes(needle)) { hits++; console.log(`BODY ${practice} "${needle}"`); }
  }
}
console.log(`states ${out.length}; hits ${hits}`);
