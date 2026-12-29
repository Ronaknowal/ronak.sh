import { place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* The vertebral column with the spinal cord, cut down the middle (a sagittal section), front
 * to the left.  Frame: the cord's centre at x = 0, the top of the first level at y = 0, one
 * level every `h` units (13 by default: a cervical body and its disc, about 2 cm in an adult).
 * Each vertebra is a body in front of the canal and an arch with its spinous process behind;
 * a disc lies between two bodies; the first cervical vertebra has no body, only a small
 * anterior arch.  For each spinal nerve named in `roots` (e.g. 'C5', at the level nerveLevel gives), a ventral root leaves the front of the cord
 * and a dorsal root, with its ganglion, the back; the two join into a spinal nerve that runs
 * forwards and down.  `bend` curves the column forwards (cervical lordosis) by that many units
 * at its middle.  Roots are drawn in the plane for clarity; in the body they leave sideways. */

export const LEVELS = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6'];

const geometry = ({ levels, h, bend }) => {
  const n = levels.length, length = n * h;
  const dx = y => -bend * Math.sin(Math.PI * Math.max(0, Math.min(1, y / length)));
  const y0 = i => i * h;
  return { n, length, dx, y0 };
};

/** The vertebral level at which the drawing puts the roots of a spinal nerve.  Each root pair is
 *  drawn halfway down a level, joining just above the disc below it, i.e. in the foramen below that
 *  vertebra.  Nerves C1–C7 leave above the vertebra of their number, so nerve Cn is drawn at level
 *  C(n−1); C8 leaves below C7; thoracic nerve Tn leaves below Tn.  Plain level names pass through. */
export function nerveLevel(name) {
  const m = /^([CT])(\d+)$/.exec(name);
  if (!m) return name;
  const k = Number(m[2]);
  if (m[1] === 'C') return k === 1 ? 'C1' : k === 8 ? 'C7' : `C${k - 1}`;
  return name;
}

/** A point of the column's frame: part is 'cord' (centre), 'front' and 'back' (the cord's
 *  surfaces), 'nerve' (where the two roots of the level have joined, the start of the spinal
 *  nerve), 'out' (a little further along the spinal nerve), 'body' (centre of the body) or
 *  'spine' (the tip of the spinous process); the point is taken halfway down the level. */
export function spinePoint(level, part = 'cord', at, options = {}) {
  if (options.nerve) level = nerveLevel(level);
  const levels = options.levels ?? LEVELS.slice(0, 9), h = options.h ?? 13, bend = options.bend ?? 0;
  const { dx, y0 } = geometry({ levels, h, bend });
  const i = levels.indexOf(level), y = y0(i) + h / 2, x = dx(y);
  const local = {
    cord: [x, y], front: [x - 3.2, y], back: [x + 3.2, y],
    nerve: [x - 8, y + 6.5], out: [x - 14, y + 10], body: [x - 12, y], spine: [x + 18, y + 6],
  }[part];
  return place(local, at);
}

export function SpinalColumn({ at, levels = LEVELS.slice(0, 9), h = 13, bend = 0, roots = [], rootColour, cordFill = tone.tissue, cordTop = -6, showCord = true, fade = 0 }) {
  const { n, length, dx, y0 } = geometry({ levels, h, bend });
  const out = [];
  const boneProps = { fill: tone.bone, stroke: tone.boneLine, ...line(0.8) };
  levels.forEach((name, i) => {
    const top = y0(i), mid = top + h / 2, x = dx(mid), opacity = fade && i >= n - fade ? 1 - (i - (n - fade) + 1) / (fade + 1) : 1;
    const g = [];
    if (name === 'C1') {
      g.push(<path key="a" d={smooth([[x - 15, mid - 2.5], [x - 10, mid - 3.6], [x - 7, mid - 1], [x - 10, mid + 2.6], [x - 15, mid + 2]], true)} {...boneProps} />);
    } else {
      const big = name.startsWith('T') ? 1.1 : 1;
      // the body: a rounded box, a little taller at the front
      g.push(<path key="b" d={smooth([[x - 6, top + 1.6], [x - 11, top + 1.2], [x - 16.5 * big, top + 1.8], [x - 17.4 * big, mid], [x - 16.5 * big, top + h - 1.6], [x - 11, top + h - 1.2], [x - 6, top + h - 1.6], [x - 5.4, mid]], true, 0.8)} {...boneProps} />);
      if (name === 'C2') g.push(<path key="dens" d={smooth([[x - 8, top + 1.8], [x - 9, top - 6], [x - 11, top - 8.5], [x - 13, top - 6], [x - 14, top + 1.8]])} {...boneProps} />);
    }
    // the disc under the body
    if (i < n - 1 && name !== 'C1') g.push(<path key="d" d={smooth([[x - 6, top + h - 1.3], [x - 11, top + h - 0.6], [x - 16.8, top + h - 1.1], [x - 16.6, top + h + 1.4], [x - 11, top + h + 1.2], [x - 6, top + h + 1.4]], true, 0.6)} fill={tone.white} stroke={tone.faint} {...line(0.6)} />);
    // the arch and its spinous process, pointing back and down
    const len = name === 'C7' ? 21 : name === 'C2' ? 17 : name === 'C1' ? 9 : name.startsWith('T') ? 19 : 14;
    const droop = name.startsWith('T') ? 0.75 : 0.42;
    g.push(<path key="s" d={smooth([[x + 5.2, top + 2.4], [x + 9, top + 2.6], [x + 5.2 + len * 0.8, top + 2.4 + len * droop], [x + 5.2 + len, top + 4.6 + len * droop], [x + 5.2 + len * 0.82, top + 6.6 + len * droop], [x + 9, top + h - 2.2], [x + 5.2, top + h - 2.4]], true, 0.8)} {...boneProps} />);
    out.push(<g key={name} opacity={opacity}>{g}</g>);
  });
  // the canal's walls (the dura) and the cord inside them
  const wall = side => smooth(Array.from({ length: n + 2 }, (_, k) => { const y = cordTop + k * (length - cordTop) / (n + 1); return [dx(y) + side, y]; }));
  if (showCord) {
    out.push(<path key="w1" d={wall(-5)} fill="none" stroke={tone.dim} {...line(0.7)} />);
    out.push(<path key="w2" d={wall(5)} fill="none" stroke={tone.dim} {...line(0.7)} />);
    const pts = Array.from({ length: n + 2 }, (_, k) => { const y = cordTop + k * (length - cordTop) / (n + 1); return [dx(y), y]; });
    const width = pts.map(([, y]) => { const lv = Math.floor(y / h); return lv >= 4 && lv <= 7 ? 3.6 : 3.1; });
    out.push(<path key="cord" d={tube(pts, width, width, { capEnd: false })} fill={cordFill} stroke={tone.outline} {...line(1)} />);
  }
  // the roots of the named levels, drawn over the bones (they lie beside them)
  roots.forEach(name => {
    const i = levels.indexOf(nerveLevel(name));
    if (i < 0) return;
    const mid = y0(i) + h / 2, x = dx(mid), c = rootColour ?? tone.outline, join = [x - 8, mid + 6.5];
    const gx = x - 6.2, gy = mid + 3.8; // the ganglion on the dorsal root, outside the cord, in the foramen
    out.push(<g key={`r${name}`} fill="none" stroke={c} {...line(1)}>
      <path d={smooth([[x - 3, mid - 0.5], [x - 5.6, mid + 3], join])} />
      <path d={smooth([[x + 3, mid - 2.4], [x - 1.5, mid + 1.2], [gx + 1.4, gy - 0.9]])} />
      <path d={smooth([[gx - 1.2, gy + 0.9], join])} />
      <path d={smooth([join, [x - 11, mid + 8.4], [x - 14.5, mid + 10.4]])} />
      <ellipse cx={gx} cy={gy} rx={1.9} ry={1.25} transform={`rotate(40 ${gx} ${gy})`} fill={tone.tissue} />
    </g>);
  });
  return <g transform={transform(at)}>{out}</g>;
}
