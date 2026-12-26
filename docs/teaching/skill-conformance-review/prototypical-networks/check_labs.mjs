// node check_labs.mjs : what the labs and drawings compute, for check_claims.py
import * as m from '../../../../src/learn/data/prototypes-model.js'; import r from '../../../../src/learn/data/prototypes-results.js'; import s from '../../../../src/learn/data/prototypes-signs.js';
const random = m.uniform(5), u = () => Math.round(100 * random()) / 10, stand = [], lines = [], club = [], uneven = [];
for (let i = 0; i < 300; i += 1) { const xs = [u(), u(), u()], a = u(); stand.push([xs, a, m.costs(xs, a), m.bestStandIns(xs)]); }
for (let i = 0; i < 300; i += 1) { const c = [[u(), u()], [u(), u()]], x = [u(), u()]; lines.push([c, x, c.map(v => m.score(m.linearForm(v), x)), m.nearestClass(c.map(v => [v]), x)]); }
for (let i = 0; i < 300; i += 1) { const kept = [[[u(), u()], [u(), u()]], [[u(), u()]]], x = [u(), u()]; club.push([kept, x, m.nearestClass(kept, x)]); }
for (const rule of ['average', 'corrected', 'pulled']) for (const K of [1, 2, 3, 5, 10]) { const v = m.unevenMargins(K, rule); uneven.push([rule, K, m.share(v.few), m.share(v.many), m.mean(v.few), m.mean(v.many)]); }
process.stdout.write(JSON.stringify({ stand, lines, club, uneven, shop: m.shop, results: r, signs: s }));
