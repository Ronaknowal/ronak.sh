/* Exact models behind the drawings and labs of
 * "Data Annotation & Labeling — Advanced Workflows".
 *
 * Probabilities that the learner can change move in steps of 1/20, so every
 * posterior is computed from whole numbers and can be written as a fraction. */

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** A fraction in lowest terms as { p, q }. */
export const reduce = (p, q) => {
  const g = gcd(p, q) || 1;
  return { p: p / g, q: q / g };
};

/* ------------------------------------------------------------ §1 · one release, three questions */

/** Six items judged by workers A, B and C ('' = no judgment from that worker). */
export const releaseItems = [
  { id: 1, votes: ['1', '1', '1'] },
  { id: 2, votes: ['1', '0', ''] },
  { id: 3, votes: ['0', '0', '0'] },
  { id: 4, votes: ['1', '1', '0'] },
  { id: 5, votes: ['0', '1', '1'] },
  { id: 6, votes: ['0', '', '0'] },
];

/** Strict majority of the submitted judgments: '1', '0' or 'tie'. */
export const majority = votes => {
  const ones = votes.filter(v => v === '1').length;
  const zeros = votes.filter(v => v === '0').length;
  return ones > zeros ? '1' : zeros > ones ? '0' : 'tie';
};

/** Items whose submitted judgments disagree go to the review queue. */
export const reviewQueue = releaseItems.filter(item => new Set(item.votes.filter(Boolean)).size > 1).map(item => item.id);
/** A random audit draw, fixed for the drawing; it ignores disagreement. */
export const auditSample = [1, 6];
/** Audit references for the sampled items. */
export const auditReference = { 1: '1', 6: '1' };
/** After review, item 2 stays unresolved; every other item is approved. */
export const approvedIds = releaseItems.map(item => item.id).filter(id => id !== 2);

/* ------------------------------------------------------------ §2 · Bayes step with worker error matrices */

/** Posterior of class 1 after each judgment. Probabilities are given in twentieths
 * (prior and each worker's sensitivity and specificity). Each worker is
 * { name, vote: '0' | '1', sens, spec, copy } with sens/spec as integers 1–19. */
export function evidenceSteps(prior20, workers) {
  // masses in units of 1/20^(k+1); all integers
  let zero = 20 - prior20, one = prior20, scale = 20;
  const stages = [{ name: 'prior', zero: zero / scale, one: one / scale }];
  for (const worker of workers) {
    const l0 = worker.vote === '1' ? 20 - worker.spec : worker.spec; // P(observed | true 0)
    const l1 = worker.vote === '1' ? worker.sens : 20 - worker.sens; // P(observed | true 1)
    zero *= l0; one *= l1; scale *= 20;
    stages.push({ ...worker, l0: l0 / 20, l1: l1 / 20, zero: zero / scale, one: one / scale });
  }
  const total = zero + one;
  return { stages, exact: total ? reduce(one, total) : null, posterior: total ? one / total : null };
}

/** The §2 example: A (sensitivity = specificity = .9) says 1, B (.6, .6) says 0. */
export const evidenceExample = [
  { name: 'A', vote: '1', sens: 18, spec: 18 },
  { name: 'B', vote: '0', sens: 12, spec: 12 },
];

/* ------------------------------------------------------------ §3 · one EM iteration on sparse triples */

/** Five annotation triples; worker V never judged task t2. */
export const emTriples = [
  { task: 't1', worker: 'W', label: 1 },
  { task: 't1', worker: 'V', label: 1 },
  { task: 't2', worker: 'W', label: 0 },
  { task: 't3', worker: 'W', label: 0 },
  { task: 't3', worker: 'V', label: 1 },
];
/** Current soft posterior P(true = 1) of each task, in hundredths. */
export const emCurrent = { t1: 75, t2: 10, t3: 60 };

/** One M-step from the current posteriors, then one E-step. Counts are in
 * hundredths so every entry and every normalised column is an exact fraction. */
