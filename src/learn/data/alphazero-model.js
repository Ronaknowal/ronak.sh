/* The slot board of the AlphaZero lesson, computed in the page. The same rules as slot_board.py:
 * scores closer than TIE count as equal, and then the lowest slot is taken. */

export const TIE = 1e-9;
export const HEIGHTS = [2, 4, 2, 4];
const SLOTS = 4, TALL = 4, PLACES = 16;

const lines = [];
for (let x = 0; x < SLOTS; x++) for (let y = 0; y < TALL; y++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
  const cells = [0, 1, 2].map(i => [x + i * dx, y + i * dy]);
  if (cells.every(([a, b]) => a >= 0 && a < SLOTS && b >= 0 && b < HEIGHTS[a])) lines.push(cells.reduce((m, [a, b]) => m | (1 << (a * TALL + b)), 0));
}
const bits = m => { let n = 0; for (let k = m; k; k &= k - 1) n++; return n; };
export const lineCount = lines.length;

let board = null;
/** Every position that can occur: child, ends, result, legal, true results q and v, and the hunch. Built once. */
export function getBoard() {
  if (board) return board;
  const position = [[0, 0]], number = new Map([[0, 0]]), child = [], result = [], ends = [], legal = [];
  for (let s = 0; s < position.length; s++) {
    const [mine, other] = position[s], c = [-1, -1, -1, -1], r = [0, 0, 0, 0], e = [false, false, false, false], ok = [false, false, false, false];
    for (let a = 0; a < SLOTS; a++) {
      const y = bits(((mine | other) >> (a * TALL)) & 15);
      if (y === HEIGHTS[a]) continue;
      ok[a] = true;
      const after = mine | (1 << (a * TALL + y));
      if (lines.some(m => (after & m) === m)) { e[a] = true; r[a] = 1; }
      else if (bits(after | other) === 12) e[a] = true;
      else {
        const key = other * 65536 + after;
        if (!number.has(key)) { number.set(key, position.length); position.push([other, after]); }
        c[a] = number.get(key);
      }
    }
    child.push(c); result.push(r); ends.push(e); legal.push(ok);
  }
  const size = position.length, discs = position.map(([a, b]) => bits(a | b)), q = Array(size), v = Array(size).fill(0);
  const order = position.map((_, s) => s).sort((a, b) => discs[b] - discs[a]);
  for (const s of order) { q[s] = legal[s].map((ok, a) => (!ok ? null : ends[s][a] ? result[s][a] : 0 - v[child[s][a]])); v[s] = Math.max(...q[s].filter(x => x !== null)); }
  const through = Array(PLACES).fill(0);
  for (const m of lines) for (let p = 0; p < PLACES; p++) if (m >> p & 1) through[p]++;
  const prior = position.map(([a, b], s) => {
    const w = legal[s].map((ok, x) => (ok ? through[x * TALL + bits(((a | b) >> (x * TALL)) & 15)] : 0)), sum = w.reduce((p, n) => p + n, 0);
    return w.map(n => n / sum);
  });
  const value = position.map(([a, b]) => (lines.filter(m => (a & m) && !(b & m)).length - lines.filter(m => (b & m) && !(a & m)).length) / 10);
  board = { size, position, child, result, ends, legal, discs, q, v, prior, value };
  return board;
}

/** The position after these slots, counted from 1, from the empty board. */
export const after = (...moves) => moves.reduce((s, a) => getBoard().child[s][a - 1], 0);
/** 'A', 'B' or '' at slot x, height y. */
export function discAt(s, x, y) {
  const { position, discs } = getBoard(), [mine, other] = position[s], bit = 1 << (x * TALL + y);
  const [alma, bruno] = discs[s] % 2 === 0 ? [mine, other] : [other, mine];
  return alma & bit ? 'A' : bruno & bit ? 'B' : '';
}
export const evenChances = legal => { const n = legal.filter(Boolean).length; return legal.map(ok => (ok ? 1 / n : 0)); };

