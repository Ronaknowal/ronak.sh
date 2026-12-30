import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './DrShared.jsx';
import { ProbeShank, probePoint, Pyramidal, UtahArray, utahPoint } from '../anatomy/index.js';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { Headstage, headstagePoint, Monitor, monitorPoint } from '../anatomy/Chip.jsx';
import { RodentDorsal, rodentDorsalPoint } from '../anatomy/RodentDorsal.jsx';
import { useId } from 'react';
import { bump } from '../../../data/neuro-manifolds-model.js';

/* Drawings for Dimensionality Reduction & Manifold Analysis for Neural Data.
 * Amber is the jet and its angle, blue the mains pressure, neutral the recorded gauges and bins,
 * salmon noise and anything that is not a shared cause. The angle along the ring is a cyclic scale
 * (amber, salmon, blue, pale grey and back), always with a printed key. Every label has a line of its
 * own or is clamped inside the drawing; no line is drawn through a label. */

const TAU = 2 * Math.PI;
const STOPS = [[0xe4, 0xb7, 0x52], [0xf0, 0x8a, 0x7a], [0x8a, 0xb4, 0xf8], [0xcf, 0xc9, 0xbd]];
/** Colour of a direction (radians) on the cyclic scale. */
export function angleInk(a) {
  const u = (((a % TAU) + TAU) % TAU) / TAU * 4, i = Math.floor(u) % 4, f = u - Math.floor(u);
  const p = STOPS[i], q = STOPS[(i + 1) % 4];
  const c = p.map((v, k) => Math.round(v + (q[k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

/** The printed key of the cyclic scale: a small wheel with four named directions. */
export function AngleKey({ x, y, r = 13, label = 'jet direction' }) {
  const out = [];
  for (let k = 0; k < 36; k += 1) {
    const a0 = TAU * k / 36, a1 = TAU * (k + 1) / 36;
    out.push(<L key={`w${k}`} plain c={angleInk(a0)} sw={4} p={[[x + r * Math.cos(a0), y - r * Math.sin(a0)], [x + r * Math.cos(a1), y - r * Math.sin(a1)]]} />);
  }
  out.push(<T key="wl" x={x + r + 6} y={y + 3.5} a="start" c={ink.muted}>{label}</T>);
  out.push(<T key="w0" x={x + r + 6} y={y + 15} a="start" c={ink.muted}>0° amber, 90° salmon,</T>);
  out.push(<T key="w1" x={x + r + 6} y={y + 27} a="start" c={ink.muted}>180° blue, 270° grey</T>);
  return out;
}

/* ------------------------------------------------ D1. from tissue to a matrix */

const RASTER = [[3, 9, 14, 29, 31, 49], [12, 40, 44, 47, 61], [22, 25, 57], [6, 30, 39, 46, 63, 66]];
export function TissueFigure() {
  const clip = useId().replace(/:/g, '');
  return <Figure id="dr-tissue">
    <Canvas label="Schematic, not to scale. A silicon probe shank with four recording sites near its tip stands in a slab of cortex among pyramidal neurons. Each site's threshold crossings become a row of event ticks over 4 seconds. Counting the ticks in 1-second bins gives a matrix whose rows are bins and whose columns are sites." height={246} max={330}>
      {E => {
        const out = [], w1 = Math.min(118, E * 0.42), sites = [34, 56, 78, 100];
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>tissue</T>);
        const tipY = 114, ps = 1.6, probe = { x: w1 / 2, y: tipY, scale: ps };
        const siteAt = i => probePoint('site', probe, { layout: 'column', sites: 4, index: i });
        out.push(<Units key="tissue">
          <CortexSlab at={{ x: 2, y: 18 }} width={w1 - 4} depth={100} white={0} boundaries={false} texture={0.5} vessels={false} />
          {/* the slab is a cut block: a dendrite that reaches its side or floor is cut there */}
          <clipPath id={clip}><path d={`M2.6 0H${(w1 - 2.6).toFixed(2)}V117.4H2.6Z`} /></clipPath>
          <g clipPath={`url(#${clip})`}>{[[25, 58], [w1 - 25, 50], [26, 100], [w1 - 25, 92]].map(([x, y], i) => <Pyramidal key={i} at={{ x, y, scale: 0.45 }} apical={(y - 18 - 7) / 0.45 - 26} length={10} collaterals={false} />)}</g>
          <ProbeShank at={probe} length={(tipY - 18) / ps} layout="column" sites={4} base={false} siteFill={ink.jet} />
        </Units>);
        out.push(<T key="sh" x={w1 / 2} y={132} c={ink.muted}>shank, 4 sites</T>);
        const x0 = w1 + 18, x1 = E - 6, tmax = 70;
        out.push(<T key="rh" x={x0} y={11} a="start" c={ink.muted}>events</T>);
        RASTER.forEach((row, i) => {
          const y = sites[i];
          out.push(<L key={`ra${i}`} plain c={ink.axis} sw={1} p={[[x0, y], [x1, y]]} />);
          row.forEach((t, j) => out.push(<L key={`t${i}-${j}`} plain c={ink.neutral} sw={1.6} p={[[x0 + (x1 - x0) * t / tmax, y - 8], [x0 + (x1 - x0) * t / tmax, y]]} />));
          out.push(<L key={`ar${i}`} c={ink.axis} sw={1} dash="2 3" p={[[w1 / 2 + 9, siteAt(3 - i)[1]], [x0 - 10, y], [x0 - 3, y]]} />);
        });
        [0, 1, 2, 3, 4].forEach(k => {
          const x = x0 + (x1 - x0) * k * 17.5 / tmax;
          out.push(<L key={`b${k}`} plain c={ink.jet} sw={1} dash="3 3" p={[[x, 22], [x, 106]]} />);
        });
        out.push(<T key="bl" x={x1} y={120} a="end" c={ink.jet}>1 s bins</T>);
        const top = 158, cw = Math.min(30, (E - 96) / 4), mx = E - 8 - 4 * cw;
        out.push(<L key="toM" c={ink.text} sw={1.4} p={[[mx + 2 * cw, 110], [mx + 2 * cw, top - 3]]} />);
        out.push(<T key="toMl" x={mx + 2 * cw - 6} y={138} a="end" c={ink.muted}>count</T>);
        out.push(<T key="mh" x={4} y={top - 10} a="start" c={ink.muted}>counts K per bin</T>);
        const counts = [0, 1, 2, 3].map(k => RASTER.map(row => row.filter(t => t >= k * 17.5 && t < (k + 1) * 17.5).length));
        for (let r = 0; r <= 4; r += 1) out.push(<L key={`gh${r}`} plain c={ink.axis} sw={1} p={[[mx, top + r * 16], [mx + 4 * cw, top + r * 16]]} />);
        for (let c = 0; c <= 4; c += 1) out.push(<L key={`gv${c}`} plain c={ink.axis} sw={1} p={[[mx + c * cw, top], [mx + c * cw, top + 64]]} />);
        counts.forEach((row, r) => row.forEach((v, c) => out.push(<T key={`mv${r}-${c}`} x={mx + c * cw + cw / 2} y={top + r * 16 + 12} c={ink.text}>{String(v)}</T>)));
        [0, 1, 2, 3].forEach(r => out.push(<T key={`rl${r}`} x={mx - 5} y={top + r * 16 + 12} a="end" c={ink.muted}>{`bin ${r + 1}`}</T>));
        out.push(<T key="cl" x={E - 6} y={top + 80} a="end" c={ink.muted}>column = site</T>);
        out.push(<T key="rw" x={4} y={top + 80} a="start" c={ink.muted}>row = bin</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Schematic. Each tick is a threshold crossing; each row of the matrix is one second, each column one site. With N sites the matrix has N columns, however many seconds are recorded.</p>
  </Figure>;
}

/* ------------------------------------------------ D2. the field */

export function FieldFigure() {
  return <Figure id="dr-field">
    <Canvas label="Seen from above: the rain gun in the middle of a field, a turntable with a barrel, its jet a narrow wedge pointing at about 40 degrees. Twelve rain gauges, each a round funnel, stand in a ring around it; the gauges the jet reaches are filled. A mains pipe brings water at pressure G." height={258} max={330}>
      {E => {
        const out = [], r = 82, cx = Math.min(E / 2, 4 + r + 14 + 6), cy = 134, aj = 0.7;
        out.push(<T key="gl" x={4} y={11} a="start" c={ink.text}>white ring: gauge i</T>);
        out.push(<T key="jl" x={4} y={25} a="start" c={ink.jet}>amber wedge: the jet, direction ξ</T>);
        out.push(<L key="field" plain close c={ink.axis} sw={1} p={Array.from({ length: 96 }, (_, k) => [cx + (r + 14) * Math.cos(TAU * k / 96), cy - (r + 14) * Math.sin(TAU * k / 96)])} />);
        const wedge = [[cx, cy], [cx + (r + 4) * Math.cos(aj - 0.16), cy - (r + 4) * Math.sin(aj - 0.16)], [cx + (r + 4) * Math.cos(aj + 0.16), cy - (r + 4) * Math.sin(aj + 0.16)]];
        out.push(<L key="jet" plain close c={ink.jet} fill={ink.jet} o={0.28} sw={1.4} p={wedge} />);
        out.push(<L key="jetdir" c={ink.jet} sw={1.8} p={[[cx, cy], [cx + 52 * Math.cos(aj), cy - 52 * Math.sin(aj)]]} />);
        // each gauge seen from above: the round rim of its funnel, the funnel's slope and the hole in the middle
        const ring = (x, y, rad, n = 24) => Array.from({ length: n }, (_, k) => [x + rad * Math.cos(TAU * k / n), y + rad * Math.sin(TAU * k / n)]);
        for (let i = 0; i < 12; i += 1) {
          const a = TAU * (i + 0.5) / 12, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a), wet = bump(a - aj, 4);
          out.push(<L key={`g${i}`} plain close c={ink.neutral} fill={wet > 0.3 ? ink.jet : ink.fill} o={wet > 0.3 ? Math.min(1, wet) : undefined} sw={1.3} p={ring(x, y, 6)} />);
          out.push(<L key={`gf${i}`} plain close c={ink.rule} sw={0.8} p={ring(x, y, 3.4, 18)} />);
          out.push(<L key={`gh${i}`} plain close c={ink.rule} fill={ink.ground} sw={0.6} p={ring(x, y, 1.1, 10)} />);
        }
        const ai = TAU * 3.5 / 12, arc = (rad, a1) => Array.from({ length: 25 }, (_, k) => [cx + rad * Math.cos(a1 * k / 24), cy - rad * Math.sin(a1 * k / 24)]);
        out.push(<L key="gi" plain close c={ink.text} sw={2.2} p={ring(cx + r * Math.cos(ai), cy - r * Math.sin(ai), 9, 30)} />);
        out.push(<L key="zero" plain c={ink.muted} sw={1} dash="2 3" p={[[cx + 8, cy], [cx + r + 14, cy]]} />);
        out.push(<T key="zl" x={cx + r + 18} y={cy + 3.5} a="start" c={ink.muted}>0°</T>);
        out.push(<L key="axi" c={ink.jet} sw={1.4} head={4} p={arc(30, aj)} />);
        out.push(<T key="axil" x={cx + 41 * Math.cos(0.3)} y={cy - 41 * Math.sin(0.3) + 3.5} c={ink.jet}>ξ</T>);
        out.push(<L key="aii" c={ink.text} sw={1.4} head={4} p={arc(52, ai)} />);
        out.push(<T key="aiil" x={cx + 63 * Math.cos(1.25)} y={cy - 63 * Math.sin(1.25) + 3.5} c={ink.text}>ξᵢ</T>);
        // the gun seen from above: a turntable with a tapering barrel along the jet and the nozzle at its end
        out.push(<L key="gun" plain close c={ink.text} fill={ink.fill} sw={1.4} p={ring(cx, cy, 7, 28)} />);
        const bx = Math.cos(aj), by = -Math.sin(aj), nx = -by, ny = bx;
        out.push(<L key="barrel" plain close c={ink.text} fill={ink.fill} sw={1.3} p={[[cx + 2 * bx + 3 * nx, cy + 2 * by + 3 * ny], [cx + 19 * bx + 1.6 * nx, cy + 19 * by + 1.6 * ny], [cx + 19 * bx - 1.6 * nx, cy + 19 * by - 1.6 * ny], [cx + 2 * bx - 3 * nx, cy + 2 * by - 3 * ny]]} />);
        out.push(<L key="nozzle" plain c={ink.jet} sw={2.4} p={[[cx + 19 * bx, cy + 19 * by], [cx + 22 * bx, cy + 22 * by]]} />);
        out.push(<L key="pipe" plain c={ink.pressure} sw={3} p={[[cx, cy + 6], [cx, cy + r + 30]]} />);
        out.push(<T key="pl" x={cx + 8} y={cy + r + 34} a="start" c={ink.pressure}>mains, pressure G</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Seen from above; the gauges and the gun are drawn larger than they would be on a real field. Both angles are measured from the dotted 0° line: ξ for the jet (amber arc), ξᵢ for gauge i (white arc). Gauges filled amber are the ones the jet reaches now. Narrowness ν: a large ν is a narrow jet. Two hidden things drive every gauge, the jet’s direction ξ and the pressure G.</p>
  </Figure>;
}

/* ------------------------------------------------ 3-D helpers */

/* Three gauges facing 0, 80 and 170 degrees, narrowness 2, peak 2: their clean rates trace a loop. */
const G3 = [0, 80, 170].map(d => d * Math.PI / 180);
export const rates3 = (xi, nu = 2) => G3.map(g => 0.1 + 2 * bump(xi - g, nu));
/* Oblique view: K1 to the right and down, K2 to the left and down, K3 up. */
const proj = ([x, y, z], E) => [E / 2 - 10 + 42 * x - 26 * y, 196 + 6 * x + 18 * y - 42 * z];
function axes3(out, E) {
  const o = proj([0, 0, 0], E);
  [[2.4, 0, 0], [0, 2.4, 0], [0, 0, 2.4]].forEach((p, i) => {
    const q = proj(p, E);
    out.push(<L key={`ax${i}`} c={ink.axis} sw={1.3} p={[o, q]} />);
    out.push(<T key={`al${i}`} x={q[0] + [6, -6, 0][i]} y={q[1] + [12, 12, -6][i]} a={['start', 'end', 'middle'][i]} c={ink.muted}>{['K₁', 'K₂', 'K₃'][i]}</T>);
  });
}
const LOOP = Array.from({ length: 72 }, (_, k) => TAU * k / 72);
const LOOP_MEAN = [0, 1, 2].map(i => LOOP.reduce((s, a) => s + rates3(a)[i], 0) / LOOP.length);
/* The first two principal axes of the loop: Jacobi rotations on its 3 x 3 covariance. */
function axes3x3() {
  const X = LOOP.map(a => rates3(a).map((v, i) => v - LOOP_MEAN[i]));
  const S = [0, 1, 2].map(i => [0, 1, 2].map(j => X.reduce((s, r) => s + r[i] * r[j], 0) / X.length));
  let V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let sweep = 0; sweep < 30; sweep += 1) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
    if (Math.abs(S[p][q]) < 1e-14) continue;
    const th = 0.5 * Math.atan2(2 * S[p][q], S[q][q] - S[p][p]), c = Math.cos(th), sn = Math.sin(th);
    for (let k = 0; k < 3; k += 1) { const a = S[k][p], b = S[k][q]; S[k][p] = c * a - sn * b; S[k][q] = sn * a + c * b; }
    for (let k = 0; k < 3; k += 1) { const a = S[p][k], b = S[q][k]; S[p][k] = c * a - sn * b; S[q][k] = sn * a + c * b; }
    for (let k = 0; k < 3; k += 1) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - sn * b; V[k][q] = sn * a + c * b; }
  }
  const order = [0, 1, 2].sort((a, b) => S[b][b] - S[a][a]);
  return order.slice(0, 2).map(j => [0, 1, 2].map(k => V[k][j]));
}
const [U1, V1] = axes3x3();
const onPlane = (a, b) => LOOP_MEAN.map((m, i) => m + a * U1[i] + b * V1[i]);
const planeScores = r => { const d = r.map((x, i) => x - LOOP_MEAN[i]); return [d.reduce((s, x, i) => s + x * U1[i], 0), d.reduce((s, x, i) => s + x * V1[i], 0)]; };

/* ------------------------------------------------ D3. three gauges as three axes */

export function ThreeAxesFigure() {
  return <Figure id="dr-three-axes">
    <Canvas label="Three axes, one for each of three gauges facing 0, 80 and 170 degrees. Every bin is a point whose coordinates are the three gauges' rates. As the jet turns once, the point goes once round a closed loop, coloured by the jet's direction. One point is traced back to its three rates." height={256} max={330}>
      {E => {
        const out = [];
        out.push(...AngleKey({ x: 16, y: 18 }));
        axes3(out, E);
        const P = LOOP.map(a => proj(rates3(a), E));
        P.forEach((p, k) => out.push(<L key={`l${k}`} plain c={angleInk(LOOP[k])} sw={2.4} p={[p, P[(k + 1) % P.length]]} />));
        const a0 = 0.5, r = rates3(a0), p0 = proj(r, E), foot = proj([r[0], r[1], 0], E), fx = proj([r[0], 0, 0], E);
        out.push(<L key="drop" plain c={ink.muted} sw={1} dash="3 3" p={[p0, foot, fx]} />);
        out.push(<Mark key="pt" x={p0[0]} y={p0[1]} shape="circle" size={3.6} c={ink.text} />);
        out.push(<T key="ptl" x={4} y={64} a="start" c={ink.text}>white dot: one bin</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Clean rates in clicks per bin, without noise, for three gauges facing 0° (K₁), 80° (K₂) and 170° (K₃), with a fairly wide jet (ν = 2) so that the loop is easy to see. The dashed line reads the white bin’s coordinates off the axes. One hidden angle draws a one-dimensional curve inside three axes.</p>
  </Figure>;
}

/* ------------------------------------------------ D4. projection onto a plane */

export function ProjectionFigure() {
  const marks = [0.0, 2.9, 4.6];
  return <Figure id="dr-projection">
    <Canvas label="The same loop with a flat plane through its centre. Three bins are dropped perpendicularly onto the plane; the drop is what the plane loses, the foot is what it keeps. The two coordinates of a foot in the plane are the bin's scores on the first two axes." height={256} max={330}>
      {E => {
        const out = [];
        out.push(<T key="t1" x={4} y={11} a="start" c={ink.muted}>grey: plane of the first two axes</T>);
        out.push(<T key="t2" x={4} y={24} a="start" c={ink.warn}>dashed: the part the plane loses</T>);
        out.push(<T key="t3" x={4} y={37} a="start" c={ink.muted}>square: the foot, two scores</T>);
        axes3(out, E);
        const corners = [[-1.4, -1.2], [1.4, -1.2], [1.4, 1.2], [-1.4, 1.2]].map(([a, b]) => proj(onPlane(a, b), E));
        out.push(<L key="plane" plain close c={ink.rule} fill={ink.rule} o={0.12} sw={1} p={corners} />);
        const P = LOOP.map(a => proj(rates3(a), E));
        P.forEach((p, k) => out.push(<L key={`l${k}`} plain c={angleInk(LOOP[k])} sw={2.2} p={[p, P[(k + 1) % P.length]]} />));
        marks.forEach((a, k) => {
          const r = rates3(a), [su, sv] = planeScores(r), p = proj(r, E), f = proj(onPlane(su, sv), E);
          out.push(<L key={`dp${k}`} plain c={ink.warn} sw={1.4} dash="3 2" p={[p, f]} />);
          out.push(<Mark key={`mp${k}`} x={p[0]} y={p[1]} shape="circle" size={3.2} c={ink.text} />);
          out.push(<Mark key={`mf${k}`} x={f[0]} y={f[1]} shape="square" size={2.8} c={ink.text} hollow />);
        });
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">The plane is the one PCA picks for these clean rates: through the loop’s centre, along its first two axes, so that the summed squared drops over the whole loop are as small as possible (<em>PCA &amp; Dimensionality Reduction</em>, sections 2 and 3). Where the loop bends out of the plane, the drops are long; elsewhere they are short.</p>
  </Figure>;
}

/* ------------------------------------------------ D5. three counts */

const JIT = [0.31, -0.62, 0.55, 0.12, -0.44, 0.71, -0.2, 0.43, -0.67, 0.05, 0.6, -0.33, 0.22, -0.55, 0.68, -0.08, 0.37, -0.71, 0.14, 0.5, -0.27, 0.64, -0.49, 0.02];
export function ThreeCountsFigure() {
  const pts = Array.from({ length: 96 }, (_, k) => TAU * k / 96);
  return <Figure id="dr-three-counts">
    <Canvas label="Three rings. Left: a flat ring, which needs two straight axes and is described by one angle. Middle: a twisted ring that rises and falls twice as it goes round; it needs three straight axes and is still described by one angle. Right: the flat ring blurred by noise into a band of points; how many axes are worth keeping now depends on the noise." height={190} max={330}>
      {E => {
        const out = [], w = E / 3, rr = Math.min(32, w / 2 - 6);
        const centres = [w / 2, 1.5 * w, 2.5 * w];
        pts.forEach((a, k) => {
          const b = pts[(k + 1) % pts.length];
          out.push(<L key={`f${k}`} plain c={angleInk(a)} sw={2.2} p={[[centres[0] + rr * Math.cos(a), 60 - 0.6 * rr * Math.sin(a)], [centres[0] + rr * Math.cos(b), 60 - 0.6 * rr * Math.sin(b)]]} />);
          const tw = t => [centres[1] + rr * Math.cos(t), 60 - 0.45 * rr * Math.sin(t) - 16 * Math.cos(2 * t)];
          out.push(<L key={`t${k}`} plain c={angleInk(a)} sw={2.2} p={[tw(a), tw(b)]} />);
          out.push(<C key={`n${k}`} x={centres[2] + rr * Math.cos(a) + 9 * JIT[k % 24]} y={60 - 0.6 * rr * Math.sin(a) + 9 * JIT[(k * 7 + 3) % 24]} r={1.5} c={angleInk(a)} fill={angleInk(a)} sw={0.6} />);
        });
        const cols = [['flat', 'causes 1', 'axes 2'], ['twisted', 'causes 1', 'axes 3'], ['noisy', 'causes 1', 'kept: ?']];
        cols.forEach((ls, i) => ls.forEach((s, j) => out.push(<T key={`c${i}${j}`} x={centres[i]} y={118 + 14 * j} c={j ? ink.muted : ink.text}>{s}</T>)));
        out.push(<T key="k1" x={4} y={170} a="start" c={ink.muted}>causes: hidden causes</T>);
        out.push(<T key="k2" x={4} y={184} a="start" c={ink.muted}>axes: straight axes needed</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">The intrinsic count is the number of hidden causes, the linear count the number of straight axes the clean curve needs, the kept count the number of axes worth keeping in noisy data for a stated purpose (the question mark: it depends on the noise).</p>
  </Figure>;
}

/* ------------------------------------------------ D6. a narrow bump needs high harmonics */

export function HarmonicsFigure({ coef }) {
  const ds = Array.from({ length: 121 }, (_, k) => -Math.PI + TAU * k / 120);
  const partial = (nu, H, d) => coef[nu][0] + 2 * coef[nu].slice(1, H + 1).reduce((s, c, n) => s + c * Math.cos((n + 1) * d), 0);
  return <Figure id="dr-harmonics">
    <Canvas label="Two tuning bumps against the angle between the jet and the gauge: a medium jet (narrowness 4) and a narrow jet (narrowness 16), each with the sum of its first harmonic pair and of its first three pairs. Three pairs already match the medium bump closely; the narrow bump needs many more." height={262} max={330}>
      {E => {
        const out = [];
        [[4, 14], [16, 136]].forEach(([nu, top]) => {
          const left = 22, right = E - 22, lo = -0.25, bottom = top + 92;
          const px = d => left + (right - left) * (d + Math.PI) / TAU, py = v => bottom - (bottom - top - 14) * (v - lo) / (1 - lo);
          out.push(<T key={`h${nu}`} x={4} y={top + 4} a="start" c={ink.muted}>{`narrowness ν = ${nu}`}</T>);
          out.push(<L key={`ax${nu}`} plain c={ink.axis} sw={1.2} p={[[left, py(0)], [right, py(0)]]} />);
          [[1, ink.pressure, '5 3'], [3, ink.warn, '2 2']].forEach(([H, c, dash]) => out.push(<L key={`p${nu}${H}`} plain c={c} sw={1.6} dash={dash} p={ds.map(d => [px(d), py(partial(nu, H, d))])} />));
          out.push(<L key={`b${nu}`} plain c={ink.jet} sw={2.2} p={ds.map(d => [px(d), py(bump(d, nu))])} />);
          [-180, 0, 180].forEach(dg => out.push(<T key={`x${nu}${dg}`} x={px(dg * Math.PI / 180)} y={bottom + 12} c={ink.axis}>{`${dg < 0 ? '−' : ''}${Math.abs(dg)}°`}</T>));
        });
        out.push(<T key="xl" x={E - 4} y={258} a="end" c={ink.muted}>jet minus gauge direction</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the bump (relative to its peak)', line: true, c: ink.jet }, { name: 'first harmonic pair only', line: true, c: ink.pressure, dash: '5 3' }, { name: 'first three pairs', line: true, c: ink.warn, dash: '2 2' }]} />
  </Figure>;
}

/* ------------------------------------------------ D7. what the shuffle line does */

/* Four gauges: a bump each time the jet passes (every 20 bins, each gauge 4 bins after the one before),
 * plus a small wiggle of its own. */
const SERIES = (k, t) => 0.15 * Math.sin(0.9 * t + 2.1 * k) + Math.exp(3 * (Math.cos(TAU * (t - 4 * k) / 20) - 1));
export function SlideFigure() {
  const n = 60, offs = [0, 17, 41, 8];
  return <Figure id="dr-slide">
    <Canvas label="Left: four gauges' series over the same 60 bins; one jet drives them, so their bumps follow each other in a fixed order. Right: each series slid in time by its own offset, wrapping round at the end. Every series keeps its own bumps and wiggles, but the fixed order between gauges is gone." height={196} max={330}>
      {E => {
        const out = [], half = (E - 16) / 2;
        [['as recorded', 4], ['slid copies', 12 + half]].forEach(([title, x0], side) => {
          out.push(<T key={`t${side}`} x={x0} y={11} a="start" c={side ? ink.warn : ink.muted}>{title}</T>);
          offs.forEach((o, k) => {
            const base = 46 + 36 * k, sh = side ? o : 0;
            const f = t => SERIES(k, ((t - sh) % n + n) % n);
            out.push(<L key={`s${side}${k}`} plain c={side ? ink.warn : ink.neutral} sw={1.6} p={Array.from({ length: 4 * n }, (_, i) => { const t = i / 4; return [x0 + half * t / (n - 1), base - 24 * f(t)]; })} />);
            if (side && o) out.push(<L key={`w${k}`} plain c={ink.muted} sw={1} dash="2 2" p={[[x0 + half * o / (n - 1), base - 28], [x0 + half * o / (n - 1), base + 4]]} />);
          });
        });
        out.push(<T key="b" x={4} y={190} a="start" c={ink.muted}>dotted: wrap-around point</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D8. held-out gauges */

export function HeldoutFigure() {
  return <Figure id="dr-heldout">
    <Canvas label="The matrix split two ways: rows into a fitting stretch of time and a later scored stretch, columns into held-in gauges and a group of held-out gauges. Axes are fitted on the held-in gauges in the fitting stretch, a map from those axes to the held-out gauges is fitted in the same stretch, and the held-out gauges are predicted in the scored stretch." height={214} max={330}>
      {E => {
        const out = [], x0 = 70, x1 = E - 10, split = x0 + (x1 - x0) * 0.6, y0 = 24, ysplit = 118, y1 = 162;
        const box = (a, b, c, d, col, key, fill, dash) => out.push(<L key={key} plain close c={col} fill={fill ? col : 'none'} o={fill ? 0.18 : undefined} sw={1.4} dash={dash} p={[[a, b], [c, b], [c, d], [a, d]]} />);
        box(x0, y0, split, ysplit, ink.jet, 'a', true);
        box(split, y0, x1, ysplit, ink.pressure, 'b', true);
        box(x0, ysplit, split, y1, ink.jet, 'c', false);
        box(split, ysplit, x1, y1, ink.warn, 'd', false, '4 3');
        out.push(<T key="ca" x={(x0 + split) / 2} y={(y0 + ysplit) / 2 + 4} c={ink.text}>1. fit axes</T>);
        out.push(<T key="cb" x={(split + x1) / 2} y={(y0 + ysplit) / 2 - 3} c={ink.text}>2. fit</T>);
        out.push(<T key="cb2" x={(split + x1) / 2} y={(y0 + ysplit) / 2 + 11} c={ink.text}>map</T>);
        out.push(<T key="cc" x={(x0 + split) / 2} y={(ysplit + y1) / 2 + 4} c={ink.text}>3. project</T>);
        out.push(<T key="cd" x={(split + x1) / 2} y={(ysplit + y1) / 2 + 4} c={ink.warn}>4. score</T>);
        out.push(<T key="r1" x={x0 - 5} y={(y0 + ysplit) / 2 + 4} a="end" c={ink.muted}>fitting</T>);
        out.push(<T key="r2" x={x0 - 5} y={(ysplit + y1) / 2 + 4} a="end" c={ink.muted}>later</T>);
        out.push(<T key="h1" x={(x0 + split) / 2} y={y0 - 8} c={ink.muted}>held-in gauges</T>);
        out.push(<T key="h2" x={(split + x1) / 2} y={y1 + 16} c={ink.muted}>held out</T>);
        out.push(<T key="ft" x={4} y={y1 + 36} a="start" c={ink.muted}>rows: bins in time order</T>);
        out.push(<T key="fc" x={4} y={y1 + 49} a="start" c={ink.muted}>repeat for every group of gauges</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D9. the reversal test */

export function ReversalFigure() {
  const sweep = Array.from({ length: 49 }, (_, k) => (60 + 240 * k / 48) * Math.PI / 180);
  return <Figure id="dr-reversal">
    <Canvas label="Left: the part-circle setting. The jet sweeps from 60 to 300 degrees and back. Right: the states of three gauges on their first two axes, the part of the loop the sweep covers. Forward visits (circles) and backward visits (squares) to the same direction land on the same place, whatever the time since the sweep began." height={206} max={330}>
      {E => {
        const out = [], cx = 54, cy = 88, r = 42;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>sweep over 240°</T>);
        out.push(<C key="g" x={cx} y={cy} r={4} c={ink.text} />);
        const arc = (rad, list) => list.map(a => [cx + rad * Math.cos(a), cy - rad * Math.sin(a)]);
        out.push(<L key="fw" c={ink.jet} sw={1.8} p={arc(r, sweep)} />);
        out.push(<L key="bw" c={ink.pressure} sw={1.8} p={arc(r - 9, [...sweep].reverse())} />);
        out.push(<T key="l1" x={cx} y={cy + r + 18} c={ink.jet}>forward</T>);
        out.push(<T key="l2" x={cx} y={cy + r + 31} c={ink.pressure}>back</T>);
        const px0 = 124, w = E - px0 - 10, cxs = px0 + w / 2, cys = 90, sc = Math.min(w / 2, 56) / 1.2;
        out.push(<T key="h2" x={px0} y={11} a="start" c={ink.muted}>states by angle</T>);
        const f = a => { const [u, v] = planeScores(rates3(a)); return [cxs + sc * u, cys - sc * v]; };
        out.push(<L key="curve" plain c={ink.rule} sw={1.2} p={sweep.map(f)} />);
        [1.6, 2.6, 3.7, 4.7].forEach((a, k) => {
          const [x, y] = f(a);
          out.push(<Mark key={`f${k}`} x={x} y={y} shape="circle" size={4} c={ink.jet} hollow />);
          out.push(<Mark key={`b${k}`} x={x} y={y} shape="square" size={2.2} c={ink.pressure} hollow />);
        });
        out.push(<T key="h3" x={4} y={200} a="start" c={ink.muted}>circle: forward; square: back</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ D10. the two-nearest-neighbour ratio */

const CURVE_ANG = [0, 0.27, 0.42, 0.81, 1.02, 1.38, 1.55, 1.82, 2.2, 2.5, 3.1, 3.42, 3.6, 3.9, 4.1, 4.36, 4.77, 5.05, 5.41, 5.72, 6.02];
export function TwoNNFigure() {
  const noisy = [[0.31, -0.6], [-0.42, 0.55], [0.6, 0.2], [-0.15, -0.7], [0.5, -0.45], [-0.66, -0.1], [0.12, 0.66], [-0.38, 0.12], [0.22, 0.31], [0.71, -0.05], [-0.55, -0.48], [0.02, -0.25]];
  return <Figure id="dr-twonn">
    <Canvas label="Left: points spaced at random along a curve. For the marked point, r1 is the distance to its nearest neighbour and r2 to its second nearest, here on the other side and about twice as far. Right: a point inside a cloud with neighbours on every side, where r2 is only a little longer than r1." height={196} max={330}>
      {E => {
        const out = [], cx1 = E * 0.26, cx2 = E * 0.74, cy = 92, rr = Math.min(E * 0.2, 56);
        out.push(<T key="h1" x={cx1} y={12} c={ink.muted}>along a curve</T>);
        out.push(<T key="h1b" x={cx1} y={25} c={ink.muted}>median ρₙₙ = 2</T>);
        out.push(<T key="h2" x={cx2} y={12} c={ink.muted}>many dimensions</T>);
        out.push(<T key="h2b" x={cx2} y={25} c={ink.muted}>ρₙₙ near 1</T>);
        const P = CURVE_ANG.map(a => [cx1 + rr * Math.cos(a), cy - 0.75 * rr * Math.sin(a)]);
        P.forEach((p, k) => out.push(<Mark key={`c${k}`} x={p[0]} y={p[1]} shape="circle" size={2} c={ink.neutral} />));
        const p0 = P[9], p1 = P[8], p2 = P[10];
        const near = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < Math.hypot(p2[0] - p0[0], p2[1] - p0[1]) ? [p1, p2] : [p2, p1];
        out.push(<L key="r1" plain c={ink.jet} sw={2.2} p={[p0, near[0]]} />);
        out.push(<L key="r2" plain c={ink.pressure} sw={2.2} dash="4 3" p={[p0, near[1]]} />);
        out.push(<Mark key="m0" x={p0[0]} y={p0[1]} shape="circle" size={2.8} c={ink.text} />);
        noisy.forEach(([a, b], k) => out.push(<Mark key={`n${k}`} x={cx2 + rr * a} y={cy + rr * b} shape="circle" size={2.4} c={ink.warn} />));
        const q0 = [cx2 + rr * 0.08, cy + rr * 0.02], q1 = [cx2 + rr * 0.22, cy + rr * 0.31], q2 = [cx2 - rr * 0.38, cy + rr * 0.12];
        out.push(<L key="s1" plain c={ink.jet} sw={2.2} p={[q0, q1]} />);
        out.push(<L key="s2" plain c={ink.pressure} sw={2.2} dash="4 3" p={[q0, q2]} />);
        out.push(<Mark key="m1" x={q0[0]} y={q0[1]} shape="circle" size={3.6} c={ink.text} />);
        out.push(<T key="l1" x={4} y={176} a="start" c={ink.jet}>solid: r₁, the nearest</T>);
        out.push(<T key="l2" x={4} y={190} a="start" c={ink.pressure}>dashed: r₂, the second</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">The neighbour ratio ρ<sub>nn</sub> = r₂/r₁ tends to be large along a curve and close to 1 in many dimensions. For evenly spread points its median is 2 in one dimension and 2<sup>1/d</sup> in d dimensions; the estimate turns the typical ratio into a count.</p>
  </Figure>;
}

/* ------------------------------------------------ D11. the trap: held-out input error */

/* The held-out input errors printed by one_field.py (12 gauges, square-root counts). */
export const TRAP = [0.139, 0.103, 0.084, 0.066, 0.055, 0.048, 0.041, 0.033, 0.025, 0.019, 0.012, 0.006, 0.000];
export function TrapFigure() {
  return <Figure id="dr-trap">
    <Canvas label={`Bars of the held-out input error of the 12-gauge field for kept counts 0 to 12: ${TRAP.join(', ')}. Every bar is lower than the one before; the last is zero.`} height={150} max={330}>
      {E => {
        const out = [], left = 40, right = E - 8, top = 22, bottom = 116, bw = (right - left) / 13;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>held-out input error, 12 gauges</T>);
        TRAP.forEach((v, q) => {
          const h = (bottom - top) * v / TRAP[0];
          out.push(<R key={`b${q}`} x={left + q * bw + 1} y={bottom - h} w={bw - 2} h={h} c={ink.warn} fill={ink.warn} o={0.5} r={0} sw={0.8} />);
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bottom], [right, bottom]]} />);
        out.push(<T key="y0" x={left - 5} y={bottom + 3.5} a="end" c={ink.axis}>0</T>);
        out.push(<T key="y1" x={left - 5} y={top + 3.5} a="end" c={ink.axis}>{TRAP[0].toFixed(2)}</T>);
        [0, 6, 12].forEach(q => out.push(<T key={`x${q}`} x={left + (q + 0.5) * bw} y={bottom + 14} c={ink.axis}>{String(q)}</T>));
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>kept count</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Fitted on the first 800 bins, scored on the last 400. No bar is higher than the one before it, so this error always points to keeping every axis.</p>
  </Figure>;
}

/* ------------------------------------------------ D12. smoothing each gauge alone */

/* One gauge's clicks in 32 one-second bins (invented for the drawing), and a Gaussian kernel of
 * 2.2 bins around bin t = 15. The amber line is the kernel-weighted mean at every bin; the white dot
 * is bin t predicted from its neighbours with bin t itself left out, the check that sets the width. */
const SMOOTH_K = [0, 1, 0, 0, 1, 0, 1, 2, 1, 2, 3, 2, 4, 2, 3, 3, 2, 4, 2, 1, 2, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0];
const kernelW = (j, t, sd = 2.2) => Math.exp(-0.5 * ((j - t) / sd) ** 2);
const smoothAt = (t, leave = false) => {
  let s = 0, w = 0;
  SMOOTH_K.forEach((k, j) => { if (leave && j === t) return; const v = kernelW(j, t); s += v * k; w += v; });
  return s / w;
};
export function SmoothingFigure() {
  const t0 = 15, n = SMOOTH_K.length;
  return <Figure id="dr-smoothing">
    <Canvas label="One gauge's clicks in 32 one-second bins as bars. A Gaussian kernel window, shaded, is centred on one bin, which is left out (dashed). The white dot is that bin predicted from its neighbours alone. The amber line is the smoothed rate, the kernel-weighted mean at every bin. An arrow shows the window sliding along the bins." height={198} max={330}>
      {E => {
        const out = [], left = 8, right = E - 8, base = 160, unit = 19;
        const px = j => left + (right - left) * (j + 0.5) / n, bw = (right - left) / n;
        out.push(<T key="l1" x={4} y={11} a="start" c={ink.neutral}>bars: one gauge’s clicks per bin</T>);
        out.push(<T key="l2" x={4} y={24} a="start" c={ink.muted}>shaded: kernel window at bin t</T>);
        out.push(<T key="l3" x={4} y={37} a="start" c={ink.warn}>dashed: bin t, left out</T>);
        out.push(<T key="l4" x={4} y={50} a="start" c={ink.text}>white dot: bin t from its neighbours</T>);
        out.push(<T key="l5" x={4} y={63} a="start" c={ink.jet}>amber: the smoothed rate</T>);
        const ks = Array.from({ length: 4 * n + 1 }, (_, i) => i / 4 - 0.5);
        out.push(<L key="kern" plain close c={ink.muted} fill={ink.neutral} o={0.12} sw={1.2} p={[[px(-0.5), base], ...ks.map(j => [px(j), base - 80 * kernelW(j, t0)]), [px(n - 0.5), base]]} />);
        SMOOTH_K.forEach((k, j) => { if (k) out.push(<R key={`b${j}`} x={px(j) - bw / 2 + 1} y={base - unit * k} w={bw - 2} h={unit * k} c={ink.neutral} fill={ink.neutral} o={j === t0 ? 0.15 : 0.55} r={0} sw={0.6} />); });
        out.push(<R key="out" x={px(t0) - bw / 2} y={base - 4.4 * unit} w={bw} h={4.4 * unit} c={ink.warn} dash="3 2" sw={1.4} r={0} />);
        out.push(<L key="sm" plain c={ink.jet} sw={2.2} p={SMOOTH_K.map((_, j) => [px(j), base - unit * smoothAt(j)])} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, base], [right, base]]} />);
        out.push(<Mark key="pred" x={px(t0)} y={base - unit * smoothAt(t0, true)} shape="circle" size={3} c={ink.text} />);
        out.push(<L key="slide" c={ink.muted} sw={1.4} p={[[px(t0 - 4), base + 12], [px(t0 + 4), base + 12]]} />);
        out.push(<T key="l6" x={4} y={190} a="start" c={ink.muted}>arrow: the window slides along</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Invented counts. Each width of the kernel is tried in turn; for each, every bin is predicted from its neighbours with itself left out, and the width with the smallest error is kept. Nothing is borrowed from other gauges.</p>
  </Figure>;
}

/* ------------------------------------------------ D13. the clogging-only world */

function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const CLOG = [2, 4, 13, 31].map(seed => {
  const rnd = mulberry(seed), rate = [], ticks = [];
  let lr = Math.log(0.5);
  for (let t = 0; t < 60; t += 1) {
    lr += 0.45 * (rnd() + rnd() + rnd() - 1.5);
    lr = Math.max(Math.log(0.05), Math.min(Math.log(1.6), lr));
    rate.push(Math.exp(lr));
    if (rnd() < 1 - Math.exp(-Math.exp(lr))) ticks.push(t + 0.2 + 0.6 * rnd());
  }
  return { rate, ticks };
});
export function CloggingFigure() {
  return <Figure id="dr-clogging">
    <Canvas label="The jet is off. Four gauges, each with its own clogging nozzle: each gauge's rate drifts up and down on its own over 60 seconds, unrelated to the others, and its clicks fall more often where its rate is high." height={206} max={330}>
      {E => {
        const out = [], x0 = 54, x1 = E - 6;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>jet off: nothing is shared</T>);
        out.push(<T key="h2" x={4} y={24} a="start" c={ink.warn}>salmon: each gauge’s drifting rate</T>);
        out.push(<T key="h3" x={4} y={37} a="start" c={ink.neutral}>ticks: its clicks</T>);
        CLOG.forEach(({ rate, ticks }, k) => {
          const base = 78 + 38 * k, px = t => x0 + (x1 - x0) * t / 60;
          out.push(<T key={`g${k}`} x={4} y={base - 8} a="start" c={ink.muted}>{`gauge ${k + 1}`}</T>);
          out.push(<L key={`r${k}`} plain c={ink.warn} sw={1.8} p={rate.map((v, t) => [px(t + 0.5), base - 10 - 22 * v / 1.6])} />);
          out.push(<L key={`a${k}`} plain c={ink.axis} sw={1} p={[[x0, base], [x1, base]]} />);
          ticks.forEach((t, j) => out.push(<L key={`t${k}-${j}`} plain c={ink.neutral} sw={1.4} p={[[px(t), base - 7], [px(t), base]]} />));
        });
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Invented series, drawn for the idea: each gauge’s log rate takes its own random walk, so a gauge can be busy for a long stretch and then fall quiet, with no reason shared with any other gauge.</p>
  </Figure>;
}

/* ------------------------------------------------ D14. the vector sum and the flat picture */

/* One bin's counts on an even ring of 12 gauges, the jet near 50 degrees (invented for the drawing; no
 * opposed pair, so the head-to-tail chain turns one way and can be followed). */
const VS_COUNTS = [2, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0];
const VS_ANG = VS_COUNTS.map((_, i) => TAU * (i + 0.5) / 12);
export function VectorSumFigure() {
  const path = [[0, 0]];
  VS_COUNTS.forEach((k, i) => { if (k) { const [x, y] = path[path.length - 1]; path.push([x + k * Math.cos(VS_ANG[i]), y + k * Math.sin(VS_ANG[i])]); } });
  const end = path[path.length - 1], theta = Math.atan2(end[1], end[0]), reach = Math.max(...path.map(([x, y]) => Math.hypot(x, y)));
  return <Figure id="dr-vector-sum">
    <Canvas label={`Left: an even ring of 12 gauges. Each gauge with clicks in this bin gives an arrow pointing its way, as long as its count; the arrows are laid head to tail and sum to one arrow at ${Math.round(theta * 180 / Math.PI)} degrees. Right: the same bin as a point in the picture of the first two axes, at the same angle, among the other bins coloured by the jet's direction.`} height={208} max={330}>
      {E => {
        const out = [], cxL = E * 0.27, cxR = E * 0.75, cy = 104, rr = Math.min(E * 0.2, 56), u = rr * 0.85 / reach;
        out.push(<T key="t1" x={cxL} y={11} c={ink.muted}>gauges as arrows</T>);
        out.push(<T key="t2" x={cxL} y={24} c={ink.muted}>summed head to tail</T>);
        out.push(<T key="t3" x={cxR} y={11} c={ink.muted}>the same bin on</T>);
        out.push(<T key="t4" x={cxR} y={24} c={ink.muted}>PC1 and PC2</T>);
        VS_ANG.forEach((a, i) => {
          const x = cxL + rr * Math.cos(a), y = cy - rr * Math.sin(a);
          out.push(<R key={`g${i}`} x={x - 3.5} y={y - 3.5} w={7} h={7} c={ink.neutral} fill={VS_COUNTS[i] ? ink.neutral : ink.fill} r={1} sw={1.2} />);
          if (VS_COUNTS[i]) out.push(<T key={`k${i}`} x={cxL + (rr + 11) * Math.cos(a)} y={cy - (rr + 11) * Math.sin(a) + 3.5} c={ink.neutral}>{String(VS_COUNTS[i])}</T>);
        });
        path.slice(1).forEach((p, k) => out.push(<L key={`s${k}`} c={ink.neutral} sw={1.4} head={4} p={[[cxL + u * path[k][0], cy - u * path[k][1]], [cxL + u * p[0], cy - u * p[1]]]} />));
        out.push(<L key="sum" c={ink.jet} sw={2.6} p={[[cxL, cy], [cxL + u * end[0], cy - u * end[1]]]} />);
        out.push(<L key="pc1" plain c={ink.axis} sw={1.2} p={[[cxR - rr - 4, cy], [cxR + rr + 4, cy]]} />);
        out.push(<L key="pc2" plain c={ink.axis} sw={1.2} p={[[cxR, cy + rr + 4], [cxR, cy - rr - 4]]} />);
        out.push(<T key="p1" x={cxR + rr + 4} y={cy + 14} a="end" c={ink.muted}>PC1</T>);
        out.push(<T key="p2" x={cxR + 6} y={cy - rr - 2} a="start" c={ink.muted}>PC2</T>);
        for (let k = 0; k < 36; k += 1) { const a = TAU * k / 36; out.push(<C key={`c${k}`} x={cxR + 0.6 * rr * Math.cos(a)} y={cy - 0.6 * rr * Math.sin(a)} r={1.6} c={angleInk(a)} fill={angleInk(a)} sw={0.6} />); }
        const bx = cxR + 0.6 * rr * Math.cos(theta), by = cy - 0.6 * rr * Math.sin(theta);
        out.push(<L key="ray" plain c={ink.jet} sw={1.4} dash="3 2" p={[[cxR, cy], [bx, by]]} />);
        out.push(<Mark key="bin" x={bx} y={by} shape="circle" size={3.2} c={ink.text} />);
        out.push(<T key="k1" x={4} y={176} a="start" c={ink.neutral}>grey: count × gauge direction</T>);
        out.push(<T key="k2" x={4} y={190} a="start" c={ink.jet}>amber: their sum, the bin’s angle</T>);
        out.push(<T key="k3" x={4} y={204} a="start" c={ink.text}>white: the bin’s two scores</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Invented counts for one bin. On an even ring of equal gauges with no pressure, the bin’s point in the PC1–PC2 picture lies at the angle of the summed arrows, up to a fixed rotation and reflection (that is why the picture’s angle is fitted on training bins). With gauges at random places, of unequal sizes or under pressure, the first two axes are no longer the cosine–sine pair, and the two angles part.</p>
  </Figure>;
}

/* ------------------------------------------------ full pass, Dec 2026: the objects themselves */

const circ = (x, y, r, n = 40) => Array.from({ length: n }, (_, k) => [x + r * Math.cos(TAU * k / n), y + r * Math.sin(TAU * k / n)]);

/* One tipping-bucket gauge cut open: how a click is made, and how clicks become counts. */
const GAUGE_TICKS = [4, 11, 37, 41, 49, 61, 66];
export function GaugeFigure() {
  return <Figure id="dr-gauge">
    <Canvas label="Schematic, not to scale. One rain gauge cut open from the side. Water from the jet falls into a funnel, which drips into one of two small buckets on a pivot. When the raised bucket is full it tips over, empties through the drain and lifts the other bucket into place; on each tip a magnet on the bucket passes a switch on the wall, which sends one click down the cable. Below, the logger's record: seven clicks in four seconds, counted in one-second bins as 2, 0, 3 and 2." height={262} max={330}>
      {E => {
        const out = [], cx = 48, x0 = 22, x1 = 74, top = 34, bot = 172, py = 108, lx = 86, a = 14 * Math.PI / 180;
        const rot = ([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)];
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>one gauge, cut open</T>);
        // falling water from the jet
        [[37, 22], [47, 27], [58, 21], [42, 31], [54, 30]].forEach(([x, y], i) => out.push(<L key={`d${i}`} plain close c={ink.jet} fill={ink.jet} o={0.75} sw={0.8} p={[[x, y - 3.2], [x + 1.4, y], [x, y + 1.3], [x - 1.4, y]]} />));
        // the case, with a rim, and the funnel inside it
        out.push(<L key="case" plain c={ink.rule} fill={ink.fill} sw={1.3} p={[[x0, top], [x0, bot], [x1, bot], [x1, top]]} />);
        out.push(<L key="rim" plain c={ink.rule} sw={1.6} p={[[x0 - 2, top], [x0 + 3, top]]} />);
        out.push(<L key="rim2" plain c={ink.rule} sw={1.6} p={[[x1 - 3, top], [x1 + 2, top]]} />);
        out.push(<L key="funnel" plain c={ink.neutral} sw={1.3} p={[[x0 + 1, top + 1], [cx - 2.5, top + 34], [cx - 2.5, top + 44]]} />);
        out.push(<L key="funnel2" plain c={ink.neutral} sw={1.3} p={[[x1 - 1, top + 1], [cx + 2.5, top + 34], [cx + 2.5, top + 44]]} />);
        out.push(<L key="drip" plain c={ink.jet} sw={1.2} dash="1.5 2.5" p={[[cx, top + 46], [cx - 1, py - 9]]} />);
        // the two buckets on their pivot: the left one raised under the spout, filling; the right one just emptied
        out.push(<L key="post" plain c={ink.rule} sw={1.4} p={[[cx, py + 2], [cx, bot - 10], [cx - 8, bot - 10], [cx + 8, bot - 10]]} />);
        out.push(<L key="water" plain close c="none" fill={ink.jet} o={0.55} sw={0} p={[[-13, -0.4], [0, -0.4], [0, -8.5]].map(rot)} />);
        out.push(<L key="bucket" plain c={ink.text} sw={1.5} p={[[-22, -3.5], [-22, 0], [22, 0], [22, -3.5]].map(rot)} />);
        out.push(<L key="wall" plain c={ink.text} sw={1.5} p={[[0, 0], [0, -15]].map(rot)} />);
        out.push(<C key="pivot" x={cx} y={py + 1.5} r={2} c={ink.text} fill={ink.fill} sw={1.3} />);
        const mag = [[16, 0.4], [21, 0.4], [21, 3], [16, 3]].map(rot);
        out.push(<L key="magnet" plain close c={ink.warn} fill={ink.warn} sw={1} p={mag} />);
        // the switch on the wall, beside the path of the magnet, and its cable out of the bottom
        out.push(<L key="switch" plain close c={ink.neutral} fill={ink.fill} sw={1.2} p={[[x1 - 9, py + 11], [x1 - 2, py + 11], [x1 - 2, py + 14.5], [x1 - 9, py + 14.5]]} />);
        out.push(<L key="cable" plain c={ink.neutral} sw={1.1} p={[[x1 - 4, py + 14.5], [x1 - 4, bot + 12], [x1 + 30, bot + 12]]} />);
        out.push(<L key="drain" plain c={ink.jet} sw={1.1} dash="1.5 2.5" p={[rot([22, -1]), [cx + 17, bot - 1]]} />);
        out.push(<L key="hole" plain c={ink.fill} sw={3} p={[[cx + 13, bot], [cx + 21, bot]]} />);
        // labels on the right, each with a leader to its part
        const lab = (key, y, lines, to, c = ink.neutral) => {
          lines.forEach((t, i) => out.push(<T key={`${key}${i}`} x={lx} y={y + 13 * i} a="start" c={c}>{t}</T>));
          out.push(<L key={`${key}l`} plain c={ink.axis} sw={0.9} p={[[lx - 3, y - 3.5], to]} />);
        };
        lab('fu', 52, ['funnel'], [x1 - 9, top + 9]);
        lab('bu', 82, ['two buckets on a pivot:', 'the full one tips'], rot([-8, -10]));
        lab('sw', 128, ['magnet passes a switch:'], [x1 - 2, py + 12.5]);
        out.push(<T key="sw2" x={lx} y={141} a="start" c={ink.jet}>one click per tip</T>);
        lab('dr', 166, ['water drains'], [cx + 18, bot - 6]);
        out.push(<T key="lg" x={x1 + 33} y={bot + 16} a="start" c={ink.muted}>to the logger</T>);
        // the logger's record: clicks in time, counted per one-second bin
        const r0 = 4, r1 = E - 6, ty = 222, tmax = 70, X = t => r0 + (r1 - r0) * t / tmax;
        out.push(<T key="ch" x={r0} y={203} a="start" c={ink.muted}>clicks over 4 s</T>);
        out.push(<L key="base" plain c={ink.axis} sw={1} p={[[r0, ty], [r1, ty]]} />);
        GAUGE_TICKS.forEach((t, i) => out.push(<L key={`t${i}`} plain c={ink.neutral} sw={1.6} p={[[X(t), ty - 9], [X(t), ty]]} />));
        [0, 1, 2, 3, 4].forEach(k => out.push(<L key={`b${k}`} plain c={ink.jet} sw={1} dash="3 3" p={[[X(17.5 * k), ty - 14], [X(17.5 * k), ty + 4]]} />));
        [0, 1, 2, 3].forEach(k => out.push(<T key={`k${k}`} x={X(17.5 * k + 8.75)} y={ty + 17} c={ink.text}>{String(GAUGE_TICKS.filter(t => t >= 17.5 * k && t < 17.5 * (k + 1)).length)}</T>));
        out.push(<T key="kl" x={r1} y={ty + 33} a="end" c={ink.jet}>count K per 1 s bin</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Schematic; the buckets are drawn larger than they are. Each tip is one click, whatever the moment, so a gauge’s record is a list of click times, and the logger keeps only how many fall in each one-second bin.</p>
  </Figure>;
}

/* Where the axes sit in a device: the projection on the implant, the rebuilding at the receiver. */
export function LinkFigure() {
  const clip = useId().replace(/:/g, '');
  return <Figure id="dr-link">
    <Canvas label="Schematic, not to scale. Top: a square array of silicon needles in cortex, 60 channels, giving 60 counts per bin. Its wire bundle runs to a headstage board on the head, whose chip multiplies the 60 counts by the q kept axes and gives q scores per bin. Radio waves carry the q numbers to a receiver, a computer screen, which rebuilds 60 rates as the training mean plus the scores times the axes." height={262} max={330}>
      {E => {
        const out = [], lx = 104, pia = 46, us = 1.2, ua = { x: 46, y: pia - 2.4 * us, scale: us };
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>where the kept axes are used</T>);
        const f2 = v => v.toFixed(2), corner = n => utahPoint(n, ua), lift = ([x, y]) => [x, y - 2 * us];
        const hull = [corner('frontLeft'), corner('frontRight'), corner('backRight'), lift(corner('backRight')), lift(corner('backLeft')), lift(corner('frontLeft'))];
        const keep = `M2 ${pia}H${f2(lx - 12)}V${pia + 34}H2Z M${hull.map(p => p.map(f2).join(' ')).join('L')}Z`;
        out.push(<Units key="tissue">
          <CortexSlab at={{ x: 2, y: pia }} width={lx - 14} depth={34} white={0} boundaries={false} texture={0.5} vessels={false} />
          <clipPath id={clip}><path d={keep} /></clipPath>
          <g clipPath={`url(#${clip})`}><UtahArray at={ua} bundle={false} /></g>
        </Units>);
        const top = lift(corner('backRight')), hs = { x: 22, y: 112 }, hin = headstagePoint('in', hs), hout = headstagePoint('out', hs);
        out.push(<L key="wire" plain c={ink.neutral} sw={1.2} p={[[top[0] - 2, top[1] + 1], [top[0] + 8, top[1] - 6], [top[0] + 12, 92], [hin[0] + 8, 98], [hin[0], hin[1] - 2]]} />);
        out.push(<Units key="hs"><Headstage at={hs} w={46} h={28} connector="bottom" /></Units>);
        // radio waves from the headstage's antenna to the receiver
        const ant = [hout[0] + 2, hout[1]];
        out.push(<L key="ant" plain c={ink.neutral} sw={1.2} p={[ant, [ant[0] + 6, ant[1]], [ant[0] + 6, ant[1] + 26]]} />);
        [7, 12, 17].forEach((r, i) => out.push(<L key={`w${i}`} plain c={ink.jet} sw={1.3} p={Array.from({ length: 9 }, (_, k) => { const t = (40 + 100 * k / 8) * Math.PI / 180; return [ant[0] + 6 + r * Math.cos(t), ant[1] + 34 + r * Math.sin(t)]; })} />));
        const mon = { x: 14, y: 196, scale: 1 };
        out.push(<Units key="mon"><Monitor at={mon} w={64} /></Units>);
        const lab = (key, y, lines, c = ink.neutral) => lines.forEach(([t, cc], i) => out.push(<T key={`${key}${i}`} x={lx} y={y + 13 * i} a="start" c={cc ?? c}>{t}</T>));
        lab('a', 42, [['array: 60 channels'], ['60 counts per bin']]);
        lab('b', 112, [['headstage chip:'], ['counts × q axes'], ['= q scores per bin', ink.jet]]);
        lab('c', 168, [['radio: q numbers'], ['per bin, not 60', ink.jet]]);
        lab('d', 214, [['receiver: rebuilds'], ['mean + scores × axes']]);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Schematic; the array is drawn larger than the board. The axes and the mean are fitted beforehand and stored at both ends; only the q scores travel. What the receiver gets back is the cloud flattened onto the kept axes, so the choice of q decides both the radio’s load and what is lost.</p>
  </Figure>;
}

/* A head-direction population: the animal's heading, and cells that each fire for one heading. */
const HD_THETA = 40;
export function HeadDirectionFigure() {
  return <Figure id="dr-head-direction">
    <Canvas label={`Schematic. Left: a mouse seen from above in a round arena, a recording cap on its head with a cable, its head pointing ${HD_THETA} degrees clockwise from the arena's 0 degree mark. Right: eight head-direction cells, each drawn at the direction it prefers, with an arrow pointing that way; the cells that prefer directions near the mouse's heading are firing, filled amber with spikes beside them.`} height={240} max={330}>
      {E => {
        const out = [], ra = Math.min(60, E * 0.23), ca = [4 + ra + 2, 118], rr = Math.min(40, E * 0.14), cr = [E - 6 - rr - 22, 118];
        out.push(<T key="h1" x={4} y={11} a="start" c={ink.muted}>a mouse, from above</T>);
        out.push(<L key="arena" plain close c={ink.rule} sw={1.4} fill={ink.fill} p={circ(ca[0], ca[1], ra, 72)} />);
        out.push(<L key="zero" plain c={ink.muted} sw={1} dash="2 3" p={[[ca[0], ca[1] - 6], [ca[0], ca[1] - ra - 6]]} />);
        out.push(<T key="z" x={ca[0]} y={ca[1] - ra - 10} c={ink.muted}>0°</T>);
        const th = HD_THETA * Math.PI / 180, d = [Math.sin(th), -Math.cos(th)], s = 0.45;
        const nose = [ca[0] + d[0] * s * 72, ca[1] + d[1] * s * 72], at = { x: nose[0], y: nose[1], scale: s, rotate: HD_THETA };
        // the tether rises out of the drawing: aim it at a point behind the head, outside the arena, in the animal's frame
        const tether = [ca[0] - ra * 0.2, ca[1] - ra - 2], rel = [(tether[0] - nose[0]) / s, (tether[1] - nose[1]) / s];
        const cableTo = [rel[0] * Math.cos(-th) - rel[1] * Math.sin(-th), rel[0] * Math.sin(-th) + rel[1] * Math.cos(-th)];
        out.push(<Units key="mouse"><RodentDorsal at={at} headcap cableTo={cableTo} tailCurl={-1} /></Units>);
        const tip = rodentDorsalPoint('heading', at);
        out.push(<L key="hd" c={ink.jet} sw={2} p={[[nose[0] + d[0] * 3, nose[1] + d[1] * 3], [nose[0] + d[0] * 18, nose[1] + d[1] * 18]]} />);
        out.push(<L key="arc" c={ink.jet} sw={1.2} head={3.5} p={Array.from({ length: 13 }, (_, k) => { const t = th * k / 12; return [ca[0] + 26 * Math.sin(t), ca[1] - 26 * Math.cos(t)]; })} />);
        out.push(<T key="hdl" x={4} y={ca[1] + ra + 18} a="start" c={ink.jet}>{`head direction θ = ${HD_THETA}°`}</T>);
        void tip;
        // the cells, each at the direction it prefers
        out.push(<T key="h2" x={E - 4} y={27} a="end" c={ink.muted}>8 head-direction cells</T>);
        for (let i = 0; i < 8; i += 1) {
          const ph = TAU * i / 8, u = [Math.sin(ph), -Math.cos(ph)], x = cr[0] + rr * u[0], y = cr[1] + rr * u[1];
          const fire = bump(th - ph, 4);
          out.push(<L key={`c${i}`} plain close c={fire > 0.3 ? ink.jet : ink.neutral} fill={fire > 0.3 ? ink.jet : ink.fill} o={fire > 0.3 ? Math.min(1, 0.35 + fire) : undefined} sw={1.3} p={circ(x, y, 4.6, 18)} />);
          out.push(<L key={`p${i}`} c={fire > 0.3 ? ink.jet : ink.rule} sw={1.1} head={3.2} p={[[x + 6 * u[0], y + 6 * u[1]], [x + 15 * u[0], y + 15 * u[1]]]} />);
          if (fire > 0.3) [0, 1, 2].forEach(k => { const o = 20 + 3.2 * k, n = [-u[1], u[0]]; out.push(<L key={`s${i}-${k}`} plain c={ink.jet} sw={1.3} p={[[x + o * u[0] - 3 * n[0], y + o * u[1] - 3 * n[1]], [x + o * u[0] + 3 * n[0], y + o * u[1] + 3 * n[1]]]} />); });
        }
        out.push(<T key="r1" x={E - 4} y={ca[1] + ra + 32} a="end" c={ink.muted}>placed by preferred</T>);
        out.push(<T key="r2" x={E - 4} y={ca[1] + ra + 45} a="end" c={ink.muted}>direction, not by place</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Schematic; the mouse is drawn larger than it is in a real arena, and the cells are arranged by the direction each prefers, not by where they lie in the thalamus. As the mouse turns, the firing passes round the ring, as the wet gauges pass round the field when the jet turns.</p>
  </Figure>;
}

/* Factor analysis against probabilistic PCA: shared factors, loadings, and the size of each gauge's own noise. */
const FA_LOAD = [[0.9, 0.3], [0.5, 0.6], [0.2, 0.9], [0.7, 0.2], [0.35, 0.75], [0.8, 0.5]];
const FA_NOISE = [3.4, 2.2, 6.2, 2.8, 4.6, 7.4];
export function FactorFigure() {
  return <Figure id="dr-factor">
    <Canvas label="Two shared factors at the top, the jet and the pressure, send arrows of different weights to six gauges. Below each gauge, a bell shows the spread of its private noise: in probabilistic PCA every bell has the same width; in factor analysis each gauge has its own width, wider for a busier gauge." height={236} max={330}>
      {E => {
        const out = [], xs = Array.from({ length: 6 }, (_, i) => 22 + (E - 44) * i / 5), gy = 104;
        const fac = [[E * 0.3, 32, 'jet', ink.jet], [E * 0.7, 32, 'pressure', ink.pressure]];
        fac.forEach(([fx, fy, , c], j) => xs.forEach((x, i) => out.push(<L key={`l${j}-${i}`} c={c} sw={0.6 + 2.2 * FA_LOAD[i][j]} head={3.4} p={[[fx, fy + 11], [x, gy - 12]]} />)));
        fac.forEach(([fx, fy, name, c], j) => {
          out.push(<L key={`f${j}`} plain close c={c} fill={ink.fill} sw={1.6} p={Array.from({ length: 40 }, (_, k) => [fx + 34 * Math.cos(TAU * k / 40), fy + 11 * Math.sin(TAU * k / 40)])} />);
          out.push(<T key={`fl${j}`} x={fx} y={fy + 4} c={c}>{name}</T>);
        });
        xs.forEach((x, i) => {
          out.push(<L key={`g${i}`} plain close c={ink.neutral} fill={ink.fill} sw={1.4} p={circ(x, gy, 11, 28)} />);
          out.push(<T key={`gl${i}`} x={x} y={gy + 4} c={ink.text}>{`K${'₁₂₃₄₅₆'[i]}`}</T>);
        });
        const bell = (x, y, sd, c, key) => out.push(<L key={key} plain c={c} sw={1.4} p={Array.from({ length: 25 }, (_, k) => { const u = -12 + 24 * k / 24; return [x + u, y - 14 * Math.exp(-0.5 * (u / sd) ** 2)]; })} />);
        out.push(<T key="p1" x={4} y={138} a="start" c={ink.muted}>probabilistic PCA: one noise size</T>);
        xs.forEach((x, i) => bell(x, 168, 4.4, ink.warn, `pb${i}`));
        out.push(<T key="p2" x={4} y={190} a="start" c={ink.muted}>factor analysis: each gauge its own</T>);
        xs.forEach((x, i) => bell(x, 222, FA_NOISE[i] * 0.75, ink.warn, `fb${i}`));
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Arrow width is the weight (loading) of a factor on a gauge; salmon bells are private noise. The shared part of a gauge is what the factors give it; the rest is its own. Poisson clicks are noisier where the rate is higher, so the bells of factor analysis can follow the gauges, where probabilistic PCA must give all of them one width.</p>
  </Figure>;
}

/* A neighbour graph on a curved cloud: distance along the graph against straight-line distance. */
export function NeighbourFigure() {
  const n = 24, t0 = 0.16 * Math.PI, t1 = 1.84 * Math.PI, ts = Array.from({ length: n }, (_, k) => t0 + (t1 - t0) * k / (n - 1));
  return <Figure id="dr-neighbours">
    <Canvas label="Left: 24 bins on a curve shaped like a letter C, each joined to its nearest neighbours by thin grey lines. The two ends of the C, A and B, are close in a straight line (salmon dashed) but far apart along the graph (amber). Right: Isomap's picture of the same bins, laid out on a line so that distances along the graph are kept: A and B land at opposite ends." height={226} max={330}>
      {E => {
        const out = [], R = Math.min(56, E * 0.19), c = [8 + R + 6, 112];
        const P = ts.map(t => [c[0] + R * Math.cos(t), c[1] - R * Math.sin(t)]);
        out.push(<T key="h1" x={4} y={11} a="start" c={ink.muted}>bins, neighbours</T>);
        P.slice(1).forEach((p, k) => out.push(<L key={`e${k}`} plain c={ink.rule} sw={1} p={[P[k], p]} />));
        P.slice(2).forEach((p, k) => out.push(<L key={`e2${k}`} plain c={ink.axis} sw={0.7} p={[P[k], p]} />));
        out.push(<L key="geo" c={ink.jet} sw={1.8} head={4} p={ts.map(t => [c[0] + (R + 7) * Math.cos(t), c[1] - (R + 7) * Math.sin(t)])} />);
        out.push(<L key="chord" plain c={ink.warn} sw={1.6} dash="4 3" p={[P[0], P[n - 1]]} />);
        P.forEach((p, k) => out.push(<Mark key={`m${k}`} x={p[0]} y={p[1]} size={2.2} c={ink.neutral} />));
        out.push(<T key="A" x={P[0][0] + 7} y={P[0][1] - 2} a="start" c={ink.text}>A</T>);
        out.push(<T key="B" x={P[n - 1][0] + 7} y={P[n - 1][1] + 10} a="start" c={ink.text}>B</T>);
        out.push(<T key="k1" x={4} y={c[1] + R + 26} a="start" c={ink.warn}>straight line: A, B close</T>);
        out.push(<T key="k2" x={4} y={c[1] + R + 40} a="start" c={ink.jet}>along the graph: far apart</T>);
        // Isomap's picture: the bins on a line at their distances along the graph
        const x0 = c[0] + R + 34, x1 = E - 10, ly = 112;
        out.push(<T key="h2" x={x1} y={11} a="end" c={ink.muted}>Isomap’s picture</T>);
        out.push(<L key="line" plain c={ink.jet} sw={2.2} p={[[x0, ly], [x1, ly]]} />);
        P.forEach((_, k) => out.push(<Mark key={`n${k}`} x={x0 + (x1 - x0) * k / (n - 1)} y={ly} size={2.2} c={ink.neutral} />));
        out.push(<T key="A2" x={x0} y={ly - 10} c={ink.text}>A</T>);
        out.push(<T key="B2" x={x1} y={ly - 10} c={ink.text}>B</T>);
        out.push(<T key="r1" x={x1} y={ly + 44} a="end" c={ink.muted}>graph distances kept:</T>);
        out.push(<T key="r2" x={x1} y={ly + 57} a="end" c={ink.muted}>the C is laid flat</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Invented points. A straight-line method such as PCA sees A and B as near neighbours; a neighbour map measures the way round. Isomap joins each bin to its nearest neighbours, measures shortest paths through that graph, and places the bins so that those path lengths are kept.</p>
  </Figure>;
}
