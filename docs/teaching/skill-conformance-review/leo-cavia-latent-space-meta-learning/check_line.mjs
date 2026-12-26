// node check_line.mjs : a wider search for the straight line of the section 7 lab (run 0): dials between -40 and 40 in steps of 1, then a local search from
// the ten best; and where 100 steps from zero end. From the repository root. Seconds to a minute.
import { GRID, PLACES, codeSteps, draw, meanSquare, withCode } from '../../../../src/learn/data/small-codes-model.js';
import { ALPHA, NET } from '../../../../src/learn/data/small-codes-results.js';
const f = x => 0.7 * x, want = GRID.map(f), error = z => meanSquare(draw(withCode(NET, z), GRID), want), all = [];
for (let a = -40; a <= 40; a += 1) for (let b = -40; b <= 40; b += 1) all.push([error([a, b]), a, b]);
all.sort((p, q) => p[0] - q[0]);
const refine = ([e, a, b]) => { for (let h = 0.5; h > 1e-3;) { const near = [[h, 0], [-h, 0], [0, h], [0, -h], [h, h], [h, -h], [-h, h], [-h, -h]].map(([u, v]) => [error([a + u, b + v]), a + u, b + v]).sort((p, q) => p[0] - q[0])[0]; if (near[0] < e) [e, a, b] = near; else h /= 2; } return [e, a, b]; };
const best = all.slice(0, 10).map(refine).sort((p, q) => p[0] - q[0])[0], xs = PLACES.slice(0, 20), end = codeSteps(NET, xs, xs.map(f), ALPHA, 100)[100];
console.log(`straight line: smallest error found ${best[0].toFixed(3)} at ${best[1].toFixed(1)}, ${best[2].toFixed(1)}; 100 steps from zero end at ${end.map(v => v.toFixed(1))}, error ${error(end).toFixed(3)}`);
