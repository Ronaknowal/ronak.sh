// node lab_states.mjs : every state of the page's models as JSON, for check_models.py
import * as m from '../../../../src/learn/data/rl-representation-models.js';
const out = { values: [], change: [], loss: [], targets: [] };
for (const stream of [0, 0.1, 0.2, 0.3, 0.4, 0.5]) for (let d = 0; d < 25; d += 1) for (let b = 0; b < 25; b += 1) {
  if (d === b) continue;
  const duck = m.square(d), berry = m.square(b);
  out.values.push([stream, d, b, m.values(duck, berry, stream)]);
  for (const kind of ['shift', 'mirror', 'exchange', 'animals']) { const c = m.change(kind, duck, berry, stream); out.change.push([kind, stream, d, b, c && { duck: c.duck, berry: c.berry, label: c.label, truth: c.truth }]); }
}
for (let p = 0; p <= 10; p += 1) for (let s = 3; s <= 10; s += 1) for (const k of [2 ** p, 25 * 2 ** p]) out.loss.push([k, 2 ** s, m.leastLoss(k, 2 ** s)]);
for (const order of ['max', 'mean']) for (let v = 1; v <= 8; v += 1) for (let a = 0; a <= 10; a += 1) { const t = m.targets(v, a / 10, order); out.targets.push([order, v, a / 10, t.mean, t.spread]); }
console.log(JSON.stringify(out));
