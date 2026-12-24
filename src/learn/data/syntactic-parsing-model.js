/* Models behind the drawings and labs of the parsing and coreference lesson.
 * The same algorithms as the downloadable programs, small enough to run in the page. */

export const sentence = ['Mia', 'spotted', 'the', 'otter', 'with', 'binoculars'];
export const readings = {
  verb: { heads: [2, 0, 4, 2, 6, 2], relations: ['nsubj', 'root', 'det', 'obj', 'case', 'obl'] },
  noun: { heads: [2, 0, 4, 2, 6, 4], relations: ['nsubj', 'root', 'det', 'obj', 'case', 'nmod'] },
};

/* ------------------------------------------------ chart */

const rules = [['S', 'NP', 'VP'], ['VP', 'V', 'NP'], ['VP', 'VP', 'PP'], ['NP', 'Det', 'N'], ['NP', 'NP', 'PP'], ['PP', 'P', 'NP']];
const lexicon = { Mia: 'NP', binoculars: 'NP', spotted: 'V', the: 'Det', otter: 'N', rock: 'N', river: 'N', with: 'P', on: 'P', by: 'P' };
export const extraPhrases = ['with binoculars', 'on the rock', 'by the river', 'with binoculars'];

export function fillChart(words) {
  const cells = new Map(), n = words.length, key = (i, k) => `${i},${k}`;
  const cell = (i, k) => cells.get(key(i, k));
  words.forEach((w, i) => cells.set(key(i, i + 1), { [lexicon[w]]: { count: 1, ways: [] } }));
  for (let width = 2; width <= n; width++) for (let i = 0; i + width <= n; i++) {
    const k = i + width, out = {};
    for (let split = i + 1; split < k; split++) for (const [parent, left, right] of rules) {
      const a = cell(i, split)[left], b = cell(split, k)[right];
      if (!a || !b) continue;
      out[parent] ??= { count: 0, ways: [] };
      out[parent].count += a.count * b.count;
      out[parent].ways.push({ split, left, right, count: a.count * b.count });
    }
    cells.set(key(i, k), out);
  }
  return { n, cell };
}

/* ------------------------------------------------ stack and buffer */

export const startState = n => ({ stack: [0], buffer: Array.from({ length: n }, (_, i) => i + 1), heads: Array(n).fill(null) });
export const allowed = ({ stack, buffer }) => [
  ...(buffer.length ? ['Shift'] : []),
  ...(stack.length > 2 ? ['Left-Arc'] : []),
  ...(stack.length > 2 || (stack.length === 2 && !buffer.length) ? ['Right-Arc'] : []),
];
export function act({ stack, buffer, heads }, action) {
  if (action === 'Shift') return { stack: [...stack, buffer[0]], buffer: buffer.slice(1), heads, arc: null };
  const top = stack[stack.length - 1], below = stack[stack.length - 2], rest = stack.slice(0, -2);
  const [head, dependent] = action === 'Left-Arc' ? [top, below] : [below, top];
  return { stack: [...rest, head], buffer, heads: heads.map((h, i) => (i === dependent - 1 ? head : h)), arc: [head, dependent] };
}
const memo = new Map();
/** Every finished tree that can still be reached, as strings of heads. */
export function reachable(state) {
  const key = `${state.stack}|${state.buffer}|${state.heads}`;
  if (memo.has(key)) return memo.get(key);
  const actions = allowed(state), out = new Set();
  if (!actions.length) out.add(state.heads.join());
  for (const a of actions) for (const t of reachable(act(state, a))) out.add(t);
  memo.set(key, out);
  return out;
}
export const actionsFor = {
  verb: ['Shift', 'Shift', 'Left-Arc', 'Shift', 'Shift', 'Left-Arc', 'Right-Arc', 'Shift', 'Shift', 'Left-Arc', 'Right-Arc', 'Right-Arc'],
  noun: ['Shift', 'Shift', 'Left-Arc', 'Shift', 'Shift', 'Left-Arc', 'Shift', 'Shift', 'Left-Arc', 'Right-Arc', 'Right-Arc', 'Right-Arc'],
};
export function trace(name) {
  let state = startState(sentence.length);
  return actionsFor[name].map(action => { const before = state; state = act(state, action); return { before, action, arc: state.arc }; });
}

/* ------------------------------------------------ arc scores and the best tree */

export const treeWords = ['ROOT', 'Mia', 'spotted', 'otters'];
export const arcTable = (rootSpotted = 6, miaSpotted = 7) => [
  [null, 3, rootSpotted, 2], [null, null, miaSpotted, 1], [null, 9, null, 8], [null, 4, 2, null]];
export const total = (table, heads) => heads.reduce((sum, h, i) => sum + table[h][i + 1], 0);
export function bestHeads(table) {
  return [1, 2, 3].map(d => [0, 1, 2, 3].filter(h => h !== d).reduce((a, b) => (table[b][d] > table[a][d] ? b : a)));
}
export function reachesRoot(heads) {
  return heads.every((_, i) => { let w = i + 1, steps = 0; while (w && steps++ <= heads.length) w = heads[w - 1]; return w === 0; });
}
/** The words that point at each other in a circle, or [] when every word leads to ROOT. */
export function loopWords(heads) {
  return heads.map((_, i) => i + 1).filter(start => { let w = start; for (let k = 0; k <= heads.length; k++) { w = heads[w - 1]; if (!w) return false; if (w === start) return true; } return false; });
}
export const oneRoot = heads => heads.filter(h => h === 0).length === 1;
/** Every one-root tree over three words, best first. Three words are few enough to list them all. */
export function rankedTrees(table) {
  const rows = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) {
    const heads = [a, b, c];
    if (a !== 1 && b !== 2 && c !== 3 && oneRoot(heads) && reachesRoot(heads)) rows.push({ heads, total: total(table, heads) });
  }
  return rows.sort((x, y) => y.total - x.total);
}

/* ------------------------------------------------ biaffine score */

export const biaffine = { U: [[2, 0], [1, -1]], u: [0.5, 1], dependent: [1, 1], heads: { spotted: [2, 1], otter: [1, 2] } };
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export function biaffineScore(h, d = biaffine.dependent, U = biaffine.U, u = biaffine.u) {
  const turned = U.map(row => dot(row, d));
  return { turned, pair: dot(h, turned), own: dot(h, u), sum: dot(h, turned) + dot(h, u) };
}
export const softmax = values => { const most = Math.max(...values), e = values.map(v => Math.exp(v - most)), z = e.reduce((a, b) => a + b, 0); return e.map(v => v / z); };

/* ------------------------------------------------ coreference */

export const candidates = [{ name: 'the nurse', entity: 'A', score: -3 }, { name: 'a melon', entity: 'B', score: 2.1 }, { name: 'a drawer', entity: 'C', score: 0.4 }];
export function chooseAntecedent(scores, rule) {
  const above = scores.map((s, i) => [s, i]).filter(([s]) => s > 0);
  if (!above.length) return null;
  if (rule === 'nearest') return above[above.length - 1][1];
  return above.reduce((a, b) => (b[0] > a[0] ? b : a))[1];
}
