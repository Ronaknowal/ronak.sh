/* The repair desk of the Monte Carlo and TD lesson. States: 0 Post, 1 Counter, 2 Test, 3 Fix.
 * A sheet is a list of [state, reward, state after]; null after the last test. */

export const stateNames = ['Post', 'Counter', 'Test', 'Fix'];
export const trueValues = [5, 4, 4, 6];
const POST = 0, COUNTER = 1, TEST = 2, FIX = 3;

export function finishedSheet(start, failures) {
  const sheet = [[start, start === POST ? 1 : 0, TEST]];
  for (let i = 0; i < failures; i++) sheet.push([TEST, 1, FIX], [FIX, 2, TEST]);
  sheet.push([TEST, 1, null]);
  return sheet;
}
const nextValue = (V, after) => (after === null ? 0 : V[after]);

export function returns(sheet) {
  let G = 0;
  return [...sheet].reverse().map(([, reward]) => (G = reward + G)).reverse();
}

/* ---------------------------------------------------------- how far to look */

const moves = [[[1, 1, TEST]], [[1, 0, TEST]], [[0.5, 1, null], [0.5, 1, FIX]], [[1, 2, TEST]]];

/** Exact mean and variance of the n-step target; n = Infinity looks to the end. */
export function targetMoments(start, n, V) {
  let mean = 0, square = 0;
  const paths = [[start, 0, 1, 0]];
  while (paths.length) {
    const [state, total, chance, steps] = paths.pop();
    if (state === null || steps === n || chance < 1e-15) {
      const G = total + nextValue(V, state);
      mean += chance * G;
      square += chance * G * G;
      continue;
    }
    for (const [p, reward, after] of moves[state]) paths.push([after, total + reward, chance * p, steps + 1]);
  }
  return { mean, bias: mean - trueValues[start], variance: Math.max(0, square - mean * mean) };
}

/* ------------------------------------------------------------ batch answers */

export const pile = [[POST, 0], [COUNTER, 1], [COUNTER, 0], [COUNTER, 2], [COUNTER, 0], [COUNTER, 0], [COUNTER, 3], [COUNTER, 0]];

/** Solve (I - P) V = r by elimination; states without a visit stay null. */
export function batchAnswers(sheets) {
  const N = [0, 0, 0, 0], sum = [0, 0, 0, 0], reward = [0, 0, 0, 0], count = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
  for (const sheet of sheets) {
    const G = returns(sheet);
    sheet.forEach(([s, r, after], t) => { N[s] += 1; sum[s] += G[t]; reward[s] += r; if (after !== null) count[s][after] += 1; });
  }
  const mc = N.map((n, s) => (n ? sum[s] / n : null));
  const A = N.map((n, s) => [0, 1, 2, 3].map(j => (s === j ? 1 : 0) - (n ? count[s][j] / n : 0)).concat(n ? reward[s] / n : 0));
  for (let i = 0; i < 4; i++) {
    let pivot = i;
    for (let j = i; j < 4; j++) if (Math.abs(A[j][i]) > Math.abs(A[pivot][i])) pivot = j;
    [A[i], A[pivot]] = [A[pivot], A[i]];
    for (let j = 0; j < 4; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k < 5; k++) A[j][k] -= f * A[i][k]; }
  }
  const td = N.map((n, s) => (n ? A[s][4] / A[s][s] : null));
  const tests = N[TEST], failed = count[TEST][FIX];
  const gaps = V => sheets.reduce((total, sheet) => { const G = returns(sheet); return total + sheet.reduce((a, [s], t) => a + (G[t] - V[s]) ** 2, 0); }, 0);
  const errors = V => sheets.reduce((total, sheet) => total + sheet.reduce((a, [s, r, after]) => a + (r + nextValue(V, after) - V[s]) ** 2, 0), 0);
  return { N, mc, td, tests, failed, gaps: { mc: gaps(mc), td: gaps(td) }, errors: { mc: errors(mc), td: errors(td) } };
}

/* ------------------------------------------------------- forward and backward */

export const viewSheets = { repeat: finishedSheet(POST, 1), once: [[POST, 1, TEST], [TEST, 1, null]] };

export function lambdaReturns(sheet, V, lam) {
  let G = nextValue(V, sheet[sheet.length - 1][2]);
  return [...sheet].reverse().map(([, r, after]) => (G = r + (1 - lam) * nextValue(V, after) + lam * G)).reverse();
}
/** Forward view, applied when the sheet is finished. */
export function forwardView(sheet, V, alpha, lam) {
  const change = [0, 0, 0, 0], G = lambdaReturns(sheet, V, lam);
  sheet.forEach(([s], t) => { change[s] += alpha * (G[t] - V[s]); });
  return change;
}
/** Backward view, one row for every step: TD error, trace and change so far. */
export function backwardView(sheet, V0, alpha, lam, online) {
  let V = [...V0], z = [0, 0, 0, 0], change = [0, 0, 0, 0];
  return sheet.map(([s, r, after]) => {
    const delta = r + nextValue(V, after) - V[s];
    z = z.map((value, i) => lam * value + (i === s ? 1 : 0));
    change = change.map((value, i) => value + alpha * delta * z[i]);
    if (online) V = V0.map((value, i) => value + change[i]);
    return { state: s, reward: r, after, delta, z, change };
  });
}
export const sizeOf = v => Math.sqrt(v.reduce((a, x) => a + x * x, 0));
