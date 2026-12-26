/* Small models behind the drawings and labs of the Warped Gradient Descent lesson. */
import { LAB } from './warped-results.js';

const times = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];

/* ---------------------------------------------------------------- the house with two valves */

export const PLAN = [[2, 1], [1, 2]];
export const slopeAt = (w, wish) => times(PLAN, times(PLAN, w).map((v, i) => v - wish[i]));
export const discomfort = (w, wish) => times(PLAN, w).reduce((sum, v, i) => sum + (v - wish[i]) ** 2 / 2, 0);
export const bottom = wish => [(2 * wish[0] - wish[1]) / 3, (2 * wish[1] - wish[0]) / 3];
/** Places of a walk from (0, 0) with the matrix P. */
export function walk(P, wish, evenings) {
  const places = [[0, 0]];
  for (let j = 0; j < evenings; j += 1) {
    const w = places[j], move = times(P, slopeAt(w, wish));
    places.push([w[0] - move[0], w[1] - move[1]]);
  }
  return places;
}
/** The box [[own, other], [other, own]]: its matrix, what one new dial does in the house, and the two sharpnesses that are left. */
export function box(own, other) {
  const a = own * own + other * other, b = 2 * own * other;
  return { P: [[a, b], [b, a]], near: 2 * own + other, far: own + 2 * other, sharp: [9 * (own + other) ** 2, (own - other) ** 2] };
}

/** Past houses, a share of them with a weak pump; the inverse of their average curvature; four evenings in a new house, wish (3, 0). */
export function foreign(share, weak) {
  const common = 9 - 8 * share, differ = 1 + 8 * share;             // average sharpness along "both alike" and "one up, one down"
  const sharp = [(weak ? 1 : 9) / common, (weak ? 9 : 1) / differ];
  return { sharp, left: Array.from({ length: 5 }, (_, j) => sharp.reduce((sum, mu) => sum + 2.25 * (1 - mu) ** (2 * j), 0)) };
}

/* ---------------------------------------------------------------- the small network */

export const demand = (house, warmth, wind) => house.loss * (1 + house.wind * wind) * Math.log(1 + Math.exp(6 * (house.base - warmth))) / 6 * 1.6 + house.sun * warmth - 0.9;

const mix = (v, W) => W[0].map((_, j) => v.reduce((sum, value, i) => sum + value * W[i][j], 0));
const back = (W, d) => W.map(row => row.reduce((sum, value, j) => sum + value * d[j], 0));

function forward(a, T, x) {
  const [W1, b1, W2, b2, W3, b3] = a;
  const h1 = mix(x, W1).map((v, i) => v + b1[i]), o1 = (T ? mix(h1, T[0]) : h1).map(Math.tanh);
  const h2 = mix(o1, W2).map((v, i) => v + b2[i]), o2 = (T ? mix(h2, T[1]) : h2).map(Math.tanh);
  return { y: mix(o2, W3)[0] + b3[0], o1, o2 };
}

function step(a, T, steps, days) {
  const g = a.map(w => (Array.isArray(w[0]) ? w.map(row => row.map(() => 0)) : w.map(() => 0)));
  const add = (at, x, d) => { x.forEach((v, i) => d.forEach((e, j) => { g[at][i][j] += v * e; })); d.forEach((e, j) => { g[at + 1][j] += e; }); };
  for (const [warmth, wind, y] of days) {
    const f = forward(a, T, [warmth, wind]), d3 = [(f.y - y) / days.length];
    add(4, f.o2, d3);
    let d = back(a[4], d3).map((v, i) => v * (1 - f.o2[i] ** 2));
    if (T) d = back(T[1], d);
    add(2, f.o1, d);
    d = back(a[2], d).map((v, i) => v * (1 - f.o1[i] ** 2));
    if (T) d = back(T[0], d);
    add(0, [warmth, wind], d);
  }
  return a.map((w, k) => (Array.isArray(w[0]) ? w.map((row, i) => row.map((v, j) => v - steps[k] * g[k][i][j])) : w.map((v, i) => v - steps[k] * g[k][i])));
}

const cache = {};
/** The network of one arm after `count` steps on the 20 days of a house, as a function of warmth and wind. */
export function learner(arm, house, count) {
  const net = LAB.nets[arm], key = `${arm} ${house}`;
  cache[key] ??= [net.start];
  while (cache[key].length <= count) cache[key].push(step(cache[key][cache[key].length - 1], net.fixed, net.steps, LAB.houses[house].days));
  return (warmth, wind) => forward(cache[key][count], net.fixed, [warmth, wind]).y;
}
/** The way without a network: weights of fifteen products of powers. */
export const noNetwork = house => (warmth, wind) => {
  let sum = 0, k = 0;
  for (let i = 0; i <= 5; i += 1) for (let j = 0; j < 3; j += 1) if (i + j <= 5) { sum += LAB.houses[house].powers[k] * warmth ** i * wind ** j; k += 1; }
  return sum;
};
/** Mean squared error at the 81 places that the lesson uses for judging. */
export function error(curve, house) {
  let sum = 0;
  for (let i = 0; i < 9; i += 1) for (let j = 0; j < 9; j += 1) sum += (curve(-1 + i / 4, -1 + j / 4) - demand(LAB.houses[house], -1 + i / 4, -1 + j / 4)) ** 2;
  return sum / 81;
}
