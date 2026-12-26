// node check_model.mjs STATES.json : the lab model against the Python programs (written by check_model.py)
import { readFileSync } from 'node:fs';
import { exact, network, oneBell } from '../../../../src/learn/data/neural-processes-model.js';
let worst = {}; const note = (k, a, b) => a.forEach((v, i) => { worst[k] = Math.max(worst[k] || 0, Math.abs(v - b[i])); });
for (const s of JSON.parse(readFileSync(process.argv[2]))) {
  const readings = s.idx.map((i, j) => ({ i, y: s.y[j] })), got = s.name === 'exact' ? oneBell(exact(readings, s.world)) : network(`${s.name}-${s.world}`, readings);
  note(s.name + ' middle', got.middle, s.m); note(s.name + ' spread', got.spread, s.s);
}
console.log(worst);
