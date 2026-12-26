// node check_labs.mjs : values of the lab model as JSON (read by check_claims.py)
import * as m from '../../../../src/learn/data/meta-bayes-model.js';
import results from '../../../../src/learn/data/meta-bayes-results.js';
const belief = [];
for (let readings = 1; readings <= 10; readings += 1) for (let spread = 0.25; spread <= 4; spread += 0.25) for (const wobble of [0.25, 1, 2, 4]) for (const days of [1, 3, 7, 14, 30, 60]) {
  belief.push([readings, spread, wobble, days, ...m.range95(m.resultBelief(m.habitBelief(3, [{ share: 1, centre: 0, spread }], { wobble, readings }), { wobble, days })), m.pointCover({ wobble, spread, readings, days })]);
}
// Every belief that the label of lab 1 can state after a single slider setting: "middle, spread", as printed there.
const stated = new Set();
for (let readings = 1; readings <= 10; readings += 1) for (let spread = 0.25; spread <= 4; spread += 0.25) for (let wobble = 0.25; wobble <= 4; wobble += 0.25) {
  const [b] = m.habitBelief(3, [{ share: 1, centre: 0, spread }], { wobble, readings }); stated.add(`middle ${b.middle.toFixed(2)}, spread ${b.spread.toFixed(2)}`);
}
const two = [], crowd = [], particles = [];
for (let mean = -5; mean <= 5; mean += 0.25) {
  const b = m.resultBelief(m.habitBelief(mean, m.TWO_MAKERS)), c = m.crowdBelief(mean, results.books.two.habits, results.books.two.wobble);
  two.push([mean, ...m.range95(b), m.logScore(b, 20)]); crowd.push([mean, ...m.range95(c), m.logScore(c, 20)]);
}
for (const push of [true, false]) for (const count of [1, 5, 20]) for (const mean of [-3, 0.5, 1, 4]) {
  let p = m.spacedStarts(m.TWO_MAKERS, count);
  for (let i = 0; i < 100; i += 1) p = m.particleStep(p, m.beliefSlope(m.habitBelief(mean, m.TWO_MAKERS)), 0.1, push);
  particles.push([push, count, mean, p]);
}
const play = {};
for (const [book, seed] of [['one', 21], ['two', 22]]) for (const way of ['point', 'bell', 'crowd']) {
  const rule = { point: x => [{ share: 1, middle: 22.5 * x, spread: 2 * Math.sqrt(30) }], bell: x => m.resultBelief(m.habitBelief(x, m.ONE_MAKER)), crowd: x => m.crowdBelief(x, results.books[book].habits, results.books[book].wobble) }[way];
  const count = near => { const list = m.newClocks(400, book, seed).filter(c => !near || Math.abs(c.m) < 0.7); return [list.filter(c => { const [a, b] = m.range95(rule(c.m)); return c.y >= a && c.y <= b; }).length, list.length]; };
  play[`${book} ${way}`] = [count(false), count(true)];
}
console.log(JSON.stringify({ stated: [...stated], belief, two, crowd, particles, play }));
