// Recomputes every practice answer and looks for it outside the practice section.
// node practice-check.mjs <page-text.txt> [lab-states.json ...]
// page-text.txt: the visible text of the lesson with all solutions open.
// lab-states.json: [{ id, texts: [...] }], the visible text of every lab state visited.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as m from '../../../../src/learn/data/geometric-graph-models.js';

const close = (a, b) => assert.ok(m.maximumError(a, b) < 1e-9, `${JSON.stringify(a)} is not ${JSON.stringify(b)}`);
close(m.dot([0.5, 0.25, 0.25], [6, 10, -2]), 5); // 1
const star = m.adjacency(10, Array.from({ length: 9 }, (_, i) => [0, i + 1])), walk = m.graphStructure(star, 2); // 2
close([walk.walkCounts[1][1], walk.returns[1][1]], [1, 1 / 9]);
const next = [[0, 1, 0], [0, 0, 1], [0, 0, 0]], turn = [[0, 0, 1], [0, 1, 0], [1, 0, 0]], both = x => [m.matvec(next, m.matvec(turn, x)), m.matvec(turn, m.matvec(next, x))]; // 3
close(both([5, 1, 4]), [[1, 5, 0], [0, 4, 1]]); close(...both([7, 0, 7]));
close(m.physicalAction([2, -1, 3], m.rotation(180), [0, 0, 5]), [-2, 1, 8]); // 4
close(m.physicalAction([2, -1, 3], m.rotation(180), [0, 0, 5], 'vector'), [-2, 1, 3]);
const five = m.adjacency(5, [0, 1, 2, 3, 4].flatMap(i => [0, 1, 2, 3, 4].filter(j => j > i).map(j => [i, j]))), eigen = m.eigenSymmetric(m.laplacian(five)), U = eigen.vectors.map(r => r.slice(1)); // 6
close(eigen.values, [0, 5, 5, 5, 5]); close(m.multiply(U, m.transpose(U)), m.identity(5).map(r => r.map(v => v - 0.2)));
const E = (a, b) => 1.5 * (b - a - 2) ** 2, h = 1e-4; close(E(0, 5), 13.5); // 7
assert.ok(Math.abs(-(E(h, 5) - E(-h, 5)) / (2 * h) - 9) < 1e-6);
const M = [[4, 1, 0], [3, -2, 5], [0, 1, 1]], twist = M.map((r, i) => r.map((v, j) => (v - M[j][i]) / 2)), stretch = M.map((r, i) => r.map((v, j) => (v + M[j][i]) / 2 - (i === j))); // 9
close(twist, [[0, -1, 0], [1, 0, 2], [0, -2, 0]]); close(stretch, [[3, 2, 0], [2, -3, 3], [0, 3, 0]]);
const room = m.add(m.matvec(m.rotation(180), [2, 1, 0]), [1, 3, 0]); close(room, [-1, 2, 0]); // 10
close(m.matvec(m.transpose(m.rotation(90)), m.subtract(room, [1, 0, 0])), [2, 2, 0]);
close([25 + 9 + 9, 3 * 25, 11 * 11], [43, 75, 121]); // 11
console.log('answers recomputed');

// What a reader would have to see to have the answer: [task, all of these together].
const answers = [[1, ['depot']], [1, ['1/2, 1/4 and 1/4', '3 + 2.5']], [2, ['1/9']], [3, ['1, 5, 0']], [3, ['0, 4, 1']], [3, ['7, 0, 7']], [4, ['−2, 1, 8']], [4, ['−2, 1, 3']], [5, ['41 of 60']],
  [6, ['4/5']], [6, ['−1/5']], [7, ['13.5']], [7, ['9, 0, 0']], [7, ['resting length']], [8, ['lopsided']], [9, ['0, −2, 0']], [9, ['2, −3, 3']],
  [10, ['camera A']], [11, ['43 pairs']], [11, ['121 pairs']], [11, ['25 + 9']]];
const [pageFile, ...labFiles] = process.argv.slice(2), page = fs.readFileSync(pageFile, 'utf8');
const from = page.indexOf('A distant depot'), to = page.indexOf('Further learning', from);
assert.ok(from > 0 && to > from);
const places = [['page', page.slice(0, from) + page.slice(to)], ...labFiles.flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')).flatMap(lab => lab.texts.map(t => [lab.id, t])))];
let found = 0;
for (const [task, parts] of answers) for (const [where, text] of places) if (parts.every(p => text.includes(p))) { found += 1; console.log('seen outside practice: task', task, parts, 'in', where); break; }
console.log(found, 'of', answers.length, 'answers seen in', places.length, 'texts');
