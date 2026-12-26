/* The shared bicycle and the two test rides of the Reptile lesson, computed in the page.
 * A rider has a best height c and a sensitivity a; the discomfort is a/2 * (height - c)^2. */

export const ANA = { a: 1, c: 64 }, BO = { a: 0.2, c: 76 }, ALPHA = 0.5, MIDDLE = 70;
const kept = ({ a }, tries) => (1 - ALPHA * a) ** tries;
/** Share of the distance to the rider's best height that a walk of some tries covers. */
export const covered = (rider, tries) => 1 - kept(rider, tries);
export const leftAt = (rider, seat, tries) => rider.c + kept(rider, tries) * (seat - rider.c);
/** Mean discomfort of both riders after their tries, if every ride starts at `seat`. */
export const discomfort = (riders, seat, tries) => riders.reduce((s, r) => s + 0.5 * r.a * (leftAt(r, seat, tries) - r.c) ** 2, 0) / riders.length;

/** How strongly each rider pulls on the seat, for each way of training. */
export const PULL = {
  reptile: covered,
  joint: rider => rider.a,
  first: (rider, tries) => rider.a * kept(rider, tries),
  maml: (rider, tries) => rider.a * kept(rider, tries) ** 2,
};
export function rest(riders, rule, tries) {
  const pulls = riders.map(r => PULL[rule](r, tries));
  return pulls.reduce((s, p, i) => s + p * riders[i].c, 0) / pulls.reduce((s, p) => s + p, 0);
}

/* Two rides and two dials, w1 and w2. Ride 1 feels dial 1 only; ride 2 feels a direction at some angle to it.
 * Both rides are happy at (4, -2). Everything is seen from (0, 0). Walks are divided by the step size. */
const dot = (u, v) => u[0] * v[0] + u[1] * v[1], mix = (u, s, v) => [u[0] + s * v[0], u[1] + s * v[1]];
export function twoRides(angle, alpha) {
  const t = angle * Math.PI / 180, v = [[1, 0], [Math.SQRT2 * Math.cos(t), Math.SQRT2 * Math.sin(t)]], good = [4, -2];
  const down = (i, w) => { const r = dot(v[i], good) - dot(v[i], w); return [r * v[i][0], r * v[i][1]]; }; // minus the slope
  const loss = w => 0.5 * (dot(v[1], w) - dot(v[1], good)) ** 2, zero = [0, 0];
  const d1 = down(0, zero), d2 = down(1, zero);
  const walks = [[d1, down(1, mix(zero, alpha, d1))], [d2, down(0, mix(zero, alpha, d2))]];
  const ends = walks.map(([p, q]) => mix(p, 1, q));
  return { d1, d2, walks, ends, mean: [(ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2], sum: mix(d1, 1, d2),
    product: dot(d1, d2), before: loss(zero), after: loss(mix(zero, alpha, d1)), predicted: -alpha * dot(d1, d2) };
}

/* Three tasks with two weights. Each has a whole line of perfect settings: v . w = wish. */
export const LINES3 = [{ v: [1, 0], wish: 4 }, { v: [1, 1], wish: 2 }, { v: [0, 1], wish: 0 }];
/** The walk of one task: all places from the start to the end. */
export function walk3({ v, wish }, start, steps, alpha) {
  const path = [start];
  for (let j = 0; j < steps; j += 1) path.push(mix(path[j], alpha * (wish - dot(v, path[j])), v));
  return path;
}
