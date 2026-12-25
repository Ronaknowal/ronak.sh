// Lab values as JSON, for check_labs.py. node check_labs.mjs > lab.json
import { corridors, patternEstimates, patternSlope, restPoint, rewardSets, bonusRuns } from '../../../../src/learn/data/policy-gradients-model.js';
const climb = [], draws = [], bonus = [];
for (let h = 50; h <= 85; h += 5) for (let g = 50; g <= 100; g += 5) { climb.push([h / 100, g / 100, restPoint('gradient', g / 100, h / 100), restPoint('without', g / 100, h / 100), [5, 20, 35, 50, 65, 80, 95].map(q => { const c = corridors(q / 100, g / 100, h / 100); return [q / 100, c.J, c.gradient, c.without, ...c.visits]; })]); }
for (const k of Object.keys(rewardSets)) { const e = patternEstimates(rewardSets[k], 100, 7, 20000), m = [0, 1, 2].map(i => e.reduce((s, x) => s + x[i], 0) / e.length); draws.push([rewardSets[k], patternSlope(rewardSets[k]), m, m.map((v, i) => Math.sqrt(e.reduce((s, x) => s + (x[i] - v) ** 2, 0) / e.length))]); }
for (const a of [0.1, 0.3, 1]) for (const c of [0, 0.1, 0.3, 1]) { const r = bonusRuns(a, c, 99, 1000); bonus.push([a, c, r.filter(p => p[2] < Math.max(p[0], p[1])).length / 1000, r.reduce((s, p) => s + p[0] + 2 * p[1] + 6 * p[2], 0) / 1000]); }
console.log(JSON.stringify({ climb, draws, bonus }));
