// Models the GAN Variants lesson runs in the page. They mirror the programmes in
// public/learn-code/gan-variants/: earth_mover.py (W1, JS and the best critic on the line),
// dcgan_digits.py (the trained DCGAN generator) and style_digits.py (the style-based generator).

const W = [0.6, 0.4], M = [0.75, 2.0], S = [0.15, 0.3];
const SQRT2PI = Math.sqrt(2 * Math.PI);
export const LOG2 = Math.log(2);

/** erf with absolute error below 1.5e-7 (Abramowitz and Stegun 7.1.26). */
export function erf(x) {
  const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}
export const normalPdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * SQRT2PI);
export const normalCdf = (x, m, s) => 0.5 * (1 + erf((x - m) / (s * Math.SQRT2)));
export const visitPdf = x => W[0] * normalPdf(x, M[0], S[0]) + W[1] * normalPdf(x, M[1], S[1]);
export const visitCdf = x => W[0] * normalCdf(x, M[0], S[0]) + W[1] * normalCdf(x, M[1], S[1]);

const LO = -1, HI = 6, N = 3500, DX = (HI - LO) / N;

/**
 * Exact comparison of the visit process p with a normal generator q (mean mu, spread sd):
 * W1 as the area between the CDFs, JS by the midpoint rule, and the best 1-Lipschitz critic
 * f*, whose slope is sign(F_q - F_p), shifted so that f*(mu) = 0.
 */
export function compare(mu, sd) {
  let w1 = 0, js = 0, f = 0, left = 0, right = 0;
  const xs = [], fs = [], slopes = [];
  for (let i = 0; i <= N; i += 1) {
    const x = LO + i * DX;
    const p = visitPdf(x), q = normalPdf(x, mu, sd);
    const fp = visitCdf(x), fq = normalCdf(x, mu, sd);
    w1 += Math.abs(fp - fq) * DX;
    const m = 0.5 * (p + q);
    if (p > 0) js += 0.5 * p * Math.log(p / m) * DX;
    if (q > 0) js += 0.5 * q * Math.log(q / m) * DX;
    const slope = Math.sign(fq - fp);
    if (slope < 0) left += q * DX; else if (slope > 0) right += q * DX;
    f += slope * DX;
    xs.push(x); fs.push(f); slopes.push(slope);
  }
  const at = x => fs[Math.max(0, Math.min(N, Math.round((x - LO) / DX)))];
  const shift = at(mu);
  return { w1, js, left: left / (left + right), critic: x => at(x) - shift, slope: x => slopes[Math.max(0, Math.min(N, Math.round((x - LO) / DX)))] };
}

/** W1 and JS for a sweep of generator means, for the small curve panel. */
export function sweep(sd, mus) {
  return mus.map(mu => { const c = compare(mu, sd); return { mu, w1: c.w1, js: c.js }; });
}

/* ----- the DCGAN generator of dcgan_digits.py, batch normalization folded ----- */

/** Transposed convolution, kernel 4, stride 2, padding 1, as a scatter.
 * x: [cin][h][h], w: flat (cin, cout, 4, 4), b: [cout]. Returns [cout][2h][2h]. */
function convT(x, w, b, cout) {
  const cin = x.length, h = x[0].length, full = 2 * (h - 1) + 4, out = 2 * h;
  const acc = Array.from({ length: cout }, () => Array.from({ length: full }, () => new Float64Array(full)));
  for (let c = 0; c < cin; c += 1) for (let i = 0; i < h; i += 1) for (let j = 0; j < h; j += 1) {
    const v = x[c][i][j];
    if (v === 0) continue;
    for (let o = 0; o < cout; o += 1) {
      const base = (c * cout + o) * 16;
      for (let a = 0; a < 4; a += 1) for (let bb = 0; bb < 4; bb += 1) acc[o][2 * i + a][2 * j + bb] += v * w[base + a * 4 + bb];
    }
  }
  return acc.map((m, o) => Array.from({ length: out }, (_, i) => Array.from({ length: out }, (_, j) => m[i + 1][j + 1] + b[o])));
}

