// Practice leak check for the DAPO lesson: enumerate every reachable state of the numeric labs
// (each control over its full range and step, in combination), print every number each state
// shows, and confirm that no practice answer value appears together with its own setup.
// Run from the repository root: node docs/teaching/skill-conformance-review/dapo-dynamic-adaptive-policy-optimization/practice-leak-check.mjs
import {
  clippedTerm,
  groupStatistics,
  lengthPenalty,
  mixedProbability,
  acceptedPopulation,
  raggedLoss,
  probabilityStep,
  entropy,
} from '../../../../src/learn/data/dapo-models.js';

const range = (lo, hi, step) => {
  const out = [];
  for (let v = lo; v <= hi + 1e-9; v += step) out.push(Number(v.toFixed(6)));
  return out;
};
const shown = new Map(); // value (rounded to 4 dp) -> list of lab states
const add = (lab, state, value) => {
  if (value === null || !Number.isFinite(value)) return;
  const key = Number(value.toFixed(4));
  if (!shown.has(key)) shown.set(key, []);
  shown.get(key).push(`${lab} ${state}`);
};

// D04: current probability .01..99 over fixed old .08
for (const c of range(0.01, 0.99, 0.01)) add('D04', `p=${c}`, c / 0.08);
// D05: D reward ±1
for (const d of [-1, 1]) {
  const s = groupStatistics([-1, -1, 1, d]);
  [s.mean, s.variance, s.sd, ...s.centered, ...s.advantages].forEach((v) => add('D05', `D=${d}`, v));
}
// D07: ratio .2..1.8 step .01, A in {1,-1,0}, upper in {.2,.28}
for (const r of range(0.2, 1.8, 0.01))
  for (const a of [1, -1, 0])
    for (const h of [0.2, 0.28]) {
      const t = clippedTerm(r, a, h);
      [r * a, t.clipped * a, t.surrogate, t.loss, t.derivative].forEach((v) =>
        add('D07', `r=${r} A=${a} hi=${h}`, v),
      );
    }
// D08: old {.1,.8}, rate 0..8 step .25
for (const old of [0.1, 0.8])
  for (const rate of range(0, 8, 0.25)) {
    const next = probabilityStep([old, 1 - old], 0, 1, rate).after[0];
    [next, next / old, 1 - next].forEach((v) => add('D08', `old=${old} rate=${rate}`, v));
  }
// D09
for (const sel of [0, 2])
  for (const h of [0.2, 0.28]) {
    const res = probabilityStep([0.8, 0.15, 0.05], sel, 1, 0.7, h, 1.24);
    [entropy(res.after), ...res.after].forEach((v) => add('D09', `sel=${sel} h=${h}`, v));
  }
// D10: ratio .2..15 step .1, dual on/off
for (const r of range(0.2, 15, 0.1))
  for (const dual of [10, null]) {
    const t = clippedTerm(r, -2, 0.28, 0.2, dual);
    [t.loss, t.derivative].forEach((v) => add('D10', `r=${r} dual=${dual}`, v));
  }
// D11: B length 2..10, both reductions
for (const L of range(2, 10, 1)) [1 / 4, 1 / (2 * L), 1 / (2 + L), 2 / (2 + L), L / (2 + L), 0.5].forEach((v) => add('D11', `L=${L}`, v));
// D12: B first token -5..5 step .5, three masks
for (const v of range(-5, 5, 0.5))
  for (const mask of ['all', 'drop', 'empty']) {
    const rows = [2, 6].map((n, row) =>
      Array.from({ length: n }, (_, i) => ({
        value: row === 0 ? 1 : i === 0 ? v : 3,
        selected: mask !== 'empty' && (mask !== 'drop' || row === 0 || i !== 0),
      })),
    );
    const t = raggedLoss(rows);
    add('D12', `v=${v} ${mask}`, t.loss);
  }
// D15: p 0..1 step .05, G in {2,3}
for (const p of range(0, 1, 0.05))
  for (const g of [2, 3]) {
    const a = mixedProbability(p, g);
    add('D15', `p=${p} G=${g}`, a);
    if (a > 0) add('D15', `p=${p} G=${g}`, 3 / a);
  }
