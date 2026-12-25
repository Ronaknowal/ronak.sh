// node lab_states.mjs > states.json : every state of the four labs, from the model the page uses.
import * as m from '../../../../src/learn/data/marl-model.js';
const r2 = v => Math.round(v * 100) / 100, out = { rope: [], habit: [], usher: [], mix: [] };
for (let p = 0; p <= 100; p++) for (let g = 0; g <= 19; g++) out.rope.push([p / 100, r2(g * 0.05), m.miraMdp(p / 100, r2(g * 0.05)).q]);
for (const s of [[2, 2], [0, 0], [1, 1], [0, 1]]) for (const f of [0, 1]) for (let e = 0; e <= 55; e++) out.habit.push([s, f, e / 100, m.settle(s, f, e / 100)]);
for (let c = 0; c <= 40; c++) for (let u = 0; u <= 40; u++) out.usher.push([c / 40, u / 40, m.childPay(c / 40, u / 40), m.worstPay(c / 40)]);
let z = 7; const next = () => (z = (z * 48271) % 2147483647) / 2147483647;
const add = (table, near, e) => { const w = near ? m.explored(0, e) : [1 / 3, 1 / 3, 1 / 3], s = m.sumFit(table, w, w), t = performance.now(), f = m.monotoneFits(table, w, w); out.mix.push({ table, w, sum: s, sumMiss: m.missOf(table, s, w, w), sumPicks: m.picks([s]), mixMiss: m.missOf(table, f[0], w, w), mixPicks: m.picks(f), fits: f.length, ms: performance.now() - t }); };
for (const t of [m.DARK, [[1, 3, 4], [2, 4, 5], [4, 6, 7]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]]) { add(t); for (let e = 1; e <= 20; e++) add(t, true, r2(e * 0.05)); }
for (let k = 0; k < 120; k++) add([0, 1, 2].map(() => [0, 1, 2].map(() => Math.floor(next() * 41) - 20)), k % 2 === 1, r2(0.05 + 0.05 * Math.floor(next() * 20)));
console.log(JSON.stringify(out));
