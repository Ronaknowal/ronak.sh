// node check_labs.mjs : states of the three labs, printed as JSON for check_claims.py
const root = new URL('../../../../', import.meta.url), m = await import(new URL('src/learn/data/ssl-pretext-model.js', root)), { ANSWERS } = await import(new URL('src/learn/data/ssl-pretext-data.js', root));
const v = [null, 0, 1, 2, 3], states = v.flatMap(thing => v.flatMap(light => v.map(date => ({ thing, light, date }))));
const pictures = [], answers = [];
for (const p of [0, 1, 2]) states.forEach((s, i) => { if (i % 7 === p) pictures.push([p, s, Array.from(m.compose(p, s), x => Math.round(x * 1e4) / 1e4)]); answers.push([p, s, m.answer('scanned', p, s), m.answer('both', p, s)]); });
const seams = [0, 1].flatMap(l => [0, 1].flatMap(e => [0, 2, 4, 6].flatMap(g => [0, 1, 2, 3, 4, 5].map(p => [l, e, g, p, m.seamOrder(p, l, e, g)]))));
const paints = Array.from({ length: 21 }, (_, i) => [i / 20, m.paints(i / 20)]);
console.log(JSON.stringify({ pictures, answers, seams, paints, orders: m.ORDERS.length, stored: Object.values(ANSWERS).map(a => a.map(r => r.length)), bitmap: m.picture(m.compose(0, states[31])) }));
