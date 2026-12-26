// node check_labs.mjs : what the page's lab models compute, for check_claims.py
import * as m from '../../../../src/learn/data/fewshot-detect-model.js';
import data from '../../../../src/learn/data/fewshot-detect-results.js';
const failures = []; for (let named = 0; named <= 4; named++) for (let empties = 0; empties <= 6; empties++) failures.push([named, empties, m.failuresAp(named, empties), m.failuresAp(named, empties, 4, 101)]);
const one = { right: true }, zero = { right: false };
const hand = { P: m.averagePrecision([{ score: 0.9, ...one }, { score: 0.8, ...one }], 4), R: m.averagePrecision([0.99, 0.98, 0.97, 0.96].map(s => ({ score: s, ...zero })).concat([0.9, 0.8, 0.7, 0.6].map(s => ({ score: s, ...one }))), 4),
  tiesWrongFirst: m.averagePrecision([zero, zero, zero, zero, one, one, one, one].map(d => ({ score: 0.5, ...d })), 4), tiesRightFirst: m.averagePrecision([one, one, one, one, zero, zero, zero, zero].map(d => ({ score: 0.5, ...d })), 4),
  practice1: m.averagePrecision([[0.95, 0], [0.9, 1], [0.8, 1], [0.7, 0], [0.6, 1], [0.5, 0]].map(([score, r]) => ({ score, right: !!r })), 3) };
const proto = m.prototypes(m.maskOfPatch), query = m.labelQuery([5, 4], proto);
const draws = {}; for (const w of ['4401', '4402']) for (const [a, b] of [['all', 'nearest'], ['last', 'all'], ['templates', 'nearest']]) for (const n of [1, 3, 10]) draws[`${w}|${a}|${b}|${n}`] = m.reversedShare(data.draws[w][a], data.draws[w][b], n);
process.stdout.write(JSON.stringify({ failures, hand, proto, query, draws, series: data.draws }));
