/* Models behind the labs of the dialogue systems lesson. The same arithmetic as confirm_policy.py and booking.py. */

export const SLOTS = ['people', 'day', 'time', 'area', 'food'];

/* ---- one mistake in a conversation of eight turns ---- */

export const LAB_TURNS = 8;
/** One detail arrives in each of the first five turns; the last three turns change nothing. */
export const LAB_UPDATES = [['day', 'Fri'], ['people', '5'], ['area', 'river'], ['time', '19:30'], ['food', 'Thai']];
const MISHEARD = { day: 'Thu', people: '9', area: 'any', time: '18:30', food: 'any' };

/** `repair` is the turn at which the user corrects the detail; a value above LAB_TURNS means never. */
export function persist(mistake, repair) {
  const slot = LAB_UPDATES[mistake - 1][0], rows = [];
  for (let turn = 1; turn <= LAB_TURNS; turn += 1) {
    const cells = {};
    LAB_UPDATES.forEach(([name, value], i) => { if (i < turn) cells[name] = { value }; });
    if (turn >= mistake && turn < repair) cells[slot] = { value: MISHEARD[slot], error: turn === mistake ? 'new' : 'carried' };
    rows.push({ turn, cells });
  }
  const wrong = Math.max(0, Math.min(repair, LAB_TURNS + 1) - mistake);
  return { slot, rows, wrong, update: (LAB_TURNS - 1) / LAB_TURNS, slotAccuracy: 1 - wrong / (LAB_TURNS * SLOTS.length), joint: 1 - wrong / LAB_TURNS };
}

/* ---- accept, confirm or ask again: costs in turns ---- */

export const HEARINGS = [[0.99, 0.45], [0.9, 0.25], [0.7, 0.15], [0.4, 0.15]];
export const MOVES = ['accept', 'implicit', 'explicit', 'ask again'];

export function moveCosts(p, again, notices, wrong = 20) {
  const miss = 1 - p;
  return { accept: miss * wrong, implicit: 0.2 + miss * (notices * 2 + (1 - notices) * wrong), explicit: 1 + miss * 2, 'ask again': 1 + again };
}
export const cheapest = costs => MOVES.reduce((best, move) => (costs[move] < costs[best] - 1e-12 ? move : best), MOVES[0]);

export function settle(notices, wrong = 20, rounds = 200) {
  let C = 0;
  const history = [0];
  for (let i = 0; i < rounds; i += 1) {
    C = HEARINGS.reduce((sum, [p, share]) => sum + share * Math.min(...Object.values(moveCosts(p, C, notices, wrong))), 0);
    history.push(C);
  }
  return { C, history };
}

/** Where the cheapest move changes, as [belief from which it holds, move]. Every cost is a straight line in
 * the belief, so the changes can only lie where two lines cross. */
export function tiers(notices, wrong = 20) {
  const { C } = settle(notices, wrong), at = p => moveCosts(p, C, notices, wrong), low = at(0), high = at(1), cuts = [0, 1];
  MOVES.forEach((a, i) => MOVES.slice(i + 1).forEach(b => {
    const from = low[a] - low[b], to = high[a] - high[b];
    if (from * to < 0) cuts.push(from / (from - to));
  }));
  cuts.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i + 1 < cuts.length; i += 1) {
    if (cuts[i + 1] - cuts[i] < 1e-9) continue;
    const move = cheapest(at((cuts[i] + cuts[i + 1]) / 2));
    if (!out.length || out[out.length - 1][1] !== move) out.push([out.length ? cuts[i] : 0, move]);
  }
  return out;
}

/** Print numbers with the same number of decimals, at least two and enough that different ones look different. */
export function apart(values, extra = []) {
  const all = [...values, ...extra], clash = d => all.some((a, i) => all.some((b, j) => j > i && Math.abs(a - b) > 1e-9 && a.toFixed(d) === b.toFixed(d)));
  let d = 2;
  while (d < 6 && clash(d)) d += 1;
  return values.map(v => v.toFixed(d));
}

export function policyFor(notices, wrong = 20) {
  const { C } = settle(notices, wrong);
  return HEARINGS.map(([p]) => cheapest(moveCosts(p, C, notices, wrong)));
}

/** Expected cost of a fixed policy for users who notice with this chance. Asking again starts over, so solve for C. */
export function costOf(policy, notices, wrong = 20) {
  let rest = 0, repeat = 0;
  HEARINGS.forEach(([p, share], i) => {
    if (policy[i] === 'ask again') { repeat += share; rest += share; } else rest += share * moveCosts(p, 0, notices, wrong)[policy[i]];
  });
  return rest / (1 - repeat);
}
