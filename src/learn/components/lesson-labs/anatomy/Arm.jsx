import { Hand, handPoints } from './Hand.jsx';
import { tube } from './geom.js';
import { line, tone } from './palette.js';

/* An arm from the shoulder to the hand, drawn between three joints given in the frame of the
 * drawing: shoulder, elbow and wrist.  Widths follow the segment lengths in an adult's
 * proportions: the deltoid rounds the shoulder, the biceps swells the front of the upper arm
 * and the triceps its back, the forearm is widest just below the elbow and narrows to the
 * wrist.  `front` = 1 if the front of the arm (biceps side) is on the left of the direction
 * shoulder → elbow, −1 if on the right.  The hand (see Hand.jsx) continues the forearm. */

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Placement of the hand for an arm: at the wrist, along the forearm. */
export const handAt = ({ elbow, wrist, handScale }) => ({ x: wrist[0], y: wrist[1], rotate: angle(elbow, wrist) + 90, scale: handScale ?? len(elbow, wrist) / 62 });
export const armHandPoints = (arm, hand = {}) => handPoints(handAt(arm), hand);

export function Arm({ shoulder, elbow, wrist, front = 1, handScale, hand = {}, fill = tone.skin, stroke = tone.outline, children }) {
  const lu = len(shoulder, elbow), lf = len(elbow, wrist);
  const up = [lerp(shoulder, elbow, -0.08), shoulder, lerp(shoulder, elbow, 0.3), lerp(shoulder, elbow, 0.62), elbow];
  // half-widths on the front (biceps) and back (triceps) sides
  const uf = [0.15, 0.17, 0.155, 0.15, 0.115].map(k => k * lu), ub = [0.16, 0.19, 0.16, 0.14, 0.13].map(k => k * lu);
  const fore = [lerp(elbow, wrist, -0.06), lerp(elbow, wrist, 0.22), lerp(elbow, wrist, 0.6), wrist, lerp(elbow, wrist, 1.06)];
  const ff = [0.13, 0.155, 0.12, 0.085, 0.085].map(k => k * lf), fb = [0.13, 0.15, 0.11, 0.08, 0.08].map(k => k * lf);
  const [l1, r1] = front > 0 ? [uf, ub] : [ub, uf];
  const props = { fill, stroke, ...line(1.05) };
  return <g>
    <path d={tube(up, l1, r1, { capStart: true })} {...props} />
    <path d={tube(fore, ff, fb, { capStart: true, capEnd: false })} {...props} />
    <Hand at={handAt({ elbow, wrist, handScale })} {...hand} />
    {children}
  </g>;
}
