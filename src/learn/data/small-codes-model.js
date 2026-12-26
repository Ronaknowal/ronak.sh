/* Models behind the labs of the lesson on small codes. Pure functions, no page code. */

/* ------------------------------------------------ the shirt */

export const PARTS = ['sleeve', 'back', 'chest', 'waist'];
export const SIZES = [[2, 3, 0, 0], [0, 0, 4, 5]];
const UNIT = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
/** Shirt drawn by a code: code times wiring. */
export const shirtOf = (code, wiring = SIZES) => PARTS.map((_, k) => code.reduce((s, z, j) => s + z * wiring[j][k], 0));
/** Gradient steps on half the squared error of the reported parts, from the standard pattern. */
export function fitShirt(wanted, reported, steps, sized) {
  const wiring = sized ? SIZES : UNIT, alpha = sized ? 0.02 : 0.3;
  const code = wiring.map(() => 0);
  for (let s = 0; s < steps; s += 1) {
    const now = shirtOf(code, wiring), error = now.map((v, k) => (reported[k] ? v - wanted[k] : 0));
    wiring.forEach((row, j) => { code[j] -= alpha * row.reduce((sum, w, k) => sum + w * error[k], 0); });
  }
  return { code, shirt: shirtOf(code, wiring) };
}

/* ------------------------------------------------ the trained network, 1 to 40 to 40 to 1 with ReLU */

export const H = 40;
/** Flat lists of numbers to typed arrays. W2[i * H + j] leads from unit i of layer 1 to unit j of layer 2. */
export const network = raw => ({ W1: Float64Array.from(raw.W1), b1: Float64Array.from(raw.b1), W2: Float64Array.from(raw.W2), b2: Float64Array.from(raw.b2), W3: Float64Array.from(raw.W3), b3: raw.b3, C: raw.C.map(row => Float64Array.from(row)) });
export const withCode = (net, z) => ({ ...net, b1: net.b1.map((b, i) => b + z[0] * net.C[0][i] + z[1] * net.C[1][i]) });

function pass(net, x) {
  const h1 = new Float64Array(H), h2 = new Float64Array(H);
  let y = net.b3;
  for (let i = 0; i < H; i += 1) h1[i] = Math.max(0, x * net.W1[i] + net.b1[i]);
  for (let j = 0; j < H; j += 1) h2[j] = net.b2[j];
  for (let i = 0; i < H; i += 1) if (h1[i]) for (let j = 0; j < H; j += 1) h2[j] += h1[i] * net.W2[i * H + j];
  for (let j = 0; j < H; j += 1) { h2[j] = Math.max(0, h2[j]); y += h2[j] * net.W3[j]; }
  return { h1, h2, y };
}
export const draw = (net, xs) => xs.map(x => pass(net, x).y);

/** Slope of the mean squared error for every weight. */
export function slopes(net, xs, ys) {
  const g = { W1: new Float64Array(H), b1: new Float64Array(H), W2: new Float64Array(H * H), b2: new Float64Array(H), W3: new Float64Array(H), b3: 0 };
  xs.forEach((x, n) => {
    const { h1, h2, y } = pass(net, x), e = 2 * (y - ys[n]) / xs.length, d2 = new Float64Array(H);
    g.b3 += e;
    for (let j = 0; j < H; j += 1) if (h2[j] > 0) { d2[j] = e * net.W3[j]; g.W3[j] += e * h2[j]; g.b2[j] += d2[j]; }
    for (let i = 0; i < H; i += 1) if (h1[i] > 0) {
      let d1 = 0;
      for (let j = 0; j < H; j += 1) if (d2[j]) { d1 += d2[j] * net.W2[i * H + j]; g.W2[i * H + j] += d2[j] * h1[i]; }
      g.b1[i] += d1; g.W1[i] += d1 * x;
    }
  });
  return g;
}

/** Steps on the two numbers of the code. Returns every code on the way, the start included. */
export function codeSteps(net, xs, ys, alpha, steps, start = [0, 0]) {
  const path = [start];
  for (let s = 0; s < steps; s += 1) {
    const z = path[s], g = slopes(withCode(net, z), xs, ys).b1;
    path.push(z.map((v, k) => v - alpha * g.reduce((sum, b, i) => sum + b * net.C[k][i], 0)));
  }
  return path;
}

/** The same network, but all 1,761 weights move. */
export function allSteps(net, xs, ys, alpha, steps) {
  const phi = { ...net, W1: net.W1.slice(), b1: net.b1.slice(), W2: net.W2.slice(), b2: net.b2.slice(), W3: net.W3.slice() };
  for (let s = 0; s < steps; s += 1) {
    const g = slopes(phi, xs, ys);
    for (const k of ['W1', 'b1', 'W2', 'b2', 'W3']) for (let i = 0; i < phi[k].length; i += 1) phi[k][i] -= alpha * g[k][i];
    phi.b3 -= alpha * g.b3;
  }
  return phi;
}

export const GRID = Array.from({ length: 101 }, (_, i) => -5 + i / 10);
export const meanSquare = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length;
/** Places spread evenly but not in order, so that any first n of them cover the range. */
export const PLACES = Array.from({ length: 60 }, (_, i) => -4.9 + 9.8 * (((i + 1) * 0.6180339887) % 1));
