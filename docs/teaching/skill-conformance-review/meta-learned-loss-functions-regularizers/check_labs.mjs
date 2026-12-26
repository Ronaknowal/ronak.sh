// node check_labs.mjs : what the page's model computes, for check_claims.py
import * as m from '../../../../src/learn/data/learned-loss-model.js'; import data from '../../../../src/learn/data/learned-loss-results.js';
const rests = Object.keys(m.PULLS).map(k => [k, data.dials[k][0], data.lab.trips.slice(0, 40).map(y => { const d = data.dials[k][0]; return m.rest(m.PULLS[k](d.slice(1)), y, Math.exp(d[0])); })]);
const costs = data.lab.who.slice(0, 40).map(w => [w, m.cost(w[0] + 3, w)]);
const steps = [[1, 1, 24], [1.45, 0.85, 24], [2, 0.5, 20], [0, 3, 16]].map(a => [a, m.oneStep(...a)]);
const ridges = Object.entries(data.strengths.rules).flatMap(([n, q]) => Object.entries(q).map(([k, r]) => [n, k, r, data.strengths.X.map((X, i) => m.ridge(X, data.strengths.y[i], r.strength, r.centre))]));
const averages = ['squared', 'judged', 'free loss'].map(k => { const d = data.dials[k][0]; return [k, m.average(m.PULLS[k](d.slice(1)), Math.exp(d[0]))]; });
process.stdout.write(JSON.stringify({ rests, costs, steps, ridges, averages, data }));
