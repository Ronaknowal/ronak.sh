// node check_labs.mjs : what the labs compute, for check_claims.py
import * as m from '../../../../src/learn/data/relation-model.js'; import results from '../../../../src/learn/data/relation-results.js';
const random = m.stream(5), cards = [];
for (let i = 0; i < 500; i += 1) { const q = [5 + 11 * random(), 10 * random()], e = [6 + 12 * random(), 10 * random()]; cards.push([q, e, m.handRuler(q, e).s, m.handRuler(q, e).r, m.squaredDistance(q, e), m.squaredDistance(q, e, m.usual)]); }
const steps = {}, dropped = {};
for (const n of [2, 5, 20]) {
  steps[n] = Array.from({ length: m.bins }, (_, i) => m.bestScore(i + m.firstBin, n));
  const own = Array(m.bins).fill(0), others = Array(m.bins).fill(0), draw = m.stream(7);
  for (let c = 0; c < 200000; c += 1) { const d = m.dropCard(draw, n); own[d.own] += 1; d.others.forEach(k => { others[k] += 1; }); }
  dropped[n] = own.map((v, i) => v / (v + others[i]));
}
const lab = Object.entries(results.slide).flatMap(([kind, ways]) => Object.entries(ways).flatMap(([way, s]) => Array.from({ length: 21 }, (_, i) => ({ kind, way, step: i, ...m.outside(s, i) }))));
process.stdout.write(JSON.stringify({ found: m.found, morning: m.morning, cards, steps, dropped, lab, results }));
