/* The taster of the lesson Psychophysics and Signal Detection for Neural Engineering, in JavaScript,
 * for the two labs. Same formulas and rules as public/learn-code/psychophysics/world.py:
 *   blank sensation N(0, 1); a pinch of x g/L gives N(mu(x), sig^2), mu(x) = (x / 1 g/L)^1.5;
 *   "salty" above her line, at height c + mu/2 above the blank mean; on a lapse she answers at random.
 * Pure functions only, so that a check can run them outside the page. */

export const ALPHA = 1.0, BETA = 1.5, LOGSTEP = 0.05, START = 2.0, SKIP = 4;

/** Standard normal distribution function (Phi), from erf (Abramowitz and Stegun 7.1.26, error below 1.5e-7). */
export function Phi(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2);
  return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}
export const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);

/** z = Phi^-1(p), Acklam's rational approximation refined by one Newton step. */
export function z(p) {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  let x;
  if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else if (p > 1 - 0.02425) { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else { const q = p - 0.5, r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  const e = Phi(x) - p;
  return x - e / Math.max(phi(x), 1e-300);
}

export const mu = x => (Math.max(x, 0) / ALPHA) ** BETA;

/** Exact shares and measures for a pinch of mean sensation `mean`, criterion c, salted width sig. */
export function exact(mean, c, sig = 1) {
  const line = c + mean / 2;
  const pHit = 1 - Phi((line - mean) / sig), pFa = 1 - Phi(line);
  return {
    line, pHit, pFa,
    percentCorrect: 0.5 * (pHit + 1 - pFa),
    hitsMinusFa: pHit - pFa,
    dprime: z(pHit) - z(pFa),
    twoSpoons: Phi(mean / Math.sqrt(1 + sig * sig)),
  };
}

/** d' from counts with the log-linear rule (add 0.5 to each count, 1 to each total). */
export const loglinearDprime = (hits, salted, fas, blank) => z((hits + 0.5) / (salted + 1)) - z((fas + 0.5) / (blank + 1));

/** A small deterministic generator, so that the same controls always give the same run. */
export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export const pYes = (x, line, lapse) => lapse * 0.5 + (1 - lapse) * (1 - Phi(line - mu(x)));
export const pCorrect = (x, lapse) => lapse * 0.5 + (1 - lapse) * Phi(mu(x) / Math.SQRT2);

/** The three staircase rules of the lab: name, answers per trial, number down, what it aims at. */
export const RULES = {
  yesno: { label: '1-up-1-down, yes/no', spoonsPerTrial: 1, down: 1, aim: '50% “salty”' },
  two2: { label: '1-up-2-down, two spoons', spoonsPerTrial: 2, down: 2, aim: '70.7% correct' },
  two3: { label: '1-up-3-down, two spoons', spoonsPerTrial: 2, down: 3, aim: '79.4% correct' },
};

/** The level (g/L) a rule aims at on the taster's curve without lapses. */
export function aimLevel(rule, line) {
  if (rule === 'yesno') return ALPHA * Math.max(line, 0) ** (1 / BETA);
  const p = 0.5 ** (1 / RULES[rule].down);
  return ALPHA * (Math.SQRT2 * z(p)) ** (1 / BETA);
}

/** One staircase run: the levels tried, the answers, the reversals and the estimate (mean of the
 * reversals after the first four, an even number, averaged in log10 as world.py does). */
export function staircase({ rule, line, lapse, spoons, seed }) {
  const r = rng(seed * 7919 + 17), { down, spoonsPerTrial } = RULES[rule];
  const trials = Math.floor(spoons / spoonsPerTrial);
  let lx = Math.log10(START), run = 0, last = 0;
  const levels = [], answers = [], reversals = [];
  for (let t = 0; t < trials; t += 1) {
    const x = 10 ** lx;
    const p = rule === 'yesno' ? pYes(x, line, lapse) : pCorrect(x, lapse);
    const ok = r() < p;
    levels.push(x); answers.push(ok);
    run = ok ? run + 1 : 0;
    const goDown = ok && run >= down, goUp = !ok;
    if ((goDown && last === 1) || (goUp && last === -1)) reversals.push({ t, x });
    if (goDown) { run = 0; last = -1; lx -= LOGSTEP; } else if (goUp) { last = 1; lx += LOGSTEP; }
  }
  let use = reversals.slice(SKIP).map(v => Math.log10(v.x));
  if (use.length % 2) use = use.slice(1);
  const estimate = use.length >= 2 ? 10 ** (use.reduce((a, b) => a + b, 0) / use.length) : null;
  return { levels, answers, reversals, estimate, used: use.length };
}
