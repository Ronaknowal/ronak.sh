import { ellipse, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* The spinal cord cut across (a transverse section), as in a stained section seen from above:
 * dorsal (the back) up, ventral (the front) down, the body's right on the drawing's right (flip
 * the placement for a view from below).  Frame: the central canal at (0, 0); the cord is 80 units
 * wide and 56 deep (one unit is about 0.15 mm of a cervical cord), with the shallow dorsal median
 * sulcus at its top and the deep ventral median fissure at its bottom.
 *  Grey matter: the butterfly (H) round the canal: thin dorsal horns reaching up and out towards
 *  the dorsolateral sulcus, capped by the substantia gelatinosa (a faint inner line); broad blunt
 *  ventral horns holding `motorNeurons` motor-neuron cell bodies (default 4, lateral group);
 *  the grey commissure across the middle.  White matter: the dorsal, lateral and ventral columns
 *  round it, with a faint stipple of fibres cut across and the dorsal median septum.
 *  Roots, on side `roots` ('both', 'right', 'left' or 'none'): dorsal rootlets enter at the
 *  dorsolateral sulcus and gather into the dorsal root, which swells into the dorsal root ganglion
 *  (with its cell bodies); ventral rootlets leave at the ventrolateral sulcus and gather into the
 *  ventral root; the two roots join beyond the ganglion into the spinal nerve, drawn `nerve` units
 *  long (default 18) and cut across at its end.  `dorsalColour` and `ventralColour` outline the
 *  two roots (default plain); `motorColour` fills the right-hand motor neuron of index `active`
 *  (or every one if `active` is 'all').
 * Landmarks (cordPoint, with { side: 1 right / -1 left, index }): canal, commissure, sulcus,
 * fissure, dorsalHorn, ventralHorn, motorNeuron (index), dorsalColumn, lateralColumn,
 * ventralColumn, dorsalEntry, ventralExit, dorsalRoot, ganglion, ventralRoot, nerve (where the
 * roots join), nerveEnd, edge (the cord's lateral surface).  rootPath('ventral' | 'dorsal', at,
 * { side, index }) gives a line of points for an axon: a motor axon from motor neuron `index`
 * out of the ventral horn, through the ventral root and down the spinal nerve; or a sensory axon
 * from the nerve's end through the ganglion and the dorsal root into the dorsal horn.
 * Simplified: rootlets are drawn as three per root and in the plane of the cut (in the body they
 * fan out along the cord); the meninges are left out; proportions are a cervical segment's. */

const W = 40, H = 28;
const f = v => v.toFixed(2);
const mirror = (pts, s) => pts.map(([x, y]) => [s * x, y]);

// the right half of the grey matter, from the commissure's top round the dorsal horn, the lateral
// side and the ventral horn back to the commissure's bottom
const GREY = [[0, -3.6], [3.5, -4.2], [6.5, -7], [10, -12.5], [13, -18], [15, -22], [17.2, -24.1], [19.2, -22.8], [18.6, -18], [16.6, -12], [15.6, -7.5], [17.6, -4], [20.4, -1.6], [19.6, 1.6], [22.6, 5], [25, 10], [24.2, 15.4], [19.6, 18.6], [13.6, 18.1], [9, 15], [6.5, 10], [4.5, 5], [2.5, 3.8], [0, 3.6]];
const GELATINOSA = [[13.4, -19.4], [15.4, -21.9], [17.4, -22.6], [18.6, -20.4]];
const MOTOR = [[19.2, 10.2], [21.6, 13.6], [16.4, 14.6], [13.2, 12.4], [18, 6.6], [10.6, 9.8]];
const surfaceY = (x, s = -1) => s * H * Math.sqrt(Math.max(0, 1 - (x / W) ** 2));

// roots, right side: rootlets from the surface to a gathering point, then the root
const DORSAL_IN = [17.4, 18.9, 20.4].map(x => [x, surfaceY(x)]);
const VENTRAL_OUT = [18.6, 21, 23.4].map(x => [x, surfaceY(x, 1)]);
const D0 = [28, -27.2], G = [45, -19.5], J = [57, -6], V0 = [31, 23.4];
const rootGeom = len => {
  const end = [J[0] + len, J[1] + len * 0.32];
  return {
    dorsal: [D0, [36, -25.4], G], ganglionOut: [G, [52, -12.6], J],
    ventral: [V0, [44, 16], [53, 4], J], nerve: [J, [J[0] + len * 0.5, J[1] + len * 0.15], end], end,
  };
};

function outline() {
  const right = Array.from({ length: 37 }, (_, i) => { const t = -86 + 172 * i / 36, a = t * Math.PI / 180; return [W * Math.cos(a), H * Math.sin(a)]; });
  const pts = [[0, -25.6], ...right, [1.3, 21], [0.5, 12.6], [0, 10.8], [-0.5, 12.6], [-1.3, 21], ...mirror(right, -1).reverse()];
  return smooth(pts, true, 0.7);
}

/** Point-in-polygon (even-odd). */
const inside = ([x, y], poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const GREY_FULL = [...GREY, ...mirror(GREY, -1).reverse()];
const STIPPLE = (() => {
  let s = 12345;
  const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const out = [];
  for (let y = -26; y <= 26; y += 2.6) for (let x = -38; x <= 38; x += 2.6) {
    const p = [x + (r() - 0.5) * 2, y + (r() - 0.5) * 2];
    if ((p[0] / (W - 1.5)) ** 2 + (p[1] / (H - 1.5)) ** 2 < 1 && !inside(p, GREY_FULL) && Math.abs(p[0]) > 1.4 && !inside([Math.abs(p[0]), p[1]], [[0, 10], [2, 10], [2, 30], [0, 30]])) out.push(p);
  }
  return out;
})();

export function cordPoint(name, at, { side = 1, index = 0, nerve = 18 } = {}) {
  const R = rootGeom(nerve);
  const local = {
    canal: [0, 0], commissure: [0, -2.2], sulcus: [0, -26.6], fissure: [0, 18], dorsalHorn: [15.4, -17], ventralHorn: [18.6, 12],
    motorNeuron: MOTOR[index % MOTOR.length], dorsalColumn: [5.6, -18], lateralColumn: [31, -2], ventralColumn: [9, 22.4],
    dorsalEntry: DORSAL_IN[1], ventralExit: VENTRAL_OUT[1], dorsalRoot: [36, -25.4], ganglion: G, ventralRoot: [44, 16],
    nerve: J, nerveEnd: R.end, edge: [W, 0],
  }[name];
  return place([side * local[0], local[1]], at);
}

/** Points along a motor axon ('ventral') or a sensory axon ('dorsal'), in the placing drawing's frame. */
export function rootPath(kind, at, { side = 1, index = 0, nerve = 18 } = {}) {
  const R = rootGeom(nerve), m = MOTOR[index % MOTOR.length];
  const local = kind === 'ventral'
    ? [m, [m[0] + 1.2, m[1] + 5], VENTRAL_OUT[1], V0, ...R.ventral.slice(1), ...R.nerve.slice(1)]
    : [R.end, R.nerve[1], J, R.ganglionOut[1], G, R.dorsal[1], D0, DORSAL_IN[1], [17.6, -21.6], [15.4, -17]];
  return local.map(([x, y]) => place([side * x, y], at));
}

function Roots({ s, nerve, dorsalColour, ventralColour, stroke }) {
  const R = rootGeom(nerve), M = pts => mirror(pts, s);
  const rootlets = (from, to, colour) => from.map((p, i) => <path key={i} d={tube(M([p, [(p[0] + to[0]) / 2, (p[1] + to[1]) / 2 + (i - 1) * 0.6], to]), [0.45, 0.5, 0.55], [0.45, 0.5, 0.55], { capEnd: false })} fill={tone.tissue} stroke={colour ?? stroke} {...line(0.7)} />);
  const end = R.end, ang = Math.atan2(R.nerve[2][1] - R.nerve[1][1], R.nerve[2][0] - R.nerve[1][0]) * 180 / Math.PI;
  return <g>
    {rootlets(VENTRAL_OUT, V0, ventralColour)}
    <path d={tube(M(R.ventral), [1.7, 1.8, 1.9, 2], [1.7, 1.8, 1.9, 2], { capEnd: false })} fill={tone.tissue} stroke={ventralColour ?? stroke} {...line(0.9)} />
    {rootlets(DORSAL_IN, D0, dorsalColour)}
    <path d={tube(M(R.dorsal), [1.6, 1.7, 2], [1.6, 1.7, 2], { capEnd: false })} fill={tone.tissue} stroke={dorsalColour ?? stroke} {...line(0.9)} />
    <path d={tube(M(R.ganglionOut), [2, 2, 2.1], [2, 2, 2.1], { capEnd: false })} fill={tone.tissue} stroke={dorsalColour ?? stroke} {...line(0.9)} />
    <path d={tube(M(R.nerve), [2.9, 3, 3], [2.9, 3, 3], { capEnd: false })} fill={tone.tissue} stroke={stroke} {...line(1)} />
    {/* faint fibres running along the nerve */}
    <path d={[-1.4, 0, 1.4].map(o => smooth(M(R.nerve.map(([x, y], i) => [x + (i ? 0 : 1.5), y + o])))).join('')} fill="none" stroke={tone.dim} {...line(0.5)} />
    {/* the ganglion, with a few cell bodies */}
    <path d={smooth(M(ellipse(G[0], G[1], 7, 4.4, 0, 360, 24, 32)), true)} fill={tone.tissue} stroke={dorsalColour ?? stroke} {...line(1)} />
    {[[-3, -0.6], [-0.6, 0.8], [2, -0.4], [0.6, -2.2], [-1.8, 2]].map(([u, v], i) => { const c = M([[G[0] + u * 0.85 - v * 0.53, G[1] + u * 0.53 + v * 0.85]])[0]; return <path key={i} d={smooth(ellipse(c[0], c[1], 1, 0.9, 0, 360, 10), true)} fill="none" stroke={tone.faint} {...line(0.6)} />; })}
    {/* the cut end of the spinal nerve, with its fascicles */}
    <g transform={`translate(${f(s * end[0])} ${f(end[1])}) rotate(${f(s > 0 ? ang : 180 - ang)})`}>
      <path d={smooth(ellipse(0, 0, 1.6, 3, 0, 360, 20), true)} fill={tone.white} stroke={stroke} {...line(0.9)} />
      {[[0, -1.3], [0.2, 0.2], [-0.2, 1.5]].map(([u, v], i) => <path key={i} d={smooth(ellipse(u, v, 0.65, 0.9, 0, 360, 10), true)} fill={tone.tissue} stroke={tone.faint} {...line(0.5)} />)}
    </g>
  </g>;
}

export function SpinalCordCross({ at, roots = 'both', nerve = 18, motorNeurons = 4, active = -1, motorColour, dorsalColour, ventralColour, stipple = true, fill = tone.white, greyFill = tone.grey, stroke = tone.outline }) {
  const sides = roots === 'both' ? [1, -1] : roots === 'right' ? [1] : roots === 'left' ? [-1] : [];
  const greyD = smooth(GREY_FULL, true, 0.8);
  const motors = MOTOR.slice(0, motorNeurons);
  const cell = ([x, y], key, colour) => {
    const stubs = [[-150, 2.2], [-40, 2], [60, 2.4], [140, 1.8]].map(([a, l]) => { const r = a * Math.PI / 180; return `M${f(x + Math.cos(r) * 0.9)} ${f(y + Math.sin(r) * 0.9)}L${f(x + Math.cos(r) * (0.9 + l))} ${f(y + Math.sin(r) * (0.9 + l))}`; }).join('');
    return <g key={key}><path d={stubs} fill="none" stroke={colour ?? tone.outline} {...line(0.7)} /><path d={smooth(ellipse(x, y, 1.25, 1.1, 0, 360, 12), true)} fill={colour ?? tone.tissue} stroke={colour ?? tone.outline} {...line(0.8)} /></g>;
  };
  return <g transform={transform(at)}>
    {sides.map(s => <Roots key={s} s={s} nerve={nerve} dorsalColour={dorsalColour} ventralColour={ventralColour} stroke={stroke} />)}
    <path d={outline()} fill={fill} stroke={stroke} {...line(1.1)} />
    {stipple && <g fill={tone.faint} fillOpacity={0.45}>{STIPPLE.map(([x, y], i) => <circle key={i} cx={f(x)} cy={f(y)} r={0.32} />)}</g>}
    <path d="M0 -25.6L0 -3.6" fill="none" stroke={tone.faint} {...line(0.6)} />
    <path d={greyD} fill={greyFill} stroke={stroke} {...line(0.9)} />
    {[1, -1].map(s => <path key={`g${s}`} d={smooth(mirror(GELATINOSA, s))} fill="none" stroke={tone.faint} {...line(0.7)} />)}
    <path d="M0.9 0a0.9 0.9 0 1 0 -1.8 0a0.9 0.9 0 1 0 1.8 0" fill={tone.fluid} stroke={tone.faint} {...line(0.6)} />
    {[1, -1].flatMap(s => motors.map((p, i) => cell([s * p[0], p[1]], `${s}${i}`, (active === 'all' || (active === i && s === 1)) ? motorColour : undefined)))}
  </g>;
}
