// Practice-leak check for the imbalanced-learning lesson.
// Run from the repository root: node docs/teaching/skill-conformance-review/imbalanced-learning-smote-cost-sensitive-learning/practice-leak-check.mjs
// 1. Every practice setup and answer phrase must be absent from the lesson body before the practice section
//    (prose, captions, figure source, lab source).
// 2. No reachable lab state reproduces a practice answer: each lab's full control range is enumerated.
import { readFileSync } from 'node:fs';
import { actionRisks, fixtures, smoteConstruction, weightedOptimum } from '../../../../src/learn/data/imbalance-models.js';

const topic = readFileSync('src/learn/data/topics/imbalanced-learning-smote-cost-sensitive-learning.jsx', 'utf8');
const labs = readFileSync('src/learn/components/lesson-labs/ImbalanceLabs.jsx', 'utf8');
const figures = readFileSync('src/learn/components/lesson-labs/ImbalanceFigures.jsx', 'utf8');
const practiceStart = topic.indexOf('data-lesson-ending="practice"');
// The rendered lesson body: the JSX before the practice section (the operand constants above it are not rendered).
const body = topic.slice(topic.indexOf('content: () =>'), practiceStart) + labs + figures;
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const phrases = [
  // 2: fraud desk tie
  '.92, .75', 'fraud desk', 'T1', '2/3 from its top two',
  // 3: machining costs
  'machining', 'Pulling a good part', '3/8', 'p=.3',
  // 4: churn weights
  'churn', '9/23', '2/5',
  // 5: four-point fold
  '(1,-2)', '(5,0)', '(1.5,3)', '(-4,4)', '1.375',
  // 6: news tags
  'finance', 'politics', '10/48',
  // 7: fraud table
  'card issuer', 'Plain logistic', '2,000 transactions', 'cost20',
  // 8, 9: unchanged deeper tasks
  '4/53', '4/49', '960',
];
for (const phrase of phrases) {
  check(!body.includes(phrase), `practice phrase "${phrase}" appears before the practice section`);
}

// Cost lab: c_FP fixed at 1, c_FN an integer 0..30, p on a 0.01 grid.
const practiceCost = actionRisks(0.3, 3, 5);
for (let costFN = 0; costFN <= 30; costFN += 1) {
  const cutoff = actionRisks(0.3, 1, costFN).cutoff;
  check(Math.abs(cutoff - practiceCost.cutoff) > 1e-9, `cost lab reaches the practice 3 cutoff at c_FN=${costFN}`);
  check(Math.abs(costFN - 5 / 3) > 1e-9, 'cost lab reaches the practice 3 cost ratio');
}

// Weighted lab: w- fixed at 1, w+ an integer 1..20, p on a 0.01 grid from .01 to .99.
const practiceWeighted = weightedOptimum(0.3, 3, 2);
for (let w = 1; w <= 20; w += 1) {
  check(Math.abs(1 / (1 + w) - practiceWeighted.equivalentProbabilityCutoff) > 1e-9, `weighted lab reaches the practice 4 cutoff at w+=${w}`);
  for (let k = 1; k <= 99; k += 1) {
    const q = weightedOptimum(k / 100, w, 1).optimum;
    check(Math.abs(q - practiceWeighted.optimum) > 5e-5, `weighted lab reaches q*=${q} (practice 4) at p=${k / 100}, w+=${w}`);
  }
}

// SMOTE lab: the fixed cloud, every anchor, both divisors, u on a 0.05 grid.
for (const anchorId of ['A', 'B', 'C']) {
  for (const scaleY of [1, 10]) {
    for (let k = 0; k <= 20; k += 1) {
      const g = smoteConstruction({ points: fixtures.cloud, anchorId, k: 1, neighbourRank: 0, fraction: k / 20, scaleX: 1, scaleY }).generated;
      for (const [x, y] of [[4, -0.5], [1.375, 1.75]]) {
        check(Math.hypot(g.x - x, g.y - y) > 1e-9, `SMOTE lab reaches the practice 5 point (${x}, ${y})`);
      }
    }
  }
}

// Score-queue lab: three fixed records; practice 2 needs five records with a three-way tie.
check(fixtures.queue.length === 3, 'score-queue lab records changed');

// Presets: no lab offers a "Practice N" setup.
check(!/Practice \d/.test(labs), 'a lab still offers a Practice preset');

console.log(failures.length === 0 ? 'practice leak check: pass' : `practice leak check: ${failures.length} failures`);
failures.forEach(message => console.log('  ' + message));
process.exitCode = failures.length ? 1 : 0;