export function emIteration(triples = emTriples, current = emCurrent) {
  const tasks = Object.keys(current);
  const workers = [...new Set(triples.map(t => t.worker))];
  const counts = {};
  for (const w of workers) counts[w] = [[0, 0], [0, 0]]; // [observed][true]
  const contributions = {};
  for (const w of workers) contributions[w] = [[[], []], [[], []]];
  for (const t of triples) {
    const m1 = current[t.task], m0 = 100 - m1;
    counts[t.worker][t.label][0] += m0;
    counts[t.worker][t.label][1] += m1;
    contributions[t.worker][t.label][0].push({ task: t.task, mass: m0 });
    contributions[t.worker][t.label][1].push({ task: t.task, mass: m1 });
  }
  const columns = {};
  for (const w of workers) columns[w] = [0, 1].map(c => counts[w][0][c] + counts[w][1][c]);
  // prior: mean of current posteriors, in units of 1/(100 * tasks)
  const prior1 = tasks.reduce((s, t) => s + current[t], 0);
  const prior0 = 100 * tasks.length - prior1;
  const posterior = {};
  for (const task of tasks) {
    let m0 = prior0, m1 = prior1, d0 = 100 * tasks.length, d1 = 100 * tasks.length;
    const factors = [];
    for (const t of triples.filter(x => x.task === task)) {
      const c = counts[t.worker], col = columns[t.worker];
      factors.push({ worker: t.worker, label: t.label, f0: reduce(c[t.label][0], col[0]), f1: reduce(c[t.label][1], col[1]) });
      m0 *= c[t.label][0]; d0 *= col[0];
      m1 *= c[t.label][1]; d1 *= col[1];
    }
    const v0 = m0 / d0, v1 = m1 / d1;
    const f0 = reduce(m0, d0), f1 = reduce(m1, d1);
    // f0.p / f0.q + f1.p / f1.q, then the share of class 1
    const p1Frac = reduce(f1.p * f0.q, f1.p * f0.q + f0.p * f1.q);
    posterior[task] = { factors, mass0: v0, mass1: v1, mass0Frac: f0, mass1Frac: f1, p1: v1 / (v0 + v1), p1Frac };
  }
  return { tasks, workers, counts, contributions, columns, prior: { p0: reduce(prior0, 100 * tasks.length), p1: reduce(prior1, 100 * tasks.length), value1: prior1 / (100 * tasks.length) }, posterior };
}

/* ------------------------------------------------------------ §4 · who labelled what */

/** A schematic worker–task graph: one connected block, single-judgment workers and an island. */
export const overlapGraph = {
  main: {
    tasks: ['t1', 't2', 't3', 't4'],
    shared: { w1: ['t1', 't2'], w2: ['t1', 't2', 't3'], w3: ['t2', 't3', 't4'], w4: ['t3', 't4'] },
    single: { w5: 't1', w6: 't2', w7: 't4' },
  },
  island: {
    tasks: ['t5', 't6'],
    shared: { w8: ['t5', 't6'], w9: ['t5', 't6'] },
    single: { w10: 't6' },
  },
};

/* ------------------------------------------------------------ §5 · stratified audit */

/** Constructed audit counts: 20 easy items with 2 errors; difficult items err at
 * exactly 2 in 5, so the difficult count moves in steps of 5. Shares in percent. */
export function auditEstimate(difficultSharePct, difficultAudited) {
  const easy = { audited: 20, errors: 2 };
  const hard = { audited: difficultAudited, errors: (2 * difficultAudited) / 5 };
  const w = [(100 - difficultSharePct) / 100, difficultSharePct / 100];
  const rates = [easy.errors / easy.audited, hard.audited ? hard.errors / hard.audited : null];
  const unknown = rates.some((rate, i) => rate === null && w[i] > 0);
  const weighted = unknown ? null : w.reduce((sum, wi, i) => sum + wi * (rates[i] ?? 0), 0);
  const n = easy.audited + hard.audited;
  return { easy, hard, weights: w, rates, weighted, pooled: (easy.errors + hard.errors) / n, pooledExact: reduce(easy.errors + hard.errors, n) };
}
