import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* The barn owl's sound-timing circuit, in two parts.
 *  BarnOwlHead       a barn owl's head seen from the front: the rounded head, the heart-shaped facial
 *                    disc edged by its ruff, the dark eyes set in the disc, and the hooked beak between
 *                    them.  Frame: the centre of the disc at (0, 0), the head about 44 units wide and 46
 *                    tall.  The ear openings lie hidden behind the ruff at the disc's sides, about level
 *                    with the eyes; `ears` marks them with a short arc on each side.  Seen from the
 *                    front, the owl's right side is on the viewer's left (x < 0): landmarks are named for
 *                    the owl's sides (earRight, earLeft, eyeRight, eyeLeft), plus centre, beak, top and
 *                    brainstem (a point behind the face, below the eyes, where the brainstem lies).
 *                    The real ear openings are slightly asymmetric in height; that is not drawn.
 *  NucleusLaminaris  nucleus laminaris cut across, as in Carr & Konishi 1990 (J Neurosci 10:3227):
 *                    a slab of grey matter from its dorsal face (y = 0) down to its ventral face
 *                    (y = `depth`), `width` wide.  Neurons lie at all depths, each a small round soma
 *                    with short dendrites.  Axons from nucleus magnocellularis enter from both faces: from
 *                    the ear on the same side ('ipsi') at the dorsal face, running down, and from the far
 *                    ear ('contra') at the ventral face, running up.  Each axon gives a short branch with a
 *                    bouton to every neuron it passes, so a neuron deep in the slab hears the same-side
 *                    ear late and the far ear early: the axons are delay lines and each depth prefers one
 *                    time difference.  `axons` sets how many parallel axons each side sends.
 *                    Landmarks: dorsal, ventral (the middle of each face), cell (cell `index`, counted from
 *                    the dorsal face), ipsi, contra (where the first axon of each side enters), and
 *                    ipsiAt / contraAt (that axon at depth fraction `t`).
 * Not to scale.  The real nucleus is about 700 µm deep in the owl (Carr & Konishi 1990) and holds many
 * more cells than drawn; the axons are drawn straight and few. */

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${(-2 * r).toFixed(2)} 0a${r} ${r} 0 1 0 ${(2 * r).toFixed(2)} 0`;

/* ------------------------------------------------------------------ the owl's head */

const HEAD = [[0, -24], [10, -23], [18, -19], [22, -11], [23, -1], [21, 10], [16, 18], [8, 22], [0, 23], [-8, 22], [-16, 18], [-21, 10], [-23, -1], [-22, -11], [-18, -19], [-10, -23]];
// the facial disc: two lobes meeting in a notch above the beak, the ruff its edge
const DISC = [[0, -12], [5, -17], [12, -18], [17, -13], [18.5, -4], [17, 6], [12, 14], [5, 19], [0, 21], [-5, 19], [-12, 14], [-17, 6], [-18.5, -4], [-17, -13], [-12, -18], [-5, -17]];

export function owlPoint(name, at) {
  // seen from the front, the owl's right side is on the viewer's left
  const local = { centre: [0, 0], eyeRight: [-7, -3], eyeLeft: [7, -3], beak: [0, 6], earRight: [-19, -3], earLeft: [19, -3], top: [0, -24], brainstem: [0, 12] }[name];
  return place(local, at);
}

/** `earColour` = { right, left }: a colour for each ear's mark (the owl's sides). */
export function BarnOwlHead({ at, ears = true, fill = tone.skin, disc = tone.white, stroke = tone.outline, earColour }) {
  return <g transform={transform(at)}>
    <path d={smooth(HEAD, true)} fill={fill} stroke={stroke} {...line(1)} />
    <path d={smooth(DISC, true)} fill={disc} fillOpacity={0.55} stroke={stroke} {...line(1)} />
    {/* the ruff: a second, feathered edge just outside the disc */}
    <path d={smooth(DISC.map(([x, y]) => [x * 1.08, y * 1.06 + 0.3]), true)} fill="none" stroke={tone.faint} strokeDasharray="1.2 1.1" {...line(0.8)} />
    {/* the line down the middle of the face, from the notch to the beak */}
    <path d={smooth([[0, -12], [0.4, -5], [0, 2]])} fill="none" stroke={tone.faint} {...line(0.7)} />
    {[-7, 7].map(x => <g key={x}>
      <path d={smooth([[x - 3.4, -3], [x, -5.6], [x + 3.4, -3], [x, -0.8]], true)} fill={tone.fluid} stroke={stroke} {...line(0.8)} />
      <path d={ring(x + 0.6, -3.6, 0.6)} fill={tone.faint} stroke="none" />
    </g>)}
    <path d={smooth([[-1.7, 3], [0, 2.2], [1.7, 3], [0.8, 7.6], [0, 9.4], [-0.8, 7.6]], true)} fill={tone.pale} fillOpacity={0.7} stroke={stroke} {...line(0.8)} />
    {ears && [-1, 1].map(s => <path key={s} d={smooth([[s * 18.2, -7], [s * 19.6, -3], [s * 18.2, 1]])} fill="none" stroke={(s < 0 ? earColour?.right : earColour?.left) ?? stroke} {...line(1.6)} />)}
  </g>;
}

/* ------------------------------------------------------------------ nucleus laminaris */

const CELLS = [0.13, 0.31, 0.5, 0.69, 0.87];

export function laminarisPoint(name, at, { width = 80, depth = 100, axons = 2, index = 0, t = 0.5 } = {}) {
  const xs = axonXs(width, axons), cx = cellX(width);
  const local = {
    dorsal: [width / 2, 0], ventral: [width / 2, depth], ipsi: [xs.ipsi[0], -10], contra: [xs.contra[0], depth + 10],
    ipsiAt: [xs.ipsi[0], depth * t], contraAt: [xs.contra[0], depth * t],
    cell: [cx[index % cx.length], depth * CELLS[index % CELLS.length]],
  }[name];
  return place(local, at);
}

const axonXs = (width, n) => ({
  ipsi: Array.from({ length: n }, (_, i) => width * (0.16 + 0.08 * i)),
  contra: Array.from({ length: n }, (_, i) => width * (0.84 - 0.08 * i)),
});
const cellX = width => CELLS.map((_, i) => width * (i % 2 ? 0.54 : 0.46));

export function NucleusLaminaris({ at, width = 80, depth = 100, axons = 2, ipsiColour = tone.outline, contraColour = tone.outline, cellFill = tone.tissue, stroke = tone.outline, highlight = -1, highlightColour = tone.ink }) {
  const xs = axonXs(width, axons), cx = cellX(width);
  // the nucleus: a slab with gently wavy faces, a margin of neighbouring tissue around it
  const top = Array.from({ length: 7 }, (_, i) => [width * i / 6, Math.sin(i * 1.3) * 1.2]);
  const bot = Array.from({ length: 7 }, (_, i) => [width * (6 - i) / 6, depth + Math.sin(i * 1.7 + 1) * 1.2]);
  const slab = `${smooth(top)}L${bot[0][0]} ${bot[0][1]}${smooth(bot).replace(/^M[^C]*/, '')}Z`;
  const cells = CELLS.map((f, i) => [cx[i], depth * f]);
  const fibre = (x, from, to) => `M${x.toFixed(2)} ${from.toFixed(2)}L${x.toFixed(2)} ${to.toFixed(2)}`;
  const branches = [];
  ['ipsi', 'contra'].forEach(side => xs[side].forEach((x, a) => cells.forEach(([cxx, cy], i) => {
    const dirx = cxx > x ? 1 : -1, end = cxx - dirx * 3.6, yb = cy + (a - (axons - 1) / 2) * 2.2;
    branches.push({ side, d: smooth([[x, yb - 2.2], [(x + end) / 2, yb - 0.4], [end, yb]]), b: [end, yb], key: `${side}${a}${i}` });
  })));
  return <g transform={transform(at)}>
    <path d={slab} fill={tone.grey} stroke={stroke} {...line(1)} />
    {/* faint cell-body texture */}
    {Array.from({ length: 26 }, (_, i) => [width * (0.08 + ((i * 37) % 84) / 100), depth * (0.05 + ((i * 53) % 90) / 100)]).map(([x, y], i) => <path key={`tx${i}`} d={ring(x, y, 0.7)} fill={tone.dim} stroke="none" />)}
    {xs.ipsi.map((x, a) => <path key={`ia${a}`} d={fibre(x, -10, depth - 2)} fill="none" stroke={ipsiColour} {...line(1.3)} />)}
    {xs.contra.map((x, a) => <path key={`ca${a}`} d={fibre(x, depth + 10, 2)} fill="none" stroke={contraColour} {...line(1.3)} />)}
    {branches.map(({ side, d, b, key }) => <g key={key}>
      <path d={d} fill="none" stroke={side === 'ipsi' ? ipsiColour : contraColour} {...line(0.8)} />
      <path d={ring(b[0], b[1], 0.9)} fill={side === 'ipsi' ? ipsiColour : contraColour} stroke="none" />
    </g>)}
    {cells.map(([x, y], i) => <g key={`c${i}`}>
      <path d={smooth([[x, y - 3], [x + 0.3, y - 6.5], [x - 0.6, y - 8.5]])} fill="none" stroke={stroke} {...line(1)} />
      <path d={smooth([[x, y + 3], [x - 0.3, y + 6.5], [x + 0.6, y + 8.5]])} fill="none" stroke={stroke} {...line(1)} />
      <path d={ring(x, y, 3)} fill={i === highlight ? highlightColour : cellFill} fillOpacity={i === highlight ? 0.85 : 1} stroke={i === highlight ? highlightColour : stroke} {...line(1)} />
    </g>)}
  </g>;
}
