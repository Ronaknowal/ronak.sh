import { ellipse, place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* The retina cut across, as in a textbook drawing of its layers.  Frame: the section runs from
 * x = 0 to x = `width` (default 140); y = 0 is the outer edge of the pigment epithelium and depth
 * grows downwards, so the light, which enters through the front of the eye, comes from BELOW and
 * crosses the ganglion and bipolar cells before it reaches the photoreceptors at the top.
 * From the top: the pigment epithelium (dark), the photoreceptors' outer segments (rods long and
 * thin, cones short and tapered), their inner segments, the outer nuclear layer (their nuclei),
 * the outer plexiform layer (where cone pedicles and rod spherules meet horizontal and bipolar
 * cells), the inner nuclear layer (horizontal, bipolar and amacrine cell bodies), the inner
 * plexiform layer (bipolar terminals on ganglion-cell dendrites), the ganglion cell layer and the
 * nerve fibre layer, where ganglion-cell axons run to the optic disc (to the right here).
 * `cones` lists the cones' x positions (default seven, evenly spaced); rods stand between them.
 * The cell of `centre` (an index of `cones`, default the middle one) is the centre of one
 * receptive field: its pedicle feeds the bipolar cell under it, which feeds the ganglion cell.  A
 * horizontal cell spreads under the cones from `surround[0]` to `surround[1]` (indices; default
 * all), touching each pedicle: the surround.  An amacrine cell is drawn faintly (`amacrine`).
 * Colours: `coneColour` (every cone), `centreColour` (the centre cone), `horizontalColour`,
 * `bipolarColour`, `ganglionColour`; `layerLabels` is left to the drawing (see retinaLayers).
 * Landmarks (retinaPoint, with { index } for one cone): rpe, cone (outer segment), inner (inner
 * segment), nucleus, pedicle, rod (the rod between cones index and index + 1), horizontal (soma),
 * horizontalTip (the contact under cone index), bipolar (soma), bipolarDendrite (its top),
 * bipolarTerminal, amacrine, ganglion (soma), axon (where its axon leaves at the right edge).
 * retinaLayers() gives the depth of each layer ({ name, top, bottom }).
 * Proportions after textbook drawings of a primate retina outside the fovea (about 0.25 mm
 * thick); cells are far fewer than in life and the cone outer segments are drawn larger. */

const f = v => v.toFixed(2);
const ring = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

const L = { rpe: [0, 5], outer: [5, 17], inner: [17, 25], onl: [25, 37], opl: [37, 43], inl: [43, 60], ipl: [60, 71], gcl: [71, 80], nfl: [80, 85] };
export const retinaLayers = () => Object.entries(L).map(([name, [top, bottom]]) => ({ name, top, bottom }));
const DEPTH = 85;

const defCones = width => Array.from({ length: 7 }, (_, i) => width * (i + 0.5) / 7);

function geom({ width = 140, cones, centre, surround }) {
  const cx = cones ?? defCones(width), c = centre ?? Math.floor(cx.length / 2), s = surround ?? [0, cx.length - 1];
  const hx = (cx[s[0]] + cx[s[1]]) / 2 + (cx[1] - cx[0]) * 0.35;
  return { cx, c, s, hx, bx: cx[c], gx: cx[c] + 2 };
}

export function retinaPoint(name, at, opts = {}) {
  const { cx, c, hx, bx, gx } = geom(opts), i = opts.index ?? c, x = cx[Math.min(cx.length - 1, i)];
  const local = {
    rpe: [x, 2.5], cone: [x, 13], inner: [x, 21], nucleus: [x, 27.5], pedicle: [x, 40.2], rod: [(x + (cx[i + 1] ?? x + 10)) / 2, 10],
    horizontal: [hx, 46.5], horizontalTip: [x, 42.4], bipolar: [bx, 52], bipolarDendrite: [bx, 42.6], bipolarTerminal: [bx, 66.5],
    amacrine: [bx - 14, 57.5], ganglion: [gx, 75.5], axon: [opts.width ?? 140, 82.4],
  }[name] ?? [x, 0];
  return place(local, at);
}

