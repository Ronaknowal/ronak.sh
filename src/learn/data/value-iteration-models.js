/* Exact models behind the drawings and labs of the value and policy iteration lesson. They repeat
   the rules of public/learn-code/value-iteration/solvers.py, one_state.py and cash_or_contract.py.
   The map itself comes from the MDP lesson's model file. */
import { LIVE, TIE, actionValues, gridWorld, valueOf } from './mdp-models.js';

export const GRID = gridWorld(-1);
const live = v => v.slice(0, LIVE);
/** The first action that is best up to rounding, in the order up, down, left, right. */
export const firstBest = row => { const most = Math.max(...row); return row.findIndex(x => x >= most - TIE); };

/* ------------------------------------------------------------ policy iteration on the grid */

export const policyValue = (moves, g = 0.9) => live(valueOf(moves, GRID, g));
export const gridActionValues = (v, g = 0.9) => actionValues([...live(v), 0, 0], GRID, g);
/** One round: every action that another one beats is replaced. */
export function improveOnce(moves, g = 0.9) {
  const v = policyValue(moves, g), q = gridActionValues(v, g);
  const better = q.map((row, s) => Math.max(...row) > row[moves[s]] + TIE);
  return { v, q, better, moves: moves.map((a, s) => (better[s] ? firstBest(q[s]) : a)) };
}
export function policyIteration(moves, g = 0.9) {
  const rounds = [];
  for (let k = 0; k < 100; k += 1) {
    const step = improveOnce(moves, g);
    rounds.push({ moves, v: step.v });
    if (!step.better.some(Boolean)) break;
    moves = step.moves;
  }
  return rounds;
}
/** n steps of the new policy, then the old one for ever, seen from cell `s`. */
export function staircase(old, next, s, steps, g = 0.9) {
  let u = policyValue(old, g);
  const row = [u[s]];
  for (let n = 1; n <= steps; n += 1) { const q = gridActionValues(u, g); u = next.map((a, i) => q[i][a]); row.push(u[s]); }
  return row;
}

/* ------------------------------------------------------------ one state, three jobs */

export const JOBS = [{ pay: 5, on: 0.2 }, { pay: 3, on: 0.7 }, { pay: 1.2, on: 0.95 }];
export const jobLines = (V, g) => JOBS.map(({ pay, on }) => pay + g * on * V);
export const jobWorth = (j, g) => JOBS[j].pay / (1 - g * JOBS[j].on);
export const jobSweeps = (g, small = 0.01) => {
  const V = [0];
  while (V.length < 2 || V[V.length - 1] - V[V.length - 2] >= small) V.push(Math.max(...jobLines(V[V.length - 1], g)));
  return V;
};
export const jobRounds = g => {
  const seen = [];
  for (let j = 0; ;) {
    const v = jobWorth(j, g), q = jobLines(v, g), most = Math.max(...q);
    seen.push({ job: j, v });
    if (most <= q[j] + TIE) return seen;
    j = q.indexOf(most);
  }
};

/* ------------------------------------------------------------ stopping value iteration */

const OFFER = {
  P: [[[0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 1, 0]]], r: [[10, 0.11], [0.11, 0.11]],
};
const worldOf = name => (name === 'offer' ? OFFER : { P: GRID.P, r: GRID.r });
const qOf = (world, V, g) => world.r.map((row, s) => row.map((x, a) => x + g * world.P[s][a].reduce((sum, p, t) => sum + p * (V[t] ?? 0), 0)));
/** Largest loss of a policy in any state, from repeated exact improvement (grid) or by formula (offer). */
function trueLoss(name, pi, g) {
  if (name === 'offer') { const contract = 0.11 / (1 - g), best = Math.max(10, contract); return best - (pi[0] ? contract : 10); }
  const rounds = policyIteration(pi, g), best = rounds[rounds.length - 1].v, own = rounds[0].v;
  return Math.max(...best.map((x, s) => x - own[s]));
}
/** Run until the largest change is below `small`. */
export function stopWhenSmall(name, g, small) {
  const world = worldOf(name);
  let V = world.r.map(() => 0);
  for (let k = 1; ; k += 1) {
    const q = qOf(world, V, g), next = q.map(row => Math.max(...row)), change = next.map((x, s) => x - V[s]);
    V = next;
    const largest = Math.max(...change.map(Math.abs));
    if (largest < small || k >= 20000) {
      const withEnd = [...change, 0], span = Math.max(...withEnd) - Math.min(...withEnd), pi = q.map(firstBest);
      return { sweeps: k, largest, span, pi, V, loss: trueLoss(name, pi, g), boundLargest: 2 * g * largest / (1 - g), boundSpan: g * span / (1 - g) };
    }
  }
}
