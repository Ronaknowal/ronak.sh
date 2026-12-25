// node lab_states.mjs : the models of the labs as JSON, for check_labs.py
import * as m from '../../../../src/learn/data/hierarchical-rl-model.js';
const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => +(a + i * d).toFixed(2));
const out = { cells: m.cells, next: m.next, places: [m.START, m.TROUGH, m.GATES.s], timed: [], plan: [], cross: [] };
for (const a of range(1, 7, 1)) for (const b of range(1, 7, 1)) for (const g of range(0.5, 1, 0.05)) { const x = m.timed(a, b, g); out.timed.push([a, b, g, x.reward, x.discount, x.value, x.wrong]); }
for (const [goal, s] of [['trough', m.TROUGH], ['gate', m.GATES.s]]) for (const set of ['moves', 'gates', 'only', 'corners']) out.plan.push({ goal, set, ...m.plan(s, set, 0) });
for (const p of range(0.1, 1, 0.05)) for (const k of range(0, 8, 1)) for (const kind of ['later', 'random']) { const x = m.crossings(p, k, kind); out.cross.push([p, k, kind, x.won, x.lost, x.estimate, x.bridge]); }
console.log(JSON.stringify(out));
