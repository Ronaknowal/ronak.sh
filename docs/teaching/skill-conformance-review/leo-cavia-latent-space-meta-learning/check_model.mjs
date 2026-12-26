// node check_model.mjs <file> : states of the labs and of the drawing in section 5, for check_model.py. From the repository root.
import fs from 'fs';
import { GRID, PLACES, allSteps, codeSteps, draw, fitShirt, withCode } from '../../../../src/learn/data/small-codes-model.js';
import { ALPHA, ALPHA_ALL, NET } from '../../../../src/learn/data/small-codes-results.js';
const kinds = { family: x => 3 * Math.sin(x - 1), lifted: x => 3 * Math.sin(x - 1) + 2, line: x => 0.7 * x }, outside = [], dials = [], rings = [], shirts = [];
for (const [kind, f] of Object.entries(kinds)) for (let K = 5; K <= 60; K += 5) for (const steps of [0, 10, 100, 200]) { const xs = PLACES.slice(0, K), ys = xs.map(f), z = codeSteps(NET, xs, ys, ALPHA, steps)[steps]; outside.push({ kind, K, steps, z, code: draw(withCode(NET, z), GRID), all: draw(allSteps(NET, xs, ys, ALPHA_ALL, steps), GRID) }); }
for (let a = -2; a <= 2; a += 1) for (let b = -2; b <= 2; b += 1) dials.push({ z: [a, b], y: draw(withCode(NET, [a, b]), GRID) });
for (const A of [1.5, 3, 4.5]) for (let i = 0; i <= 24; i += 4) { const b = Math.PI * i / 24, xs = PLACES.slice(0, 10); rings.push({ A, b, z: codeSteps(NET, xs, xs.map(x => A * Math.sin(x - b)), ALPHA, 10)[10] }); }
for (const wanted of [[6, 9, 0, 0], [4, 6, -4, -5], [5, 0, 0, 0]]) for (const seen of [[1, 0, 0, 0], [1, 0, 0, 1], [1, 1, 1, 1]]) for (let s = 0; s <= 60; s += 1) shirts.push({ wanted, seen, s, alone: fitShirt(wanted, seen, s, false).shirt, sized: fitShirt(wanted, seen, s, true).shirt });
fs.writeFileSync(process.argv[2], JSON.stringify({ places: PLACES, alpha: [ALPHA, ALPHA_ALL], net: { ...NET, ...Object.fromEntries(['W1', 'b1', 'W2', 'b2', 'W3'].map(k => [k, [...NET[k]]])), C: NET.C.map(c => [...c]) }, outside, dials, rings, shirts }));
console.log(outside.length, dials.length, rings.length, shirts.length, 'states');
