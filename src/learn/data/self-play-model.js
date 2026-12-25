/* Models behind the drawings and labs of the self-play lesson. The same rules as in public/learn-code/self-play. */

export const plansOf = scouts => { const out = []; for (let a = scouts; a >= 0; a--) for (let b = scouts - a; b >= 0; b--) out.push([a, b, scouts - a - b]); return out; };
export const day = (p, q) => Math.sign(p.reduce((s, a, k) => s + Math.sign(a - q[k]), 0));
export const tableOf = P => P.map(p => P.map(q => day(p, q) + 0));
export const planName = p => p.join('-');
export const PLANS = plansOf(5), WIN = tableOf(PLANS);
export const CIRCLE = [[3, 2, 0], [2, 1, 2], [1, 3, 1]];
const circleWin = tableOf(CIRCLE), doubleWin = [[0, 2, -1], [-2, 0, 1], [1, -1, 0]];
const RANKED = [[5, 0, 0], [2, 2, 1]];
export const worlds = {
  circle: { plans: CIRCLE, win: circleWin }, double: { plans: CIRCLE, win: doubleWin },
  ranked: { plans: RANKED, win: tableOf(RANKED) }, all: { plans: [[3, 2, 0], ...PLANS.filter(p => planName(p) !== '3-2-0')], win: null },
};
worlds.all.win = tableOf(worlds.all.plans);

/** Each round adds the best answer to the chosen part of the past. Ties: first in the list. */
export function play(win, rounds, whom) {
  const n = win.length, used = [0], last = [], average = [], counts = Array(n).fill(0); counts[0] = 1;
  const totals = c => win.map(row => row.reduce((s, v, j) => s + v * c[j], 0));
  for (;;) {
    last.push(Math.max(...win.map(row => row[used.at(-1)])));
    const everyone = totals(counts); average.push(Math.max(...everyone) / used.length);
    if (used.length === rounds) return { used, last, average, counts };
    let t = everyone;
    if (whom !== 'all') { const c = Array(n).fill(0); used.slice(whom === 'present' ? -1 : Math.floor(used.length / 2)).forEach(j => { c[j]++; }); t = totals(c); }
    const top = Math.max(...t), answer = t.findIndex(v => v > top - 1e-9); used.push(answer); counts[answer]++;
  }
}

/* ---------------------------------------------------------------- ratings */

export const expected = (rating, other) => 1 / (1 + 10 ** ((other - rating) / 400));
const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]; } } return M.map((r, i) => r[n] / r[i]); };
/** Ratings whose expected totals match the true totals; copies[i] says how often player i is in the pool. */
export function fitRatings(score, copies) {
  const n = score.length, games = score.map((r, i) => r.map((_, j) => (i === j ? copies[i] * (copies[i] - 1) : copies[i] * copies[j])));
  let rating = Array(n).fill(0);
  for (let turn = 0; turn < 200; turn++) {
    const e = rating.map(a => rating.map(b => expected(a, b)));
    const push = score.map((r, i) => r.reduce((s, v, j) => s + games[i][j] * (v - e[i][j]), 0));
    const c = e.map((r, i) => r.map((v, j) => games[i][j] * v * (1 - v) * Math.log(10) / 400));
    const curve = c.map((r, i) => r.map((v, j) => (i === j ? r.reduce((s, x) => s + x, 0) : 0) - v + 1e-9));
    const move = solve(curve, push); rating = rating.map((v, i) => v + Math.max(-200, Math.min(200, move[i])));
    if (Math.max(...move.map(Math.abs)) < 1e-9) break;
  }
  const mean = rating.reduce((s, v) => s + v, 0) / n; return rating.map(v => v - mean);
}
const TRUE_RATINGS = [150, 50, -50, -250];
export const pools = {
  circle: { names: ['3-2-0', '2-1-2', '1-3-1', '5-0-0'], score: tableOf([...CIRCLE, [5, 0, 0]]).map(r => r.map(v => (v + 1) / 2)) },
  ranked: { names: ['A', 'B', 'C', 'weak'], score: TRUE_RATINGS.map(a => TRUE_RATINGS.map(b => expected(a, b))) },
};
export function rate(pool, copies) {
  const { score } = pools[pool];
  return copies ? fitRatings(score, [1, 1, 1, copies]) : [...fitRatings(score.slice(0, 3).map(r => r.slice(0, 3)), [1, 1, 1]), null];
}
export function split(win) {
  const average = win.map(r => r.reduce((s, v) => s + v, 0) / r.length), ranks = average.map(a => average.map(b => a - b));
  return { average, ranks, circles: win.map((r, i) => r.map((v, j) => v - ranks[i][j])) };
}

/* ---------------------------------------------------------------- one scout at a time */

const NEXT_TO = PLANS.map(p => PLANS.flatMap((q, j) => (p.reduce((s, a, k) => s + Math.abs(a - q[k]), 0) === 2 ? [j] : [])));
/** Move one scout as long as the result against the main plan rises. */
export function climb(start, main) {
  const path = [start];
  for (;;) {
    const at = path.at(-1), best = NEXT_TO[at].reduce((b, j) => (WIN[j][main] > WIN[b][main] ? j : b));
    if (WIN[best][main] <= WIN[at][main]) return path;
    path.push(best);
  }
}

/* ---------------------------------------------------------------- the noisy bowl (curvatures 1 and 0.1, noise 1) */

const CURVE = [1, 0.1], STEPS = 200;
export const loss = x => 0.5 * (CURVE[0] * x[0] * x[0] + CURVE[1] * x[1] * x[1]);
/** Random numbers with a fixed start, so that a draw can be repeated. */
export function dice(seed) {
  let a = (seed * 2654435761) >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return { next, normal };
}
const descend = (x, step, d) => x.map((v, k) => v - step * (CURVE[k] * v + d.normal()));
export const modes = { none: 'nothing', weights: 'weights, one step size for all', both: 'weights and step size', change: 'both, then change' };
/** Eight or so learners side by side; every `every` steps the worst quarter copies one of the best quarter. */
export function population(mode, n, every, seed) {
  const d = dice(seed), k = Math.max(1, Math.round(n / 4));
  let x = Array.from({ length: n }, () => [1, 1]), step = Array.from({ length: n }, () => Math.exp(Math.log(1e-3) * d.next()));
  if (mode === 'weights') step = step.map(() => 0.03);
  const seen = step.map(() => []), copies = []; let history = step.map(() => []), line = step.map((_, i) => [i]);
  for (let t = 1; t <= STEPS; t++) {
    x = x.map((v, i) => descend(v, step[i], d)); step.forEach((s, i) => { seen[i].push(s); history[i] = [...history[i], s]; });
    if (mode !== 'none' && t % every === 0 && t < STEPS) {
      const order = x.map((v, i) => [loss(v), i]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
      for (let w = 0; w < k; w++) {
        const to = order[n - 1 - w], from = order[Math.floor(d.next() * k)];
        x[to] = [...x[from]]; history[to] = [...history[from]]; copies.push({ t, from, to });
        line[to] = [...line[from], to];
        if (mode !== 'weights') step[to] = step[from];
        if (mode === 'change') step[to] = Math.min(1, Math.max(1e-5, step[to] * (d.next() < 0.5 ? 0.8 : 1.25)));
      }
    }
  }
  const losses = x.map(loss), best = losses.indexOf(Math.min(...losses));
  let y = [1, 1]; for (const s of history[best]) y = descend(y, s, d);
  return { seen, copies, losses, best, schedule: history[best], start: line[best][0], again: loss(y) };
}
