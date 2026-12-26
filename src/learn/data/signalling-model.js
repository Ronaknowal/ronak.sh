// The arithmetic behind the labs of Neurons, Synapses & Neural Signaling.
// The same formulas as public/learn-code/signalling/exact.py; check_claims.py compares the two.
// [source, assumed there] 60 uV at 50 um and 300,000 cells per cubic millimetre (Pedreira et al. 2012).

export const A_REF = 60, R_REF = 50, DENSITY = 300000 / 1e9, R_STOP = 15, INSIDE_UV = 100000;

/** Spike size in microvolts, before the band, at distance r (um); the law is stopped at R_STOP. */
export const lawUv = (r, alpha) => A_REF * (R_REF / Math.max(r, R_STOP)) ** alpha;
/** Distance at which the law meets the threshold (um). Inside the stop nothing is louder, so the radius is 0 there. */
export const radius = (threshold, alpha) => (threshold > lawUv(0, alpha) ? 0 : R_REF * (A_REF / threshold) ** (1 / alpha));
export const cellsWithin = r => 4 / 3 * Math.PI * r ** 3 * DENSITY;

/** Chance of at least one release in n presses, each with probability p, independent. */
export const atLeastOne = (p, n) => 1 - (1 - p) ** n;
/** Chance of exactly k releases in n presses. */
export function exactly(p, n, k) {
  let c = 1;
  for (let i = 0; i < k; i += 1) c = c * (n - i) / (i + 1);
  return c * p ** k * (1 - p) ** (n - k);
}

/** A unit that takes the share `purity` of its detections from one cell and the rest, equally, from `others` cells.
 *  rate: detections per second; minutes: length of the recording.
 *  chance: short intervals (1 to 2 ms) expected if the unit were one random train; seen: expected in fact. */
export function merged({ purity, others, rate, minutes }) {
  const ratio = 1 - purity ** 2 - (others > 0 ? (1 - purity) ** 2 / others : 0);
  const chance = rate * rate * minutes * 60 * 0.001;
  return { ratio, chance, seen: chance * ratio, share: rate * 0.001 * ratio };
}
