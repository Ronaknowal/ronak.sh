/* Browser models for the VQ-VAE lesson. Each function mirrors a step of the lesson's Python
 * programmes (public/learn-code/vq-vae/) so the labs compute their drawings live. */

/** A small seeded random generator (mulberry32): the same seed gives the same draws. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const normal = rng => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());

/** Index of the nearest row and the squared distance to it. */
export function nearestRow(point, rows) {
  let best = Infinity, index = 0;
  rows.forEach((row, k) => {
    let d = 0;
    for (let i = 0; i < row.length; i += 1) d += (point[i] - row[i]) ** 2;
    if (d < best) { best = d; index = k; }
  });
  return { index, d2: best };
}

/* ------------------------------------------------------------ the digits model */

/** The four 4 x 4 quarters of an 8 x 8 image, in reading order. */
export function quartersOf(pixels) {
  const out = [[], [], [], []];
  for (let r = 0; r < 8; r += 1) for (let c = 0; c < 8; c += 1) out[(r < 4 ? 0 : 2) + (c < 4 ? 0 : 1)].push(pixels[r * 8 + c]);
  return out;
}

const dense = (x, W, b, f) => b.map((bias, j) => { let s = bias; for (let i = 0; i < x.length; i += 1) s += x[i] * W[i][j]; return f ? f(s) : s; });
const sigmoid = v => 1 / (1 + Math.exp(-v));

/** Encoder outputs z_e: four points in the plane. */
export function encode(model, pixels) {
  const { W1, b1, W2, b2 } = model.encoder;
  return quartersOf(pixels).map(q => dense(dense(q, W1, b1, Math.tanh), W2, b2));
}

/** 64 pixel values from four chosen codebook indices. */
export function decodeIndices(model, indices) {
  const { V1, c1, V2, c2 } = model.decoder;
  return dense(dense(indices.flatMap(k => model.codebook[k]), V1, c1, Math.tanh), V2, c2, sigmoid);
}

/** RMS distance per pixel to the nearest image of a list, and its index. */
export function nearestImage(image, images) {
  let best = Infinity, index = 0;
  images.forEach((ref, k) => {
    let d = 0;
    for (let i = 0; i < 64; i += 1) d += (image[i] - ref[i]) ** 2;
    if (d < best) { best = d; index = k; }
  });
  return { index, distance: Math.sqrt(best / 64) };
}

/* ------------------------------------------------------------ section 3: one number on a line */

/** A one-number codebook and a decoder that wants the code to be `target`: L_rec = (z_q - target)^2. */
export const LINE = { rows: [-1.6, -0.6, 0.5, 1.5], target: 0.85, rate: 0.25 };

export function lineStep(ze, beta, line = LINE) {
  const { index } = nearestRow([ze], line.rows.map(v => [v]));
  const zq = line.rows[index];
  const rec = 2 * (zq - line.target), commit = 2 * beta * (ze - zq), total = rec + commit;
  const next = ze - line.rate * total;
  const after = nearestRow([next], line.rows.map(v => [v])).index;
  return { index, zq, loss: (zq - line.target) ** 2, rec, commit, total, next, after, rowGrad: 2 * (zq - ze) };
}

/* ------------------------------------------------------------ section 6: a codebook on fixed points */

/** A fresh codebook around the points' centre `mid`: all rows within 1/K of it ('near', as the
 *  programmes start), or scattered with a spread of `far` in each direction ('far'). */
export function startCodebook(K, start, seed, mid = [0, 0], far = 2) {
  const rng = seeded(seed);
  const rows = Array.from({ length: K }, () => (start === 'far' ? [mid[0] + far * normal(rng), mid[1] + far * normal(rng)] : [mid[0] + (rng() * 2 - 1) / K, mid[1] + (rng() * 2 - 1) / K]));
  return { rows, count: rows.map(() => 1), total: rows.map(r => [...r]), used: rows.map(() => 0), wins: rows.map(() => 0), step: 0, rng: seeded(seed + 1) };
}

/** One minibatch of 100 fixed encoder outputs: assign each to its nearest row, then move the rows,
 *  either by a gradient step on the codebook term or by moving averages (decay 0.99). With
 *  restarts, every 20 steps each row that won no point in those steps jumps to a random point. */
