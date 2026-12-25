/* The pond, solved exactly, and the two small models of the labs. The same numbers come from pond.py, changes.py,
   views.py and keeps.py; rows and columns are counted from 0. */

export const WIDTH = 5, GAMMA = 0.95;
export const BUTTONS = ['up', 'down', 'left', 'right'];
const MOVES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const EXCHANGE = [0, 1, 3, 2];
const clip = x => Math.min(Math.max(x, 0), WIDTH - 1);
const at = ([row, col], [bRow, bCol]) => ((row * WIDTH + col) * WIDTH + bRow) * WIDTH + bCol;
export const square = i => [Math.floor(i / WIDTH), i % WIDTH];

/** Values of all states when the water carries the duck one square to the right with chance `stream`. */
const solved = new Map();
export function solve(stream) {
  const key = stream.toFixed(2);
  if (solved.has(key)) return solved.get(key);
  const n = WIDTH ** 4, still = [], drift = [], done = [];
  for (let s = 0; s < n; s++) {
    const duck = square(Math.floor(s / 25)), berry = square(s % 25);
    done.push(duck[0] === berry[0] && duck[1] === berry[1]);
    for (const [down, right] of MOVES) {
      const next = [clip(duck[0] + down), clip(duck[1] + right)], there = next[0] === berry[0] && next[1] === berry[1];
      still.push(at(next, berry));
      drift.push(at(there ? next : [next[0], clip(next[1] + 1)], berry));
    }
  }
  let v = new Float64Array(n);
  const q = new Float64Array(4 * n);
  for (let round = 0; round < 400; round++) {
    const worth = s => (done[s] ? 1 : GAMMA * v[s]);
    for (let i = 0; i < 4 * n; i++) q[i] = (1 - stream) * worth(still[i]) + stream * worth(drift[i]);
    const next = v.map((_, s) => (done[s] ? 0 : Math.max(q[4 * s], q[4 * s + 1], q[4 * s + 2], q[4 * s + 3])));
    const gap = next.reduce((m, x, s) => Math.max(m, Math.abs(x - v[s])), 0);
    v = next;
    if (gap < 1e-13) break;
  }
  solved.set(key, q);
  return q;
}
export const values = (duck, berry, stream = 0) => Array.from(solve(stream).subarray(4 * at(duck, berry), 4 * at(duck, berry) + 4));
export const best = q => q.map(x => x > Math.max(...q) - 1e-9);

/** What a change makes of a picture: the squares it shows, the label it carries and the truth. */
export function change(kind, duck, berry, stream) {
  const own = values(duck, berry, stream);
  if (kind === 'shift') return { duck, berry, offset: [1, 1], label: own, truth: own };
  if (kind === 'animals') {
    const move = ([row, col]) => [row, col + 1], d = move(duck), b = move(berry);
    if (d[1] >= WIDTH || b[1] >= WIDTH) return null;
    return { duck: d, berry: b, offset: [0, 0], label: own, truth: values(d, b, stream) };
  }
  const flip = ([row, col]) => [row, WIDTH - 1 - col], d = flip(duck), b = flip(berry);
  return { duck: d, berry: b, offset: [0, 0], label: kind === 'exchange' ? EXCHANGE.map(a => own[a]) : own, truth: values(d, b, stream) };
}

/* ------------------------------------------------------------ averaging */

function generator(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const DRAWS = 20000, MOST_VIEWS = 8;
let normals;
const drawn = () => {
  if (normals) return normals;
  const next = generator(21), n = DRAWS * 4 * (MOST_VIEWS + 1);
  normals = new Float64Array(n);
  for (let i = 0; i < n; i += 2) {
    const r = Math.sqrt(-2 * Math.log(1 - next())), a = 2 * Math.PI * next();
    normals[i] = r * Math.cos(a);
    normals[i + 1] = r * Math.sin(a);
  }
  return normals;
};
/** Targets of four equally good buttons, true value 0, one random error of spread 1 for each view and button. */
export function targets(views, alike, order) {
  const z = drawn(), out = new Float64Array(DRAWS), shared = Math.sqrt(alike), own = Math.sqrt(1 - alike);
  for (let d = 0; d < DRAWS; d++) {
    const base = 4 * d * (MOST_VIEWS + 1), q = [0, 0, 0, 0];
    let sum = 0;
    for (let k = 1; k <= views; k++) {
      let most = -Infinity;
      for (let a = 0; a < 4; a++) {
        const x = shared * z[base + a] + own * z[base + 4 * k + a];
        q[a] += x / views;
        if (x > most) most = x;
      }
      sum += most / views;
    }
    out[d] = order === 'max' ? sum : Math.max(...q);
  }
  const mean = out.reduce((a, b) => a + b, 0) / DRAWS;
  return { out, mean, spread: Math.sqrt(out.reduce((a, b) => a + (b - mean) ** 2, 0) / DRAWS) };
}

/* ------------------------------------------------------------ matching */

/** Least loss of an encoder that knows one property with `kinds` equally likely values. */
export function leastLoss(kinds, batch) {
  if (kinds === 1) return Math.log(batch);
  const p = 1 / kinds;
  let chance = (1 - p) ** (batch - 1), loss = 0;
  for (let n = 1; n < batch; n++) {
    chance *= ((batch - n) / n) * (p / (1 - p));
    loss += chance * Math.log(1 + n);
  }
  return loss;
}
