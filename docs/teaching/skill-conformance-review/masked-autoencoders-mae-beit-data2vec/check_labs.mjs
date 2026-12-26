// node check_labs.mjs : the lab models on their control grids, as JSON for check_claims.py
import * as m from '../../../../src/learn/data/masked-autoencoders-model.js';
import * as photos from '../../../../src/learn/data/masked-autoencoders-photos.js';
const blends = [], bills = [], pays = [], two = [], routes = [];
for (const name of ['coffee', 'astronaut', 'brick']) { const x = m.unpack(photos[name]);
  for (const seed of [1, 2]) for (const [kind, share, h] of [['random', 0.1, m.randomHoles(0.1, seed)], ['random', 0.75, m.randomHoles(0.75, seed)], ['blocks', 0.5, m.blockHoles(0.5, seed)], ['grid', 0.75, m.gridHoles(seed)]]) {
    const b = m.blend(x, 112, h); blends.push({ name, kind, share, hidden: h.map(Number), gain: b.gain, alone: m.alone(h) }); } }
for (let s = 0; s <= 90; s += 5) for (const d of [0, 1, 2, 4, 8, 12]) bills.push([s / 100, d, m.bill(s / 100, d)]);
for (const lamp of [0, 0.1, 0.3, 0.6]) for (const weave of [0, 0.05, 0.1, 0.3]) for (const grain of [0, 0.1, 0.2]) for (const e of [false, true]) pays.push([lamp, weave, grain, e, m.points({ lamp, weave, grain }, e)]);
for (let p = 0; p <= 100; p += 5) two.push([p / 100, m.twoAnswers(p / 100)]);
for (let seed = 1; seed <= 20; seed += 1) { const s = m.shuffled(16, seed); routes.push([s, m.inverse(s)]); }
process.stdout.write(JSON.stringify({ blends, bills, pays, two, routes }));
