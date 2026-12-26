/* The rack of the lesson Neural Turing Machines & Differentiable Memory: the same rules as one_slip.py and finding_holes.py. */

export const sum = a => a.reduce((s, v) => s + v, 0);
export const softmax = score => { const top = Math.max(...score), e = score.map(v => Math.exp(v - top)), t = sum(e); return e.map(v => v / t); };
export const read = (rack, shares) => rack[0].map((_, j) => sum(rack.map((row, i) => shares[i] * row[j])));
export const rubOut = (rack, shares, erase) => rack.map((row, i) => row.map((v, j) => v * (1 - shares[i] * erase[j])));
export const addSlip = (rack, shares, slip) => rack.map((row, i) => row.map((v, j) => v + shares[i] * slip[j]));

/* Columns: taxi, breakfast, wake-up. Hole 2 holds an old slip, hole 3 is empty. */
export const RACK = [[1, 0, 0], [0, 1, 1], [1, 1, 0], [0, 0, 0]];
export const NEW_SLIP = [0, 0, 1];

/* A read with a score for each hole, and the loss against the slip in hole 1. */
export const WANTED = [0, 1, 1];
export const lossOf = values => sum(values.map((v, j) => (v - WANTED[j]) ** 2));
export const softLoss = score => lossOf(read(RACK, softmax(score)));
export const hardLoss = score => lossOf(RACK[score.indexOf(Math.max(...score))]);

export const cosine = (a, b) => sum(a.map((v, i) => v * b[i])) / (Math.hypot(...a) * Math.hypot(...b));
export const byContent = (rack, key, strength) => softmax(rack.map(row => strength * cosine(row, key)));
export const gated = (gate, found, before) => found.map((v, i) => gate * v + (1 - gate) * before[i]);
export const shift = (shares, back, stay, on) => shares.map((v, i) => back * shares[(i + 1) % shares.length] + stay * v + on * shares[(i + shares.length - 1) % shares.length]);
export const sharpen = (shares, gamma) => { const s = shares.map(v => v ** gamma), t = sum(s); return s.map(v => v / t); };

/* Section 4: four stored rows, the key equals the first. */
export const STORED = [[1, 0, 0], [0.6, 0.8, 0], [0, 1, 0], [0, 0, 1]];
export const KEY = [1, 0, 0];

/* Shares after a number of moves round a ring of 128 holes, from hole 0. dial: back, stay, on. */
export const WALK_HOLES = 128;
export function walk(steps, onShare, gamma) {
  const slip = 1 - onShare;
  let w = Array(WALK_HOLES).fill(0); w[0] = 1;
  for (let t = 0; t < steps; t += 1) w = sharpen(shift(w, 0, slip, onShare), gamma);
  return w;
}

/* The full rack: a pointer that walks round against a list of free holes. */
export const RING_HOLES = 8;
export const ringChance = waiting => (1 - 1 / waiting) ** RING_HOLES;
export const newRack = () => ({ turn: 0, ring: { holes: Array(RING_HOLES).fill(null), lost: 0 }, free: { holes: Array(RING_HOLES).fill(null), lost: 0 }, waiting: [], collected: 0, last: null });
/** One turn: if the desk is full, one waiting slip (picked by `draw`, 0 to 1) is collected. Then a new slip arrives. */
export function rackTurn(state, waiting, draw) {
  const s = { ...state, turn: state.turn + 1, ring: { ...state.ring, holes: [...state.ring.holes] }, free: { ...state.free, holes: [...state.free.holes] }, waiting: [...state.waiting], last: null };
  while (s.waiting.length >= waiting) {
    const [slip] = s.waiting.splice(Math.min(s.waiting.length - 1, Math.floor(draw * s.waiting.length)), 1);
    s.collected += 1;
    const there = s.ring.holes.indexOf(slip);
    if (there < 0) s.ring.lost += 1; else s.ring.holes[there] = null;
    s.free.holes[s.free.holes.indexOf(slip)] = null;
    s.last = { slip, lost: there < 0 };
  }
  const slip = s.turn, place = (s.turn - 1) % RING_HOLES;
  s.over = s.ring.holes[place];
  s.ring.holes[place] = slip; s.free.holes[s.free.holes.indexOf(null)] = slip; s.waiting.push(slip);
  s.place = place;
  return s;
}
/** A fixed sequence of draws, so that every visit shows the same morning. */
export const draws = (() => { let x = 20251225; return Array.from({ length: 400 }, () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) / 2 ** 24; }); })();
