/* The two bridges, computed in the page. public/learn-code/pomdp holds the same rules in Python;
 * docs/teaching/skill-conformance-review/partial-observability-belief-states-recurrent-policies/check_models.py compares the two.
 * A belief is one number, the chance that the north bridge is open. */

export const LOOKS = 8, PRIZE = 30, SWAP = 0.05, RIGHT = 0.75, FOG = 0.4;
export const READINGS = ['N', 'S', 'F'];

/** Chance of a reading if [north, south] is open; `right` is the chance that a visible flash is right. */
export const lampChance = (reading, right = RIGHT) => {
  if (reading === 'F') return [FOG, FOG];
  const good = (1 - FOG) * right, bad = (1 - FOG) * (1 - right);
  return reading === 'N' ? [good, bad] : [bad, good];
};
export const move = (b, swap = SWAP) => b * (1 - swap) + (1 - b) * swap;
/** { north, south, chance, b }: the two weighed parts, their sum and the new belief. */
export const weigh = (b, reading, right = RIGHT) => {
  const [n, s] = lampChance(reading, right), north = b * n, south = (1 - b) * s, chance = north + south;
  return { north, south, chance, b: chance > 0 ? north / chance : b };
};
/** One entry per reading: belief before, after the move, and the weighed parts. */
export const trace = (readings, { right = RIGHT, swap = SWAP, start = 0.5 } = {}) => {
  let b = start;
  return [...readings].map((reading, i) => {
    const before = b, moved = i ? move(b, swap) : b, parts = weigh(moved, reading, right);
    b = parts.b;
    return { reading, before, moved, ...parts };
  });
};
export const beliefAfter = (readings, options) => { const t = trace(readings, options); return t[t.length - 1].b; };

/* ------------------------------------------------ value: lines a + c b over the belief b */

export const at = (line, b) => line.at0 + (line.at1 - line.at0) * b;
export const LEAVE = [{ at0: -PRIZE, at1: PRIZE, act: 'north' }, { at0: PRIZE, at1: -PRIZE, act: 'south' }];
export const upperEdge = (lines, tol = 1e-9) => {
  const slope = l => l.at1 - l.at0, kept = [];
  let now = lines.reduce((x, y) => (y.at0 > x.at0 + tol || (Math.abs(y.at0 - x.at0) <= tol && slope(y) > slope(x)) ? y : x)), b = 0;
  for (;;) {
    kept.push(now);
    let next = null, where = Infinity;
    for (const l of lines) {
      if (slope(l) <= slope(now) + tol) continue;
      const cross = (now.at0 - l.at0) / (slope(l) - slope(now));
      if (cross < where - tol || (cross <= where + tol && slope(l) > slope(next))) { next = l; where = Math.min(where, cross); }
    }
    b = Math.max(b, where);
    if (!next || b >= 1 - tol) return kept;
    now = next;
  }
};
/** Every plan "wait, then follow one of these lines, chosen by the reading". */
export const lookLines = (lines, price = 1, prune = true) => {
  let plans = [{ at0: 0, at1: 0 }];
  for (const reading of READINGS) {
    const [n, s] = lampChance(reading), sums = [];
    for (const p of plans) for (const l of lines) {
      const ifNorth = n * l.at1, ifSouth = s * l.at0;
      sums.push({ at1: p.at1 + (1 - SWAP) * ifNorth + SWAP * ifSouth, at0: p.at0 + SWAP * ifNorth + (1 - SWAP) * ifSouth });
    }
    plans = prune ? upperEdge(sums) : sums;
  }
  return plans.map(p => ({ at0: p.at0 - price, at1: p.at1 - price, act: 'wait' }));
};
/** v_0 ... v_k as lists of lines. */
export const edges = (k, price = 1) => {
  const out = [upperEdge(LEAVE)];
  for (let i = 0; i < k; i += 1) out.push(upperEdge([...LEAVE, ...lookLines(out[i], price)]));
  return out;
};
export const best = (lines, b) => Math.max(...lines.map(l => at(l, b)));
/** What is worth doing at belief b with k looks left. */
export const judge = (b, k, price = 1) => {
  const table = edges(Math.max(0, k - 1), price), leave = best(LEAVE, b);
  const wait = k ? best(lookLines(table[k - 1], price), b) : null;
  return { leave, wait, act: wait !== null && wait > leave + 1e-9 ? 'wait' : Math.abs(b - 0.5) < 1e-12 ? 'either' : b > 0.5 ? 'north' : 'south' };
};

/* ------------------------------------------------ two histories that one window cannot tell apart */

const far = (b, road) => { let x = b; for (let i = 0; i < road; i += 1) x = move(x); return x; };
const leaveValue = (b, road) => PRIZE * Math.abs(2 * far(b, road) - 1) - road;
/** Every history the best policy can meet at the lamp, with its chance and best act (wait, north or south). */
export const visits = road => {
  const shrink = (1 - 2 * SWAP) ** road;
  const mine = LEAVE.map(l => { const mid = (l.at0 + l.at1) / 2, half = (l.at1 - l.at0) / 2 * shrink; return { ...l, at0: mid - half - road, at1: mid + half - road }; });
  const table = [mine];
  for (let i = 1; i < LOOKS; i += 1) table.push(upperEdge([...mine, ...lookLines(table[i - 1])]));
  const out = [];
  const go = (h, b, chance) => {
    const left = LOOKS - h.length, waits = left > 0 && best(table[left], b) > leaveValue(b, road) + 1e-9;
    out.push({ readings: h, b, there: far(b, road), chance, act: waits ? 'wait' : Math.abs(b - 0.5) < 1e-9 ? 'either' : b > 0.5 ? 'north' : 'south' });
    if (waits) for (const r of READINGS) { const w = weigh(move(b), r); go(h + r, w.b, chance * w.chance); }
  };
  for (const r of READINGS) { const w = weigh(0.5, r); go(r, w.b, w.chance); }
  return out;
};
/** Two histories of one length that look the same through a window of k and need different acts.
 *  Road 0: any act at the lamp. Road 3: the crossing, seen from the river. The pair whose rarer member is likeliest. */
export const twins = (k, road) => {
  const seen = Math.max(0, k - road), groups = new Map();
  for (const d of visits(road)) {
    if (d.act === 'either' || (road && d.act === 'wait') || d.readings.length <= seen) continue;
    const key = `${d.readings.length} ${seen ? d.readings.slice(-seen) : ''}`, g = groups.get(key) ?? {};
    if (!g[d.act] || d.chance > g[d.act].chance + 1e-15) g[d.act] = d;
    groups.set(key, g);
  }
  let pair = null;
  for (const g of groups.values()) {
    const two = Object.values(g).sort((x, y) => y.chance - x.chance).slice(0, 2);
    if (two.length === 2 && (!pair || two[1].chance > pair[1].chance + 1e-15)) pair = two;
  }
  return pair;
};

/* ------------------------------------------------ a piece cut from the middle */

export const BEFORE = 'NNN', OLD_RIGHT = 0.6;
/** Mean distance to the true belief after `steps` replayed steps, over everything the lamp may show. */
export const meanGap = (start, steps, place, swap) => {
  const go = (truth, mine, left) => {
    if (!left) return Math.abs(truth - mine);
    const t = move(truth, swap), m = move(mine, swap);
    if (place === 'road') return go(t, m, left - 1);
    return READINGS.reduce((sum, r) => { const w = weigh(t, r); return sum + w.chance * go(w.b, weigh(m, r).b, left - 1); }, 0);
  };
  return go(beliefAfter(BEFORE, { swap }), start, steps);
};
