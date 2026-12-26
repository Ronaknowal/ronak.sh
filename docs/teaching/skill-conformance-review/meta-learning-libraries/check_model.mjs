// node check_model.mjs <file> : every state of both labs, for check_model.py
import fs from 'fs';
import { SOUR, SWEET, kitchen, memory } from '../../../../src/learn/data/mlib-model.js';
const links = [], mem = [];
for (const m of ['right', 'unrecorded', 'overwritten', 'backward', 'trial', 'both']) for (let q = 0; q <= 20; q += 1) { const wall = 4 + q / 4, r = kitchen(wall, m); links.push({ m, wall, slope: r.slope, miss: r.miss, after: r.wall }); }
for (const shared of [true, false]) for (let q = 0; q <= 9; q += 1) for (const first of ['sour', 'sweet']) { const p = +(q / 10).toFixed(1); mem.push({ shared, p, first, slope: memory(6, p, shared, first === 'sour' ? [SOUR, SWEET] : [SWEET, SOUR]).slope }); }
fs.writeFileSync(process.argv[2], JSON.stringify({ links, mem }));
console.log(links.length, 'and', mem.length, 'states');
