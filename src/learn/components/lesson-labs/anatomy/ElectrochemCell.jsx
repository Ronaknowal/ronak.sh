import { place, poly, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';
import { Microwire } from './Electrodes.jsx';

/* The three-electrode electrochemical cell and the instrument that drives it, drawn as they stand on
 * the bench.  Units as in the lesson canvases (a label is 10 units tall); placed with `at`.
 *  ElectrochemCell  a glass beaker seen from the side (walls with their thickness, a pouring lip, a
 *                   few graduation marks), filled to `level` (a fraction of its height) with saline
 *                   whose surface curves up at the glass (the meniscus), closed by a cell cap through
 *                   which three electrodes pass:
 *                     working    the electrode under test: an insulated microwire whose bare tip is
 *                                the only metal in the liquid;
 *                     reference  silver–silver chloride: a glass barrel filled with KCl solution, a
 *                                chlorided silver wire down its middle (the darker, rough end) and a
 *                                porous frit closing the bottom, so the liquids touch but do not mix;
 *                     counter    a platinum wire wound into a coil, far larger than the working tip.
 *                   Frame: the middle of the beaker's base at (0, 0), the beaker `w` wide and `h` tall,
 *                   rising along -y; the electrodes stand at x = `xs` (fractions of w, in the order
 *                   working, reference, counter) and stick out `stick` above the cap.
 *                   Landmarks: working, reference, counter (the working tip, the frit, the middle of
 *                   the coil); workingTop, referenceTop, counterTop (the upper ends, where leads clip
 *                   on); surface (the saline surface at the right-hand wall, inside); cap (the cap's
 *                   upper face, centre); base.
 *  Potentiostat     the instrument seen from the front, upper-left corner at (0, 0), `w` × `h`: a
 *                   display with the applied sine, two knobs and a row of three banana sockets
 *                   (working, reference, counter) at x = `jacks` (fractions of w).
 *                   Landmarks: jack0, jack1, jack2 (socket centres), display (its centre).
 *  TestLead         a flexible lead from `from` to `to` (both in the frame of the drawing, no `at`),
 *                   hanging by `sag`, ending in a crocodile clip whose jaws close on `to`.
 * Scale: not to scale.  A working microelectrode's tip is tens of micrometres, the beaker centimetres;
 * the tip is drawn many times too large so that it can be seen. */

const f = v => Math.round(v * 100) / 100;
const ring = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${f(-2 * r)} 0a${r} ${r} 0 1 0 ${f(2 * r)} 0`;

function cellGeometry({ w = 120, h = 90, level = 0.72, xs = [-0.28, 0.02, 0.3], stick = 16 }) {
  const capTop = -h - 5, top = capTop - stick;
  return {
    capTop, top, surface: -h * level,
    x: xs.map(u => u * w),
    tip: { working: -h * 0.24, reference: -h * 0.3, counter: -h * 0.14 },
  };
}

export function electrochemPoint(name, at, opts = {}) {
  const { w = 120 } = opts, g = cellGeometry(opts), [xw, xr, xc] = g.x;
  const local = {
    working: [xw, g.tip.working], reference: [xr, g.tip.reference], counter: [xc, (g.tip.counter + g.surface) / 2 + 4],
    workingTop: [xw, g.top], referenceTop: [xr, g.top], counterTop: [xc, g.top],
    surface: [w / 2 - 2, g.surface], cap: [0, g.capTop], base: [0, 0],
  }[name];
  return place(local, at);
}

export function ElectrochemCell({ at, w = 120, h = 90, level = 0.72, xs = [-0.28, 0.02, 0.3], stick = 16, glass = tone.pale, saline = tone.pale, salineOpacity = 0.1, colours = {}, stroke = tone.outline }) {
  const g = cellGeometry({ w, h, level, xs, stick }), [xw, xr, xc] = g.x, t = 1.6, L = -w / 2, R = w / 2;
  const cw = colours.working ?? tone.pale, cr = colours.reference ?? tone.outline, cc = colours.counter ?? tone.outline;
  // the glass: outer and inner outlines, rounded at the base, a lip turned out at the top and a spout on the left
  const outer = `M${f(L - 3)} ${f(-h - 1)}Q${f(L)} ${f(-h)} ${f(L)} ${f(-h + 4)}V-3Q${f(L)} 0 ${f(L + 3)} 0H${f(R - 3)}Q${f(R)} 0 ${f(R)} -3V${f(-h + 2)}Q${f(R)} ${f(-h)} ${f(R + 1.5)} ${f(-h - 0.5)}`;
  const inner = `M${f(L + t)} ${f(-h + 4)}V${f(-3 - t * 0.2)}Q${f(L + t)} ${f(-t)} ${f(L + 3)} ${f(-t)}H${f(R - 3)}Q${f(R - t)} ${f(-t)} ${f(R - t)} ${f(-3 - t * 0.2)}V${f(-h + 2)}`;
  const s = g.surface, men = 1.8;
  const liquid = `M${f(L + t)} ${f(s - men)}Q${f(L + t + 2)} ${f(s)} ${f(L + t + 6)} ${f(s)}H${f(R - t - 6)}Q${f(R - t - 2)} ${f(s)} ${f(R - t)} ${f(s - men)}V${f(-3)}Q${f(R - t)} ${f(-t)} ${f(R - 3)} ${f(-t)}H${f(L + 3)}Q${f(L + t)} ${f(-t)} ${f(L + t)} -3Z`;
  const surfaceLine = `M${f(L + t)} ${f(s - men)}Q${f(L + t + 2)} ${f(s)} ${f(L + t + 6)} ${f(s)}H${f(R - t - 6)}Q${f(R - t - 2)} ${f(s)} ${f(R - t)} ${f(s - men)}`;
  const marks = [0.25, 0.45, 0.65].map(u => `M${f(R - 9)} ${f(-h * u)}h6`).join('');
  // reference electrode: barrel, filling, silver wire with its chlorided end, frit
  const rb = 3.4, rTip = g.tip.reference, fritH = 4;
  const barrel = `M${f(xr - rb)} ${f(g.capTop + 2)}V${f(rTip - 1.5)}Q${f(xr - rb)} ${f(rTip)} ${f(xr - rb + 1.5)} ${f(rTip)}H${f(xr + rb - 1.5)}Q${f(xr + rb)} ${f(rTip)} ${f(xr + rb)} ${f(rTip - 1.5)}V${f(g.capTop + 2)}`;
  const chlor = Array.from({ length: 9 }, (_, i) => [xr + (i % 2 ? 0.7 : -0.7), rTip - fritH - 2 - i * 1.6]);
  // counter electrode: a straight platinum wire, then a coil
  const coilTop = g.surface + 6, coilBot = g.tip.counter, turns = 6, cr2 = 5.5;
  const pitch = (coilBot - coilTop) / turns;
  // the coil as a helix seen from the side: the half of each turn behind the axis is drawn faint
  const helix = Array.from({ length: turns * 24 + 1 }, (_, i) => {
    const a = i / 24 * 2 * Math.PI;
    return [xc - cr2 * Math.cos(a), coilTop + pitch * i / 24 + cr2 * 0.32 * Math.sin(a), Math.sin(a) >= 0];
  });
  const back = [], front = [];
  for (let i = 1; i < helix.length; i += 1) (helix[i][2] && helix[i - 1][2] ? front : back).push(poly([helix[i - 1], helix[i]]));
  return <g transform={transform(at)}>
    {/* saline */}
    <path d={liquid} fill={saline} fillOpacity={salineOpacity} stroke="none" />
    <path d={surfaceLine} fill="none" stroke={saline} strokeOpacity={0.8} {...line(0.9)} />
    {/* counter: back half of the coil, behind the liquid's surface line */}
    <path d={back.join('')} fill="none" stroke={cc} strokeOpacity={0.6} {...line(1)} />
    <path d={`M${f(xc)} ${f(g.top)}V${f(coilTop)}L${f(xc - cr2)} ${f(coilTop)}`} fill="none" stroke={cc} {...line(1.3)} />
    <path d={front.join('')} fill="none" stroke={cc} {...line(1.3)} />
    {/* reference */}
    <path d={`M${f(xr)} ${f(g.top)}V${f(g.capTop + 2)}`} fill="none" stroke={cr} {...line(1.2)} />
    <path d={`${barrel}Z`} fill={tone.fluid} fillOpacity={0.9} stroke="none" />
    <path d={`M${f(xr - rb + 0.9)} ${f(rTip - fritH)}H${f(xr + rb - 0.9)}V${f(rTip - 0.6)}H${f(xr - rb + 0.9)}Z`} fill={tone.white} stroke={cr} {...line(0.6)} />
    <path d={Array.from({ length: 4 }, (_, i) => `M${f(xr - rb + 1.2 + i * 1.5)} ${f(rTip - 0.8)}l1.2 ${f(-fritH + 0.6)}`).join('')} fill="none" stroke={tone.faint} {...line(0.5)} />
    <path d={`M${f(xr)} ${f(g.capTop + 1)}V${f(chlor[chlor.length - 1][1])}`} fill="none" stroke={tone.pale} strokeOpacity={0.8} {...line(0.9)} />
    <path d={poly(chlor)} fill="none" stroke={cr} {...line(1.6)} />
    <path d={barrel} fill="none" stroke={glass} strokeOpacity={0.85} {...line(0.9)} />
    {/* working */}
    <Microwire at={{ x: xw, y: g.tip.working }} length={g.tip.working - g.top} bare={11} width={4} metal={cw} stroke={stroke} />
    {/* the glass, drawn over the liquid */}
    <path d={outer} fill="none" stroke={glass} {...line(1.2)} />
    <path d={inner} fill="none" stroke={glass} strokeOpacity={0.55} {...line(0.7)} />
    <path d={marks} fill="none" stroke={glass} strokeOpacity={0.5} {...line(0.6)} />
    {/* the cell cap, with the three electrodes passing through it */}
    <rect x={f(L - 1)} y={f(g.capTop)} width={f(w + 2.5)} height={5} rx={1} fill={tone.bone} stroke={stroke} {...line(0.9)} />
    {[xw, xr, xc].map((x, i) => <rect key={i} x={f(x - (i === 1 ? 4.4 : 2.6))} y={f(g.capTop - 2)} width={i === 1 ? 8.8 : 5.2} height={2.4} rx={0.6} fill={tone.grey} stroke={stroke} {...line(0.7)} />)}
  </g>;
}

/* ------------------------------------------------------------------ the instrument */

export function potentiostatPoint(name, at, { w = 100, h = 30, jacks = [0.56, 0.72, 0.88] } = {}) {
  const local = { display: [w * 0.2, h * 0.45], ...Object.fromEntries(jacks.map((u, i) => [`jack${i}`, [w * u, h * 0.68]])) }[name];
  return place(local, at);
}

export function Potentiostat({ at, w = 100, h = 30, jacks = [0.56, 0.72, 0.88], jackColours = [], stroke = tone.outline, fill = tone.skin, traceColour = tone.pale }) {
  const dx = w * 0.05, dy = h * 0.18, dw = w * 0.3, dh = h * 0.56;
  const sine = Array.from({ length: 25 }, (_, i) => [dx + 2 + (dw - 4) * i / 24, dy + dh / 2 - dh * 0.3 * Math.sin(2 * Math.PI * 1.5 * i / 24)]);
  return <g transform={transform(at)}>
    <rect x={0} y={0} width={f(w)} height={f(h)} rx={2} fill={fill} stroke={stroke} {...line(1.3)} />
    <rect x={1.6} y={1.6} width={f(w - 3.2)} height={f(h - 3.2)} rx={1.2} fill="none" stroke={tone.faint} strokeOpacity={0.5} {...line(0.6)} />
    <rect x={f(dx)} y={f(dy)} width={f(dw)} height={f(dh)} rx={0.8} fill={tone.fluid} stroke={stroke} {...line(0.9)} />
    <path d={poly(sine)} fill="none" stroke={traceColour} {...line(0.9)} />
    {[0.42, 0.5].map((u, i) => <g key={i}>
      <path d={ring(w * u - 1, h * 0.36, h * 0.12)} fill={tone.grey} stroke={stroke} {...line(0.8)} />
      <path d={`M${f(w * u - 1)} ${f(h * 0.36)}l${f(h * 0.06)} ${f(-h * 0.1)}`} fill="none" stroke={tone.pale} {...line(0.8)} />
    </g>)}
    {jacks.map((u, i) => <g key={i}>
      <path d={ring(w * u, h * 0.68, h * 0.11)} fill={tone.grey} stroke={jackColours[i] ?? stroke} {...line(1.1)} />
      <path d={ring(w * u, h * 0.68, h * 0.045)} fill={tone.fluid} stroke="none" />
    </g>)}
  </g>;
}

/** A lead hanging from `from` to `to`, ending in a crocodile clip closed on `to` (jaws pointing down). */
export function TestLead({ from, to, sag = 6, colour = tone.outline, clip = true, width = 1.4 }) {
  // down out of the socket, across, and down into the top of the clip
  const end = [to[0], to[1] - 8], above = [to[0], to[1] - 14 - sag * 0.5];
  const mid = [(from[0] + to[0]) / 2, Math.max(from[1] + 8, above[1] - 2) + sag * 0.3];
  const d = smooth([from, [from[0], from[1] + 5], mid, above, end]);
  const [x, y] = to;
  return <g>
    <path d={d} fill="none" stroke={colour} {...line(width)} />
    {clip && <g>
      <path d={`M${f(x - 2)} ${f(y - 8)}H${f(x + 2)}V${f(y - 5)}L${f(x + 1.8)} ${f(y + 1)}L${f(x + 0.6)} ${f(y - 4.6)}H${f(x - 0.6)}L${f(x - 1.8)} ${f(y + 1)}L${f(x - 2)} ${f(y - 5)}Z`} fill={tone.bone} stroke={colour} {...line(0.9)} />
    </g>}
  </g>;
}
