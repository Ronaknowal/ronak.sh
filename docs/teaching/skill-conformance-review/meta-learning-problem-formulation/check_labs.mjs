// node check_labs.mjs > lab_values.json : the lab model on its whole control grid, for check_claims.py
import * as m from '../../../../src/learn/data/meta-problem-model.js';
const g = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => Math.round((a + i * s) * 10) / 10);
const own = [], lean = [], run = [];
for (const k of g(1, 12, 1)) { for (const s of g(0, 5, 0.1)) lean.push([s, k, m.bestWeight(k, s), m.familyError(12, m.bestWeight(k, s), k, s)]); for (const p of g(4, 20, 0.1)) for (const a of [1 / 3, m.bestWeight(k)]) own.push([p, k, a, m.personError(p, a, k)]); }
for (const r of g(5, 12, 0.1)) { const e = m.mixtureErrors(r); run.push([r, e.best, e.line, [0, 4, 7, 9, 11, 16].map(x => m.bestCurve(x, r))]); }
const loops = {}; for (const kind of ['query', 'support']) { let s = m.START; loops[kind] = [[s.theta, s.alpha]]; for (let i = 0; i < 600; i += 1) { s = m.outerStep(s, kind); loops[kind].push([s.theta, s.alpha]); } }
process.stdout.write(JSON.stringify({ lean, own, run, loops, past: m.PAST }));