export function firstBest(score) {
  const top = Math.max(...score);
  return score.findIndex(x => x >= top - TIE);
}

/** Terms of the selection score at a place of the tree. An untried move has mean 0. */
export function terms(place, cPuct = 1.25) {
  const n = place.N.reduce((a, b) => a + b, 0);
  return place.N.map((count, a) => (place.legal[a] ? { mean: count ? place.W[a] / count : 0, bonus: cPuct * place.prior[a] * Math.sqrt(1 + n) / (1 + count) } : null));
}

/** A search that can be continued. `world` has child, ends, result and legal; prior(s) and value(s) are functions. */
export function startSearch(world, root, prior, value) {
  const make = s => ({ s, legal: world.legal[s], prior: prior(s), value: value(s), N: [0, 0, 0, 0], W: [0, 0, 0, 0], kid: [null, null, null, null] });
  const top = make(root), log = [];
  const simulate = () => {
    const path = [];
    let place = top, back, how;
    for (;;) {
      const t = terms(place), a = firstBest(t.map(x => (x ? x.mean + x.bonus : -Infinity)));
      path.push([place, a]);
      if (world.ends[place.s][a]) { back = world.result[place.s][a]; how = 'end'; break; }
      if (!place.kid[a]) { place.kid[a] = make(world.child[place.s][a]); back = -place.kid[a].value; how = 'new'; break; }
      place = place.kid[a];
    }
    for (let i = path.length - 1, x = back; i >= 0; i--, x = -x) { const [p, a] = path[i]; p.N[a] += 1; p.W[a] += x; }
    const atRoot = path.length % 2 ? back : -back;
    log.push({ path: path.map(([, a]) => a + 1), atRoot: atRoot || 0, how });
  };
  return { top, log, simulate };
}

export function visits(world, root, prior, value, nSim) {
  const search = startSearch(world, root, prior, value);
  for (let i = 0; i < nSim; i++) search.simulate();
  return search.top.N;
}

/** One place with known values: visits after nSim selections. */
export function flatVisits(q, prior, nSim, cPuct = 1.25) {
  const N = q.map(() => 0);
  for (let i = 0; i < nSim; i++) N[firstBest(q.map((x, a) => (N[a] ? x : 0) + cPuct * prior[a] * Math.sqrt(1 + i) / (1 + N[a])))] += 1;
  return N;
}

let futures = null;
/** future_id of every board, and the table that is left without the boards. */
export function getFutures() {
  if (futures) return futures;
  const b = getBoard(), id = Array(b.size), known = new Map(), one = [];
  const byDiscs = Array.from({ length: 12 }, () => []);
  b.discs.forEach((n, s) => byDiscs[n].push(s));
  for (let n = 11; n >= 0; n--) for (const s of byDiscs[n]) {
    const key = b.legal[s].map((ok, a) => (!ok ? 'x' : b.ends[s][a] ? `e${b.result[s][a]}` : id[b.child[s][a]])).join('|');
    if (!known.has(key)) { known.set(key, one.length); one.push(s); }
    id[s] = known.get(key);
  }
  const table = { child: one.map(s => b.child[s].map(c => (c >= 0 ? id[c] : -1))), ends: one.map(s => b.ends[s]), result: one.map(s => b.result[s]), legal: one.map(s => b.legal[s]), discs: one.map(s => b.discs[s]) };
  futures = { id, table, size: one.length };
  return futures;
}

/** Our own faults: about this share of the arrows leads to another number with as many discs and the same open slots, if there is one.
 * The draws are fixed, so the same share always gives the same faults. */
export function wrongArrows(table, share) {
  let x = 20;
  const random = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
  const key = i => `${table.discs[i]}|${table.legal[i].join()}`, groups = new Map();
  table.discs.forEach((_, i) => groups.set(key(i), [...(groups.get(key(i)) || []), i]));
  return table.child.map(row => row.map(to => {
    if (to < 0 || random() >= share) return to;
    const others = groups.get(key(to)).filter(i => i !== to);
    return others.length ? others[Math.floor(random() * others.length)] : to;
  }));
}
