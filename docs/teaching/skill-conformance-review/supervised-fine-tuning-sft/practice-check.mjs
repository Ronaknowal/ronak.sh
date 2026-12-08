// Recomputes the revised practice answers (A, C, D, G, K, M) and checks that the lesson
// source outside section 13 and the lab components do not print them.
// Run from the repository root: node docs/teaching/skill-conformance-review/supervised-fine-tuning-sft/practice-check.mjs
import { readFileSync } from 'node:fs';
import { contextTrace, packGraph, zeros, sum, capstone } from '../../../../src/learn/data/sft-models.js';

const close = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const fails = [];
const check = (name, ok) => { console.log(ok ? 'ok  ' : 'FAIL', name); if (!ok) fails.push(name); };

// A: uniform loss over 50,304 output entries
check('A log 50304 = 10.825840', close(Math.log(50304), 10.825839875788878));

// C: [BOS, system, user, q, assistant, not, quite, sure, EOS]
const c = ['BOS', 'system', 'user', 'q', 'assistant', 'not', 'quite', 'sure', 'EOS'];
const cLabels = c.map((t, j) => j >= 5 ? t : -100);
const cRows = cLabels.flatMap((t, j) => t !== -100 ? [j - 1] : []);
check('C logit rows 4..7, four targets', cRows.join() === '4,5,6,7');

// D
const d = [.83, .61, .47, .31].map(p => -Math.log(p));
check('D mean .651708', close(sum(d) / 4, .651708, 5e-7));
check('D EOS alone 1.171183', close(d[3], 1.171183, 5e-7));

// G: every assistant span owns content and its EOS
const spans = [[7, 9], [14, 16], [20, 23]];
const every = spans.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i));
check('G every-assistant 7 positions', every.join() === '7,8,14,15,20,21,22');
check('G last-assistant 3 positions', [20, 21, 22].length === 3);
check('G substring loader adds 11,12 -> 9', [...every, 11, 12].length === 9);

// K
check('K assistant-only 10, full text 34', 3 + 4 + 3 === 10 && (12 - 1) + (10 - 1) + (15 - 1) === 34);

// M: three records, 9-token vocabulary, zero 9x9 head, W[user, yes]
const records = [[0, 1, 2, 3, 5, 8], [0, 1, 2, 3, 4, 8], [0, 1, 2, 3, 6, 4, 8]];
const ids = records.flat();
const labels = records.flatMap(r => r.map((id, j) => j >= 4 ? id : -100));
const visible = packGraph(records.map(r => r.length));
const embedding = Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 }, (_, j) => Number(i === j)));
const t = contextTrace({ ids, labels, embedding, head: zeros(9, 9), visible });
check('M 70 edges', sum(visible.flat().map(Number)) === 70);
check('M 7 targets', t.count === 7);
check('M initial NLL log 9', close(t.loss, Math.log(9)));
check('M dW[user,yes] = -38/945', close(t.dhead[1][4], -38 / 945));
check('M update 19/4725', close(t.updated.head[1][4], 19 / 4725));

// The capstone lab only reaches two records over a 7-token vocabulary.
for (const long of [false, true]) for (const eos of [false, true]) {
  const lab = capstone(long, eos);
  check(`lab state long=${long} eos=${eos} differs from M`, lab.records.length === 2 && lab.dhead.length === 7);
}

// S06 loss calculator: answer/EOS probabilities on a .05 grid from .05 to 1.
const grid = Array.from({ length: 20 }, (_, i) => +(0.05 + 0.05 * i).toFixed(2));
const printed = new Set();
for (const a of grid) for (const e of grid) {
  const terms = [-Math.log(a), -Math.log(e)];
  [terms[0], terms[1], terms[0] + terms[1], (terms[0] + terms[1]) / 2].forEach(v => printed.add(v.toFixed(6)));
}
for (const [name, v] of [['log 9', Math.log(9)], ['D mean', sum(d) / 4], ['D sum', sum(d)], ...d.map((x, i) => [`D term ${i}`, x])])
  check(`S06 cannot print ${name}`, !printed.has(v.toFixed(6)));

// Leak scan of source text outside the practice section and of every lab component.
const topic = readFileSync('src/learn/data/topics/supervised-fine-tuning.jsx', 'utf8');
const start = topic.indexOf('13. Independent practice');
const end = topic.indexOf('data-lesson-ending="takeaways"');
const body = topic.slice(0, start) + topic.slice(end);
const labs = ['SftFoundations', 'SftBatching', 'SftStudy', 'SftFlowShared'].map(n => readFileSync(`src/learn/components/lesson-labs/${n}.jsx`, 'utf8')).join('\n');
const terms = ['10.82', 'not, quite', 'quite, sure', '.651708', '1.171183', '2.606831', '.186330', '.494296', '.755023', '7, 8, 14', '20, 21, 22', '34 targets', '11+9+14', '38/945', '0.0402', '.0402', '19/4725', '70 allowed', '2.197', 'log 9', '1/63', '8/63', 'maybe', 'unsure'];
for (const term of terms) check(`no "${term}" outside practice`, !body.includes(term) && !labs.includes(term));
if (fails.length) { console.log(fails.length, 'failures'); process.exit(1); }
console.log('all practice checks passed');
