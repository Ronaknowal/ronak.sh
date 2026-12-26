// node check_labs.mjs > lab values: the page's model on a grid of its controls, for check_claims.py
import * as m from '../../../../src/learn/data/mann-model.js';
import store from '../../../../src/learn/data/mann-days.js';
const slate = [], days = [];
for (const kind of ['even', 'favourites', 'visits']) for (const c of [5, 10]) for (const [rule, known] of [['order', 'new'], ['recent', 'new'], ['usage', 'published'], ['order', 'old'], ['recent', 'old']]) slate.push([kind, c, rule, known, m.slateCurve(kind, c, rule, known)]);
for (const d of store.days) for (const rule of ['nearest', 'cut', 'evidence']) days.push([d.like, d.basket, rule, d.basket.map((_, t) => m.basketScores(d, t, rule, store.dials).map(q => (q.lines ? q.score : null))), d.basket.map((_, t) => m.guess(m.basketScores(d, t, rule, store.dials)))]);
process.stdout.write(JSON.stringify({ ceiling: m.firstSightCeiling ? m.firstSightCeiling(5, 25) : null, dials: store.dials, slate, days }));
