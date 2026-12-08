// Practice leak check for Dynamic Tokenization.
// Recomputes every practice answer from the browser model, then enumerates every reachable
// lab state (each control at every step, combined) and lists any practice quantity a lab prints.
// Run from the repository root: node docs/teaching/skill-conformance-review/dynamic-tokenization-adat-boundlessbpe-litetoken/practice-leak-check.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as m from '../../../../src/learn/data/dynamic-tokenization-models.js';

const fmt = (v, d = 4) => Number(v.toFixed(d)).toString();
const near = (a, b, name) => assert.ok(Math.abs(a - b) < 5e-5, `${name}: ${a} vs ${b}`);

// ---- Recompute practice answers -------------------------------------------------
// P1: rank replay and IoS
const p1 = m.rankedTrace('cde', [
  { rank: 0, kind: 'regular', left: 'c', right: 'd' }, { rank: 1, kind: 'delete', left: 'cd' },
  { rank: 2, kind: 'regular', left: 'd', right: 'e' }]);
assert.deepEqual(p1.groups.flat(), ['c', 'de'], 'P1 cde');
const p1ios = m.mergeCompetition(1, 0, 281, 300, 390, .9);
assert.ok(p1ios.deleteLeft && !p1ios.deleteRight, 'P1 deletion');
near(p1ios.leftIoS, .9367, 'P1 IoS u'); near(p1ios.rightIoS, .7205, 'P1 IoS v');
// P2: independent path enumeration on aab
const dict = { a: .25, b: .1, aa: .25, ab: .34, aab: .06 };
const paths = s => !s ? [[]] : Object.keys(dict).filter(v => s.startsWith(v)).flatMap(v => paths(s.slice(v.length)).map(t => [v, ...t]));
const weight = z => z.reduce((p, v) => p * dict[v], 1);
const all = paths('aab'), Z = all.reduce((s, z) => s + weight(z), 0);
near(Z, .17625, 'P2 Z');
const best = all.reduce((a, b) => weight(b) > weight(a) ? b : a);
assert.deepEqual(best, ['a', 'ab'], 'P2 best'); near(weight(best) / Z, .4823, 'P2 posterior');
const fewest = all.reduce((a, b) => b.length < a.length ? b : a); assert.deepEqual(fewest, ['aab'], 'P2 fewest');
const noAb = all.filter(z => !z.includes('ab')).reduce((s, z) => s + weight(z), 0);
near(noAb, .09125, 'P2 without ab'); near(Math.log(Z / noAb), .6583, 'P2 cost');
// P3
const a3 = m.adaptivePriority(18, 27, 0, .8), b3 = m.adaptivePriority(9, 27, 0, .8);
near(a3.score, 5.4018, 'P3 A'); near(b3.score, 2.7009, 'P3 B'); near(a3.mean, 1.5, 'P3 mean A'); near(b3.mean, 3, 'P3 mean B');
near(.8 * 3 + 5, 7.4, 'P3 momentum'); near(a3.score / 4, 1.3505, 'P3 lambda A'); near(b3.score / 4, .6752, 'P3 lambda B');
// P4
const d4 = m.residueDecision(7, 68, [2, 1, 1], [3, 1]);
near(d4.ratio, .0933, 'P4 R'); near(d4.leftEntropy, 1.5, 'P4 HL'); near(d4.rightEntropy, .8113, 'P4 HR'); assert.ok(d4.excluded);
const d4b = m.residueDecision(7, 68, [2, 1, 1], [1, 1, 1, 1]); near(d4b.minimum, 1.5, 'P4 S boundary'); assert.ok(d4b.excluded);
const UNFOLD = [['u', 'n'], ['f', 'o'], ['l', 'd'], ['fo', 'ld'], ['fold', 's'], ['un', 'fo'], ['unfo', 'ld']].map(([left, right], rank) => ({ rank, left, right }));
const clean = excluded => {
  const original = m.bpeTrees('unfolds', UNFOLD), split = original.flatMap(n => m.splitTree(n, excluded));
  return [original, split, m.bpeTrees(split, UNFOLD, excluded)].map(nodes => nodes.map(n => n.piece));
};
assert.deepEqual(clean(['folds', 'fold']), [['un', 'folds'], ['un', 'fo', 'ld', 's'], ['unfold', 's']], 'P4 both');
assert.deepEqual(clean(['folds']), [['un', 'folds'], ['un', 'fold', 's'], ['un', 'fold', 's']], 'P4 outer');
// P5
const keep = [1, 4, 6, 7]; assert.deepEqual([6, 1, 7, 4].map(id => keep.indexOf(id)), [2, 0, 3, 1], 'P5 map');
assert.equal(2 * 8 * 6 + 8, 104); assert.equal(2 * 4 * 6 + 4, 52);
// P6
const t3 = m.tokenMetrics(37, 26, 5), t7 = m.tokenMetrics(37, 26, 11);
near(t3.perplexity, 181.2722, 'P6 T5'); near(t7.perplexity, 10.6295, 'P6 T11'); near(t3.bitsPerByte, 1.0138, 'P6 bpb');

