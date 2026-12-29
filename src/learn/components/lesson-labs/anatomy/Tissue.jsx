import { smooth } from './geom.js';
import { line, tone } from './palette.js';

/* Layers under the skin, cut straight down, drawn directly in the frame of the drawing.
 *  SkinLayers   epidermis (a thin top layer), dermis, and the fat beneath in rounded lobules.
 *  MuscleCross  muscle cut across: fascicles (bundles) wrapped in connective tissue, each packed
 *               with fibres seen end-on.  Fibres are drawn as small rings; fascicleLayout gives their
 *               centres so that a drawing can pick out the fibres of one motor unit. */

const ring = (x, y, r) => `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export function SkinLayers({ x0, x1, top, epidermis = 2, dermis = 6, fat = 14 }) {
  const y1 = top + epidermis, y2 = y1 + dermis, y3 = y2 + fat;
  const lobules = [];
  const lr = Math.min(4, fat * 0.2);
  for (let x = x0 + lr + 1, i = 0; x < x1 - lr - 1; x += lr * 2.3, i += 1) lobules.push(ring(x, y2 + fat * (i % 2 ? 0.68 : 0.32), lr));
  const papillae = [];
  for (let x = x0; x < x1; x += 6) papillae.push([x, y1 + (Math.round(x / 6) % 2 ? 0.9 : -0.2)]);
  return <g>
    <path d={`M${x0} ${top}L${x1} ${top}L${x1} ${y3}L${x0} ${y3}Z`} fill={tone.fat} stroke="none" />
    <path d={`M${x0} ${top}L${x1} ${top}L${x1} ${y2}L${x0} ${y2}Z`} fill={tone.skin} stroke="none" />
    <path d={`M${x0} ${top}L${x1} ${top}L${x1} ${y1}L${x0} ${y1}Z`} fill={tone.tissue} stroke="none" />
    <path d={`M${x0} ${top}L${x1} ${top}`} fill="none" stroke={tone.outline} {...line(1.3)} />
    <path d={smooth(papillae)} fill="none" stroke={tone.faint} {...line(0.7)} />
    <path d={`M${x0} ${y2}L${x1} ${y2}`} fill="none" stroke={tone.faint} {...line(0.7)} />
    <path d={lobules.join('')} fill="none" stroke={tone.dim} {...line(0.7)} />
    <path d={`M${x0} ${y3}L${x1} ${y3}`} fill="none" stroke={tone.faint} {...line(0.9)} />
  </g>;
}

/** Fascicles side by side between x0 and x1, from y0 to y1. */
export function fascicleLayout({ x0, x1, y0, y1, count = 5, r = 1.6 }) {
  const w = (x1 - x0) / count, fascicles = [], fibres = [];
  for (let i = 0; i < count; i += 1) {
    const a = x0 + i * w + 1.4, b = a + w - 2.8, wob = (i % 2 ? 1.6 : -1.2);
    fascicles.push([[a + 3, y0 + 1 + wob], [(a + b) / 2, y0 + 0.2], [b - 3, y0 + 1.4 - wob], [b, (y0 + y1) / 2], [b - 2.6, y1 - 1.2 + wob], [(a + b) / 2, y1 - 0.2], [a + 2.6, y1 - 1.4 - wob], [a, (y0 + y1) / 2]]);
    const pitch = 2 * r + 0.9;
    for (let y = y0 + 2.6 + r, row = 0; y < y1 - 2.4 - r; y += pitch * 0.88, row += 1) {
      for (let x = a + 2.6 + r + (row % 2) * pitch / 2; x < b - 2.4 - r; x += pitch) fibres.push([x, y, i]);
    }
  }
  return { fascicles, fibres };
}

export function MuscleCross({ layout, fill = tone.muscle, stroke = tone.muscleLine, r = 1.6, x0, x1, y0, y1 }) {
  return <g>
    <path d={`M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z`} fill={tone.tissue} stroke={tone.faint} {...line(0.9)} />
    {layout.fascicles.map((f, i) => <path key={i} d={smooth(f, true)} fill={fill} stroke={stroke} {...line(0.9)} />)}
    {/* separate rings, not one long path: a path of hundreds of arcs is slow to measure */}
    <g fill="none" stroke={stroke} strokeOpacity={0.6} {...line(0.5)}>{layout.fibres.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
  </g>;
}
