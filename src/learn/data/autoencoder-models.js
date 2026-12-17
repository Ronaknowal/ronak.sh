/* The autoencoder lesson's browser models. Every drawing that shows a reconstruction runs
 * one of these forward passes on weights saved by the lesson's own Python programmes:
 *   code-plane-model.json   autoencoder_torch.py   64 -> 32 tanh -> 2 -> 32 tanh -> 64 sigmoid
 *   objective-models.json   bottleneck_objectives.py  one-layer models, relu code, sigmoid output
 *   field-models.json       denoising_field_2d.py   2 -> 32 tanh -> 32 tanh -> 2
 */

const act = {
  tanh: Math.tanh,
  relu: v => (v > 0 ? v : 0),
  sigmoid: v => 1 / (1 + Math.exp(-v)),
  linear: v => v,
};

/** One dense layer: out_j = f(sum_i x_i W[i][j] + b_j). W is a list of rows (in x out). */
export function dense(x, W, b, f = 'linear') {
  const out = new Array(b.length);
  for (let j = 0; j < b.length; j += 1) {
    let s = b[j];
    for (let i = 0; i < x.length; i += 1) s += x[i] * W[i][j];
    out[j] = act[f](s);
  }
  return out;
}

/** Same, for weights stored flat in a Float32Array of shape (n_in, n_out). */
export function denseFlat(x, W, b, f = 'linear') {
  const nOut = b.length, out = new Array(nOut);
  for (let j = 0; j < nOut; j += 1) {
    let s = b[j];
    for (let i = 0; i < x.length; i += 1) s += x[i] * W[i * nOut + j];
    out[j] = act[f](s);
  }
  return out;
}

/* ------------------------------------------------------------ the two-number autoencoder */

export const encode2 = (model, x) => dense(dense(x, model.layers[0].W, model.layers[0].b, 'tanh'), model.layers[1].W, model.layers[1].b);
export const decode2 = (model, h) => dense(dense(h, model.layers[2].W, model.layers[2].b, 'tanh'), model.layers[3].W, model.layers[3].b, 'sigmoid');

/** Pixel strings use one character per pixel: the grey level 0-16 written in base 17. */
export const pixelsOf = text => Array.from(text, ch => parseInt(ch, 17) / 16);

/** Mean squared error over the 64 pixels. */
export function meanSquared(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i += 1) s += (a[i] - b[i]) ** 2;
  return s / a.length;
}

/** The nearest image in a list, by root-mean-square pixel distance. */
export function nearest(image, images) {
  let best = Infinity, index = -1;
  for (let k = 0; k < images.length; k += 1) {
    const other = images[k];
    let s = 0;
    for (let i = 0; i < image.length; i += 1) s += (image[i] - other[i]) ** 2;
    if (s < best) { best = s; index = k; }
  }
  return { index, distance: Math.sqrt(best / image.length) };
}

/* ------------------------------------------------------------ one-layer models with a relu code */

export function unpack(base64) {
  const bytes = Uint8Array.from(atob(base64), ch => ch.charCodeAt(0));
  return new Float32Array(bytes.buffer);
}

export function oneLayer(saved) {
  return { k: saved.k, encW: unpack(saved.encW), encB: unpack(saved.encB), decW: unpack(saved.decW), decB: unpack(saved.decB) };
}

export function runOneLayer(model, x) {
  const code = denseFlat(x, model.encW, model.encB, 'relu');
  return { code, recon: denseFlat(code, model.decW, model.decB, 'sigmoid') };
}

/* ------------------------------------------------------------ masking noise with a fixed draw */

/** A small seeded generator (mulberry32), so a masked image is the same on every visit. */
export function generator(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One uniform number per pixel; a pixel is masked when its number is below the fraction.
 *  Raising the fraction therefore only ever adds holes to the same image. */
export function maskDraws(seed, n = 64) {
  const next = generator(seed);
  return Array.from({ length: n }, next);
}
export const applyMask = (x, draws, fraction) => x.map((v, i) => (draws[i] < fraction ? 0 : v));

/* ------------------------------------------------------------ the denoiser in the plane */

export function field(layers, point) {
  const a = dense(point, layers[0].W, layers[0].b, 'tanh');
  const b = dense(a, layers[1].W, layers[1].b, 'tanh');
  return dense(b, layers[2].W, layers[2].b);
}
