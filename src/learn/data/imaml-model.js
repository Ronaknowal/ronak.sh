/* Two goats on one peg, computed in the page. Goat i is drawn to clover at c with strength a;
 * the rope pulls her back to the peg with strength `rope`; she is wanted at q. Metres everywhere. */

export const BERTA = { a: 4, c: 9, q: 7 }, LOTTE = { a: 1, c: 0, q: 4 }, GOATS = [BERTA, LOTTE], STEP = 0.1;
export const share = (goat, rope) => rope / (goat.a + rope);
export const evening = (goat, peg, rope) => (goat.a * goat.c + rope * peg) / (goat.a + rope);
const kept = (goat, rope, steps) => (1 - STEP * (goat.a + rope)) ** steps;
/** Where she stands after some steps of size 0.1 that begin at the peg. */
export const place = (goat, peg, rope, steps) => { const end = evening(goat, peg, rope); return end + kept(goat, rope, steps) * (peg - end); };
/** Share of a move of the peg that arrives after those steps. */
export const walkShare = (goat, rope, steps) => { const s = share(goat, rope); return s + (1 - s) * kept(goat, rope, steps); };
/** How far the farther goat still is from her balance point after those steps. */
export const farthest = (peg, rope, steps) => Math.max(...GOATS.map(g => Math.abs(place(g, peg, rope, steps) - evening(g, peg, rope))));
/** Slope of the mean miss at the peg: for the walk that was done, and by the end-point formula at the place reached. */
export function slopes(peg, rope, steps) {
  const at = GOATS.map(g => place(g, peg, rope, steps)), mean = f => GOATS.reduce((s, g, i) => s + f(g) * (at[i] - g.q), 0) / GOATS.length;
  const snap = v => Math.round(v * 1e9) / 1e9; // two slopes that agree to nine decimals print alike
  return { at, walk: snap(mean(g => walkShare(g, rope, steps))), formula: snap(mean(g => share(g, rope))), first: mean(() => 1) };
}

/* Berta alone in other meadows. `end` is where she stands in the evening, `formula` the share the formula reads off there. */
const clampBetween = (low, value, high) => Math.min(high, Math.max(low, value));
const open = peg => (36 + peg) / 5;
const ridge = { slope: p => p * (p - 8) * (2 * p - 8) / 64, bend: p => (6 * p * p - 48 * p + 64) / 64 };
/** Downhill from the peg to the first place where patch and rope cancel. */
function downhill(peg, rope) {
  const pull = p => ridge.slope(p) + rope * (p - peg), way = -Math.sign(pull(peg));
  if (!way) return peg;
  let a = peg, b = peg;
  while (pull(b) * way < 0) { a = b; b += way * 0.01; }
  for (let i = 0; i < 60; i += 1) { const m = (a + b) / 2; if (pull(m) * way < 0) a = m; else b = m; }
  return (a + b) / 2;
}
const patches = rope => ({ end: peg => downhill(peg, rope), formula: (peg, p) => 1 / (1 + ridge.bend(p) / rope), range: [0.1, 7.9, 0.2], first: 3.9 });
export const MEADOWS = {
  open: { end: open, formula: () => 0.2, range: [-6, 6, 0.5], first: 4 },
  // the crease costs 3 per metre on both sides of 7: she stays there as long as neither side is worth it
  ditch: { end: peg => (open(peg) < 7 ? clampBetween(-Infinity, (39 + peg) / 5, 7) : clampBetween(7, (33 + peg) / 5, Infinity)), formula: () => 0.2, range: [-6, 6, 0.5], first: 0, borders: [-4, 2] },
  fence: { end: peg => Math.min(7, open(peg)), formula: () => 0.2, range: [-6, 6, 0.5], first: 0, borders: [-1] },
  soft: patches(0.25),
  stiff: patches(2),
};
/** How far the end really moves with the peg: [just below, just above]. The two differ only at a border. */
export function trueShare(kind, peg) {
  const { end } = MEADOWS[kind], h = 1e-5;
  return [(end(peg) - end(peg - h)) / h, (end(peg + h) - end(peg)) / h];
}

/** The sentence under the first lab. "Arrived" is decided by the places; the slopes are compared as they are printed. */
const three = value => (Math.abs(value) < 0.0005 ? 0 : value).toFixed(3).replace('-', '−');
export function pegSentence(peg, rope, steps) {
  const s = slopes(peg, rope, steps), far = farthest(peg, rope, steps), gap = Math.abs(s.walk - s.formula);
  const same = three(s.walk) === three(s.formula), near = far < 0.005, apart = gap < 0.0005 ? 'differ only in the last decimal shown' : `are about ${three(gap)} apart`;
  if (near && same) return { kind: 'arrived', text: 'The goats have arrived, and both agree.' };
  if (near) return { kind: 'arrived, slopes differ', text: `Both goats stand within half a centimetre of their balance points, but the day is still too short for a move of the peg to arrive in full: the two slopes ${apart}.` };
  if (same) return { kind: 'on the way, slopes agree', text: `The goats are still on their way: the farther one is ${three(far)} m from her balance point. Here the two slopes agree to three decimals all the same.` };
  return { kind: 'on the way', text: `The goats are still on their way: the farther one is ${three(far)} m from her balance point, and the two slopes ${apart}.` };
}
