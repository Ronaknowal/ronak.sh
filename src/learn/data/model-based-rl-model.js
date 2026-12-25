/* The hedge maze and the small models of the lesson on learned models. Same rules as public/learn-code/model-based-rl/maze.py. */

export const PLAN = ['....S....', '.#######.', '.#.....#.', '.#.###.#.', '...#F#...', '####.###.', '.........'];
export const ROWS = 7, COLS = 9, GAMMA = 0.95;
export const MOVES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export const cell = (r, c) => r * COLS + c;
export const S = cell(0, 4), F = cell(4, 4), HEDGE = cell(4, 3), BEFORE = cell(4, 2);
const N = ROWS * COLS, UP = 0, RIGHT = 1;
export const isOpen = i => PLAN[Math.floor(i / COLS)][i % COLS] !== '#';
export const PLACES = [...Array(N).keys()].filter(i => isOpen(i) && i !== F);

/** nxt[cell][move]: where a move leads. */
export const book = (gap = false) => Array.from({ length: N }, (_, i) => MOVES.map(([dr, dc]) => {
  const r = Math.floor(i / COLS) + dr, c = (i % COLS) + dc;
  return r >= 0 && r < ROWS && c >= 0 && c < COLS && (isOpen(cell(r, c)) || (gap && cell(r, c) === HEDGE)) ? cell(r, c) : i;
}));
export const SHUT = book(), WITH_GAP = book(true);
const copy = nxt => nxt.map(row => [...row]);

export const best = row => row.indexOf(Math.max(...row));

/** Value iteration with a notebook. */
export function plan(nxt, goal = F, sweeps = 400) {
  let V = new Array(N).fill(0), Q = [];
  for (let k = 0; k < sweeps; k++) {
    Q = nxt.map(row => row.map(j => (j === goal ? 1 : GAMMA * V[j])));
    const W = Q.map(row => Math.max(...row));
    W[goal] = 0;
    if (W.every((v, i) => v === V[i])) break;
    V = W;
  }
  return { V, Q };
}

/** Follow the best moves of Q in the true maze. */
export function walk(Q, { nxt = SHUT, start = S, goal = F, longest = 60 } = {}) {
  const path = [start];
  while (path.at(-1) !== goal && path.length <= longest) path.push(nxt[path.at(-1)][best(Q[path.at(-1)])]);
  return path;
}

/** A small generator of random numbers, so that every visitor sees the same draws (mulberry32). */
export function generator(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------ lab 1: a night at the table */

/** One evening of random moves, from S to F. */
export function evening(seed) {
  const u = generator(seed), moves = [];
  for (let s = S; s !== F;) {
    const a = Math.floor(4 * u()), n = SHUT[s][a];
    moves.push([s, a, n]);
    s = n;
  }
  return moves;
}
export const EVENING = evening(7);
export const LINES = [...new Map(EVENING.map(([s, a, n]) => [4 * s + a, [s, a, n]])).values()];

/** The real evening teaches as it is walked; then `updates` moves are repeated on paper. Step size 1. */
export function night(source, updates, seed = 1) {
  const Q = Array.from({ length: N }, () => [0, 0, 0, 0]), u = generator(seed);
  const learn = ([s, a, n]) => { Q[s][a] = n === F ? 1 : GAMMA * Math.max(...Q[n]); };
  EVENING.forEach(learn);
  const from = source === 'notebook' ? LINES : EVENING;
  for (let k = 0; k < updates; k++) learn(from[Math.floor(u() * from.length)]);
  const V = Q.map(row => Math.max(...row)), path = walk(Q);
  const reached = V[S] > 0 && path.at(-1) === F;
  return { V, reached, path: reached ? path : [S], moves: path.length - 1, known: PLACES.filter(i => V[i] > 0).length };
}

/* ------------------------------------------------ lab 2: drift */

export function drift(pull, err, steps = 30) {
  const e = [0];
  for (let k = 0; k < steps; k++) e.push(pull * e.at(-1) + err);
  return e;
}

/* ------------------------------------------------ lab 3: one false line */

export const FALSE_LINES = {
  none: ['none', null],
  gap: ['a gap beside the fountain', [BEFORE, RIGHT, HEDGE]],
  shut: ['the right way out of S is shut', [S, RIGHT, S]],
  corner: ['a gap at the lower left', [cell(4, 0), 2, cell(6, 0)]],
  idle: ['a hedge that is not there, far inside', [cell(2, 4), UP, cell(1, 4)]],
};

/** Plan with the notebook, walk in the maze. `mend`: a line that proves false is corrected and the plan made again. */
export function falseLine(kind, mend) {
  const nxt = copy(SHUT), line = FALSE_LINES[kind][1];
  if (line) nxt[line[0]][line[1]] = line[2];
  if (kind === 'gap') nxt[HEDGE] = [...WITH_GAP[HEDGE]];
  let { V, Q } = plan(nxt), pushes = 0;
  const promised = V[S], path = [S];
  while (path.at(-1) !== F && path.length <= 60) {
    const s = path.at(-1), a = best(Q[s]), n = SHUT[s][a];
    path.push(n);
    if (n !== nxt[s][a]) {
      pushes++;
      if (mend) { nxt[s][a] = n; ({ Q } = plan(nxt)); }
    }
  }
  const reached = path.at(-1) === F, moves = path.length - 1;
  return { promised, received: reached ? GAMMA ** (moves - 1) : 0, reached, moves, pushes, path };
}

/* ------------------------------------------------ lab 4: same values, wrong places */

export const TRUE = plan(SHUT);
export const OTHER = cell(4, 1);
const twins = PLACES.map(i => SHUT[i].map(n => (n === F ? [] : PLACES.filter(j => j !== n && Math.abs(TRUE.V[j] - TRUE.V[n]) < 1e-12))));
export function swapped(share, seed = 3) {
  const u = generator(seed), nxt = copy(SHUT);
  let wrong = 0;
  PLACES.forEach((i, p) => twins[p].forEach((other, a) => {
    const x = u(), y = u();
    if (other.length && x < share) { nxt[i][a] = other[Math.floor(y * other.length)]; wrong++; }
  }));
  return { nxt, wrong };
}
export function otherGoal(share, goal) {
  const { nxt, wrong } = swapped(share), paper = plan(nxt, goal), real = plan(SHUT, goal), path = walk(paper.Q, { goal });
  const reached = path.at(-1) === goal;
  return { nxt, wrong, lines: 4 * PLACES.length, promised: paper.V[S], best: real.V[S], reached, moves: path.length - 1, path, received: reached ? GAMMA ** (path.length - 2) : 0,
    change: Math.max(...PLACES.filter(i => i !== goal).map(i => Math.max(...paper.Q[i].map((v, a) => Math.abs(v - real.Q[i][a]))))) };
}
