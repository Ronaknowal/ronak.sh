/* The week at a new school, worked out exactly in the page.
 *
 * Walks: classroom to a door 2 minutes, door to door 2, classroom to the hall 1, hall to a door 1 + extra.
 * A belief is the list of past shares with the empty doors crossed out, so a set of crossed doors describes it.
 */
export const PAST = [0.4, 0.3, 0.2, 0.1];
export const EVEN = [0.25, 0.25, 0.25, 0.25];
const TO = 2, HALL = 1;

/** Cross out the empty doors and divide by what is left. */
export function belief(shares, empty = []) {
  const left = shares.map((p, i) => (empty.includes(i) ? 0 : p)), sum = left.reduce((a, b) => a + b, 0);
  return left.map(p => p / sum);
}

const members = (set, n) => Array.from({ length: n }, (_, i) => i).filter(i => set & (1 << i));

/** Mean minutes with tea in the breaks that are left. `rule`: held, dropped, likeliest, list, map, always, best. */
export function weekValue(rule, { shares = PAST, minutes = 8, extra = 1, breaks = 5 } = {}) {
  const n = shares.length, known = Math.max(0, minutes - TO), memo = new Map();
  const after = HALL + 1 + extra;                                     // minute at the door when the map is read first
  const viaMap = k => Math.max(0, minutes - after) + (k - 1) * known;
  if (rule === 'known') return breaks * known;
  if (rule === 'always') return breaks * Math.max(0, minutes - after);
  if (rule === 'map') return breaks ? viaMap(breaks) : 0;
  const drawn = rule === 'held' || rule === 'dropped', once = rule === 'held' || rule === 'likeliest';
  const start = (set, k) => {
    if (!k) return 0;
    const best = trip(set, TO, k);
    return rule === 'best' ? Math.max(best, viaMap(k)) : best;
  };
  function trip(set, t, k) {
    if (t > minutes) return start(set, k - 1);
    const key = `${set}|${t}|${k}`;
    if (memo.has(key)) return memo.get(key);
    const b = belief(shares, members(set, n)), open = b.map((p, i) => [p, i]).filter(([p]) => p > 0);
    const worth = ([p, d]) => p * (minutes - t + (k - 1) * known)
      + (p > 1 - 1e-12 ? 0 : (1 - p) * (once ? start(set | (1 << d), k - 1) : trip(set | (1 << d), t + TO, k)));
    const likeliest = open.reduce((a, c) => (c[0] > a[0] + 1e-12 ? c : a));
    let value;
    if (drawn) value = open.reduce((s, c) => s + c[0] * worth(c), 0);
    else if (rule === 'best') value = Math.max(start(set, k - 1), ...open.map(worth));
    else value = worth(likeliest);
    memo.set(key, value);
    return value;
  }
  return start(0, breaks);
}

/** What the best plan does first: 'map', 'door', or 'tie'. */
export function firstWalk(options) {
  const breaks = options.breaks, viaMap = weekValue('map', options), list = weekValue('list', options);
  // after the first door the best plan never gains by turning back to the hall: checked against 'best' in check_labs.mjs
  return Math.abs(viaMap - list) < 1e-9 ? 'tie' : breaks && viaMap > list ? 'map' : 'door';
}

/** A small repeatable stream of numbers for drawn guesses. */
export function stream(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** One played week. Each break: the walks [what, from minute, to minute], minutes with tea, belief before it. */
export function playWeek(rule, school, seed = 1, { shares = PAST, minutes = 8, breaks = 5 } = {}) {
  const random = stream(seed), empty = [], days = [];
  let known = false;
  for (let k = 0; k < breaks; k++) {
    const before = belief(shares, known ? shares.map((_, i) => i).filter(i => i !== school) : empty), walks = [];
    let t = 0, tea = 0, done = false;
    if (rule === 'map' && !known) { walks.push(['map', 0, HALL]); t = HALL; known = true; }
    while (!done && t + TO <= minutes) {
      const b = belief(shares, known ? shares.map((_, i) => i).filter(i => i !== school) : empty);
      let d;
      if (rule === 'held' || rule === 'dropped') { let u = random(); d = b.findIndex(p => (u -= p) < 0); if (d < 0) d = b.lastIndexOf(Math.max(...b)); } else d = b.indexOf(Math.max(...b));
      walks.push([d, t, t + TO]);
      t += TO;
      if (d === school) { tea = minutes - t; known = true; done = true; } else { empty.push(d); if (rule === 'held') done = true; }
    }
    days.push({ before, walks, end: t, tea, known });
  }
  return days;
}

/** The small learned belief: a common start plus one row of four numbers for every empty door, then a softmax. */
export function learnedBelief(W, empty = []) {
  const score = W[0].map((v, j) => v + empty.reduce((s, d) => s + W[1 + d][j], 0)), top = Math.max(...score), e = score.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0);
  return e.map(v => v / sum);
}
