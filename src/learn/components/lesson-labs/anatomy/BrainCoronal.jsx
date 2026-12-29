import { offset, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* The head cut across from ear to ear (a coronal section) at the level of the thalamus.
 * Frame: millimetres of an adult brain, the midline at x = 0, the top of the brain at y = 0, the
 * hemispheres 140 wide and the temporal lobes reaching y ≈ 100.  Drawn: scalp and skull; the folded
 * cortex (grey) over the white matter; the longitudinal fissure between the hemispheres; the lateral
 * fissure and insula on each side; the corpus callosum; the lateral ventricles and the narrow third
 * ventricle; the thalamus; the caudate, putamen and globus pallidus; the internal capsule; a small
 * nucleus below the thalamus (where the subthalamic nucleus lies); the temporal lobes and the
 * midbrain.  Shapes are simplified from an atlas section; the folding pattern is schematic.
 * `target` colours the small nucleus; `burr` opens the skull at an x position for a lead. */

const half = [
  [0, 3], [-6, 0.6], [-16, 0], [-28, 2.4], [-40, 7.6], [-51, 15.4], [-60, 25.6], [-66.5, 37], [-69.6, 49], [-68.4, 58],
  [-66, 62.6], [-67.6, 68], [-67.2, 77], [-63.4, 86.6], [-56, 94.4], [-45.6, 99], [-35.4, 99.4], [-27.8, 95], [-23, 88.6], [-16, 86], [-10, 92], [-8.6, 104],
];
// sulci: short inward folds at points of the outline (index into the sampled outline, depth in mm)
const SULCI = [[0.05, 7], [0.11, 9], [0.17, 8], [0.23, 9], [0.29, 8], [0.35, 7], [0.41, 6.5], [0.52, 8], [0.6, 7], [0.68, 6], [0.76, 5]];
const mirror = pts => pts.map(([x, y]) => [-x, y]);

const sampleOutline = () => {
  const pts = half;
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = seg.reduce((a, b) => a + b, 0);
  return { at: t => { let d = t * total; for (let i = 0; i < seg.length; i += 1) { if (d <= seg[i]) { const k = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, i]; } d -= seg[i]; } return [...pts[pts.length - 1], seg.length - 1]; } };
};
const centre = [0, 52];
const inward = (p, d) => { const dx = centre[0] - p[0], dy = centre[1] - p[1], n = Math.hypot(dx, dy); return [p[0] + d * dx / n, p[1] + d * dy / n]; };

const S = sampleOutline();
// a sulcus: the surface folds inwards, so a closed cleft runs into the white matter with grey
// matter on both sides of it; drawn as a grey band around a line, ending in a rounded fundus
const sulci = SULCI.map(([t, depth]) => { const p = S.at(t), d = depth * 1.15; return [inward(p, -0.4), inward(p, d * 0.5), inward(p, d)]; });
const greyInner = Array.from({ length: 60 }, (_, i) => inward(S.at(i / 59), 3.6));

const ventricle = [[-1.6, 27], [-7, 25.6], [-14, 27.4], [-17.6, 31.4], [-14.6, 33.2], [-8, 32], [-2.2, 34]];
const callosum = [[0, 19.6], [-12, 20.2], [-24, 23.4], [-30, 27.6], [-27, 28.6], [-14, 25], [0, 24.4]];
const thalamus = [[-1.6, 36], [-8, 34.4], [-15.6, 37.4], [-18, 45], [-14.6, 52.6], [-7, 54], [-2, 50]];
const caudate = [[-15, 31.6], [-19.4, 29.2], [-21.4, 32.6], [-18.6, 35.6]];
const putamen = [[-25.6, 34], [-31, 37], [-33.4, 47], [-31.4, 57], [-26.4, 58], [-23.4, 48]];
const pallidus = [[-23.2, 40.6], [-25.4, 47.6], [-23.6, 55], [-19.6, 51.6], [-19.8, 45]];
const insula = [[-34.6, 38], [-39.6, 44], [-40.4, 51], [-38, 58.6]];
const sylvian = [[-67, 63.6], [-58, 61.6], [-48, 60], [-40.6, 58.4]];
const capsule = [[-17.8, 28.6], [-20.8, 30.4], [-21.4, 40], [-19.8, 51], [-16.8, 60], [-14.2, 58.4], [-16.2, 50], [-17.8, 40], [-17.4, 31.4]];
const stn = [[-8.6, 58.8], [-12, 56.8], [-15.4, 57.4], [-13.8, 60.2], [-10, 61]];
const hippocampus = [[-24, 80], [-28.6, 76.6], [-33, 78.6], [-30, 82.6]];
const temporalHorn = [[-27.4, 74], [-32, 72], [-35, 74.4], [-31, 76]];

/** The outline of a named small structure (only 'stn' so far), in the frame of the drawing. */
export function coronalShape(name, at, side = 1) {
  const pts = { stn }[name];
  return pts.map(([x, y]) => place([side > 0 ? -x : x, y], at));
}

