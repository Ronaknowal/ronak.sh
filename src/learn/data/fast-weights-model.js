/* The music club's desk: the same functions as club.py, for the drawings and labs of the lesson Fast-Weight Programmers. */

export const INES = [1, 0], WISH_INES = [2, 0, 1], RAJ = [0.6, 0.8], WISH_RAJ = [0, 3, 1];
export const empty = () => [[0, 0], [0, 0], [0, 0]];
export const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
export const read = (desk, voice) => desk.map(row => dot(row, voice));
/** Adds wish x voice to every knob (voices of length 1). */
export const write = (desk, voice, wish) => desk.map((row, i) => row.map((knob, j) => knob + wish[i] * voice[j]));
export const voiceAt = degrees => [Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180)];

/** Free evenings: expected squared error by age, newest singer first. volume null: the best one. */
export function freeErrors(n, d, strength, volume = 1) {
  const b = strength, size = [0], square = [], asked = [];
  for (let i = 0; i < n; i += 1) size.push(size[i] * (1 - (2 * b - b * b) / d) + b * b);
  for (let m = 0; m < n; m += 1) {
    let a = (1 - b) ** 2 * size[n - 1 - m] / d + b * b;
    for (let j = 0; j < m; j += 1) a = a * (1 - 2 * b / d) + b * b * (size[n - m + j] + 2 * a) / (d * (d + 2)) + b * b / d;
    square.push(a); asked.push(b * (1 - b / d) ** m);
  }
  const c = volume ?? mean(asked) / mean(square);
  return { volume: c, errors: square.map((a, m) => c * c * a - 2 * c * asked[m] + 1) };
}
export const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
export const addingErrors = (n, d, best) => { const c = best ? d / (n - 1 + d) : 1; return { volume: c, errors: Array(n).fill((1 - c) ** 2 + c * c * (n - 1) / d) }; };

/** Rule evenings: expected share of a new singer's wish still missing after `pairs` pairs.
 *  noise: spread of the noise on the wishes. change: number of pairs after which a new rule holds (or Infinity). */
export function missingCorrecting(pairs, d, strength, noise = 0, change = Infinity) {
  const keep = 1 - (2 * strength - strength ** 2) / d, first = Math.min(pairs, change), dirt = strength ** 2 * noise ** 2 / (d - 2);
  let e = 1;
  for (let k = 0; k < first; k += 1) e = e * keep + dirt;
  if (pairs <= change) return e;
  // At the change the desk is W; its distance to a new, unrelated rule is |W|^2 + 1.
  let size = 0;
  for (let k = 0; k < change; k += 1) size = grown(size, k, d, strength) + dirt;
  e = size + 1;
  for (let k = change; k < pairs; k += 1) e = e * keep + dirt;
  return e;
}
/** Squared size of the desk (per loudspeaker) after one more pair of the same rule. */
function grown(size, k, d, b) {
  // W' = W(I - b P) + b R P, with P the direction of the voice; W and R agree by overlap 1 - (1 - b/d)^k.
  return size * (1 - (2 * b - b * b) / d) + b * b / d + 2 * (b - b * b) / d * (1 - (1 - b / d) ** k);
}
export function missingAdding(pairs, d, noise = 0, change = Infinity) {
  if (!pairs) return 1;
  const fresh = pairs > change ? pairs - change : pairs, old = pairs - fresh, own = k => k / d + k * (k - 1) / (d * d);
  const size = own(fresh) + own(old) + noise ** 2 * pairs / (d - 2), volume = fresh / d / size;
  return 1 - volume * fresh / d;
}
