/* The date rules and the audit of the knowledge graph lesson, as in build_graph.py, builds.py and audit.py.
 * Days are whole numbers counted from 1 January 1970. Ranges are half-open: first day in, last day out. */

export const day = iso => Math.round(Date.parse(`${iso}T00:00:00Z`) / 864e5);
export const iso = d => new Date(d * 864e5).toISOString().slice(0, 10);
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const spoken = d => { const [y, m, n] = iso(d).split('-').map(Number); return `${n} ${months[m - 1]} ${y}`; };
const MIN = -Infinity, MAX = Infinity;

const D = (a, b) => [day(a), b ? day(b) : day(a) + 1];
/** The seven texts of the opening. `start` and `end` are ranges already read from the words. */
export const texts = [
  { id: 'd1', day: day('2023-06-10'), source: 'Cedar Labs staff page', words: 'Maya Chen joined Cedar Labs in 2019.', claims: [['works_for', 'Cedar Labs', 'holds', D('2019-01-01', '2020-01-01')]] },
  { id: 'd2', day: day('2024-03-05'), source: 'Harbour Post', words: 'Maya Chen left Cedar Labs in Porto for a job at Northwind Bank.', claims: [['works_for', 'Cedar Labs', 'ended'], ['works_for', 'Northwind Bank', 'named']] },
  { id: 'd3', day: day('2024-03-13'), source: 'Trade Letter', words: 'Maya Chen started at Northwind Bank last week.', claims: [['works_for', 'Northwind Bank', 'holds', D('2024-03-04', '2024-03-11')]] },
  { id: 'd4', day: day('2024-03-14'), source: 'City Digest', words: 'Maya Chen started at Northwind Bank last week, the Trade Letter reports.', claims: [['works_for', 'Northwind Bank', 'holds', D('2024-03-04', '2024-03-11')]] },
  { id: 'd5', day: day('2024-04-20'), source: 'Northwind Bank staff page', words: 'Maya Chen, our head of data, has been with Northwind Bank since 1 April 2024.', claims: [['works_for', 'Northwind Bank', 'holds', D('2024-04-01')]] },
  { id: 'd6', day: day('2024-05-18'), source: 'concert programme', words: 'Maya Chen, violin, has played with the Porto Quartet since 2016.', claims: [['plays_with', 'Porto Quartet', 'holds', D('2016-01-01', '2017-01-01')]] },
  { id: 'd7', day: day('2025-09-02'), source: 'Harbour Post', words: 'Maya Chen, formerly of Northwind Bank, now works at Tidal Works.', claims: [['works_for', 'Northwind Bank', 'ended'], ['works_for', 'Tidal Works', 'holds']] },
];
export const rightLinks = texts.map(t => (t.id === 'd6' ? 'violin' : 'data'));

/** One claim to [start from, start before, end from, end before]. */
export function ranges(says, t, start) {
  if (says === 'holds') return [start ? start[0] : MIN, Math.min(start ? start[1] : MAX, t + 1), t + 1, MAX];
  if (says === 'ended') return [MIN, MAX, MIN, t + 1];
  return [MIN, MAX, MIN, MAX];
}
export function claimsOf(person, links = rightLinks, upTo = texts.length) {
  return texts.slice(0, upTo).flatMap((t, i) => (links[i] === person
    ? t.claims.map(([relation, second, says, start]) => ({ text: t.id, at: t.day, relation, second, says, start, r: ranges(says, t.day, start) })) : []));
}

/** Largest groups of ranges that share a day. */
function agreeing(list) {
  let groups = [];
  for (const low of [...new Set(list.map(x => x[0]))].sort((a, b) => a - b)) {
    const group = list.filter(([a, b]) => a <= low && low < b).map(x => x[2]);
    if (groups.some(g => group.every(k => g.includes(k)))) continue;
    groups = [...groups.filter(g => !g.every(k => group.includes(k))), group];
  }
  return groups;
}
/** Every pair of a start range and an end range that some texts agree on. The seven texts hold no second stay. */
export function readings(claims) {
  const at = side => agreeing(claims.map((c, i) => [c.r[side], c.r[side + 1], i])), out = [];
  for (const s of at(0)) for (const e of at(2)) {
    const r = [Math.max(...s.map(i => claims[i].r[0])), Math.min(...s.map(i => claims[i].r[1])), Math.max(...e.map(i => claims[i].r[2])), Math.min(...e.map(i => claims[i].r[3]))];
    if (r[0] < r[3] - 1) out.push(r);
  }
  return out;
}
export const holdsOn = ([a, b, c, d], t) => (t < a || t >= d - 1 ? 'no' : b - 1 <= t && t < c ? 'certain' : 'possible');

