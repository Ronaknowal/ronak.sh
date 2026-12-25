// node lab_states.mjs : the models of the labs as JSON, for check_labs.py
import * as m from '../../../../src/learn/data/safe-rl-model.js';
const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => +(a + i * d).toFixed(4));
const out = { price: [], charge: [], bill: [], law: {}, meter: [] };
for (const startSwing of [0.3, 0.5, 0.7]) for (const pay of [1, 2]) {
  const w = m.table({ startSwing, pay }), J = pi => [m.value(w.P, w.lifted, pi), m.value(w.P, w.cost, pi)];
  for (const limit of range(0, 4, 0.1)) { const b = m.bestUnder(w, limit); out.price.push({ startSwing, pay, limit, price: Number.isFinite(b.price) ? b.price : null, J: J(b.pi), last: b.pi[0][1] }); }
  for (const charge of range(0, 15, 0.5)) out.charge.push({ startSwing, pay, charge, J: J(m.bestForCharge(w, charge)) });
}
for (const alphaNu of [0, 0.5, 2, 8]) for (const kP of [0, 2, 8, 20]) for (const start of [0, 4, 8]) out.bill.push({ alphaNu, kP, start, rows: m.slowLearner({ alphaNu, kP, start }) });
const w = m.table();
out.law = { coin: m.law(w.P, m.bestUnder(w, 0.5).pi), slow: m.law(w.P, m.always(2, 1)), wait: m.law(w.P, m.always(2, 0)), fast: m.law(w.P, m.always(2, 2)), never: m.law(w.P, m.always(1, 1)) };
for (const rule of ['wait', 'slow']) for (const miss of range(0, 1, 0.05)) { const pi = m.underShield(w, rule === 'wait' ? [0] : [0, 1], miss); out.meter.push({ rule, miss, J: [m.value(w.P, w.lifted, pi), m.value(w.P, w.cost, pi), m.value(w.P, w.jams, pi)] }); }
console.log(JSON.stringify(out));
