import { ellipse, place, poly, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* A myelinated axon, running left to right along y = 0 from x = 0, in one of two views.
 *  Outside view (default): the axon (radius `r`, default 2) is wrapped by `internodes` sheaths of
 *  compact myelin, each `internode` units long, separated by bare nodes of Ranvier (`node` units
 *  wide).  Each sheath is thickest along the internode (outer radius r / `g`, the g-ratio, default
 *  0.6) and thins over its last few units into the paranode, where faint ridges mark the paranodal
 *  loops; faint oblique lines are Schmidt–Lanterman incisures.  `cell`: 'schwann' (peripheral
 *  nerve) puts the nucleus of one Schwann cell on top of each internode; 'oligodendrocyte'
 *  (central nervous system) draws one oligodendrocyte above the axon whose processes each end in
 *  a sheath; 'none' draws neither.  `cutaway` ends the axon at the right in a transverse cut that
 *  shows the sheath's layers as a spiral wound round the axon, the cell's cytoplasm (and, for a
 *  Schwann cell, its nucleus) in the outer turn.
 *  Section view (`section`): cut lengthwise through its middle.  The axon is a band; above and
 *  below it lie the myelin lamellae, and at each end of a sheath the lamellae turn down onto the
 *  axon one by one in a row of paranodal loops, the outermost reaching nearest the node.
 * `thickness` (a number, or a list with one value per internode) scales the sheath of each internode,
 * so one can be drawn thinned (demyelination).  `nodeColour` marks the node membrane (where the
 * sodium channels cluster).  Landmarks come from axonLayout / myelinPoint.
 * Scale: not to scale.  A real internode is about 100 times its fibre's diameter and a node about
 * 1 µm, so internodes are drawn far shorter and nodes wider; a sheath has tens of lamellae, drawn
 * here as five. */

const f = v => v.toFixed(2);
const ring = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;
const PARA = 4;      // length over which a sheath thins at each end
const LEAD = 5;      // bare axon before the first node and after the last

/** Node centres and internode spans for the given options; `length` is the whole drawing's length. */
export function axonLayout({ internodes = 3, internode = 36, node = 2.4, cutaway = false } = {}) {
  const nodes = [], spans = [];
  let x = LEAD;
  for (let i = 0; i < internodes; i += 1) {
    nodes.push(x + node / 2);
    spans.push([x + node, x + node + internode]);
    x += node + internode;
  }
  if (!cutaway) nodes.push(x + node / 2);
  const length = cutaway ? x : x + node + LEAD;
  return { nodes, spans, length };
}

/** Landmarks: node (node `index`), internode (middle of internode `index`, on the axis),
 *  sheath (top surface of that internode), paranode (its left paranode, on top), nucleus (that
 *  internode's Schwann nucleus), cell (the oligodendrocyte's soma), cut (the centre of the cut
 *  face), start, end. */
export function myelinPoint(name, at, opts = {}) {
  const { r = 2, g = 0.6, index = 0, thickness = 1 } = opts;
  const { nodes, spans, length } = axonLayout(opts);
  const i = Math.min(index, spans.length - 1), [a, b] = spans[i], th = Array.isArray(thickness) ? thickness[i] ?? 1 : thickness;
  const R = r + (r / g - r) * th, mid = (a + b) / 2;
  const local = {
    node: [nodes[Math.min(index, nodes.length - 1)], 0], internode: [mid, 0], sheath: [mid, -R], paranode: [a + PARA * 0.5, -(r + (R - r) * 0.5)],
    nucleus: [mid, -R - 0.9], cell: [(spans[0][0] + spans[spans.length - 1][1]) / 2, -R - 20], cut: [length, 0], start: [0, 0], end: [length, 0],
  }[name];
  return place(local, at);
}

/** Outer half-width of a sheath at distance u from its start (span length len, full radius R). */
const sheathHalf = (u, len, r, R) => {
  const e = Math.min(u, len - u);
  if (e >= PARA) return R;
  const s = Math.max(0, e) / PARA;
  return r + 0.15 + (R - r - 0.15) * (1 - (1 - s) ** 2);
};

export function MyelinatedAxon({ at, internodes = 3, internode = 36, node = 2.4, r = 2, g = 0.6, thickness = 1, cell = 'schwann', cutaway = false, section = false, nodeColour, fill = tone.tissue, myelin = tone.white, stroke = tone.outline }) {
  const { nodes, spans, length } = axonLayout({ internodes, internode, node, cutaway });
  const thick = i => (Array.isArray(thickness) ? thickness[i] ?? 1 : thickness);
  const Rof = i => r + (r / g - r) * thick(i);
  if (section) return <AxonSection {...{ at, spans, nodes, length, r, Rof, nodeColour, fill, myelin, stroke }} />;
  const axonD = `M0 ${-r}L${f(length)} ${-r}M0 ${r}L${f(length)} ${r}`;
  const sheaths = spans.map(([a, b], i) => {
    const R = Rof(i), len = b - a, n = 48, nucleusOn = cell === 'schwann';
    const cut = cutaway && i === spans.length - 1;
    const top = [], bot = [];
    for (let k = 0; k <= n; k += 1) {
      // the cut sheath keeps its full thickness up to the cut
      const u = len * k / n, x = a + u, h = cut && u > len / 2 ? R : sheathHalf(u, len, r, R);
      // a Schwann cell's nucleus bulges the sheath's surface in the middle of the internode
      const bump = nucleusOn ? 1.3 * Math.max(0, 1 - ((u - len / 2) / (len * 0.16)) ** 2) : 0;
      top.push([x, -h - bump]); bot.push([x, h]);
    }
    const outline = cut ? `${poly(top)}L${f(b)} ${f(R)}${poly(bot.slice().reverse()).replace(/^M/, 'L')}Z` : smooth([...top, ...bot.slice().reverse()], true, 0.5);
    // paranodal ridges and incisures, faint
    const ridges = [];
    [a, b].forEach((end, side) => {
      if (cut && side === 1) return;
      for (let k = 1; k <= 3; k += 1) {
        const x = side ? end - k * 1.05 : end + k * 1.05, h = sheathHalf(x - a, len, r, R) - 0.15;
        ridges.push(`M${f(x)} ${f(-h)}Q${f(x + (side ? -0.5 : 0.5))} 0 ${f(x)} ${f(h)}`);
      }
    });
    const inc = [0.3, 0.7].map(t => { const x = a + len * t; return `M${f(x - 1.4)} ${f(-R + 0.5)}L${f(x + 1.4)} ${f(R - 0.5)}`; });
    return { outline, ridges: ridges.join(''), inc: inc.join(''), mid: (a + b) / 2, R, cut };
  });
  const lastR = Rof(spans.length - 1);
  // oligodendrocyte: a soma above the middle internode with a process down to each sheath
  const cellPos = [(spans[0][0] + spans[spans.length - 1][1]) / 2, -Rof(0) - 20];
  return <g transform={transform(at)}>
    {cell === 'oligodendrocyte' && sheaths.map((s, i) => <path key={`p${i}`} d={tube([[cellPos[0] + (s.mid - cellPos[0]) * 0.1, cellPos[1] + 2.5], [cellPos[0] + (s.mid - cellPos[0]) * 0.55, cellPos[1] + 8], [s.mid, -s.R - 5], [s.mid, -s.R + 0.4]], [1.1, 0.45, 0.4, 1.6], [1.1, 0.45, 0.4, 1.6], { capEnd: false })} fill={fill} stroke={stroke} {...line(0.8)} />)}
    {/* the axon */}
    <path d={`M0 ${-r}L${f(length)} ${-r}L${f(length)} ${r}L0 ${r}Z`} fill={fill} stroke="none" />
    <path d={axonD} fill="none" stroke={stroke} {...line(1)} />
    {nodeColour && nodes.map((x, i) => <path key={`n${i}`} d={`M${f(x - node / 2)} ${-r}L${f(x + node / 2)} ${-r}M${f(x - node / 2)} ${r}L${f(x + node / 2)} ${r}`} fill="none" stroke={nodeColour} {...line(2)} />)}
    {sheaths.map((s, i) => <g key={i}>
      <path d={s.outline} fill={myelin} stroke={stroke} {...line(0.9)} />
      <path d={s.ridges} fill="none" stroke={tone.faint} {...line(0.6)} />
      <path d={s.inc} fill="none" stroke={tone.dim} {...line(0.6)} />
      {cell === 'schwann' && <path d={smooth(ellipse(s.mid, -s.R + 0.2, internode * 0.13, 0.8, 0, 360, 20), true)} fill={tone.tissue} stroke={tone.faint} {...line(0.7)} />}
    </g>)}
    {cell === 'oligodendrocyte' && <g>
      <path d={smooth(ellipse(cellPos[0], cellPos[1], 5, 4.2, 0, 360, 20), true)} fill={fill} stroke={stroke} {...line(1)} />
      <path d={ring(cellPos[0] + 0.3, cellPos[1], 2.2)} fill="none" stroke={tone.faint} {...line(0.8)} />
    </g>}
    {cutaway && <CutFace x={length} r={r} R={lastR} schwann={cell === 'schwann'} fill={fill} myelin={myelin} stroke={stroke} />}
  </g>;
}

/** The transverse cut: an ellipse (the cut seen a little from the side) with the axon in the
 *  middle and the sheath as a spiral of lamellae; the cell's cytoplasm forms the outer turn. */
function CutFace({ x, r, R, schwann, fill, myelin, stroke }) {
  const k = 0.6, turns = 4, n = 160, Rm = R - 0.7;
  const pt = (rad, a) => [x + rad * Math.cos(a) * k, rad * Math.sin(a)];
  const spiral = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, a = -Math.PI / 2 + t * turns * 2 * Math.PI;
    return pt(r + 0.25 + (Rm - r - 0.45) * t, a);
  });
  const outer = ellipse(x, 0, R * k, R, 0, 360, 40);
  return <g>
    <path d={smooth(outer, true)} fill={schwann ? fill : myelin} stroke={stroke} {...line(0.9)} />
    <path d={smooth(ellipse(x, 0, Rm * k, Rm, 0, 360, 40), true)} fill={myelin} stroke="none" />
    <path d={smooth(spiral)} fill="none" stroke={tone.outline} strokeOpacity={0.75} {...line(0.6)} />
    <path d={smooth(ellipse(x, 0, r * k, r, 0, 360, 24), true)} fill={fill} stroke={stroke} {...line(0.9)} />
    {schwann && <path d={smooth(ellipse(x, -(R - 0.35), R * k * 0.5, 0.3, 0, 360, 16), true)} fill={tone.faint} stroke="none" />}
  </g>;
}