// ---- Distinctive practice quantities (simple values such as 1.5 or 3 are given in the tasks) ----
const answers = {
  P1: [281 / 300, 281 / 390, 19], P2: [Z, weight(best) / Z, noAb, Math.log(Z / noAb), .00625, .085],
  P3: [a3.score, b3.score, 7.4, a3.score / 4, b3.score / 4, Math.log(28)],
  P4: [7 / 75, d4.rightEntropy], P5: [104, 52], P6: [t3.perplexity, t7.perplexity, t3.bitsPerByte, 26 / 5, 26 / 11],
};

// ---- Every reachable printed number in every lab, at the precision each lab prints ----
const printed = new Map();
let lab = '';
const add = (v, d = 4) => { if (v === null || v === undefined || !Number.isFinite(v)) return; const k = `${d}:${fmt(v, d)}`; if (!printed.has(k)) printed.set(k, new Set()); printed.get(k).add(lab); };
const range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(6));
lab = 'competition/deletion';
range(0, 30, 1).forEach(v => add(v));
for (const pair of range(0, 100, 1)) { add(pair); add(pair / 100); add(pair / 120); add(100 - pair); add(120 - pair); }
range(0, 1, .05).forEach(v => add(v));
lab = 'lattice';
for (const text of ['abab', 'aba', 'ab', '']) for (const ab of range(.01, .8, .01)) for (const excluded of [[], ['a', 'ab', 'aba', 'abab']]) {
  const w = [...m.LATTICE_WEIGHTS]; w[2] = ab; const l = m.unigramLattice(text, w, excluded);
  l.edges.flat().forEach(e => add(e.probability, 3)); l.paths.forEach(p => { add(p.weight, 6); add(p.posterior, 4); });
  add(l.marginal, 6); if (l.covered) add(l.expected.ab ?? 0, 4); add(ab, 2);
}
lab = 'dynamic-programme figure';
{ const l = m.unigramLattice('abab'), n = 4;
  l.forward.forEach(v => { add(v); add(Math.exp(v), 3); }); l.backward.forEach(v => { add(v); add(Math.exp(v), 3); });
  l.viterbi.forEach(v => { add(-v); add(Math.exp(v), 3); });
  l.edges.flat().forEach(e => { const u = Math.exp(l.forward[e.start] + e.log + l.backward[e.end] - l.forward[n]); add(u, 3); add(u); add(e.log); add(e.probability, 3); });
  add(l.expected.ab); }
