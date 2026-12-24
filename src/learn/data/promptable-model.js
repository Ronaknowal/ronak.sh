/* Calculations of the promptable segmentation lesson. No drawing here. */

/* ---- section 2: the small cup, ten by ten pixels (meanings.py has the same letters) */

export const CUP = [
  '..........',
  '..........',
  '..cccc....',
  '.cooooccc.',
  '.coffoccc.',
  '.coffoccc.',
  '.cooooccc.',
  '..cccc....',
  '..........',
  '..........',
].map(row => [...row]);
export const PARTS = ['f', 'o', 'c'];
export const PART_NAMES = { f: 'foam', o: 'coffee', c: 'china', '.': 'table' };
export const MASK_NAMES = ['foam', 'coffee', 'cup'];
const inside = { f: 0, o: 1, c: 2 };
/** Mask k holds every part up to level k: foam, coffee with foam, the whole cup. */
export const cupMask = k => CUP.map(row => row.map(letter => letter in inside && inside[letter] <= k));
const count = mask => mask.flat().filter(Boolean).length;
export const AREAS = [0, 1, 2].map(k => count(cupMask(k)));

export const maskIou = (a, b) => {
  let shared = 0, either = 0;
  a.forEach((row, r) => row.forEach((v, c) => { shared += v && b[r][c]; either += v || b[r][c]; }));
  return either ? shared / either : 1;
};

/** Wishes for a click on `letter`: the whole cup gets `whole`, the smaller masks share the rest equally. */
export function meanings(letter, whole) {
  if (!(letter in inside)) return null;
  const first = inside[letter], levels = [0, 1, 2].filter(k => k >= first), parts = levels.length - 1;
  const shares = levels.map(k => (k === 2 ? (parts ? whole : 1) : (1 - whole) / parts));
  const answers = levels.map(k => levels.reduce((sum, w, i) => sum + shares[i] * AREAS[Math.min(k, w)] / AREAS[Math.max(k, w)], 0));
  const best = Math.max(...answers);
  /** Share of the wishes that include a pixel of each part. */
  const include = part => (part in inside ? levels.reduce((sum, k, i) => sum + (inside[part] <= k ? shares[i] : 0), 0) : 0);
  const cut = CUP.map(row => row.map(part => include(part) > 0.5 + 1e-9));
  const cutIs = levels.find(k => maskIou(cut, cupMask(k)) === 1);
  return { levels, shares, answers, best, winners: levels.filter((_, i) => best - answers[i] < 1e-9), include, cut, cutIs };
}

/* ---- section 3: ten pixels, four features, weights from the mask token */

export const ROW_PARTS = [...'.cofoc.coc'];
/** china, coffee, foam, "belongs with the click"; the last three pixels are another cup */
export const ROW_FEATURES = ROW_PARTS.map((p, i) => [+(p === 'c'), +(p === 'o'), +(p === 'f'), +(p !== '.' && i < 7)]);
export const FEATURE_NAMES = ['china', 'coffee', 'foam', 'with the click'];
export const TOKENS = [['whole cup', [4, 4, 4, 4], -6], ['coffee', [-4, 4, 4, 4], -6], ['foam', [-4, -4, 4, 4], -6], ['no click column', [4, 4, 4, 0], -2]];
export const rowScores = (weights, constant) => ROW_FEATURES.map(f => f.reduce((sum, v, i) => sum + v * weights[i], constant));

/* ---- section 7: reading a memory */

export const KEYS = [[2, 0], [0, 2], [1, 1]], VALUES = [1, 0, 0];
export function readMemory(query, keys = KEYS, values = VALUES) {
  const z = keys.map(k => k.reduce((sum, v, i) => sum + v * query[i], 0)), top = Math.max(...z);
  const e = z.map(v => Math.exp(v - top)), total = e.reduce((a, b) => a + b, 0), shares = e.map(v => v / total);
  return { scores: z, shares, value: shares.reduce((sum, v, i) => sum + v * values[i], 0) };
}

/* ---- saved masks: run lengths, starting with unmarked pixels, row by row */

export function unpack(text, width, height) {
  const flat = [];
  let mark = false;
  for (const run of text === '' ? [] : text.split(',')) { for (let i = 0, n = parseInt(run, 36); i < n; i += 1) flat.push(mark); mark = !mark; }
  while (flat.length < width * height) flat.push(false);
  return Array.from({ length: height }, (_, r) => flat.slice(r * width, (r + 1) * width));
}

/** The border of a mask as closed walks along pixel edges, in edge coordinates. */
export function borders(mask) {
  const H = mask.length, W = mask[0].length, on = (r, c) => r >= 0 && c >= 0 && r < H && c < W && mask[r][c];
  const next = new Map(), key = (x, y) => y * (W + 1) + x;
  const add = (x1, y1, x2, y2) => { const k = key(x1, y1); if (!next.has(k)) next.set(k, []); next.get(k).push([x2, y2]); };
  for (let r = 0; r < H; r += 1) for (let c = 0; c < W; c += 1) {
    if (!on(r, c)) continue;
    if (!on(r - 1, c)) add(c, r, c + 1, r);
    if (!on(r, c + 1)) add(c + 1, r, c + 1, r + 1);
    if (!on(r + 1, c)) add(c + 1, r + 1, c, r + 1);
    if (!on(r, c - 1)) add(c, r + 1, c, r);
  }
  const loops = [];
  for (const [k, list] of next) while (list.length) {
    const start = [k % (W + 1), Math.floor(k / (W + 1))], loop = [start];
    let at = list.pop();
    while (at[0] !== start[0] || at[1] !== start[1]) {
      loop.push(at);
      at = next.get(key(...at)).pop();
    }
    loops.push(loop.filter(([x, y], i) => { const [px, py] = loop[(i + loop.length - 1) % loop.length], [nx, ny] = loop[(i + 1) % loop.length]; return !((px === x && nx === x) || (py === y && ny === y)); }));
  }
  return loops;
}
