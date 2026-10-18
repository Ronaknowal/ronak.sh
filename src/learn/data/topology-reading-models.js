// Small cubical persistence model for the Topology reading-flow lesson.
// Closed-pixel (top-cell) convention: a pixel enters at its value and every edge or vertex
// enters at the smallest value among the pixels that contain it. Faces precede cofaces at ties.
// Values are taken as a sublevel filtration; negate ink to get the superlevel filtration.

function cellsOf(values, width) {
  const height = values.length / width;
  if (!Number.isInteger(height) || width < 1 || values.length > 100) {
    throw new RangeError('Use a rectangular grid of at most 100 pixels.');
  }
  const vertex = new Map();
  const edge = new Map();
  const squares = [];
  const lower = (map, key, value, record) => {
    const previous = map.get(key);
    if (!previous || value < previous.value) map.set(key, { ...record, value });
  };
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const value = values[row * width + column];
      const corners = [[row, column], [row, column + 1], [row + 1, column + 1], [row + 1, column]];
      const sides = corners.map((corner, index) => [corner, corners[(index + 1) % 4]]);
      corners.forEach(([r, c]) => lower(vertex, `v${r},${c}`, value, { dimension: 0, faces: [], at: [r, c] }));
      const sideKeys = sides.map(([[r1, c1], [r2, c2]]) => {
        const ends = [`v${r1},${c1}`, `v${r2},${c2}`].sort();
        const key = `e${ends.join('|')}`;
        lower(edge, key, value, { dimension: 1, faces: ends });
        return key;
      });
      squares.push({ key: `p${row},${column}`, value, dimension: 2, faces: sideKeys, pixel: row * width + column });
    }
  }
  const cells = [
    ...[...vertex].map(([key, cell]) => ({ key, ...cell })),
    ...[...edge].map(([key, cell]) => ({ key, ...cell })),
    ...squares
  ];
  cells.sort((left, right) => left.value - right.value || left.dimension - right.dimension
    || (left.key < right.key ? -1 : left.key > right.key ? 1 : 0));
  return cells;
}

// Returns every H0/H1 interval of the sublevel filtration, with the cell that created it
// and the pixel (for H1) or edge (for H0) that ended it.
export function cubicalBars(values, width) {
  const cells = cellsOf(values, width);
  const index = new Map(cells.map((cell, position) => [cell.key, position]));
  const owner = new Map();
  const paired = new Set();
  const bars = [];
  cells.forEach((cell, column) => {
    const boundary = new Set(cell.faces.map(face => index.get(face)));
    const top = () => Math.max(-1, ...boundary);
    while (boundary.size && owner.has(top())) {
      for (const row of owner.get(top())) {
        if (boundary.has(row)) boundary.delete(row); else boundary.add(row);
      }
    }
    if (boundary.size) {
      const pivot = top();
      owner.set(pivot, new Set(boundary));
      paired.add(pivot);
      paired.add(column);
      bars.push({ dimension: cells[pivot].dimension, birth: cells[pivot].value, death: cell.value, creator: cells[pivot], destroyer: cell });
    }
  });
  cells.forEach((cell, position) => {
    if (!paired.has(position)) bars.push({ dimension: cell.dimension, birth: cell.value, death: Infinity, creator: cell, destroyer: null });
  });
  return bars
    .filter(bar => bar.dimension <= 1 && bar.death > bar.birth)
    .sort((left, right) => left.dimension - right.dimension || left.birth - right.birth || left.death - right.death);
}

// The pixel whose value equals the creator's: for H0, the component's first pixel (its "elder").
export function creatorPixel(values, width, bar) {
  if (bar.creator.dimension !== 0) return null;
  const [r, c] = bar.creator.at;
  const candidates = [[r, c], [r - 1, c], [r, c - 1], [r - 1, c - 1]]
    .filter(([row, column]) => row >= 0 && column >= 0 && column < width && row < values.length / width)
    .map(([row, column]) => row * width + column);
  return candidates.find(pixel => values[pixel] === bar.birth) ?? null;
}
