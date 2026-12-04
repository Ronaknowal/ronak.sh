// node practice-leak-check.mjs : practice answers and setups against the lesson body, figure and lab source,
// programme output and every reachable lab state. Run from the repository root.
import fs from 'fs';
import { categoricalCoTraining, coTrainingRows, graphDefault, propagateGraph, prototypeTraining } from '../../../../src/learn/data/semi-supervised-models.js';

const root = new URL('../../../../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');
const topic = read('src/learn/data/topics/semi-supervised-learning-label-propagation-self-training-co-training.jsx');
const [body] = topic.split('9. Practice: produce a decision');
const other = ['SemiSupervisedFigures.jsx', 'SemiSupervisedLabs.jsx', 'SemiSupervisedIntuition.jsx', 'SemiSupervisedShared.jsx']
  .map(f => read(`src/learn/components/lesson-labs/${f}`)).join('\n') + read('src/learn/data/semi-supervised-examples.js');
const haystack = body + other;

// Distinctive answer values and setup phrases of each task.
const probes = {
  A: ['4/9', '5/9', '4/7', '13/21', 'P–X', 'Y–P', 'three anchors', '0.444', '0.619'],
  B: [/star/, '√3', '1.732', '0.577', 'L3', 'transition matrix because it is symmetric'],
  C: ['-0.25', '−0.25', '[-4.5', '(-3.5,0)', '1.5,6.5', '(-4+3.5)'],
  D: ['violet/triangle', /violet(?! diamond)/],
  E: ['support-ticket', '120, 80, 30', '1.7%', '7.5%', '24/240', '70%'],
  F: ['sentiment', '2,000 reviews', '320 labels', '12 graph settings', '“needs only 20 labels”'],
  G: ['−1.4189', '-1.4189', '−3.6096', '0.2420', '0.02706', 'unit-variance Gaussian'],
};
const textHits = Object.fromEntries(Object.entries(probes).map(([task, list]) => [task, list.filter(p => (p instanceof RegExp ? p.test(haystack) : haystack.includes(p))).map(String)]));

// Reachable lab states.
// Graph lab: four nodes A..D, A = 0 and D = 1, edges A–B, B–C, C–D, B–D each 0..3, hard or soft.
const ends = [[0, 1], [1, 2], [2, 3], [1, 3]];
const graphStates = [];
for (let code = 0; code < 256; code++) {
  const w = [0, 1, 2, 3].map(k => (code >> (2 * k)) & 3);
  for (const mode of ['hard', 'soft']) {
    const r = propagateGraph({ nodes: graphDefault.nodes, edges: ends.map((e, k) => [...e, w[k]]).filter(e => e[2] > 0) }, mode, 0.8);
    graphStates.push({ w, mode, scores: r.scores });
  }
}
const near = (a, b) => a !== null && Math.abs(a - b) < 5e-4;
// Task A has five nodes, three anchors and a cycle; no four-node state can reproduce it. Report any state whose
// two unknown scores equal the task's answer pairs anyway.
const graphReach = graphStates.filter(s => [[4 / 9, 5 / 9], [4 / 7, 13 / 21]].some(([x, y]) => (near(s.scores[1], x) && near(s.scores[2], y)) || (near(s.scores[2], x) && near(s.scores[1], y))))
  .map(s => `${s.mode} ${s.w.join('')}`);

// Self-training lab: observed -2 and 2, pool -1, 0, 1 and one movable point in [-3, 10] by 0.25.
const selfReach = [];
for (let u = -3; u <= 10 + 1e-9; u += 0.25) {
  const m = prototypeTraining({ observed: [{ x: -2, label: 0 }, { x: 2, label: 1 }], pool: [-1, 0, 1, u], threshold: 0.8, query: 1.25 });
  for (const h of m.history) {
    // Task C's first batch gives prototypes -4 and 3.5 from a start at -3.5 and 2.5; report any lab state
    // that starts or ends on the same pair of prototypes.
    const same = (m) => Math.abs(m[0] + 4) < 1e-9 && Math.abs(m[1] - 3.5) < 1e-9;
    const start = (m) => Math.abs(m[0] + 3.5) < 1e-9 && Math.abs(m[1] - 2.5) < 1e-9;
    if (same(h.after) || start(h.before)) selfReach.push(`u=${u} round ${h.round}`);
  }
}
// Co-training lab: fixed rows only; task D replaces row 2 with violet/triangle.
const coRows = coTrainingRows.map(r => r.views.join('/'));
const coReach = coRows.includes('violet/triangle') ? ['violet/triangle row present'] : [];
const co = categoricalCoTraining(coTrainingRows);

const result = { textHits, graphStates: graphStates.length, graphReach, selfStates: 53, selfReach, coRows, coRounds: co.history.length, coReach };
result.pass = Object.values(textHits).every(h => h.length === 0) && !graphReach.length && !selfReach.length && !coReach.length;
console.log(JSON.stringify(result, null, 1));
