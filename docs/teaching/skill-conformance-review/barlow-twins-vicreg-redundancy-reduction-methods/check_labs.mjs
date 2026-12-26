// node check_labs.mjs : prints values of the page's own model for check_claims.py
import * as m from '../../../../src/learn/data/decorrelation-model.js';
import { CARDS, GRID } from '../../../../src/learn/data/decorrelation-results.js';
const flags = Object.keys(CARDS);
const tables = [[m.DESK, m.STORE], [m.DESK.map(r => [r[0], r[0]]), m.STORE.map(r => [r[0], r[0]])], [m.DESK.map(r => [r[0], 1]), m.STORE.map(r => [r[0], 1])],
  [[[-3, 2], [0, 1], [3, 3], [1, -2]], [[2, 2], [-1, 0], [3, 1], [0, -3]]]];
console.log(JSON.stringify({
  rho: m.RHO,
  tables: tables.map(([a, b]) => { const C = m.crossTable(a, b); return { a, b, C, parts: m.barlowParts(C), directions: m.directionsOfTwo(a) }; }),
  one: [0.9, 0.6, 0.3, 0].flatMap(r => ['std', 'variance'].map(h => [r, h, Array.from({ length: 121 }, (_, i) => { const q = m.oneOutput(i / 100, r, h); return q.pull + q.hold; })])),
  cards: flags.map(f => ({ f, W: CARDS[f].W, ...m.cards(...[...f].map(Number)) })),
  grid: GRID.map(g => [g.d, g.off, g.rank]),
  counts: [[3, 1], [2, 2], [4, 3, 2, 1], [10, 1, 1]].map(m.countDirections),
}));
