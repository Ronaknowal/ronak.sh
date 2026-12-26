/* The small models behind the drawings and labs of the lesson on meta-networks and hypernetworks. */

const mean = v => v.reduce((a, b) => a + b, 0) / v.length;

/* ---------------------------------------------------------------- a paper with two inks */

export const PATCHES = [[0, 0], [1, 0], [0, 1], [1, 1]];
export const PATCH_NAMES = ['white', 'red', 'blue', 'both'];
/** Ink (red, blue) that a paper needs for a wanted colour: thirst times the colour, blue cuts red, tint is added to both. */
export const wantedInk = ([r, b], { tint, thirst, bleed }) => [thirst * (r - bleed * b) + tint, thirst * b + tint];

/** Best answers on the four patches when only some numbers may follow the paper. Returns inks and the root mean square miss. */
export function bestAnswers(paper) {
  const truth = PATCHES.map(p => wantedInk(p, paper));
  const line = i => { // red from red alone, blue from blue alone: a scale and a shift for each ink
    const x = PATCHES.map(p => p[i]), y = truth.map(t => t[i]), mx = mean(x), my = mean(y);
    const scale = mean(x.map((v, k) => (v - mx) * (y[k] - my))) / mean(x.map(v => (v - mx) ** 2));
    return x.map(v => my + scale * (v - mx));
  };
  const shift = i => { const s = mean(truth.map((t, k) => t[i] - PATCHES[k][i])); return PATCHES.map(p => p[i] + s); };
  const zip = f => { const [a, b] = [f(0), f(1)]; return a.map((v, k) => [v, b[k]]); };
  const answers = { ordinary: PATCHES.map(p => [...p]), shift: zip(shift), scale: zip(line), table: truth };
  const miss = {};
  for (const [name, inks] of Object.entries(answers)) miss[name] = Math.sqrt(mean(inks.flatMap((v, k) => v.map((u, i) => (u - truth[k][i]) ** 2))));
  return { truth, answers, miss };
}

/* ---------------------------------------------------------------- counting */

/** Written net 1-m-m-1; writer 16-H-H-outputs. Counts trained weights. */
export function count(m, H, way) {
  const tables = m * m + 2 * m, biases = 2 * m + 1, main = tables + biases;
  const code = way === 'chunks' ? 24 : 16, hidden = code * H + H + H * H + H;
  const outputs = { everything: main, thin: (1 + m) + 2 * m + (m + 1) + biases, scales: 4 * m, chunks: 60 }[way];
  const calls = way === 'chunks' ? Math.ceil(main / 60) : 1;
  const extra = way === 'everything' ? 0 : way === 'chunks' ? 8 * calls : main;
  const last = outputs * (H + 1);
  return { main, outputs, calls, last, hidden, extra, total: last + hidden + extra };
}

/* ---------------------------------------------------------------- start values */

export function random(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare = null;
  return () => {
    if (spare !== null) { const v = spare; spare = null; return v; }
    const r = Math.sqrt(-2 * Math.log(1 - next())), t = 2 * Math.PI * next();
    spare = r * Math.sin(t);
    return r * Math.cos(t);
  };
}

export const Q = 1 / 3;
/** Mean square of the signal after each written table (before the bend), over `starts` fresh starts; every table has m inputs. */
export function signalSizes(m, layers, start, starts = 200, seed = 1, H = 32) {
  const g = random(seed), sums = Array(layers).fill(0);
  for (let s = 0; s < starts; s += 1) {
    let y = Array.from({ length: m }, () => g());
    for (let layer = 0; layer < layers; layer += 1) {
      const want = (layer < layers - 1 ? 2 : 1) / m, signal = H * Q; // sum of the squares of the writer's last signal
      const variance = start === 'usual' ? (2 / H) * signal : start === 'repaired' ? (want / (H * Q)) * signal : want + (0.1 * want / H) * signal;
      const sd = Math.sqrt(variance), z = new Array(m).fill(0);
      for (let i = 0; i < m; i += 1) if (y[i] !== 0) for (let j = 0; j < m; j += 1) z[j] += y[i] * sd * g();
      sums[layer] += mean(z.map(v => v * v));
      y = z.map(v => Math.max(0, v));
    }
  }
  return sums.map(v => v / starts);
}
/** The law for the usual start after layer l (counted from 1). */
export const usualLaw = (m, l) => 2 * (m * Q) ** l;

/* ---------------------------------------------------------------- the bill, in multiplications */

/** The networks of the odd papers: once for each paper, and for each colour. */
export const BILLS = {
  joined: { once: 0, each: 7 * 35 + 35 * 35 * 2 + 35 * 3 },
  products: { once: 16 * 32, each: 3 * 32 + 32 * 32 * 2 + 32 * 3 },
  curves: { once: 48 + 20 * 4 * 26, each: 3 * 26 + 26 * 26 + 26 * 3 }, // 48 for the polynomials, then 20 blocks of table and shifts
  scales: { once: 4 * 20 + 20 * 20 + 20 * 90, each: 3 * 15 + 15 * 15 * 2 + 15 * 3 + 3 * 15 },
  first: { once: 4 * 28 + 28 * 28 + 28 * 60, each: 3 * 15 + 15 * 15 + 15 * 3 },
  tables: { once: 4 * 20 + 20 * 20 + 20 * 115, each: 3 * 16 + 16 * 3 },
};
export const bill = (name, colours) => BILLS[name].once + BILLS[name].each * colours;
