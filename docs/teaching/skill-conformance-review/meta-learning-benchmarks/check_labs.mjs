// node check_labs.mjs : what the labs and drawings compute, for check_claims.py
import * as m from '../../../../src/learn/data/meta-bench-model.js'; import r from '../../../../src/learn/data/meta-bench-results.js';
const lines = [];
for (const b of [-5, -2.9, -0.5, 0, 1.4, 5]) for (const ways of [5, 20, 1e9]) for (const n of [100, 750, 5000]) lines.push([b, ways, n, m.line(b, ways, 0.4, n)]);
process.stdout.write(JSON.stringify({ lines, best: [5, 20, 1e9].map(m.bestScore), results: r }));