/** Longitudinal section: axon band, lamellae above and below, paranodal loops at each sheath's ends. */
function AxonSection({ at, spans, nodes, length, r, Rof, nodeColour, fill, myelin, stroke }) {
  const m = 5;
  const half = (a, b, R, s) => {
    // s = -1 above the axon, 1 below.  Loop j (0 = innermost lamella) is a pocket of cytoplasm on the
    // axon; the outermost lamella's loop lies nearest the node, the innermost's furthest from it.
    const dy = (R - r) / m, loop = Math.min(1.6, (b - a) / (5 * m)), lr = Math.min(0.75, dy * 1.1);
    const cx = j => [a + loop * (m - 1 - j + 0.5), b - loop * (m - 1 - j + 0.5)];
    const depth = j => s * (r + dy * (j + 1));
    const lams = [], loops = [];
    for (let j = 0; j < m; j += 1) {
      const [xl, xr] = cx(j), y0 = s * (r + 2 * lr), yj = depth(j);
      lams.push(smooth([[xl, y0], [xl + loop * 0.8, (y0 + yj) / 2], [xl + loop * 2, yj], [xr - loop * 2, yj], [xr - loop * 0.8, (y0 + yj) / 2], [xr, y0]], false, 0.7));
      loops.push(ring(xl, s * (r + lr), lr), ring(xr, s * (r + lr), lr));
    }
    const [ol, or] = cx(m - 1), out = depth(m - 1);
    const bandD = `${smooth([[ol - lr, s * r], [ol - lr, s * (r + lr)], [ol, s * (r + 2 * lr)], [ol + loop * 0.8, (s * (r + 2 * lr) + out) / 2], [ol + loop * 2, out], [or - loop * 2, out], [or - loop * 0.8, (s * (r + 2 * lr) + out) / 2], [or, s * (r + 2 * lr)], [or + lr, s * (r + lr)], [or + lr, s * r]], false, 0.7)}Z`;
    return { bandD, lams: lams.join(''), loops: loops.join(''), outer: lams[m - 1] };
  };
  return <g transform={transform(at)}>
    <path d={`M0 ${-r}L${f(length)} ${-r}L${f(length)} ${r}L0 ${r}Z`} fill={fill} stroke="none" />
    {spans.map(([a, b], i) => [-1, 1].map(s => {
      const h = half(a, b, Rof(i), s);
      return <g key={`${i}${s}`}>
        <path d={h.bandD} fill={myelin} stroke="none" />
        <path d={h.lams} fill="none" stroke={tone.faint} {...line(0.6)} />
        <path d={h.outer} fill="none" stroke={stroke} {...line(0.9)} />
        <path d={h.loops} fill={fill} stroke={stroke} {...line(0.6)} />
      </g>;
    }))}
    <path d={`M0 ${-r}L${f(length)} ${-r}M0 ${r}L${f(length)} ${r}`} fill="none" stroke={stroke} {...line(1)} />
    {nodeColour && nodes.map((x, i) => <path key={`n${i}`} d={`M${f(x - 1)} ${-r}L${f(x + 1)} ${-r}M${f(x - 1)} ${r}L${f(x + 1)} ${r}`} fill="none" stroke={nodeColour} {...line(2)} />)}
  </g>;
}
