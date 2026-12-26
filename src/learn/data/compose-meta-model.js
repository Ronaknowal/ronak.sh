// Exact small models behind the labs of the lesson Compositional Meta-Learning. No training, no random numbers.

/** The lab's festival: minutes to clear each piece before the interval, to build each piece after it. */
export const BEFORE = ['monologue', 'ghost', 'musical', 'duet'];
export const AFTER = ['farce', 'court', 'circus', 'mime'];
export const CLEAR = [3, 5, 8, 6];
export const BUILD = [2, 4, 7, 5];
export const CURTAIN = [1, 2]; // ghost play then circus: the curtain stays up, 4 minutes less
export const START = [[0, 0], [0, 2], [1, 0], [1, 1], [2, 1], [2, 2], [3, 3]]; // seven seen squares; the duet and the mime hang apart

/** True minutes of all 16 pairs. rule: 'one' (clear + build) or 'two' (the longer job). */
export function minutes(rule, curtain) {
  return CLEAR.map((a, i) => BUILD.map((b, j) => (rule === 'one' ? a + b : Math.max(a, b)) - (curtain && i === CURTAIN[0] && j === CURTAIN[1] ? 4 : 0)));
}

/** fixed[i][j]: row i and column j hang together through seen squares. */
export function hangTogether(seen) {
  const rows = seen.length, cols = seen[0].length, group = Array.from({ length: rows + cols }, (_, i) => i);
  const find = x => { while (group[x] !== x) x = group[x]; return x; };
  seen.forEach((row, i) => row.forEach((s, j) => { if (s) group[find(i)] = find(rows + j); }));
  return seen.map((row, i) => row.map((_, j) => find(i) === find(rows + j)));
}

/** The sum that fits the seen squares best (least squares, smallest effects), for every square. */
export function sumAnswer(grid, seen) {
  const rows = grid.length, cols = grid[0].length, n = rows + cols;
  const a = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === j ? 1e-9 : 0)));
  seen.forEach((row, i) => row.forEach((s, j) => {
    if (!s) return;
    const c = rows + j;
    a[i][i] += 1; a[c][c] += 1; a[i][c] += 1; a[c][i] += 1; a[i][n] += grid[i][j]; a[c][n] += grid[i][j];
  }));
  for (let k = 0; k < n; k += 1) {
    let best = k;
    for (let r = k + 1; r < n; r += 1) if (Math.abs(a[r][k]) > Math.abs(a[best][k])) best = r;
    [a[k], a[best]] = [a[best], a[k]];
    for (let r = 0; r < n; r += 1) {
      if (r === k) continue;
      const f = a[r][k] / a[k][k];
      for (let c = k; c <= n; c += 1) a[r][c] -= f * a[k][c];
    }
  }
  const w = a.map((row, k) => row[n] / row[k]);
  return grid.map((row, i) => row.map((_, j) => w[i] + w[rows + j]));
}

/** Memory: the average of the seen squares that share a piece; with none, of all seen squares. */
export function nearestAnswer(grid, seen) {
  const all = [];
  grid.forEach((row, i) => row.forEach((v, j) => { if (seen[i][j]) all.push(v); }));
  const mean = list => list.reduce((s, v) => s + v, 0) / list.length;
  return grid.map((row, i) => row.map((_, j) => {
    const near = [];
    grid.forEach((r, p) => r.forEach((v, q) => { if (seen[p][q] && (p === i) !== (q === j)) near.push(v); }));
    if (seen[i][j]) near.push(grid[i][j]);
    return near.length ? mean(near) : all.length ? mean(all) : NaN;
  }));
}

/** Everything the first lab shows. */
export function fillState(rule, curtain, seen) {
  const truth = minutes(rule, curtain), fixed = hangTogether(seen), sum = sumAnswer(truth, seen), near = nearestAnswer(truth, seen);
  let hidden = 0, open = 0, sumSquares = 0, nearSquares = 0, misfit = 0, count = 0;
  truth.forEach((row, i) => row.forEach((v, j) => {
    if (seen[i][j]) { count += 1; misfit = Math.max(misfit, Math.abs(sum[i][j] - v)); return; }
    hidden += 1;
    nearSquares += (near[i][j] - v) ** 2;
    if (fixed[i][j]) sumSquares += (sum[i][j] - v) ** 2; else open += 1;
  }));
  return { truth, fixed, sum, near, hidden, open, seen: count, misfit, sumMiss: hidden > open ? Math.sqrt(sumSquares / (hidden - open)) : null, nearMiss: hidden && count ? Math.sqrt(nearSquares / hidden) : null };
}

/** The shelf by hand: two clearing crews, two building crews, three kinds of scenery. */
export const CREWS = { A: [2, 6, 3], B: [5, 1, 4], C: [1, 2, 6], D: [4, 5, 1] };
export const PAIRS = ['A+C', 'A+D', 'B+C', 'B+D'];
export const pairCurve = pair => CREWS[pair[0]].map((v, k) => v + CREWS[pair[2]][k]);

/** Which pairs fit the first `opened` timings of an evening worked by `pair`; `unseen`: this pair never worked together before. */
export function shelfState(pair, opened, unseen) {
  const evening = pairCurve(pair), fits = PAIRS.map(p => pairCurve(p).slice(0, opened).every((v, k) => v === evening[k]));
  const remembered = PAIRS.map((p, i) => fits[i] && !(unseen && p === pair));
  const other = PAIRS.filter(p => p !== pair && p[0] !== pair[0] && p[2] !== pair[2])[0];           // shares no crew
  const sideA = PAIRS.find(p => p[0] === pair[0] && p !== pair), sideB = PAIRS.find(p => p[2] === pair[2] && p !== pair);
  const corner = pairCurve(sideA).map((v, k) => v + pairCurve(sideB)[k] - pairCurve(other)[k]);
  return { evening, fits, remembered, shelfLeft: fits.filter(Boolean).length, memoryLeft: remembered.filter(Boolean).length, corner, cornerFrom: [sideA, sideB, other] };
}
