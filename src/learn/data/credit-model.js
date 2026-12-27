/* Small live models for the lesson Biologically Plausible Learning Rules (feedback alignment,
 * equilibrium propagation). The same arithmetic as public/learn-code/credit/creditlib.py;
 * docs/teaching/skill-conformance-review/<topic>/check_claims.py recomputes these numbers in Python.
 * All numbers are choices made for the drawing; nothing here was trained. */

export const clip01 = v => Math.min(1, Math.max(0, v));
const slope01 = v => (v >= 0 && v <= 1 ? 1 : 0);

/* ---- Lab A: a 3-3-2 feed-forward network with one example ---------------------------------- */
export const A = {
  x: [1.0, -0.5, 0.8],
  W_in: [[0.6, -0.4, 0.2], [-0.3, 0.8, 0.5], [0.7, 0.1, -0.6]],   // hidden i <- input j
  b_hid: [0.0, 0.1, -0.1],
  W_out: [[0.9, -0.5, 0.4], [-0.2, 0.7, 0.6]],                  // output k <- hidden i
  B_fb: [[-0.3, 0.8], [0.6, 0.2], [0.5, -0.7]],                 // hidden i <- output k (fixed, random-looking)
  target: [1, 0],
};

/** Forward pass, output error, and the signal each rule sends to hidden cell i. */
export function feedForward(net = A) {
  const y_hid = net.W_in.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * net.x[j], net.b_hid[i])));
  const y_out = net.W_out.map(row => row.reduce((s, w, i) => s + w * y_hid[i], 0));
  const delta_out = y_out.map((v, k) => v - net.target[k]);
  const slope = y_hid.map(v => 1 - v * v);
  const bp = y_hid.map((_, i) => slope[i] * net.W_out.reduce((s, row, k) => s + row[i] * delta_out[k], 0));
  const fa = y_hid.map((_, i) => slope[i] * net.B_fb[i].reduce((s, b, k) => s + b * delta_out[k], 0));
  const dot = bp.reduce((s, v, i) => s + v * fa[i], 0);
  const n = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0));
  const angle = Math.acos(Math.max(-1, Math.min(1, dot / (n(bp) * n(fa))))) * 180 / Math.PI;
  return { y_hid, y_out, delta_out, slope, bp, fa, angle };
}

/* ---- Settling network (Labs A and D): x clamped, hidden and output units in [0, 1] ---------- */
export const SETTLE = {
  x: [1.0, -0.5, 0.8],
  W_in: [[0.3, -0.2, 0.1], [-0.2, 0.3, 0.2], [0.1, 0.2, 0.25]],
  b_hid: [0.1, 0.3, 0.1],
  W_out: [[0.5, -0.4, 0.3], [-0.3, 0.4, 0.2]],   // symmetric: the same numbers couple hidden -> output and output -> hidden
  b_out: [0.1, 0.2],
  target: [1, 0],
  eps: 0.5,
};

/** One gradient step of the state on E_tot = E_net + beta L, then clipped to [0, 1]. */
export function settleStep(net, h, o, beta) {
  const rh = h.map(clip01), ro = o.map(clip01);
  const gh = h.map((v, i) => slope01(v) * (net.W_in[i].reduce((s, w, j) => s + w * net.x[j], net.b_hid[i])
    + net.W_out.reduce((s, row, k) => s + row[i] * ro[k], 0)) - v);
  const go = o.map((v, k) => slope01(v) * (net.W_out[k].reduce((s, w, i) => s + w * rh[i], net.b_out[k])) - v
    + beta * (net.target[k] - v));
  return [h.map((v, i) => clip01(v + net.eps * gh[i])), o.map((v, k) => clip01(v + net.eps * go[k]))];
}

/** Free phase (beta 0) for `free` steps from zero, then the nudged phase for `nudged` steps; every state kept. */
export function twoPhases(net = SETTLE, beta = 0.5, free = 30, nudged = 30) {
  let h = net.W_in.map(() => 0), o = net.W_out.map(() => 0);
  const path = [{ h, o, phase: 'free' }];
  for (let k = 0; k < free; k += 1) { [h, o] = settleStep(net, h, o, 0); path.push({ h, o, phase: 'free' }); }
  const freeState = { h, o };
  for (let k = 0; k < nudged; k += 1) { [h, o] = settleStep(net, h, o, beta); path.push({ h, o, phase: 'nudged' }); }
  return { path, free: freeState, nudged: { h, o } };
}

/** Equilibrium propagation's update for one synapse W_in[i][j] (from input j to hidden i). */
export function epUpdate(r, beta, i, j, net = SETTLE) {
  const pre = net.x[j];
  const postFree = clip01(r.free.h[i]), postNudged = clip01(r.nudged.h[i]);
  return { pre, postFree, postNudged, update: (postNudged * pre - postFree * pre) / beta };
}
