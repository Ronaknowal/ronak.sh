// node check_labs.mjs : the lab models on their control grids, as JSON for check_claims.py
import * as m from '../../../../src/learn/data/jepa-model.js';
const hand = [], shares = [], energies = [];
for (const cloth of ['narrow', 'wide']) for (const all of [false, true]) for (const asked of ['drawing', 'count', 'both', 'word']) hand.push([cloth, all, asked, m.best(cloth, all, asked)]);
for (const count of [1, 2, 4, 5]) for (const size of [0.04, 0.1, 0.18, 0.2]) for (const how of ['blocks', 'scattered']) shares.push([count, size, how, m.averageShare({ count, size, how }), m.averageShare({ count, size, how }, 4000)]);
for (const seen of ['narrow', 'wide']) for (const [name, v] of m.HIDDEN) for (const asked of ['drawing', 'count', 'word']) energies.push([seen, name, asked, m.energy(seen, v, asked)]);
const bad = []; for (let seed = 1; seed <= 200; seed += 1) for (const how of ['blocks', 'scattered']) { const h = m.holes({ count: 4, size: 0.18, how, seed }); if (h.targets.some(p => h.shown.includes(p)) || new Set([...h.targets, ...h.shown]).size !== h.targets.length + h.shown.length) bad.push(seed); }
process.stdout.write(JSON.stringify({ hand, shares, energies, bad }));
