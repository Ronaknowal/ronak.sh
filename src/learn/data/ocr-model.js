// Exact calculations of the OCR lesson: CTC on three symbols, error counts, reading order.

export const SYMBOLS = ['−', '0', '1'];
export const GRID = [[0.1, 0.1, 0.8], [0.2, 0.7, 0.1], [0.5, 0.4, 0.1], [0.2, 0.7, 0.1], [0.6, 0.3, 0.1]];

/** Join repeats, then drop blanks. `path` is a list of symbol numbers. */
export const collapse = path => path.filter((c, j) => c !== 0 && c !== path[j - 1]).map(c => SYMBOLS[c]).join('');
export const written = path => path.map(c => SYMBOLS[c]).join('');

/** All paths through the grid: [symbol numbers, probability]. */
export function allPaths(grid) {
  let paths = [[[], 1]];
  for (const row of grid) paths = paths.flatMap(([path, p]) => row.map((q, c) => [[...path, c], p * q]));
  return paths;
}
export const bestPath = grid => grid.map(row => row.indexOf(Math.max(...row)));

/** Texts with their summed probability and number of paths, most probable first. */
export function texts(grid) {
  const found = new Map();
  for (const [path, p] of allPaths(grid)) {
    const text = collapse(path), t = found.get(text) ?? { text, p: 0, paths: 0 };
    t.p += p; t.paths += 1; found.set(text, t);
  }
  return [...found.values()].sort((a, b) => b.p - a.p);
}

export function forward(grid, text) {
  const z = [0, ...[...text].flatMap(c => [SYMBOLS.indexOf(c), 0])], alpha = [];
  grid.forEach((row, j) => alpha.push(z.map((c, s) => {
    if (j === 0) return s < 2 ? row[c] : 0;
    const old = alpha[j - 1];
    return row[c] * (old[s] + (s ? old[s - 1] : 0) + (s > 1 && c !== 0 && c !== z[s - 2] ? old[s - 2] : 0));
  })));
  return { z, alpha };
}

/** Fewest edits between two lists or strings. */
export function edits(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    row = next;
  }
  return row[b.length];
}

/* Reading order. A line is { text, box: [x1, y1, x2, y2], block }. */
export function across(lines) {
  const rows = [], middle = l => (l.box[1] + l.box[3]) / 2;
  for (const line of [...lines].sort((a, b) => middle(a) - middle(b))) {
    if (rows.length && middle(line) < rows[rows.length - 1][0].box[3]) rows[rows.length - 1].push(line);
    else rows.push([line]);
  }
  return rows.flatMap(row => row.sort((a, b) => a.box[0] - b.box[0]));
}
function widestGap(spans) {
  const sorted = [...spans].sort((a, b) => a[0] - b[0]);
  let best = [0, null], end = sorted[0][1];
  for (const [start, stop] of sorted.slice(1)) {
    if (start - end > best[0]) best = [start - end, (start + end) / 2];
    end = Math.max(end, stop);
  }
  return best;
}
export function xyCut(lines, columns, blocks) {
  if (lines.length < 2) return lines;
  const [wide, x] = widestGap(lines.map(l => [l.box[0], l.box[2]])), [high, y] = widestGap(lines.map(l => [l.box[1], l.box[3]]));
  let parts;
  if (wide >= columns && (high < blocks || wide >= high)) parts = [lines.filter(l => l.box[2] <= x), lines.filter(l => l.box[0] >= x)];
  else if (high >= blocks) parts = [lines.filter(l => l.box[3] <= y), lines.filter(l => l.box[1] >= y)];
  else return across(lines);
  return parts.flatMap(part => xyCut(part, columns, blocks));
}
export function withTable(lines, columns, blocks) {
  const inside = lines.filter(l => l.block === 'table'), pick = (k, f) => f(...inside.map(l => l.box[k]));
  const whole = { box: [pick(0, Math.min), pick(1, Math.min), pick(2, Math.max), pick(3, Math.max)], inside: across(inside) };
  return xyCut([...lines.filter(l => l.block !== 'table'), whole], columns, blocks).flatMap(l => l.inside ?? [l]);
}
