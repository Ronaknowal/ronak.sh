// node lab_values.mjs out.json : every control value of the labs, for check_labs.py
import * as m from '../../../../src/learn/data/gae-model.js';
import fs from 'fs';
const out = { base: [], lam: [], rows: [] }, K = ['on', 'ended', 'cut'];
for (let p = 1; p < 20; p++) for (let b = 0; b <= 120; b++) { const r = m.baselineMoments(p / 20, b / 4); out.base.push([p, b / 4, r.mean, r.variance, r.value, r.best, ...r.push]); }
for (let s = 0; s <= 10; s++) { for (const l of m.lambdaGrid) { const r = m.gradientMoments(s / 10, l); out.lam.push([s / 10, l, r.mean, r.variance, r.credit]); } }
out.best = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map(s => [1, 3, 10, 30, 100, 1000].map(n => m.bestLambda(s, n)));
for (let c = 0; c < 729; c++) { const k = []; for (let i = 0, x = c; i < 6; i++, x = Math.floor(x / 3)) k.push(K[x % 3]); for (let l = 0; l <= 10; l++) { const r = m.backwardPass(k, l / 10); out.rows.push([k, l / 10, r.after, r.advantage]); } }
fs.writeFileSync(process.argv[2], JSON.stringify({ ...out, rollout: m.rollout }));
