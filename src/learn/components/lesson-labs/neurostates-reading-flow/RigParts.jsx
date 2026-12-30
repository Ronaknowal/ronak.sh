import { useId } from 'react';
import { line, tone } from '../anatomy/palette.js';
import { smooth } from '../anatomy/geom.js';

/* Instruments of a head-fixed mouse rig, drawn in the drawing's units (inside <Units>) for the
 * lesson Internally Generated States: a monitor seen at an angle with a drifting grating, a
 * two-photon microscope objective, a small video camera and a running wheel.  Each is a
 * schematic of the real object; sizes are not to scale with the mouse. */

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

/** A monitor turned towards the right, its face a parallelogram from (x, top) to (x + w, bottom);
 *  `stripes` oblique bars of a grating on it; a stand down to `foot`. */
export function Monitor({ x, top, w = 14, h = 54, skew = 5, foot, stripes = 7, stripe = tone.pale, frame = tone.outline }) {
  const tl = [x, top], tr = [x + w, top + skew], br = [x + w, top + h - skew], bl = [x, top + h];
  const inset = 1.6, lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const s = [[tl[0] + inset, tl[1] + inset * 1.4], [tr[0] - inset, tr[1] + inset * 1.4], [br[0] - inset, br[1] - inset * 1.4], [bl[0] + inset, bl[1] - inset * 1.4]];
  // oblique bars: each from the left edge to the right edge, offset down the face
  const bars = [];
  for (let i = 0; i < stripes; i += 1) {
    const t0 = (i + 0.15) / stripes, t1 = (i + 0.55) / stripes;
    const a = lerp(s[0], s[3], Math.min(1, t0 + 0.12)), b = lerp(s[1], s[2], Math.max(0, t0 - 0.12)), c = lerp(s[1], s[2], Math.max(0, t1 - 0.12)), d = lerp(s[0], s[3], Math.min(1, t1 + 0.12));
    bars.push(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}L${d[0]} ${d[1]}Z`);
  }
  const mid = [x + w * 0.45, top + h - skew * 0.4], clip = useId().replace(/:/g, '');
  return <g>
    <path d={`M${mid[0] - 1.2} ${mid[1]}V${foot}h2.4V${mid[1]}Z`} fill={tone.bone} stroke={frame} {...line(0.7)} />
    <path d={`M${mid[0] - 6} ${foot}h12v1.8h-12Z`} fill={tone.bone} stroke={frame} {...line(0.7)} />
    <path d={`M${tl[0] - 1.6} ${tl[1] - 1.6}L${tr[0] + 0.6} ${tr[1] - 1}L${br[0] + 0.6} ${br[1] + 1}L${bl[0] - 1.6} ${bl[1] + 1.6}Z`} fill={tone.bone} stroke={frame} {...line(0.9)} />
    <path d={`M${s.map(p => p.join(' ')).join('L')}Z`} fill={tone.fluid} stroke="none" />
    <clipPath id={clip}><path d={`M${s.map(p => p.join(' ')).join('L')}Z`} /></clipPath>
    <path d={bars.join('')} clipPath={`url(#${clip})`} fill={stripe} fillOpacity={0.55} stroke="none" />
  </g>;
}

/** A microscope objective pointing down, its front lens at (x, tip): a barrel with a knurled ring,
 *  a cone tapering to the front lens, and the thread that screws it to the microscope above. */
export function Objective({ x, tip, colour = tone.outline }) {
  const b = tip - 34, cone = tip - 12;
  return <g>
    <path d={`M${x - 4} ${b - 8}h8v8h-8Z`} fill={tone.bone} stroke={colour} {...line(0.8)} />
    {[b - 6, b - 4, b - 2].map(y => <path key={y} d={`M${x - 4} ${y}h8`} fill="none" stroke={tone.dim} {...line(0.6)} />)}
    <path d={`M${x - 7} ${b}h14v${cone - b}h-14Z`} fill={tone.white} stroke={colour} {...line(0.9)} />
    <path d={`M${x - 7} ${b + 5}h14M${x - 7} ${b + 8}h14`} fill="none" stroke={colour} {...line(0.6)} />
    {[-5, -3, -1, 1, 3, 5].map(d => <path key={d} d={`M${x + d} ${b + 5}v3`} fill="none" stroke={tone.faint} {...line(0.5)} />)}
    <path d={`M${x - 7} ${cone}L${x - 3} ${tip}h6L${x + 7} ${cone}Z`} fill={tone.white} stroke={colour} {...line(0.9)} />
    <path d={`M${x - 2.4} ${tip - 0.4}h4.8`} fill="none" stroke={tone.ink} {...line(1.2)} />
  </g>;
}

/** A small machine-vision camera whose lens front is at (x, y), looking along `angle` degrees
 *  (0 = to the right, y down): body behind, lens barrel in front. */
export function Camera({ x, y, angle = 0, colour = tone.outline }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d="M-17 -4.6h11v9.2h-11Z" fill={tone.bone} stroke={colour} {...line(0.9)} />
    <path d="M-6 -3.2h5.4v6.4h-5.4Z" fill={tone.white} stroke={colour} {...line(0.8)} />
    <path d="M-4.4 -3.2v6.4M-2.8 -3.2v6.4" fill="none" stroke={tone.dim} {...line(0.5)} />
    <path d={smooth([[-0.6, -3.2], [0.4, 0], [-0.6, 3.2]])} fill="none" stroke={tone.ink} {...line(1)} />
    <path d="M-17 1.8h-2.6" fill="none" stroke={colour} {...line(0.9)} />
  </g>;
}

/** A running wheel seen side on (its axle points at the reader): a disc with a tread rim, spokes
 *  and a hub at (x, y), radius r, on a stand down to `floor`. */
export function Wheel({ x, y, r, floor, colour = tone.outline }) {
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 + 10) * Math.PI / 180;
    return `M${x + 3.2 * Math.cos(a)} ${y + 3.2 * Math.sin(a)}L${x + (r - 3.4) * Math.cos(a)} ${y + (r - 3.4) * Math.sin(a)}`;
  }).join('');
  return <g>
    <path d={`M${x - 1.4} ${y}L${x - 9} ${floor}h-5M${x + 1.4} ${y}L${x + 9} ${floor}h5`} fill="none" stroke={colour} {...line(1.2)} />
    <path d={ring(x, y, r)} fill={tone.bone} stroke={colour} {...line(1.1)} />
    <path d={ring(x, y, r - 3)} fill={tone.tissue} stroke={tone.faint} {...line(0.7)} />
    <path d={spokes} fill="none" stroke={tone.faint} {...line(0.9)} />
    <path d={ring(x, y, 3.2)} fill={tone.white} stroke={colour} {...line(0.8)} />
    <path d={ring(x, y, 1)} fill={tone.outline} stroke="none" />
  </g>;
}
