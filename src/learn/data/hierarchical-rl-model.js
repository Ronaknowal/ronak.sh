/* Models behind the drawings and labs of the hierarchical RL lesson. The same world as public/learn-code/hierarchical-rl/fields.py. */

export const PLAN = ['###############', '#D.....#......#', '#......#......#', '#......#......#', '#......n......#', '#......#......#', '####w########e#',
  '#......#......#', '#......#......#', '#......#..T...#', '#......s......#', '#......#......#', '###############'];
export const GAMMA = 0.95;
const MOVES = [[-1, 0], [1, 0], [0, -1], [0, 1]];

export const cells = PLAN.flatMap((row, r) => [...row].flatMap((ch, c) => (ch === '#' ? [] : [[r, c]])));
export const S = cells.length;
const index = new Map(cells.map(([r, c], i) => [r * 100 + c, i]));
export const at = (r, c) => index.get(r * 100 + c);
const find = ch => cells.findIndex(([r, c]) => PLAN[r][c] === ch);
export const START = find('D'), TROUGH = find('T'), GATES = { n: find('n'), w: find('w'), e: find('e'), s: find('s') };
export const next = cells.map(([r, c], i) => MOVES.map(([dr, dc]) => at(r + dr, c + dc) ?? i));

const NEIGHBOURS = { n: ['nw', 'ne'], w: ['nw', 'sw'], e: ['ne', 'se'], s: ['sw', 'se'] };
const gateOf = s => { const ch = PLAN[cells[s][0]][cells[s][1]]; return NEIGHBOURS[ch] ? ch : null; };
export const field = s => gateOf(s) ?? (cells[s][0] < 6 ? 'n' : 's') + (cells[s][1] < 7 ? 'w' : 'e');

export function distances(goal) {
  const d = cells.map(() => -1), queue = [goal];
  d[goal] = 0;
  while (queue.length) {
    const z = queue.shift();
    next.forEach((row, s) => { if (d[s] < 0 && row.includes(z)) { d[s] = d[z] + 1; queue.push(s); } });
  }
  return d;
}

const nearestMove = (d, s) => next[s].reduce((best, z, a) => (d[z] < d[next[s][best]] ? a : best), 0);
const goTo = (target, start) => {
  const d = distances(target);
  return { target, start: new Set(start.filter(s => s !== target)), policy: cells.map((_, s) => nearestMove(d, s)) };
};
const all = cells.map((_, s) => s);
const cellsOf = (f, gates) => all.filter(s => field(s) === f || gates.some(g => GATES[g] === s));
const gatesOf = f => Object.keys(NEIGHBOURS).filter(g => NEIGHBOURS[g].includes(f));
export const WHISTLES = Object.entries(NEIGHBOURS).flatMap(([g, fields]) => fields.map(f => goTo(GATES[g], cellsOf(f, gatesOf(f)))));
export const CORNERS = [['nw', 1, 6], ['ne', 1, 8], ['sw', 11, 1], ['se', 11, 13]].map(([f, r, c]) => goTo(at(r, c), cellsOf(f, gatesOf(f))));

/** Runs an option from s; stops at its place or at the goal. */
export function runOption(o, s, goal) {
  let k = 0;
  do { s = next[s][o.policy[s]]; k++; } while (s !== goal && s !== o.target);
  return [s, k];
}

/** The way of one option from s, as a list of cells. */
export function way(o, s) {
  const path = [s];
  while (s !== o.target) { s = next[s][o.policy[s]]; path.push(s); }
  return path;
}

const SETS = { moves: [true, []], gates: [true, WHISTLES], only: [false, WHISTLES], corners: [true, CORNERS] };
/** Full sweeps of value iteration. Returns the values after each sweep, until nothing changes. */
export function plan(goal, set, first) {
  const [moves, options] = SETS[set];
  const rows = all.map(s => (s === goal ? [] : [
    ...(moves ? next[s].map(z => [Number(z === goal), z === goal ? 0 : GAMMA, z]) : []),
    ...options.filter(o => o.start.has(s)).map(o => { const [z, k] = runOption(o, s, goal); return [z === goal ? GAMMA ** (k - 1) : 0, z === goal ? 0 : GAMMA ** k, z]; }),
  ]));
  const history = [all.map(s => (rows[s].length ? first : 0))];
  for (;;) {
    const v = history.at(-1), after = rows.map(row => row.reduce((m, [r, g, z]) => Math.max(m, r + g * v[z]), 0));
    if (after.every((x, s) => Math.abs(x - v[s]) < 1e-12)) break;
    history.push(after);
  }
  const d = distances(goal), true_ = d.map(k => (k ? GAMMA ** (k - 1) : 0));
  const right = history.map(v => v.map((x, s) => s === goal || Math.abs(x - true_[s]) < 1e-9));
  return { sweeps: history.length - 1, choices: rows.reduce((n, row) => n + row.length, 0), right };
}

/** Value of a choice that takes a or b steps with equal chance; each step costs 1, the place reached is worth 10. */
export function timed(a, b, gamma) {
  const one = k => ({ k, reward: -Array.from({ length: k }, (_, i) => gamma ** i).reduce((x, y) => x + y, 0), discount: gamma ** k });
  const rows = [one(a), one(b)], reward = (rows[0].reward + rows[1].reward) / 2, discount = (rows[0].discount + rows[1].discount) / 2;
  return { rows, reward, discount, value: reward + 10 * discount, wrong: -(a + b) / 2 + 10 * gamma };
}

/** Rows about the far bank from 100 crossings by the plank, and the value they lead to. */
export function crossings(p, m, kind) {
  const [won, lost] = kind === 'later' ? [100 * p * (1 + m), 100 * (1 - p)] : [100 * p * (1 + m / 6), 100 * (1 - p) * (1 + m / 6)];
  return { won, lost, estimate: won / (won + lost), bridge: GAMMA ** 4 };
}
