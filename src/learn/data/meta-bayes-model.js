/* The clock shop for the drawings and labs of Bayesian Meta-Learning (BMAML, VERSA).
 * Mirrors public/learn-code/meta-bayes/clocks.py, books.py and particles.py. A belief is a list of bells
 * { share, middle, spread } about the result after some days. */

export const SHOP = { wobble: 2, spread: 2, days: 30, readings: 3, centre: 1.92, inside: 0.56 };

const erfc = x => {
  // Complementary error function: series near 0, continued fraction further out.
  const z = Math.abs(x);
  let value;
  if (z < 2.5) {
    let term = z, sum = z;
    for (let n = 1; n < 80; n += 1) { term *= -z * z / n; sum += term / (2 * n + 1); if (Math.abs(term) < 1e-17) break; }
    value = 1 - 2 / Math.sqrt(Math.PI) * sum;
  } else {
    let f = 0;
    for (let k = 60; k > 0; k -= 1) f = k / 2 / (z + f);
    value = Math.exp(-z * z) / Math.sqrt(Math.PI) / (z + f);
  }
  return x < 0 ? 2 - value : value;
};
export const below = z => erfc(-z / Math.SQRT2) / 2;
const EDGE = 1.959963984540054;
export const density = (x, middle, spread) => Math.exp(-((x - middle) ** 2) / (2 * spread * spread)) / (spread * Math.sqrt(2 * Math.PI));

/** Belief before: bells { share, centre, spread }. Returns the belief about the habit. */
export function habitBelief(m, bells, { wobble = SHOP.wobble, readings = SHOP.readings } = {}) {
  const noise = wobble * wobble / readings;
  const logs = bells.map(b => Math.log(b.share) - ((m - b.centre) ** 2) / (2 * (b.spread ** 2 + noise)) - Math.log(b.spread ** 2 + noise) / 2);
  const top = Math.max(...logs), raw = logs.map(v => Math.exp(v - top)), total = raw.reduce((a, b) => a + b, 0);
  return bells.map((b, i) => {
    const trust = b.spread ** 2 / (b.spread ** 2 + noise);
    return { share: raw[i] / total, middle: b.centre + trust * (m - b.centre), spread: Math.sqrt((1 - trust) * b.spread ** 2) };
  });
}
/** From the habit to the result after `days` days. */
export const resultBelief = (habit, { wobble = SHOP.wobble, days = SHOP.days } = {}) => habit.map(b => ({ share: b.share, middle: days * b.middle, spread: Math.sqrt(days * days * b.spread ** 2 + days * wobble * wobble) }));

export const ONE_MAKER = [{ share: 1, centre: 0, spread: SHOP.spread }];
export const TWO_MAKERS = [{ share: 0.5, centre: -SHOP.centre, spread: SHOP.inside }, { share: 0.5, centre: SHOP.centre, spread: SHOP.inside }];

export const chanceBelow = (belief, y) => belief.reduce((sum, b) => sum + b.share * below((y - b.middle) / b.spread), 0);
export function edgeAt(belief, chance) {
  let low = Math.min(...belief.map(b => b.middle - 9 * b.spread)), high = Math.max(...belief.map(b => b.middle + 9 * b.spread));
  for (let i = 0; i < 40; i += 1) { const half = (low + high) / 2; if (chanceBelow(belief, half) < chance) low = half; else high = half; }
  return (low + high) / 2;
}
export const range95 = belief => (belief.length === 1 ? [belief[0].middle - EDGE * belief[0].spread, belief[0].middle + EDGE * belief[0].spread] : [edgeAt(belief, 0.025), edgeAt(belief, 0.975)]);
export const logScore = (belief, y) => Math.log(Math.max(belief.reduce((sum, b) => sum + b.share * density(y, b.middle, b.spread), 0), 1e-300));

/** Chance that a 95% range of one adapted answer holds, one maker. */
export function pointCover({ wobble, spread, readings, days }) {
  const trust = spread ** 2 / (spread ** 2 + wobble ** 2 / readings);
  const real = days * days * (1 - trust) * spread ** 2 + days * wobble ** 2;
  return 2 * below(EDGE * Math.sqrt(days * wobble ** 2 / real)) - 1;
}

/** The book itself as belief before: past habits weighed by how well they explain the readings. */
export function crowdBelief(m, habits, wobble) {
  const logs = habits.map(h => -((m - h) ** 2) * SHOP.readings / (2 * wobble * wobble)), top = Math.max(...logs);
  const raw = logs.map(v => Math.exp(v - top)), total = raw.reduce((a, b) => a + b, 0);
  return habits.map((h, i) => ({ share: raw[i] / total, middle: SHOP.days * h, spread: wobble * Math.sqrt(SHOP.days) }));
}

/** One SVGD step. `slope(p)` is the slope of the log belief at p. */
export function particleStep(p, slope, size, push, near) {
  const P = p.length, gaps = [];
  p.forEach(a => p.forEach(b => gaps.push(Math.abs(a - b))));
  gaps.sort((a, b) => a - b);
  const n = gaps.length, middle = (gaps[Math.floor((n - 1) / 2)] + gaps[Math.floor(n / 2)]) / 2;
  const width = near ?? middle * middle / Math.log(P + 1) + 1e-6, slopes = p.map(slope);
  return p.map(a => a + size * p.reduce((sum, b, j) => {
    const close = Math.exp(-((a - b) ** 2) / width);
    return sum + close * slopes[j] + (push ? 2 * (a - b) / width * close : 0);
  }, 0) / P);
}
export const beliefSlope = belief => x => {
  const logs = belief.map(b => Math.log(b.share / b.spread) - ((x - b.middle) ** 2) / (2 * b.spread ** 2)), top = Math.max(...logs);
  const raw = logs.map(v => Math.exp(v - top)), total = raw.reduce((a, b) => a + b, 0);
  return belief.reduce((sum, b, i) => sum - raw[i] / total * (x - b.middle) / b.spread ** 2, 0);
};
/** `count` starts at evenly spaced places of a belief before. */
export function spacedStarts(bells, count) {
  const as = bells.map(b => ({ share: b.share, middle: b.centre, spread: b.spread }));
  return Array.from({ length: count }, (_, i) => edgeAt(as, (i + 0.5) / count));
}

/** Repeatable random numbers. */
export function generator(seed) {
  let a = seed >>> 0;
  const even = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { even, bell: () => Math.sqrt(-2 * Math.log(1 - even())) * Math.cos(2 * Math.PI * even()) };
}
/** New clocks: mean of the three readings and the result after 30 days. */
export function newClocks(count, book, seed) {
  const random = generator(seed), bells = book === 'one' ? ONE_MAKER : TWO_MAKERS;
  return Array.from({ length: count }, () => {
    const maker = bells[Math.floor(random.even() * bells.length)], habit = maker.centre + maker.spread * random.bell();
    return { m: habit + SHOP.wobble / Math.sqrt(SHOP.readings) * random.bell(), y: SHOP.days * habit + SHOP.wobble * Math.sqrt(SHOP.days) * random.bell() };
  });
}
