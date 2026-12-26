// node check_labs.mjs : what the lab models compute, for check_claims.py
import * as m from '../../../../src/learn/data/learned-data-model.js'; import data from '../../../../src/learn/data/learned-data-results.js';
const steps = []; for (const y of [0, 3, 5]) for (const f of [0, 1, 2.5]) for (const a of [0.1, 0.3]) steps.push([y, f, a, m.oneStep([[1, 2], [2, 1], [1, y]], [1, 2], f, a)]);
const flocks = [1, 5].map(s => { const r = m.random(s), slip = m.slips(r, 60, 0.4), judge = m.checked(r, 12), w = m.learned(slip, () => judge, 40); return { slip, judge, w: w[40], miss: m.miss(m.fit(slip.x, slip.y, w[40])), says: m.says(m.fit(slip.x, slip.y, w[40]), judge), one: m.miss(m.together(slip, Array(60).fill(1), judge, 8)) }; });
const policies = [1, 4].map(s => { const r = m.random(100 + s), slip = m.slips(r, 20, 0), av = m.averages(slip.x, slip.y), z = { turn: 1, step: 0.5, far: 1, loud: 0.25, gain: 0.5 }; return { slip, z, rule: m.copies(av, z), even: m.copies(av, { ...z, step: 0, loud: 0 }) }; });
const wide = []; for (let s = 1; s <= 40; s += 1) { const r = m.random(5000 + s), slip = m.slips(r, 60, 0.4); wide.push(m.miss(m.fit(slip.x, slip.y))); }
process.stdout.write(JSON.stringify({ steps, flocks, policies, wide: wide.reduce((a, b) => a + b, 0) / 40, data }));
