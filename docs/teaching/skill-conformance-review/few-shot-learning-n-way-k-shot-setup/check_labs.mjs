// node check_labs.mjs > lab_values.json : what the labs compute, for check_claims.py
import * as m from '../../../../src/learn/data/few-shot-model.js'; import r from '../../../../src/learn/data/few-shot-results.js';
const random = m.uniform(5), cards = [];
for (const q of [1, 5, 15]) for (let i = 0; i < 100; i += 1) { const c = m.dealCard(random, q); cards.push([c.signs, c.examples, c.asked, m.answers(c)]); }
const plans = []; for (const k of Object.keys(r.spread)) for (const n of [10, 100, 1000]) for (const q of [1, 7, 60]) { const p = m.plan(r.spread[k].v, n, q); plans.push([k, n, q, p.spread, p.half]); }
const boxes = [50, 600, 5000].map(n => [n, r.boxes.map(b => { const x = m.boxInterval(b, n); return [x.middle, x.half]; })]);
process.stdout.write(JSON.stringify({ cards, plans, boxes, results: r }));