export function codebookStep(state, points, { rule, restarts, rate = 0.1 }) {
  const { rows, rng } = state, K = rows.length, B = 100;
  const n = rows.map(() => 0), sum = rows.map(() => [0, 0]), batch = [];
  for (let i = 0; i < B; i += 1) {
    const point = points[Math.floor(rng() * points.length)];
    const { index } = nearestRow(point, rows);
    n[index] += 1; sum[index][0] += point[0]; sum[index][1] += point[1]; batch.push(point);
  }
  const next = rows.map(r => [...r]), count = [...state.count], total = state.total.map(t => [...t]);
  for (let k = 0; k < K; k += 1) {
    if (rule === 'ema') {
      count[k] = 0.99 * count[k] + 0.01 * n[k];
      total[k] = [0.99 * total[k][0] + 0.01 * sum[k][0], 0.99 * total[k][1] + 0.01 * sum[k][1]];
      next[k] = [total[k][0] / count[k], total[k][1] / count[k]];
    } else {
      // gradient of the batch average of |z_e - e_k|^2 over the points assigned to row k
      if (n[k]) next[k] = [0, 1].map(i => rows[k][i] - rate * (2 / B) * (n[k] * rows[k][i] - sum[k][i]));
      // keep the moving-average sum in step with the row, so a later switch to averages starts here
      total[k] = [next[k][0] * count[k], next[k][1] * count[k]];
    }
  }
  const used = state.used.map((u, k) => u + n[k]), wins = state.wins.map((u, k) => u + n[k]), step = state.step + 1;
  if (restarts && step % 20 === 0) {
    for (let k = 0; k < K; k += 1) if (used[k] === 0) {
      const p = batch[Math.floor(rng() * B)];
      next[k] = [...p]; total[k] = [p[0] * count[k], p[1] * count[k]];
    }
    used.fill(0);
  }
  return { rows: next, count, total, used, wins, step, rng };
}

/** Rows used by the points, perplexity of that use, and mean squared distance to the chosen row. */
export function codebookStats(rows, points) {
  const counts = rows.map(() => 0);
  let err = 0;
  points.forEach(point => { const { index, d2 } = nearestRow(point, rows); counts[index] += 1; err += d2; });
  const total = points.length;
  let h = 0;
  counts.forEach(c => { if (c) { const q = c / total; h -= q * Math.log(q); } });
  return { counts, used: counts.filter(Boolean).length, perplexity: Math.exp(h), error: err / total };
}

/* ------------------------------------------------------------ sections 7–8: priors over codes */

/** Probabilities of the 16 indices for quarter j, given the indices already chosen. */
export function priorProbs(priors, name, chosen, j) {
  const K = priors.K;
  if (name === 'uniform') return Array(K).fill(1 / K);
  if (name === 'per quarter') return priors.per_quarter[j];
  if (name === 'chain') return j === 0 ? priors.chain_first : priors.chain_pairs[j - 1][chosen[j - 1]];
  const { W, b, V, c } = priors.network;
  const x = Array(4 * K).fill(0);
  for (let i = 0; i < j; i += 1) x[i * K + chosen[i]] = 1;
  const h = dense(x, W, b, Math.tanh), scores = dense(h, V, c).slice(j * K, (j + 1) * K);
  const top = Math.max(...scores), e = scores.map(s => Math.exp(s - top)), z = e.reduce((a, v) => a + v, 0);
  return e.map(v => v / z);
}

/** log p(code) in nats under a prior. */
export function priorLogp(priors, name, code) {
  return code.reduce((sum, k, j) => sum + Math.log(priorProbs(priors, name, code, j)[k]), 0);
}

/** A four-index code drawn from a prior, quarter by quarter. */
export function drawCode(priors, name, rng) {
  const code = [];
  for (let j = 0; j < 4; j += 1) {
    const probs = priorProbs(priors, name, code, j);
    let u = rng() * probs.reduce((a, v) => a + v, 0), k = 0;
    while (k < probs.length - 1 && u >= probs[k]) { u -= probs[k]; k += 1; }
    code.push(k);
  }
  return code;
}
