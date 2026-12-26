// node check_labs.mjs : prints the lab model's values for every setting that a control can reach, as JSON (read by check_claims.py)
import * as m from '../../../../src/learn/data/meta-pacbayes-model.js';
import results from '../../../../src/learn/data/meta-pacbayes-results.js';
const price = [];
for (let place = 0; place <= 6; place += 1) for (let s = 0; s <= 4; s += 0.25) for (let trust = 0; trust <= 16; trust += 0.25) {
  const before = m.sharesBefore(place, s), after = m.adapt(before, trust, m.HAND_ERRORS), paid = m.priceOf(after, before);
  const seen = after.reduce((t, share, i) => t + share * m.HAND_ERRORS[i], 0) / 8, truth = after.reduce((t, share, i) => t + share * m.trueError(i, 3), 0);
  const p = m.oneTask(seen, paid, 8);
  price.push([place, s, trust, paid, seen, truth, p.root, p.sharp]);
}
const gaps = [];
for (const dogs of [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]) for (const walks of [4, 8, 16, 32, 64, 128]) for (const who of ['none', 'mild', 'strong']) {
  const [seen, paid, truth] = results.walks[walks][who], g = m.newTask(seen, paid, dogs, walks);
  gaps.push([dogs, walks, seen, paid, truth, g.gapOne, g.gapTwo, g.root, g.sharp]);
}
const limits = [];
for (const n of [20, 100, 160, 800]) for (let wrong = 0; wrong <= n; wrong += n > 100 ? 7 : 1) limits.push([wrong, n, m.exactLimit(wrong, n)]);
const kennels = {};
for (const [way, seed] of [['bound', 11], ['dog', 12], ['walk', 13]]) for (const dogs of [20, 100]) {
  const random = m.generator(seed), signed = Array.from({ length: 400 }, () => m.signedPromise(way, dogs, random));
  const more = m.generator(99), many = Array.from({ length: 6000 }, () => m.signedPromise(way, dogs, more));
  kennels[`${way} ${dogs}`] = [signed.filter(p => p < 0.1775).length, many.filter(p => p < 0.1775).length / 6000];
}
console.log(JSON.stringify({ price, gaps, limits, kennels }));
