/* The two worlds of the IQL lesson, computed in the page. Same rules as public/learn-code/iql/. */

export const GAMMA = 0.9;
export const MONTHS = 8, FAIRS = 3, ACTIONS = 2 + FAIRS, SELL = 0, STORE = 1;
export const PRICE = [1, 1, 1, 1, 1, 1, 1, 10], WRITERS = [0.5, 0.35, 0.05, 0.05, 0.05];
export const SPOIL = 0.1, WIN = 0.1, PRIZE = 5, BEST = 2.2876792454961;

/** The number that makes the lopsided square smallest: a weighted mean, weight tau above it and 1 − tau below. */
export function expectile(x, shares, tau) {
  let total = 0, m = 0;
  x.forEach((v, i) => { if (shares[i] > 0) { m += shares[i] * v; total += shares[i]; } });
  if (!total) return 0;
  m /= total;
  for (let k = 0; k < 300; k += 1) {
    let up = 0, down = 0;
    x.forEach((v, i) => { if (shares[i] > 0) { const w = shares[i] * (v > m ? tau : 1 - tau); up += w * v; down += w; } });
    const next = up / down;
    if (Math.abs(next - m) < 1e-13) return next;
    m = next;
  }
  return m;
}

export function quantile(x, shares, tau) {
  const order = x.map((_, i) => i).sort((a, b) => x[a] - x[b]), total = shares.reduce((a, b) => a + b, 0);
  let running = 0;
  for (const i of order) { running += shares[i] / total; if (running >= tau - 1e-12) return x[i]; }
  return x[order.at(-1)];
}

/** Garden apples and juice at one level: V(juice), Q(garden, press), V(garden). */
export function pressHouse(tau) {
  const juice = expectile([0, 5], [45, 10], tau), press = GAMMA * juice;
  return { juice, press, garden: expectile([1, press], [45, 45], tau) };
}

/** Exact mean reward and chance of a next month, for every month and action. */
export function truth() {
  const r = [], stay = [];
  for (let m = 0; m < MONTHS; m += 1) {
    r.push([PRICE[m], 0, ...Array(FAIRS).fill(WIN * PRIZE)]);
    stay.push(m < MONTHS - 1 ? 1 - SPOIL : 0);
  }
  return { r, stay };
}

/** The two fits. A stored barrel can only reach the next month, so one pass from the last month back is exact.
 *  N: tries, r: mean reward, stay: share of the stored barrels that reached the next month. */
export function twoFits({ N, r, stay }, tau) {
  const V = Array(MONTHS + 1).fill(0), Q = [];
  for (let m = MONTHS - 1; m >= 0; m -= 1) {
    Q[m] = r[m].map((pay, a) => (N[m][a] > 0 ? pay + (a === STORE ? GAMMA * stay[m] * V[m + 1] : 0) : null));
    V[m] = expectile(Q[m].map(q => q ?? 0), N[m], tau);
  }
  return { Q, V: V.slice(0, MONTHS) };
}

/** The logged action with the highest score; the first of equals. A month without lines takes the commonest action. */
function likeliest(score, N) {
  const all = N[0].map((_, a) => N.reduce((sum, row) => sum + row[a], 0));
  return N.map((row, m) => {
    if (!row.some(n => n > 0)) return all.indexOf(Math.max(...all));
    let best = -1;
    row.forEach((n, a) => { if (n > 0 && (best < 0 || score[m][a] > score[m][best])) best = a; });
    return best;
  });
}

export const clone = book => likeliest(book.N, book.N);
export function iql(book, tau, sharpness, cap = 100) {
  const { Q, V } = twoFits(book, tau);
  return likeliest(Q.map((row, m) => row.map((q, a) => (q === null ? 0 : book.N[m][a] * Math.min(cap, Math.exp(Math.min(50, sharpness * (q - V[m]))))))), book.N);
}
export function allowedActions(book, minShare) {
  let after = 0;
  const Q = [];
  for (let m = MONTHS - 1; m >= 0; m -= 1) {
    const top = Math.max(...book.N[m]);
    Q[m] = book.N[m].map((n, a) => (n > 0 && n >= minShare * top ? book.r[m][a] + (a === STORE ? GAMMA * book.stay[m] * after : 0) : -Infinity));
    after = top > 0 ? Math.max(...Q[m]) : 0;
  }
  return likeliest(Q, book.N);
}

/** Exact value from month 0 of a choice for every month. */
export function worth(choice) {
  let v = 0;
  for (let m = MONTHS - 1; m >= 0; m -= 1) v = choice[m] === SELL ? PRICE[m] : choice[m] === STORE ? (m < MONTHS - 1 ? GAMMA * (1 - SPOIL) * v : 0) : WIN * PRIZE;
  return v;
}

/** The dial with exact shares: the writers store with this chance and share out the rest as before. */
export function dial(tau, store = 0.35) {
  const rest = (1 - store) / 0.65, shares = WRITERS.map((b, a) => (a === STORE ? store : b * rest));
  const { Q, V } = twoFits({ N: Array.from({ length: MONTHS }, () => shares), ...truth() }, tau);
  const stores = Q.map(row => row[STORE] > row[SELL] && row[STORE] > row[2]);
  return { Q, V, stores };
}

/* ---------------------------------------------- notebooks drawn in the page */

function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function drawNotebook(barrels, seed) {
  const next = random(seed * 7919 + 17), N = Array.from({ length: MONTHS }, () => Array(ACTIONS).fill(0));
  const total = N.map(row => row.slice()), sound = Array(MONTHS).fill(0);
  for (let i = 0; i < barrels; i += 1) {
    let m = Math.floor(next() * MONTHS);
    for (;;) {
      let u = next(), a = 0;
      while (a < ACTIONS - 1 && u >= WRITERS[a]) { u -= WRITERS[a]; a += 1; }
      N[m][a] += 1;
      if (a === SELL) total[m][a] += PRICE[m];
      if (a > STORE && next() < WIN) total[m][a] += PRIZE;
      if (a !== STORE || m === MONTHS - 1 || next() < SPOIL) break;
      sound[m] += 1;
      m += 1;
    }
  }
  return { N, r: total.map((row, m) => row.map((x, a) => x / Math.max(1, N[m][a]))), stay: sound.map((n, m) => n / Math.max(1, N[m][STORE])) };
}
export const METHODS = [
  ['step', 'one step of improvement', book => iql(book, 0.5, 3)],
  ['iql9', 'IQL, level 0.9', book => iql(book, 0.9, 1)],
  ['iql999', 'IQL, level 0.999', book => iql(book, 0.999, 1)],
  ['gate', 'allowed actions', book => allowedActions(book, 0.2)],
];
export function smallNotebooks(method, barrels, how = 20) {
  const rule = METHODS.find(([id]) => id === method)[2];
  return Array.from({ length: how }, (_, i) => rule(drawNotebook(barrels, i + 1)));
}
