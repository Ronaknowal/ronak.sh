// node lab_sentences.mjs : recomputes what the readouts of the labs say, over all reachable states, and lists states in which a sentence would mislead.
import * as m from '../../../../src/learn/data/safe-rl-model.js';
const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => +(a + i * d).toFixed(4));
let n = 0; const odd = [];
// Lab 1: "the price is 0, because the limit is not reached"; the last lift with a swinging load
for (const startSwing of [0.3, 0.5, 0.7]) for (const pay of [1, 2]) {
  const w = m.table({ startSwing, pay }), free = m.value(w.P, w.cost, m.bestForCharge(w, 0));
  for (const limit of range(0, 4, 0.1)) {
    const b = m.bestUnder(w, limit), cost = m.value(w.P, w.cost, b.pi); n++;
    if ((b.price === 0) !== (limit >= free)) odd.push(['price 0', startSwing, pay, limit]);
    if (b.price > 0 && Math.abs(cost - limit) > 1e-6 && limit > 0) odd.push(['limit not used', startSwing, pay, limit, cost]);
    const p = b.pi[0][1]; if (p.some(x => x > 0.0005 && x < 0.005)) odd.push(['chance prints 0.00', startSwing, pay, limit, p]);
    const reach = m.visits(w.P, b.pi)[0][1]; if (reach < 1e-9) odd.push(['last lift never swings', startSwing, pay, limit]);
  }
}
// Lab 2: the bill
for (const alphaNu of [0.5, 2, 8]) for (const kP of [0, 2, 8, 20]) for (const start of [0, 4, 8]) {
  const r = m.slowLearner({ alphaNu, kP, start }), excess = r.reduce((s, x) => s + x[0] - 0.2, 0), rise = (r.at(-1)[2] - start) / alphaNu, zero = r.some(x => x[2] === 0); n++;
  if (!zero && Math.abs(excess - rise) > 1e-9) odd.push(['bill', alphaNu, kP, start, excess, rise]);
  if (zero && excess > rise + 1e-9) odd.push(['bill above', alphaNu, kP, start]);
}
// Lab 3 and 4
const w = m.table();
for (const rule of [[0], [0, 1]]) for (const miss of range(0, 1, 0.05)) { const jams = m.value(w.P, w.jams, m.underShield(w, rule, miss)); n++; if ((miss === 0) !== (jams === 0)) odd.push(['jams', rule, miss, jams]); if (miss > 0 && Math.round(1000 * jams) === 0) odd.push(['prints 0 jams', rule, miss]); }
console.log(n, 'states;', odd.length, 'to look at'); odd.forEach(x => console.log(JSON.stringify(x)));
