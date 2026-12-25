// node lab_values.mjs lab.json : every value that the fit lab and the plan lab can show, from the browser model
import * as m from '../../../../src/learn/data/distributional-rl-models.js';
import fs from 'fs';
const out = { fit: [], plan: [], exact: m.kilnLaw(() => 'bold') };
for (let q = 4; q <= 12; q += .5) for (let n = 5; n <= 101; n += 2) { const r = m.settledC51(-10, q, n); out.fit.push([q, n, m.mean(r.raw), m.w1(r.raw, out.exact), m.mean(r.fired)]); }
for (let c = 2; c <= 20; c++) for (let p = 4; p <= 24; p++) { const b = m.bestPlan(c / 20, p / 4), f = m.freshAnswer(c / 20, p / 4); out.plan.push([c / 20, p / 4, b.value, b.glazes, f.bold, f.glaze]); }
// does the short list of rules (5 or more cracks together) hide a better plan?
let short = 0; const differ = [];
for (const [c, p, v, g] of out.plan) { const long = m.bestPlan(c, p, 10); short = Math.max(short, long.value - v); if (long.glazes.slice(0, 5).join() !== g.slice(0, 5).join() || new Set(long.glazes.slice(5)).size > 1) differ.push([c, p, g.join(' '), long.glazes.join(' '), +(long.value - v).toFixed(4)]); }
console.log('longer rules gain at most', short, 'settings that differ', differ.length, JSON.stringify(differ.slice(0, 12)));
fs.writeFileSync(process.argv[2], JSON.stringify(out));
