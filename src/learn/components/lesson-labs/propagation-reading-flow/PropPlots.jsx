import { Canvas, Figure, ink, Key, L, Mark, R, T, Tc } from './PropShared.jsx';
import { kitFibre } from './PropSchematics.jsx';
import { e1, e2, e3, maps, margins, ratio, thin, wu } from '../../../data/propagation-results.js';

/* Drawings of the lesson Action Potential Propagation and Myelinated Axon Conduction that carry
 * numbers.  Every plotted value is read from propagation-results.js (the saved program outputs);
 * the series are named in a key under each plot, never on the plot, so that no label can sit on
 * a line. */

const fx = (v, d = 1) => v.toFixed(d).replace('-', '−');
export const MEMBRANES = 2 * (0.5 * (2.6 / 0.62 - 2.6)) / 0.0156;   // sheath membranes, axonsim.py's formula

/** A plot frame. x and y: {lo, hi, log, ticks, name}. series: [{pts, c, dash, marks, shape, sw}]. */
export function Plot({ label, x, y, series, height = 170, extra, max = 300, fit = false }) {
  return <Canvas label={label} height={height} max={max} fit={fit}>
    {E => {
      const out = [], left = 40, right = E - 10, top = 22, bot = height - 36;
      const map = (a, v, lo, hi) => (a.log ? (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) : (v - lo) / (hi - lo));
      const X = v => left + (right - left) * map(x, Math.min(x.hi, Math.max(x.lo, v)), x.lo, x.hi);
      const Y = v => bot - (bot - top) * map(y, Math.min(y.hi, Math.max(y.lo, v)), y.lo, y.hi);
      out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
      x.ticks.forEach((t, i) => { out.push(<L key={`xt${i}`} plain c={ink.axis} sw={1} p={[[X(t), bot], [X(t), bot + 4]]} />); out.push(<Tc key={`xl${i}`} x={X(t)} y={bot + 15} c={ink.muted} lo={left - 20} hi={E - 2}>{String(t)}</Tc>); });
      y.ticks.forEach((t, i) => { out.push(<L key={`yt${i}`} plain c={ink.axis} sw={1} p={[[left - 4, Y(t)], [left, Y(t)]]} />); out.push(<T key={`yl${i}`} x={left - 6} y={Y(t) + 4} a="end" c={ink.muted}>{String(t)}</T>); });
      out.push(<T key="xn" x={(left + right) / 2} y={bot + 30} c={ink.muted}>{x.name}</T>);
      out.push(<T key="yn" x={4} y={10} a="start" c={ink.muted}>{y.name}</T>);
      if (extra) out.push(...extra({ X, Y, left, right, top, bot, E }));
      series.forEach((s, i) => {
        const pts = s.pts.filter(([a, b]) => a !== null && b !== null && b !== undefined && a >= x.lo && a <= x.hi && b >= y.lo && b <= y.hi);
        if (pts.length > 1 && !s.marksOnly) out.push(<L key={`s${i}`} plain c={s.c} sw={s.sw ?? 2} dash={s.dash} p={pts.map(([a, b]) => [X(a), Y(b)])} />);
        if (s.marks) pts.forEach(([a, b], j) => out.push(<Mark key={`m${i}-${j}`} x={X(a)} y={Y(b)} c={s.c} shape={s.shape || 'circle'} size={s.size || 3} hollow={s.hollow} />));
      });
      return out;
    }}
  </Canvas>;
}

/* ---------------------------------------------------------------- F2: a pulse on a passive cable */

