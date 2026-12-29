import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* A slab of neocortex cut at right angles to the surface, as a Nissl-stained section shows it.
 * Frame: the pia (the brain's surface) runs along y = 0 from x = 0 to x = `width`; depth grows
 * downwards (+y).  The grey matter is `depth` units deep and holds the six layers; below it a band
 * of white matter `white` units deep (0 = none).  Units are those of the drawing that uses it.
 * Drawn: the grey matter, the pia as a double line (pia mater over the glial surface) with a few
 * small vessels cut in section on it and one penetrating vessel, faint dashed boundaries between the
 * layers (`boundaries`), and a faint texture of cell bodies whose size and density follow the layers
 * (`texture`, 0 = none): layer I almost free of cells; II/III many small pyramids; IV small round
 * granule cells, packed densest; V few large pyramids; VI smaller mixed cells.  White matter is
 * lighter, with faint fibre streaks.  The cut sides are drawn as faint edges.
 * Layer boundaries are fractions of the grey matter's depth (LAYERS: I 0–0.09, II/III to 0.38, IV
 * to 0.52, V to 0.76, VI to 1), roughly those of a rodent or primate sensory cortex; real thickness
 * is about 1.5–3 mm.  Cells placed on the slab (Pyramidal, Stellate, Basket of NeuronTypes.jsx) are
 * drawn by the lesson, at the depth of their layer: use cortexPoint or cortexLayers.
 * `clear` lists boxes [x0, y0, x1, y1] in this frame left free of texture, so that labels placed
 * on the slab sit on plain tissue.
 * Not to scale: the texture's somata are drawn larger and far sparser than real ones. */

export const LAYERS = [['I', 0, 0.09], ['II/III', 0.09, 0.38], ['IV', 0.38, 0.52], ['V', 0.52, 0.76], ['VI', 0.76, 1]];

/** The layers in this frame: [{ name, top, bottom, mid }], white matter last as 'WM' when `white` > 0. */
export function cortexLayers({ depth = 100, white = 14 } = {}) {
  const out = LAYERS.map(([name, a, b]) => ({ name, top: a * depth, bottom: b * depth, mid: (a + b) / 2 * depth }));
  if (white > 0) out.push({ name: 'WM', top: depth, bottom: depth + white, mid: depth + white / 2 });
  return out;
}

/** Landmarks, at horizontal position `x` (default the middle): pia (on the surface), a layer's name
 *  ('I', 'II/III', 'IV', 'V', 'VI', 'WM': the middle of that layer), 'top:<name>' (its upper
 *  boundary), 'bottom' (the grey matter's lower edge). */
export function cortexPoint(name, at, { width = 120, depth = 100, white = 14, x } = {}) {
  const X = x ?? width / 2, L = cortexLayers({ depth, white });
  let y = 0;
  if (name === 'bottom') y = depth;
  else if (name.startsWith('top:')) y = L.find(l => l.name === name.slice(4))?.top ?? 0;
  else if (name !== 'pia') y = L.find(l => l.name === name)?.mid ?? 0;
  return place([X, y], at);
}

