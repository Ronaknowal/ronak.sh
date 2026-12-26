/* Two small models behind the labs of In-Context Learning as Meta-Learning. The same formulas as race.py and kinds.py. */

const wrong = score => 1 / (1 + Math.exp(score));

/** w: habit, m: memory of one regular, b: sharpness of the look. p: chance of a second round, C: regulars. */
export function slopes([w, m, b], p, C, step = 0.1) {
  const a = Math.exp(b) / (Math.exp(b) + 5), again = wrong(a * w + m), first = wrong(m);
  return [step * p * again * a, step / C * (p * again + (1 - p) * first), step * p * again * w * a * (1 - a)];
}

/** Runge-Kutta on a logarithmic grid of visits; returns [{ visits, use, memory, look }]. */
export function race(p, C, sharp, visits = 1e7, points = 1400) {
  let z = [0, 0, sharp], t = 0;
  const rows = [], add = (u, v, h) => u.map((x, i) => x + h * v[i]);
  const save = () => { const a = Math.exp(z[2]) / (Math.exp(z[2]) + 5); rows.push({ visits: t, use: a * z[0], memory: z[1], look: a }); };
  for (let i = 0; i < points; i += 1) {
    const next = 10 ** (Math.log10(visits) * i / (points - 1)), h = (next - t) / 2;
    for (let k = 0; k < 2; k += 1) {
      const k1 = slopes(z, p, C), k2 = slopes(add(z, k1, h / 2), p, C), k3 = slopes(add(z, k2, h / 2), p, C), k4 = slopes(add(z, k3, h), p, C);
      z = z.map((x, j) => x + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    }
    t = next; save();
  }
  return rows;
}

export const KINDS = { match: 0.75, quiz: 0.25 };
/** Belief in a match night after a list of orders (1 beer, 0 tea), and the forecast for the next order. */
export function evening(orders) {
  let match = 0.5, quiz = 0.5;
  orders.forEach(o => { match *= o ? KINDS.match : 1 - KINDS.match; quiz *= o ? KINDS.quiz : 1 - KINDS.quiz; });
  const belief = match / (match + quiz);
  return { belief, beer: belief * KINDS.match + (1 - belief) * KINDS.quiz };
}