/** 16 noise numbers in, 64 pixels on the 0..16 scale out (row by row). */
export function dcganGenerate(g, z) {
  const h0 = [];
  for (let k = 0; k < 128; k += 1) {
    let s = g.linB[k];
    for (let i = 0; i < 16; i += 1) s += g.linW[k * 16 + i] * z[i];
    h0.push(s);
  }
  const x1 = Array.from({ length: 32 }, (_, c) => [0, 1].map(i => [0, 1].map(j => Math.max(0, h0[c * 4 + i * 2 + j] * g.s1[c] + g.t1[c]))));
  const x2 = convT(x1, g.ct1W, g.ct1B, 16).map((m, c) => m.map(r => r.map(v => Math.max(0, v * g.s2[c] + g.t2[c]))));
  const img = convT(x2, g.ct2W, g.ct2B, 1)[0];
  return img.flat().map(v => (Math.tanh(v) + 1) * 8);
}

/* ----- the style-based generator of style_digits.py (noise inputs set to zero) ----- */

const lrelu = v => (v > 0 ? v : 0.2 * v);

function dense(x, w, b) {
  const out = b.length, n = x.length, y = new Array(out);
  for (let o = 0; o < out; o += 1) { let s = b[o]; for (let i = 0; i < n; i += 1) s += w[o * n + i] * x[i]; y[o] = s; }
  return y;
}

/** 3x3 convolution with padding 1. x: [cin][h][h]; w flat (cout, cin, 3, 3). */
function conv3(x, w, b) {
  const cin = x.length, h = x[0].length, cout = b.length;
  return Array.from({ length: cout }, (_, o) => Array.from({ length: h }, (_, i) => Array.from({ length: h }, (_, j) => {
    let s = b[o];
    for (let c = 0; c < cin; c += 1) for (let a = -1; a <= 1; a += 1) for (let d = -1; d <= 1; d += 1) {
      const ii = i + a, jj = j + d;
      if (ii >= 0 && ii < h && jj >= 0 && jj < h) s += w[((o * cin + c) * 3 + (a + 1)) * 3 + (d + 1)] * x[c][ii][jj];
    }
    return s;
  })));
}

/** AdaIN: normalise each map over its positions, then scale and shift by the style from w. */
function adain(x, w, A) {
  const c = x.length, st = dense(w, A[0], A[1]);
  return x.map((m, k) => {
    const flat = m.flat(), mean = flat.reduce((s, v) => s + v, 0) / flat.length;
    const sd = Math.sqrt(flat.reduce((s, v) => s + (v - mean) ** 2, 0) / flat.length + 1e-5);
    return m.map(r => r.map(v => st[k] * (v - mean) / sd + st[c + k]));
  });
}

/** The code w for one noise vector z (16 numbers). */
export function styleCode(g, z) {
  const rms = Math.sqrt(z.reduce((s, v) => s + v * v, 0) / z.length + 1e-8);
  let h = z.map(v => v / rms);
  h = dense(h, g.map[0][0], g.map[0][1]).map(lrelu);
  h = dense(h, g.map[1][0], g.map[1][1]).map(lrelu);
  return dense(h, g.map[2][0], g.map[2][1]);
}

/** ws: four codes (layers 1-3 at 4x4, layer 4 at 8x8). Returns 64 pixels on the 0..16 scale. */
export function styleSynthesis(g, ws) {
  let x = Array.from({ length: 32 }, (_, c) => Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => g.const[c * 16 + i * 4 + j])));
  const act = t => t.map(m => m.map(r => r.map(lrelu)));
  x = adain(act(x), ws[0], g.A[0]);
  x = adain(act(conv3(x, g.conv[0][0], g.conv[0][1])), ws[1], g.A[1]);
  x = adain(act(conv3(x, g.conv[1][0], g.conv[1][1])), ws[2], g.A[2]);
  x = x.map(m => Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => m[i >> 1][j >> 1])));
  x = adain(act(conv3(x, g.conv[2][0], g.conv[2][1])), ws[3], g.A[3]);
  const out = [];
  for (let i = 0; i < 8; i += 1) for (let j = 0; j < 8; j += 1) {
    let s = g.rgb[1][0];
    for (let c = 0; c < 16; c += 1) s += g.rgb[0][c] * x[c][i][j];
    out.push((Math.tanh(s) + 1) * 8);
  }
  return out;
}
