/* Models behind the drawings and labs of the reward shaping lesson. The same world as public/learn-code/reward-shaping/house.py. */

export const PLAN = ['#############', '#S..#...#...#', '#...#...#...#', '#.......#...#', '#...#...#...#', '##.###.###.##', '#...#...#...#', '#...#.......#', '#.T.#...#..R#', '#############'];
export const GAMMA = 0.95;
const MOVES = [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]];

export const cells = PLAN.flatMap((row, r) => [...row].flatMap((ch, c) => (ch === '#' ? [] : [[r, c]])));
const index = new Map(cells.map(([r, c], i) => [r * 100 + c, i]));
const find = ch => cells.findIndex(([r, c]) => PLAN[r][c] === ch);
export const START = find('S'), RING = find('R'), TV = find('T');
export const next = cells.map(([r, c], i) => MOVES.map(([dr, dc]) => index.get((r + dr) * 100 + c + dc) ?? i));

/** Steps from every cell to the ring, walking round the walls. */
export const distance = (() => {
  const d = cells.map(() => Infinity);
  d[RING] = 0;
  const queue = [RING];
  while (queue.length) {
    const s = queue.shift();
    for (const s2 of next[s]) if (d[s2] === Infinity) { d[s2] = d[s] + 1; queue.push(s2); }
  }
  return d;
})();

/** Mean number of visits to each cell in one evening of 100 random steps; the evening stops at the ring. */
export function wander() {
  let where = cells.map((_, s) => (s === START ? 1 : 0));
  const visits = cells.map(() => 0);
  for (let t = 0; t < 100; t++) {
    const after = cells.map(() => 0);
    where.forEach((p, s) => { if (p && s !== RING) next[s].forEach(s2 => { after[s2] += p / 5; }); });
    after.forEach((p, s) => { visits[s] += p; });
    where = after;
  }
  return visits;
}

/** Value iteration with an extra payment(s, s2). The ring ends the evening: value 0 there. */
export function bestValues(payment) {
  let v = cells.map(() => 0), q;
  const reward = next.map((row, s) => row.map(s2 => (s2 === RING ? 1 : 0) + payment(s, s2)));
  for (let sweep = 0; sweep < 700; sweep++) {
    q = next.map((row, s) => row.map((s2, a) => reward[s][a] + (s2 === RING ? 0 : GAMMA * v[s2])));
    v = q.map((row, s) => (s === RING ? 0 : Math.max(...row)));
  }
  return q;
}

/** What the best robot does under a payment of size c. kind: 'nearer' or 'score'. */
export function paidWalk(kind, c, steps = 60) {
  const payment = kind === 'nearer' ? (s, s2) => (distance[s2] < distance[s] ? c : 0)
    : (s, s2) => GAMMA * -c * distance[s2] + c * distance[s];           // score: minus c for every step still to go; 0 at the ring
  const q = bestValues(payment), path = [START];
  let s = START, extra = 0;
  for (let t = 0; t < steps && s !== RING; t++) {
    const top = Math.max(...q[s]), a = q[s].findIndex(x => x > top - 1e-7), s2 = next[s][a];
    extra += GAMMA ** t * payment(s, s2);
    path.push(s2);
    s = s2;
  }
  const reached = s === RING, beside = index.get(8 * 100 + 10);
  return { path, reached, steps: path.length - 1, real: reached ? GAMMA ** (path.length - 2) : 0, extra, take: q[beside][3], away: Math.max(q[beside][0], q[beside][2]) };
}

/** The hall: street door, three places, ring. `kept` is the score that stays at the door when the evening ends there. */
export function hall(kept) {
  const out = GAMMA * kept, ring = GAMMA ** 2;
  return { out, ring, leaves: out > ring };
}

export const RATES = { '0.5': () => 0.5, '0.1': () => 0.1, '1/k': k => 1 / k, '20/(19 + k)': k => 20 / (19 + k) };
export const marks = [1, 2, 3, 4, 6, 8, 10, 14, 20, 30, 40, 60, 80, 100, 140, 200, 300, 400, 600, 800, 1000, 1400, 2000, 3000, 4000, 6000, 8000, 10000];

/** One place that pays a bonus on every visit: true and learned value after k visits. */
export function movingTarget(rate, fades, gamma) {
  const pay = k => (fades ? k ** -0.5 : 1), learned = [], truth = [];
  let q = 0, at = 0;
  for (let k = 1; k <= 10000; k++) {
    q += RATES[rate](k) * (pay(k) + gamma * q - q);
    if (k === marks[at]) {
      learned.push(q);
      let sum = 0;
      for (let j = 0, w = 1; j < 600 && w > 1e-12; j++, w *= gamma) sum += w * pay(k + 1 + j);
      truth.push(sum);
      at += 1;
    }
  }
  return { learned, truth };
}

/* ---- the television, one picture at a time ---- */

/** mulberry32: a small generator that Python can repeat exactly. */
export function generator(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const DOTS = 16, HIDDEN = 24, OUT = 8;
export const VIEWS = 400;

function network(random) {
  const layer = (n, m, size) => Array.from({ length: n }, () => Array.from({ length: m }, () => size * (2 * random() - 1)));
  return { w1: layer(HIDDEN, DOTS, 0.4), w2: layer(OUT, HIDDEN, 0.35) };
}
const middle = (net, x) => net.w1.map(row => Math.max(0, row.reduce((sum, w, i) => sum + w * x[i], 0)));
const last = (net, h) => net.w2.map(row => row.reduce((sum, w, i) => sum + w * h[i], 0));

/** Bonus of three methods at each of 400 views. `different` pictures are drawn at random; 0 means a new one every time. */
export function television(different, seed = 7) {
  const random = generator(seed), draw = () => Array.from({ length: DOTS }, () => (random() < 0.5 ? -1 : 1));
  const pictures = Array.from({ length: different }, draw), fixed = network(random), copy = network(random);
  const seen = new Map(), mean = Array(DOTS).fill(0), out = { count: [], forward: [], rnd: [] };
  for (let t = 1; t <= VIEWS; t++) {
    const x = different ? pictures[Math.floor(random() * different)] : draw(), key = x.join();
    out.forward.push(x.reduce((sum, v, i) => sum + (v - mean[i]) ** 2, 0) / DOTS);      // the guess: the average picture so far
    x.forEach((v, i) => { mean[i] += (v - mean[i]) / t; });
    seen.set(key, (seen.get(key) || 0) + 1);
    out.count.push(seen.get(key) ** -0.5);
    const aim = last(fixed, middle(fixed, x)), h = middle(copy, x), wrong = last(copy, h).map((v, j) => v - aim[j]);
    out.rnd.push(wrong.reduce((sum, v) => sum + v * v, 0) / OUT);
    const back = h.map((v, i) => (v > 0 ? wrong.reduce((sum, e, j) => sum + e * copy.w2[j][i], 0) : 0));      // one step down the error
    const rate = 0.03;
    copy.w2.forEach((row, j) => row.forEach((_, i) => { row[i] -= rate * wrong[j] * h[i]; }));
    copy.w1.forEach((row, i) => row.forEach((_, d) => { row[d] -= rate * back[i] * x[d]; }));
  }
  return out;
}
/** Averages of 20 views, so that single pictures do not hide the course. */
export const smooth = list => Array.from({ length: list.length / 20 }, (_, i) => list.slice(20 * i, 20 * i + 20).reduce((a, b) => a + b, 0) / 20);
