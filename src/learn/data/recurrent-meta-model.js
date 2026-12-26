/* Model of the lesson Recurrent Meta-Learners: exact planning for one stay, simple rules,
 * the trained network's forward pass, and the hiding cat. Mirrors public/learn-code/recurrent-meta. */

export const FISH_CATS = [[0.6, 0.95, 1 / 3], [0.6, 0.05, 2 / 3]]; // dry chance, fish chance, share

/** Family with a share of fish lovers and a known dry chance. */
export const family = (lovers, dry) => [[dry, 0.95, lovers], [dry, 0.05, 1 - lovers]];

/** Chances that dry and fish are eaten, given the counts of this stay. */
export function chances(cats, [de, dr, fe, fr]) {
  const fit = cats.map(([p, q, w]) => w * p ** de * (1 - p) ** dr * q ** fe * (1 - q) ** fr);
  const all = fit.reduce((a, b) => a + b, 0);
  return [0, 1].map(k => cats.reduce((sum, cat, i) => sum + cat[k] * fit[i], 0) / all);
}
export const lovesFish = (cats, counts) => {
  const fit = cats.map(([p, q, w]) => w * p ** counts[0] * (1 - p) ** counts[1] * q ** counts[2] * (1 - q) ** counts[3]);
  return fit[0] / fit.reduce((a, b) => a + b, 0);
};

/** Expected meals still eaten when dry or fish comes first and the best plan follows.
 *  The dry chance is the same for all cats here, so only the fish counts matter. */
export function lookAhead(cats, counts, left) {
  const memo = new Map();
  const best = (fe, fr, m) => {
    if (!m) return 0;
    const key = `${fe},${fr},${m}`;
    if (!memo.has(key)) memo.set(key, Math.max(...both(fe, fr, m)));
    return memo.get(key);
  };
  const both = (fe, fr, m) => {
    const [p, q] = chances(cats, [0, 0, fe, fr]);
    return [p + best(fe, fr, m - 1), q * (1 + best(fe + 1, fr, m - 1)) + (1 - q) * best(fe, fr + 1, m - 1)];
  };
  return left ? both(counts[2], counts[3], left) : [0, 0];
}

export const oneLine = ([, , fe, fr]) => (fe >= fr ? 1 : 0);
export function ucb([de, dr, fe, fr], width) {
  const wide = width * Math.sqrt(Math.log(de + dr + fe + fr + 4)), n = [de + dr + 2, fe + fr + 2];
  return [(de + 1) / n[0] + wide / Math.sqrt(n[0]), (fe + 1) / n[1] + wide / Math.sqrt(n[1])];
}

/* ------------------------------------------------ the trained network */

const sigmoid = v => 1 / (1 + Math.exp(-v));
const layer = (x, w, b) => b.map((bias, j) => x.reduce((sum, v, i) => sum + v * w[i][j], bias));

/** One look: input x and memory h give the new memory and the chance of fish. */
export function step(net, x, h) {
  const xh = [...x, ...h], keep = layer(xh, net.keep, net.bKeep).map(sigmoid), reset = layer(xh, net.reset, net.bReset).map(sigmoid);
  const fresh = layer([...x, ...h.map((v, i) => reset[i] * v)], net.write, net.bWrite).map(Math.tanh);
  const memory = h.map((v, i) => (1 - keep[i]) * v + keep[i] * fresh[i]);
  const score = layer(memory, net.out, net.bOut);
  return { memory, fish: sigmoid(score[1] - score[0]) };
}
/** meals: list of [bowl, eaten]; bowl 1 is fish. */
export function watch(net, meals, emptied = false) {
  const nothing = net.bKeep.map(() => 0);
  let now = step(net, [0, 0, 0, 0], nothing);
  for (const [bowl, eaten] of meals) now = step(net, [1 - bowl, bowl, eaten, 1], emptied ? nothing : now.memory);
  return now;
}

/* ------------------------------------------------ the hiding cat */

/** Looks of a careful sitter: rooms in an order drawn anew, never the same room twice as long as it is remembered. */
export function hide(seed, keep, days) {
  let s = seed * 7919 + 17;
  const draw = n => { s = (s * 48271) % 2147483647; return s % n; };
  const room = draw(4), looks = [];
  let known = null, tried = [];
  for (let day = 1, guard = 0; day <= days && guard < 200; guard++) {
    const open = [0, 1, 2, 3].filter(r => !tried.includes(r));
    const look = known ?? (keep === 'look' ? draw(4) : open[draw(open.length)]);
    const found = look === room;
    looks.push({ day, look, found });
    if (found) { day++; tried = []; known = keep === 'stay' ? room : null; } else tried.push(look);
  }
  return { room, looks };
}
