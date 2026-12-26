/* Exact small models of the lesson Task-Agnostic & Unsupervised Meta-Learning: the six pieces and TAML's cups and crocks.
   The same arithmetic as public/learn-code/unsup-meta/hand.py. */

export const POTS = ['A', 'B', 'C', 'A', 'B', 'C'];
/** Six pieces [stain, glaze]; `gap` is how much more stain the second patch gives (7 in the text). */
export const pieces = (gap = 7) => [[1, 2], [1, 8], [2, 5], [1 + gap, 3], [2 + gap, 7], [2 + gap, 5]];
export const CARD = { D: [2, 8], E: [8, 2], question: [8, 7] };

const mean = rows => rows[0].map((_, j) => rows.reduce((s, r) => s + r[j], 0) / rows.length);
/** 2-means started from the first and the fourth piece. */
export function twoMeans(x) {
  let c = [x[0], x[3]], y = [];
  for (let round = 0; round < 10; round += 1) {
    y = x.map(p => { const d = c.map(q => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2); return d[1] < d[0] ? 1 : 0; });
    c = [0, 1].map(k => { const own = x.filter((_, i) => y[i] === k); return own.length ? mean(own) : c[k]; });
  }
  return { groups: y, centres: c };
}
/** Pooled variance of each reading around the averages of the classes. */
export function spreadInside(x, classes) {
  const names = [...new Set(classes)], sum = [0, 0];
  names.forEach(k => { const own = x.filter((_, i) => classes[i] === k), m = mean(own); own.forEach(p => { sum[0] += (p[0] - m[0]) ** 2; sum[1] += (p[1] - m[1]) ** 2; }); });
  return sum.map(v => v / (x.length - names.length));
}
export const NAMINGS = ['groups', 'ignore', 'copies', 'pots'];
export const namingNames = { groups: 'groups as classes', ignore: 'groups as what to ignore', copies: 'changed copies', pots: 'the true pots' };
/** Trust in each reading (1 / spread counted as unwanted), and the answer to the new card. */
export function handCase(naming, gap = 7) {
  const x = pieces(gap), { groups, centres } = twoMeans(x);
  let spread;
  if (naming === 'groups') spread = spreadInside(x, groups);
  else if (naming === 'pots') spread = spreadInside(x, POTS);
  else if (naming === 'copies') spread = [16, 0.25];                       // the copy has another stain (about 4) and the same glaze (wobble .5)
  else { const all = mean(x); spread = [0, 1].map(j => x.reduce((s, _, i) => s + (centres[groups[i]][j] - all[j]) ** 2, 0) / x.length + 0.5); }
  const trust = spread.map(v => 1 / Math.max(v, 1e-9));
  const distance = e => trust[0] * (CARD.question[0] - e[0]) ** 2 + trust[1] * (CARD.question[1] - e[1]) ** 2;
  const toD = distance(CARD.D), toE = distance(CARD.E);
  return { x, groups, spread, trust, toD, toE, says: toD < toE ? 'D' : 'E' };
}

/** Chance that N pieces drawn from c pots with m pieces each come from N different pots. */
export const allDifferent = (c, m, N) => Array.from({ length: N }, (_, i) => (c - i) * m / (c * m - i)).reduce((a, b) => a * b, 1);

/* TAML by hand: 8 cups want a wall of 4 mm, 2 crocks want 14 mm; loss (start - wanted)^2; one step goes half of the way. */
export const CUP = 4, CROCK = 14;
export const theil = losses => { const m = losses.reduce((a, b) => a + b, 0) / losses.length; return losses.reduce((s, l) => s + (l > 0 ? l / m * Math.log(l / m) : 0), 0) / losses.length; };
const pastLosses = t => [...Array(8).fill((t - CUP) ** 2), ...Array(2).fill((t - CROCK) ** 2)];
const memo = new Map();
/** The start that makes (average loss after the step) + weight x (Theil index of the losses before it) smallest. */
export function tamlStart(weight) {
  if (!memo.has(weight)) {
    let best = 0, low = Infinity;
    for (let i = 0; i <= 20000; i += 1) { const t = i / 1000, l = pastLosses(t), cost = l.reduce((a, b) => a + b, 0) / 40 + weight * theil(l); if (cost < low) { low = cost; best = t; } }
    memo.set(weight, best);
  }
  return memo.get(weight);
}
export function taml(weight, futureCrocks = 0.2) {
  const start = tamlStart(weight), cup = (start - CUP) ** 2, crock = (start - CROCK) ** 2;
  return { start, before: [cup, crock], after: [cup / 4, crock / 4], past: (0.8 * cup + 0.2 * crock) / 4, future: ((1 - futureCrocks) * cup + futureCrocks * crock) / 4, theil: theil(pastLosses(start)) };
}
