/* Models of the video generation lesson that run in the browser: token_count.py's shapes and costs,
 * the reach of causal_conv.py's three layers, attention_types.py's masks, and small helpers for the
 * results that the training programs saved. */

/** Latent frames of a clip: a causal autoencoder keeps frame 1 apart and groups the rest by `time`. */
export const latentFrames = (frames, time) => 1 + (frames - 1) / time;

/** Tokens per latent frame for a space factor and a 2 x 2 patch. */
export const tokensPerFrame = (height, width, space) => Math.floor(height / space / 2) * Math.floor(width / space / 2);

/** What one token is compared with, on average over the blocks: every token, its own frame and its own
 *  place in turns, its own and earlier frames, or frames at most one away. */
export function seenPerToken(kind, f, p) {
  if (kind === 'turns') return (p + f) / 2;
  if (kind === 'causal') return p * (f + 1) / 2;
  if (kind === 'window') return p * (f === 1 ? 1 : (3 * f - 2) / f);
  return f * p;
}
/** One block of width d, in multiply-adds: work on every token by itself, and on pairs. */
export function blockCost(kind, f, p, d = 1536) {
  const n = f * p;
  return { own: 12 * n * d * d, pairs: 2 * n * seenPerToken(kind, f, p) * d };
}
/** After `blocks` blocks: can latent frame i depend on latent frame j? */
export function frameReach(kind, i, j, blocks) {
  if (kind === 'causal') return j <= i;
  if (kind === 'window') return Math.abs(i - j) <= blocks;
  if (kind === 'turns') return blocks > 1 || i === j;
  return true;
}

/** Which tokens (frame, row, column) can the token `me` read in a clip of 4 frames with 4 x 4 tokens? */
export function tokenReach(kind, me, blocks) {
  const F = 4, G = 4, at = k => [Math.floor(k / (G * G)), Math.floor(k / G) % G, k % G];
  const reads = (i, j, block) => {
    const [a, b, c] = at(i), [f, r, q] = at(j);
    if (kind === 'causal') return f <= a;
    if (kind === 'window') return Math.abs(a - f) <= 1;
    if (kind === 'turns') return block % 2 === 0 ? a === f : b === r && c === q;
    return true;
  };
  // block 0 runs first, so walk back from the last block
  let now = Array.from({ length: F * G * G }, (_, j) => j === me);
  for (let block = blocks - 1; block >= 0; block -= 1) {
    const from = now;
    now = now.map((_, j) => from.some((on, i) => on && reads(i, j, block)));
  }
  return now;
}

/** Input positions read by output k of three layers of width 3 with strides 1, 2, 2 (causal_conv.py). */
export function convReach(k, causal, frames) {
  let need = new Set([k]), length = [frames, frames, Math.floor((frames - 1) / 2) + 1, Math.floor((frames - 1) / 4) + 1];
  const layers = [need];
  for (let i = 2; i >= 0; i -= 1) {
    const stride = i === 0 ? 1 : 2, back = new Set();
    for (const p of need) for (let w = 0; w < 3; w += 1) back.add(Math.max(0, Math.min(length[i] - 1, p * stride + w - (causal ? 2 : 1))));
    need = back;
    layers.unshift(need);
  }
  return layers;                                    // [frames, after layer 1, after layer 2, latents]
}

/** A string of hexadecimal grey levels, 8 x 12 per frame, as a list of frames with values in [0, 1]. */
export function frames(text) {
  const out = [];
  for (let i = 0; i < text.length; i += 96) out.push(Array.from(text.slice(i, i + 96), c => parseInt(c, 16) / 15));
  return out;
}
export const mean = values => values.reduce((a, b) => a + b, 0) / values.length;

/** Resolution shift of Stable Diffusion 3 in this lesson's time, where the noise share is 1 - t. */
export const shiftedNoise = (sigma, s) => s * sigma / (1 + (s - 1) * sigma);
