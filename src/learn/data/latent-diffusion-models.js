/* Models of the latent diffusion lesson that run in the browser.
 *
 * - The linear noise schedule of the DDPM lesson (T = 1000, beta from 1e-4 to 0.02), and the
 *   signal-to-noise ratio it gives data of standard deviation s: SNR_s(t) = s^2 abar_t / (1 - abar_t).
 * - The multiply-add count of one call of the lesson's noise predictor (ldm_core.multiply_adds).
 * - The decoder of the f = 4 autoencoder (weights saved by autoencoders.py), run on a 4 x 2 x 2
 *   latent: 1 x 1 convolutions, then two rounds of nearest upsampling and a 3 x 3 convolution.
 */

export const T = 1000;

let cached = null;
/** alphaBar[t] for t = 0..T, with alphaBar[0] = 1. */
export function alphaBar() {
  if (cached) return cached;
  const out = new Float64Array(T + 1);
  out[0] = 1;
  for (let t = 1; t <= T; t += 1) {
    const beta = 1e-4 + (0.02 - 1e-4) * (t - 1) / (T - 1);
    out[t] = out[t - 1] * (1 - beta);
  }
  cached = out;
  return out;
}

/** SNR of data with standard deviation s at step t. */
export const snr = (s, t) => { const a = alphaBar()[t]; return s * s * a / (1 - a); };

/** First step at which the SNR of data with standard deviation s falls below 1. */
export function crossing(s) {
  for (let t = 1; t <= T; t += 1) if (snr(s, t) < 1) return t;
  return null;
}

/** Number of steps whose SNR lies strictly between 0.1 and 10. */
export function bandSteps(s) {
  let n = 0;
  for (let t = 1; t <= T; t += 1) { const v = snr(s, t); if (v > 0.1 && v < 10) n += 1; }
  return n;
}

/** ldm_core.multiply_adds without prompts: one call of the noise predictor on one example. */
export function multiplyAdds(channels, side, width = 32, blocks = 3, nFreq = 8) {
  const pos = side * side;
  const conv = pos * 9 * (channels * width + 2 * blocks * width * width + width * channels);
  const time = 2 * nFreq * width + width * width + blocks * width * width;
  return conv + time;
}

/* ---------------------------------------------------------------- the f = 4 decoder */

function conv(input, channels, side, layer, k) {
  // input: Float64Array of channels * side * side (channel-major); layer.w: [out][in][k][k]
  const out = new Float64Array(layer.w.length * side * side), pad = (k - 1) / 2;
  layer.w.forEach((filters, o) => {
    for (let y = 0; y < side; y += 1) for (let x = 0; x < side; x += 1) {
      let sum = layer.b[o];
      for (let i = 0; i < channels; i += 1) for (let dy = 0; dy < k; dy += 1) for (let dx = 0; dx < k; dx += 1) {
        const yy = y + dy - pad, xx = x + dx - pad;
        if (yy >= 0 && yy < side && xx >= 0 && xx < side) sum += filters[i][dy][dx] * input[(i * side + yy) * side + xx];
      }
      out[(o * side + y) * side + x] = sum;
    }
  });
  return out;
}
const silu = values => values.map(v => v / (1 + Math.exp(-v)));
function upsample(input, channels, side) {
  const big = side * 2, out = new Float64Array(channels * big * big);
  for (let c = 0; c < channels; c += 1) for (let y = 0; y < big; y += 1) for (let x = 0; x < big; x += 1) {
    out[(c * big + y) * big + x] = input[(c * side + (y >> 1)) * side + (x >> 1)];
  }
  return out;
}

/** Decode a raw (unscaled) 4 x 2 x 2 latent, given channel-major, into 64 pixel values in [0, 1]. */
export function decode(layers, latent) {
  let h = Float64Array.from(latent), side = 2;
  h = silu(conv(h, 4, side, layers[0], 1));
  h = silu(conv(h, 32, side, layers[1], 1));
  h = upsample(h, 32, side); side = 4;
  h = silu(conv(h, 32, side, layers[2], 3));
  h = upsample(h, 32, side); side = 8;
  h = silu(conv(h, 32, side, layers[3], 3));
  h = conv(h, 32, side, layers[4], 3);
  return Array.from(h, v => Math.max(0, Math.min(1, (v + 1) / 2)));
}

/* ---------------------------------------------------------------- seeded noise */

/** A list of standard normal draws from a small seeded generator (mulberry32 + Box–Muller). */
export function normals(n, seed) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [];
  while (out.length < n) {
    const u = Math.max(uniform(), 1e-12), v = uniform();
    const r = Math.sqrt(-2 * Math.log(u));
    out.push(r * Math.cos(2 * Math.PI * v), r * Math.sin(2 * Math.PI * v));
  }
  return out.slice(0, n);
}

/** z_t = sqrt(abar_t) z_0 + sqrt(1 - abar_t) eps, elementwise. */
export function noised(z0, eps, t) {
  const a = alphaBar()[t];
  return z0.map((v, i) => Math.sqrt(a) * v + Math.sqrt(1 - a) * eps[i]);
}

export const rmse = (a, b) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);
