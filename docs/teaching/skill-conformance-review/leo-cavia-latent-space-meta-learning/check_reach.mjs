// node check_reach.mjs : which curves can the two dials of run 0 draw at all? Smallest error over a grid of codes, near (the range of codes that the
// family uses) and far; and where 100 steps end from zero and from the best place of the grid. From the repository root.
import { GRID, PLACES, codeSteps, draw, meanSquare, withCode } from '../../../../src/learn/data/small-codes-model.js';
import { ALPHA, NET } from '../../../../src/learn/data/small-codes-results.js';
let reach = 0; const xs = PLACES.slice(0, 20);
for (const A of [0.1, 1.5, 3, 5]) for (let i = 0; i <= 12; i += 1) { const z = codeSteps(NET, xs, xs.map(x => A * Math.sin(x - Math.PI * i / 12)), ALPHA, 100)[100]; reach = Math.max(reach, Math.abs(z[0]), Math.abs(z[1])); }
console.log('largest dial setting for 52 curves of the family', reach.toFixed(2));
for (const [name, f] of [['sine', x => 3 * Math.sin(x - 1)], ['lifted sine', x => 3 * Math.sin(x - 1) + 2], ['straight line', x => 0.7 * x]]) {
  const want = GRID.map(f), error = z => meanSquare(draw(withCode(NET, z), GRID), want), end = start => { const z = codeSteps(NET, xs, xs.map(f), ALPHA, 100, start)[100]; return `${z.map(v => v.toFixed(1))} error ${error(z).toFixed(3)}`; };
  for (const [range, step] of [[reach, reach / 50], [20, 0.2]]) {
    let best = [Infinity];
    for (let a = -range; a <= range + 1e-9; a += step) for (let b = -range; b <= range + 1e-9; b += step) { const e = error([a, b]); if (e < best[0]) best = [e, a, b]; }
    console.log(`${name}, dials up to ${range.toFixed(1)}: smallest error ${best[0].toFixed(3)} at ${best[1].toFixed(1)}, ${best[2].toFixed(1)}; 100 steps from there ${end(best.slice(1))}; from zero ${end([0, 0])}`);
  }
}
