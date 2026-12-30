import { ellipse, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* The brain of the fruit fly Drosophila, seen from the front (frontal view), and its central
 * complex's ellipsoid body enlarged.
 *  FlyBrain       Frame: the midline on x = 0, dorsal up; 1 unit ≈ 5 µm, so the brain is about
 *                 125 units (≈ 600 µm) across the optic lobes and 54 units tall.  The central
 *                 brain is a rind of cell bodies round neuropil, with the oesophageal foramen (the
 *                 hole the gut passes through) below its centre and the suboesophageal zone under
 *                 that.  Drawn in it: the two antennal lobes either side of the foramen, the
 *                 mushroom bodies (vertical α lobe, medial β lobe; the calyx lies at the back,
 *                 dashed), and on the midline the central complex: the ring-shaped ellipsoid body
 *                 in front, the fan-shaped body behind and above it, and the protocerebral bridge
 *                 at the back (dashed).  Each optic lobe, outside the central brain, holds from the
 *                 outside in the lamina (a thin shell under the eye), the medulla (the largest
 *                 neuropil), and the lobula with the lobula plate behind it (dashed).
 *                 `highlight` = { lamina, medulla, lobula, lobulaPlate, antennalLobe, mushroom,
 *                 centralComplex, ellipsoid: colour } tints those neuropils on both sides;
 *                 `lamina: false` drops the lamina (it is often torn off in dissection).
 *  EllipsoidBody  the ellipsoid body face on: a ring of 16 wedges (`activity`: 16 values 0–1,
 *                 each wedge tinted by its value in `colour`), centred on (0, 0), outer radius
 *                 20, inner 8.  Wedge 0 is at the top, numbered clockwise.
 * Neuropils are spread a little apart and simplified; the lobula plate and calyx, which lie
 * behind the plane, are dashed.  After standard atlas views (Ito et al. 2014 nomenclature).
 * Landmarks (flyBrainPoint, right side by default; { side: -1 } for the left): midline, foramen,
 * sez, antennalLobe, mushroomAlpha (tip of the α lobe), mushroomBeta, calyx, ellipsoid,
 * fanShaped, bridge, centralBrain (a point in the right protocerebrum), cellRind (the rind at
 * the edge of the optic lobe), opticLobe, lamina, medulla, lobula, lobulaPlate, top, bottom.
 * wedgePoint(i, at, r) gives the middle of wedge i of an EllipsoidBody (r: 0–1 across the ring). */

const half = pts => [...pts, ...pts.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
const CB = half([[0, -22.2], [6, -25], [14, -27], [22, -24.6], [28.4, -18], [31.2, -9], [31.6, 3], [28.2, 11], [21, 17.6], [13, 22.6], [6, 25.6], [0, 26.6]]);
const LOBE = [[30, -10], [35, -17], [44, -21], [53, -20.2], [59.6, -14.4], [62.8, -4], [62.6, 6], [59.4, 14.6], [51.6, 20.4], [42, 20.6], [34.4, 16.4], [30, 9]];
const MEDULLA = [[41, -14], [46, -17.4], [52, -15.6], [55.2, -9], [56, 0], [55, 8.8], [51.6, 14.6], [46, 16.4], [41.6, 13.6], [40.6, 7], [42.2, 0], [40.6, -7]];
const LAMINA_OUT = [[54.6, -19.6], [59.6, -12.6], [61.2, 0], [59.6, 12.6], [54.6, 19.4]];
const LAMINA_IN = [[53.4, -17.6], [57.4, -11.4], [58.6, 0], [57.4, 11.4], [53.4, 17.4]];
const FB = [[-8.6, -10.4], [-6.4, -15.4], [0, -17], [6.4, -15.4], [8.6, -10.4], [0, -9]];

const LOCAL = {
  midline: [0, 0], foramen: [0, 9], sez: [0, 20], antennalLobe: [8.4, 5], mushroomAlpha: [12, -19.6], mushroomBeta: [4, -1.6], calyx: [17, -17],
  ellipsoid: [0, -6.6], fanShaped: [0, -13], bridge: [0, -21], centralBrain: [20, -10], cellRind: [33.4, 15.6], opticLobe: [47, 0],
  lamina: [59.8, 0], medulla: [48, 0], lobula: [34.6, 4], lobulaPlate: [37.4, -1], top: [0, -27], bottom: [0, 26.6],
};
export function flyBrainPoint(name, at, { side = 1 } = {}) {
  const p = LOCAL[name];
  return place([p[0] * side, p[1]], at);
}


export function FlyBrain({ at, highlight = {}, highlightOpacity = 0.55, lamina = true, fill = tone.tissue, neuropil = tone.grey, stroke = tone.outline }) {
  const np = key => (highlight[key] ? { fill: highlight[key], fillOpacity: highlightOpacity } : { fill: neuropil });
  const faint = { fill: 'none', stroke: tone.faint, ...line(0.7) };
  const side = s => <g key={s} transform={s < 0 ? 'scale(-1 1)' : undefined}>
    {/* optic lobe: rind, then neuropils from the back forwards */}
    <path d={smooth(LOBE, true)} fill={fill} stroke={stroke} {...line(0.9)} />
    <path d={smooth(ellipse(37.4, -1, 2.9, 10.6, 0, 360, 22), true)} {...np('lobulaPlate')} stroke={tone.faint} strokeDasharray="1.6 1.2" {...line(0.7)} />
    <path d={smooth(ellipse(34.6, 4, 3.6, 9.2, 0, 360, 22, -8), true)} {...np('lobula')} stroke={tone.faint} {...line(0.75)} />
    <path d={smooth(MEDULLA, true)} {...np('medulla')} stroke={tone.faint} {...line(0.75)} />
    {lamina && <path d={smooth([...LAMINA_OUT, ...LAMINA_IN.slice().reverse()], true)} {...np('lamina')} stroke={tone.faint} {...line(0.7)} />}
    {/* central brain neuropils of this side */}
    <path d={smooth(ellipse(17, -17, 4.2, 3, 0, 360, 18), true)} fill="none" stroke={tone.faint} strokeDasharray="1.4 1.2" {...line(0.6)} />
    <path d={smooth(ellipse(8.4, 5, 5, 4.6, 0, 360, 22), true)} {...np('antennalLobe')} stroke={tone.faint} {...line(0.7)} />
    {[[6.6, 3.4], [9.8, 3.2], [7.4, 6.6], [10.6, 6.4], [5.4, 5.6], [8.6, 8.6]].map(([x, y], i) => <path key={i} d={`M${x + 1.1} ${y}a1.1 1.1 0 1 0 -2.2 0a1.1 1.1 0 1 0 2.2 0`} fill="none" stroke={tone.dim} {...line(0.45)} />)}
    <path d={tube([[10.4, -1.6], [11.4, -10], [12, -19]], [1.15, 1.15, 1.25], [1.15, 1.15, 1.25])} {...np('mushroom')} stroke={tone.faint} {...line(0.7)} />
    <path d={tube([[10.4, -1.6], [6, -1.7], [1.8, -1.6]], [1.05, 1.05, 1.05])} {...np('mushroom')} stroke={tone.faint} {...line(0.7)} />
    <path d={smooth([[16.6, -14], [13.6, -6], [11.2, -2.2]])} fill="none" stroke={tone.faint} strokeDasharray="1.4 1.2" {...line(0.6)} />
  </g>;
  return <g transform={transform(at)}>
    <path d={smooth(CB, true, 0.9)} fill={fill} stroke={stroke} {...line(1)} />
    {/* the neuropil core of the central brain: a quiet inner outline */}
    <path d={smooth(half([[0, -19.6], [8, -21.6], [16, -22.6], [23, -19], [27.4, -10], [27.6, 2], [24.4, 9], [17, 14.6], [9, 18.6], [0, 20]]), true)} fill={neuropil} fillOpacity={0.55} stroke={tone.dim} {...line(0.6)} />
    {[1, -1].map(side)}
    {/* the central complex on the midline */}
    <path d={tube([[-9.2, -19.2], [-5, -21.2], [0, -21.8], [5, -21.2], [9.2, -19.2]], [0.9, 0.9, 0.9, 0.9, 0.9])} {...np('centralComplex')} stroke={tone.faint} strokeDasharray="1.4 1.2" {...line(0.6)} />
    <path d={smooth(FB, true, 0.8)} {...np('centralComplex')} stroke={tone.faint} {...line(0.7)} />
    <path d={`M4.6 -6.6a4.6 4.6 0 1 0 -9.2 0a4.6 4.6 0 1 0 9.2 0Z M1.9 -6.6a1.9 1.9 0 1 1 -3.8 0a1.9 1.9 0 1 1 3.8 0Z`} fillRule="evenodd" {...(highlight.ellipsoid ? np('ellipsoid') : np('centralComplex'))} stroke={tone.faint} {...line(0.7)} />
    <path d={smooth(ellipse(0, 9, 3.8, 5, 0, 360, 22), true)} fill={tone.fluid} stroke={stroke} {...line(0.8)} />
    <path d={smooth([[0, -24.6], [0, -21]])} {...faint} />
  </g>;
}

export const wedgePoint = (i, at, r = 0.5) => {
  const a = (-90 + (i + 0.5) * 22.5) * Math.PI / 180, rr = 8 + 12 * r;
  return place([rr * Math.cos(a), rr * Math.sin(a)], at);
};

export function EllipsoidBody({ at, activity = [], colour = tone.ink, fill = tone.grey, stroke = tone.outline }) {
  const pt = (a, r) => { const t = a * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)]; };
  return <g transform={transform(at)}>
    {Array.from({ length: 16 }, (_, i) => {
      const a0 = -90 + i * 22.5, a1 = a0 + 22.5;
      const [p, q, r, s] = [pt(a0, 20), pt(a1, 20), pt(a1, 8), pt(a0, 8)];
      const d = `M${p[0].toFixed(2)} ${p[1].toFixed(2)}A20 20 0 0 1 ${q[0].toFixed(2)} ${q[1].toFixed(2)}L${r[0].toFixed(2)} ${r[1].toFixed(2)}A8 8 0 0 0 ${s[0].toFixed(2)} ${s[1].toFixed(2)}Z`;
      const v = activity[i] ?? 0;
      return <g key={i}>
        <path d={d} fill={fill} stroke={stroke} {...line(0.7)} />
        {v > 0.02 && <path d={d} fill={colour} fillOpacity={0.15 + 0.85 * v} stroke="none" />}
      </g>;
    })}
  </g>;
}

