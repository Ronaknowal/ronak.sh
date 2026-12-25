/* Exact models behind the drawings and labs of the MDP lesson: the courier's battery and the
   courier grid. They repeat the rules of public/learn-code/mdp/hours_left.py, courier_grid.py,
   value_of_a_policy.py and best_policy.py. */

export const TIE = 1e-9;

/* ------------------------------------------------------------ the battery */

export const REWARD = { charged: { easy: 3, rush: 5 }, low: { easy: 0, rush: -1 } };
/** Chance that the battery is charged after the hour. */
export const batteryChance = (recharge = 0.4) => ({ charged: { easy: 0.8, rush: 0.3 }, low: { easy: recharge, rush: 0 } });

/** Values with 1, 2, ... `hours` hours left; the last hour comes first. */
export function hoursLeft(hours, recharge = 0.4) {
  const p = batteryChance(recharge), rows = [];
  let v = { charged: 0, low: 0 };
  for (let h = 1; h <= hours; h += 1) {
    const q = {}, next = {};
    for (const s of ['charged', 'low']) {
      q[s] = {};
      for (const a of ['easy', 'rush']) q[s][a] = REWARD[s][a] + p[s][a] * v.charged + (1 - p[s][a]) * v.low;
      next[s] = Math.max(q[s].easy, q[s].rush);
    }
    const best = Object.fromEntries(['charged', 'low'].map(s => [s, Math.abs(q[s].easy - q[s].rush) < TIE ? 'tie' : q[s].easy > q[s].rush ? 'easy' : 'rush']));
    rows.push({ h, q, v: next, before: v, best });
    v = next;
  }
  return rows;
}

/** Average reward of each hour from a charged battery, riding easy whenever the battery is low. */
export function hourlyAverages(action, hours) {
  let charged = 1;
  return Array.from({ length: hours }, () => {
    const average = charged * REWARD.charged[action];
    charged = charged * (action === 'easy' ? 0.8 : 0.3) + (1 - charged) * 0.4;
    return average;
  });
}
/** The discounted sum over all hours, for ever. */
export const fadedTotal = (action, g) => (action === 'easy'
  ? 3 * (1 - 0.6 * g) / ((1 - g) * (1 - 0.4 * g))
  : 5 * (1 - 0.6 * g) / ((1 - g) * (1 + 0.1 * g)));

/* ------------------------------------------------------------ the grid */

export const ACTIONS = ['up', 'down', 'left', 'right'];
const MOVES = [[-1, 0], [1, 0], [0, -1], [0, 1]], SIDES = [[2, 3], [2, 3], [0, 1], [0, 1]];
export const CELLS = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2], [2, 3]];
export const STATES = [...CELLS, [0, 3], [1, 3]];
export const LIVE = 9, GOAL = 9, PIT = 10, START = 5;
export const cellIndex = (row, column) => STATES.findIndex(([r, c]) => r === row && c === column);

export function land(s, direction) {
  const row = STATES[s][0] + MOVES[direction][0], column = STATES[s][1] + MOVES[direction][1];
  const after = cellIndex(row, column);
  return after < 0 ? s : after;
}

/** P[s][a][s'] and the expected reward r[s][a] of every cell where a choice is made. */
export function gridWorld(pay = -1) {
  const P = CELLS.map((_, s) => ACTIONS.map((__, a) => {
    const row = Array(STATES.length).fill(0);
    row[land(s, a)] += 0.8;
    SIDES[a].forEach(side => { row[land(s, side)] += 0.1; });
    return row;
  }));
  const r = P.map(actions => actions.map(row => pay + 10 * row[GOAL] - 10 * row[PIT]));
  return { P, r };
}

/** Gaussian elimination with row swaps. */
export function solve(A, b) {
  const n = b.length, M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i += 1) {
    let top = i;
    for (let j = i + 1; j < n; j += 1) if (Math.abs(M[j][i]) > Math.abs(M[top][i])) top = j;
    [M[i], M[top]] = [M[top], M[i]];
    for (let j = i + 1; j < n; j += 1) {
      const f = M[j][i] / M[i][i];
      if (f) for (let k = i; k <= n; k += 1) M[j][k] -= f * M[i][k];
    }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) x[i] = (M[i][n] - M[i].slice(0, n).reduce((sum, m, k) => sum + (k > i ? m * x[k] : 0), 0)) / M[i][i];
  return x;
}

