/* Small models the image and video editing lesson runs in the page: inpainting on two pixels,
 * the same recursion as two_pixels.py, and the two-scale guidance rule. */

/** alpha-bar of the 1,000-step linear schedule (beta from 0.0001 to 0.02); entry 0 is clean. */
const full = (() => {
  const bars = [1];
  for (let i = 0; i < 1000; i += 1) bars.push(bars[i] * (1 - (1e-4 + (0.02 - 1e-4) * i / 999)));
  return bars;
})();

/** The steps visited from S down to 0, walking every stretch of `jump` steps r times. */
export function visits(S, jump, r) {
  const path = [S], left = new Map();
  for (let k = 0; k <= S - jump; k += jump) left.set(k, r - 1);
  let t = S;
  while (t > 0) {
    t -= 1;
    path.push(t);
    if (r > 1 && (left.get(t) || 0) > 0) {
      left.set(t, left.get(t) - 1);
      for (let i = 0; i < jump; i += 1) { t += 1; path.push(t); }
    }
  }
  return path;
}

/** Pixel a is known (value a0), pixel b is filled by replacement; correlation rho, exact score.
 *  Returns the mean and standard deviation of b and the number of model calls. */
export function fillExact(rho, a0, { S = 250, jump = 10, r = 1 } = {}) {
  const bar = Array.from({ length: S + 1 }, (_, i) => full[Math.round(1000 * i / S)]);
  const path = visits(S, jump, r);
  let mean = 0, variance = 1, calls = 0;
  for (let i = 1; i < path.length; i += 1) {
    const from = bar[path[i - 1]], to = bar[path[i]];
    if (path[i] < path[i - 1]) {
      const alpha = from / to, beta = 1 - alpha, c = from * rho;
      const B = (1 - beta / (1 - c * c)) / Math.sqrt(alpha), A = beta * c / (1 - c * c) / Math.sqrt(alpha);
      mean = B * mean + A * Math.sqrt(from) * a0;
      variance = B * B * variance + A * A * (1 - from) + beta * (1 - to) / (1 - from);
      calls += 1;
    } else {
      const keep = to / from;
      mean *= Math.sqrt(keep);
      variance = keep * variance + 1 - keep;
    }
  }
  return { mean, sd: Math.sqrt(variance), calls };
}

/** The right answer: b given a. */
export const fillTrue = (rho, a0) => ({ mean: rho * a0, sd: Math.sqrt(1 - rho * rho) });
