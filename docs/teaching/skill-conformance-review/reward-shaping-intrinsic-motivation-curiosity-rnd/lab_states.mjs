// node lab_states.mjs : the models of the labs as JSON, for check_labs.py
import * as m from '../../../../src/learn/data/reward-shaping-model.js';
const sizes = Array.from({ length: 31 }, (_, i) => +(i * 0.01).toFixed(2));
const out = { cells: m.cells, next: m.next, distance: m.distance, start: m.START, ring: m.RING, visits: m.wander() };
out.pay = Object.fromEntries(['nearer', 'score'].map(k => [k, sizes.map(c => m.paidWalk(k, c))]));
out.hall = Array.from({ length: 21 }, (_, i) => m.hall(+(i * 0.1).toFixed(1)));
out.marks = m.marks;
out.target = Object.keys(m.RATES).flatMap(r => [true, false].flatMap(f => [0.95, 0].map(g => ({ r, f, g, ...m.movingTarget(r, f, g) }))));
out.tv = [1, 2, 8, 32, 0].map(d => ({ d, ...m.television(d) }));
console.log(JSON.stringify(out));
