/* The mountain path and the small tasks of the imitation lesson, computed in the page.
   The same rules as public/learn-code/imitation/*.py. */

export const OLD = ['gggggggggg', 'ggpppppggg', 'ppp###ppph', 'gggmmmgggg', 'gggggggggg'];
export const CHANGED = ['gggggggggg', 'ggpp#ppggg', 'pppmmmppph', 'gggmmmgggg', 'gggggggggg'];
export const MOVES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
export const AHEAD = 3, GAMMA = 0.95, LIMIT = 60;
const GROUND = { p: -1, g: -2, m: -6 }, HUT = 20, RAVINE = -40;

export function world(rows = OLD, slide = 0.1, ground = GROUND) {
  const places = rows.flatMap((row, i) => [...row].flatMap((c, j) => ('pgm'.includes(c) ? [[i, j]] : [])));
  const index = Object.fromEntries(places.map(([i, j], s) => [`${i},${j}`, s])), n = places.length;
  const next = (i, j, [di, dj]) => {
    const a = i + di, b = j + dj;
    if (a >= rows.length) return n + 1;
    if (a < 0 || b < 0 || b >= rows[0].length || rows[a][b] === '#') return index[`${i},${j}`];
    return rows[a][b] === 'h' ? n : index[`${a},${b}`];
  };
  // to[s][a] = [[next place, chance], ...]; n is the hut, n + 1 the ravine
  const to = places.map(([i, j]) => MOVES.map(m => [[next(i, j, m), 1 - slide], [next(i, j, MOVES[1]), slide]].filter(x => x[1] > 0)));
  const pay = places.map(([i, j]) => (ground[rows[i][j]]));
  const r = places.map((_, s) => MOVES.map((_, a) => to[s][a].reduce((sum, [t, p]) => sum + p * (t === n ? HUT : t === n + 1 ? RAVINE : 0), pay[s])));
  return { rows, places, index, n, to, r, start: index['2,0'] };
}

const argmax = row => { const top = Math.max(...row); return row.findIndex(x => x >= top - 1e-9); };
export const one = a => MOVES.map((_, k) => (k === a ? 1 : 0));

/** Best values and one best policy by value iteration. */
export function best(w, r = w.r) {
  let v = new Array(w.n).fill(0), q;
  for (let k = 0; k < 3000; k++) {
    q = r.map((row, s) => row.map((x, a) => w.to[s][a].reduce((sum, [t, p]) => (t < w.n ? sum + GAMMA * p * v[t] : sum), x)));
    const fresh = q.map(row => Math.max(...row)), gap = Math.max(...fresh.map((x, s) => Math.abs(x - v[s])));
    v = fresh;
    if (gap < 1e-11) break;
  }
  return { v, q, pi: q.map(row => one(argmax(row))) };
}

