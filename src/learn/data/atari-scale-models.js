/* The small models of the Atari-scale lesson, computed in the page.
 * public/learn-code/atari-scale holds the same rules in Python;
 * docs/teaching/skill-conformance-review/r2d2-agent57-atari-scale-rl/check_models.py compares the two. */

/* ---------- an old memory (memory.py): h_t = carry * h_{t-1} + w * o_t */
const variance = (carry, w) => w * w / (1 - carry * carry);
export const CHANGES = { none: 'nothing changed', small: 'a small change', sign: 'the code changed sign' };
export const oldWeights = (change, carry) => ({
  none: { carry, w: 1 }, small: { carry: carry - 0.01, w: 1 / 1.1 }, sign: { carry, w: -1 },
}[change]);
/** Mean error at the first trained step, in units of the true memory's spread. */
export const meanError = (start, change, carry, lead) => {
  const old = oldWeights(change, carry), now = variance(carry, 1);
  const gap = start === 'zero' ? now : variance(old.carry, old.w) + now - 2 * old.w / (1 - old.carry * carry);
  return Math.sqrt(2 / Math.PI) * carry ** lead * Math.sqrt(Math.max(gap, 0) / now);
};
/* One fixed stream of 440 standard normal observations (a small seeded generator). */
const stream = (() => {
  let a = 20;
  const u = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Array.from({ length: 440 }, () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()));
})();
export const WINDOW = 40;
/** The memories along the lead-in of one stream, in units of the true memory's spread. */
export const memoryLines = (change, carry, lead) => {
  const old = oldWeights(change, carry), unit = Math.sqrt(variance(carry, 1)), begin = stream.length - lead;
  const run = (weights, from, to, h) => { for (let t = from; t < to; t += 1) h = weights.carry * h + weights.w * stream[t]; return h; };
  const now = { carry, w: 1 }, starts = { truth: run(now, 0, begin, 0), stored: run(old, 0, begin, 0), zero: 0 };
  return Object.fromEntries(Object.entries(starts).map(([name, h]) => {
    const line = [h / unit];
    for (let t = begin; t < stream.length; t += 1) { h = carry * h + stream[t]; line.push(h / unit); }
    return [name, line];
  }));
};

/* ---------- value rescaling (compress.py) */
const SLOPE = 0.001;
export const compress = x => Math.sign(x) * (Math.sqrt(Math.abs(x) + 1) - 1) + SLOPE * x;
export const expand = y => Math.sign(y) * (((Math.sqrt(1 + 4 * SLOPE * (Math.abs(y) + 1 + SLOPE)) - 1) / (2 * SLOPE)) ** 2 - 1);

/* ---------- the family of Never Give Up: bonus weights and discounts of its 32 policies */
export const FAMILY = Array.from({ length: 32 }, (_, j) => {
  const c = j === 0 ? 0 : j === 31 ? 0.3 : 0.3 / (1 + Math.exp(-10 * (2 * j - 30) / 30));
  const gamma = 1 - Math.exp(((31 - j) * Math.log(1 - 0.997) + j * Math.log(1 - 0.99)) / 31);
  return { j, c, gamma };
});

/* ---------- many games, one number (scores.py) */
export const mean = x => x.reduce((a, b) => a + b, 0) / x.length;
const sorted = x => [...x].sort((a, b) => a - b);
export const SUMMARIES = {
  mean: x => mean(x),
  median: x => sorted(x)[28],
  middle: x => mean(sorted(x).slice(14, 43)),
  capped: (x, cap) => mean(x.map(v => Math.min(Math.max(v, 0), cap))),
};

/* ---------- the archive (nights.py): rooms 1-3, 4-7 and 8-13 are three wings behind the desk, room 0 */
export const WINGS = [[1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11, 12, 13]];
