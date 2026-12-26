// node check_labs.mjs : what the page's own arithmetic computes, for check_claims.py. Prints JSON, writes nothing.
import * as m from '../../../../src/learn/data/fm-fewshot-model.js';
import * as data from '../../../../src/learn/data/fm-fewshot-results.js';
const changed = (from, to) => m.NOTES.filter(n => m.applyRule(from, n) !== m.applyRule(to, n)).length;
const lab = count => { const t = m.tiedOn(m.labelled(count)); return { count, bothAnswers: new Set(m.labelled(count).map(n => n.answer)).size === 2, tied: t.tied.length, best: t.best, lowest: Math.min(...t.worldOfTied), highest: Math.max(...t.worldOfTied), believedOnLabels: m.score(m.BELIEVED, m.labelled(count)), policyOnLabels: m.score(m.POLICY, m.labelled(count)) }; };
process.stdout.write(JSON.stringify({
  notes: m.NOTES.length, repairShare: m.NOTES.filter(n => n.answer).length / m.NOTES.length,
  written: m.WRITTEN.length, different: m.DIFFERENT.length, scores: m.DIFFERENT_SCORES,
  writtenWithoutLabels: Object.fromEntries(m.WRITTEN_WITHOUT_LABELS.map(([name, , v]) => [name, v])),
  believed: m.score(m.BELIEVED), policy: m.score(m.POLICY),
  labs: [lab(4), lab(20)],
  // practice 4: how many of the 432 notes change their answer when one condition of the believed rule is moved
  practice4: {
    cosmeticToIfPower: changed(m.BELIEVED, [1, 0, 1, 2]), cosmeticToPowerOrGarden: changed(m.BELIEVED, [1, 0, 1, 3]), cosmeticToAlways: changed(m.BELIEVED, [1, 0, 1, 1]),
    bodyToIfPower: changed(m.BELIEVED, [1, 0, 2, 0]), bodyToNever: changed(m.BELIEVED, [1, 0, 0, 0]),
    // a dusty sander (powered, plain: tool 6; cosmetic fault 18) and cracked loppers (hand, bladed: tool 13; body fault 12) under the changed rule
    sanderDusty: m.applyRule([1, 0, 2, 2], m.NOTES.find(n => n.tool === 6 && n.fault === 18)), loppersCracked: m.applyRule([1, 0, 2, 2], m.NOTES.find(n => n.tool === 13 && n.fault === 12)),
    sanderDustyBelieved: m.applyRule(m.BELIEVED, m.NOTES.find(n => n.tool === 6 && n.fault === 18)), loppersCrackedBelieved: m.applyRule(m.BELIEVED, m.NOTES.find(n => n.tool === 13 && n.fault === 12)),
  },
  // practice 2
  practice2: { line: 48 + 1, added: 3 * 3 * (60 + 60), share: 3 * 3 * 120 / 60000, timesTheLine: 3 * 3 * 120 / 49 },
  resultsKeys: Object.keys(data),
}));
