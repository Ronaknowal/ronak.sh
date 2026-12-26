// node check_labs.mjs : prints the labs' own answers over their whole grid, for check_claims.py
import data from '../../../../src/learn/data/siamese-results.js';
import { countPond, pick, pushes } from '../../../../src/learn/data/siamese-model.js';
const newt = Array.from({ length: 12 }, (_, i) => Math.floor(i / 3)), out = { pushes: [], ponds: [], picks: [] };
data.batch.tables.forEach((t, i) => ['all', 'nearest', 'separate'].forEach(s => { const p = pushes(t, newt, s); out.pushes.push([i, s, p.size, p.pushing, p.mean]); }));
data.pond.forEach((visit, v) => { for (let c = 10; c <= 50; c += 1) { const p = countPond(visit.rows, c / 50, 40); out.ponds.push([v, c / 50, p.matches, p.wrong, p.missed, p.estimate]); } });
data.pick.questions.forEach((q, i) => { for (let n = 2; n <= 99; n += 1) [true, false].forEach(has => { const p = pick(q.d, q.own, n, has, data.cut); out.picks.push([i, n, has, p.forced, p.open]); }); });
console.log(JSON.stringify(out));
