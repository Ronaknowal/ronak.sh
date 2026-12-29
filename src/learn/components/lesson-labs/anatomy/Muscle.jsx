import { smooth, tube } from './geom.js';
import { line, tone } from './palette.js';

/* Muscle, in three views, all drawn directly in the frame of the drawing that uses them.
 *  MuscleBelly   a whole muscle seen from the side: a spindle-shaped belly with a tendon at each
 *                end and its fascicles running from tendon to tendon.
 *  StriatedFibre one muscle fibre, enlarged: a cylinder with cross-striations and nuclei under
 *                its membrane.
 *  NerveTerminal a motor axon ending on a fibre: it loses its myelin, branches, and each branch
 *                ends in swellings (boutons) pressed into the fibre's surface (the end plate). */

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** From `from` to `to` (tendon tip to tendon tip); `width` is the belly's full width. */
export function MuscleBelly({ from, to, width, fill = tone.muscle, stroke = tone.muscleLine, highlight, highlightOpacity = 0.28, fascicles = 5 }) {
  const ts = [0, 0.12, 0.2, 0.3, 0.42, 0.55, 0.68, 0.79, 0.88, 1], pts = ts.map(t => lerp(from, to, t));
  const w = [0.35, 0.5, 0.16 * width, 0.36 * width, 0.48 * width, 0.5 * width, 0.42 * width, 0.24 * width, 0.5, 0.35];
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]), ux = (to[0] - from[0]) / L, uy = (to[1] - from[1]) / L, nx = -uy, ny = ux;
  const lines = Array.from({ length: fascicles }, (_, i) => {
    const k = (i + 1) / (fascicles + 1) - 0.5;
    return [lerp(from, to, 0.14), ...[0.32, 0.5, 0.68].map((t, j) => { const c = lerp(from, to, t), half = [0.38, 0.5, 0.4][j] * width * 0.86; return [c[0] + nx * 2 * k * half, c[1] + ny * 2 * k * half]; }), lerp(from, to, 0.86)];
  });
  return <g>
    <path d={tube(pts, w, w, { capStart: true })} fill={fill} stroke={stroke} {...line(1)} />
    {highlight && <path d={tube(pts.slice(1, -1), w.slice(1, -1).map(v => v * 0.98), w.slice(1, -1).map(v => v * 0.98), { capStart: true })} fill={highlight} fillOpacity={highlightOpacity} stroke="none" />}
    {lines.map((p, i) => <path key={i} d={smooth(p)} fill="none" stroke={stroke} strokeOpacity={0.7} {...line(0.6)} />)}
  </g>;
}

/** A horizontal fibre from x0 to x1 centred on y, `r` its radius; striations every `pitch`. */
export function StriatedFibre({ x0, x1, y, r, pitch = 3, fill = tone.muscle, stroke = tone.muscleLine, nuclei = true }) {
  const stripes = [];
  for (let x = x0 + pitch; x < x1 - 1; x += pitch) stripes.push(`M${x.toFixed(2)} ${(y - r + 0.8).toFixed(2)}L${x.toFixed(2)} ${(y + r - 0.8).toFixed(2)}`);
  const nuc = nuclei ? [0.22, 0.58, 0.86].map((t, i) => [x0 + (x1 - x0) * t, y + (i % 2 ? r - 1.6 : -r + 1.6)]) : [];
  return <g>
    <path d={`M${x0 + r * 0.4} ${y - r}L${x1} ${y - r}L${x1} ${y + r}L${x0 + r * 0.4} ${y + r}A${r * 0.4} ${r} 0 0 1 ${x0 + r * 0.4} ${y - r}Z`} fill={fill} stroke={stroke} {...line(1)} />
    <path d={stripes.join('')} fill="none" stroke={stroke} strokeOpacity={0.75} {...line(0.6)} />
    {nuc.map(([x, yy], i) => <path key={i} d={`M${x - 2.2} ${yy}a2.2 0.9 0 1 0 4.4 0a2.2 0.9 0 1 0 -4.4 0`} fill={tone.tissue} stroke={stroke} {...line(0.6)} />)}
  </g>;
}

/** The axon arrives from `from` (with myelin up to `bare`), branches over the fibre's surface at
 *  height `surface`, between x0 and x1, ending in boutons. */
export function NerveTerminal({ from, bare, surface, x0, x1, stroke = tone.outline, fill = tone.tissue, boutons = 7 }) {
  const fork = [bare[0], surface - 3.4];
  const ends = Array.from({ length: boutons }, (_, i) => [x0 + (x1 - x0) * i / (boutons - 1), surface - 1 + (i % 2) * 0.6]);
  const branches = ends.map((e, i) => smooth([fork, [lerp(fork, e, 0.5)[0], surface - 3.2 + (i % 3) * 0.4], e]));
  return <g>
    <path d={tube([from, bare], [1.9, 1.9])} fill={tone.white} stroke={stroke} {...line(0.8)} />
    <path d={smooth([from, bare, fork])} fill="none" stroke={stroke} {...line(1.2)} />
    {branches.map((d, i) => <path key={i} d={d} fill="none" stroke={stroke} {...line(0.9)} />)}
    {ends.map(([x, y], i) => <path key={`b${i}`} d={`M${x - 2.2} ${y}a2.2 1.6 0 1 0 4.4 0a2.2 1.6 0 1 0 -4.4 0`} fill={fill} stroke={stroke} {...line(0.9)} />)}
  </g>;
}
