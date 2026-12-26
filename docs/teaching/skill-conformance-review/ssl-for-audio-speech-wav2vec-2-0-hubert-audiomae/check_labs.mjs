// node check_labs.mjs : the lab models on their control grids, as JSON for check_claims.py
import * as m from '../../../../src/learn/data/ssl-audio-model.js';
import results from '../../../../src/learn/data/ssl-audio-results.js';
const holes = [], names = [], minutes = [];
for (const M of [1, 2, 4, 8, 16]) for (const share of [0.3, 0.5, 0.7]) {
  let hidden = 0; for (let i = 0; i < 400; i += 1) hidden += m.drawHoles(120, M, share, 5000 + i).filter(Boolean).length / 120 / 400;
  holes.push({ M, share, p: m.startChance(share, M), run: m.meanRun(share, M), hidden, knows: m.neighbourOften(results.strip.sounds, M, share) }); }
for (let a = 0; a <= 100; a += 10) for (let b = 0; b <= 100; b += 10) { const t = [[a, 100 - a], [b, 100 - b]]; names.push({ a, b, told: m.tell(t).told, split: m.tell(t.flatMap(r => [r.map(v => v / 2), r.map(v => v / 2)])).told }); }
if (results.finals) for (const arm of ['L', 'H', 'P1', 'HP']) for (let g = 5; g <= 45; g += 1) { const e = [1, 4, 16].map(n => results.finals[arm][n].reduce((x, y) => x + y, 0) / results.finals[arm][n].length); minutes.push({ arm, goal: g / 100, ...m.minutesFor(e, [1, 4, 16], g / 100) }); }
process.stdout.write(JSON.stringify({ sounds: results.strip.sounds, holes, names, minutes }));
