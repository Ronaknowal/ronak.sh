// Writes what the labs compute, for every offered setting or a dense grid. Usage: node check_labs.mjs > labs.json, then python -B check_labs.py labs.json
import * as m from '../../../../src/learn/data/imitation-model.js';
const w = m.world(), calm = m.world(m.OLD, 0), p = m.best(w).pi, seen = m.visits(w, p, 1).map(x => x > 1e-12), out = { growth: [], copies: [], rewards: [], pays: [] };
for (let e = 0; e <= 10; e++) for (let T = 10; T <= 200; T += 10) for (let h = 0; h <= 10; h++) for (const first of [false, true]) out.growth.push([e * 0.005, T, h / 10, first, m.growth(e * 0.005, T, h / 10, first).at(-1)]);
const random = m.dice(5);
for (let k = 0; k < 60; k++) { const count = w.places.map(() => (random() < k / 60 ? 1 + Math.floor(3 * random()) : 0)); for (const rule of ['commonest', 'nearest']) { const pi = m.copy(w, p, count, rule); out.copies.push([count, rule, m.outcome(w, pi).hut, m.outcome(calm, pi).hut]); } }
for (let mud = 0; mud <= 12; mud++) for (let c = -5; c <= 5; c++) for (const after of [false, true]) { const g = m.guess(m.OLD, mud, c, after), row = [mud, c, after, m.explains(p, seen, g)]; for (const rows of [m.OLD, m.CHANGED]) { const h = m.guess(rows, mud, c, after), real = m.world(rows); row.push(m.best(h.w, h.r).v[real.start]); } out.rewards.push(row); }
for (const pay of ['difference', 'log', 'minus']) for (const end of [true, false]) { const x = m.match(w, p, pay, end, [0, 1, 3, 10, 100]); for (const [k, pi] of Object.entries(x)) { const o = m.outcome(w, pi); out.pays.push([pay, end, +k, o.hut, o.fall, o.on]); } }
console.log(JSON.stringify(out));
