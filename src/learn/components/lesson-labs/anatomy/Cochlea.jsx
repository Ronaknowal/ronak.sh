import { place, poly, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* The cochlea seen down its axis (the view of an X-ray of an implanted ear): a tube coiled about
 * two and a half turns, wide at the base and narrowing towards the apex at the centre.  Frame: the
 * axis (modiolus) at (0, 0); the middle of the tube starts at radius 40 at the base (angle 0, to the
 * right, y down) and winds clockwise inwards to radius about 9 at the apex.  The partition that
 * divides the tube along its length (the basilar membrane, which sorts sound by frequency) is drawn
 * as a line down its middle; the scala tympani is the outer half.  Proportions are schematic. */

export const TURNS = 2.5;
const R0 = 40, R1 = 9;
const b = Math.log(R0 / R1) / (TURNS * 2 * Math.PI);
/** Centre line of the tube at fraction s along it (0 base, 1 apex), and its half-width. */
export function cochleaAt(s, offset = 0) {
  const th = s * TURNS * 2 * Math.PI, r = R0 * Math.exp(-b * th), w = 0.17 * r;
  const rr = r + offset * w;
  return [rr * Math.cos(th), rr * Math.sin(th)];
}
export const cochleaWidth = s => 0.17 * R0 * Math.exp(-b * s * TURNS * 2 * Math.PI);
export const cochleaPoint = (s, at, offset = 0) => place(cochleaAt(s, offset), at);

const curve = (from, to, offset, n = 120) => Array.from({ length: n + 1 }, (_, i) => cochleaAt(from + (to - from) * i / n, offset));

/** `array`: fraction of the length the electrode array reaches (from the base); `contacts`: how many
 *  contacts it carries; `active`: index of a contact to mark, with `activeColour`. */
export function Cochlea({ at, array = 0, contacts = 0, active = -1, activeColour = tone.ink, arrayColour = tone.pale, fill = tone.fluid, wall = tone.bone }) {
  const outer = curve(0, 1, 1), inner = curve(0, 1, -1), wa = cochleaWidth(1), w0 = cochleaWidth(0);
  // the tube: outer wall, a round end at the apex (the helicotrema), inner wall back, a round end at the base
  const tubeD = `${poly(outer)}A${wa.toFixed(2)} ${wa.toFixed(2)} 0 0 1 ${inner[inner.length - 1].map(v => v.toFixed(2)).join(' ')}${poly(inner.slice().reverse()).replace(/^M/, 'L')}A${w0.toFixed(2)} ${w0.toFixed(2)} 0 0 1 ${outer[0].map(v => v.toFixed(2)).join(' ')}Z`;
  // the bony shell around the coil: the outside of the first turn, a little out, closed across the base
  const first = curve(0, 1 / TURNS, 1.5, 90), r2 = Math.hypot(...first[first.length - 1]);
  const shell = smooth([...first.filter((_, i) => i % 6 === 0), [r2, -w0 * 0.6], [R0 - 1.2 * w0, -w0 * 1.5], [R0, -w0 * 2.3], [R0 + 1.3 * w0, -w0 * 1.3]], true);
  const arr = array > 0 ? curve(0, array, 0.5, 80) : [];
  const lead = array > 0 ? [cochleaAt(0, 0.5), [R0 + 0.5 * w0 + 4, -9], [R0 + 18, -22]] : [];
  const marks = Array.from({ length: contacts }, (_, i) => cochleaAt(array * (0.08 + 0.9 * i / Math.max(1, contacts - 1)), 0.5));
  return <g transform={transform(at)}>
    <path d={shell} fill={wall} stroke={tone.boneLine} {...line(0.8)} />
    <path d={tubeD} fill={fill} stroke={tone.outline} {...line(1)} />
    <path d={poly(curve(0, 0.985, 0))} fill="none" stroke={tone.faint} {...line(0.8)} />
    {array > 0 && <g>
      <path d={smooth(lead)} fill="none" stroke={arrayColour} {...line(2)} />
      <path d={poly(arr)} fill="none" stroke={arrayColour} {...line(2)} />
      {marks.map(([x, y], i) => <path key={i} d={`M${(x + 1.5).toFixed(2)} ${y.toFixed(2)}a1.5 1.5 0 1 0 -3 0a1.5 1.5 0 1 0 3 0`} fill={i === active ? activeColour : tone.fluid} stroke={i === active ? activeColour : arrayColour} {...line(1)} />)}
    </g>}
  </g>;
}
export const contactPoint = (i, contacts, array, at) => place(cochleaAt(array * (0.08 + 0.9 * i / Math.max(1, contacts - 1)), 0.5), at);
