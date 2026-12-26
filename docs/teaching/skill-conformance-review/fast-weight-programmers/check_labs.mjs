// node check_labs.mjs > lab_values.json : the page's model on a grid of its controls, for check_claims.py
import * as m from '../../../../src/learn/data/fast-weights-model.js';
const free = [], rule = [], desk = [];
for (const n of [1, 2, 5, 16, 32, 48]) for (const b of [0.05, 0.25, 0.6, 1]) for (const best of [false, true]) free.push([n, b, best, m.freeErrors(n, 16, b, best ? null : 1).errors]);
for (const k of [0, 1, 4, 8, 16, 20, 24, 40]) for (const noise of [0, 0.5, 1]) for (const change of [null, 16]) for (const b of [0.2, 0.5, 1]) rule.push([k, noise, change, b, m.missingCorrecting(k, 8, b, noise, change ?? Infinity), m.missingAdding(k, 8, noise, change ?? Infinity)]);
for (let a = 0; a <= 180; a += 15) { const v = m.voiceAt(a), w = m.write(m.write(m.empty(), m.INES, m.WISH_INES), v, m.WISH_RAJ); desk.push([v, w, m.read(w, m.INES), m.read(w, v)]); }
process.stdout.write(JSON.stringify({ free, rule, desk }));
