/* The small pieces of arithmetic the labs of the film lesson do live.
 *
 * Every rule here is the same rule as in public/learn-code/ssl-video/holes.py and
 * films.py; check_claims.py runs both on the same inputs and compares them, so the
 * lab cannot drift away from the programme. A place is one patch position, the
 * same in every picture; a film has FRAMES pictures and PLACES places.
 */

export const FRAMES = 6;
export const ACROSS = 4;            // places across a picture (16 pixels / 4)
export const DOWN = 3;              // places down a picture (12 pixels / 4)
export const PLACES = ACROSS * DOWN;
export const TOKENS = FRAMES * PLACES;

/** The four timetables: pixels the engine moves between one picture and the next.
 *  Every one of them adds up to 5, so the first and the last picture put the engine
 *  in the same column for all four. */
export const RUNS = {
  steady: [1, 1, 1, 1, 1],
  halting: [1, 1, 0, 1, 2],
  backing: [1, 2, -1, 1, 2],
  quickening: [0, 0, 1, 2, 2],
};
export const RUN_NAMES = Object.keys(RUNS);
export const TOTAL = 5;

/** Where the engine's left edge is in each picture, from a start of 0. */
export const columns = name => RUNS[name].reduce((a, step) => [...a, a[a.length - 1] + step], [0]);

/** A repeatable stream of numbers in [0, 1), so "draw again" can be gone back to. */
function stream(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

/** Exactly `howMany` of `total`, drawn without replacement, as holes.py does. */
function pick(next, total, howMany) {
  const order = Array.from({ length: total }, (_, i) => [next(), i]).sort((a, b) => a[0] - b[0]);
  const out = new Array(total).fill(false);
  for (let i = 0; i < howMany; i += 1) out[order[i][1]] = true;
  return out;
}

export const WAYS = ['place by place', 'tube', 'whole pictures', 'blocks through time'];

/** Python's `round` sends a half to the even number; JavaScript's sends it up.
 *  The programme and the lab must agree, so this is the rule both use. */
const half = v => (Math.abs(v % 1) === 0.5 ? 2 * Math.round(v / 2) : Math.round(v));

/** A mask as [picture][place] of true where hidden. `share` of all TOKENS are hidden. */
export function draw(way, share, seed) {
  const next = stream(seed), want = Math.round(share * TOKENS);
  const empty = () => Array.from({ length: FRAMES }, () => new Array(PLACES).fill(false));
  if (way === 'place by place') {
    const flat = pick(next, TOKENS, want), mask = empty();
    flat.forEach((hidden, i) => { mask[Math.floor(i / PLACES)][i % PLACES] = hidden; });
    return mask;
  }
  if (way === 'tube') {
    const places = pick(next, PLACES, half(want / FRAMES));
    return Array.from({ length: FRAMES }, () => [...places]);
  }
  if (way === 'whole pictures') {
    // At most FRAMES - 1 pictures: one always stays visible, as in holes.py.
    const pictures = pick(next, FRAMES, Math.min(FRAMES - 1, half(want / PLACES)));
    return pictures.map(hidden => new Array(PLACES).fill(hidden));
  }
  if (way === 'blocks through time') {
    const k = half(want / FRAMES), grid = new Array(PLACES).fill(false);
    const count = () => grid.filter(Boolean).length;
    let guard = 0;
    while (count() < k && guard < 200) {
      guard += 1;
      const h = 1 + Math.floor(next() * DOWN), w = 2 + Math.floor(next() * (ACROSS - 1));
      const r = Math.floor(next() * (DOWN - h + 1)), c = Math.floor(next() * (ACROSS - w + 1));
      for (let y = r; y < r + h; y += 1) for (let x = c; x < c + w; x += 1) grid[y * ACROSS + x] = true;
    }
    while (count() > k) {
      const lit = grid.map((v, i) => (v ? i : -1)).filter(i => i >= 0);
      grid[lit[Math.floor(next() * lit.length)]] = false;
    }
    return Array.from({ length: FRAMES }, () => [...grid]);
  }
  throw new Error(`unknown way of hiding: ${way}`);
}

/** For every hidden place: is the same place visible one picture earlier, somewhere
 *  earlier, or at any other time? Counted over the hidden places of this mask. */
export function visibleCopy(mask) {
  let hidden = 0, just = 0, earlier = 0, anyTime = 0;
  for (let t = 0; t < FRAMES; t += 1) {
    for (let p = 0; p < PLACES; p += 1) {
      if (!mask[t][p]) continue;
      hidden += 1;
      if (t > 0 && !mask[t - 1][p]) just += 1;
      if (mask.slice(0, t).some(row => !row[p])) earlier += 1;
      if (mask.some((row, q) => q !== t && !row[p])) anyTime += 1;
    }
  }
  return { hidden, just, earlier, anyTime };
}

/** The chance of a visible copy at some other time, for holes drawn with
 *  independent coins: 1 − r^(FRAMES − 1). Our sampler hides an exact count, so the
 *  counted share differs a little; the lab prints both. */
export const exactAnyTime = share => 1 - share ** (FRAMES - 1);
/** And one picture earlier, which the first picture never has: (F − 1)/F × (1 − r). */
export const exactJustBefore = share => ((FRAMES - 1) / FRAMES) * (1 - share);

/** Naming the timetable from the first k pictures: the groups that stay mixed up,
 *  and the best possible share right. */
export function ladder(k) {
  const groups = new Map();
  RUN_NAMES.forEach(name => {
    const key = RUNS[name].slice(0, Math.max(0, k - 1)).join(',');
    groups.set(key, [...(groups.get(key) || []), name]);
  });
  const mixed = [...groups.values()];
  const best = mixed.reduce((a, g) => a + g.length * (1 / g.length), 0) / RUN_NAMES.length;
  return { mixed, best };
}

/* ---------------------------------------------------------------- pictures */

const CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** An 8-bit grey picture of `wide` x `high` as a data address, so its pixels stay
 *  sharp. `values` are 0 to 255, row by row from the top. */
export function pictureAddress(values, wide, high) {
  const padded = Math.ceil(wide / 4) * 4, offset = 1078, size = offset + padded * high;
  const bytes = new Uint8Array(size);
  const put = (at, v, n) => { for (let i = 0; i < n; i += 1) bytes[at + i] = (v >>> (8 * i)) & 255; };
  bytes[0] = 66; bytes[1] = 77;
  put(2, size, 4); put(10, offset, 4); put(14, 40, 4); put(18, wide, 4); put(22, high, 4);
  put(26, 1, 2); put(28, 8, 2); put(34, padded * high, 4); put(46, 256, 4);
  for (let i = 0; i < 256; i += 1) { bytes[54 + 4 * i] = i; bytes[55 + 4 * i] = i; bytes[56 + 4 * i] = i; }
  for (let i = 0; i < high; i += 1) {
    for (let j = 0; j < wide; j += 1) {
      bytes[offset + (high - 1 - i) * padded + j] = Math.max(0, Math.min(255, Math.round(values[i * wide + j])));
    }
  }
  let text = '';
  for (let i = 0; i < size; i += 3) {
    const v = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    text += CODE[v >> 18] + CODE[(v >> 12) & 63]
      + (i + 1 < size ? CODE[(v >> 6) & 63] : '=') + (i + 2 < size ? CODE[v & 63] : '=');
  }
  return `data:image/bmp;base64,${text}`;
}