/* Cell bodies of the texture, per layer: density per 100 square units, size, shape. */
const CELLS = { I: [0.25, 0.55, 'o'], 'II/III': [2.4, 0.85, 'p'], IV: [3.6, 0.7, 'o'], V: [1.1, 1.35, 'p'], VI: [2, 0.8, 'm'] };

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const f = v => v.toFixed(2);
const chunks = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n).join(''));
const dot = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${f(-2 * r)} 0a${r} ${r} 0 1 0 ${f(2 * r)} 0`;
const pyr = (x, y, r) => `M${f(x)} ${f(y - 1.5 * r)}L${f(x + r)} ${f(y + r * 0.8)}L${f(x - r)} ${f(y + r * 0.8)}Z`;

export function CortexSlab({ at, width = 120, depth = 100, white = 14, boundaries = true, texture = 1, vessels = true, clear = [], seed = 7, fill = tone.grey, whiteFill = tone.white, stroke = tone.outline, boundaryColour = tone.faint }) {
  const L = cortexLayers({ depth, white }), r = rng(seed);
  // keep-out boxes [x0, y0, x1, y1] (in this frame) where no texture is drawn, e.g. under labels
  const isClear = (x, y, m) => clear.some(([x0, y0, x1, y1]) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m);
  const somata = [];   // drawn in short paths of a few dozen cells each, so that tools walking the outline stay fast
  if (texture > 0) {
    L.filter(l => CELLS[l.name]).forEach(l => {
      const [dens, size, shape] = CELLS[l.name], area = width * (l.bottom - l.top), n = Math.round(area / 100 * dens * texture);
      for (let i = 0; i < n; i += 1) {
        const x = 1.5 + r() * (width - 3), y = l.top + 1.2 + r() * (l.bottom - l.top - 2.4), s = size * (0.75 + 0.5 * r());
        const kind = shape === 'm' ? (r() < 0.5 ? 'p' : 'o') : shape;
        if (isClear(x, y, s * 1.6)) continue;
        somata.push(kind === 'p' ? pyr(x, y, s) : dot(x, y, s * 0.8));
      }
    });
  }
  // fibre streaks in the white matter, running roughly along the slab
  const fibres = [];
  if (white > 0) {
    const rows = Math.max(2, Math.round(white / 3.2));
    for (let k = 0; k < rows; k += 1) {
      const y = depth + (k + 0.6) * white / (rows + 0.2);
      for (let x = 2 + r() * 6; x < width - 6; x += 9 + r() * 8) {
        const len = 4 + r() * 5, dy = r() - 0.5, wob = r() - 0.5;
        if (!isClear(x + len / 2, y, len / 2 + 1)) fibres.push(`M${f(x)} ${f(y + dy)}l${f(len)} ${f(wob)}`);
      }
    }
  }
  // the pia: a gently uneven surface line
  const nPia = Math.max(3, Math.round(width / 14));
  const pia = Array.from({ length: nPia + 1 }, (_, i) => [i * width / nPia, 0.35 * Math.sin(i * 1.9 + seed)]);
  const piaD = smooth(pia);
  const bottom = depth + Math.max(0, white);
  const vesselsAt = [0.22, 0.61, 0.86].map(t => t * width);
  const pen = vesselsAt[1] + 3.5;
  return <g transform={transform(at)}>
    <path d={`${piaD}L${f(width)} ${f(bottom)}L0 ${f(bottom)}Z`} fill={fill} stroke="none" />
    {white > 0 && <path d={`M0 ${f(depth)}L${f(width)} ${f(depth)}L${f(width)} ${f(bottom)}L0 ${f(bottom)}Z`} fill={whiteFill} fillOpacity={0.55} stroke="none" />}
    {white > 0 && chunks(fibres, 24).map((d, i) => <path key={`f${i}`} d={d} fill="none" stroke={tone.faint} strokeOpacity={0.55} {...line(0.6)} />)}
    {texture > 0 && chunks(somata, 24).map((d, i) => <path key={`s${i}`} d={d} fill={tone.dim} stroke="none" />)}
    {vessels && <path d={`M${f(pen - 0.8)} 0.6C${f(pen - 0.6)} ${f(depth * 0.3)} ${f(pen + 1.6)} ${f(depth * 0.55)} ${f(pen + 0.4)} ${f(depth * 0.8)}M${f(pen + 0.8)} 0.6C${f(pen + 1)} ${f(depth * 0.3)} ${f(pen + 3.2)} ${f(depth * 0.55)} ${f(pen + 2)} ${f(depth * 0.8)}`} fill="none" stroke={tone.dim} {...line(0.6)} />}
    {boundaries && <path d={L.slice(1).filter(l => l.name !== 'WM').map(l => `M0 ${f(l.top)}L${f(width)} ${f(l.top)}`).join('')} fill="none" stroke={boundaryColour} strokeOpacity={0.7} strokeDasharray="2 3" {...line(0.6)} />}
    {white > 0 && <path d={`M0 ${f(depth)}C${f(width * 0.3)} ${f(depth + 0.6)} ${f(width * 0.7)} ${f(depth - 0.6)} ${f(width)} ${f(depth)}`} fill="none" stroke={tone.faint} {...line(0.7)} />}
    {/* the cut sides */}
    <path d={`M0 0L0 ${f(bottom)}M${f(width)} 0L${f(width)} ${f(bottom)}`} fill="none" stroke={tone.dim} {...line(0.7)} />
    {/* pia mater over the glial surface */}
    <path d={piaD} fill="none" stroke={stroke} {...line(1)} />
    <path d={smooth(pia.map(([x, y]) => [x, y + 1.1]))} fill="none" stroke={tone.faint} {...line(0.6)} />
    {vessels && <path d={vesselsAt.map((x, i) => dot(x, -1.4 - (i % 2) * 0.3, 1.5 + (i % 2) * 0.5)).join('')} fill={tone.fluid} stroke={stroke} {...line(0.7)} />}
  </g>;
}
