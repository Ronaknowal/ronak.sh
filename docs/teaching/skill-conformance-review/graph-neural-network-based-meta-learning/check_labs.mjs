// node check_labs.mjs : what the drawings and labs compute, for check_claims.py
import * as m from '../../../../src/learn/data/graph-meta-model.js'; import results from '../../../../src/learn/data/graph-meta-results.js';
const loose = [m.loosePieces, [3, 4, 5], [3, 4, 2.6, 9, 10], [3, 4, 7.9]], taus = [4, 8, 16];
const tables = []; for (let a = 0; a <= 8; a += 1) for (let b = 0; b <= 8; b += 1) for (let c = 0; c <= 8; c += 1) if (a + b + c) { const t = m.tableOf([a, b, c]); tables.push([[a, b, c], t.Q, t.truth, t.name, t.right]); }
const lights = []; for (let h = 0; h <= 8; h += 1) for (let s = 0; s <= 40; s += 1) { const l = m.lightOf(h, s / 10); lights.push([h, s / 10, l.x, l.truth, l.fixed, l.batch, l.right]); }
process.stdout.write(JSON.stringify({ loose, taus, names: loose.map(l => taus.map(t => m.nameMessages(l, t, 40).map(r => r.y))), shares: m.nameMessages(m.loosePieces, 4, 1)[0].share, averages: loose.map(l => m.renewedAverages(l, 5)), named: m.tableNamed, light: m.lightNamed, tables, lights, results }));
