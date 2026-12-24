/* The arithmetic of the text-to-image systems lesson. The Python programs use the same rules. */

/** 95% Wilson interval for k out of n. */
export function wilson(k, n, z = 1.96) {
  const p = k / n, a = 1 + z * z / n, centre = (p + z * z / (2 * n)) / a;
  const margin = z / a * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [Math.max(0, centre - margin), Math.min(1, centre + margin)];
}

export const pay = 18 / 3600; // dollars per second of checking
export const prices = { cheap: 0.02, dear: 0.2 };
/** Dollars for one usable picture over a large batch. */
export const usableCost = (price, usable, seconds) => (price + seconds * pay) / usable;
/** The checking time at which both settings cost the same, or null if there is none from 0 up. */
export function crossing(cheapShare, dearShare) {
  if (Math.abs(cheapShare - dearShare) < 1e-9) return null;
  const x = (cheapShare * prices.dear - dearShare * prices.cheap) / (dearShare - cheapShare);
  return x < 0 ? null : x / pay;
}
/** Chance of at least one usable picture in a number of equally likely, separate tries. */
export const within = (usable, tries) => 1 - (1 - usable) ** tries;
