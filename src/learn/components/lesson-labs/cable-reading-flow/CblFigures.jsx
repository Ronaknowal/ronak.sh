import { useMemo } from 'react';
import { Canvas, C, Figure, ink, Key, L, R, T, Tc, Mark, fixed, Shift, Units } from './CblShared.jsx';
import { Micropipette, MyelinatedAxon, Pyramidal, pyramidalPoint, tone } from '../anatomy/index.js';
import { build, compAt, run, steady, path, dLambdaN, sections } from '../../../data/cable-model.js';
import { branches as BR, byhand, convergence, forward, grid, inverse } from '../../../data/cable-results.js';

/* Drawings of the lesson Cable Theory and Multicompartment Neuron Models.  Every plotted value is
 * read from cable-results.js (the saved Python runs) or computed by cable-model.js (the same
 * arithmetic, checked against those runs by check_labs.mjs); nothing is typed in here. */

const B = byhand;
const um = v => `${fixed(v, 0)} µm`;

/* ---------------------------------------------------------------- shared parts */

/** A frame round labels, drawn as a path (a rect would count as a mark on the labels inside it). */
function Frame({ x, y, w, h, c, fill = 'none', o, sw = 1.2 }) {
  return <L plain close c={c} fill={fill} o={o} sw={sw} p={[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]} />;
}

function Resistor({ x, y, w = 16, h = 7, c = ink.neutral, vertical = false }) {
  return vertical ? <R x={x - h / 2} y={y - w / 2} w={h} h={w} c={c} fill={ink.fill} sw={1.6} r={1} />
    : <R x={x - w / 2} y={y - h / 2} w={w} h={h} c={c} fill={ink.fill} sw={1.6} r={1} />;
}
function Capacitor({ x, y, c = ink.neutral }) {
  return <g>
    <L plain c={c} sw={2.2} p={[[x - 7, y - 2.5], [x + 7, y - 2.5]]} />
    <L plain c={c} sw={2.2} p={[[x - 7, y + 2.5], [x + 7, y + 2.5]]} />
  </g>;
}

/* ---------------------------------------------------------------- F1: the corridor */