/** Points by name (right side of the picture is the person's left; `side` = 1 for x > 0). */
export function coronalPoint(name, at, side = 1) {
  const local = { stn: [12, 59], thalamus: [10, 44], top: [0, 0], vertex: [0, -9], callosum: [0, 22], third: [0, 46], putamen: [29, 46], skullTop: [0, -6] }[name];
  return place([local[0] * side, local[1]], at);
}

export function BrainCoronal({ at, target, targetSide = 1, targetOpacity = 0.6, burr }) {
  const both = pts => [...pts, ...mirror(pts).slice().reverse()];
  // the folded surface: gyri bulge between the sulci, which notch inwards
  const bumpy = Array.from({ length: 140 }, (_, i) => {
    const t = i / 139, p = S.at(t), near = Math.min(...SULCI.map(([u]) => Math.abs(u - t)));
    return inward(p, near < 0.012 ? 2.2 * (1 - near / 0.012) : -0.6 * Math.sin(Math.PI * Math.min(1, near / 0.03)));
  });
  const outline = both(bumpy.slice(0, -4));
  const sym = (pts, props, key) => [<path key={`${key}l`} d={smooth(pts, true)} {...props} />, <path key={`${key}r`} d={smooth(mirror(pts), true)} {...props} />];
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.8) };
  // scalp and skull: two rounded bands around the brain, open at the bottom for the neck
  const smoothHalf = half.slice(0, 13).filter((_, i) => i !== 10);
  // an arc over the top from the left bottom to the right bottom, d outside the brain
  const arc = d => { const left = offset(smoothHalf, -d).map(([x, y], i) => [i === 0 ? 0 : x, y]); return [...left.slice().reverse(), ...mirror(left).slice(1)]; };
  const skullBand = `${smooth(arc(7))}${smooth(arc(2.2).reverse()).replace(/^M/, 'L')}Z`;
  const scalp = [...arc(11.5), [62, 96], [48, 110], [26, 117], [-26, 117], [-48, 110], [-62, 96]];
  const burrGap = burr === undefined ? null : burr;
  return <g transform={transform(at)}>
    <path d={smooth(scalp, true)} fill={tone.skin} stroke={tone.outline} {...line(1)} />
    <path d={skullBand} fill={tone.bone} stroke={tone.boneLine} {...line(0.8)} />
    {burrGap !== null && <path d={`M${burrGap - 2.4} -7.6L${burrGap + 2.4} -7.6L${burrGap + 2.4} -1.6L${burrGap - 2.4} -1.6Z`} fill={tone.skin} stroke={tone.boneLine} {...line(0.6)} />}
    <path d={smooth(outline, true)} fill={tone.grey} stroke={tone.outline} {...line(1)} />
    <path d={smooth(both(greyInner.slice(0, -2)), true)} fill={tone.white} stroke={tone.faint} {...line(0.7)} />
    {[...sulci, ...sulci.map(mirror)].map((p, i) => <path key={`g${i}`} d={tube(p, [2.9, 2.6, 2.3])} fill={tone.grey} stroke="none" />)}
    {[...sulci, ...sulci.map(mirror)].map((p, i) => <path key={`s${i}`} d={smooth(p.slice(0, 2).concat([[p[1][0] + (p[2][0] - p[1][0]) * 0.85, p[1][1] + (p[2][1] - p[1][1]) * 0.85]]))} fill="none" stroke={tone.outline} {...line(0.8)} />)}
    <path d="M0 2L0 19" fill="none" stroke={tone.outline} {...line(0.9)} />
    {sym(sylvian, { fill: 'none', stroke: tone.outline, ...line(0.9) }, 'syl')}
    {sym(insula, thin, 'ins')}
    <path d={smooth(both(callosum), true)} fill={tone.white} stroke={tone.faint} {...line(0.7)} />
    {sym(ventricle, { fill: tone.fluid, stroke: tone.faint, ...line(0.8) }, 'v')}
    {sym(temporalHorn, { fill: tone.fluid, stroke: tone.faint, ...line(0.7) }, 'th')}
    {sym(hippocampus, { fill: tone.grey, stroke: tone.faint, ...line(0.7) }, 'hip')}
    {sym(capsule, { fill: tone.tract, stroke: 'none' }, 'ic')}
    {sym(caudate, { fill: tone.grey, stroke: tone.faint, ...line(0.7) }, 'cd')}
    {sym(putamen, { fill: tone.grey, stroke: tone.faint, ...line(0.7) }, 'pu')}
    {sym(pallidus, { fill: tone.tissue, stroke: tone.faint, ...line(0.7) }, 'gp')}
    {sym(thalamus, { fill: tone.grey, stroke: tone.faint, ...line(0.7) }, 'tha')}
    <path d="M-1 36L-0.8 56L0.8 56L1 36Z" fill={tone.fluid} stroke={tone.faint} {...line(0.6)} />
    {sym(stn, { fill: tone.grey, stroke: tone.faint, ...line(0.7) }, 'stn')}
    {target && <path d={smooth((targetSide > 0 ? mirror(stn) : stn), true)} fill={target} fillOpacity={targetOpacity} stroke={target} {...line(1)} />}
  </g>;
}
