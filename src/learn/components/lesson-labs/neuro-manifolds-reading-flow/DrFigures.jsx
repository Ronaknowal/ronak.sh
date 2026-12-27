import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc } from './DrShared.jsx';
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
  return <Figure id="dr-tissue">
    <Canvas label="Schematic, not to scale. A shank with four recording sites stands among neurons. Each site's threshold crossings become a row of event ticks over 4 seconds. Counting the ticks in 1-second bins gives a matrix whose rows are bins and whose columns are sites." height={246} max={330}>
      {E => {
        const out = [], w1 = Math.min(118, E * 0.42), sites = [34, 56, 78, 100];
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>tissue</T>);
        out.push(<R key="shank" x={w1 / 2 - 5} y={20} w={10} h={96} c={ink.rule} fill={ink.fill} r={1} />);
        sites.forEach((y, i) => out.push(<R key={`s${i}`} x={w1 / 2 - 2.5} y={y - 2.5} w={5} h={5} c={ink.jet} fill={ink.jet} r={1} />));
        [[16, 30], [w1 - 18, 46], [20, 70], [w1 - 14, 88], [26, 104]].forEach(([x, y], i) => {
          out.push(<L key={`n${i}`} plain close c={ink.neutral} fill={ink.fill} sw={1.3} p={[[x - 6, y + 5], [x + 6, y + 5], [x, y - 7]]} />);
          out.push(<L key={`d${i}`} plain c={ink.neutral} sw={1} p={[[x, y - 7], [x + (i % 2 ? -5 : 5), y - 14]]} />);
        });
        out.push(<T key="sh" x={w1 / 2} y={132} c={ink.muted}>shank, 4 sites</T>);
        const x0 = w1 + 18, x1 = E - 6, tmax = 70;
        out.push(<T key="rh" x={x0} y={11} a="start" c={ink.muted}>events</T>);
        RASTER.forEach((row, i) => {
          const y = sites[i];
          out.push(<L key={`ra${i}`} plain c={ink.axis} sw={1} p={[[x0, y], [x1, y]]} />);
          row.forEach((t, j) => out.push(<L key={`t${i}-${j}`} plain c={ink.neutral} sw={1.6} p={[[x0 + (x1 - x0) * t / tmax, y - 8], [x0 + (x1 - x0) * t / tmax, y]]} />));
          out.push(<L key={`ar${i}`} c={ink.axis} sw={1} dash="2 3" p={[[w1 / 2 + 7, y], [x0 - 3, y]]} />);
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
    <Canvas label="The rain gun in the middle of a field, its jet a narrow wedge pointing at about 40 degrees. Twelve tipping gauges stand in a ring around it; the gauges the jet reaches are filled. A mains pipe brings water at pressure G." height={258} max={330}>
      {E => {
        const out = [], r = 82, cx = Math.min(E / 2, 4 + r + 14 + 6), cy = 134, aj = 0.7;
        out.push(<T key="gl" x={4} y={11} a="start" c={ink.text}>white outline: gauge i</T>);
        out.push(<T key="jl" x={4} y={25} a="start" c={ink.jet}>amber wedge: the jet, direction ξ</T>);
        out.push(<L key="field" plain close c={ink.axis} sw={1} p={Array.from({ length: 96 }, (_, k) => [cx + (r + 14) * Math.cos(TAU * k / 96), cy - (r + 14) * Math.sin(TAU * k / 96)])} />);
        const wedge = [[cx, cy], [cx + (r + 4) * Math.cos(aj - 0.16), cy - (r + 4) * Math.sin(aj - 0.16)], [cx + (r + 4) * Math.cos(aj + 0.16), cy - (r + 4) * Math.sin(aj + 0.16)]];
        out.push(<L key="jet" plain close c={ink.jet} fill={ink.jet} o={0.28} sw={1.4} p={wedge} />);
        out.push(<L key="jetdir" c={ink.jet} sw={1.8} p={[[cx, cy], [cx + 52 * Math.cos(aj), cy - 52 * Math.sin(aj)]]} />);
        for (let i = 0; i < 12; i += 1) {
          const a = TAU * (i + 0.5) / 12, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a), wet = bump(a - aj, 4);
          out.push(<R key={`g${i}`} x={x - 5} y={y - 6} w={10} h={12} c={ink.neutral} fill={wet > 0.3 ? ink.jet : ink.fill} o={wet > 0.3 ? Math.min(1, wet) : undefined} r={1} />);
        }
        const ai = TAU * 3.5 / 12, arc = (rad, a1) => Array.from({ length: 25 }, (_, k) => [cx + rad * Math.cos(a1 * k / 24), cy - rad * Math.sin(a1 * k / 24)]);
        out.push(<R key="gi" x={cx + r * Math.cos(ai) - 7} y={cy - r * Math.sin(ai) - 8} w={14} h={16} c={ink.text} sw={2.2} r={2} />);
        out.push(<L key="zero" plain c={ink.muted} sw={1} dash="2 3" p={[[cx + 8, cy], [cx + r + 14, cy]]} />);
        out.push(<T key="zl" x={cx + r + 18} y={cy + 3.5} a="start" c={ink.muted}>0°</T>);
        out.push(<L key="axi" c={ink.jet} sw={1.4} head={4} p={arc(30, aj)} />);
        out.push(<T key="axil" x={cx + 41 * Math.cos(0.3)} y={cy - 41 * Math.sin(0.3) + 3.5} c={ink.jet}>ξ</T>);
        out.push(<L key="aii" c={ink.text} sw={1.4} head={4} p={arc(52, ai)} />);
        out.push(<T key="aiil" x={cx + 63 * Math.cos(1.25)} y={cy - 63 * Math.sin(1.25) + 3.5} c={ink.text}>ξᵢ</T>);
        out.push(<C key="gun" x={cx} y={cy} r={6} c={ink.text} fill={ink.fill} />);
        out.push(<L key="pipe" plain c={ink.pressure} sw={3} p={[[cx, cy + 6], [cx, cy + r + 30]]} />);
        out.push(<T key="pl" x={cx + 8} y={cy + r + 34} a="start" c={ink.pressure}>mains, pressure G</T>);
        return out;
      }}
    </Canvas>
    <p className="dr-caption-note">Both angles are measured from the dotted 0° line: ξ for the jet (amber arc), ξᵢ for gauge i (white arc). Gauges filled amber are the ones the jet reaches now. Narrowness ν: a large ν is a narrow jet. Two hidden things drive every gauge, the jet’s direction ξ and the pressure G.</p>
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