export function CorridorFigure() {
  return <Figure id="corridor">
    <Canvas label="A hostel corridor seen from above. The lobby with a smoke alarm is at the left end. Rooms open off the corridor; windows line both walls and let smoke out. Toast burns in a room near the lobby and in a room far down the corridor. A side corridor branches off, and the corridor's far end is a dead end. Dashed lines cut the corridor into boxes that have no walls: the inspector's plan." height={168} max={320}>
      {E => {
        const out = [], x0 = 40, x1 = E - 10, y0 = 62, y1 = 92;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>schematic: a hostel corridor from above</T>);
        // lobby and alarm
        out.push(<R key="lobby" x={4} y={y0 - 14} w={x0 - 4} h={y1 - y0 + 28} c={ink.neutral} />);
        out.push(<C key="al" x={22} y={(y0 + y1) / 2} r={6} c={ink.neutral} fill={ink.fill} />);
        out.push(<T key="alt" x={22} y={y1 + 30} c={ink.neutral}>alarm</T>);
        out.push(<T key="lt" x={22} y={y0 - 20} c={ink.muted}>lobby</T>);
        // corridor walls
        out.push(<L key="w1" plain c={ink.neutral} sw={1.6} p={[[x0, y0], [x1, y0]]} />);
        out.push(<L key="w2" plain c={ink.neutral} sw={1.6} p={[[x0, y1], [x1, y1]]} />);
        out.push(<L key="end" plain c={ink.neutral} sw={3} p={[[x1, y0], [x1, y1]]} />);
        out.push(<Tc key="endt" x={x1} y={y1 + 30} a="end" c={ink.muted} lo={2} hi={E - 2}>dead end</Tc>);
        // windows and leaking smoke
        for (let i = 0; i < 7; i += 1) {
          const x = x0 + 18 + i * (x1 - x0 - 30) / 6;
          out.push(<L key={`wu${i}`} plain c={ink.leak} sw={3} p={[[x - 5, y0], [x + 5, y0]]} />);
          out.push(<L key={`wd${i}`} plain c={ink.leak} sw={3} p={[[x - 5, y1], [x + 5, y1]]} />);
        }
        out.push(<T key="wt" x={(x0 + x1) / 2} y={y0 - 8} c={ink.leak}>windows let smoke out</T>);
        // side corridor
        const xs = x0 + 0.42 * (x1 - x0);
        out.push(<L key="s1" plain c={ink.neutral} sw={1.6} p={[[xs - 8, y1], [xs - 8, y1 + 22]]} />);
        out.push(<L key="s2" plain c={ink.neutral} sw={1.6} p={[[xs + 8, y1], [xs + 8, y1 + 22]]} />);
        out.push(<T key="st" x={xs} y={y1 + 34} c={ink.muted}>side corridor</T>);
        // toast near and far
        const xn = x0 + 0.12 * (x1 - x0), xf = x0 + 0.8 * (x1 - x0);
        out.push(<C key="tn" x={xn} y={(y0 + y1) / 2} r={4} c={ink.near} fill={ink.near} />);
        out.push(<C key="tf" x={xf} y={(y0 + y1) / 2} r={4} c={ink.far} fill={ink.far} />);
        out.push(<Tc key="tnt" x={x0 + 4} y={y0 - 24} a="start" c={ink.near} lo={x0 + 2} hi={E - 2}>toast, near</Tc>);
        out.push(<Tc key="tft" x={xf} y={y0 - 24} c={ink.far} lo={2} hi={E - 2}>toast, far</Tc>);
        out.push(<L key="sm" c={ink.axial} sw={1.6} p={[[xf - 8, (y0 + y1) / 2], [xf - 34, (y0 + y1) / 2]]} />);
        // the inspector's boxes
        for (let i = 1; i < 6; i += 1) {
          const x = x0 + i * (x1 - x0) / 6;
          out.push(<L key={`b${i}`} plain c={ink.axis} sw={1} dash="3 3" p={[[x, y0 + 3], [x, y1 - 3]]} />);
        }
        out.push(<T key="bt" x={(x0 + x1) / 2} y={y1 + 52} c={ink.muted}>dashed: boxes with no walls</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F2: the dendrite as a cable */


/** A real pyramidal cell lying on its side, apical dendrite to the right, as the model's tube is
 *  drawn: soma at (x, y), the whole cell fitted to `width` units. Returns the placement too. */
const realCellAt = (x, y, width) => {
  const scale = 0.8, apical = Math.min(120, Math.max(50, width / scale - 26));
  return { at: { x, y, rotate: 90, scale }, apical };
};
function RealCell({ x, y, width, E, label = 'real cell', labelY }) {
  const { at, apical } = realCellAt(x, y, width);
  return <g>
    <Units><Pyramidal at={at} apical={apical} length={12} collaterals={false} /></Units>
    <T x={x + (apical + 26) * at.scale} y={labelY ?? y + 38} a="end" c={ink.muted}>{label}</T>
  </g>;
}

export function CableFigure() {
  const profile = useMemo(() => {
    const cell = build('S27');
    const j = compAt(cell, 0, 540);
    const V = steady(cell, j);
    const pts = [[0, V[0]]];
    for (let i = 1; i < cell.n; i += 1) pts.push([cell.where[i].dist, V[i]]);
    return { pts, j: cell.where[j].dist };
  }, []);
  return <Figure id="cable">
    <Canvas label="Top: a real pyramidal cell lying on its side for comparison, its apical dendrite running to the right. Below it the model: a schematic soma with a dendrite drawn as a tube, capped at its far end. Current from an input enters the tube from above, runs along the core towards the soma and towards the tip, and leaks out through the membrane on the way, more near the input. Below the tube a bar marks one length constant, 1225 micrometres, the distance over which an endless tube keeps 1/e of its voltage. Above the tube, the steady voltage along it: highest at the input, lower towards the soma, and level towards the sealed tip. Bottom: the same tube as a ladder of membrane patches, each a capacitor and a leak, joined by resistors along the core; at one rung the input current enters, part goes along the core either way and part leaves through the membrane." height={494} max={320}>
      {E => {
        const out = [], sx = 22, x0 = 38, x1 = E - 16, ty0 = 92, ty1 = 108, LEN = 1200;
        const X = d => x0 + (x1 - x0) * d / LEN;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>the model: a dendrite is a leaky tube</T>);
        // voltage profile above the tube
        const vmax = Math.max(...profile.pts.map(p => p[1])), vmin = Math.min(...profile.pts.map(p => p[1]));
        const Y = v => 70 - 40 * (v - vmin) / (vmax - vmin);
        out.push(<L key="prof" plain c={ink.near} sw={2} p={profile.pts.map(([d, v]) => [X(d), Y(v)])} />);
        out.push(<T key="pt" x={X(profile.j)} y={24} c={ink.near}>steady voltage (stretched)</T>);
        // soma and tube
        out.push(<C key="soma" x={sx} y={(ty0 + ty1) / 2} r={15} c={ink.neutral} fill={ink.fill} />);
        out.push(<T key="somat" x={sx} y={ty0 - 24} c={ink.neutral}>soma</T>);
        out.push(<L key="t1" plain c={ink.neutral} sw={1.8} p={[[x0 - 2, ty0], [x1, ty0]]} />);
        out.push(<L key="t2" plain c={ink.neutral} sw={1.8} p={[[x0 - 2, ty1], [x1, ty1]]} />);
        out.push(<L key="cap" plain c={ink.neutral} sw={4} p={[[x1, ty0 - 2], [x1, ty1 + 2]]} />);
        // input
        const xi = X(profile.j);
        out.push(<L key="in" c={ink.near} sw={2.2} p={[[xi, ty0 - 16], [xi, ty0 + 4]]} />);
        // axial currents, thinning away from the input
        const yc = (ty0 + ty1) / 2;
        out.push(<L key="axl1" c={ink.axial} sw={2.4} p={[[xi - 6, yc], [xi - 40, yc]]} />);
        out.push(<L key="axl2" c={ink.axial} sw={1.6} p={[[xi - 52, yc], [x0 + 6, yc]]} />);
        out.push(<L key="axr1" c={ink.axial} sw={2.4} p={[[xi + 6, yc], [xi + 36, yc]]} />);
        out.push(<L key="axr2" c={ink.axial} sw={1.2} p={[[xi + 46, yc], [x1 - 10, yc]]} />);
        out.push(<L key="axstop" plain c={ink.axial} sw={2} p={[[x1 - 6, yc - 5], [x1 - 6, yc + 5]]} />);
        // leak arrows out through the membrane, longer near the input
        for (let i = 0; i < 9; i += 1) {
          const d = 60 + i * 135, x = X(d), v = profile.pts.reduce((b, q) => (Math.abs(q[0] - d) < Math.abs(b[0] - d) ? q : b))[1], len = 4 + 10 * (v - vmin) / (vmax - vmin);
          out.push(<L key={`lk${i}`} c={ink.leak} sw={1.4} head={4} p={[[x, ty1], [x, ty1 + len]]} />);
        }
        // labels under the tube, each on its own line
        out.push(<T key="l1" x={xi} y={ty0 - 22} c={ink.near}>input current in</T>);
        out.push(<T key="l2" x={x0} y={ty1 + 32} a="start" c={ink.axial}>orange: along the core</T>);
        out.push(<T key="l3" x={x0} y={ty1 + 46} a="start" c={ink.leak}>lavender: out through membrane</T>);
        out.push(<T key="l4" x={x0} y={ty1 + 60} a="start" c={ink.muted}>cap: a sealed end, nothing</T>);
        out.push(<T key="l4b" x={x0} y={ty1 + 74} a="start" c={ink.muted}>leaves there along the core</T>);
        // scale bar and the length constant
        out.push(<L key="sb" plain c={ink.neutral} sw={2} p={[[x0, ty1 + 88], [X(100), ty1 + 88]]} />);
        out.push(<T key="sbt" x={X(100) + 4} y={ty1 + 92} a="start" c={ink.muted}>100 µm</T>);
        out.push(<L key="lamb" plain c={ink.neutral} sw={1.2} p={[[x0, ty1 + 120], [X(B.lambda_m_um['2.0 um, S27']), ty1 + 120]]} />);
        out.push(<L key="lamb0" plain c={ink.neutral} sw={1.2} p={[[x0, ty1 + 115], [x0, ty1 + 125]]} />);
        out.push(<L key="lamb1" plain c={ink.neutral} sw={1.2} p={[[X(B.lambda_m_um['2.0 um, S27']), ty1 + 115], [X(B.lambda_m_um['2.0 um, S27']), ty1 + 125]]} />);
        out.push(<Tc key="lam" x={x0} y={ty1 + 108} a="start" c={ink.muted} lo={2} hi={E - 2}>{`λm = ${um(B.lambda_m_um['2.0 um, S27'])}: the bar below`}</Tc>);
        out.push(<Tc key="lam2" x={x0} y={ty1 + 140} a="start" c={ink.muted} lo={2} hi={E - 2}>{'per λm an infinite tube keeps 1/e'}</Tc>);
        // the ladder
        const ly0 = 296, ly1 = 356, n = 5, lx = k => 42 + k * (E - 84) / (n - 1);
        out.push(<T key="ins" x={6} y={ly0 - 10} a="start" c={ink.neutral}>inside</T>);
        out.push(<T key="outs" x={6} y={ly1 + 18} a="start" c={ink.neutral}>outside</T>);
        out.push(<L key="rail2" plain c={ink.neutral} sw={1.4} p={[[lx(0), ly1], [lx(n - 1), ly1]]} />);
        for (let k = 0; k < n; k += 1) {
          const x = lx(k);
          if (k < n - 1) {
            out.push(<L key={`r${k}`} plain c={ink.neutral} sw={1.4} p={[[x, ly0], [lx(k + 1), ly0]]} />);
            out.push(<Resistor key={`rr${k}`} x={(x + lx(k + 1)) / 2} y={ly0} />);
          }
          out.push(<L key={`cw${k}`} plain c={ink.neutral} sw={1.4} p={[[x - 9, ly0 + 10], [x + 9, ly0 + 10]]} />);
          out.push(<L key={`cv${k}`} plain c={ink.neutral} sw={1.4} p={[[x, ly0], [x, ly0 + 10]]} />);
          out.push(<L key={`cl${k}`} plain c={ink.neutral} sw={1.4} p={[[x - 9, ly0 + 10], [x - 9, (ly0 + ly1) / 2 + 2.5]]} />);
          out.push(<L key={`cl2${k}`} plain c={ink.neutral} sw={1.4} p={[[x - 9, (ly0 + ly1) / 2 + 7.5], [x - 9, ly1]]} />);
          out.push(<L key={`cr${k}`} plain c={ink.neutral} sw={1.4} p={[[x + 9, ly0 + 10], [x + 9, ly1]]} />);
          out.push(<Capacitor key={`c${k}`} x={x - 9} y={(ly0 + ly1) / 2 + 5} />);
          out.push(<Resistor key={`g${k}`} x={x + 9} y={(ly0 + ly1) / 2 + 5} vertical w={14} h={6} c={ink.leak} />);
        }
        const xm = lx(2);
        out.push(<L key="lin" c={ink.near} sw={2.2} p={[[xm, ly0 - 26], [xm, ly0 - 2]]} />);
        out.push(<L key="lal" c={ink.axial} sw={2} p={[[xm - 6, ly0 - 5], [xm - 26, ly0 - 5]]} />);
        out.push(<L key="lar" c={ink.axial} sw={2} p={[[xm + 6, ly0 - 5], [xm + 26, ly0 - 5]]} />);
        out.push(<L key="llk" c={ink.leak} sw={2} head={4} p={[[xm + 15, ly0 + 24], [xm + 15, ly0 + 42]]} />);
        out.push(<T key="lC" x={lx(0) - 21} y={(ly0 + ly1) / 2 + 9} a="end" c={ink.neutral}>Cm</T>);
        out.push(<Tc key="lg" x={lx(n - 1) + 15} y={(ly0 + ly1) / 2 + 9} a="start" c={ink.leak} lo={2} hi={E - 2}>gL</Tc>);
        out.push(<T key="lnum" x={E / 2} y={ly1 + 34} c={ink.muted}>{`per µm: ${fixed(B.R_a_MOhm_per_um, 3)} MΩ along the core,`}</T>);
        out.push(<T key="lnum2" x={E / 2} y={ly1 + 48} c={ink.muted}>{`${fixed(B.leak_pS_per_um, 2)} pS leak, ${fixed(B.cap_fF_per_um, 1)} fF`}</T>);
        return [<RealCell key="real" x={40} y={36} width={E - 64} E={E} />, <Shift key="model" dy={84}>{out}</Shift>];
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F3: steady profiles */

export function SteadyFigure() {
  const lam = B.lambda_m_um['2.0 um, S27'], LEN = 1200;
  const withSoma = useMemo(() => {
    const cell = build('S27');
    const V = steady(cell, compAt(cell, 0, 1199));
    const pts = [];
    for (let i = 1; i < cell.n; i += 1) pts.push([cell.where[i].dist, V[i] / V[cell.n - 1]]);
    return pts.reverse().map(([d, v]) => [LEN - d, v]);   // distance from the input, input at 0
  }, []);
  return <Figure id="steady">
    <Canvas label={`Steady voltage against distance from a steady input, as a share of the voltage at the input. On an infinite cable it falls along an exponential and is ${fixed(B.far_end_infinite, 3)} at 1200 micrometres. On a 1200 micrometre cable with a sealed far end it falls less and levels off, ${fixed(B.far_end_sealed, 3)} at the end. With the soma as a load at the far end it falls further.`} height={200} max={300}>
      {E => {
        const out = [], left = 30, right = E - 8, top = 16, bot = 150;
        const x = d => left + (right - left) * d / LEN, y = v => bot - (bot - top) * v;
        [0, 0.5, 1].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} dash="2 3" p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`v${v}`} x={left - 4} y={y(v) + 4} a="end" c={ink.axis}>{fixed(v, 1)}</T>);
        });
        const inf = [], seal = [];
        for (let d = 0; d <= LEN; d += 20) { inf.push([x(d), y(Math.exp(-d / lam))]); seal.push([x(d), y(Math.cosh((LEN - d) / lam) / Math.cosh(LEN / lam))]); }
        out.push(<L key="inf" plain c={ink.neutral} sw={2} dash="5 3" p={inf} />);
        out.push(<L key="seal" plain c={ink.near} sw={2.2} p={seal} />);
        out.push(<L key="soma" plain c={ink.far} sw={2} p={withSoma.map(([d, v]) => [x(d), y(v)])} />);
        out.push(<L key="lam" plain c={ink.axis} sw={1} p={[[x(Math.min(lam, LEN)), bot], [x(Math.min(lam, LEN)), bot + 4]]} />);
        [0, 400, 800, 1200].forEach(d => out.push(<T key={`d${d}`} x={x(d)} y={bot + 15} a={d === 1200 ? 'end' : 'middle'} c={ink.axis}>{d}</T>));
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 30} c={ink.muted}>µm from the input</T>);
        out.push(<T key="yl" x={left + 4} y={top - 4} a="start" c={ink.muted}>share of the voltage at the input</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'infinite cable: ÷ e per λm', c: ink.neutral, line: true, dash: '5 3' }, { name: 'sealed end at 1200 µm, cosh', c: ink.near, line: true }, { name: 'input at the sealed end, soma at 1200 µm', c: ink.far, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F5: heatmap and traces */

const heatColour = v => {
  // 0 dark charcoal to 1 amber, through warm grey
  const a = [20, 19, 17], b = [228, 183, 82];
  const t = Math.max(0, Math.min(1, v)) ** 0.6;
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * t)).join(',')})`;
};

export function Heatmap({ cellName, sec, place, tau, height = 250, label }) {
  const r = useMemo(() => {
    const cell = build(cellName);
    const P = path(cell, sec, 50);
    const k = P.reduce((best, p, i) => (Math.abs(p.dist - place) < Math.abs(P[best].dist - place) ? i : best), 0);
    const comp = P[k].comp;
    const res = run(cell, comp, { tau, tmax: 60, every: 4, field: P.map(p => p.comp), fieldEvery: 80 });
    const near = run(cell, P[1].comp, { tau, tmax: 60, every: 4 });
    const at0 = run(cell, 0, { tau, tmax: 60 });
    return { P, comp, res, near, at0, placeDist: P[k].dist };
  }, [cellName, sec, place, tau]);
  return <Canvas label={label(r)} height={height} max={300} fit>
    {E => {
      const out = [], left = 34, right = E - 14, top = 22, hb = 100, maxD = r.P[r.P.length - 1].dist;
      const maps = r.res.maps, vmax = Math.max(...maps.flat(), 1e-9);
      const cw = (right - left) / maps.length, rh = hb / r.P.length;
      out.push(<T key="h1" x={left} y={12} a="start" c={ink.muted}>relative voltage along the cell</T>);
      maps.forEach((row, ti) => row.forEach((v, pi) => out.push(<R key={`m${ti}-${pi}`} x={left + ti * cw} y={top + hb - (pi + 1) * rh} w={cw + 0.3} h={rh + 0.3} c="none" fill={heatColour(v / vmax)} sw={0} r={0} />)));
      const yp = d => top + hb - hb * d / (maxD + 50) - rh / 2;
      out.push(<L key="inp" plain c={ink.far} sw={1.6} p={[[right + 2, yp(r.placeDist)], [right + 8, yp(r.placeDist)]]} />);
      out.push(<T key="y0" x={left - 4} y={top + hb + 3} a="end" c={ink.axis}>0</T>);
      out.push(<T key="y1" x={left - 4} y={top + 9} a="end" c={ink.axis}>{fixed(maxD, 0)}</T>);
      out.push(<T key="yl" x={left} y={top + hb + 14} a="start" c={ink.muted}>µm from soma; 0–60 ms →</T>);
      // traces below
      const t0 = top + hb + 30, t1 = t0 + 80;
      const x = t => left + (right - left) * t / 60;
      const all = [...r.res.soma, ...r.near.soma, ...r.res.local];
      const top_v = Math.max(...r.res.soma, ...r.near.soma);
      const y = v => t1 - (t1 - t0) * Math.min(v, top_v * 1.05) / (top_v * 1.05);
      out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, t0], [left, t1], [right, t1]]} />);
      out.push(<L key="near" plain c={ink.near} sw={2} p={r.near.times.map((t, i) => [x(t), y(r.near.soma[i])])} />);
      out.push(<L key="far" plain c={ink.far} sw={2} p={r.res.times.map((t, i) => [x(t), y(r.res.soma[i])])} />);
      [0, 20, 40, 60].forEach(t => out.push(<T key={`t${t}`} x={x(t)} y={t1 + 13} c={ink.axis}>{t}</T>));
      out.push(<T key="xl" x={(left + right) / 2} y={t1 + 27} c={ink.muted}>ms; voltage at the soma, mV</T>);
      out.push(<T key="vt" x={left - 4} y={t0 + 4} a="end" c={ink.axis}>{fixed(top_v * 1.05, 1)}</T>);
      void all;
      return out;
    }}
  </Canvas>;
}

export function HeatFigure() {
  return <Figure id="heat">
    <Heatmap cellName="S27" sec={0} place={1000} tau={0.6} height={262}
      label={r => `Top: voltage along the 1200 micrometre dendrite (vertical, soma at the bottom) against time over 60 milliseconds, for a brief input 1000 micrometres out. A bright spot starts at the input and spreads up and down while fading. Bottom: the voltage at the soma for the same input near the soma (50 micrometres) and far out (1000 micrometres): the far one peaks at ${fixed(r.res.peakSoma / r.near.peakSoma, 2)} of the near one's height and later.`} />
    <Key items={[{ name: 'input 50 µm from the soma', c: ink.near, line: true }, { name: 'input 1000 µm out (also the heat map)', c: ink.far, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F4: what arrives */

export function ArriveFigure({ cellName = 'S27' }) {
  const c = forward.cells[cellName];
  const taus = forward.taus_ms;
  const shades = ['#f3d38f', '#e4b752', '#b98a2e', '#8a6420'];
  return <Figure id="arrive">
    <Canvas label={`Somatic peak and area, as shares of the same input put at the soma, against distance along the 1200 micrometre dendrite. The area line sits on the steady-state rule, falling to ${fixed(c.sites[c.sites.length - 1].steady, 2)} at the end. The peak falls much further, to ${fixed(c.by_tau['0.3'].sites[c.sites.length - 1].peak_ratio, 2)} for the fastest input and ${fixed(c.by_tau['2.4'].sites[c.sites.length - 1].peak_ratio, 2)} for the slowest. The input-speed rule runs far below the true peaks; the one-number rule is a single exponential.`} height={220} max={300}>
      {E => {
        const out = [], left = 30, right = E - 8, top = 14, bot = 170, LEN = 1200;
        const x = d => left + (right - left) * d / LEN, y = v => bot - (bot - top) * v;
        [0, 0.25, 0.5, 0.75, 1].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.7} dash="2 3" p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`v${v}`} x={left - 4} y={y(v) + 4} a="end" c={ink.axis}>{fixed(v, 2)}</T>);
        });
        const pts = key => [[x(0), y(1)], ...c.sites.map((s, i) => [x(s.path_um), y(key(s, i))])];
        out.push(<L key="one" plain c={ink.muted} sw={1.4} dash="1 3" p={pts(s => s.one_number)} />);
        out.push(<L key="speed" plain c={ink.leak} sw={1.6} dash="4 3" p={pts((s, i) => c.by_tau['0.6'].sites[i].speed_ratio)} />);
        taus.forEach((t, k) => out.push(<L key={`p${t}`} plain c={shades[k]} sw={2} p={pts((s, i) => c.by_tau[String(t)].sites[i].peak_ratio)} />));
        out.push(<L key="steady" plain c={ink.neutral} sw={2.4} p={pts(s => s.steady)} />);
        [0, 400, 800, 1200].forEach(d => out.push(<T key={`d${d}`} x={x(d)} y={bot + 15} a={d === 1200 ? 'end' : 'middle'} c={ink.axis}>{d}</T>));
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 30} c={ink.muted}>µm from the soma</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'area, and the steady-state rule (they coincide)', c: ink.neutral, line: true },
      ...taus.map((t, k) => ({ name: `peak, input time constant ${t} ms`, c: shades[k], line: true })),
      { name: 'input-speed rule at 0.6 ms', c: ink.leak, line: true, dash: '4 3' },
      { name: 'one-number rule', c: ink.muted, line: true, dash: '1 3' },
      { name: 'point-neuron rule: 1 everywhere (top line)', c: ink.axis, line: true, dash: '2 3' },
    ]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F5b: one wrapped stretch */

