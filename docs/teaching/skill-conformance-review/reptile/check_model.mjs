// node check_model.mjs <file> : every state of both labs, for check_model.py
import fs from 'fs';
import { ANA, BO, MIDDLE, covered, discomfort, rest, twoRides, walk3, LINES3 } from '../../../../src/learn/data/reptile-model.js';
const seat = [], rides = [];
for (let J = 1; J <= 20; J += 1) for (let q = 1; q <= 20; q += 1) {
  const a = +(q * 0.05).toFixed(2), riders = [ANA, { ...BO, a }], rule = Object.fromEntries(['joint', 'reptile', 'first', 'maml'].map(r => { const p = rest(riders, r, J); return [r, [p, discomfort(riders, p, J)]]; }));
  seat.push({ J, a, covered: riders.map(r => covered(r, J)), middle: discomfort(riders, MIDDLE, J), ...rule });
}
for (let angle = 0; angle <= 180; angle += 15) for (let q = 1; q <= 25; q += 1) { const alpha = +(q * 0.02).toFixed(2), s = twoRides(angle, alpha); rides.push({ angle, alpha, mean: s.mean, sum: s.sum, product: s.product, before: s.before, after: s.after, predicted: s.predicted }); }
fs.writeFileSync(process.argv[2], JSON.stringify({ seat, rides, ends: LINES3.map(t => walk3(t, [1, 3], 4, 0.2)[4]) }));
console.log(seat.length, 'states of the seat lab,', rides.length, 'states of the rides lab');
