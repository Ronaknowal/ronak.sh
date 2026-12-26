// node check_model.mjs <file>   stores 300 random states of the curve lab and all states of the dial lab with the numbers of the page;
// python check_model.py <file>   compares them with the Python programs.
import fs from 'fs';
import * as m from '../../../../src/learn/data/maml-model.js';
import { JOINT_STEP, NETS } from '../../../../src/learn/data/maml-weights.js';
const states = [], pick = a => a[Math.floor(Math.random() * a.length)];
for (let i = 0; i < 300; i++) {
  const A = 0.5 * (1 + Math.floor(Math.random() * 10)), b = 0.25 * Math.floor(Math.random() * 13), net = pick(['maml', 'joint']), steps = Math.floor(Math.random() * 11);
  const xs = Array.from({ length: 5 }, () => 10 * Math.random() - 5), points = xs.map(x => [x, A * Math.sin(x - b)]), alpha = net === 'maml' ? 0.01 : JOINT_STEP;
  states.push({ net, alpha, steps, points, curve: m.GRID.map(x => m.draw(m.fineTune(NETS[net], points, alpha, steps)[steps], x)) });
}
const dial = [];
for (let i = 0; i <= 40; i++) for (let j = 2; j <= 16; j++) { const cafes = [m.HARBOUR, { a: j / 10, c: 8 }]; for (const rule of ['joint', 'first', 'maml']) { const r = m.rest(cafes, i * 0.025, rule); dial.push({ alpha: i * 0.025, a: j / 10, rule, place: r.place, after: r.place === null ? null : m.after(cafes, r.place, i * 0.025) }); } }
fs.writeFileSync(process.argv[2], JSON.stringify({ NETS, states, dial }));