export function WrappedFigure() {
  return <Figure id="wrapped">
    <Canvas label="Top, for comparison, a real myelinated fibre: an axon wrapped in a sheath that thickens from each node into the internode, with a Schwann cell nucleus on it. Below, the model, a schematic of a wrapped axon: an axon core of diameter D_a inside a sheath of outer diameter D, with bare nodes at both ends of one wrapped stretch of length L. Current runs along the core from one node towards the next and charges the sheath's capacitance on the way, drawn as short arrows into the wrapping; almost nothing leaks through the sheath. An arrow at the left spans the sheath (D), one at the right spans the core (D_a), and one below spans the stretch (L)." height={252} max={300}>
      {E => {
        const out = [], x0 = 26, x1 = E - 26, yc = 70;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>the model: one wrapped stretch</T>);
        out.push(<T key="axt" x={E / 2} y={40} c={ink.axial}>current along the core →</T>);
        out.push(<R key="sheath" x={x0 + 10} y={yc - 18} w={x1 - x0 - 20} h={36} c={ink.neutral} fill={ink.neutral} o={0.14} r={8} />);
        out.push(<L key="a1" plain c={ink.neutral} sw={1.6} p={[[x0 - 14, yc - 6], [x1 + 14, yc - 6]]} />);
        out.push(<L key="a2" plain c={ink.neutral} sw={1.6} p={[[x0 - 14, yc + 6], [x1 + 14, yc + 6]]} />);
        out.push(<L key="ax" c={ink.axial} sw={2} p={[[x0 + 30, yc], [x1 - 30, yc]]} />);
        for (let i = 1; i < 6; i += 1) {
          const x = x0 + 10 + i * (x1 - x0 - 20) / 6;
          out.push(<L key={`ch${i}`} c={ink.leak} sw={1.2} head={3} p={[[x, yc + 7], [x, yc + 15]]} />);
        }
        out.push(<L key="dD" c={ink.muted} sw={1} head={3} p={[[x0 + 18, yc - 16], [x0 + 18, yc + 16]]} />);
        out.push(<L key="dDa" c={ink.muted} sw={1} head={3} p={[[x1 - 18, yc - 5], [x1 - 18, yc + 5]]} />);
        out.push(<T key="n1" x={x0 - 14} y={yc + 34} a="start" c={ink.muted}>node</T>);
        out.push(<T key="n2" x={x1 + 14} y={yc + 34} a="end" c={ink.muted}>node</T>);
        out.push(<T key="cht" x={E / 2} y={yc + 52} c={ink.leak}>charges the sheath, barely leaks</T>);
        out.push(<L key="len" c={ink.axis} sw={1} head={3} p={[[x0 + 10, yc + 64], [x1 - 10, yc + 64]]} />);
        out.push(<L key="len2" c={ink.axis} sw={1} head={3} p={[[x1 - 10, yc + 64], [x0 + 10, yc + 64]]} />);
        out.push(<T key="lt" x={E / 2} y={yc + 80} c={ink.muted}>L: one wrapped stretch</T>);
        out.push(<T key="dDt" x={4} y={yc + 100} a="start" c={ink.muted}>D: sheath, arrow at left</T>);
        out.push(<T key="dDat" x={4} y={yc + 116} a="start" c={ink.muted}>Da: core, arrow at right</T>);
        const s = 2.2, node = 2.4, internode = (x1 - x0 - 20) / s - node;
        return [<Units key="real"><MyelinatedAxon at={{ x: x0 + 10 - (5 + node) * s, y: 30, scale: s }} internodes={1} internode={internode} node={node} cell="schwann" /></Units>,
          <T key="rl" x={2} y={12} a="start" c={ink.muted}>real fibre</T>,
          <Shift key="model" dy={52}>{out}</Shift>];
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F7: the tree and the 3/2 rule */

export function TreeFigure() {
  const LOC = forward.local;
  const tp = B.three_halves;
  return <Figure id="tree">
    <Canvas label={`Top, for comparison, a real pyramidal cell on its side: a thick apical trunk that forks into a tuft, and thinner basal dendrites beside the soma. Below, the model, a schematic tree: a soma with a 2 micrometre trunk that forks into two 0.7 micrometre tips, and a 1 micrometre basal branch. At the fork the current coming up the trunk splits into the two tips. The 3/2 sums: trunk ${fixed(tp.trunk, 2)}, two tips ${fixed(tp['two tips'], 2)}: the rule does not hold. Bottom: peak voltage per picocoulomb at the input site and at the soma for an input at the tip end: ${fixed(LOC['tip end'].local_peak_per_pC, 0)} and ${fixed(LOC['tip end'].soma_peak_per_pC, 1)} millivolts.`} height={384} max={320}>
      {E => {
        const out = [], sx = 24, sy = 104;
        const w = d => 2 + 2.2 * d;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>the model: a branching tree</T>);
        out.push(<C key="soma" x={sx} y={sy} r={13} c={ink.neutral} fill={ink.fill} />);
        const fx = sx + 0.36 * E, ex = E * 0.6;
        out.push(<L key="trunk" plain c={ink.neutral} sw={w(2)} p={[[sx + 13, sy], [fx, sy]]} />);
        out.push(<L key="ta" plain c={ink.neutral} sw={w(0.7)} p={[[fx, sy], [ex, sy - 46]]} />);
        out.push(<L key="tb" plain c={ink.neutral} sw={w(0.7)} p={[[fx, sy], [ex, sy + 46]]} />);
        out.push(<L key="bas" plain c={ink.neutral} sw={w(1)} p={[[sx, sy + 13], [sx, sy + 58]]} />);
        out.push(<L key="capA" plain c={ink.neutral} sw={4} p={[[ex - 3, sy - 52], [ex + 3, sy - 40]]} />);
        out.push(<L key="capB" plain c={ink.neutral} sw={4} p={[[ex - 3, sy + 52], [ex + 3, sy + 40]]} />);
        out.push(<L key="i1" c={ink.axial} sw={2.4} p={[[sx + 40, sy - 9], [fx - 12, sy - 9]]} />);
        out.push(<L key="i2" c={ink.axial} sw={1.4} p={[[fx + 6, sy - 10], [fx + 30, sy - 26]]} />);
        out.push(<L key="i3" c={ink.axial} sw={1.4} p={[[fx + 6, sy + 10], [fx + 30, sy + 26]]} />);
        out.push(<T key="lt" x={(sx + fx) / 2} y={sy + 22} c={ink.neutral}>trunk 2 µm</T>);
        out.push(<T key="la" x={ex} y={sy - 58} c={ink.neutral}>tip 0.7 µm</T>);
        out.push(<T key="lb" x={ex} y={sy + 68} c={ink.neutral}>tip 0.7 µm</T>);
        out.push(<T key="lbas" x={sx + 6} y={sy + 72} a="start" c={ink.neutral}>basal 1 µm</T>);
        out.push(<T key="r1" x={fx - 4} y={sy - 38} a="end" c={ink.axial}>current splits</T>);
        // the rule as numbers
        const rx = E * 0.66;
        out.push(<Tc key="s1" x={rx} y={sy - 18} a="start" c={ink.muted} lo={2} hi={E - 2}>{`2¹·⁵ = ${fixed(tp.trunk, 2)}`}</Tc>);
        out.push(<Tc key="s2" x={rx} y={sy - 4} a="start" c={ink.muted} lo={2} hi={E - 2}>{`2 × 0.7¹·⁵ = ${fixed(tp['two tips'], 2)}`}</Tc>);
        out.push(<Tc key="s3" x={rx} y={sy + 10} a="start" c={ink.warn} lo={2} hi={E - 2}>does not hold</Tc>);
        // bars: local and somatic peak per pC at the tip end
        const by = 200, bh = 70, bx0 = 30, bw = E - 60, vmax = LOC['tip end'].local_peak_per_pC;
        const bars = [['at the tip end itself', LOC['tip end'].local_peak_per_pC, ink.far], ['at the soma', LOC['tip end'].soma_peak_per_pC, ink.neutral]];
        out.push(<T key="bh" x={bx0} y={by - 8} a="start" c={ink.muted}>input at a tip end: peak per pC</T>);
        bars.forEach(([name, v, c], i) => {
          const y = by + 8 + i * 36;
          out.push(<T key={`bn${i}`} x={bx0} y={y} a="start" c={c}>{`${name}: ${fixed(v, v > 50 ? 0 : 1)} mV`}</T>);
          out.push(<R key={`b${i}`} x={bx0} y={y + 5} w={bw * v / vmax} h={10} c={c} fill={c} o={0.5} sw={1} r={1} />);
        });
        void bh;
        return [<RealCell key="real" x={40} y={36} width={E - 64} E={E} />, <Shift key="model" dy={84}>{out}</Shift>];
      }}
    </Canvas>
    <p className="cbl-caption-note">Look at the fork: whether the current coming up the trunk meets daughters that together draw it as easily as more trunk would. That is what the 3/2 sums compare; ours are drawn unequal on purpose.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F6a: compartment slicing */

export function SliceFigure() {
  const rows = [1, 3, 9];
  return <Figure id="slices">
    <Canvas label="The same 1200 micrometre tube cut into 1, 3 and 9 compartments. Each compartment is one well-mixed box with its node at the centre. An input asked for at 1000 micrometres is moved to the centre of the compartment that holds it: 600 micrometres with one compartment, 1000 micrometres with three and with nine. Current runs only between neighbouring centres." height={214} max={320}>
      {E => {
        const out = [], x0 = 40, x1 = E - 12, LEN = 1200, X = d => x0 + (x1 - x0) * d / LEN;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>compartments are our slices</T>);
        rows.forEach((n, k) => {
          const y = 40 + k * 56, h = 18;
          out.push(<T key={`n${k}`} x={x0 - 6} y={y + 13} a="end" c={ink.neutral}>{n}</T>);
          out.push(<R key={`t${k}`} x={x0} y={y} w={x1 - x0} h={h} c={ink.neutral} r={1} />);
          for (let i = 1; i < n; i += 1) out.push(<L key={`d${k}${i}`} plain c={ink.axis} sw={1} dash="3 2" p={[[X(i * LEN / n), y], [X(i * LEN / n), y + h]]} />);
          for (let i = 0; i < n; i += 1) out.push(<C key={`c${k}${i}`} x={X((i + 0.5) * LEN / n)} y={y + h / 2} r={2.2} c={ink.neutral} fill={ink.neutral} />);
          if (n === 9) for (let i = 0; i < 2; i += 1) out.push(<L key={`a${i}`} c={ink.axial} sw={1.4} head={4} p={[[X((i + 0.62) * LEN / n), y + h / 2], [X((i + 1.38) * LEN / n), y + h / 2]]} />);
          const landed = (Math.min(Math.floor(1000 / (LEN / n)), n - 1) + 0.5) * LEN / n;
          out.push(<L key={`pin${k}`} plain c={ink.far} sw={1.4} dash="2 2" p={[[X(1000), y - 6], [X(1000), y]]} />);
          out.push(<L key={`mv${k}`} c={ink.far} sw={1.8} head={4} p={landed === 1000 ? [[X(1000), y - 10], [X(1000), y + 3]] : [[X(1000), y - 8], [X(landed) + 4, y - 8], [X(landed), y + 3]]} />);
          out.push(<Tc key={`lt${k}`} x={X(landed)} y={y + h + 14} c={ink.far} lo={x0} hi={E - 2}>{`input lands at ${landed} µm`}</Tc>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the input, asked for at 1000 µm, and where it lands', c: ink.far, line: true }, { name: 'current between centres', c: ink.axial, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F6b: convergence */

export function ConvergenceFigure() {
  const data = useMemo(() => {
    const cse = grid.cases.find(c => c.cell === 'S27' && c.x_um === 1000 && c.tau_ms === 0.6);
    const ref = cse.reference;
    const snapped = [], centred = [];
    [1, 3, 5, 9, 15, 29, 45, 87, 135, 261].forEach(n => {
      const cell = build('S27', [n]);
      const r = run(cell, compAt(cell, 0, 1000), { tau: 0.6, tmax: 60 });
      snapped.push([n, Math.abs(r.peakLocal / ref.local_peak - 1)]);
    });
    [3, 9, 27, 81, 243].forEach(n => {
      const cell = build('S27', [n]);
      const r = run(cell, compAt(cell, 0, 1000), { tau: 0.6, tmax: 60 });
      centred.push([n, Math.abs(r.peakLocal / ref.local_peak - 1)]);
    });
    return { snapped, centred, dl: dLambdaN(sections('S27')[0]) };
  }, []);
  return <Figure id="converge">
    <Canvas label={`Error of the local peak at the input, 1000 micrometres out, against the number of compartments, both on logarithmic axes. With the input moved to the nearest centre the error jumps about as the centres move. With the number chosen so that 1000 micrometres is a centre, the error falls smoothly, by ${convergence.tripling_ratios.map(r => fixed(r, 0)).join(', ')} times for the successive triplings. The d_lambda rule gives ${data.dl} compartments, marked by a dashed vertical line.`} height={218} max={300}>
      {E => {
        const out = [], left = 54, right = E - 8, top = 32, bot = 170;
        const lx = n => left + (right - left) * Math.log10(n) / Math.log10(300);
        const ly = e => bot - (bot - top) * (Math.log10(Math.max(e, 1e-6)) + 6) / 6;
        [1e-6, 1e-4, 1e-2, 1].forEach(e => {
          out.push(<L key={`g${e}`} plain c={ink.axis} sw={0.7} dash="2 3" p={[[left, ly(e)], [right, ly(e)]]} />);
          out.push(<T key={`e${e}`} x={left - 4} y={ly(e) + 4} a="end" c={ink.axis}>{{ 0.000001: '0.0001%', 0.0001: '0.01%', 0.01: '1%', 1: '100%' }[e]}</T>);
        });
        [1, 10, 100].forEach(n => out.push(<T key={`n${n}`} x={lx(n)} y={bot + 15} c={ink.axis}>{n}</T>));
        out.push(<L key="dl" plain c={ink.warn} sw={1} dash="3 3" p={[[lx(data.dl), top], [lx(data.dl), bot]]} />);
        out.push(<L key="s" plain c={ink.far} sw={1.6} p={data.snapped.map(([n, e]) => [lx(n), ly(e)])} />);
        data.snapped.forEach(([n, e], i) => out.push(<Mark key={`sm${i}`} x={lx(n)} y={ly(e)} shape="circle" c={ink.far} size={3} />));
        out.push(<L key="c" plain c={ink.near} sw={1.6} p={data.centred.map(([n, e]) => [lx(n), ly(e)])} />);
        data.centred.forEach(([n, e], i) => out.push(<Mark key={`cm${i}`} x={lx(n)} y={ly(e)} shape="square" c={ink.near} size={3} />));
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 30} c={ink.muted}>compartments in the dendrite</T>);
        out.push(<T key="yl" x={4} y={12} a="start" c={ink.muted}>error of the peak at the input</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'input moved to the nearest centre', c: ink.far, shape: 'circle' }, { name: 'counts that make 1000 µm a centre', c: ink.near, shape: 'square' }, { name: `d_lambda’s count (${data.dl})`, c: ink.warn, line: true, dash: '3 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F8: reading at the soma */

export const ARMS = [
  ['peak read at the soma', 'peak', 'circle', ink.neutral],
  ['area read at the soma', 'area', 'square', ink.near],
  ['shape lookup, right cell', 'lookup, right cell', 'diamond', ink.far],
  ['shape lookup, wrong cell', 'lookup, wrong cell', 'triangle', ink.leak],
  ['told the place (a limit)', 'told the place (a limit)', 'cross', ink.muted],
];

export function ReadFigure() {
  const S = inverse.summary.S27;
  const panels = [['0.0', 'all', 'no noise'], ['0.02', 'below 4', 'peak under 4× noise'], ['0.02', '4 to 20', 'peak 4–20× noise'], ['0.02', 'above 20', 'peak over 20× noise']];
  return <Figure id="read">
    <Canvas label="Top: the experiment, drawn: a patch electrode sealed on the soma of a pyramidal cell records a bump; the input that caused it sits somewhere on the dendrite with unknown place and size. Bottom: typical error (median natural-log error, lower is better) of five ways of reading the input's charge from the bump, without noise and in three bands of peak height over noise at 0.02 millivolts of noise, on the 1200 micrometre cell." height={356} max={320}>
      {E => {
        const out = [];
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>one electrode, one unknown input</T>);
        const y = 60;
        const cell = realCellAt(40, y + 6, E - 70), pipTop = pyramidalPoint('soma', cell.at)[1] - 6.6 * cell.at.scale;
        out.push(<Units key="cell"><Pyramidal at={cell.at} apical={cell.apical} length={12} collaterals={false} />
          <Micropipette at={{ x: 40, y: pipTop, rotate: -12 }} length={34} width={5} kind="patch" seal /></Units>);
        out.push(<T key="elt" x={46} y={y - 22} a="start" c={ink.muted}>patch electrode</T>);
        out.push(<T key="q" x={2} y={y + 50} a="start" c={ink.far} b>? place, ? size</T>);
        out.push(<L key="qa" c={ink.far} sw={1.6} head={4} p={[[50, y + 37], [E * 0.45, y + 10]]} />);
        // dot chart
        const top = 134, left = 112, right = E - 10, row = 50;
        const xmax = 0.7, x = v => left + (right - left) * Math.min(v, xmax) / xmax;
        [0, 0.2, 0.4, 0.6].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.7} dash="2 3" p={[[x(v), top - 6], [x(v), top + row * panels.length - 14]]} />);
          out.push(<T key={`gv${v}`} x={x(v)} y={top + row * panels.length} c={ink.axis}>{fixed(v, 1)}</T>);
        });
        panels.forEach(([s, p, name], k) => {
          const yy = top + k * row;
          out.push(<T key={`pn${k}`} x={4} y={yy + 4} a="start" c={ink.neutral}>{name.split(' ').slice(0, 2).join(' ')}</T>);
          if (name.split(' ').length > 2) out.push(<T key={`pn2${k}`} x={4} y={yy + 17} a="start" c={ink.neutral}>{name.split(' ').slice(2).join(' ')}</T>);
          out.push(<L key={`pl${k}`} plain c={ink.axis} sw={0.8} p={[[left, yy], [right, yy]]} />);
          ARMS.forEach(([key, , shape, c], i) => {
            const v = S[s][key][p].median_over_worlds;
            out.push(<Mark key={`m${k}${i}`} x={x(v)} y={yy + (i - 2) * 6} shape={shape} c={c} size={3.6} />);
          });
        });
        out.push(<T key="xl" x={E / 2} y={top + row * panels.length + 15} c={ink.muted}>typical error, natural log</T>);
        return out;
      }}
    </Canvas>
    <Key items={ARMS.map(([, name, shape, c]) => ({ name, shape, c }))} />
  </Figure>;
}


/* ---------------------------------------------------------------- where the charge goes */

export function ChargeFigure() {
  const c = forward.cells.S27, i = c.sites.length - 1, r = c.by_tau['0.6'].sites[i];
  return <Figure id="charge">
    <Canvas label={`Where an input's charge goes. A charge Q enters the dendrite at its far end. Some of it charges the membrane for a while, but in the end every bit leaves through the leak somewhere along the cell, near the input or at the soma. Below: for the same input at the soma and at the far end, the soma's peak keeps ${fixed(r.peak_ratio, 2)} while the area under the soma's bump keeps ${fixed(r.area_ratio_400, 2)}, the steady share.`} height={240} max={320}>
      {E => {
        const out = [], sx = 22, x0 = 38, x1 = E - 16, y0 = 50, y1 = 66;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>Q leaves through the leak</T>);
        out.push(<C key="soma" x={sx} y={(y0 + y1) / 2} r={14} c={ink.neutral} fill={ink.fill} />);
        out.push(<L key="t1" plain c={ink.neutral} sw={1.6} p={[[x0 - 2, y0], [x1, y0]]} />);
        out.push(<L key="t2" plain c={ink.neutral} sw={1.6} p={[[x0 - 2, y1], [x1, y1]]} />);
        out.push(<L key="cap" plain c={ink.neutral} sw={4} p={[[x1, y0 - 2], [x1, y1 + 2]]} />);
        out.push(<L key="in" c={ink.far} sw={2.2} p={[[x1 - 12, y0 - 22], [x1 - 12, y0 + 3]]} />);
        out.push(<Tc key="int" x={x1 - 12} y={y0 - 26} c={ink.far} lo={2} hi={E - 2}>charge Q in</Tc>);
        out.push(<L key="ax" c={ink.axial} sw={1.8} p={[[x1 - 20, (y0 + y1) / 2], [x0 + 4, (y0 + y1) / 2]]} />);
        for (let k = 0; k < 8; k += 1) {
          const x = x0 + 12 + k * (x1 - x0 - 30) / 7, len = 5 + 7 * (k / 7);
          out.push(<L key={`lk${k}`} c={ink.leak} sw={1.4} head={4} p={[[x, y1], [x, y1 + len]]} />);
        }
        out.push(<L key="lks" c={ink.leak} sw={1.4} head={4} p={[[sx, (y0 + y1) / 2 + 14], [sx, (y0 + y1) / 2 + 24]]} />);
        out.push(<T key="lt" x={E / 2} y={y1 + 30} c={ink.leak}>out through the membrane, everywhere</T>);
        // bars
        const by = 140, bx = 120, bw = E - bx - 12;
        out.push(<T key="bh" x={4} y={by - 22} a="start" c={ink.muted}>far-end input ÷</T>);
        out.push(<T key="bh2" x={4} y={by - 8} a="start" c={ink.muted}>the same input at the soma</T>);
        [['peak at soma', r.peak_ratio, ink.far], ['area at soma', r.area_ratio_400, ink.neutral]].forEach(([name, v, col], k) => {
          const y = by + 10 + k * 34;
          out.push(<T key={`n${k}`} x={4} y={y + 9} a="start" c={col}>{name}</T>);
          out.push(<R key={`b${k}`} x={bx} y={y} w={bw * v} h={12} c={col} fill={col} o={0.5} sw={1} r={1} />);
          out.push(<R key={`f${k}`} x={bx} y={y} w={bw} h={12} c={ink.axis} sw={0.8} r={1} />);
          out.push(<Tc key={`v${k}`} x={bx + bw * v + 4} y={y + 26} a="start" c={col} lo={bx} hi={E - 2}>{fixed(v, 3)}</Tc>);
        });
        out.push(<T key="foot" x={4} y={by + 92} a="start" c={ink.muted}>0.6 ms input; full bar = 1</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- one time step on the ladder */

export function StepFigure() {
  return <Figure id="step">
    <Canvas label="One time step of the compartment ladder. Left: the voltages of five compartments at time t and at t plus dt. Crank-Nicolson takes the currents half from the old voltages and half from the new ones, so the new voltages appear on both sides and are solved for together. Right: how they are solved: one sweep from the tips towards the soma removes each compartment's link to its child, then one sweep back from the soma outwards fills in the new voltages." height={240} max={320}>
      {E => {
        const out = [], n = 5, x = k => 62 + k * (E - 84) / (n - 1), yo = 54, yn = 120;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>one step: from t to t + dt</T>);
        out.push(<T key="lo" x={4} y={yo + 4} a="start" c={ink.neutral}>t</T>);
        out.push(<T key="ln" x={4} y={yn + 4} a="start" c={ink.near}>t + dt</T>);
        for (let k = 0; k < n; k += 1) {
          out.push(<C key={`o${k}`} x={x(k)} y={yo} r={7} c={ink.neutral} fill={ink.fill} />);
          out.push(<C key={`nn${k}`} x={x(k)} y={yn} r={7} c={ink.near} fill={ink.fill} />);
          if (k < n - 1) {
            out.push(<L key={`ro${k}`} plain c={ink.axis} sw={1.2} p={[[x(k) + 7, yo], [x(k + 1) - 7, yo]]} />);
            out.push(<L key={`rn${k}`} plain c={ink.axis} sw={1.2} p={[[x(k) + 7, yn], [x(k + 1) - 7, yn]]} />);
          }
        }
        out.push(<T key="s" x={x(0)} y={yo - 14} c={ink.muted}>soma</T>);
        out.push(<T key="tp" x={x(n - 1)} y={yo - 14} c={ink.muted}>tip</T>);
        const k2 = 2;
        out.push(<L key="a1" c={ink.axial} sw={1.6} head={4} p={[[x(k2) - 4, yo + 8], [x(k2) - 4, yn - 9]]} />);
        out.push(<L key="a2" c={ink.axial} sw={1.6} head={4} p={[[x(k2 - 1) + 5, yo + 6], [x(k2) - 6, yn - 6]]} />);
        out.push(<L key="a3" c={ink.axial} sw={1.6} head={4} p={[[x(k2 + 1) - 5, yo + 6], [x(k2) + 6, yn - 6]]} />);
        out.push(<Tc key="half" x={x(k2 + 1) + 4} y={(yo + yn) / 2 + 4} a="start" c={ink.axial} lo={2} hi={E - 2}>½ old</Tc>);
        out.push(<Tc key="half2" x={x(k2)} y={yn + 22} c={ink.near} lo={2} hi={E - 2}>+ ½ new currents: solved together</Tc>);
        // the two sweeps
        const ys = 186;
        out.push(<L key="sw1" c={ink.leak} sw={2} p={[[x(n - 1), ys], [x(0), ys]]} />);
        out.push(<T key="sw1t" x={E / 2} y={ys - 8} c={ink.leak}>sweep 1: tips to soma</T>);
        out.push(<L key="sw2" c={ink.near} sw={2} p={[[x(0), ys + 22], [x(n - 1), ys + 22]]} />);
        out.push(<T key="sw2t" x={E / 2} y={ys + 40} c={ink.near}>sweep 2: soma outwards, new voltages</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the shape lookup, as a procedure */

export function LookupFigure() {
  return <Figure id="lookup">
    <Canvas label="The shape lookup, step by step. 1: measure the bump at the soma: its rise time, its width at half height and its area. 2: find the past simulated inputs whose rise and width are nearest, on a scatter with rise across and width up. 3: take the median of their places. 4: divide the area by that place's transfer resistance to get the charge. The right-cell lookup uses past inputs simulated on the questioned cell; the wrong-cell lookup uses another cell's." height={262} max={320}>
      {E => {
        const out = [];
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>the shape lookup</T>);
        // 1. the bump
        const bx0 = 14, bx1 = E * 0.42, by0 = 46, by1 = 108;
        const bump = []; for (let t = 0; t <= 1; t += 0.02) bump.push([bx0 + (bx1 - bx0) * t, by1 - (by1 - by0) * (t / 0.25) * Math.exp(1 - t / 0.25)]);
        out.push(<L key="b" plain c={ink.far} sw={2} p={bump} />);
        out.push(<L key="b0" plain c={ink.axis} sw={1} p={[[bx0, by1], [bx1, by1]]} />);
        out.push(<L key="rise" c={ink.neutral} sw={1.2} head={3.5} p={[[bx0, by0 - 4], [bx0 + 0.25 * (bx1 - bx0), by0 - 4]]} />);
        out.push(<T key="riset" x={bx0} y={by0 - 9} a="start" c={ink.neutral}>1. rise</T>);
        out.push(<L key="hw" plain c={ink.neutral} sw={1.2} p={[[bx0 + 0.06 * (bx1 - bx0), (by0 + by1) / 2], [bx0 + 0.62 * (bx1 - bx0), (by0 + by1) / 2]]} />);
        out.push(<T key="hwt" x={bx0} y={by1 + 14} a="start" c={ink.neutral}>1. width at half height</T>);
        out.push(<T key="ar" x={bx0} y={by1 + 28} a="start" c={ink.muted}>1. area under it</T>);
        // 2. the table of past inputs as points
        const px0 = E * 0.6, px1 = E - 10, py0 = 46, py1 = 108;
        out.push(<R key="tb" x={px0} y={py0} w={px1 - px0} h={py1 - py0} c={ink.axis} sw={0.8} r={1} />);
        const pts = [[.1, .8], [.2, .7], [.25, .55], [.35, .5], [.45, .4], [.5, .3], [.62, .32], [.7, .2], [.8, .15], [.9, .1], [.3, .62], [.55, .45]];
        pts.forEach(([a, b], k) => out.push(<C key={`p${k}`} x={px0 + a * (px1 - px0)} y={py0 + b * (py1 - py0)} r={2.2} c={ink.muted} fill={ink.muted} />));
        out.push(<C key="me" x={px0 + 0.47 * (px1 - px0)} y={py0 + 0.38 * (py1 - py0)} r={3.4} c={ink.far} fill={ink.far} />);
        out.push(<C key="ring" x={px0 + 0.47 * (px1 - px0)} y={py0 + 0.38 * (py1 - py0)} r={13} c={ink.near} fill="none" sw={1.2} />);
        out.push(<T key="pt" x={(px0 + px1) / 2} y={py0 - 9} c={ink.neutral}>2. nearest past</T>);
        out.push(<T key="pax" x={(px0 + px1) / 2} y={py1 + 14} c={ink.muted}>rise →</T>);
        out.push(<T key="pay" x={px0 - 4} y={(py0 + py1) / 2} a="end" c={ink.muted}>width</T>);
        // 3 and 4
        out.push(<L key="arr" c={ink.near} sw={1.6} p={[[(px0 + px1) / 2, py1 + 22], [(px0 + px1) / 2, py1 + 40]]} />);
        out.push(<T key="s3" x={E / 2} y={164} c={ink.near}>3. their median place</T>);
        out.push(<T key="s4" x={E / 2} y={190} c={ink.neutral}>4. charge = area ÷</T>);
        out.push(<T key="s4b" x={E / 2} y={204} c={ink.neutral}>that place’s transfer resistance</T>);
        out.push(<T key="s5" x={E / 2} y={232} c={ink.muted}>right cell: past from this cell</T>);
        out.push(<T key="s6" x={E / 2} y={248} c={ink.leak}>wrong cell: past from another</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- a conductance synapse and its driving force */

export function DriveFigure() {
  const LOC = forward.local;
  return <Figure id="drive">
    <Canvas label={`A synapse drawn as a conductance in series with a battery at 0 millivolts, 65 millivolts above rest, across one patch of membrane. The current it passes is the conductance times the driving force, the gap between the patch's voltage and 0. At a thin tip a 1 nanosiemens input raises the patch by ${fixed(LOC['tip end'].conductance['1.0'].local_peak_mV, 1)} millivolts at its peak, so the driving force shrinks while the input is open; at the soma the same input raises it by ${fixed(LOC.soma.conductance['1.0'].local_peak_mV, 1)}.`} height={212} max={300}>
      {E => {
        const out = [], xl = 86, y0 = 34, y1 = 140;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>a synapse is a conductance to a battery</T>);
        out.push(<L key="w1" plain c={ink.neutral} sw={1.4} p={[[xl, y0], [xl, y1]]} />);
        out.push(<R key="g" x={xl - 4} y={y0 + 18} w={8} h={20} c={ink.far} fill={ink.fill} sw={1.6} r={1} />);
        out.push(<T key="gt" x={xl + 10} y={y0 + 26} a="start" c={ink.far}>conductance g,</T>);
        out.push(<T key="gt2" x={xl + 10} y={y0 + 40} a="start" c={ink.far}>opens briefly</T>);
        out.push(<L key="bat1" plain c={ink.neutral} sw={2.2} p={[[xl - 8, y0 + 64], [xl + 8, y0 + 64]]} />);
        out.push(<L key="bat2" plain c={ink.neutral} sw={2.2} p={[[xl - 5, y0 + 70], [xl + 5, y0 + 70]]} />);
        out.push(<T key="bt" x={xl + 10} y={y0 + 66} a="start" c={ink.neutral}>battery 0 mV</T>);
        out.push(<T key="bt2" x={xl + 10} y={y0 + 80} a="start" c={ink.neutral}>(65 mV above rest)</T>);
        out.push(<L key="cur" c={ink.axial} sw={2} p={[[xl - 18, y0 + 14], [xl - 18, y1 - 30]]} />);
        out.push(<T key="ct" x={xl - 26} y={(y0 + y1) / 2 + 4} a="end" c={ink.axial}>current in</T>);
        out.push(<T key="top" x={xl} y={y0 - 6} c={ink.neutral}>patch voltage V</T>);
        out.push(<T key="f" x={4} y={y1 + 20} a="start" c={ink.muted}>current = g × (0 mV − V):</T>);
        out.push(<T key="f2" x={4} y={y1 + 34} a="start" c={ink.muted}>less as V rises</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- Stuart and Spruston: a leak that grows towards the tips */

export function LeakFigure() {
  const cells = [{ x: 60, grow: false, name: 'uniform membrane', sub: 'fits one reading' }, { x: 176, grow: true, name: 'leakier to the tips', sub: 'fits both readings' }];
  const soma = 128, ts = [0.12, 0.26, 0.4, 0.54, 0.68, 0.82];
  return <Figure id="leak">
    <Canvas label="Two models of the same layer 5 pyramidal cell, drawn upright with the apical dendrite rising to its tuft. Lavender arrows leave the apical trunk through the membrane; their length stands for the resting leak there. Left, a uniform membrane: every arrow the same length. Right, a membrane that leaks more towards the tips: the arrows grow longer up the trunk. Only the right-hand model fitted both the steady and the fast attenuation measured in those cells; the uniform one could fit either reading only by changing the cytoplasm's resistivity." height={204} max={300}>
      {E => {
        const out = [], dx = (E - 236) / 2;
        cells.forEach((c, k) => {
          const at = { x: c.x + dx, y: soma };
          out.push(<Units key={`cell${k}`}><Pyramidal at={at} apical={80} axon={false} /></Units>);
          ts.forEach((t, i) => {
            const [px, py] = pyramidalPoint('trunk', at, { apical: 80, t }), len = c.grow ? 2 + 12 * t : 6.5;
            [-1, 1].forEach(side => out.push(<L key={`a${k}-${i}-${side}`} c={ink.leak} sw={1.7} head={3.6} p={[[px + side * 2.2, py], [px + side * (2.6 + len), py]]} />));
          });
          out.push(<T key={`n${k}`} x={c.x + dx} y={184} c={ink.text} b>{c.name}</T>);
          out.push(<T key={`s${k}`} x={c.x + dx} y={198} c={ink.muted}>{c.sub}</T>);
        });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'leak out through the membrane: a longer arrow is more leak', line: true, c: ink.leak }]} />
    <p className="cbl-caption-note">Schematic, not to scale, after the comparison of models in Stuart and Spruston (1998) [source: <a href="#ref-stuart">Stuart and Spruston 1998</a>; rat, layer 5]. The arrows show where the resting leak sits, not its size in any unit. Dendrites are drawn shorter and far less branched than a real cell’s.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F7b: the equivalent cylinder and the uniform-cylinder rival */

export function EquivFigure() {
  const O = BR.ours;
  const share = O.uniform / O.tree_one_tip, merged = O.cylinder / O.tree_one_tip;
  return <Figure id="equiv">
    <Canvas label={`Three drawings of the same path, to scale along the length, each with its labels below it. 1: our tree, a 2 micrometre trunk 600 micrometres long that forks into two 0.7 micrometre tips 400 micrometres long. 2: the two tips merged into one branch of diameter ${fixed(O.d_eq_um, 2)} micrometres and length ${fixed(O.L_eq_um, 0)} micrometres; it gives ${fixed(merged, 4)} of the tree's somatic peak, but it is thinner than the trunk: a short red mark at the join shows the step, because the 3/2 rule does not hold. 3: the uniform-cylinder rival, soma to tip as one 2 micrometre cylinder of ${fixed(O.uniform_L_um, 0)} micrometres, the same electrotonic length, with the input at its end; it gives ${fixed(share, 3)} of the tree's somatic peak.`} height={340} max={320}>
      {E => {
        const out = [], sx = 18, x0 = 30, x1 = E - 10, LMAX = 1300;
        const X = d => x0 + (x1 - x0) * d / LMAX, w = d => 2 + 2.2 * d;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>schematic: one path, three ways</T>);
        // 1. the tree
        const y1 = 56;
        out.push(<T key="t1" x={4} y={34} a="start" c={ink.neutral}>1. our tree</T>);
        out.push(<C key="s1" x={sx} y={y1} r={8} c={ink.neutral} fill={ink.fill} />);
        out.push(<L key="tr1" plain c={ink.neutral} sw={w(2)} p={[[x0 - 4, y1], [X(600), y1]]} />);
        out.push(<L key="ta" plain c={ink.neutral} sw={w(0.7)} p={[[X(600), y1], [X(1000), y1 - 12]]} />);
        out.push(<L key="tb" plain c={ink.neutral} sw={w(0.7)} p={[[X(600), y1], [X(1000), y1 + 12]]} />);
        out.push(<T key="l1" x={4} y={86} a="start" c={ink.muted}>trunk 2 µm × 600 µm</T>);
        out.push(<T key="l1b" x={4} y={100} a="start" c={ink.muted}>tips 0.7 µm × 400 µm</T>);
        out.push(<T key="mt" x={4} y={122} a="start" c={ink.axial}>↓ merge the two tips</T>);
        // 2. merged
        const y2 = 164;
        out.push(<T key="t2" x={4} y={144} a="start" c={ink.neutral}>2. equivalent branch</T>);
        out.push(<C key="s2" x={sx} y={y2} r={8} c={ink.neutral} fill={ink.fill} />);
        out.push(<L key="tr2" plain c={ink.neutral} sw={w(2)} p={[[x0 - 4, y2], [X(600), y2]]} />);
        out.push(<L key="eq" plain c={ink.near} sw={w(O.d_eq_um)} p={[[X(600), y2], [X(600 + O.L_eq_um), y2]]} />);
        out.push(<L key="step" plain c={ink.warn} sw={1.6} p={[[X(600), y2 - 8], [X(600), y2 + 8]]} />);
        out.push(<T key="l2b" x={4} y={190} a="start" c={ink.near}>{`branch ${fixed(O.d_eq_um, 2)} µm × ${fixed(O.L_eq_um, 0)} µm`}</T>);
        out.push(<T key="l2" x={4} y={204} a="start" c={ink.warn}>red mark: a step, 3/2 rule broken</T>);
        out.push(<T key="l2c" x={4} y={218} a="start" c={ink.muted}>{`somatic peak: ${fixed(merged, 4)} of the tree’s`}</T>);
        // 3. the rival
        const y3 = 264;
        out.push(<T key="t3" x={4} y={242} a="start" c={ink.neutral}>3. rival: one uniform cylinder</T>);
        out.push(<C key="s3" x={sx} y={y3} r={8} c={ink.neutral} fill={ink.fill} />);
        out.push(<L key="u" plain c={ink.far} sw={w(2)} p={[[x0 - 4, y3], [X(O.uniform_L_um), y3]]} />);
        out.push(<L key="uin" c={ink.near} sw={1.6} head={4} p={[[X(O.uniform_L_um) - 3, y3 - 14], [X(O.uniform_L_um) - 3, y3 - 5]]} />);
        out.push(<T key="l3" x={4} y={290} a="start" c={ink.far}>{`2 µm × ${fixed(O.uniform_L_um, 0)} µm`}</T>);
        out.push(<T key="l3d" x={4} y={304} a="start" c={ink.far}>same electrotonic length</T>);
        out.push(<T key="l3b" x={4} y={318} a="start" c={ink.muted}>{`somatic peak: ${fixed(share, 3)} of the tree’s`}</T>);
        out.push(<T key="l3c" x={4} y={332} a="start" c={ink.near}>amber arrow: the input at the tip</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F6c: the tripling check against its reference */

export function TriplingFigure() {
  const tw = Math.max(...grid.cases.map(c => Math.abs(c.arms['tripling check'].soma_err)));
  return <Figure id="tripling">
    <Canvas label={`Top, the tripling check as a chain of boxes: start with the d_lambda count n; run n and 3n; if either peak, at the soma or at the input, moved by 1 % or more, an arrow loops back: n becomes 3n and the runs are repeated, at most four runs; otherwise stop and keep the finer run. Below, the reference it is judged against: the input place made a compartment centre, compartments of about 2.5 micrometres, N of them; run at N and at 3N; Richardson's extrapolation, the finer result plus one eighth of the change. Each way is scored by its peak divided by the reference, minus 1; the tripling check stayed within ${fixed(100 * tw, 2)} % on the somatic peak.`} height={462} max={320}>
      {E => {
        const out = [], bx = 6, bw = E - 40, cx = bx + bw / 2;
        const box = (k, y, h, lines, c) => {
          out.push(<Frame key={`b${k}`} x={bx} y={y} w={bw} h={h} c={c} />);
          lines.forEach((t, i) => out.push(<T key={`b${k}t${i}`} x={cx} y={y + 16 + i * 14} c={c}>{t}</T>));
        };
        const down = (k, y0, y1) => out.push(<L key={k} c={ink.axial} sw={1.4} head={4} p={[[cx, y0], [cx, y1]]} />);
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>the tripling check, judged</T>);
        out.push(<T key="hl" x={4} y={34} a="start" c={ink.neutral}>the check</T>);
        box('a', 42, 24, ['start: n from d_lambda'], ink.neutral);
        down('a1', 66, 80);
        box('b', 82, 24, ['run n and 3n'], ink.neutral);
        down('a2', 106, 128);
        out.push(<T key="yest" x={E - 26} y={122} a="end" c={ink.warn}>yes: n = 3n</T>);
        box('c', 130, 38, ['a peak moved 1 % or more?', '(at the soma or the input)'], ink.warn);
        out.push(<L key="yes" c={ink.warn} sw={1.4} head={4} p={[[bx + bw, 149], [E - 18, 149], [E - 18, 94], [bx + bw + 2, 94]]} />);
        down('a3', 168, 190);
        out.push(<T key="no" x={cx - 6} y={184} a="end" c={ink.near}>no</T>);
        box('d', 192, 38, ['stop: keep the finer run', '(at most 4 runs)'], ink.near);
        out.push(<T key="hr" x={4} y={256} a="start" c={ink.neutral}>the reference</T>);
        box('r1', 264, 38, ['input place made a centre,', 'slices about 2.5 µm: N'], ink.neutral);
        down('r1a', 302, 316);
        box('r2', 318, 24, ['run N and 3N'], ink.neutral);
        down('r2a', 342, 356);
        box('r3', 358, 38, ['Richardson: V(3N)', '+ (V(3N) − V(N)) / 8'], ink.near);
        out.push(<T key="cmpt" x={4} y={422} a="start" c={ink.muted}>score: peak ÷ reference − 1</T>);
        out.push(<T key="res" x={4} y={440} a="start" c={ink.near}>{`tripling check, worst somatic: ${fixed(100 * tw, 2)}\u00a0%`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F8b: the exam, drawn */

export function ExamFigure() {
  return <Figure id="exam">
    <Canvas label="The exam's design. Top: the 1200 micrometre dendrite with past inputs every 50 micrometres, of known size, as amber ticks above it, and test inputs 25 micrometres off that grid, of unknown size, as blue ticks below it; one test input in ten sits at the soma. Next: input time constants on a log axis: past at 0.3, 0.6, 1.2 and 2.4 milliseconds, test at 0.42, 0.85 and 1.7, so no test speed repeats a past one. Next, the calibration: one scale, and for area readers a window, fitted on the past and then used unchanged on the test. Next: a somatic bump with slow noise of 0, 0.02 or 0.05 millivolts. Last: the bands of clean peak over noise in which results are reported: under 4, 4 to 20, over 20." height={452} max={320}>
      {E => {
        const out = [], x0 = 26, x1 = E - 12, LEN = 1200, X = d => x0 + (x1 - x0) * d / LEN;
        out.push(<T key="h" x={E / 2} y={12} c={ink.text} b>schematic: the exam</T>);
        // places
        const yd = 70;
        out.push(<T key="pl" x={4} y={34} a="start" c={ink.neutral}>where the inputs sit</T>);
        out.push(<T key="plt" x={4} y={50} a="start" c={ink.near}>past: every 50 µm, size known</T>);
        out.push(<C key="soma" x={x0 - 12} y={yd} r={9} c={ink.neutral} fill={ink.fill} />);
        out.push(<L key="den" plain c={ink.neutral} sw={5} p={[[x0 - 3, yd], [x1, yd]]} />);
        for (let d = 50; d <= LEN; d += 50) out.push(<L key={`p${d}`} plain c={ink.near} sw={1.6} p={[[X(d), yd - 13], [X(d), yd - 5]]} />);
        for (let d = 25; d < LEN; d += 50) out.push(<L key={`q${d}`} plain c={ink.far} sw={1.6} p={[[X(d), yd + 5], [X(d), yd + 13]]} />);
        out.push(<T key="tlt" x={4} y={yd + 30} a="start" c={ink.far}>test: 25 µm off, size unknown</T>);
        out.push(<T key="st" x={4} y={yd + 46} a="start" c={ink.muted}>one test input in ten at the soma</T>);
        // speeds
        const ys = 172, l0 = Math.log(0.2), l1 = Math.log(3), S = t => x0 + (x1 - x0) * (Math.log(t) - l0) / (l1 - l0);
        out.push(<T key="spl" x={4} y={140} a="start" c={ink.neutral}>input time constants (ms)</T>);
        out.push(<L key="sax" plain c={ink.axis} sw={1} p={[[x0, ys], [x1, ys]]} />);
        [0.3, 0.6, 1.2, 2.4].forEach(t => {
          out.push(<Mark key={`sp${t}`} x={S(t)} y={ys - 7} shape="square" c={ink.near} size={3.6} />);
          out.push(<T key={`spt${t}`} x={S(t)} y={ys - 14} c={ink.near}>{fixed(t, 1)}</T>);
        });
        [0.42, 0.85, 1.7].forEach(t => {
          out.push(<Mark key={`st${t}`} x={S(t)} y={ys + 7} shape="circle" c={ink.far} size={3.6} />);
          out.push(<T key={`stt${t}`} x={S(t)} y={ys + 24} c={ink.far}>{String(t)}</T>);
        });
        // calibration
        const yc = 232, half = (x1 - x0) * 0.4;
        out.push(<Frame key="cb1" x={x0} y={yc - 14} w={half} h={22} c={ink.near} />);
        out.push(<T key="cb1t" x={x0 + half / 2} y={yc + 1} c={ink.near}>fit on past</T>);
        out.push(<L key="ca" c={ink.axial} sw={1.6} head={4} p={[[x0 + half + 4, yc - 3], [x1 - half - 4, yc - 3]]} />);
        out.push(<Frame key="cb2" x={x1 - half} y={yc - 14} w={half} h={22} c={ink.far} />);
        out.push(<T key="cb2t" x={x1 - half / 2} y={yc + 1} c={ink.far}>use on test</T>);
        out.push(<T key="cbt" x={4} y={yc + 26} a="start" c={ink.muted}>one scale (and window) per reader</T>);
        // a bump in noise
        const yb = 318, bx0 = x0, bx1 = x1;
        out.push(<T key="nl" x={4} y={282} a="start" c={ink.neutral}>a bump in slow noise</T>);
        out.push(<R key="nb" x={bx0} y={yb - 5} w={bx1 - bx0} h={10} c={ink.muted} fill={ink.muted} o={0.18} sw={0} />);
        const bump = []; for (let t = 0; t <= 1; t += 0.02) bump.push([bx0 + (bx1 - bx0) * t, yb - 24 * (t / 0.2) * Math.exp(1 - t / 0.2)]);
        out.push(<L key="bump" plain c={ink.far} sw={1.8} p={bump} />);
        out.push(<T key="nt" x={4} y={yb + 22} a="start" c={ink.muted}>grey band: 0, 0.02 or 0.05 mV</T>);
        // bands
        const yg = 390, bands = [['< 4', ink.warn], ['4–20', ink.neutral], ['> 20', ink.near]], gw = (x1 - x0) / 3;
        out.push(<T key="bl" x={4} y={366} a="start" c={ink.neutral}>results per band of peak ÷ noise</T>);
        bands.forEach(([name, c], i) => {
          out.push(<Frame key={`band${i}`} x={x0 + i * gw} y={yg - 14} w={gw - 3} h={22} c={c} fill={c} o={0.16} sw={1} />);
          out.push(<T key={`bandt${i}`} x={x0 + i * gw + gw / 2} y={yg + 1} c={c}>{name}</T>);
        });
        out.push(<T key="sc" x={4} y={yg + 34} a="start" c={ink.muted}>score: median |ln error|, ten worlds</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
