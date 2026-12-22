/* Browser versions of the models of the conditional and hierarchical VAE lesson. Weights come
 * from the lesson's programmes (cvae_digits.py, hvae_digits.py); every function here repeats a
 * step of those programmes on one input. Numbering: z1 is the top code, z2 the bottom code. */

const LOG_2PI = Math.log(2 * Math.PI);

const linear = (v, W, b) => b.map((bias, j) => v.reduce((sum, value, i) => sum + value * W[i][j], bias));
const tanhLayer = (v, W, b) => linear(v, W, b).map(Math.tanh);
const sigmoid = v => 1 / (1 + Math.exp(-v));
export const onehot = y => Array.from({ length: 10 }, (_, i) => (i === y ? 1 : 0));

export const normalLogPdf = (x, mean, sd) => -0.5 * LOG_2PI - Math.log(sd) - 0.5 * ((x - mean) / sd) ** 2;
export const normalPdf = (x, mean, sd) => Math.exp(normalLogPdf(x, mean, sd));

/** KL( N(m1, s1^2) || N(m2, s2^2) ) for one number. */
export const gaussianKl = (m1, s1, m2, s2) => Math.log(s2 / s1) + (s1 * s1 + (m1 - m2) ** 2) / (2 * s2 * s2) - 0.5;

/** The ladder VAE's merge of a bottom-up estimate N(mh, sh^2) with a top-down prior N(mp, sp^2). */
export function mergeGaussians(mh, sh, mp, sp) {
  const ph = 1 / (sh * sh), pp = 1 / (sp * sp), prec = ph + pp;
  return { mean: (mh * ph + mp * pp) / prec, sd: Math.sqrt(1 / prec), weight: ph / prec };
}

/** Decoder of a VAE (kind 'vae') or a CVAE: 64 pixel means for code z and digit y. */
export function cvaeDecode(model, kind, z, y) {
  const [W1, b1, W2, b2] = model.decoder;
  const input = kind === 'vae' ? z : [...z, ...onehot(y)];
  return linear(tanhLayer(input, W1, b1), W2, b2).map(sigmoid);
}

/** Encoder mean of a CVAE for image x with digit y. */
export function cvaeEncodeMean(model, kind, x, y) {
  const [W1, b1, W2, b2] = model.encoder;
  const input = kind === 'vae' ? x : [...x, ...onehot(y)];
  return linear(tanhLayer(input, W1, b1), W2, b2).slice(0, 2);
}

/** The prior over the code for digit y: N(0, I), or the learned p(z | y). */
export function cvaePrior(model, kind, y) {
  if (kind === 'cvae-prior') return { mean: model.prior_mean[y], sd: model.prior_sd[y] };
  return { mean: [0, 0], sd: [1, 1] };
}

/** p(z2 | z1) of a two-layer model: mean and spread of each bottom number. */
export function topDownPrior(model, z1) {
  const [W1, b1, W2, b2] = model.prior2;
  const out = linear(tanhLayer(z1, W1, b1), W2, b2);
  return { mean: out.slice(0, 2), sd: out.slice(2).map(v => Math.exp(0.5 * v)) };
}

/** Decoder of a two-layer model: it reads only the bottom code. */
export function bottomDecode(model, z2) {
  const [W1, b1, W2, b2] = model.decoder;
  return linear(tanhLayer(z2, W1, b1), W2, b2).map(sigmoid);
}

/** A small seeded random source with normal draws. */
export function seeded(seed) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => {
    let u = uniform();
    while (u <= 1e-12) u = uniform();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * uniform());
  };
  return { uniform, normal };
}

/** Root-mean-square pixel distance from an image to its nearest image in a list; and which. */
export function nearest(image, references) {
  let best = Infinity, index = -1;
  references.forEach((ref, i) => {
    let d = 0;
    for (let j = 0; j < image.length; j += 1) d += (image[j] - ref[j]) ** 2;
    if (d < best) { best = d; index = i; }
  });
  return { distance: Math.sqrt(best / image.length), index };
}

/** A training image saved as 64 letters, 'a' for grey level 0 to 'q' for 16. */
export const pixelsOf = letters => letters.split('').map(ch => (ch.charCodeAt(0) - 97) / 16);
