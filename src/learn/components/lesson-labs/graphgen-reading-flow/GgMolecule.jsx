import { C, L, T, ink, elementHue, sub } from './GgShared.jsx';

/* Molecules and small graphs drawn in the lesson's units (see GgShared.jsx). */

/** The running molecule: a ring of three carbons (0, 1, 2), carbon 3 on atom 0, oxygen 4 double-bonded to carbon 3. */
export const running = {
  atoms: ['C', 'C', 'C', 'C', 'O'],
  bonds: [[0, 1, 1], [0, 2, 1], [1, 2, 1], [0, 3, 1], [3, 4, 2]],
  /** Positions in units, for a drawing about 150 wide and 80 tall. */
  at: [[60, 42], [22, 18], [22, 66], [104, 42], [140, 18]],
};

/** Five places on a circle, used for corrupted molecules: every pair can be joined by a
 * straight line that clears the other three discs (nearest approach 22 units against a radius
 * of 12). Atom 0 is at the top, the rest clockwise. */
export const pentagon = Array.from({ length: 5 }, (_, k) => {
  const a = -Math.PI / 2 + 2 * Math.PI * k / 5;
  return [60 + 32 * Math.cos(a), 38 + 32 * Math.sin(a)];
});

/** A bond between two atom circles: one line for single, two for double. */
export function Bond({ a, b, order, r = 10, c = ink.neutral, dash, sw = 1.8 }) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = [-u[1], u[0]];
  const p = s => [[a[0] + u[0] * r + n[0] * s, a[1] + u[1] * r + n[1] * s], [b[0] - u[0] * r + n[0] * s, b[1] - u[1] * r + n[1] * s]];
  if (d < 2 * r + 1) return null;
  if (order === 2) return <g><L plain c={c} sw={sw} dash={dash} p={p(-2.3)} /><L plain c={c} sw={sw} dash={dash} p={p(2.3)} /></g>;
  return <L plain c={c} sw={sw} dash={dash} p={p(0)} />;
}

/** An atom: element symbol in a circle of its element's hue, index beside it if asked. */
export function Atom({ x, y, element, index, r = 10, mark, ring, inside = false, side = [12, -9] }) {
  return <g>
    <C x={x} y={y} r={r} c={mark ? ink.bad : elementHue[element]} sw={mark ? 3 : 1.8} fill={ink.ground} />
    {ring && <C x={x} y={y} r={r + 4} c={ink.text} sw={2} fill="none" />}
    <T x={x} y={y + 3.6} c={elementHue[element]} b>{index !== undefined && inside ? element + sub(index) : element}</T>
    {index !== undefined && !inside && <T x={x + side[0]} y={y + side[1]} a={side[0] < 0 ? 'end' : 'start'} c={ink.muted}>{sub(index)}</T>}
  </g>;
}

/** A whole molecule at offset (ox, oy). bonds: [[i, j, order], ...]. */
export function Molecule({ atoms, bonds, at, ox = 0, oy = 0, indices, inside = false, bad = new Set(), bondColour, sides, r = 10 }) {
  const p = i => [ox + at[i][0], oy + at[i][1]];
  return <g>
    {bonds.map(([i, j, o], k) => <Bond key={`${i}-${j}`} a={p(i)} b={p(j)} order={o} r={r} c={bondColour ? bondColour(k) : ink.neutral} />)}
    {atoms.map((e, i) => <Atom key={i} x={p(i)[0]} y={p(i)[1]} element={e} r={r} inside={inside} index={indices ? indices[i] : undefined} mark={bad.has(i)} side={sides ? sides[i] : undefined} />)}
  </g>;
}

/** Positions for a small graph: stress layout on shortest-path distances, started on a circle. Deterministic. */
export function layout(n, edges, size) {
  if (n === 1) return [[size / 2, size / 2]];
  const INF = 1e9, d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
  for (const [u, v] of edges) { d[u][v] = 1; d[v][u] = 1; }
  for (let k = 0; k < n; k += 1) for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  const far = Math.max(1, ...d.flat().filter(v => v < INF));
  const target = (i, j) => (d[i][j] >= INF ? far + 1 : d[i][j]);
  // Two starting circles: the plain node order, and the order a depth-first walk visits them.
  // A ring laid out in walk order needs no untangling, which the local search cannot always do.
  const neighbours = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { neighbours[u].push(v); neighbours[v].push(u); }
  const walkFrom = first => {
    const order = [], seen = new Set();
    const visit = node => { seen.add(node); order.push(node); for (const w of neighbours[node]) if (!seen.has(w)) visit(w); };
    visit(first);
    for (let i = 0; i < n; i += 1) if (!seen.has(i)) visit(i);
    return order;
  };
  const circle = order => {
    const q = new Array(n);
    order.forEach((node, k) => { q[node] = [Math.cos(2 * Math.PI * k / n) * far / 2, Math.sin(2 * Math.PI * k / n) * far / 2]; });
    return q;
  };
  const relax = start => {
    let q = start;
    for (let it = 0; it < 300; it += 1) {
      q = q.map((qi, i) => {
        let sx = 0, sy = 0, w = 0;
        for (let j = 0; j < n; j += 1) {
          if (j === i) continue;
          const t = target(i, j), dx = qi[0] - q[j][0], dy = qi[1] - q[j][1], dist = Math.hypot(dx, dy) || 1e-6, wij = 1 / (t * t);
          sx += wij * (q[j][0] + t * dx / dist); sy += wij * (q[j][1] + t * dy / dist); w += wij;
        }
        return [sx / w, sy / w];
      });
    }
    return q;
  };
  const stress = q => {
    let total = 0;
    for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) {
      const t = target(i, j);
      total += ((Math.hypot(q[i][0] - q[j][0], q[i][1] - q[j][1]) - t) ** 2) / (t * t);
    }
    return total;
  };
  const starts = [[...Array(n).keys()], ...[0, Math.floor(n / 3), Math.floor(2 * n / 3), n - 1].map(walkFrom)];
  const p = starts.map(order => relax(circle(order))).reduce((best, q) => (stress(q) < stress(best) ? q : best));
  const xs = p.map(v => v[0]), ys = p.map(v => v[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  const span = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) || 1;
  const m = 6, s = (size - 2 * m) / span, offx = (size - 2 * m - (Math.max(...xs) - x0) * s) / 2, offy = (size - 2 * m - (Math.max(...ys) - y0) * s) / 2;
  return p.map(([x, y]) => [m + offx + (x - x0) * s, m + offy + (y - y0) * s]);
}

/** A small unlabelled graph drawn as dots and lines inside a square of side `size`. */
export function TinyGraph({ ox, oy, n, edges, size = 64, c = ink.neutral }) {
  const p = layout(n, edges, size);
  return <g>
    {edges.map(([u, v]) => <L key={`${u}-${v}`} plain c={ink.line} sw={1.4} p={[[ox + p[u][0], oy + p[u][1]], [ox + p[v][0], oy + p[v][1]]]} />)}
    {p.map(([x, y], i) => <C key={i} x={ox + x} y={oy + y} r={2.6} c={c} fill={c} sw={1} />)}
  </g>;
}
