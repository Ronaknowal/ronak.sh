// node check_labs.mjs : the page's model on a grid of its controls, for check_claims.py
import * as m from '../../../../src/learn/data/hypernets-model.js';
const paper = [], count = [], start = [];
for (const tint of [-0.4, 0, 0.3]) for (const thirst of [0.6, 1, 1.6]) for (const bleed of [0, 0.25, 0.6]) paper.push([tint, thirst, bleed, m.bestAnswers({ tint, thirst, bleed })]);
for (const w of [10, 40, 150]) for (const way of ['everything', 'thin', 'scales', 'chunks']) count.push([w, way, m.count(w, 32, way)]);
for (const w of [4, 8, 16, 32]) for (const s of ['usual', 'repaired', 'shared']) start.push([w, s, m.signalSizes(w, 3, s, 1500, 5)]);
process.stdout.write(JSON.stringify({ paper, count, start, bills: m.BILLS, patches: m.PATCHES }));
