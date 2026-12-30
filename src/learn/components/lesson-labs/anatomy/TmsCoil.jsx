import { ellipse, place, poly, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* A figure-of-eight coil for transcranial magnetic stimulation (TMS), the paddle held against the
 * scalp, seen obliquely from above so that both windings show.  Frame: the junction of the two
 * windings on the coil's underside (the point over which the induced current in the brain is
 * strongest) at (0, 0); the two windings lie side by side along x, each `r` units in outer radius
 * (default 10), drawn as ellipses squashed by `squash` (default 0.42: the paddle is seen at a slant);
 * the plastic casing round them is `thick` units deep (default 2.6), its underside on y = 0 at the
 * junction; the handle leaves the casing at the junction's far edge and runs `handle` units
 * (default 20) along the angle `handleAngle` (degrees, y down; default −60: up and to the right).
 * Inside the casing each winding is drawn as `turns` concentric loops (default 4) of the copper coil.
 * `current` draws two arrows on the windings, opposite senses on the two sides, so that the currents
 * add along the junction (the reason for the figure-of-eight shape).
 * Rotate the whole coil with `at.rotate` so that its underside lies along the scalp.
 * Landmarks (tmsCoilPoint): centre (the junction, underside), loopLeft, loopRight (the middles of the
 * two windings), handle (the end of the handle), top (the casing's upper face over the junction).
 * Scale: a clinical coil's windings are each about 7 cm across; one unit is about 3.5 mm at the default
 * size.  Turns are fewer than in a real coil (about ten per side). */

const D = Math.PI / 180;

/** Landmarks of the coil, in the frame of the drawing that placed it. */
export function tmsCoilPoint(name, at, { r = 10, squash = 0.42, thick = 2.6, handle = 20, handleAngle = -60 } = {}) {
  const ry = r * squash, hx = Math.cos(handleAngle * D) * handle, hy = Math.sin(handleAngle * D) * handle;
  const local = { centre: [0, 0], loopLeft: [-r, -thick], loopRight: [r, -thick], top: [0, -thick], handle: [hx, -thick - ry * 0.6 + hy] }[name];
  return place(local ?? [0, 0], at);
}

export function TmsCoil({ at, r = 10, squash = 0.42, thick = 2.6, handle = 20, handleAngle = -60, turns = 4, current = false, casing = tone.grey, windingColour = tone.muscleLine, currentColour = tone.ink, stroke = tone.outline }) {
  const ry = r * squash, top = -thick;
  // the casing: the outline of the two windings joined at a waist, top face and the side below it
  const face = side => ellipse(side * r, top, r * 1.08, ry * 1.12, 0, 360, 40);
  const lower = side => ellipse(side * r, 0, r * 1.08, ry * 1.12, 0, 180, 20);
  const hx = Math.cos(handleAngle * D) * handle, hy = Math.sin(handleAngle * D) * handle;
  const h0 = [0, top - ry * 0.6], h1 = [hx, top - ry * 0.6 + hy];
  const n = [-Math.sin(handleAngle * D), Math.cos(handleAngle * D)], w = Math.max(1.6, r * 0.2);
  const handlePath = poly([[h0[0] + n[0] * w, h0[1] + n[1] * w], [h1[0] + n[0] * w * 0.85, h1[1] + n[1] * w * 0.85], [h1[0] - n[0] * w * 0.85, h1[1] - n[1] * w * 0.85], [h0[0] - n[0] * w, h0[1] - n[1] * w]], true);
  const arrow = side => {
    // a short arc along the outer turn beside the junction, with its head: clockwise on the left winding,
    // anticlockwise on the right, so that both run the same way where the windings meet
    const a0 = side < 0 ? -40 : 220, a1 = side < 0 ? 40 : 140;
    const pts = ellipse(side * r, top, r * 0.82, ry * 0.82, a0, a1, 10);
    const [x2, y2] = pts[pts.length - 1], [x1, y1] = pts[pts.length - 2], t = Math.atan2(y2 - y1, x2 - x1), k = 2.2;
    const head = [[x2, y2], [x2 - k * Math.cos(t) - 0.6 * k * Math.sin(t), y2 - k * Math.sin(t) + 0.6 * k * Math.cos(t)], [x2 - k * Math.cos(t) + 0.6 * k * Math.sin(t), y2 - k * Math.sin(t) - 0.6 * k * Math.cos(t)]];
    return <g key={`i${side}`}><path d={smooth(pts)} fill="none" stroke={currentColour} {...line(1.3)} /><path d={poly(head, true)} fill={currentColour} stroke="none" /></g>;
  };
  return <g transform={transform(at)}>
    {/* the handle, behind the paddle */}
    <path d={handlePath} fill={casing} stroke={stroke} {...line(0.9)} />
    <path d={smooth(ellipse(h1[0], h1[1], w * 0.85, w * 0.5, 0, 360, 16, handleAngle + 90), true)} fill={tone.bone} stroke={stroke} {...line(0.7)} />
    {/* the casing's side, then its upper face */}
    {[-1, 1].map(side => <path key={`s${side}`} d={`${poly(lower(side))}L${side * r - r * 1.08} ${top}${poly(ellipse(side * r, top, r * 1.08, ry * 1.12, 180, 0, 20)).replace(/^M/, 'L')}Z`} fill={casing} stroke={stroke} {...line(0.9)} />)}
    {[-1, 1].map(side => <path key={`f${side}`} d={smooth(face(side), true)} fill={casing} stroke={stroke} {...line(1)} />)}
    {/* the copper windings seen through the face */}
    {[-1, 1].map(side => Array.from({ length: turns }, (_, k) => {
      const q = 0.35 + 0.6 * k / Math.max(1, turns - 1);
      return <path key={`w${side}${k}`} d={smooth(ellipse(side * r, top, r * q * 0.95, ry * q * 0.95, 0, 360, 36), true)} fill="none" stroke={windingColour} {...line(0.8)} />;
    }))}
    {current && [arrow(-1), arrow(1)]}
  </g>;
}
