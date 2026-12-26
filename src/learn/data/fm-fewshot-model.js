/* The tool library as closed arithmetic, for the drawings and the first lab of
 * "Foundation Models as Few-Shot Learners". No machine and no training: the
 * phrase machine's own two answers (shelf, kind of fault) are taken as correct,
 * which the saved runs show they are on every judge note of every world.
 * public/learn-code/fm-fewshot/exact_facts.py computes the same facts in Python
 * and the lesson's checker compares the two. */

export const KINDS = ['elec', 'edge', 'body', 'cosm'];
export const KIND_NAMES = ['electrical', 'edge', 'body', 'cosmetic'];
export const CONDITIONS = ['never', 'always', 'if power', 'if power or garden'];
export const BELIEVED = [1, 0, 1, 0];
export const POLICY = [1, 2, 3, 0];

// 24 tools: six in each corner of powered x bladed; 24 faults, six of each kind.
const powered = t => t < 12, bladed = t => t < 6 || (t >= 12 && t < 18);
export const NOTES = [];
for (let t = 0; t < 24; t += 1) {
  for (let f = 0; f < 24; f += 1) {
    const kind = Math.floor(f / 6);
    if (kind === 0 && !powered(t)) continue;
    if (kind === 1 && !bladed(t)) continue;
    const shelf = powered(t) ? 0 : bladed(t) ? 1 : 2;
    const answer = kind === 3 ? 0 : kind === 0 ? 1 : kind === 1 ? (powered(t) ? 1 : 0) : (powered(t) || bladed(t) ? 1 : 0);
    NOTES.push({ tool: t, fault: f, kind, shelf, answer });
  }
}

export const applyRule = (rule, note) => {
  const c = rule[note.kind];
  return c === 1 ? 1 : c === 2 ? (note.shelf === 0 ? 1 : 0) : c === 3 ? (note.shelf <= 1 ? 1 : 0) : 0;
};
export const score = (rule, notes = NOTES) => notes.filter(n => n.answer === applyRule(rule, n)).length / notes.length;

/** All 256 written rules, in the order (electrical, edge, body, cosmetic). */
export const WRITTEN = [];
for (let a = 0; a < 4; a += 1) for (let b = 0; b < 4; b += 1) for (let c = 0; c < 4; c += 1) for (let d = 0; d < 4; d += 1) WRITTEN.push([a, b, c, d]);

/** The written rules that say different things about the 432 notes. */
export const DIFFERENT = (() => {
  const seen = new Set(), keep = [];
  for (const rule of WRITTEN) {
    const key = NOTES.map(n => applyRule(rule, n)).join('');
    if (!seen.has(key)) { seen.add(key); keep.push(rule); }
  }
  return keep;
})();
export const DIFFERENT_SCORES = DIFFERENT.map(rule => score(rule)).sort((a, b) => a - b);

export const WRITTEN_WITHOUT_LABELS = [
  ['only what is broken', [0, 0, 1, 0]],
  ['anything on the power shelf', [2, 2, 2, 2]],
  ['anything electrical or broken', [1, 0, 1, 0]],
  ['anything but a dirty tool', [1, 1, 1, 0]],
].map(([name, rule]) => [name, rule, score(rule)]);

/* One fixed draw of labelled notes for the lab, made by a small fixed
 * generator so that the page and the checker draw the same notes. The four
 * labels are the first four of the twenty. */
const draw = (seed, count) => {
  let state = seed;
  const next = () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
  const order = NOTES.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) { const j = Math.floor(next() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order.slice(0, count).map(i => NOTES[i]);
};
export const LAB_SEED = 11;
export const LABELLED = draw(LAB_SEED, 20);
export const labelled = count => LABELLED.slice(0, count);

/** For one set of labels: the best score any rule reaches on them, and the different rules that reach it. */
export const tiedOn = notes => {
  const scores = DIFFERENT.map(rule => score(rule, notes));
  const best = Math.max(...scores);
  const tied = DIFFERENT.filter((_, i) => scores[i] >= best - 1e-12);
  const distance = rule => rule.filter((c, i) => c !== BELIEVED[i]).length;
  const nearest = Math.min(...tied.map(distance));
  const near = tied.filter(rule => distance(rule) === nearest);
  return { best, tied, near, worldOfTied: tied.map(rule => score(rule)) };
};
export const _draw = draw;
