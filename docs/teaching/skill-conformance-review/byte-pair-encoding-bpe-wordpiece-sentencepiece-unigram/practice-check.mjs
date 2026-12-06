// Recomputes the self-check answers and confirms the labs cannot print their setups.
// Run from the repository root: node docs/teaching/skill-conformance-review/byte-pair-encoding-bpe-wordpiece-sentencepiece-unigram/practice-check.mjs
import { readFileSync } from "node:fs";
import { corpusCounts, trainBpe, encodeBpe, wordPieceTrace, validWordPiecePath, unigramPaths } from "../../../../src/learn/data/subword-tokenization-models.js";

const results = {};
const fail = message => { throw new Error(message); };

// Practice 1: aaaaa x120, aac x75, two merges.
const p1 = trainBpe({ aaaaa: 120, aac: 75 }, 2);
const s0 = p1.states[0], s1 = p1.states[1], s2 = p1.states[2];
results.p1 = {
  initial: s0.totalSymbols,
  merge1: p1.merges[0], count1: s1.selectedCount, replacements1: s0.totalSymbols - s1.totalSymbols, total1: s1.totalSymbols,
  candidatesAfter1: s1.pairs.map(row => [row.pair.join("+"), row.count]),
  merge2: p1.merges[1], count2: s2.selectedCount, replacements2: s1.totalSymbols - s2.totalSymbols, total2: s2.totalSymbols,
  rows: s2.words.map(row => [row.word, row.tokens.join("|")]),
};
if (results.p1.count1 !== 555 || results.p1.replacements1 !== 315 || results.p1.total1 !== 705) fail("p1 merge 1");
if (results.p1.merge2.join("+") !== "a+</w>" || results.p1.total2 !== 585) fail("p1 merge 2");
// The lab corpus box rejects more than 600 characters; one aaaaa x120 alone needs 719.
const typed = Array(120).fill("aaaaa").concat(Array(75).fill("aac")).join(" ");
let rejected = false;
try { corpusCounts(typed); } catch { rejected = true; }
if (!rejected) fail("p1 corpus is reachable in the lab");
results.p1.typedCharacters = [...typed].length;

// Practice 2: unread with un, unr, ##r, ##re, ##e, ##ea, ##ad.
const vocab2 = ["un", "unr", "##r", "##re", "##e", "##ea", "##ad"];
const trace = wordPieceTrace("unread", vocab2);
const labPath = validWordPiecePath("unread", vocab2);
const probabilities = { un: .3, unr: .25, "##r": .3, "##re": .1, "##e": .4, "##ea": .3, "##ad": .5 };
const chars = [..."unread"];
const paths = [];
(function walk(start, path) {
  if (start === chars.length) { paths.push(path); return; }
  for (let end = start + 1; end <= chars.length; end += 1) {
    const token = (start ? "##" : "") + chars.slice(start, end).join("");
    if (vocab2.includes(token)) walk(end, [...path, token]);
  }
})(0, []);
const scored = paths.map(path => [path.join("|"), +path.reduce((p, t) => p * probabilities[t], 1).toFixed(6)]);
results.p2 = { greedySteps: trace.steps.map(step => step.selected), output: trace.tokens, labShowsOnePath: labPath, paths: scored };
if (!trace.failed || trace.steps.length !== 3) fail("p2 greedy should fail at the third step");
if (paths.length !== 3) fail("p2 path count");
const best = scored.reduce((a, b) => (b[1] > a[1] ? b : a));
if (best[0] !== "unr|##e|##ad" || best[1] !== 0.05) fail("p2 best path");

// Practice 3: p(a)=.5, p(b)=.3, p(ab)=.2 (unequal a and b; the lab ties p(a)=p(b)).
const pa = .5, pb = .3, pab = .2;
const split = pa * pb, mass = split + pab;
const post = { whole: pab / mass, split: split / mass };
const expected = { ab: post.whole, a: post.split, b: post.split };
const total = expected.ab + expected.a + expected.b;
results.p3 = { split, mass, post, expected, total, update: { ab: expected.ab / total, a: expected.a / total, b: expected.b / total } };
const close = (x, y) => Math.abs(x - y) < 1e-12;
if (!close(post.whole, 4 / 7) || !close(total, 10 / 7) || !close(results.p3.update.ab, .4) || !close(results.p3.update.a, .3)) fail("p3");
// Every lab state has p(a)=p(b); scan the slider for any state printing 4/7 or 3/7.
for (let percent = 1; percent <= 99; percent += 1) {
  const m = unigramPaths(percent / 100, true);
  if (close(m.wholePosterior, 4 / 7) || close(m.splitPosterior, 3 / 7)) fail(`p3 reachable at ${percent}%`);
}

// Practice 4: ranks b+c, a+b, c+d on abcd.
const ranked = encodeBpe("abcd", [["b", "c"], ["a", "b"], ["c", "d"]]);
results.p4 = { rankOrder: ranked };
if (ranked.join("|") !== "a|bc|d|</w>") fail("p4");

// Leak scan: practice setup phrases must not appear in the body or lab sources.
const body = readFileSync("src/learn/data/topics/tokenization.jsx", "utf8");
const practiceStart = body.indexOf('data-lesson-ending="practice"');
const beforePractice = body.slice(0, practiceStart);
const sources = [beforePractice, readFileSync("src/learn/components/lesson-labs/SubwordTokenizationLabs.jsx", "utf8"), readFileSync("src/learn/components/lesson-labs/SubwordStructureFigures.jsx", "utf8")];
for (const dir of ["subword_tokenizers.py", "unigram_model.py", "tokenizer_libraries.py"]) sources.push(readFileSync(`public/learn-code/byte-pair-encoding-bpe-wordpiece-sentencepiece-unigram/${dir}`, "utf8"));
const phrases = ["aaaaa", "aac", "555", "705", "585", "unread", "unr", "##ea", "##ad", ".05", "4/7", "3/7", "10/7", "abcd", "b+c, a+b"];
results.leaks = phrases.filter(phrase => sources.some(text => text.includes(phrase)));
if (results.leaks.length) fail(`setup phrases found outside the practices: ${results.leaks.join(", ")}`);

console.log(JSON.stringify(results, null, 1));