lab = 'loss';
for (const p of range(0, 1, .05)) for (const c of range(0, 8, 1)) { const s = m.lossStatistics(p, c); add(s.one); add(s.sum); add(s.mean); add(p); add(1 - p); }
lab = 'priority';
for (const c of range(0, 12, 1)) for (const s of range(0, 24, .5)) for (const beta of range(0, .95, .05)) {
  const r = m.adaptivePriority(c, s, 4, beta), o = m.adaptivePriority(2, 8, 0, beta); add(r.score); add(r.mean); add(r.momentum); add(beta * 4); add(beta); add(o.score); add(o.momentum); add(o.mean);
}
lab = 'residue/entropy';
for (const f1 of range(0, 16, 1)) for (const f2 of range(0, 40, 1)) add(m.residueDecision(f1, f2, [1, 1], [2]).ratio);
for (const c of [[4, 0, 0, 0], [2, 2, 0, 0], [1, 1, 1, 1]]) add(m.entropyBits(c));
range(0, 1, .025).forEach(v => add(v)); range(0, 2.5, .1).forEach(v => add(v));
lab = 'rows';
for (let mask = 0; mask < 16; mask++) for (const tied of [false, true]) {
  const ids = [0, ...[1, 2, 3, 4].filter((_, i) => mask & (1 << i))]; const r = m.compactModel(ids, tied);
  [...r.selected, ...r.bias, ...r.probabilities, ...r.compacted, r.parametersBefore, r.parametersAfter].forEach(v => add(v));
}
lab = 'prefix';
for (const second of range(0, 4, 1)) { const r = m.prefixState([0, 2, 4], [0, second, 4]); [...r.old, ...r.next].forEach(s => [...s.key, ...s.value].forEach(v => add(v))); }
lab = 'metrics';
for (const B of range(0, 16, 1)) for (const L of range(0, 8, .5)) for (const T of range(0, 8, 1)) { const r = m.tokenMetrics(B, L, T), b = m.tokenMetrics(B, L, 2); add(r.perplexity); add(r.bitsPerByte); add(b.perplexity); add(b.bitsPerByte); }
lab = 'budget';
for (const k of range(0, 6, 1)) for (const d of range(2, 8, 1)) for (const tied of [false, true]) add(m.rowBudget(k, d, 8, 5, tied).parameters);
lab = 'measured study in labs';
const study = JSON.parse(fs.readFileSync('public/learn/examples/dynamic-tokenization/measured-study.json', 'utf8'));
study.adaptive.rounds.forEach(r => { add(r.vocab_before); add(r.test.bits_per_byte); add(r.test.targets_including_eos); });
add(study.libraries.bytelevel_bpe.test.tokens); add(study.libraries.sentencepiece_unigram.test.tokens);

// ---- Report ---------------------------------------------------------------------
const hits = [];
for (const [task, values] of Object.entries(answers)) for (const v of values) for (const d of [3, 4, 6]) { const k = `${d}:${fmt(v, d)}`; if (printed.has(k)) hits.push(`${task}: ${fmt(v, d)} at ${d} decimals [${[...printed.get(k)].join(', ')}]`); }
// Setup and answer phrases against the lesson body, drawings, labs and program sources (practice section excluded)
const sources = ['src/learn/data/topics/dynamic-tokenization.jsx', 'src/learn/components/lesson-labs/DynamicTokenizationFlow.jsx',
  ...fs.readdirSync('public/learn/examples/dynamic-tokenization').filter(f => f.endsWith('.py')).map(f => `public/learn/examples/dynamic-tokenization/${f}`)];
const body = sources.map(f => { let s = fs.readFileSync(f, 'utf8'); if (f.endsWith('topics/dynamic-tokenization.jsx')) s = s.slice(0, s.indexOf('data-lesson-ending="practice"')); return s; }).join('\n');
const phrases = ['unfold', 'Rain', 'cde', '281', '390', 'aab', '.17625', '.4823', '.6583', '.09125', '5.4018', '2.7009', '7.4', '1.3505', '.0933', '.8113', '7/75', '[1,4,6,7]', '[2,0,3,1]', '[2,5,1,3]', '104', '181.27', '10.63', '1.0138', '26/5', '26/11'];
const phraseHits = phrases.filter(p => body.includes(p));
console.log(JSON.stringify({ answersRecomputed: true, printedValues: printed.size, numericHits: hits, phraseHitsOutsidePractice: phraseHits }, null, 1));
