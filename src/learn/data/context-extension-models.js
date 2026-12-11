// Exact models behind the context-extension drawings and labs.
// They mirror public/learn-code/context-window-extension/rope_extension.py, whose saved
// output the lesson prints; the running example is one rotary head of width 32
// (16 pairs), base 10000, trained on 4096 positions and extended by a factor s.

export const WIDTH = 32;
export const BASE = 10000;
export const TRAIN_LENGTH = 4096;
export const PAIRS = WIDTH / 2;
export const ALPHA = 1;
export const BETA = 32;

export const frequencies = (width = WIDTH, base = BASE) =>
  Array.from({ length: width / 2 }, (_, i) => base ** (-2 * i / width));

export const wavelength = theta => 2 * Math.PI / theta;
/** Full turns a pair makes over `length` positions: r = length / wavelength. */
export const turns = (theta, length = TRAIN_LENGTH) => length * theta / (2 * Math.PI);

const clip = (value, low, high) => Math.min(high, Math.max(low, value));
export const ramp = (r, alpha, beta) => clip((r - alpha) / (beta - alpha), 0, 1);

/** New frequency divided by the trained frequency, per pair, for each rule. */
export function multipliers(factor, width = WIDTH, base = BASE, length = TRAIN_LENGTH) {
  const theta = frequencies(width, base);
  const baseScaled = frequencies(width, base * factor ** (width / (width - 2)));
  const index = rotations => width * Math.log(length / (rotations * 2 * Math.PI)) / (2 * Math.log(base));
  const low = Math.max(Math.floor(index(BETA)), 0);
  let high = Math.min(Math.ceil(index(ALPHA)), width - 1);
  if (low === high) high += 0.001;
  return theta.map((t, i) => {
    const r = turns(t, length);
    const paper = ramp(r, ALPHA, BETA), llama = ramp(r, 1, 4);
    const keep = 1 - clip((i - low) / (high - low), 0, 1);
    return {
      pair: i, theta: t, r, wavelength: wavelength(t),
      none: 1,
      pi: 1 / factor,
      base: baseScaled[i] / t,
      yarn: (1 - paper) / factor + paper,
      library: keep + (1 - keep) / factor,
      llama3: (1 - llama) / factor + llama,
    };
  });
}

/** Regime of a pair under YaRN's paper thresholds: many turns, ramp, or fewer than one turn. */
export const regime = r => (r > BETA ? 'fast' : r < ALPHA ? 'slow' : 'ramp');

/** YaRN's scale on q and k: sqrt(1/t) = 0.1 ln s + 1. Logits are multiplied by its square. */
export const yarnScale = factor => (factor <= 1 ? 1 : 0.1 * Math.log(factor) + 1);

/** One query: a relevant key with score 6 and keys-1 distractors spaced evenly in [-2, 2]. */
export function attentionRow(keys, multiplier, relevant = 6, spread = 2) {
  const others = keys - 1;
  const scores = Array.from({ length: others }, (_, j) => (others === 1 ? -spread : -spread + 2 * spread * j / (others - 1)));
  const all = [relevant, ...scores].map(score => multiplier * score);
  const top = Math.max(...all);
  const weights = all.map(score => Math.exp(score - top));
  const total = weights.reduce((sum, value) => sum + value, 0);
  let entropy = 0;
  for (const value of weights) { const p = value / total; if (p > 0) entropy -= p * Math.log2(p); }
  return { relevant: weights[0] / total, entropy };
}

/** Dynamic base change as transformers writes it (factor 1 gives s = max(1, l/L)). */
export function dynamicBase(current, factor = 1, width = WIDTH, base = BASE, length = TRAIN_LENGTH) {
  const used = Math.max(current, length);
  return base * (factor * used / length - (factor - 1)) ** (width / (width - 2));
}