export function PassiveFigure() {
  const p = e1.passive, lam = p.lambda_um;
  const pts = p.x_um.map((x, i) => [x / 1000, p.peak_rel[i]]).filter(([a]) => a <= 5 * lam / 1000 + 0.01);
  return <Figure id="passive">
    <Plot label={`A brief pulse into one end of an axon 2 micrometres thick with its channels switched off. The highest voltage it reaches at each place, as a share of the highest at the start, falls along the axon; at one length constant, ${fx(lam / 1000, 2)} millimetres, it is well below half and at five length constants it is gone.`}
      x={{ lo: 0, hi: 5 * lam / 1000, ticks: [0, 1, 2, 3].map(k => Number((k * lam / 1000).toFixed(2))), name: 'distance along the axon (mm)' }}
      y={{ lo: 0, hi: 1, ticks: [0, 0.5, 1], name: 'peak ÷ peak at start' }}
      series={[{ pts, c: ink.neutral }]}
      extra={({ X, top, bot }) => [<L key="lam" plain c={ink.My} dash="4 3" sw={1.2} p={[[X(lam / 1000), top + 14], [X(lam / 1000), bot]]} />]} />
    <Key items={[{ name: 'channels off: the pulse fades', c: ink.neutral, line: true }, { name: `one length constant λₘ = ${fx(lam, 0)} µm`, c: ink.My, line: true, dash: '4 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F10: space-time maps */

function colour(v) {
  const t = Math.max(0, Math.min(1, (v + 70) / 100));
  if (t < 0.5) { const k = t / 0.5; return `rgb(${Math.round(20 + 60 * k)},${Math.round(20 + 70 * k)},${Math.round(30 + 120 * k)})`; }
  const k = (t - 0.5) / 0.5; return `rgb(${Math.round(80 + 148 * k)},${Math.round(90 + 93 * k)},${Math.round(150 - 68 * k)})`;
}

export function SpaceTimeMap({ which, label, title }) {
  const d = which === 'bare' ? e1.map : maps.maps[which];
  const t0 = d.t[0], t1 = d.t[d.t.length - 1], x0 = d.x_mm[0], x1 = d.x_mm[d.x_mm.length - 1];
  return <Canvas label={label} height={204} max={300}>
    {E => {
      const out = [], left = 40, right = E - 10, top = 24, bot = 164;
      out.push(<T key="title" x={4} y={12} a="start" c={ink.text} b>{title}</T>);
      const nx = d.x_mm.length, nt = d.t.length, cw = (right - left) / nx, ch = (bot - top) / nt;
      d.V.forEach((row, i) => row.forEach((v, j) => out.push(<R key={`${i}-${j}`} x={left + j * cw} y={top + i * ch} w={cw + 0.3} h={ch + 0.3} c="none" fill={colour(v)} sw={0} r={0} />)));
      out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
      out.push(<T key="x0" x={left} y={bot + 14} a="start" c={ink.muted}>{fx(x0, 1)}</T>);
      out.push(<T key="x1" x={right} y={bot + 14} a="end" c={ink.muted}>{fx(x1, 1)}</T>);
      out.push(<T key="xn" x={(left + right) / 2} y={bot + 28} c={ink.muted}>place along the fibre (mm)</T>);
      out.push(<T key="t0" x={left - 4} y={top + 8} a="end" c={ink.muted}>{fx(t0, 1)}</T>);
      out.push(<T key="t1" x={left - 4} y={bot} a="end" c={ink.muted}>{fx(t1, 1)}</T>);
      out.push(<T key="tn" x={left - 4} y={(top + bot) / 2} a="end" c={ink.muted}>ms</T>);
      return out;
    }}
  </Canvas>;
}

export function MapsFigure() {
  return <Figure id="maps">
    <SpaceTimeMap which="bare" title="bare axon, 2 µm, 18.5 °C" label={`Space-time map of a spike on a bare axon 2 micrometres thick at 18.5 °C: place along the axon to the right, time downwards, colour the voltage, bright for depolarised. The bright band runs diagonally: its slope is the speed, ${fx(e1.map.v, 2)} metres per second.`} />
    <SpaceTimeMap which="329" title="wrapped fibre, 329 µm, 20 °C" label={`Space-time map of a spike on the wrapped mouse-sized fibre at 20 °C, nodes 329 micrometres apart, one column per node: the bright band is much steeper, ${fx(maps.rows.find(r => r.L === 329).v, 2)} metres per second, and at every moment it covers many nodes at once.`} />
    <Key items={[{ name: 'dark: at rest (about −65 mV)', c: colour(-65), line: true }, { name: 'bright: depolarised (towards +30 mV)', c: colour(25), line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- E1 and E2: speed against diameter */

export function DiameterFigure() {
  const b6 = e1.diam['6.3'].map(r => [r.D_um, r.v]), b18 = e1.diam['18.5'].map(r => [r.D_um, r.v]);
  const w = e2.rows.map(r => [r.D_um, r.wrapped]), b = e2.rows.map(r => [r.D_um, r.bare]);
  return <Figure id="diameter">
    <Plot label={`Speed against axon diameter on logarithmic axes. Bare axons with squid membrane at 6.3 and 18.5 °C rise with slope one half: speed goes as the square root of the diameter. At 20 °C, with the channel density of the wrapped fibre's nodes, the bare axon still rises with slope ${fx(e2.exp_bare, 2)}, while the wrapped fibre scaled in every length rises with slope ${fx(e2.exp_wrapped, 2)} and is faster at every diameter drawn, down to 0.25 micrometres.`}
      x={{ lo: 0.2, hi: 25, log: true, ticks: [0.25, 1, 5, 20], name: 'axon diameter (µm)' }}
      y={{ lo: 0.3, hi: 100, log: true, ticks: [0.5, 1, 5, 20, 80], name: 'speed (m/s)' }}
      series={[{ pts: b6, c: ink.K, marks: true, shape: 'square' }, { pts: b18, c: ink.neutral, marks: true, shape: 'diamond' }, { pts: b, c: ink.muted, dash: '4 3', marks: true, shape: 'triangle' }, { pts: w, c: ink.Na, marks: true }]} height={190} />
    <Key items={[{ name: 'bare, squid membrane, 6.3 °C', c: ink.K, shape: 'square' }, { name: 'bare, squid membrane, 18.5 °C', c: ink.neutral, shape: 'diamond' }, { name: 'bare, channels ×25, 20 °C', c: ink.muted, shape: 'triangle' }, { name: 'wrapped, scaled, 20 °C', c: ink.Na }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F14: temperature */

export function TemperatureFigure() {
  const pts = e1.temp.filter(r => r.v !== null).map(r => [r.celsius, r.v]);
  const fail = e1.temp.find(r => r.v === null), last = e1.temp.filter(r => r.v !== null).slice(-1)[0];
  return <Figure id="temperature">
    <Plot label={`Speed of a spike on a bare squid-membrane axon 500 micrometres thick against temperature. It rises from ${fx(pts[0][1], 1)} metres per second at 6.3 °C to a highest ${fx(Math.max(...pts.map(p => p[1])), 1)}, falls a little, and above ${fx(last.celsius, 1)} °C no spike reaches the far end: at ${fx(fail.celsius, 1)} °C the spike dies.`}
      x={{ lo: 5, hi: 37, ticks: [6.3, 15, 25, 33], name: 'temperature (°C)' }}
      y={{ lo: 0, hi: 26, ticks: [0, 10, 20], name: 'speed (m/s)' }}
      series={[{ pts, c: ink.Na, marks: true, size: 2.4 }]}
      extra={({ X, top, bot }) => [<L key="f" plain c={ink.warn} dash="4 3" sw={1.4} p={[[X(fail.celsius), top + 14], [X(fail.celsius), bot]]} />]} />
    <Key items={[{ name: 'speed, 500 µm bare axon', c: ink.Na }, { name: `no spike from ${fx(fail.celsius, 1)} °C`, c: ink.warn, line: true, dash: '4 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F8: the active stretch */

export function StretchFigure() {
  const mp = maps.maps['329'];
  // the instant at which the most nodes of the drawn stretch are above -20 mV, at its middle
  let best = 0, bk = 0;
  mp.V.forEach((row, i) => { const k = row.filter(v => v > -20).length; if (k > bk && row[0] < -20 && row[row.length - 1] < -20) { bk = k; best = i; } });
  const row = mp.V[best], r329 = maps.rows.find(r => r.L === 329), r1316 = maps.rows.find(r => r.L === 1316);
  return <Figure id="stretch">
    <Canvas label={`The wrapped fibre at one instant, nodes 329 micrometres apart, 20 °C. Each node is a mark whose height is its voltage. ${bk} nodes in a row stand above minus 20 millivolts at the same time; over the run the median count is ${fx(r329.active_median, 0)}. With nodes 1,316 micrometres apart the median is ${fx(r1316.active_median, 0)}. An arrow under the fibre shows current from the active nodes flowing forward inside the axon to the resting nodes ahead.`} height={196} max={300}>
      {E => {
        const out = [], left = 30, right = E - 8, top = 10, bot = 112, n = row.length;
        const X = i => left + (right - left) * i / (n - 1), Y = v => bot - (bot - top) * (v + 80) / 120;
        out.push(<R key="ax" x={left - 6} y={bot + 6} w={right - left + 12} h={8} c={ink.neutral} r={3} />);
        out.push(<L key="th" plain c={ink.warn} dash="4 3" sw={1.1} p={[[left, Y(-20)], [right, Y(-20)]]} />);
        out.push(<T key="tht" x={left - 4} y={Y(-20) + 4} a="end" c={ink.warn}>−20</T>);
        row.forEach((v, i) => { out.push(<L key={`b${i}`} plain c={v > -20 ? ink.Na : ink.line} sw={1.4} p={[[X(i), bot + 6], [X(i), Y(v)]]} />); out.push(<Mark key={`m${i}`} x={X(i)} y={Y(v)} c={v > -20 ? ink.Na : ink.line} size={2.2} />); });
        const act = row.map((v, i) => (v > -20 ? i : -1)).filter(i => i >= 0);
        if (act.length) {
          const a = X(act[0]), b = X(act[act.length - 1]);
          out.push(<L key="br" plain c={ink.Na} sw={1.2} p={[[a, bot + 22], [b, bot + 22]]} />);
          out.push(<T key="brt" x={left} y={bot + 38} a="start" c={ink.Na}>{`${bk} nodes above −20 mV`}</T>);
          out.push(<L key="fw" c={ink.Na} sw={1.4} p={[[b, bot + 48], [Math.min(right, b + 40), bot + 48]]} />);
          out.push(<T key="fwt" x={left} y={bot + 66} a="start" c={ink.Na}>current flows ahead</T>);
        }
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F9 and F9b: why short internodes are slow */

export function LoadsPerMmFigure() {
  const nodeC = Math.PI * 2.6 * 1.0 * 1.0 * 3, sheath = Math.PI * 2.6 * 1000 * 0.9 / MEMBRANES;   // µm²·µF/cm² per mm, load ×3
  const rows = [329, 658].map(L => ({ L, nodes: 1000 / L, cn: nodeC * 1000 / L, cs: sheath }));
  const top = Math.max(...rows.map(r => r.cn + r.cs));
  return <Figure id="loads">
    <Canvas label={`Two wrapped fibres over one millimetre: spacing 329 micrometres gives about ${fx(rows[0].nodes, 1)} nodes per millimetre, spacing 658 gives about ${fx(rows[1].nodes, 1)}. Below each, the lumping step: the same millimetre redrawn as one stretch of uniform membrane. Two bars per fibre: the sheath's capacitance per millimetre, the same for both, and the nodes' capacitance per millimetre with load times 3, which doubles when the spacing halves; the nodes' channels per millimetre double with it. Below, the lumping step drawn: for each fibre the millimetre spread into an even band (sheath part and node part), an arrow, and the band multiplied by the spacing (shown relative to 329 micrometres): the node part becomes equal for both and only the sheath part grows with L, which leaves speed growing at most as the square root of L.`} height={296} max={300}>
      {E => {
        const out = [], x0 = 10, x1 = E - 10, w = x1 - x0;
        rows.forEach((r, k) => {
          const y = 22 + k * 64;
          out.push(<T key={`t${k}`} x={x0} y={y - 6} a="start" c={ink.text}>{`spacing ${r.L} µm: ${fx(r.nodes, 2)} nodes per mm`}</T>);
          out.push(<R key={`ax${k}`} x={x0} y={y + 4} w={w} h={10} c={ink.My} fill={ink.My} o={0.2} r={4} />);
          for (let i = 0; i * r.L <= 1000; i++) { const x = x0 + w * (i * r.L) / 1000; out.push(<R key={`n${k}${i}`} x={x - 3} y={y} w={6} h={18} c={ink.load} fill={ink.load} o={0.6} r={1} />); }
          const bw = (w - 20) / 2, sc = v => (bw) * v / top;
          out.push(<R key={`bs${k}`} x={x0} y={y + 26} w={sc(r.cs)} h={8} c={ink.My} fill={ink.My} o={0.7} r={1} />);
          out.push(<R key={`bn${k}`} x={x0 + sc(r.cs)} y={y + 26} w={sc(r.cn)} h={8} c={ink.load} fill={ink.load} o={0.7} r={1} />);
          out.push(<T key={`bt${k}`} x={x0 + sc(r.cs + r.cn) + 6} y={y + 34} a="start" c={ink.muted}>{`nodes ${fx(r.cn / (r.cn + r.cs) * 100, 0)} %`}</T>);
        });
        // the lumping step, drawn: each millimetre as an even band, then the band × L
        const y = 158, bw = (w - 20) / 2, sc = v => 0.5 * bw * v / top;
        out.push(<T key="lt" x={x0} y={y - 6} a="start" c={ink.text}>spread evenly, then × L</T>);
        rows.forEach((r, k) => {
          const yy = y + 6 + k * 34, xL = x0 + bw + 20;
          out.push(<R key={`u${k}`} x={x0} y={yy} w={sc(r.cs)} h={10} c={ink.My} fill={ink.My} o={0.7} r={1} />);
          out.push(<R key={`v${k}`} x={x0 + sc(r.cs)} y={yy} w={sc(r.cn)} h={10} c={ink.load} fill={ink.load} o={0.7} r={1} />);
          out.push(<L key={`ar${k}`} c={ink.text} sw={1.4} p={[[x0 + bw - 4, yy + 5], [xL - 6, yy + 5]]} />);
          const f = r.L / 329;
          out.push(<R key={`p${k}`} x={xL} y={yy} w={sc(r.cs) * f} h={10} c={ink.My} fill={ink.My} o={0.7} r={1} />);
          out.push(<R key={`q${k}`} x={xL + sc(r.cs) * f} y={yy} w={sc(r.cn) * f} h={10} c={ink.load} fill={ink.load} o={0.7} r={1} />);
          out.push(<T key={`lb${k}`} x={x0} y={yy + 24} a="start" c={ink.muted}>{`${r.L} µm`}</T>);
        });
        out.push(<T key="l1" x={x0} y={y + 88} a="start" c={ink.muted}>left: per mm, cₛ + Cₙ ÷ L</T>);
        out.push(<T key="l2" x={x0} y={y + 102} a="start" c={ink.muted}>right: × L, cₛ·L + Cₙ</T>);
        out.push(<T key="l3" x={x0} y={y + 116} a="start" c={ink.Na}>equal node parts: v ∝ √L at most</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F11: speed against spacing, with the rivals */

export function spacingSeries(row, ref = 329) {
  const pts = row.spacings_um.map((L, i) => [L * row.scale, row.v[i]]).filter(p => p[1] !== null);
  if (!pts.length) return { model: [], at: null, hop: [], flat: [], ceil: [] };
  const ip = pts.reduce((a, p) => (Math.abs(Math.log(p[0] / ref)) < Math.abs(Math.log(a[0] / ref)) ? p : a), pts[0]);
  const xs = Array.from({ length: 61 }, (_, k) => 25 * 128 ** (k / 60));
  return {
    model: pts, at: ip,
    hop: xs.map(L => [L, ip[1] * L / ip[0]]),
    flat: xs.map(L => [L, ip[1]]),
    ceil: xs.filter(L => L <= ip[0] + 1e-9).concat([ip[0]]).map(L => [L, ip[1] * Math.sqrt(L / ip[0])]),
  };
}

export function SpacingFigure() {
  const names = ['12 C, channels x15, load x2', '12 C, channels x15, load x5', '12 C, channels x15, load x20'];
  const rows = names.map(n => e3.find(r => r.cell.name === n));
  const cols = [ink.neutral, ink.Na, ink.load], s = spacingSeries(rows[1]);
  return <Figure id="spacing">
    <Plot label={`Speed against node spacing on logarithmic axes for one fibre family at 12 °C with node channels 15 times the squid density, at three node loads. Each curve rises at short spacing, peaks at a best spacing that moves outward with the load (${rows.map(r => `${r.best_spacing_um}`).join(', ')} micrometres), and falls towards block. Drawn through the middle curve's point at 283 micrometres: the fixed-time-per-hop rule, a line of slope 1, far too steep; the flat rule; and the square-root ceiling, slope one half, which the curve never falls below going to shorter spacing.`}
      x={{ lo: 25, hi: 3200, log: true, ticks: [25, 100, 400, 1600], name: 'node spacing (µm)' }}
      y={{ lo: 0.5, hi: 12, log: true, ticks: [0.5, 1, 2, 5, 10], name: 'speed (m/s)' }}
      series={[{ pts: s.hop, c: ink.warn, dash: '2 3', sw: 1.4 }, { pts: s.flat, c: ink.muted, dash: '6 3', sw: 1.4 }, { pts: s.ceil, c: ink.My, dash: '4 2', sw: 1.6 }, ...rows.map((r, i) => ({ pts: spacingSeries(r).model, c: cols[i], marks: true, size: 2.4 }))]} height={200} />
    <Key items={[...rows.map((r, i) => ({ name: `node load ×${r.cell.load}`, c: cols[i] })), { name: 'fixed time per hop (slope 1)', c: ink.warn, line: true, dash: '2 3' }, { name: 'spacing hardly matters (flat)', c: ink.muted, line: true, dash: '6 3' }, { name: 'square-root ceiling (slope ½)', c: ink.My, line: true, dash: '4 2' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- Wu et al.'s case as a condition */

export function WuFigure() {
  const rows = wu.rows.filter(r => r.celsius === 20);
  const cols = [ink.neutral, ink.Na, ink.load, ink.K];
  const ceil = []; for (let L = 340; L <= 2100; L += 20) ceil.push([L, Math.sqrt(329 / L)]);
  return <Figure id="wu">
    <Plot label={`The speed at 329 micrometres divided by the speed at a longer normal spacing, against that normal spacing, which the paper shows only in a figure; read by eye it is about 455 micrometres at 3 weeks, marked by a dash-dot line. Model curves at 20 °C for four node loads all stay above the square-root ceiling, which reaches one half only at 1,316 micrometres. The paper reports less than half: below the dashed line at 0.5.`}
      x={{ lo: 329, hi: 2100, log: true, ticks: [329, 658, 1316, 2000], name: 'the normal spacing (µm)' }}
      y={{ lo: 0.35, hi: 1.4, ticks: [0.4, 0.5, 0.7, 1, 1.3], name: 'speed ratio' }}
      series={[{ pts: ceil, c: ink.My, dash: '4 2', sw: 1.6 }, ...rows.map((r, i) => ({ pts: [[329, 1], ...wu.L_c.map((L, j) => [L, r.ratio[j]])], c: cols[i], marks: true, size: 2.4 }))]}
      extra={({ X, Y, left, right }) => [<L key="half" plain c={ink.warn} dash="4 3" sw={1.2} p={[[left, Y(0.5)], [right, Y(0.5)]]} />, <L key="v1316" plain c={ink.warn} dash="1 3" sw={1.2} p={[[X(1316), Y(0.35)], [X(1316), Y(1.4)]]} />, <L key="v455" plain c={ink.text} dash="6 2 1 2" sw={1.4} p={[[X(455), Y(0.35)], [X(455), Y(1.3)]]} />]} height={200} />
    <Key items={[...rows.map((r, i) => ({ name: `model, load ×${r.load}, 20 °C`, c: cols[i] })), { name: 'square-root ceiling', c: ink.My, line: true, dash: '4 2' }, { name: 'one half; 1,316 µm', c: ink.warn, line: true, dash: '4 3' }, { name: 'the normal spacing at 3 weeks, about 455 µm, read by eye from the paper’s figure', c: ink.text, line: true, dash: '6 2 1 2' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F12: two ways to say how safe */

export function SafetyFigure() {
  return <Figure id="safety">
    <Canvas label="Two definitions drawn. Left, the channel margin: one dial divides the channels of every node by the same number; at small numbers the spike reaches the far end, past some number it stops. The margin is the largest number at which it still arrives. Right, the charge ratio: the next node with its channels shut; the charge that flows into it during the passing spike is collected; it is divided by the smallest charge of a brief pulse that makes that node fire by itself." height={200} max={300}>
      {E => {
        const out = [], mid = E / 2;
        out.push(<T key="a" x={mid / 2} y={14} c={ink.text} b>channel margin</T>);
        out.push(<C2 key="dial" x={mid / 2} y={52} />);
        out.push(<T key="d1" x={mid / 2} y={88} c={ink.muted}>all nodes ÷ n</T>);
        out.push(<L key="ok" c={ink.Na} sw={1.6} p={[[8, 110], [mid - 12, 110]]} />);
        out.push(<T key="okt" x={mid / 2} y={124} c={ink.Na}>small n: arrives</T>);
        out.push(<L key="no" plain c={ink.warn} sw={1.6} p={[[8, 146], [mid * 0.55, 146]]} />);
        out.push(<T key="x" x={mid * 0.55 + 10} y={150} c={ink.warn}>✕</T>);
        out.push(<T key="not" x={mid / 2} y={164} c={ink.warn}>large n: stops</T>);
        out.push(<T key="def" x={mid / 2} y={186} c={ink.text}>margin = largest n</T>);
        out.push(<L key="sep" plain c={ink.axis} sw={1} p={[[mid, 6], [mid, 194]]} />);
        out.push(<T key="b" x={mid * 1.5} y={14} c={ink.text} b>charge ratio</T>);
        out.push(<R key="nd" x={mid * 1.5 - 8} y={36} w={16} h={30} c={ink.Na} fill={ink.fill} dash="3 2" r={1} />);
        out.push(<L key="in" c={ink.text} sw={1.6} p={[[mid + 10, 51], [mid * 1.5 - 10, 51]]} />);
        out.push(<T key="sh" x={mid * 1.5} y={82} c={ink.Na}>channels shut</T>);
        out.push(<T key="q1" x={mid * 1.5} y={102} c={ink.text}>charge flowing in</T>);
        out.push(<L key="frac" plain c={ink.text} sw={1.2} p={[[mid + 12, 110], [E - 6, 110]]} />);
        out.push(<T key="q2" x={mid * 1.5} y={126} c={ink.text}>least charge of</T>);
        out.push(<T key="q3" x={mid * 1.5} y={140} c={ink.text}>a 0.01 ms pulse</T>);
        out.push(<T key="q4" x={mid * 1.5} y={154} c={ink.text}>that fires it</T>);
        out.push(<T key="src" x={mid * 1.5} y={176} c={ink.muted}>one common form;</T>);
        out.push(<T key="src2" x={mid * 1.5} y={190} c={ink.muted}>source not read</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

function C2({ x, y }) {
  return <g><L plain close c={ink.text} sw={1.6} fill="none" p={Array.from({ length: 25 }, (_, i) => [x + 20 * Math.cos(2 * Math.PI * i / 24), y + 20 * Math.sin(2 * Math.PI * i / 24)])} /><L c={ink.text} sw={1.8} p={[[x, y], [x + 13, y - 13]]} /></g>;
}

export function MarginPlot() {
  const sp = margins[0].spacings_um ?? [100, 200, 329, 658, 1316, 2000];
  const at20 = margins.filter(r => r.celsius === 20), cols = [ink.neutral, ink.Na, ink.load];
  return <Figure id="margin">
    <Plot label={`Channel margin against spacing for the mouse-sized fibre at 20 °C, three node loads: it falls as the spacing grows, from the top of our search, 63.5, at the shortest spacings with a bare node, to ${at20.map(r => fx(r.margin[r.margin.length - 1], 1)).join(', ')} at 2,000 micrometres.`}
      x={{ lo: 90, hi: 2200, log: true, ticks: [100, 329, 658, 2000], name: 'node spacing (µm)' }}
      y={{ lo: 1, hi: 70, log: true, ticks: [1, 2, 5, 10, 20, 64], name: 'channel margin' }}
      series={at20.map((r, i) => ({ pts: [100, 200, 329, 658, 1316, 2000].map((L, j) => [L, r.margin[j] > 0 ? r.margin[j] : null]), c: cols[i], marks: true, size: 2.6 }))} height={180} />
    <Key items={at20.map((r, i) => ({ name: `load ×${r.load}, 20 °C`, c: cols[i] }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- F13: one thinned internode */

export function ThinFigure() {
  return <Figure id="thin">
    <Canvas label="A wrapped fibre drawn from the side, three internodes of myelin between bare nodes, the middle internode with its sheath thinned to a share of its normal thickness. The membranes in series across it are fewer, so per micrometre it has more capacitance to charge and more leak. The spike arrives at the node before it on time; the hop across the thinned stretch takes longer; below some share the node after it is never reached: block." height={150} max={300}>
      {E => {
        const out = [], y = 70, x0 = 8, x1 = E - 8;
        const f = kitFibre({ x0: x0 - 6, x1: x1 + 6, y, rr: 6, g: 0.4, thickness: [1, 0.25, 1], nodeColour: ink.Na }), nx = f.nodes;
        out.push(<g key="fibre">{f.el}</g>);
        nx.forEach((x, i) => out.push(<L key={`n${i}`} plain c={ink.Na} sw={1.6} p={[[x, y - 24], [x, y - 17]]} />));
        out.push(<T key="tt" x={(nx[1] + nx[2]) / 2} y={y - 32} c={ink.My}>thinned sheath</T>);
        out.push(<T key="sh" x={(nx[1] + nx[2]) / 2} y={y + 36} c={ink.muted}>share of normal kept</T>);
        out.push(<L key="hop" c={ink.Na} sw={1.4} p={[[nx[0], 18], [nx[1], 18]]} />);
        out.push(<T key="ht" x={(nx[0] + nx[1]) / 2} y={12} c={ink.Na}>on time</T>);
        out.push(<L key="slow" c={ink.load} sw={1.4} dash="3 2" p={[[nx[1], 18], [nx[2], 18]]} />);
        out.push(<T key="st" x={(nx[1] + nx[2]) / 2} y={12} c={ink.load}>longer hop</T>);
        out.push(<T key="bl" x={(nx[2] + nx[3]) / 2} y={y + 60} c={ink.warn}>or never: block</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

export { thin, ratio };
