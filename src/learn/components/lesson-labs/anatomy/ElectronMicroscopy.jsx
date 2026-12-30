import { ellipse, place, poly, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* Serial-section electron microscopy, the way a connectome is made, drawn as the objects themselves.
 * Units as in the lesson canvases (a label is 10 units tall); each object in its own frame, placed with `at`.
 *  SectionRibbon      the cut, seen from the side: a resin block holding the stained tissue (darker core) on its
 *                     holder arm, lowered past the edge of a diamond knife; behind the edge a boat of water on
 *                     which the cut sections float away as a ribbon, seen at a slant.  Frame: the knife edge at
 *                     (0, 0); the block above and a little left of it (its face at y = -3), the boat to the right
 *                     (x 0 … 46), the water surface on y = 0.  `sections` (default 6) sets the ribbon's length.
 *                     Landmarks (sectionRibbonPoint): knife, block (middle of the block), face (the cutting face),
 *                     tissue, ribbon (middle of the ribbon), ribbonEnd, boat (its floor, middle), holder.
 *  ElectronMicroscope a transmission electron microscope seen from the side: the high-voltage cable into the
 *                     electron gun on top, the column with its electromagnetic lenses (two condensers, the large
 *                     objective, the projector), the specimen holder pushed in from the side at the objective,
 *                     the viewing chamber with its window and the camera under it, on a plinth.  Frame: the
 *                     column's axis on x = 0, the top of the gun at y = 0, the plinth's foot at y = 100; about 40
 *                     units wide (60 with the cable and holder).  `beam` (a colour) draws the electron beam down
 *                     the axis, spread and refocused by each lens.  Landmarks (microscopePoint): gun, cable,
 *                     condenser, objective, specimen, holder (the knob of the specimen holder), projector,
 *                     window, camera, base.
 *  NeuropilSection    one image tile of fly neuropil as the microscope records it, w × h, upper-left corner at
 *                     (0, 0): cell profiles cut across, packed with no space between them but a thin dark gap, their
 *                     membranes outlined (`membrane`); mitochondria with cristae in a few; in the middle a
 *                     presynaptic profile full of vesicles with a T-bar (the dense ribbon of the fly's active zone)
 *                     facing three postsynaptic profiles below it.  `colours` (profile index → colour) fills
 *                     profiles as a segmentation does; `tbar` false leaves out the synapse.  The layout is fixed (a
 *                     60 × 60 design scaled to w × h) so the same tile is drawn raw and segmented.
 *                     Landmarks (neuropilPoint): profile (with { index }: a point inside it), pre, tbar, post (with
 *                     { index } 0 … 2).  NEUROPIL_PRE and NEUROPIL_POSTS give the indices of those profiles.
 *  PolyadicSynapse    one fly synapse enlarged, in section: a presynaptic bouton above with its vesicles and the
 *                     T-bar on its lower membrane, and `partners` (2 … 4, default 3) postsynaptic profiles below,
 *                     each touching the active zone: one release site, several receivers (polyadic).  Frame: the
 *                     foot of the T-bar's pedestal at (0, 0), the bouton above (y -2 … -30), the partners below
 *                     (y 2 … 22), about 50 units wide.  `partnerColours` fills partners by index; `highlight`
 *                     washes the bouton.  Landmarks (polyadicPoint): tbar, bouton, vesicles, cleft, partner
 *                     (with { index }: the middle of that partner), partnerTop ({ index }: its membrane under the
 *                     T-bar).
 * Scale: not to scale.  A T-bar is about 0.2 µm across and an image pixel a few nanometres; a ribbon of real
 * sections holds thousands, each tens of nanometres thick; the microscope stands about two metres tall. */

/* ------------------------------------------------------------------ the cut */

export function sectionRibbonPoint(name, at, { sections = 6 } = {}) {
  const n = Math.max(2, sections), end = 4 + n * 6.4;
  const local = { knife: [0, 0], block: [-4, -12], face: [-4, -3], tissue: [-4, -6], ribbon: [4 + end / 2 - 2, -0.6], ribbonEnd: [end, -0.6], boat: [23, 9], holder: [-4, -34] }[name];
  return place(local ?? [0, 0], at);
}

export function SectionRibbon({ at, sections = 6, stroke = tone.outline, resin = tone.white, tissue = tone.grey, water = tone.fluid, metal = tone.bone, highlight }) {
  const n = Math.max(2, sections);
  // block: a truncated pyramid of resin, its small face cut flat, on a holder arm
  const block = [[-11, -22], [3, -22], [0, -3], [-8, -3]];
  const core = [[-7.4, -16], [0, -16], [-1.6, -4.4], [-6.4, -4.4]];
  // the knife: a dark diamond wedge set in the front of the boat; the boat holds water up to the edge
  const knife = [[-3, 6], [0, 0], [3.6, 3.2], [3.6, 6]];
  const boat = [[-3, 6], [-3, 14], [46, 14], [46, -2], [44, -2], [44, 11.6], [-0.6, 11.6], [-0.6, 6]];
  const secs = Array.from({ length: n }, (_, i) => {
    const x = 3 + i * 6.4, w = 5.4, sk = 2.2; // a section seen at a slant: a flat parallelogram on the water
    return [[x, 0], [x + w, 0], [x + w + sk, -1.6], [x + sk, -1.6]];
  });
  return <g transform={transform(at)}>
    <path d={poly([[-5.4, -40], [-2.6, -40], [-2.6, -22], [-5.4, -22]], true)} fill={metal} stroke={stroke} {...line(0.8)} />
    <path d={poly([[-12, -26], [4, -26], [4, -22], [-12, -22]], true)} fill={metal} stroke={stroke} {...line(0.8)} />
    <path d={poly(block, true)} fill={resin} stroke={stroke} {...line(0.9)} />
    <path d={poly(core, true)} fill={highlight ?? tissue} fillOpacity={highlight ? 0.55 : 1} stroke={tone.faint} {...line(0.6)} />
    <path d={poly(boat, true)} fill={metal} stroke={stroke} {...line(0.8)} />
    <path d={poly([[-0.6, 0], [44, 0], [44, 11.6], [-0.6, 11.6]], true)} fill={water} stroke="none" />
    <path d="M-0.6 0L44 0" fill="none" stroke={tone.faint} {...line(0.7)} />
    <path d={poly(knife, true)} fill={tone.dim} stroke={stroke} {...line(0.9)} />
    {secs.map((q, i) => <path key={i} d={poly(q, true)} fill={resin} stroke={stroke} {...line(0.6)} />)}
    {secs.map((q, i) => <path key={`c${i}`} d={poly([[q[0][0] + 1.6, -0.3], [q[0][0] + 4, -0.3], [q[0][0] + 4.8, -1.3], [q[0][0] + 2.4, -1.3]], true)} fill={highlight ?? tissue} fillOpacity={highlight ? 0.55 : 1} stroke="none" />)}
  </g>;
}

/* ------------------------------------------------------------------ the microscope */

const LENSES = [['condenser', 22, 8, 5], ['condenser2', 31, 8, 5], ['objective', 50, 11, 9], ['intermediate', 62, 8, 5], ['projector', 70, 8.5, 5]];
const SCOPE = { gun: [0, 6], cable: [14, -9], condenser: [0, 22], objective: [0, 50], specimen: [0, 48], holder: [26, 48], projector: [0, 70], window: [-6, 84], camera: [0, 93], base: [0, 98] };
export const microscopePoint = (name, at) => place(SCOPE[name] ?? [0, 0], at);

export function ElectronMicroscope({ at, beam, stroke = tone.outline, fill = tone.skin, coil = tone.muscle, metal = tone.bone }) {
  const beamPts = [[0, 9], [2.2, 21], [0.8, 31], [1.8, 44], [0, 48], [2.2, 60], [0.7, 70], [3.4, 88]];
  const beamPath = poly([...beamPts, ...beamPts.slice().reverse().map(([x, y]) => [-x, y])], true);
  return <g transform={transform(at)}>
    <path d={smooth([[0, 1], [1, -4], [6, -8], [14, -9]])} fill="none" stroke={stroke} {...line(2.2)} />
    <path d="M-7 14L-7 6Q-7 0 0 0Q7 0 7 6L7 14Z" fill={metal} stroke={stroke} {...line(0.9)} />
    <path d="M-4.8 6L4.8 6M-4.8 9.5L4.8 9.5" fill="none" stroke={tone.faint} {...line(0.6)} />
    <path d={poly([[-4.5, 14], [4.5, 14], [4.5, 78], [-4.5, 78]], true)} fill={fill} stroke={stroke} {...line(0.9)} />
    {LENSES.map(([k, y, hw, h]) => <g key={k}>
      <path d={`M${-hw + 1.6} ${y - h / 2}L${hw - 1.6} ${y - h / 2}Q${hw} ${y - h / 2} ${hw} ${y - h / 2 + 1.6}L${hw} ${y + h / 2 - 1.6}Q${hw} ${y + h / 2} ${hw - 1.6} ${y + h / 2}L${-hw + 1.6} ${y + h / 2}Q${-hw} ${y + h / 2} ${-hw} ${y + h / 2 - 1.6}L${-hw} ${y - h / 2 + 1.6}Q${-hw} ${y - h / 2} ${-hw + 1.6} ${y - h / 2}Z`} fill={coil} stroke={stroke} {...line(0.9)} />
      <path d={Array.from({ length: Math.round(h / 1.6) }, (_, i) => `M${-hw + 1.2} ${y - h / 2 + 1.3 + i * 1.6}L${hw - 1.2} ${y - h / 2 + 1.3 + i * 1.6}`).join('')} fill="none" stroke={tone.muscleLine} strokeOpacity={0.6} {...line(0.4)} />
    </g>)}
    <path d={poly([[11, 46.6], [24, 46.6], [24, 49.4], [11, 49.4]], true)} fill={metal} stroke={stroke} {...line(0.8)} />
    <path d={smooth(ellipse(26, 48, 2.4, 2.8), true)} fill={metal} stroke={stroke} {...line(0.8)} />
    <path d={poly([[-12, 78], [12, 78], [12, 90], [-12, 90]], true)} fill={fill} stroke={stroke} {...line(0.9)} />
    <path d={smooth(ellipse(-6, 84, 2.6, 2.6), true)} fill={tone.fluid} stroke={stroke} {...line(0.8)} />
    <path d={poly([[-6, 90], [6, 90], [6, 96], [-6, 96]], true)} fill={metal} stroke={stroke} {...line(0.8)} />
    <path d={poly([[-20, 96], [20, 96], [20, 100], [-20, 100]], true)} fill={fill} stroke={stroke} {...line(0.9)} />
    {beam && <path d={beamPath} fill={beam} fillOpacity={0.45} stroke="none" />}
    {beam && <path d={smooth(ellipse(0, 48, 2.6, 0.7), true)} fill={beam} stroke="none" />}
  </g>;
}

/* ------------------------------------------------------------------ one image tile of neuropil */

// Seeds of the profiles in a 60 × 60 design: index 0 is the presynaptic profile, 1-3 its partners below it.
const SEEDS = [[30, 23], [19, 39], [30.5, 42], [42, 38.5], [8, 8], [22, 6], [40, 7], [54, 9], [6, 24], [16, 20], [45, 21], [56, 26],
  [5, 42], [13, 54], [26, 55], [38, 54], [50, 51], [57, 41], [33, 9], [11, 32], [49, 32], [57, 56]];
export const NEUROPIL_PRE = 0, NEUROPIL_POSTS = [1, 2, 3];
const MITO_IN = { 5: [22, 5, 4.6, 2, 15], 15: [38, 55, 4.4, 1.9, -20], 11: [56, 24, 1.8, 4.2, 10] };

function clip(polygon, a, b) { // keep the half of the plane nearer seed a than seed b
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [nx, ny] = [b[0] - a[0], b[1] - a[1]];
  const side = p => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out = [];
  polygon.forEach((p, i) => {
    const q = polygon[(i + 1) % polygon.length], sp = side(p), sq = side(q);
    if (sp <= 0) out.push(p);
    if ((sp < 0 && sq > 0) || (sp > 0 && sq < 0)) { const t = sp / (sp - sq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  });
  return out;
}
let CELLS = null;
function cells() {
  if (CELLS) return CELLS;
  CELLS = SEEDS.map((s, i) => {
    let pg = [[0, 0], [60, 0], [60, 60], [0, 60]];
    SEEDS.forEach((t, j) => { if (j !== i) pg = clip(pg, s, t); });
    const c = pg.reduce((acc, p) => [acc[0] + p[0] / pg.length, acc[1] + p[1] / pg.length], [0, 0]);
    // shrink towards the centre: the thin dark space between neighbouring membranes
    const shrunk = pg.map(([x, y]) => { const d = Math.hypot(x - c[0], y - c[1]) || 1, k = Math.max(0, 1 - 0.75 / d); return [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]; });
    return { poly: shrunk, centre: c };
  });
  return CELLS;
}
const TBAR = [30, 31.6]; // on the lower membrane of the presynaptic profile, facing the three partners
const VESICLES = [[26, 27.6], [28.4, 26.4], [31, 26.6], [33.6, 27.4], [27, 24.4], [29.6, 23.6], [32.2, 24], [34.6, 24.6], [25, 21.6], [27.8, 20.6], [30.6, 20.8], [33.2, 21.2], [35.6, 22], [24.4, 25.2]];

export function neuropilPoint(name, at, { w = 60, h = 60, index = 0 } = {}) {
  const k = [w / 60, h / 60], C = cells();
  const local = name === 'profile' ? C[index].centre : name === 'pre' ? C[0].centre : name === 'tbar' ? TBAR : name === 'post' ? C[NEUROPIL_POSTS[index]].centre : [30, 30];
  return place([local[0] * k[0], local[1] * k[1]], at);
}

export function NeuropilSection({ at, w = 60, h = 60, colours = {}, colourOpacity = 0.5, tbar = true, membrane = tone.pale, fill = tone.white, stroke = tone.outline }) {
  const kx = w / 60, ky = h / 60, S = ([x, y]) => [x * kx, y * ky];
  const C = cells();
  const r = 0.85 * Math.min(kx, ky);
  return <g transform={transform(at)}>
    <path d={poly([[0, 0], [w, 0], [w, h], [0, h]], true)} fill={tone.dim} stroke={stroke} {...line(0.9)} />
    {C.map((c, i) => <path key={i} d={smooth(c.poly.map(S), true, 0.35)} fill={colours[i] ?? fill} fillOpacity={colours[i] ? colourOpacity : 1} stroke={membrane} strokeOpacity={0.8} {...line(0.7)} />)}
    {Object.entries(MITO_IN).map(([i, [x, y, rx, ry, tilt]]) => <g key={`m${i}`}>
      <path d={smooth(ellipse(x * kx, y * ky, rx * kx, ry * ky, 0, 360, 20, tilt), true)} fill={tone.grey} stroke={membrane} strokeOpacity={0.7} {...line(0.6)} />
      <path d={[-0.5, 0, 0.5].map(u => { const t = tilt * Math.PI / 180, cx = (x + u * rx * Math.cos(t)) * kx, cy = (y + u * rx * Math.sin(t)) * ky, hh = 0.6 * ry * ky; return `M${(cx + hh * Math.sin(t)).toFixed(2)} ${(cy - hh * Math.cos(t)).toFixed(2)}L${(cx - hh * Math.sin(t)).toFixed(2)} ${(cy + hh * Math.cos(t)).toFixed(2)}`; }).join('')} fill="none" stroke={tone.faint} {...line(0.5)} />
    </g>)}
    {tbar && <g>
      <path d={VESICLES.map(v => { const [x, y] = S(v); return `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0`; }).join('')} fill={tone.fluid} stroke={membrane} strokeOpacity={0.8} {...line(0.5)} />
      <path d={(() => { const [x, y] = S(TBAR), u = Math.min(kx, ky); return `M${x - 0.7 * u} ${y}L${x - 0.7 * u} ${y - 2.4 * u}L${x - 3 * u} ${y - 2.4 * u}L${x - 3 * u} ${y - 3.5 * u}L${x + 3 * u} ${y - 3.5 * u}L${x + 3 * u} ${y - 2.4 * u}L${x + 0.7 * u} ${y - 2.4 * u}L${x + 0.7 * u} ${y}Z`; })()} fill={tone.ink} stroke="none" />
    </g>}
  </g>;
}

/* ------------------------------------------------------------------ one polyadic synapse, enlarged */

const BOUTON = [[-22, -2], [-25, -10], [-21, -22], [-10, -29], [4, -30], [17, -25], [24, -14], [23, -3]];
const partnerShape = (i, n) => {
  const span = n === 2 ? [-11, 11] : n === 4 ? [-21, -7, 7, 21] : [-17, 0, 17];
  const x = span[i], tilt = x * 0.9, top = 2.2 + Math.abs(x) * 0.07;
  const pts = [[x - 7, top + 0.6], [x - 2, top], [x + 2, top], [x + 7, top + 0.6], [x + 8.6 + tilt * 0.12, top + 9], [x + 6 + tilt * 0.2, top + 19], [x + tilt * 0.22, top + 21.5], [x - 6 + tilt * 0.2, top + 19], [x - 8.6 + tilt * 0.12, top + 9]];
  return { pts, centre: [x + tilt * 0.12, top + 11], top: [x, top] };
};
const PVES = [[-13, -10.4], [-6.5, -10.8], [0, -10.6], [6.5, -10.8], [13, -10.4], [-16, -15.6], [-9.6, -15.6], [-3.2, -15.6], [3.2, -15.6], [9.6, -15.6], [16, -15.6], [-12.8, -20.8], [-6.4, -20.8], [0, -20.8], [6.4, -20.8], [12.8, -20.8], [-3.2, -25.6], [3.2, -25.6]];

export function polyadicPoint(name, at, { partners = 3, index = 0 } = {}) {
  const n = Math.max(2, Math.min(4, partners));
  const local = { tbar: [0, -6.6], bouton: [0, -18], vesicles: [0, -14], cleft: [0, 1.2] }[name] ?? (name === 'partner' ? partnerShape(index, n).centre : name === 'partnerTop' ? partnerShape(index, n).top : [0, 0]);
  return place(local, at);
}

export function PolyadicSynapse({ at, partners = 3, partnerColours = {}, partnerOpacity = 0.45, highlight, fill = tone.tissue, stroke = tone.outline, tbarColour = tone.ink }) {
  const n = Math.max(2, Math.min(4, partners));
  const ring = ([x, y], r = 2) => `M${x + r} ${y}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;
  return <g transform={transform(at)}>
    {Array.from({ length: n }, (_, i) => { const p = partnerShape(i, n); return <g key={i}>
      <path d={smooth(p.pts, true, 0.8)} fill={partnerColours[i] ?? fill} fillOpacity={partnerColours[i] ? partnerOpacity : 1} stroke={stroke} {...line(0.9)} />
      <path d={`M${p.top[0] - 4} ${p.top[1] + 1.1}L${p.top[0] + 4} ${p.top[1] + 1.1}`} fill="none" stroke={tone.faint} {...line(1.4)} />
    </g>; })}
    <path d={smooth(BOUTON, true, 0.85)} fill={highlight ?? fill} fillOpacity={highlight ? 0.3 : 1} stroke={stroke} {...line(1)} />
    <path d={PVES.map(v => ring(v)).join('')} fill={tone.fluid} stroke={stroke} {...line(0.6)} />
    <path d="M-1.6 -1.6L-1.6 -5.4L-8 -5.4L-8 -7.8L8 -7.8L8 -5.4L1.6 -5.4L1.6 -1.6Z" fill={tbarColour} stroke="none" />
  </g>;
}