export const EVEN = -1;
/** One transition row and one expected reward per cell once the moves are fixed. EVEN = all four, chance 1/4 each. */
export function fixPolicy(moves, world) {
  const P = moves.map((a, s) => (a === EVEN ? world.P[s][0].map((_, t) => world.P[s].reduce((sum, row) => sum + row[t] / 4, 0)) : world.P[s][a]));
  const r = moves.map((a, s) => (a === EVEN ? world.r[s].reduce((x, y) => x + y, 0) / 4 : world.r[s][a]));
  return { P, r };
}
export function valueOf(moves, world, g) {
  const { P, r } = fixPolicy(moves, world);
  return [...solve(P.map((row, s) => row.slice(0, LIVE).map((p, t) => (s === t ? 1 : 0) - g * p)), r), 0, 0];
}
export const actionValues = (v, world, g) => world.r.map((row, s) => row.map((x, a) => x + g * world.P[s][a].reduce((sum, p, t) => sum + p * v[t], 0)));

/** Best values by repeated backups; `tied` lists every best move, `moves` follows the first of them. */
export function bestPolicy(world, g) {
  let v = Array(STATES.length).fill(0);
  for (let k = 0; k < 6000; k += 1) {
    const next = [...actionValues(v, world, g).map(row => Math.max(...row)), 0, 0];
    const gap = Math.max(...next.map((x, s) => Math.abs(x - v[s])));
    v = next;
    if (gap < 1e-13) break;
  }
  const q = actionValues(v, world, g);
  const tied = q.map(row => row.flatMap((x, a) => (x > Math.max(...row) - TIE ? [a] : [])));
  return { v, q, tied, moves: tied.map(list => list[0]) };
}

/** From the start: chance of each ending, chance of moving for ever, and mean moves if every episode ends. */
export function journeys(moves, world) {
  const { P } = fixPolicy(moves, world), ends = new Set([GOAL, PIT]);
  for (let grown = true; grown;) {
    grown = false;
    P.forEach((row, s) => { if (!ends.has(s) && row.some((p, t) => p > 0 && ends.has(t))) { ends.add(s); grown = true; } });
  }
  const live = CELLS.map((_, s) => s).filter(s => ends.has(s));
  if (!ends.has(START)) return { goal: 0, pit: 0, never: 1, steps: null };
  const A = live.map(s => live.map(t => (s === t ? 1 : 0) - P[s][t])), at = live.indexOf(START);
  const goal = solve(A, live.map(s => P[s][GOAL]))[at], pit = solve(A, live.map(s => P[s][PIT]))[at];
  const never = Math.max(0, 1 - goal - pit) < 1e-9 ? 0 : 1 - goal - pit;
  return { goal, pit, never, steps: never ? null : solve(A, live.map(() => 1))[at] };
}

/** Exact chance of every (ending, number of moves) from the start, and the return it gives. */
export function returnTable(moves, world, g, longest = 400) {
  const { P } = fixPolicy(moves, world), rows = [];
  let at = Array(LIVE).fill(0);
  at[START] = 1;
  for (let n = 1; n <= longest; n += 1) {
    const cost = -(1 - g ** n) / (1 - g);
    [[GOAL, 10], [PIT, -10]].forEach(([end, prize]) => {
      const chance = at.reduce((sum, p, s) => sum + p * P[s][end], 0);
      if (chance > 0) rows.push({ end, n, chance, value: cost + g ** (n - 1) * prize });
    });
    at = at.map((_, t) => at.reduce((sum, p, s) => sum + p * P[s][t], 0));
  }
  return rows;
}

export const TOP_ROUTE = [3, 3, 3, 0, 0, 0, 3, 0, 2];
export const BOTTOM_ROUTE = TOP_ROUTE.map((a, s) => (s === START ? 3 : a));
export const RANDOM_MOVES = Array(LIVE).fill(EVEN);