export function Retina({ at, width = 140, cones, centre, surround, amacrine = true, coneColour, centreColour, horizontalColour, bipolarColour, ganglionColour, stroke = tone.outline, fill = tone.tissue }) {
  const { cx, c, s, hx, bx, gx } = geom({ width, cones, centre, surround });
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.6) };
  const pitch = cx.length > 1 ? cx[1] - cx[0] : 20;
  // rods: in every gap, and in the margins
  const rods = [];
  const gaps = [[cx[0] - pitch / 2, cx[0]], ...cx.slice(0, -1).map((x, i) => [x, cx[i + 1]]), [cx[cx.length - 1], cx[cx.length - 1] + pitch / 2]];
  gaps.forEach(([a, b], g) => {
    const n = Math.max(1, Math.round((b - a) / 6.5) - (g === 0 || g === gaps.length - 1 ? 0 : 1));
    for (let k = 1; k <= n; k += 1) {
      const x = a + (b - a) * k / (n + 1);
      if (x > 1.2 && x < width - 1.2) rods.push([x, 28.5 + ((rods.length * 7) % 5) * 1.5]);
    }
  });
  const rodD = rods.map(([x]) => `M${f(x - 0.85)} 5.4H${f(x + 0.85)}V17H${f(x - 0.85)}Z`).join('');
  const rodDiscs = rods.map(([x]) => [8, 10.5, 13, 15.5].map(y => `M${f(x - 0.85)} ${y}h1.7`).join('')).join('');
  const rodInner = rods.map(([x]) => smooth([[x - 0.9, 17], [x - 1.15, 21], [x - 0.6, 25], [x + 0.6, 25], [x + 1.15, 21], [x + 0.9, 17]], true)).join('');
  const rodFibre = rods.map(([x, ny]) => `M${f(x)} 25V${f(ny - 1.1)}M${f(x)} ${f(ny + 1.1)}V${f(37.6)}`).join('');
  const rodNuc = rods.map(([x, ny]) => ring(x, ny, 1.15)).join('');
  const rodSph = rods.map(([x]) => ring(x, 38.4, 0.85)).join('');
  const coneOuter = x => smooth([[x - 2, 17], [x - 1.3, 13], [x - 0.5, 9.6], [x, 8.8], [x + 0.5, 9.6], [x + 1.3, 13], [x + 2, 17]], true);
  const coneInner = x => smooth([[x - 2, 17], [x - 2.7, 20.6], [x - 1.8, 24.6], [x, 25.6], [x + 1.8, 24.6], [x + 2.7, 20.6], [x + 2, 17]], true);
  const pedicle = x => `M${f(x - 0.6)} 36.4L${f(x - 2.4)} 39.8Q${f(x - 2.6)} 41.1 ${f(x - 1.4)} 41.1L${f(x + 1.4)} 41.1Q${f(x + 2.6)} 41.1 ${f(x + 2.4)} 39.8L${f(x + 0.6)} 36.4Z`;
  const coneFill = i => (i === c ? centreColour : coneColour);
  // horizontal cell: soma in the top of the INL, dendrites along the OPL, a knob under each pedicle
  const hs = cx.slice(s[0], s[1] + 1);
  const hDend = hs.map(x => smooth([[hx + (x - hx) * 0.1, 45.4], [hx + (x - hx) * 0.55, 43.6], [x, 42.6]])).join('');
  const hKnobs = hs.map(x => ring(x, 42.4, 0.75)).join('');
  const hc = horizontalColour ?? tone.outline;
  const bc = bipolarColour ?? tone.outline;
  const gc = ganglionColour ?? tone.outline;
  return <g transform={transform(at)}>
    {/* layers: tissue, the pigment epithelium on top, faint limiting membranes */}
    <path d={`M0 0H${width}V${DEPTH}H0Z`} fill={fill} stroke="none" />
    <path d={`M0 0H${width}V5H0Z`} fill={tone.muscle} stroke="none" />
    <path d={Array.from({ length: Math.ceil(width / 6) }, (_, i) => `M${f(i * 6)} 5Q${f(i * 6 + 3)} 3.4 ${f(i * 6 + 6)} 5`).join('')} fill="none" stroke={tone.muscleLine} {...line(0.5)} />
    <path d={Array.from({ length: Math.ceil(width / 6) }, (_, i) => ring(i * 6 + 3, 2.2, 0.55)).join('')} fill={tone.dim} stroke="none" />
    <path d={`M0 25H${width}`} fill="none" stroke={tone.dim} strokeDasharray="1.2 1.6" {...line(0.5)} />
    <path d={`M0 ${DEPTH}H${width}`} fill="none" stroke={stroke} {...line(0.9)} />
    <path d={`M0 0H${width}`} fill="none" stroke={tone.faint} {...line(0.7)} />
    {/* rods */}
    <path d={rodD} fill={tone.white} stroke={tone.faint} {...line(0.5)} />
    <path d={rodDiscs} fill="none" stroke={tone.dim} {...line(0.4)} />
    <path d={rodInner} fill={tone.grey} stroke={tone.faint} {...line(0.5)} />
    <path d={rodFibre} fill="none" stroke={tone.faint} {...line(0.5)} />
    <path d={rodNuc} fill={tone.bone} stroke={tone.faint} {...line(0.5)} />
    <path d={rodSph} fill={tone.grey} stroke={tone.faint} {...line(0.5)} />
    {/* cones */}
    {cx.map((x, i) => <g key={i}>
      <path d={coneOuter(x)} fill={coneFill(i) ?? tone.white} fillOpacity={coneFill(i) ? 0.8 : 1} stroke={coneFill(i) ?? tone.faint} {...line(0.6)} />
      <path d={[11, 13, 15].map(y => `M${f(x - 1.4 + (17 - y) * 0.04)} ${y}h${f(2.8 - (17 - y) * 0.08)}`).join('')} fill="none" stroke={tone.dim} {...line(0.4)} />
      <path d={coneInner(x)} fill={tone.grey} stroke={coneFill(i) ?? tone.outline} {...line(0.6)} />
      <path d={smooth(ellipse(x, 27.6, 1.7, 2.1, 0, 360, 16), true)} fill={tone.bone} stroke={coneFill(i) ?? tone.outline} {...line(0.6)} />
      <path d={`M${f(x)} 29.7V36.6`} fill="none" stroke={coneFill(i) ?? tone.outline} {...line(0.8)} />
      <path d={pedicle(x)} fill={tone.grey} stroke={coneFill(i) ?? tone.outline} {...line(0.7)} />
    </g>)}
    {/* amacrine cell, faint */}
    {amacrine && <g>
      <path d={ring(bx - 14, 57.6, 2.2)} fill={tone.tissue} stroke={tone.faint} {...line(0.6)} />
      <path d={smooth([[bx - 14, 59.8], [bx - 20, 63], [bx - 30, 64.5]]) + smooth([[bx - 14, 59.8], [bx - 8, 63.6], [bx + 6, 64.6]])} {...thin} />
    </g>}
    {/* horizontal cell: the surround */}
    <path d={hDend} fill="none" stroke={hc} {...line(1.1)} />
    <path d={hKnobs} fill={hc} stroke="none" />
    <path d={smooth(ellipse(hx, 46.6, 3.4, 2.2, 0, 360, 18), true)} fill={tone.tissue} stroke={hc} {...line(0.9)} />
    {/* bipolar cell under the centre cone */}
    <path d={smooth([[bx, 49.6], [bx - 0.3, 46], [bx, 42.6]])} fill="none" stroke={bc} {...line(1.1)} />
    <path d={`M${f(bx - 1.6)} 42.4l1.6 -0.9 1.6 0.9`} fill="none" stroke={bc} {...line(0.9)} />
    <path d={smooth(ellipse(bx, 52, 2, 2.9, 0, 360, 16), true)} fill={tone.tissue} stroke={bc} {...line(0.9)} />
    <path d={smooth([[bx, 54.9], [bx + 0.4, 60], [bx, 65.6]])} fill="none" stroke={bc} {...line(1.1)} />
    <path d={ring(bx - 1, 66.2, 0.9) + ring(bx + 1.1, 66.6, 0.9)} fill={bc} stroke="none" />
    {/* ganglion cell: dendrites up into the IPL, the axon along the nerve fibre layer to the right */}
    <path d={smooth([[gx - 1, 73], [gx - 1.6, 70], [bx - 0.4, 67.4]]) + smooth([[gx + 1, 73], [gx + 4, 69.4], [gx + 8, 67.6]]) + smooth([[gx - 2, 73.6], [gx - 7, 70.6], [gx - 11, 69]])} fill="none" stroke={gc} {...line(1)} />
    <path d={smooth(ellipse(gx, 75.6, 3.3, 2.8, 0, 360, 18), true)} fill={tone.tissue} stroke={gc} {...line(1)} />
    <path d={smooth([[gx + 2.6, 77.4], [gx + 6, 81.6], [gx + 12, 82.4], [width, 82.4]])} fill="none" stroke={gc} {...line(1.1)} />
    {/* other axons in the fibre layer */}
    <path d={`M0 81.4H${f(width)}M0 83.4H${f(width)}`} fill="none" stroke={tone.dim} {...line(0.5)} />
  </g>;
}

