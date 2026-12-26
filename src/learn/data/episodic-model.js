/* Calculations behind the drawings and labs of the lesson Episodic Training. check_claims.py compares them with spice.py and deal.py. */
import signs from './episodic-signs.js';

const known = new Map();
let bytes;
/** One drawing (sign 0 to 19, writer 0 to 7) as a small bitmap address for an <image>. */
export function bitmap(sign, writer) {
  if (!bytes) bytes = Uint8Array.from(atob(signs.ink), c => c.charCodeAt(0));
  const name = sign * signs.writers + writer;
  if (known.has(name)) return known.get(name);
  const file = new Uint8Array(118 + 20 * 12), view = new DataView(file.buffer), from = name * 200;
  file[0] = 66; file[1] = 77; view.setUint32(2, file.length, true); view.setUint32(10, 118, true); view.setUint32(14, 40, true);
  view.setInt32(18, 20, true); view.setInt32(22, 20, true); view.setUint16(26, 1, true); view.setUint16(28, 4, true); view.setUint32(46, 16, true);
  for (let i = 0; i < 16; i += 1) { const v = i / 15; file.set([Math.round(22 + v * 206), Math.round(25 + v * 212), Math.round(26 + v * 215), 0], 54 + 4 * i); }
  for (let y = 0; y < 20; y += 1) file.set(bytes.subarray(from + y * 10, from + y * 10 + 10), 118 + (19 - y) * 12);
  const address = `data:image/bmp;base64,${btoa(String.fromCharCode(...file))}`;
  known.set(name, address);
  return address;
}

/** Jars on the card: [{ name, at: [x, y] }], the first is the true one. Chances, loss and the pull of each rival on the pinch. */
export function pulls(jars, pinch) {
  const distance = jars.map(j => (pinch[0] - j.at[0]) ** 2 + (pinch[1] - j.at[1]) ** 2), near = Math.min(...distance);
  const weight = distance.map(d => Math.exp(near - d)), sum = weight.reduce((a, b) => a + b, 0), chance = weight.map(w => w / sum), own = jars[0].at;
  const pull = jars.map((j, i) => [0, 1].map(k => -2 * chance[i] * (j.at[k] - own[k])));
  const total = [0, 1].map(k => pull.reduce((s, v) => s + v[k], 0));
  return { distance, chance, loss: -Math.log(chance[0]), pull, total, strength: Math.hypot(...total) };
}

/** Chance that at least one of `near` given signs is among the N - 1 rivals, drawn evenly from `past` signs. */
export function nearChance(ways, near = 3, past = 360) {
  let none = 1;
  for (let i = 0; i < near; i += 1) none *= Math.max(0, past - ways - i) / (past - 1 - i);
  return 1 - none;
}

/** What a batch buys. */
export function bill(ways, shots, queries, batch = 120) {
  const each = ways * (shots + queries), cards = Math.floor(batch / each), judged = cards * ways * queries;
  return { cards, judged, rivals: ways - 1, comparisons: judged * ways, left: batch - cards * each };
}

export const uniform = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Deal the signs of every card, no sign twice in a batch; mark each sign that has one of its near signs on its own card. */
export function dealSigns(random, cards, ways, near, past = 360) {
  const all = Array.from({ length: past }, (_, i) => i), count = cards * ways;
  for (let i = 0; i < count; i += 1) { const j = i + Math.floor(random() * (past - i)); [all[i], all[j]] = [all[j], all[i]]; }
  // In this made-up neighbourhood the near signs of sign s are s + 1, ..., s + near.
  return Array.from({ length: cards }, (_, c) => { const own = all.slice(c * ways, (c + 1) * ways), here = new Set(own); return own.map(s => Array.from({ length: near }, (_, k) => (s + k + 1) % past).some(t => here.has(t))); });
}

export const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