/** Solves (I - A) x = b by elimination. */
function solve(A, b) {
  const n = b.length, M = A.map((row, i) => [...row.map((x, j) => (i === j ? 1 : 0) - x), b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    [M[c], M[p]] = [M[p], M[c]];
    for (let i = c + 1; i < n; i++) {
      const f = M[i][c] / M[c][c];
      if (f) for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let sum = M[i][n]; for (let j = i + 1; j < n; j++) sum -= M[i][j] * x[j]; x[i] = sum / M[i][i]; }
  return x;
}
const flow = (w, pi) => {
  const S = Array.from({ length: w.n }, () => new Array(w.n + 2).fill(0));
  pi.forEach((row, s) => row.forEach((c, a) => { if (c) w.to[s][a].forEach(([t, p]) => { S[s][t] += c * p; }); }));
  return S;
};
export function value(w, pi, r = w.r) {
  return solve(flow(w, pi).map(row => row.slice(0, w.n).map(x => GAMMA * x)), r.map((row, s) => row.reduce((sum, x, a) => sum + pi[s][a] * x, 0)));
}
/** Expected visits from the start; gamma = 1 counts plain visits. */
export function visits(w, pi, gamma = GAMMA) {
  const S = flow(w, pi), A = Array.from({ length: w.n }, (_, i) => Array.from({ length: w.n }, (_, j) => gamma * S[j][i]));
  return solve(A, w.places.map((_, s) => (s === w.start ? 1 : 0)));
}
/** Chances to reach the hut, to fall, and to be still walking after 60 steps. */
export function outcome(w, pi) {
  const S = flow(w, pi);
  let x = w.places.map((_, s) => (s === w.start ? 1 : 0)), hut = 0, fall = 0;
  for (let t = 0; t < LIMIT; t++) {
    const y = new Array(w.n + 2).fill(0);
    x.forEach((p, s) => { if (p) S[s].forEach((c, k) => { y[k] += p * c; }); });
    hut += y[w.n]; fall += y[w.n + 1]; x = y.slice(0, w.n);
  }
  return { hut, fall, on: x.reduce((a, b) => a + b, 0) };
}
/** The way without a slide, until an end or `steps` steps. The last entry may be n (hut) or n + 1 (ravine). */
export function way(w, pi, steps = 24) {
  const out = [w.start];
  while (out.length <= steps && out.at(-1) < w.n) out.push(w.to[out.at(-1)][argmax(pi[out.at(-1)])][0][0]);
  return out;
}

/** The copy. `count[s]` is the number of notes at a place; the note is always the porter's move there. */
export function copy(w, porter, count, rule) {
  const move = porter.map(row => row.indexOf(1)), noted = w.places.map((_, s) => s).filter(s => count[s] > 0);
  const total = [0, 0, 0, 0];
  noted.forEach(s => { total[move[s]] += count[s]; });
  const common = total.indexOf(Math.max(...total));
  return w.places.map(([i, j], s) => {
    if (count[s] > 0) return one(move[s]);
    if (!noted.length) return [0.25, 0.25, 0.25, 0.25];
    if (rule === 'commonest') return one(common);
    const far = noted.map(k => Math.abs(w.places[k][0] - i) + Math.abs(w.places[k][1] - j)), near = Math.min(...far);
    const row = [0, 0, 0, 0], close = noted.filter((_, k) => far[k] === near);
    close.forEach(k => { row[move[k]] += 1 / close.length; });
    return row;
  });
}
/** Random numbers that repeat for the same seed. */
export function dice(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function walk(w, pi, random) {
  const pick = (chances, u) => { let sum = 0; for (let k = 0; k < chances.length; k++) { sum += chances[k]; if (u < sum) return k; } return chances.length - 1; };
  const out = [];
  let s = w.start;
  while (out.length < LIMIT && s < w.n) { out.push(s); const options = w.to[s][pick(pi[s], random())]; s = options[pick(options.map(o => o[1]), random())][0]; }
  return { places: out, end: s === w.n ? 'hut' : s > w.n ? 'ravine' : 'cut' };
}

/* ---------------------------------------------------------------- growth */

/** Total cost after each of T steps. */
export function growth(eps, T, heal, first) {
  let off = 0, total = 0;
  return Array.from({ length: T }, (_, t) => {
    const e = first ? (t ? 0 : Math.min(1, eps * T)) : eps;
    off = off * (1 - heal) + (1 - off) * e; total += off;
    return total;
  });
}

/* ---------------------------------------------------------------- rewards */

/** Mean rewards of a guess: cost of mud, plus a constant a step, paid after the end as well or not. */
export function guess(rows, mud, c, after) {
  const w = world(rows, 0.1, { ...GROUND, m: -mud });
  return { w, r: w.r.map((row, s) => row.map((x, a) => x + c + (after ? w.to[s][a].reduce((sum, [t, p]) => (t >= w.n ? sum + p : sum), 0) * GAMMA * c / (1 - GAMMA) : 0))) };
}
export function explains(porter, seen, { w, r }) {
  const { v, q } = best(w, r);
  return seen.every((yes, s) => !yes || q[s][porter[s].indexOf(1)] >= v[s] - 1e-9);
}

/* ---------------------------------------------------------------- matching visits */

export const PAYS = { difference: J => Math.log(J) - Math.log(1 - J), log: J => Math.log(J), minus: J => -Math.log(1 - J) };
export const judge = (e, l, floor = 1e-6) => (e + floor) / (e + l + 2 * floor);
export function shares(w, pi) {
  const d = visits(w, pi).map((x, s) => pi[s].map(c => x * c)), e = [0, 0];
  d.forEach((row, s) => row.forEach((x, a) => w.to[s][a].forEach(([t, p]) => { if (t >= w.n) e[t - w.n] += GAMMA * x * p; })));
  return { d: d.map(row => row.map(x => x * (1 - GAMMA))), e };
}
/** Policies after each round of `look`. */
export function match(w, porter, pay, endIsPlace, look) {
  const expert = shares(w, porter), f = PAYS[pay], out = {}, rounds = Math.max(...look);
  let logits = w.places.map(() => [0, 0, 0, 0]);
  for (let k = 0; k <= rounds; k++) {
    const pi = logits.map(row => { const e = row.map(x => Math.exp(x)), sum = e.reduce((a, b) => a + b, 0); return e.map(x => x / sum); });
    if (look.includes(k)) out[k] = pi;
    if (k === rounds) break;
    const own = shares(w, pi), end = own.e.map((x, i) => (endIsPlace ? f(judge(expert.e[i], x)) / (1 - GAMMA) : 0));
    const r = own.d.map((row, s) => row.map((x, a) => w.to[s][a].reduce((sum, [t, p]) => (t >= w.n ? sum + GAMMA * p * end[t - w.n] : sum), f(judge(expert.d[s][a], x)))));
    const v = value(w, pi, r);
    logits = logits.map((row, s) => {
      const q = r[s].map((x, a) => w.to[s][a].reduce((sum, [t, p]) => (t < w.n ? sum + GAMMA * p * v[t] : sum), x));
      const up = row.map((x, a) => x + 0.5 * (q[a] - v[s])), top = Math.max(...up);
      return up.map(x => Math.max(x - top, -30));
    });
  }
  return out;
}