// D16: three fields 0..1 step .1
for (const e of range(0, 1, 0.1))
  for (const m of range(0, 1, 0.1))
    for (const w of range(0, 1, 0.1)) {
      const r = acceptedPopulation([w, 1 - w], [e, m], 2);
      [...r.masses, ...(r.accepted ?? []), mixedProbability(e, 2), mixedProbability(m, 2)].forEach((v) =>
        add('D16', `e=${e} m=${m} w=${w}`, v),
      );
    }
// D17: intervention x sibling
for (const iv of ['reward', 'mask', 'soft'])
  for (const sib of [1, -1]) {
    const base = [1, iv === 'reward' ? 0 : -1, sib, 1];
    const rewards = base.map((v, i) => v + (iv === 'soft' ? [-0.5, -1, -1, 0][i] : 0));
    const s = groupStatistics(rewards);
    [...rewards, ...s.advantages].forEach((v) => add('D17', `${iv} sib=${sib}`, v));
  }
// D18: length 1..8, buffer 1..8
for (const L of range(1, 8, 1))
  for (const B of range(1, 8, 1)) {
    const pen = lengthPenalty(L, 8, B);
    const s = groupStatistics([1 + pen, -1, 1, 1]);
    [pen, 1 + pen, s.mean, s.sd, s.advantages[0]].forEach((v) => add('D18', `L=${L} B=${B}`, v));
  }
// D20: split 1..7
const terms = [1, 1, 3, 3, 3, 3, 3, 3];
for (const k of range(1, 7, 1)) {
  const parts = [terms.slice(0, k), terms.slice(k)];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  add('D20', `k=${k}`, (sum(parts[0]) / parts[0].length + sum(parts[1]) / parts[1].length) / 2);
}
// D22 and D33/D35 fixed groups
for (const d of [1, -1]) groupStatistics([-1, -1, 1, d]).advantages.forEach((v) => add('D22', `D=${d}`, v));
for (const a of [-1, 1]) groupStatistics([a, 1]).advantages.forEach((v) => add('D35', `A=${a}`, v));

// Practice answers that a lab could show; each with the setup that would make a match a leak.
const answers = [
  ['P02 ratio', 0.8],
  ['P03 mean', 0.6],
  ['P03 variance', 0.8],
  ['P03 SD', Math.sqrt(0.8)],
  ['P03 advantage', -1.6 / (Math.sqrt(0.8) + 1e-6)],
  ['P04 symmetric positive surrogate', 3.3],
  ['P04 Clip-Higher surrogate', 3.6],
  ['P04 negative flat surrogate', -2.7],
  ['P05 entropy before', entropy([0.15, 0.85])],
  ['P05 entropy after', entropy([0.35, 0.65])],
  ['P05 ordinary loss', 4.5],
  ['P05 dual-capped loss', 3.5],
  ['P06 response-equal', 0.45],
  ['P06 pooled', -0.425],
  ['P08 mixed probability', mixedProbability(0.3, 5)],
  ['P08 expected candidates', 4 / mixedProbability(0.3, 5)],
  ['P09 penalty', lengthPenalty(79, 120, 50)],
  ['P09 advantage', groupStatistics([0, 2, 2, 4]).advantages[0]],
  ['P10 global mean', 3.25],
  ['P10 mean of means', 3],
  ['P12 shaped advantage', groupStatistics([-1, -1.5, -1.75, -1]).advantages[2]],
  ['P12 shaped SD', groupStatistics([-1, -1.5, -1.75, -1]).sd],
  ['P17 acceptance A', 0.4],
  ['P17 acceptance B', 0.25],
  ['P18 pooled loss', 0.52 / (5 * (Math.SQRT2 + 1e-6))],
];
let leaks = 0;
for (const [name, value] of answers) {
  const hits = shown.get(Number(value.toFixed(4))) ?? [];
  console.log(`${name} = ${value.toFixed(5)}: ${hits.length ? `${hits.length} lab state(s), e.g. ${hits[0]}` : 'not shown'}`);
  if (hits.length) leaks += 1;
}
console.log(JSON.stringify({ states: [...shown.values()].reduce((n, l) => n + l.length, 0), answers: answers.length, valueMatches: leaks }));
