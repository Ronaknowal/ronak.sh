// node lab_values.mjs OUT.json : the page's own model on every lab setting, for check_labs.py
import fs from 'node:fs';
import * as m from '../../../../src/learn/data/rl-contracts-models.js';
const limits = [...Array.from({ length: 18 }, (_, i) => i + 3), 25, 30, 40, 50, 60], gammas = [.8, .85, .9, .93, .95, .97, .99], out = { limit: [], target: [], plan: [], iqm: [], study: [] };
for (const g of gammas) for (let f = 5; f <= 50; f += 5) { out.limit.push([null, f, g, m.exactValues({ ferryPay: f, gamma: g })]); for (const l of limits) out.limit.push([l, f, g, m.exactValues({ limit: l, ferryPay: f, gamma: g })]); }
out.share = limits.map(l => [l, m.cutShare(l)]);
for (let v = 0; v <= 60; v += 5) for (const end of [0, 1]) for (const cut of [0, 1]) out.target.push([v, end, cut, m.target(3, !!end, v), m.target(3, !!(end || cut), v)]);
const { V, best } = m.planWithClock(30); out.V = V; out.best = best; for (let L = 1; L <= 100; L++) out.plan.push([L, m.planScore('load', L), m.planScore('board', L)]);
const r = m.makeRandom(3); for (let n = 3; n < 60; n++) { const x = Array.from({ length: n }, () => Math.round(200 * r())); out.iqm.push([x, m.iqm(x), m.percentile(x, .025)]); }
const saved = JSON.parse(fs.readFileSync(new URL('../../../../public/learn-code/rl-contracts/scores.json', import.meta.url))).final, a = saved['CartPole 50 keeps 0 30000'].scores, b = saved['CartPole 50 stops 0 30000'].scores;
for (const n of [3, 5, 10, 20]) { const truth = m.iqm(a) - m.iqm(b); let f = 0, d = 0, miss = 0; for (let s = 1; s <= 20; s++) { for (const [, lo, hi] of m.smallStudies(a, a, n, 1000 * s + n)) f += lo > 0 || hi < 0; for (const [, lo, hi] of m.smallStudies(a, b, n, 1000 * s + n)) { d += lo > 0 || hi < 0; miss += lo > truth || hi < truth; } } out.study.push([n, f / 20, d / 20, miss / 20]); }
fs.writeFileSync(process.argv[2], JSON.stringify(out));
