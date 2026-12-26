// node check_labs.mjs : what the lab model computes, for check_claims.py
import * as m from '../../../../src/learn/data/meta-overfit-model.js';
const grid = Array.from({ length: 41 }, (_, i) => -100 + 5 * i), taus = Array.from({ length: 61 }, (_, i) => i / 20);
process.stdout.write(JSON.stringify({
  exact: m.exact, truth: m.TRUTH, looksLike: m.LOOKS_LIKE,
  past: m.pastScales.map(p => [p.line, p.stored]),
  answers: Object.fromEntries(m.learners.map(k => [k, grid.map(s => m.answer(k, [s, m.TRUTH[1]]))])),
  records: Object.fromEntries(m.learners.map(k => [k, m.record(k)])),
  imagined: taus.map(t => ({ tau: t, share: m.imaginedShare(t), nothing: m.imaginedMiss(t, false), all: m.imaginedMiss(t, true) })),
  plain: [0, 0.25, 0.5, 0.75, 0.9, 1].map(s => [m.perfectPlain(s), m.bestPossible(s)]),
}));
