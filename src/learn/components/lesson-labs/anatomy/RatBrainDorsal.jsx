import { useId } from 'react';
import { ellipse, place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* The rat brain seen from above (dorsal view), rostral end up.  Frame: 4 units per millimetre,
 * origin at bregma, the midline on x = 0, the animal's right on +x; y = −4 × AP, so anterior
 * (positive AP) is up.  `ratStereo(ap, ml, at)` turns stereotaxic coordinates (mm from bregma;
 * ML positive to the right) into a point of the drawing.
 * Landmarks: the two olfactory bulbs (tips at about AP +9), the smooth (lissencephalic)
 * cerebral hemispheres either side of the longitudinal fissure, from the frontal pole (AP +6)
 * to the occipital poles (AP ≈ −9.8); the inferior colliculi showing between cortex and
 * cerebellum; the cerebellum with its midline vermis, two hemispheres and the paraflocculi at
 * the sides; the medulla leaving at the bottom (cut at AP ≈ −16.6).  `marks` draws bregma and
 * lambda (skull landmarks, here at AP 0 and AP −8.5) as small crosses.
 * `areas` = { m1, s1, barrel, v1: colour } tints approximate cortical areas on the dorsal surface
 * (`outlines` draws all four faintly); `hippocampus` draws the outline of the hippocampus under
 * the cortex, dashed.  Area borders and lambda's position are approximate, after Paxinos &
 * Watson's atlas (adult rat, about 300 g); bregma to lambda varies with strain and age.
 * Landmarks (ratBrainPoint): bregma, lambda, midline, bulb, frontalPole, m1, s1, barrel, v1,
 * hippocampus, colliculus, vermis, cerebellum, paraflocculus, medulla, lateral (widest point of
 * the cortex).  Points for the left side: pass { side: -1 }. */

const S = (ml, ap) => [ml * 4, -ap * 4];
const LAMBDA = -8.5;

// right hemisphere, from the frontal pole round the lateral edge to the occipital pole and back up the midline
const HEMI = [[0.3, 6.0], [1.3, 6.2], [2.6, 5.6], [3.8, 4.4], [4.9, 2.6], [5.8, 0.4], [6.5, -2], [7.0, -4.4], [7.1, -6.4], [6.7, -8.0], [5.7, -9.2], [4.2, -9.8], [2.6, -9.7], [1.3, -9.2], [0.3, -8.7], [0.25, -6], [0.25, -2], [0.25, 2]].map(([m, a]) => S(m, a));
const CBL = [[1.5, -10.5], [3.4, -10.3], [4.8, -11.1], [5.25, -12.6], [4.7, -14.0], [3.1, -14.8], [1.5, -14.7]].map(([m, a]) => S(m, a));
const VERMIS = [[0, -10.1], [1.2, -10.2], [1.75, -11.2], [1.8, -13], [1.6, -14.4], [0.9, -15], [0, -15.05]].map(([m, a]) => S(m, a));
const MEDULLA = [[1.7, -14.2], [2.3, -14.8], [2.2, -15.8], [1.85, -16.6]].map(([m, a]) => S(m, a));
const AREAS = {
  m1: [[1.4, 4.6], [2.6, 4.4], [3.5, 2.5], [3.6, 0], [3.4, -2.2], [2.2, -2.2], [1.4, 0], [1.2, 2.5]],
  s1: [[3.7, 2.2], [4.8, 1.8], [5.9, 0], [6.5, -2.2], [6.6, -4.2], [5.0, -4.3], [3.8, -3.2], [3.7, -1]],
  barrel: [[4.7, -1.3], [5.9, -1.4], [6.5, -2.4], [6.4, -3.6], [5.3, -3.8], [4.6, -3.0]],
  v1: [[2.4, -5.4], [4.0, -5.2], [5.2, -6.2], [5.3, -7.6], [4.6, -8.8], [3.2, -9.0], [2.3, -8.2], [2.2, -6.6]],
  hippocampus: [[1.2, -1.8], [2.6, -2.2], [4.0, -3.2], [5.0, -4.6], [5.6, -6.2], [5.2, -7.0], [3.6, -6.6], [2.2, -5.6], [1.0, -4.0]],
};
const centre = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

const LOCAL = {
  bregma: [0, 0], lambda: S(0, LAMBDA), midline: S(0, -2), bulb: S(1.25, 8), frontalPole: S(1.2, 6.1),
  m1: S(2.4, 1.2), s1: S(5.1, -0.4), barrel: S(5.6, -2.6), v1: S(3.8, -7.2), hippocampus: S(3.4, -4.4),
  colliculus: S(1.15, -10), vermis: S(0, -12.5), cerebellum: S(3.4, -12.5), paraflocculus: S(5.95, -12.3), medulla: S(0, -16.2), lateral: S(7.1, -6.4),
};

export const ratStereo = (ap, ml, at) => place(S(ml, ap), at);
export function ratBrainPoint(name, at, { side = 1 } = {}) {
  const p = LOCAL[name];
  return place([p[0] * side, p[1]], at);
}

const mirror = pts => pts.map(([x, y]) => [-x, y]);

export function RatBrainDorsal({ at, areas = {}, areaOpacity = 0.35, outlines = false, hippocampus = false, marks = false,
  fill = tone.grey, stroke = tone.outline, markColour = tone.ink }) {
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.7) };
  const clip = useId().replace(/:/g, '');
  const both = draw => [1, -1].map(side => <g key={side} transform={side < 0 ? 'scale(-1 1)' : undefined}>{draw(side)}</g>);
  const bulb = ellipse(5, -30.4, 4.6, 7.4, 0, 360, 28, -6);
  const folia = [];
  for (let ap = -10.8; ap > -14.6; ap -= 0.55) {
    const y = -ap * 4;
    folia.push(smooth([[0, y + 0.6], [3, y], [6.6, y + 0.3]]));
    folia.push(smooth([[7.6, y + 1.2], [12, y - 0.4], [17, y + 1.4], [20.4, y + 3.6]]));
  }
  return <g transform={transform(at)}>
    {/* medulla and cerebellum, then the hemispheres over their front edge */}
    <path d={smooth([...MEDULLA, ...mirror(MEDULLA).reverse()], true)} fill={tone.tissue} stroke={stroke} {...line(0.9)} />
    <path d={smooth([[0, 57], [0, 66]])} {...thin} />
    {both(() => <g>
      <path d={smooth(ellipse(23.8, 49.2, 3.6, 4.4, 0, 360, 20), true)} fill={tone.tissue} stroke={stroke} {...line(0.9)} />
      <path d={smooth(CBL, true)} fill={tone.tissue} stroke={stroke} {...line(0.9)} />
    </g>)}
    <path d={smooth([...VERMIS, ...mirror(VERMIS).reverse()], true)} fill={tone.tissue} stroke={stroke} {...line(0.9)} />
    <clipPath id={clip}><path d={smooth(CBL, true)} /><path d={smooth(mirror(CBL), true)} /><path d={smooth([...VERMIS, ...mirror(VERMIS).reverse()], true)} /></clipPath>
    <g clipPath={`url(#${clip})`}>{both(() => <path d={folia.join('')} fill="none" stroke={tone.dim} {...line(0.6)} />)}</g>
    {both(() => <path d={smooth(ellipse(4.6, 39.8, 4.4, 3.4, 0, 360, 20), true)} fill={tone.tissue} stroke={stroke} {...line(0.9)} />)}
    <path d={`M0.9 37.6a0.9 0.9 0 1 0 -1.8 0a0.9 0.9 0 1 0 1.8 0`} fill={tone.faint} stroke="none" />
    {both(() => <path d={smooth(bulb, true)} fill={tone.grey} stroke={stroke} {...line(0.9)} />)}
    {both(side => {
      const tint = key => areas[key] && <path key={key} d={smooth(AREAS[key].map(([m, a]) => S(m, a)), true)} fill={areas[key]} fillOpacity={areaOpacity} stroke={areas[key]} {...line(0.8)} />;
      return <g>
        <path d={smooth(HEMI, true, 0.9)} fill={fill} stroke={stroke} {...line(1)} />
        {/* the rhinal fissure just shows at the lateral edge */}
        <path d={smooth([S(5.3, 1.6), S(6.2, -1.2), S(6.75, -4.4), S(6.8, -6.6)])} fill="none" stroke={tone.dim} {...line(0.6)} />
        {outlines && Object.keys(AREAS).filter(k => k !== 'hippocampus').map(k => <path key={`o${k}`} d={smooth(AREAS[k].map(([m, a]) => S(m, a)), true)} fill="none" stroke={tone.faint} strokeDasharray="1.5 1.5" {...line(0.6)} />)}
        {['m1', 's1', 'v1', 'barrel'].map(tint)}
        {hippocampus && <path d={smooth(AREAS.hippocampus.map(([m, a]) => S(m, a)), true)} fill="none" stroke={tone.outline} strokeDasharray="2 1.6" {...line(0.8)} />}
      </g>;
    })}
    <path d={smooth([S(0, 6.1), S(0, -8.7)])} fill="none" stroke={tone.outline} {...line(0.9)} />
    {marks && [[0, 0], S(0, LAMBDA)].map(([x, y], i) => <path key={i} d={`M${x - 2.2} ${y}H${x + 2.2}M${x} ${y - 2.2}V${y + 2.2}`} fill="none" stroke={markColour} {...line(1.1)} />)}
  </g>;
}

export const RAT_AREAS = Object.fromEntries(Object.entries(AREAS).map(([k, v]) => [k, centre(v.map(([m, a]) => S(m, a)))]));
