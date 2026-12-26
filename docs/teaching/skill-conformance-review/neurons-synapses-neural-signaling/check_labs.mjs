// node check_labs.mjs : what the page's lab model computes, for check_claims.py
import * as m from '../../../../src/learn/data/signalling-model.js';
const law = [], rad = [], relay = [], merge = [];
for (const r of [5, 15, 30, 50, 150]) for (const a of [1, 2, 3]) law.push([r, a, m.lawUv(r, a)]);
for (const t of [40, 90, 150, 200, 250, 300, 400, 3000]) for (const a of [1, 2, 3]) rad.push([t, a, m.radius(t, a), m.cellsWithin(m.radius(t, a))]);
for (const p of [0, 0.14, 0.53, 0.6]) for (const n of [1, 2, 5, 10, 30]) relay.push([p, n, m.atLeastOne(p, n), [0, 1, 2].map(k => m.exactly(p, n, k))]);
for (const purity of [0.1, 0.5, 0.9, 1]) for (const rate of [0.5, 5, 20]) merge.push([purity, rate, m.merged({ purity, others: 10, rate, minutes: 3 })]);
process.stdout.write(JSON.stringify({ law, rad, relay, merge, stop: m.R_STOP, density: m.DENSITY }));
