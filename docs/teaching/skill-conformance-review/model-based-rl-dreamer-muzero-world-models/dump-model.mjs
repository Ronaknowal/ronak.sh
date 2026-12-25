// Prints every lab state of model-based-rl-model.js as JSON, for check_model.py.
import { pathToFileURL } from 'node:url';
const m = await import(pathToFileURL('src/learn/data/model-based-rl-model.js'));
const out = { night: [], drift: [], line: [], places: [], evening: m.EVENING, uniform: [] };
for (const d of [1, 2, 3, 4, 5, 6]) for (const k of ['notebook', 'pile']) for (let n = 0; n <= 3000; n += 100) { const x = m.night(k, n, d); out.night.push([d, k, n, x.known, x.reached, x.reached ? x.moves : -1, x.V[m.S]]); }
for (let p = 50; p <= 120; p += 5) for (let e = 0; e <= 30; e++) out.drift.push([p / 100, e / 100, ...[5, 10, 30].map(k => m.drift(p / 100, e / 100)[k])]);
for (const k of Object.keys(m.FALSE_LINES)) for (const f of [false, true]) { const x = m.falseLine(k, f); out.line.push([k, f, x.promised, x.received, x.moves, x.pushes, x.reached]); }
for (const goal of [40, 37]) for (let s = 0; s <= 100; s += 2.5) { const x = m.otherGoal(s / 100, goal); out.places.push([goal, s / 100, x.wrong, x.promised, x.best, x.received, x.reached ? x.moves : -1]); }
console.log(JSON.stringify(out));