/** 'yes', 'no', 'possible' or 'disputed' for one relation to one second entry. */
export function status(claims, t) {
  const states = new Set(readings(claims).map(r => holdsOn(r, t)));
  return states.size > 1 ? 'disputed' : states.has('certain') ? 'yes' : [...states][0];
}
const open = claims => {
  if (claims.every(c => c.says === 'named')) return 'possible';
  const states = new Set(readings(claims).map(r => r[3] === MAX));
  return states.size > 1 ? 'disputed' : states.has(true) ? 'yes' : 'no';
};
/** Where did this person work (or play)? `t` null asks for the latest that the texts say. */
export function answer(claims, relation, t) {
  const pairs = {};
  claims.filter(c => c.relation === relation).forEach(c => { (pairs[c.second] ??= []).push(c); });
  const found = Object.keys(pairs).sort().map(k => [k, t === null ? open(pairs[k]) : status(pairs[k], t), pairs[k]]).filter(x => x[1] === 'yes' || x[1] === 'disputed');
  const kind = !found.length ? 'not stated' : found.some(x => x[1] === 'disputed') ? 'disputed' : 'entries';
  return { kind, entries: found.map(x => x[0]), used: found.flatMap(x => x[2]) };
}
/** The answer with a smallest set of texts that gives it. */
export function withEvidence(claims, relation, t) {
  const same = (a, b) => a.kind === b.kind && a.entries.join() === b.entries.join(), full = answer(claims, relation, t);
  let used = full.used;
  for (const c of [...used]) { const rest = used.filter(x => x !== c); if (rest.length && same(answer(rest, relation, t), full)) used = rest; }
  return { ...full, texts: [...new Set(used.map(c => c.text))] };
}
/** The simple store: one job, replaced by whichever job the newest text gives. */
export function overwritten(claims) {
  const jobs = claims.filter(c => c.relation === 'works_for' && c.says !== 'ended');
  return jobs.length ? jobs[jobs.length - 1] : null;
}

/* ------------------------------------------------------------ one hour of reading */
export function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** 200 entries; each is a list of facts, true = right. A tenth of all facts is wrong. */
export function graph(layout, seed = 11) {
  const rnd = random(seed), entries = Array.from({ length: 200 }, () => Array([1, 2, 3, 4, 6, 10][Math.floor(rnd() * 6)]).fill(true));
  let left = Math.round(0.1 * entries.reduce((n, e) => n + e.length, 0));
  if (layout === 'scattered') shuffle(entries.flatMap((e, i) => e.map((_, j) => [i, j])), rnd).slice(0, left).forEach(([i, j]) => { entries[i][j] = false; });
  else for (const i of shuffle(entries.map((_, k) => k), rnd)) for (let j = 0; j < entries[i].length; j++) if (left && rnd() < (layout === 'together' ? 0.6 : 1)) { entries[i][j] = false; left--; }
  return entries;
}
export const FIND = 45, CHECK = 25, HOUR = 3600;
/** Read for one hour: entries drawn in proportion to their facts, up to m facts of each. */
export function oneHour(entries, m, rnd) {
  const owners = entries.flatMap((e, i) => e.map(() => i)), read = [];
  for (let left = HOUR; ;) {
    const e = entries[owners[Math.floor(rnd() * owners.length)]], n = Math.min(m, e.length);
    left -= FIND + CHECK * n;
    if (left < 0) break;
    read.push(n === e.length ? [...e] : shuffle(e, rnd).slice(0, n));
  }
  return read;
}
export function estimate(read) {
  const shares = read.map(f => f.filter(Boolean).length / f.length), n = shares.length, p = shares.reduce((a, b) => a + b, 0) / n;
  const se = Math.sqrt(shares.reduce((a, b) => a + (b - p) ** 2, 0) / (n - 1) / n);
  /* Nothing wrong found: with 95% confidence at most 1 − 0.05^(1/n) is wrong. */
  return { p, lo: p === 1 ? 0.05 ** (1 / n) : Math.max(0, p - 1.96 * se), hi: Math.min(1, p + 1.96 * se), facts: read.reduce((a, f) => a + f.length, 0), clean: p === 1 };
}
