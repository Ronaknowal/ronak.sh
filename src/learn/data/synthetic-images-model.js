// The page's own copy of draw.py (without its random part) and share.py. Compared with the programs by a check script.

/** Fill every straight piece of a stroke with close points. */
export const dense = stroke => {
  const out = [];
  for (let i = 0; i + 1 < stroke.length; i += 1) {
    const [a, b] = [stroke[i], stroke[i + 1]], n = 2 + Math.floor(28 * Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let k = 0; k < n; k += 1) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return [...out, stroke[stroke.length - 1]];
};

/** 32 x 32 yes/no pixels: the strokes, leaned, fitted into a box `width` wide and drawn with a round pen. */
export function inkOf(strokes, { lean = 0, pen = 4, width = 22 }) {
  const moved = strokes.map(s => dense(s).map(([x, y]) => [x - 0.5 + lean * (y - 0.5), y - 0.5])), all = moved.flat();
  const side = i => { const v = all.map(p => p[i]); return [Math.min(...v), Math.max(...v)]; };
  const [[x0, x1], [y0, y1]] = [side(0), side(1)];
  const tall = (32 - pen) / Math.max(y1 - y0, 1e-6), wide = Math.min(tall, (width - pen) / Math.max(x1 - x0, 1e-6));
  const at = all.map(([x, y]) => [(x - (x0 + x1) / 2) * wide + 16, (y - (y0 + y1) / 2) * tall + 16]);
  return Array.from({ length: 32 }, (_, r) => Array.from({ length: 32 }, (__, c) => at.some(([x, y]) => (c + 0.5 - x) ** 2 + (r + 0.5 - y) ** 2 <= (pen / 2) ** 2)));
}

/** How many of the 16 pixels in each 4 x 4 block are ink. */
export const countsOf = ink => Array.from({ length: 64 }, (_, i) => {
  const r = 4 * Math.floor(i / 8), c = 4 * (i % 8);
  let n = 0;
  for (let y = r; y < r + 4; y += 1) for (let x = c; x < c + 4; x += 1) n += ink[y][x] ? 1 : 0;
  return n;
});

/** Smallest box around the ink, in edge coordinates [x1, y1, x2, y2]. */
export function boxOf(ink) {
  const rows = ink.flatMap((row, r) => (row.some(Boolean) ? [r] : [])), columns = ink[0].flatMap((_, c) => (ink.some(row => row[c]) ? [c] : []));
  return [columns[0], rows[0], columns[columns.length - 1] + 1, rows[rows.length - 1] + 1];
}

/** Index of the picture with the smallest squared distance. */
export function nearest(counts, pictures) {
  let best = 0, least = Infinity;
  pictures.forEach((p, i) => { const d = p.reduce((sum, v, k) => sum + (v - counts[k]) ** 2, 0); if (d < least) { least = d; best = i; } });
  return best;
}

export const TRUTH = 0.6;
/** Error of w x drawn + (1 - w) x real, split into the part of the gap and the part of chance. */
export function blend(w, gap, n) {
  const v = TRUTH * (1 - TRUTH) / n, fromGap = w * w * gap * gap, fromChance = (1 - w) ** 2 * v, best = v / (gap * gap + v);
  return { v, fromGap, fromChance, error: fromGap + fromChance, best, least: best * best * gap * gap + (1 - best) ** 2 * v, even: 2 * best };
}
