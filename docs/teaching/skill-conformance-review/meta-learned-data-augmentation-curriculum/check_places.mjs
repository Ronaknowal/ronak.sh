// node check_places.mjs : every setting of lab 1 at 17 drawing widths has a free place for its three labels.
import { placeLabels } from '../../../../src/learn/components/lesson-labs/learned-data-reading-flow/place.js'; import { oneStep } from '../../../../src/learn/data/learned-data-model.js';
const times = []; let bad = 0, n = 0, worst = [];
for (const E of Array.from({ length: 17 }, (_, i) => 236 + 4 * i)) for (let q = 0; q <= 5; q += .5) for (let f = 0; f <= 3; f += .25) for (let a = 1; a <= 6; a++) {
  const r = oneStep([[1, 2], [2, 1], [1, q]], [1, 2], f, a / 10), s = (d0, d1, a, b) => v => a + (v - d0) / (d1 - d0) * (b - a), x = s(0, 2.3, 24, E - 40), y = s(0, 5, 150, 26);
  const line = p => { const t = Math.min(2.3, 5 / Math.max(p, 1e-9)); return p >= 0 ? [[x(0), y(0)], [x(t), y(p * t)]] : null; };
  const lines = [line(f), line(r.next), [[x(0), 8], [x(0), y(0)]], [[x(0), y(0)], [E - 6, y(0)]]].filter(Boolean);
  const marks = [[1, 2], [2, 1], [1, q]].map(([u, v], i) => [x(u) + (i ? 0 : -5), y(v), 2.6 + 6 * r.w[i] + 1]).concat([[x(1) + 6, y(2), 6]]);
  n++; const t0 = performance.now(), p = placeLabels(marks, lines, E, y(0)); times.push(performance.now() - t0); if (p.gap < 3) { bad++; if (bad < 12) console.log(E, q, f, a, r.next); } else worst.push([p.cost, E, q, f, a]);
}
console.log(n, 'settings,', bad, 'with less than 3 units of room; ms per search: middle', times.sort((a, b) => a - b)[n >> 1].toFixed(2), 'longest', times[n - 1].toFixed(1)); process.exit(bad ? 1 : 0);
