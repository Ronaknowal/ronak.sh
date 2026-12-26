// node check_labs.mjs : what the labs compute, for check_claims.py
import * as m from '../../../../src/learn/data/episodic-model.js'; import r from '../../../../src/learn/data/episodic-results.js';
const random = m.uniform(5), jars = [], bills = [], near = [], dealt = [];
for (let i = 0; i < 300; i += 1) {
  const at = Array.from({ length: 2 + (i % 3) }, () => ({ at: [10 * random(), 10 * random()] })), pinch = [10 * random(), 10 * random()], v = m.pulls(at, pinch);
  jars.push([at.map(j => j.at), pinch, v.loss, v.pull, v.total]);
}
for (const n of [2, 5, 15, 30, 60, 360]) for (const k of [1, 3, 20]) near.push([n, k, m.nearChance(n, k)]);
for (let n = 2; n <= 60; n += 1) for (const [k, q] of [[1, 7], [1, 1], [5, 3], [10, 15]]) bills.push([n, k, q, m.bill(n, k, q)]);
for (const [cards, ways, k] of [[3, 5, 3], [1, 60, 3], [1, 30, 20]]) { let hit = 0, all = 0; for (let i = 0; i < 4000; i += 1) for (const c of m.dealSigns(random, cards, ways, k)) for (const x of c) { all += 1; hit += x ? 1 : 0; } dealt.push([ways, k, hit / all]); }
process.stdout.write(JSON.stringify({ jars, near, bills, dealt, results: r }));
