import { offset, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* A right hand seen from its thumb side, upright: the wrist at the bottom (y = 0 at the wrist
 * crease, the forearm continues below), the fingers pointing up (−y), the back of the hand on
 * the left and the palm on the right.  The palm is about 21 units from the wrist crease to the
 * index knuckle, the open index finger about 20 more, the wrist 9 units thick; one unit is
 * about 4.5 mm of an adult hand.  The thumb comes off the palm side and opposes the index finger;
 * the middle, ring and little fingers are curled into the palm.
 * `grip` runs from 0 (thumb and index finger apart, as before a catch) to 1 (their pads close);
 * `gap` asks instead for a distance between the two pads.  Rotate it with `at.rotate`:
 * 90 points the fingers to the right with the thumb below; add `flipY` for the thumb above.
 * `pose="relaxed"` draws the hand at rest instead: fingers straight and a little apart, so that
 * at a small size it still reads as a hand with a thumb and four fingers. */

const OPEN = {
  index: [[-2, -17], [-0.8, -28.6], [2.2, -34.4], [6, -37]],
  thumb: [[2.2, -1.5], [8, -11.4], [12.6, -17], [15.6, -22.4]],
};
const SHUT = {
  index: [[-2, -17], [0.8, -27.6], [5.6, -30.4], [9.6, -28.6]],
  thumb: [[2.2, -1.5], [6.6, -12.4], [9.6, -18.6], [11.4, -24.4]],
};
// A relaxed hand: fingers straight and a little apart, thumb alongside.  Seen from the thumb side,
// the middle, ring and little fingers show behind the index finger, each a little shorter.
const RELAXED = {
  index: [[-2, -17], [-1.8, -28.6], [-0.4, -34.6], [1.4, -38.8]],
  thumb: [[2.2, -1.5], [7.4, -10.6], [11, -15.8], [13.6, -20]],
  others: [
    [[0, -17], [1.5, -29.2], [3.1, -35], [4.9, -39]],
    [[1.4, -16.4], [3.2, -27.6], [4.8, -32.6], [6.4, -36]],
    [[2.6, -15], [4.4, -24.2], [5.8, -28.4], [7.1, -31.2]],
  ],
};
const W = { index: [2.15, 2.05, 1.9, 1.75], thumb: [4.2, 2.95, 2.5, 2.25] };

const mix = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
const pose = t => ({ index: mix(OPEN.index, SHUT.index, t), thumb: mix(OPEN.thumb, SHUT.thumb, t) });
/** The pad: just behind the tip, on the side that faces the other finger (index: +x side, thumb: −x side). */
const pad = (pts, w, side) => {
  const [a, b] = pts.slice(-2), dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
  return [b[0] - 2 * dx / n - side * w * dy / n, b[1] - 2 * dy / n + side * w * dx / n];
};
const pads = (t, name) => { const p = name === 'relaxed' ? RELAXED : pose(t); return { ...p, indexPad: pad(p.index, W.index[3], -1), thumbPad: pad(p.thumb, W.thumb[3], 1) }; };
const gapAt = t => { const p = pads(t); return Math.hypot(p.indexPad[0] - p.thumbPad[0], p.indexPad[1] - p.thumbPad[1]); };
/** The grip at which the pads are `gap` units apart. */
export const gripFor = gap => {
  let lo = 0, hi = 1;
  for (let k = 0; k < 30; k += 1) { const m = (lo + hi) / 2; if (gapAt(m) > gap) lo = m; else hi = m; }
  return (lo + hi) / 2;
};
export const padGap = gapAt;

/** A placement that puts the point midway between the two pads at `target`, with the pads level
 *  (side by side) unless `level` is false; `turn` turns the whole hand further (180: fingers down). */
export function pinchAt([tx, ty], { scale = 1, grip = 0, gap, turn = 0, level = true, flipY = false, pose: name } = {}) {
  const p = pads(gap === undefined ? grip : gripFor(gap), name), fy = q => (flipY ? [-q[0], q[1]] : q);
  const a = fy(p.indexPad), b = fy(p.thumbPad), tilt = level ? -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI : 0;
  const rotate = (flipY ? tilt + 180 : tilt) + turn, mid = place([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], { scale, rotate });
  return { x: tx - mid[0], y: ty - mid[1], scale, rotate };
}

/** Landmarks of the hand, in the frame of the drawing that placed it. */
export function handPoints(at, { grip = 0, gap, flipY = false, pose: name } = {}) {
  const p = pads(gap === undefined ? grip : gripFor(gap), name), fy = q => (flipY ? [-q[0], q[1]] : q);
  const named = { indexPad: p.indexPad, thumbPad: p.thumbPad, indexTip: p.index[3], thumbTip: p.thumb[3], thenar: [4.6, -3], wrist: [0, 0], knuckle: [-3.6, -19.4], pinch: [(p.indexPad[0] + p.thumbPad[0]) / 2, (p.indexPad[1] + p.thumbPad[1]) / 2] };
  return Object.fromEntries(Object.entries(named).map(([k, q]) => [k, place(fy(q), at)]));
}

const palm = [[-4.6, 16], [-4.8, 2], [-5.2, -8], [-5, -15], [-4.2, -19.6], [-1.6, -21.4], [1.4, -20.6], [3.4, -17], [4.6, -12], [5.8, -7], [6.6, -2], [6.1, 4], [4.8, 16]];
const curled = [
  [[0, -19], [3.4, -22.6], [6.6, -21.2], [6.9, -17.4]],
  [[0.6, -16.6], [3.9, -19.8], [6.9, -18.2], [7.1, -14.8]],
  [[1.2, -14.2], [4.1, -16.8], [6.9, -15.4], [6.9, -12.4]],
];

export function Hand({ at, grip = 0, gap, flipY = false, pose: name, fill = tone.skin, stroke = tone.outline, thenar, thenarOpacity = 0.4, wrist = 16 }) {
  const relaxed = name === 'relaxed', p = relaxed ? RELAXED : pose(gap === undefined ? grip : gripFor(gap));
  const props = { fill, stroke, ...line(1) }, fine = { fill: 'none', stroke: tone.faint, ...line(0.7) };
  // a nail on the back of a finger (side −1: the left of its direction of travel), near the tip
  const nail = (pts, side, w) => {
    const [a, b] = pts.slice(-2), dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, nx = -side * uy, ny = side * ux;
    return smooth([[b[0] - 5 * ux + 0.55 * w * nx, b[1] - 5 * uy + 0.55 * w * ny], [b[0] - 2 * ux + 0.8 * w * nx, b[1] - 2 * uy + 0.8 * w * ny], [b[0] - 0.2 * ux + 0.45 * w * nx, b[1] - 0.2 * uy + 0.45 * w * ny]]);
  };
  // a short crease across a joint, on the side facing the palm
  const crease = (pts, i, w, side) => {
    const a = pts[i - 1], b = pts[i + 1], q = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, nx = -side * dy / n, ny = side * dx / n;
    return smooth([[q[0] + nx * w, q[1] + ny * w], [q[0] + nx * w * 0.35, q[1] + ny * w * 0.35]]);
  };
  // the web between thumb and index finger: a fold of skin from the index base to the thumb's knuckle
  const inner = offset(p.thumb, W.thumb[1] * 0.9), a0 = [0.4, -21.6], m = inner[1];
  const web = { edge: smooth([a0, [(a0[0] + m[0]) / 2 + 0.6, (a0[1] + m[1]) / 2 + 1.6], m]), fill: smooth([a0, [(a0[0] + m[0]) / 2 + 0.6, (a0[1] + m[1]) / 2 + 1.6], m, inner[0], [1, -12]], true) };
  // the ball of the thumb: covers the base of the thumb and joins it to the palm in one outline
  const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const q0 = lerp2(p.thumb[0], p.thumb[1], 0.42), q1 = lerp2(p.thumb[0], p.thumb[1], 0.58), dir = [p.thumb[1][0] - p.thumb[0][0], p.thumb[1][1] - p.thumb[0][1]], dn = Math.hypot(...dir), nx = -dir[1] / dn, ny = dir[0] / dn;
  const out0 = [q0[0] + nx * 3.5, q0[1] + ny * 3.5], in0 = [q0[0] - nx * 3.4, q0[1] - ny * 3.4], out1 = [q1[0] + nx * 3.1, q1[1] + ny * 3.1];
  const thenarCover = { fill: smooth([in0, out0, [7, 1], [6.1, 5.2], [1, 5.2], [-2.8, 2], [-2.8, -5]], true, 0.8), edge: smooth([out1, out0, [7, 1], [6.1, 5.4]]) };
  const body = [...palm.slice(0, 1).map(([x]) => [x, wrist]), ...palm, [palm[palm.length - 1][0], wrist]];
  return <g transform={`${transform(at)}${flipY ? ' scale(-1 1)' : ''}`}>
    {relaxed
      ? RELAXED.others.slice().reverse().map((c, i) => <path key={i} d={tube(c, [2, 1.9, 1.75, 1.6])} fill={tone.tissue} stroke={stroke} {...line(0.9)} />)
      : curled.map((c, i) => <path key={i} d={tube(c, [1.95, 1.9, 1.8, 1.7])} fill={tone.tissue} stroke={stroke} {...line(0.9)} />)}
    <path d={tube(p.index, W.index)} {...props} />
    <path d={smooth(body, false, 0.9)} {...props} />
    <path d={smooth([[-4.4, -18.4], [-2.4, -20], [0, -19.8]])} {...fine} />
    {thenar && <path d={smooth([[2.6, -9], [5.4, -7], [6.6, -1], [5.6, 3.6], [3.2, 2], [2.2, -4]], true)} fill={thenar} fillOpacity={thenarOpacity} stroke="none" />}
    <path d={web.fill} fill={fill} stroke="none" />
    <path d={web.edge} {...props} fill="none" />
    <path d={tube(p.thumb, W.thumb, W.thumb, { capStart: true })} {...props} />
    <path d={thenarCover.fill} fill={fill} stroke="none" />
    <path d={thenarCover.edge} {...props} fill="none" />
    <path d={nail(p.index, -1, W.index[3])} {...fine} />
    <path d={nail(p.thumb, 1, W.thumb[3])} {...fine} />
    <path d={crease(p.index, 1, W.index[1], 1)} {...fine} />
    <path d={crease(p.index, 2, W.index[2], 1)} {...fine} />
    <path d={crease(p.thumb, 2, W.thumb[2], -1)} {...fine} />
  </g>;
}
