import { useId } from 'react';
import { ellipse, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* The eye in its orbit seen from the side, the lateral wall of the orbit removed, as in a
 * textbook figure.  Frame: 1 unit = 1 mm; the centre of the eyeball at (0, 0), the eye looking
 * LEFT (−x; `flip` turns it to look right), up is −y.  Drawn: the bony roof and floor of the orbit
 * narrowing back to its apex (x ≈ 38), with the orbital fat; the eyeball (24 mm across): the
 * sclera, the clear cornea bulging in front, the iris with the pupil, the lens behind it held by
 * the ciliary body, the vitreous, and the retina lining the back (on the dark choroid) with the
 * fovea at the back pole and the optic disc, where the optic nerve leaves for the apex; the
 * muscles that turn the eye: superior and inferior rectus above and below, the lateral rectus on
 * the near side (drawn see-through, `lateral` false leaves it out) and the levator of the upper
 * lid above the superior rectus, all running back to a common ring at the apex; the upper and
 * lower eyelids with their lashes.
 * `gaze` (degrees, + up) turns the eyeball about its centre, as in a saccade; `muscleColour`
 * fills the muscles (for a drawing that discusses them), `nerveColour` the optic nerve,
 * `retinaColour` the retina.  `lids` false leaves out the lids.
 * Landmarks (eyePoint): centre, cornea (the front pole), pupil, lens, retina (the back pole, at the
 * fovea), disc (the optic disc), nerve (the optic nerve, midway), apex, superiorRectus,
 * inferiorRectus, lateralRectus (the middle of each belly), levator, rimTop, rimBottom (the orbital
 * rim), lidUpper, lidLower (the lid margins), canthus (the outer corner of the eye, where the lids
 * meet).  Points of the eyeball follow `gaze`.
 * Proportions after a standard atlas view (eyeball 24 mm, orbit about 45 mm deep); the muscles are
 * drawn as straight bands, the oblique muscles and the vessels are left out. */

const R = 12;
const rot = ([x, y], deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
/** A point on the eyeball's surface `deg` degrees from the front pole (+ upwards), radius r. */
const onGlobe = (deg, r = R) => [-r * Math.cos(deg * Math.PI / 180), -r * Math.sin(deg * Math.PI / 180)];

const APEX = [38, 0.6];
const ROOF = [[-11, -17.5], [-4, -17.4], [6, -16.4], [16, -13.6], [26, -9.2], [34, -4.2], [39.5, -1]];
const FLOOR = [[-12, 16.4], [-4, 16.6], [6, 15.6], [16, 12.6], [26, 8], [34, 4], [39.5, 1.6]];

function local(name, gaze) {
  const g = p => rot(p, -gaze);
  return {
    centre: [0, 0], cornea: g([-R - 2.4, 0]), pupil: g([-R - 0.6, 0]), lens: g([-R + 4.2, 0]), retina: g([R - 0.8, 0]), disc: g(onGlobe(176, R - 0.6)),
    nerve: [25, 0.6], apex: APEX, superiorRectus: [18, -10.6], inferiorRectus: [18, 10.2], lateralRectus: [15, 0.1], levator: [14, -14.4],
    rimTop: ROOF[0], rimBottom: FLOOR[0], lidUpper: [-15.2, -3.2], lidLower: [-14.6, 3.6], canthus: [-11.8, 0.3],
  }[name];
}
export const eyePoint = (name, at, { gaze = 0 } = {}) => place(local(name, gaze) ?? [0, 0], at);

export function Eye({ at, gaze = 0, lateral = true, lids = true, muscleColour, nerveColour, retinaColour, fill = tone.tissue, stroke = tone.outline }) {
  const uid = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.6) };
  const mFill = muscleColour ?? tone.muscle, mStroke = muscleColour ? muscleColour : tone.muscleLine, mOp = muscleColour ? 0.55 : 1;
  const globe = smooth(ellipse(0, 0, R, R, 0, 360, 48), true);
  // the cornea: a cap of a smaller sphere in front, meeting the sclera at the limbus (about ±50°)
  const cornea = smooth([onGlobe(-48), [-R - 1.2, -6.4], [-R - 2.4, 0], [-R - 1.2, 6.4], onGlobe(48)]);
  // retina: from the ora serrata (about 60° from the front) round the back, with the fovea's dip
  const ret = Array.from({ length: 31 }, (_, i) => { const a = 62 + i * (236 / 30), r = R - 1.1 - (Math.abs(a - 180) < 7 ? 0.55 * Math.cos((a - 180) / 7 * Math.PI / 2) : 0); return onGlobe(a, r); });
  const choroid = Array.from({ length: 31 }, (_, i) => onGlobe(60 + i * (240 / 30), R - 0.55));
  const lens = smooth([[-R + 4.2 - 2.1, 0], [-R + 4.2 - 1.6, -3.4], [-R + 4.2, -4.4], [-R + 4.2 + 2.4, -3.2], [-R + 4.2 + 3.2, 0], [-R + 4.2 + 2.4, 3.2], [-R + 4.2, 4.4], [-R + 4.2 - 1.6, 3.4]], true);
  // the muscles, from their insertions just in front of the equator to the apex
  const sup = tube([onGlobe(84, R + 0.4), onGlobe(104, R + 1.3), [10, -12.6], [20, -10.2], [31, -5.2], [37.5, -1]], [1.2, 2.3, 2.8, 2.7, 1.9, 0.9]);
  const inf = tube([onGlobe(-84, R + 0.4), onGlobe(-104, R + 1.3), [10, 12.6], [20, 10], [31, 5.4], [37.5, 2]], [1.2, 2.3, 2.8, 2.7, 1.9, 0.9]);
  const lev = tube([[-8, -15.4], [2, -16], [14, -14.4], [26, -9.8], [36, -3]], [0.9, 1.6, 1.8, 1.4, 0.7]);
  const lat = tube([[-2, -0.4], [5, -0.3], [15, 0.1], [27, 0.6], [37.5, 0.9]], [4.4, 4.5, 3.9, 2.8, 1.0]);
  const nerve = tube([onGlobe(176, R - 0.4), [17, 0.9], [26, 0.6], [37.5, 0.6]], [1.9, 1.9, 1.8, 1.6], [1.9, 1.9, 1.8, 1.6], { capEnd: false });
  const fibres = (pts, n) => Array.from({ length: n }, (_, k) => smooth(pts.map(([x, y], i) => [x, y + (k - (n - 1) / 2) * (i === 0 || i === pts.length - 1 ? 0.4 : 0.9)])));
  return <g transform={transform(at)}>
    <clipPath id={`orb-${uid}`}><path d={`${smooth([...ROOF, ...FLOOR.slice().reverse()], true)}`} /></clipPath>
    {/* orbital fat between the walls */}
    <path d={smooth([...ROOF, ...FLOOR.slice().reverse()], true)} fill={tone.fat} stroke="none" />
    {/* bony roof and floor, thickest at the rim */}
    <path d={smooth([[-12.6, -20.4], [-6, -20], [6, -18.9], [17, -15.8], [27, -11], [35, -5.8], [40.4, -2.2], ...ROOF.slice().reverse()], true)} fill={tone.bone} stroke={tone.boneLine} {...line(0.8)} />
    <path d={smooth([[-13.6, 19.4], [-6, 19.4], [6, 18.2], [17, 14.8], [27, 9.8], [35, 5.6], [40.4, 2.8], ...FLOOR.slice().reverse()], true)} fill={tone.bone} stroke={tone.boneLine} {...line(0.8)} />
    {/* the optic nerve and the muscles behind the eyeball */}
    <path d={nerve} fill={nerveColour ?? tone.white} stroke={nerveColour ?? stroke} {...line(0.8)} />
    <path d={lev} fill={mFill} fillOpacity={mOp} stroke={mStroke} {...line(0.7)} />
    <g clipPath={`url(#orb-${uid})`}>
      <path d={sup} fill={mFill} fillOpacity={mOp} stroke={mStroke} {...line(0.8)} />
      <path d={inf} fill={mFill} fillOpacity={mOp} stroke={mStroke} {...line(0.8)} />
    </g>
    {[...fibres([[8, -13.2], [20, -10.2], [31, -5.2]], 2), ...fibres([[8, 13.2], [20, 10], [31, 5.4]], 2)].map((d, i) => <path key={i} d={d} fill="none" stroke={mStroke} strokeOpacity={0.5} {...line(0.45)} />)}
    {/* the eyeball, turned by `gaze` */}
    <g transform={`rotate(${-gaze})`}>
      <path d={globe} fill={fill} stroke={stroke} {...line(1)} />
      <path d={smooth(choroid)} fill="none" stroke={tone.dim} {...line(1.4)} />
      <path d={smooth(ret)} fill="none" stroke={retinaColour ?? tone.faint} {...line(retinaColour ? 1.4 : 0.9)} />
      <path d={`${cornea}`} fill={tone.fluid} stroke={stroke} {...line(0.9)} />
      {/* iris (in section above and below the pupil) and the ciliary body holding the lens */}
      <path d={`M${-R + 1} -6.6L${-R + 1.3} -1.6M${-R + 1} 6.6L${-R + 1.3} 1.6`} fill="none" stroke={tone.outline} {...line(1.3)} />
      <path d={smooth([onGlobe(56, R - 0.4), [-R + 3.6, -6.4], [-R + 4.4, -4.8]])} fill="none" stroke={tone.muscleLine} {...line(1.1)} />
      <path d={smooth([onGlobe(-56, R - 0.4), [-R + 3.6, 6.4], [-R + 4.4, 4.8]])} fill="none" stroke={tone.muscleLine} {...line(1.1)} />
      <path d={lens} fill={tone.white} stroke={stroke} {...line(0.8)} />
      {/* the optic disc where the nerve leaves */}
      <path d={smooth([onGlobe(171, R - 1.2), onGlobe(176, R + 0.2), onGlobe(181, R - 1.2)])} fill="none" stroke={tone.outline} {...line(0.8)} />
    </g>
    {/* the lateral rectus on the near side, see-through so the nerve shows */}
    {lateral && <g>
      <path d={lat} fill={mFill} fillOpacity={muscleColour ? 0.4 : 0.6} stroke={mStroke} {...line(0.8)} />
      {fibres([[1, -0.4], [15, 0.1], [28, 0.6]], 4).map((d, i) => <path key={i} d={d} fill="none" stroke={mStroke} strokeOpacity={0.45} {...line(0.45)} />)}
    </g>}
    {/* the common tendinous ring at the apex */}
    <path d={smooth(ellipse(APEX[0], APEX[1], 1.6, 3.6, 0, 360, 16), true)} fill={tone.tissue} stroke={tone.faint} {...line(0.7)} />
    {/* eyelids */}
    {lids && <g>
      <path d={smooth([[-11, -18.6], [-13.4, -14], [-15.2, -8], [-15.4, -3.2], [-14, -2.6], [-13.6, -7.6], [-12.4, -13], [-10.2, -16.4]], true)} fill={tone.skin} stroke={stroke} {...line(0.9)} />
      <path d={smooth([[-12, 17.6], [-14, 12.6], [-14.8, 7.4], [-14.6, 3.6], [-13.3, 3.4], [-13.2, 7.4], [-12.2, 12.4], [-10.6, 15.6]], true)} fill={tone.skin} stroke={stroke} {...line(0.9)} />
      <path d="M-15.3 -3.4l-2.2 -0.6M-15.4 -4.6l-2.2 -1.2M-14.6 3.8l-2 0.7M-14.8 5l-1.9 1.3" {...thin} />
    </g>}
  </g>;
}
