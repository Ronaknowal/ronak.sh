import { ellipse, place, sample, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* Capillaries, in three views.  One unit is about 1 µm in CapillaryCross and Capillary.
 *  CapillaryCross  a brain capillary cut across, centred at (0, 0): the lumen (radius `r`,
 *                  default 12) holding a red blood cell; a wall of two endothelial cells, each a
 *                  thin sheet that bulges into the lumen over its nucleus, overlapping the other at
 *                  two tight junctions (marked in `junctionColour`); the basement membrane round
 *                  them, split to enclose a pericyte (a curved cell with its own nucleus); and
 *                  outside, astrocyte end-feet tiling the surface (`feet`, default 5), each with
 *                  the stump of its process (`stalk` units long, default 8.5).  Angles in degrees, clockwise from the right (y down):
 *                  `junctions` [a, b], `nuclei` [a, b] (one per cell), `pericyte` (its middle).
 *  Capillary       a capillary cut lengthwise along the curve through `points` (default a straight
 *                  60-unit run from (0, 0) to the right), lumen radius `r` (default 4): two walls of
 *                  endothelium with flattened nuclei bulging into the lumen, red cells in the lumen
 *                  (`redCells`), and an optional pericyte on the outer surface (`pericyteSize`
 *                  scales it, default 1).
 *  CapillaryNet    a tortuous, branching network of thin capillaries drawn directly in the frame
 *                  of the drawing, from the polylines capillaryNetwork() returns for a rectangle
 *                  (so a drawing can test which vessels cross a device).
 * Landmarks: capillaryCrossPoint ('lumen', 'redCell', 'junction', 'nucleus', 'endothelium',
 * 'basement', 'pericyte', 'foot', each with { index } where there are several; 'endothelium' and
 * 'basement' take an `angle` in degrees); capillaryPoint
 * ('at' a fraction `t` along the axis, 'wall' the upper wall there, 'pericyte').
 * Scale: a brain capillary is 5–8 µm across inside and its wall a fraction of a micrometre except
 * at the nuclei; the wall, basement membrane and end-feet are drawn several times too thick. */

const rad = d => d * Math.PI / 180;
const pol = (a, r) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
const angDist = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const bump = (a, at, half) => Math.max(0, 1 - (angDist(a, at) / half) ** 2);

/* ------------------------------------------------------------------ cross-section */

const crossGeom = ({ r = 12, junctions = [-35, 150], nuclei = [40, 235], pericyte = 100, feet = 5 }) => {
  const wall = 1.5, base = r + wall + 0.5;
  const inner = a => r - 2.6 * Math.max(...nuclei.map(n => bump(a, n, 34)));          // nuclei bulge into the lumen
  const peri = a => 3.2 * bump(a, pericyte, 42);                                       // the pericyte's thickness
  const bmOuter = a => base + 0.35 + peri(a) + (peri(a) > 0.05 ? 0.4 : 0);
  return { r, wall, base, inner, peri, bmOuter, junctions, nuclei, pericyte, feet };
};

export function capillaryCrossPoint(name, at, opts = {}) {
  const g = crossGeom(opts), i = opts.index ?? 0;
  const footMid = k => (opts.feetStart ?? -60) + (k + 0.5) * 360 / g.feet;
  const local = {
    lumen: [0, 0], redCell: [-g.r * 0.15, g.r * 0.1],
    junction: pol(g.junctions[i % 2], g.r + g.wall / 2), nucleus: pol(g.nuclei[i % 2], g.inner(g.nuclei[i % 2]) + 1.4),
    endothelium: pol(opts.angle ?? (g.junctions[0] + g.nuclei[0]) / 2 - 8, g.r + g.wall / 2), basement: pol(opts.angle ?? g.pericyte + 70, g.base + 0.2),
    pericyte: pol(g.pericyte, g.base + 1.9), foot: pol(footMid(i), g.bmOuter(footMid(i)) + 1.6),
  }[name];
  return place(local, at);
}

export function CapillaryCross({ at, r = 12, junctions = [-35, 150], nuclei = [40, 235], pericyte = 100, feet = 5, feetStart = -60, stalk = 8.5, redCell = true, junctionColour = tone.ink, footFill = tone.grey, fill = tone.tissue, stroke = tone.outline }) {
  const g = crossGeom({ r, junctions, nuclei, pericyte, feet });
  const A = Array.from({ length: 145 }, (_, k) => k * 2.5);
  const innerPts = A.map(a => pol(a, g.inner(a))), outerPts = A.map(a => pol(a, g.r + g.wall));
  const wallD = `${smooth(outerPts.slice(0, -1), true)}${smooth(innerPts.slice(0, -1).reverse(), true)}`;
  // the pericyte: a crescent between the basement membrane's two leaves
  const pA = A.filter(a => g.peri(a) > 0.05 || angDist(a, g.pericyte) < 40).filter(a => angDist(a, g.pericyte) < 42);
  const ordered = pA.map(a => (a - g.pericyte + 540) % 360 - 180).sort((p, q) => p - q).map(d => g.pericyte + d);
  const periD = `${smooth([...ordered.map(a => pol(a, g.base + 0.25 + g.peri(a))), ...ordered.slice().reverse().map(a => pol(a, g.base + 0.25))], true, 0.6)}`;
  const bmD = smooth(A.slice(0, -1).map(a => pol(a, g.bmOuter(a))), true);
  const bmInD = smooth(A.slice(0, -1).map(a => pol(a, g.base)), true);
  // end-feet: segments of a ring outside the basement membrane, a small gap between neighbours
  const feetD = Array.from({ length: feet }, (_, k) => {
    const a0 = feetStart + k * 360 / feet + 3, a1 = feetStart + (k + 1) * 360 / feet - 3, n = 16;
    const as = Array.from({ length: n + 1 }, (_, j) => a0 + (a1 - a0) * j / n);
    const outer = as.map(a => pol(a, g.bmOuter(a) + 2.6 + 0.5 * bump(a, (a0 + a1) / 2, (a1 - a0) / 2)));
    const inner = as.slice().reverse().map(a => pol(a, g.bmOuter(a) + 0.35));
    const mid = (a0 + a1) / 2, s0 = g.bmOuter(mid) + 2.8;
    const stalkD = tube([pol(mid, s0 - 0.6), pol(mid + 4 * stalk / 8.5, s0 + stalk * 0.47), pol(mid + 6 * stalk / 8.5, s0 + stalk)], [1.4, 1.0, 0.9], [1.4, 1.0, 0.9], { capEnd: false });
    return { body: smooth([...outer, ...inner], true, 0.5), stalk: stalkD };
  });
  const nucD = g.nuclei.map(n => smooth(Array.from({ length: 25 }, (_, j) => { const a = n - 26 + 52 * j / 24, t = Math.sin(Math.PI * j / 24); return pol(a, g.r + 0.2 - 2.4 * t); }).concat(Array.from({ length: 25 }, (_, j) => { const a = n + 26 - 52 * j / 24, t = Math.sin(Math.PI * j / 24); return pol(a, g.r + 0.6 + 0.2 * t); })), true, 0.6));
  const periNuc = smooth(Array.from({ length: 21 }, (_, j) => { const a = g.pericyte - 14 + 28 * j / 20, t = Math.sin(Math.PI * j / 20); return pol(a, g.base + 1.5 + 0.9 * t); }).concat(Array.from({ length: 21 }, (_, j) => { const a = g.pericyte + 14 - 28 * j / 20, t = Math.sin(Math.PI * j / 20); return pol(a, g.base + 1.5 - 0.7 * t); })), true, 0.6);
  // tight junctions: an oblique seam where one cell's edge overlaps the next, with dense spots along it
  const seams = g.junctions.map(a => { const p = pol(a - 7, g.r - 0.1), q = pol(a + 7, g.r + g.wall + 0.1); return { d: `M${p[0].toFixed(2)} ${p[1].toFixed(2)}L${q[0].toFixed(2)} ${q[1].toFixed(2)}`, dots: [0.25, 0.5, 0.75].map(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) }; });
  return <g transform={transform(at)}>
    {feetD.map((f, k) => <g key={`f${k}`}><path d={f.stalk} fill={footFill} stroke={stroke} {...line(0.7)} /><path d={f.body} fill={footFill} stroke={stroke} {...line(0.8)} /></g>)}
    <path d={bmD} fill={tone.white} stroke={tone.faint} {...line(0.6)} />
    <path d={periD} fill={fill} stroke={stroke} {...line(0.8)} />
    <path d={periNuc} fill={tone.dim} stroke={tone.faint} {...line(0.6)} />
    <path d={bmInD} fill={tone.fluid} stroke={tone.faint} {...line(0.5)} />
    <path d={wallD} fill={fill} fillRule="evenodd" stroke={stroke} {...line(0.9)} />
    {nucD.map((d, k) => <path key={`n${k}`} d={d} fill={tone.dim} stroke={tone.faint} {...line(0.6)} />)}
    {seams.map((s, k) => <g key={`j${k}`}><path d={s.d} fill="none" stroke={stroke} {...line(0.8)} />{s.dots.map(([x, y], j) => <circle key={j} cx={x} cy={y} r={0.42} fill={junctionColour} />)}</g>)}
    {redCell && <RedCell x={-g.r * 0.15} y={g.r * 0.1} w={g.r * 1.05} tilt={-18} />}
  </g>;
}

/** A red blood cell seen edge-on: a biconcave disc, thick at the rim and thin in the middle. */
function RedCell({ x, y, w, tilt = 0 }) {
  const h = w * 0.36, pts = [];
  for (let j = 0; j <= 40; j += 1) {
    const t = -1 + 2 * j / 40, half = h / 2 * (0.42 + 0.58 * t * t) * Math.sqrt(Math.max(0, 1 - t ** 8));
    pts.push([t * w / 2, -half]);
  }
  const outline = [...pts, ...pts.slice(1, -1).reverse().map(([u, v]) => [u, -v])];
  return <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt})`}>
    <path d={smooth(outline, true, 0.5)} fill={tone.muscle} stroke={tone.muscleLine} {...line(0.7)} />
  </g>;
}

/* ------------------------------------------------------------------ lengthwise */

export function capillaryPoint(name, at, { points = [[0, 0], [60, 0]], r = 4, t = 0.5 } = {}) {
  const s = sample(points, 12), q = s[Math.min(s.length - 1, Math.round(t * (s.length - 1)))];
  const a = s[Math.max(0, s.indexOf(q) - 1)], b = s[Math.min(s.length - 1, s.indexOf(q) + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = (b[1] - a[1]) / n, ny = -(b[0] - a[0]) / n; // the side above the direction of travel (left of it, y down)
  const local = { at: [q[0], q[1]], wall: [q[0] + nx * (r + 0.8), q[1] + ny * (r + 0.8)], pericyte: [q[0] + nx * (r + 2.6), q[1] + ny * (r + 2.6)] }[name] ?? [q[0], q[1]];
  return place(local, at);
}

export function Capillary({ at, points = [[0, 0], [60, 0]], r = 4, wall = 1, nuclei = true, redCells = 0, pericyte = false, pericyteAt = 0.5, pericyteSize = 1, fill = tone.tissue, stroke = tone.outline }) {
  const s = sample(points, 12), n = s.length;
  const same = w => points.map(() => w);
  const outer = tube(points, same(r + wall), same(r + wall), { capEnd: false }), lumen = tube(points, same(r), same(r), { capEnd: false });
  const frame = i => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: s[i], t: [(b[0] - a[0]) / d, (b[1] - a[1]) / d], nrm: [(b[1] - a[1]) / d, -(b[0] - a[0]) / d] }; };
  // flattened nuclei, alternately on the two walls, bulging into the lumen
  const nucs = [];
  const cum = [0];
  for (let i = 1; i < n; i += 1) cum.push(cum[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const idxAt = d => cum.findIndex(c => c >= d);
  if (nuclei) for (let d = 7, k = 0; d < cum[n - 1] - 5; d += 16, k += 1) {
    const i = idxAt(d);
    const { p, t, nrm } = frame(i), side = k % 2 ? -1 : 1, c = [p[0] + nrm[0] * side * (r - 0.3), p[1] + nrm[1] * side * (r - 0.3)];
    nucs.push(smooth(ellipse(0, 0, 4.2, 0.95, 0, 360, 18).map(([u, v]) => [c[0] + t[0] * u + nrm[0] * side * v, c[1] + t[1] * u + nrm[1] * side * v]), true));
  }
  const cells = Array.from({ length: redCells }, (_, k) => {
    const { p, t } = frame(Math.round((k + 0.5) * (n - 1) / redCells));
    return <RedCell key={k} x={p[0]} y={p[1]} w={r * 1.5} tilt={Math.atan2(t[1], t[0]) * 180 / Math.PI + 70 + (k % 2) * 30} />;
  });
  let peri = null;
  if (pericyte) {
    const i0 = Math.round(pericyteAt * (n - 1)), span = Math.round(14 * pericyteSize), pts = [];
    for (let j = -span; j <= span; j += 1) { const { p, nrm } = frame(Math.max(0, Math.min(n - 1, i0 + j))), h = 2 * pericyteSize * Math.cos(Math.PI * j / (2 * span + 2)) ** 2; pts.push([p, nrm, h]); }
    const top = pts.map(([p, nrm, h]) => [p[0] + nrm[0] * (r + wall + 0.2 + h), p[1] + nrm[1] * (r + wall + 0.2 + h)]);
    const bot = pts.slice().reverse().map(([p, nrm]) => [p[0] + nrm[0] * (r + wall + 0.15), p[1] + nrm[1] * (r + wall + 0.15)]);
    const { p, t, nrm } = frame(i0), c = [p[0] + nrm[0] * (r + wall + 1.2 * pericyteSize), p[1] + nrm[1] * (r + wall + 1.2 * pericyteSize)];
    peri = <g><path d={smooth([...top, ...bot], true, 0.5)} fill={fill} stroke={stroke} {...line(0.8)} />
      <path d={smooth(ellipse(0, 0, 2.6 * pericyteSize, 0.7 * pericyteSize, 0, 360, 16).map(([u, v]) => [c[0] + t[0] * u + nrm[0] * v, c[1] + t[1] * u + nrm[1] * v]), true)} fill={tone.dim} stroke={tone.faint} {...line(0.5)} /></g>;
  }
  return <g transform={transform(at)}>
    <path d={outer} fill={fill} stroke={stroke} {...line(0.9)} />
    <path d={lumen} fill={tone.fluid} stroke={tone.faint} {...line(0.6)} />
    {nucs.map((d, k) => <path key={k} d={d} fill={tone.dim} stroke={tone.faint} {...line(0.6)} />)}
    {cells}
    {peri}
  </g>;
}

/* ------------------------------------------------------------------ network */

const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

/** Polylines of a tortuous capillary network filling the rectangle [x0, x1] × [y0, y1]: `count`
 *  vessels that wander across it, each with a branch or two.  Points are in the drawing's frame. */
export function capillaryNetwork({ x0, y0, x1, y1, count = 9, seed = 7, step = 6 }) {
  const r = rng(seed), out = [], W = x1 - x0, H = y1 - y0;
  const walk = (p, a, len) => {
    const pts = [p];
    let q = p, b = a;
    for (let k = 0; k < len; k += 1) {
      b += (r() - 0.5) * 50 + (a - b) * 0.25;
      q = [q[0] + step * Math.cos(rad(b)), q[1] + step * Math.sin(rad(b))];
      pts.push(q);
      if (q[0] < x0 - step || q[0] > x1 + step || q[1] < y0 - step || q[1] > y1 + step) break;
    }
    return pts;
  };
  for (let i = 0; i < count; i += 1) {
    const horizontal = i % 2 === 0, start = horizontal ? [x0 - 2, y0 + H * (i + 0.5) / count] : [x0 + W * (i + 0.5) / count, y0 - 2];
    const main = walk(start, horizontal ? (r() - 0.5) * 50 : 90 + (r() - 0.5) * 50, Math.ceil((horizontal ? W : H) / step * 1.6));
    out.push(main);
    const from = main[Math.floor(main.length * (0.3 + 0.4 * r()))];
    if (from) out.push(walk(from, r() * 360, 4 + Math.floor(r() * 6)));
  }
  return out;
}

export function CapillaryNet({ net, r = 0.9, stroke = tone.faint, fill = tone.fluid }) {
  return <g>
    {net.map((pts, i) => <path key={`o${i}`} d={smooth(pts)} fill="none" stroke={stroke} strokeWidth={2 * r + 1.2} strokeLinecap="round" strokeLinejoin="round" />)}
    {net.map((pts, i) => <path key={`i${i}`} d={smooth(pts)} fill="none" stroke={fill} strokeWidth={2 * r} strokeLinecap="round" strokeLinejoin="round" />)}
  </g>;
}

