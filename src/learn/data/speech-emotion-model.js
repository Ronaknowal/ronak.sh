/* Models of the speech emotion lesson: pitch by a shifted copy, distances in semitones, level with distance. */

export const RATE = 16000;
export const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** Semitones from `own` up to `pitch`; negative when it lies below. */
export const semitones = (pitch, own) => 12 * Math.log2(pitch / own);
/** Level in dB at distance `to`, against the level at distance `from`, in the open. */
export const farther = (from, to) => 20 * Math.log10(from / to);

/** Sum and mean of the products of a list with its copy shifted by `lag`. */
export function compare(x, lag) {
  let sum = 0;
  for (let n = 0; n + lag < x.length; n++) sum += x[n] * x[n + lag];
  return { sum, pairs: x.length - lag, mean: sum / (x.length - lag) };
}

/** A steady generated voice that repeats 100 times a second. `uneven`: a weaker pulse halfway between the strong ones. */
export function pulses(uneven, seconds, rate = RATE) {
  const n = Math.round(seconds * rate), x = new Float64Array(n);
  // Even harmonics alone make equal pulses 1/200 s apart; the odd ones weaken every second pulse, or cancel it at full size.
  for (let k = 1; k <= 30; k++) {
    const size = uneven ? (k % 2 ? 0.25 : 1) / (k % 2 ? k + 1 : k) : 1 / k;
    for (let i = 0; i < n; i++) x[i] += size * Math.cos(2 * Math.PI * 100 * k * (i / rate - 0.0025));
  }
  const top = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  return x.map(v => v / top);
}

export const LAGS = { from: 40, to: 330 };
/** Every lag in the range, with the lag chosen by the plain sum or by the mean with the near-tie rule. */
export function search(x, rule) {
  const rows = list(LAGS.to - LAGS.from + 1, i => { const lag = LAGS.from + i, c = compare(x, lag); return { lag, value: c[rule] }; });
  const zero = compare(x, 0)[rule], best = Math.max(...rows.map(r => r.value));
  const peaks = rows.filter((r, i) => r.value >= (rows[i - 1]?.value ?? -Infinity) && r.value >= (rows[i + 1]?.value ?? -Infinity));
  const chosen = rule === 'sum' ? rows.find(r => r.value === best) : peaks.find(r => r.value >= 0.9 * best);
  return { rows, zero, lag: chosen.lag };
}

/** A plain tone with soft ends for the player. */
export function tone(rate, pitch, seconds = 0.8) {
  const n = Math.round(seconds * rate), ramp = rate / 50;
  return Float32Array.from({ length: n }, (_, i) => 0.13 * Math.min(1, i / ramp, (n - 1 - i) / ramp) * list(6, k => Math.sin(2 * Math.PI * pitch * (k + 1) * i / rate) / (k + 1)).reduce((a, b) => a + b, 0) / 1.6);
}
/** The steady voice of the first lab with soft ends. */
export function voice(rate, uneven, seconds = 0.8) {
  const n = Math.round(seconds * rate), ramp = rate / 50;
  return Float32Array.from(pulses(uneven, seconds, rate), (v, i) => 0.15 * v * Math.min(1, i / ramp, (n - 1 - i) / ramp));
}
