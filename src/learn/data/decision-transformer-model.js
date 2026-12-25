/* The busker's evening, exact. The same rules as public/learn-code/decision-transformer/street.py and ask_table.py. */
export const HALF_HOURS = 8;
export const PLACES = ['Station', 'Bridge', 'Opera'];
export const ACTIONS = ['play', 'rest', 'back', 'on'];
const [PLAY, REST, BACK, ON] = [0, 1, 2, 3];
const SLIP = 0.1, TINY = 1e-15;
export const SHARES = { whole: { early: 0.2, late: 0.5, both: 0.1, opera: 0.2 }, halves: { early: 0.3, late: 0.5, opera: 0.2 } };

const pay = (t, s, a, lucky) => {
  if (a !== PLAY) return [[1, 0]];
  if (s === 0) return [[1, t < 3 ? 3 : 0]];
  if (s === 1) return [[1, t >= 4 ? 3 : 0]];
  return lucky ? [[1 / 30, 30], [29 / 30, 0]] : [[1, 1]];
};
const walk = (s, a) => (a === ON ? Math.min(2, s + 1) : a === BACK ? Math.max(0, s - 1) : s);
const habit = (w, t, s) => {
  if (w === 'early') return s === 0 ? PLAY : BACK;
  if (w === 'opera') return s === 2 ? PLAY : ON;
  if (s === 0) return t >= 3 ? ON : w === 'late' ? REST : PLAY;
  return s === 1 ? PLAY : BACK;
};
const beta = (w, t, s) => { const p = [0, 0, 0, 0]; p[habit(w, t, s)] += 1 - SLIP; p[REST] += SLIP; return p; };
const add = (map, key, value) => map.set(key, (map.get(key) ?? 0) + value);

/** Laws of the coins to come, for each writer, and how often each writer stands where. */
const books = {};
function book(notebook, lucky) {
  const name = `${notebook}-${lucky}`;
  if (books[name]) return books[name];
  const start = SHARES[notebook], law = {}, after = {}, visit = {};
  for (const w of Object.keys(start)) {
    for (let t = HALF_HOURS; t >= 0; t--) for (let s = 0; s < 3; s++) {
      const total = new Map();
      if (t === HALF_HOURS) total.set(0, 1);
      else for (let a = 0; a < 4; a++) {
        const next = new Map();
        for (const [p, r] of pay(t, s, a, lucky)) for (const [g, q] of law[`${w},${t + 1},${walk(s, a)}`]) add(next, g + r, p * q);
        after[`${w},${t},${s},${a}`] = next;
        for (const [g, q] of next) add(total, g, beta(w, t, s)[a] * q);
      }
      law[`${w},${t},${s}`] = total;
    }
    const v = Array.from({ length: HALF_HOURS + 1 }, () => [0, 0, 0]); v[0][0] = 1;
    for (let t = 0; t < HALF_HOURS; t++) for (let s = 0; s < 3; s++) for (let a = 0; a < 4; a++) v[t + 1][walk(s, a)] += v[t][s] * beta(w, t, s)[a];
    visit[w] = v;
  }
  return (books[name] = { start, law, after, visit });
}

function chances(b, t, s, ask, weights) {
  const at = number => { const out = [0, 0, 0, 0]; for (const [w, m] of Object.entries(weights)) if (m > 0) beta(w, t, s).forEach((p, a) => { out[a] += m * p * (b.after[`${w},${t},${s},${a}`].get(number) ?? 0); }); return out; };
  const sum = x => x.reduce((a, c) => a + c, 0);
  let out = at(ask), used = ask;
  if (sum(out) < TINY) {
    const near = new Set(); for (const [w, m] of Object.entries(weights)) if (m > 0) for (const g of b.law[`${w},${t},${s}`].keys()) near.add(g);
    for (const g of [...near].sort((x, y) => Math.abs(x - ask) - Math.abs(y - ask) || x - y)) { out = at(g); used = g; if (sum(out) >= TINY) break; }
  }
  const total = sum(out);
  return { p: out.map(x => x / total), used };
}

/** Ask for a number and take the commonest action. sees: 'now' (place, half-hour, number) or 'history' (everything so far). */
export function evening(notebook, lucky, ask, sees) {
  const b = book(notebook, lucky);
  const weigh = (t, s, seen) => (sees === 'history' ? seen : Object.fromEntries(Object.entries(b.start).map(([w, m]) => [w, m * b.visit[w][t][s]])));
  const later = (seen, t, s, a) => Object.fromEntries(Object.entries(seen).map(([w, m]) => [w, m * beta(w, t, s)[a]]));
  const choose = (t, s, g, seen) => { const x = chances(b, t, s, g, weigh(t, s, seen)); return { ...x, a: x.p.indexOf(Math.max(...x.p)) }; };
  const mean = (t, s, g, seen) => {
    if (t === HALF_HOURS) return 0;
    const { a } = choose(t, s, g, seen), next = later(seen, t, s, a);
    return pay(t, s, a, lucky).reduce((sum, [p, r]) => sum + p * (r + mean(t + 1, walk(s, a), g - r, next)), 0);
  };
  const steps = []; let s = 0, g = ask, seen = b.start, filled = false;
  for (let t = 0; t < HALF_HOURS; t++) {
    const { a, p, used } = choose(t, s, g, seen), r = pay(t, s, a, lucky).at(-1)[1];
    if (t === 0) filled = used !== ask;
    steps.push({ place: s, action: a, coins: r, ask: g, p }); seen = later(seen, t, s, a); g -= r; s = walk(s, a);
  }
  return { received: mean(0, 0, ask, b.start), steps, filled };
}

/** Section 2: 64 pages at the Bridge. rested = pages that rested first; flat = every page brought 3 coins. */
export function count(ask, rested, flat) {
  const pages = [[0, 6, 18], [0, 3, 12], [1, 3, rested], [2, 30, 1], [2, 0, 29]].map(([a, g, n]) => [a, flat ? 3 : g, n]);
  const row = [0, 1, 2].map(a => pages.reduce((sum, [b, g, n]) => sum + (b === a && g === ask ? n : 0), 0));
  const all = [0, 1, 2].map(a => pages.reduce((sum, [b, , n]) => sum + (b === a ? n : 0), 0));
  return { pages, row, all, have: row[0] + row[1] + row[2] };
}

/** The best evening, and the number asked for as it moves. */
export const BEST = [[0, 0, 3], [0, 0, 3], [0, 0, 3], [0, 3, 0], [1, 0, 3], [1, 0, 3], [1, 0, 3], [1, 0, 3]].map(([place, action, coins]) => ({ place, action, coins }));
export function moving(ask, gamma) {
  const out = []; let g = ask;
  for (const { coins } of BEST) { out.push(g); g = (g - coins) / gamma; }
  return [...out, g];
}
