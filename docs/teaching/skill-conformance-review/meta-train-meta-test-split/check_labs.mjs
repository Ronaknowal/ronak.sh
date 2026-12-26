// node check_labs.mjs : values of the lab models over their controls, for check_claims.py
import * as m from '../../../../src/learn/data/meta-split-model.js';
const deals = [1, 2, 3, 4, 5].map(seed => { const deal = m.dealWriters(seed); return { deal, states: [2, 3, 7, 20].flatMap(count => [true, false].map(shared => { const past = m.pastWriters(deal, count, shared), W = m.spreadOf(past); return { count, shared, past, W, ruler: m.inverse(W), outline: m.outline(W, 12), score: m.shareRight(deal, m.inverse(W), 20000) }; })) }; });
const splits = []; for (const script of [true, false]) for (const writer of [true, false]) for (let a = 1; a <= 5; a += 1) for (let b = 1; b <= 6; b += 1) if (a + b <= 10) splits.push([script, writer, [a, b], [b > 5 ? 5 : b, a], m.countParts(script, writer, [a, b], [b > 5 ? 5 : b, a])]);
process.stdout.write(JSON.stringify({ deals, splits, habit: m.HABIT, average: [2, 3, 5, 10, 20].map(n => [n, m.averageRight(n)]) }));
