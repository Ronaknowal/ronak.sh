// node check_labs.mjs : what the lab models compute, for check_claims.py
import * as m from '../../../../src/learn/data/learned-opt-model.js'; import data from '../../../../src/learn/data/learned-opt-results.js';
const turns = []; for (const p of [0, 0.5, 1.5]) for (const q of [-0.5, 0.1]) for (const h of [0.5, 1, 2]) turns.push([p, q, h, m.twoTurns(p, q, h)]);
const early = []; for (const h of [0.05, 0.3, 1]) for (const n of [0, 0.2, 0.5]) { const w = m.strings(h, n); early.push([h, n, m.follow(m.greedy(200, w), w)[200], [1, 5, 20, 50, 200].map(j => { const b = m.bestSingle(j, w); return [j, b.step, b.score, m.follow(Array(200).fill(b.step), w)[200]]; })]); }
const pairs = [1, 10, 50, 200].map(w => { const many = Array.from({ length: 12 }, (_, s) => m.windows(w, 300, s + 1)), mean = k => many.reduce((a, r) => a + r[k], 0) / 12; return [w, mean('truncated'), mean('persistent')]; });
process.stdout.write(JSON.stringify({ turns, early, pairs, data }));
