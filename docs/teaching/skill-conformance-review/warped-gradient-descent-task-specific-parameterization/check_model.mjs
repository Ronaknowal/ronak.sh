// node check_model.mjs <file> : states of the labs, for check_model.py
import fs from 'fs';
import { box, demand, discomfort, error, foreign, learner, noNetwork, walk } from '../../../../src/learn/data/warped-model.js';
const map = [], mixed = [], nets = [];
for (let own = 0; own <= 1.0001; own += 1 / 12) for (let other = -8 / 12; other <= 8.001 / 12; other += 1 / 12) for (const wish of [[3, 0], [0, 3], [3, 3]]) { const b = box(own, other); map.push({ own, other, wish, sharp: b.sharp, near: b.near, far: b.far, left: walk(b.P, wish, 6).map(w => discomfort(w, wish)) }); }
for (let s = 0; s <= 10; s += 1) for (const weak of [false, true]) mixed.push({ share: s / 10, weak, ...foreign(s / 10, weak) });
for (let h = 0; h < 6; h += 1) { for (const arm of ['plain', 'fixed', 'start', 'both']) for (const n of [0, 1, 3, 10]) nets.push({ h, arm, n, error: error(learner(arm, h, n), h), at: learner(arm, h, n)(0.3, -0.5) }); nets.push({ h, arm: 'none', n: 10, error: error(noNetwork(h), h), at: noNetwork(h)(0.3, -0.5), truth: 0 }); }
fs.writeFileSync(process.argv[2], JSON.stringify({ map, mixed, nets }));
console.log(map.length, mixed.length, nets.length, 'states');
