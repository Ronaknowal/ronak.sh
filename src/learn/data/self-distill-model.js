/* One yes/no question and two numbers, the same rules as public/learn-code/self-distillation/two_numbers.py.
   w: strength of the question in the student. p: trust of the forecast in it. t: strength in the older self. */
export function run({ w, p, rho, decay = 0, oneSided = true, forecast = true, slow = 0, time = 200, step = 0.02, keep = 200 }) {
  if (!forecast) p = 1;
  let t = w;
  const path = [[0, w, p, t]], n = Math.round(time / step), every = Math.max(1, Math.round(n / keep));
  for (let i = 1; i <= n; i += 1) {
    if (!slow) t = w;
    let dw = p * (rho * t - p * w) - decay * w;
    if (!oneSided) dw += rho * p * w - t;
    const dp = forecast ? w * (rho * t - p * w) - decay * p : 0;
    if (slow) t += step * slow * (w - t);
    w += step * dw; p += step * dp;
    if (i % every === 0) path.push([i * step, w, p, t]);
  }
  return path;
}
/** Resting places w = p with weight decay; null when there is none but 0. */
export function roots(rho, decay) {
  const inside = rho * rho - 4 * decay;
  return inside < 0 ? null : [(rho - Math.sqrt(inside)) / 2, (rho + Math.sqrt(inside)) / 2];
}
/** End of w with all parts and no decay. */
export const endOf = (w, p, rho) => (p < 0 && w * w <= p * p ? 0 : Math.sqrt(Math.max(rho * rho + w * w - p * p, 0)));
/** The lab of section 3: ranges of its controls, the length of its time axis, the speed of its slow copy, and the top and bottom of its drawing.
    No curve that the controls can make reaches top or bottom: the largest strength is the root of 2 (check_claims.py tries the ends of every control). */
export const LAB = { rho: { min: 0.1, max: 1, step: 0.05 }, decay: { min: 0, max: 0.25, step: 0.01 }, w: { min: 0.05, max: 1, step: 0.05 }, p: { min: -0.3, max: 1.1, step: 0.05 }, time: 400, slow: 0.05, top: 1.5, bottom: -0.32 };
/** The curve the lab draws for its state s. If both sides are corrected, the answer is today's network itself and there is no slow copy,
    as in the trainings of section 4. */
export const labRun = (s, more = {}) => run({ ...s, slow: s.slow && s.oneSided ? LAB.slow : 0, time: LAB.time, ...more });
