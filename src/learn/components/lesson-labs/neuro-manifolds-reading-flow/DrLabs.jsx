import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, fixed, ink, Key, L, Mark, R, T, Tc } from './DrShared.jsx';
import { angleInk } from './DrFigures.jsx';
import { axisScore, countFor, participation, ringSpectrum } from '../../../data/neuro-manifolds-model.js';
import { results } from '../../../data/neuro-manifolds-results.js';

/* Labs of the lesson Dimensionality Reduction & Manifold Analysis for Neural Data.
 *
 * Lab A reads one final run (seed 2101) of experiment A for each brightness and transform: the axis
 *   variances, the shuffle line, the unexplained share for every kept count, the counts each rule chose
 *   and one gauge's clicks, true rate and rebuilt rate. Nothing is sampled in the browser.
 * Lab B computes the exact spectrum of an even ring (derivations 6.4 and 6.5) for any narrowness and
 *   pressure SD, and the clean states' first two scores. No noise.
 * The structure lab reads seed 2101 of experiment C. */

export const share3 = v => (Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));
const RULE_MARKS = [
  ['80% rule', 'triangle', ink.warn], ['shuffle line', 'circle', ink.jet], ['held-out gauges', 'square', ink.pressure],
  ['factor analysis', 'diamond', ink.neutral],
];

/* ------------------------------------------------------------------ lab A */

export function KeepLab() {
  const [world, setWorld] = useState('base');
  const [tr, setTr] = useState('sqrt');
  const [q, setQ] = useState(4);
  const d = results.lab_a[`${world}/${tr}`];
  const nq = d.U_curve.length - 1;
  const U = d.U_curve[q], best = d.q['best kept count'];
  const vmax = Math.max(...d.variances, ...d.shuffle_line);
  const umax = Math.max(1.05, ...d.U_curve);
  const reb = d.trace.rebuilt[Math.min(q, d.trace.rebuilt.length - 1)];
  const tmax = Math.max(...d.trace.K, ...d.trace.R, ...reb, 1);
  return <FlowLab id="dr-keep-lab" label="How many axes to keep: spectrum, unexplained share and one gauge">
    <Key items={[
      { name: 'variance along each axis', shape: 'square', c: ink.neutral },
      { name: 'shuffle line', line: true, c: ink.warn, dash: '4 3' },
      { name: 'unexplained share U', line: true, c: ink.jet },
      { name: 'your kept count', line: true, c: ink.text, dash: '2 2' },
    ]} />
    <Canvas label={`Top: the variances of the first ${nq} axes as bars, with the shuffle line. Bottom: the unexplained share U against the kept count, from ${share3(d.U_curve[0])} at 0 kept axes; at ${q} it is ${share3(U)}; the lowest is ${share3(d.U_curve[best])} at ${best}. Marks show where four rules chose: 80% rule ${d.q['80% rule']}, shuffle line ${d.q['shuffle line']}, held-out gauges ${d.q['held-out gauges']}, factor analysis ${d.q['factor analysis']}.`} height={250} fit max={330}>
      {E => {
        const out = [], left = 38, right = E - 8, t1 = 22, b1 = 96, t2 = 128, b2 = 214;
        const px = k => left + (right - left) * k / nq;
        out.push(<T key="h1" x={4} y={11} a="start" c={ink.muted}>variance (axis 1 to {nq})</T>);
        d.variances.forEach((v, k) => {
          const x = px(k + 0.5), h = (b1 - t1) * v / vmax;
          out.push(<R key={`v${k}`} x={x - 2.5} y={b1 - h} w={5} h={h} c={ink.neutral} fill={ink.neutral} o={0.6} r={0} sw={0.6} />);
        });
        out.push(<L key="sl" plain c={ink.warn} sw={1.6} dash="4 3" p={d.shuffle_line.map((v, k) => [px(k + 0.5), b1 - (b1 - t1) * v / vmax])} />);
        out.push(<L key="a1" plain c={ink.axis} sw={1.2} p={[[left, b1], [right, b1]]} />);
        out.push(<T key="h2" x={4} y={t2 - 10} a="start" c={ink.muted}>U against the kept count</T>);
        out.push(<L key="a2" plain c={ink.axis} sw={1.2} p={[[left, t2], [left, b2], [right, b2]]} />);
        [0, 1].forEach(v => {
          const y = b2 - (b2 - t2) * v / umax;
          out.push(<T key={`uy${v}`} x={left - 5} y={y + 3.5} a="end" c={ink.axis}>{String(v)}</T>);
          out.push(<L key={`uk${v}`} plain c={ink.axis} sw={1} p={[[left - 3, y], [left, y]]} />);
        });
        const umaxLabel = umax > 1.3 ? fixed(umax, 1) : null;
        if (umaxLabel) out.push(<T key="uym" x={left - 5} y={t2 + 3.5} a="end" c={ink.axis}>{umaxLabel}</T>);
        out.push(<L key="u" plain c={ink.jet} sw={2} p={d.U_curve.map((u, k) => [px(k), b2 - (b2 - t2) * u / umax])} />);
        out.push(<L key="qline1" plain c={ink.text} sw={1.2} dash="2 2" p={[[px(q), t1], [px(q), b1]]} />);
        out.push(<L key="qline2" plain c={ink.text} sw={1.2} dash="2 2" p={[[px(q), t2], [px(q), b2]]} />);
        RULE_MARKS.forEach(([name, shape, c], i) => {
          const k = Math.min(d.q[name], nq);
          out.push(<Mark key={`m${name}`} x={px(k)} y={b2 + 9 + 8 * (i % 2)} shape={shape} size={3.2} c={c} />);
        });
        [0, 10, 20, 30].filter(k => k <= nq).forEach(k => out.push(<Tc key={`x${k}`} x={px(k)} y={b2 + 34} c={ink.axis} lo={left - 10} hi={E - 1}>{String(k)}</Tc>));
        return out;
      }}
    </Canvas>
    <Key items={RULE_MARKS.map(([name, shape, c]) => ({ name: `${name}: ${d.q[name]}${d.q[name] > nq ? ` (off the scale, drawn at ${nq})` : ''}`, shape, c }))} />
    <FlowControls>
      <FlowSlider name="Kept count" value={q} min={0} max={nq} step={1} onChange={setQ} format={v => `${v}`} />
      <FlowChoice label="Gauges" options={[['dim', 'dim (peak 0.5)'], ['base', 'peak 2'], ['bright', 'bright (peak 8)']]} value={world} onChange={setWorld} />
      <FlowChoice label="Counts" options={[['raw', 'raw'], ['sqrt', 'square root']]} value={tr} onChange={setTr} />
    </FlowControls>
    <Canvas label={`One gauge over 60 seconds of the scored stretch: its clicks, its true rate and the rate rebuilt from ${q} kept axes.`} height={122} fit max={330}>
      {E => {
        const out = [], left = 38, right = E - 8, top = 30, bottom = 104;
        const px = t => left + (right - left) * t / 59, py = v => bottom - (bottom - top) * v / tmax;
        out.push(<T key="h" x={4} y={10} a="start" c={ink.muted}>one gauge, clicks per bin</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bottom], [right, bottom]]} />);
        out.push(<T key="y0" x={left - 5} y={bottom + 3.5} a="end" c={ink.axis}>0</T>);
        out.push(<T key="y1" x={left - 5} y={top + 3.5} a="end" c={ink.axis}>{fixed(tmax, 0)}</T>);
        d.trace.K.forEach((k, t) => out.push(<Mark key={`k${t}`} x={px(t)} y={py(k)} shape="circle" size={1.6} c={ink.neutral} />));
        out.push(<L key="r" plain c={ink.jet} sw={2} p={d.trace.R.map((v, t) => [px(t), py(v)])} />);
        out.push(<L key="b" plain c={ink.pressure} sw={1.6} dash="5 3" p={reb.map((v, t) => [px(t), py(Math.max(0, v))])} />);
        out.push(<T key="xl" x={right} y={bottom + 14} a="end" c={ink.muted}>60 s</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'clicks', shape: 'circle', c: ink.neutral }, { name: 'true rate', line: true, c: ink.jet }, { name: `rebuilt from ${q} axes`, line: true, c: ink.pressure, dash: '5 3' }]} />
    <FlowReadout>
      Keeping <strong>{q}</strong> {q === 1 ? 'axis' : 'axes'} leaves U = <strong>{share3(U)}</strong> of the training mean’s error, against the true rate; the lowest in this run is <strong>{share3(d.U_curve[best])}</strong> at <strong>{best}</strong>.
      {' '}The 80% rule keeps <strong>{d.q['80% rule']}</strong> (U {share3(d.U['80% rule'])}), the shuffle line <strong>{d.q['shuffle line']}</strong> (U {share3(d.U['shuffle line'])}), held-out gauges <strong>{d.q['held-out gauges']}</strong> (U {share3(d.U['held-out gauges'])}); smoothing each gauge alone gives U {share3(d.U['smoothing alone'])}.
      {U > 1 ? <> At this kept count the rebuilt rates are further from the truth than the training mean.</> : null}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab B */

const NUS = [0.5, 0.7, 1, 1.4, 2, 2.8, 4, 5.7, 8, 11, 16, 23, 32];
const G_LEVELS = sp => [-1.28, -0.52, 0, 0.52, 1.28].map(z => Math.exp(sp * z - sp * sp / 2));

export function RingLab() {
  const [k, setK] = useState(6);
  const [sp, setSp] = useState(0.3);
  const nu = NUS[k];
  const axes = useMemo(() => ringSpectrum(nu, sp), [nu, sp]);
  const vs = axes.map(a => a.v), total = vs.reduce((a, b) => a + b, 0);
  const c80 = countFor(vs, 0.8), prv = participation(vs), two = (vs[0] + vs[1]) / total;
  const shown = axes.slice(0, 12);
  const pts = useMemo(() => {
    const out = [];
    G_LEVELS(sp).forEach(G => { for (let j = 0; j < 72; j += 1) { const xi = 2 * Math.PI * j / 72; out.push([axisScore(axes[0], xi, G, nu), axisScore(axes[1], xi, G, nu), xi]); } });
    return out;
  }, [axes, sp, nu]);
  const smax = Math.max(1e-9, ...pts.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1]))));
  const name = a => (a.kind === 'pattern' ? 'all wetter' : `pair ${a.kind}`);
  return <FlowLab id="dr-ring-lab" label="One hidden angle, many straight axes: the exact spectrum of an even ring">
    <Canvas label={`Shares of variance of the first 12 axes of an even ring of 60 gauges, narrowness ${nu}, pressure SD ${fixed(sp, 1)}. 80% needs ${c80} ${c80 === 1 ? "axis" : "axes"}; participation ratio ${fixed(prv, 2)}; the first two axes keep ${share3(two)}. Axis 1 is ${name(axes[0])}, axis 2 ${name(axes[1])}. Right: the clean states on the first two axes.`} height={176} fit max={330}>
      {E => {
        const out = [], left = 8, mid = Math.min(E * 0.56, E - 112), top = 30, bottom = 126;
        const bw = (mid - left - 6) / 12;
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>shares, axes 1 to 12</T>);
        shown.forEach((a, i) => {
          const h = (bottom - top) * a.v / vs[0], x = left + i * bw;
          out.push(<R key={`b${i}`} x={x + 1} y={bottom - h} w={bw - 2} h={h} c={a.kind === 'pattern' ? ink.pressure : ink.jet} fill={a.kind === 'pattern' ? ink.pressure : ink.jet} o={0.55} r={0} sw={0.8} />);
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, bottom], [mid - 6, bottom]]} />);
        const cx = mid + (E - mid) / 2, cy = 80, rr = Math.min((E - mid) / 2 - 8, 44);
        out.push(<T key="h2" x={mid + 4} y={11} a="start" c={ink.muted}>axes 1 and 2</T>);
        out.push(<L key="c1" plain c={ink.axis} sw={1} p={[[cx - rr, cy], [cx + rr, cy]]} />);
        out.push(<L key="c2" plain c={ink.axis} sw={1} p={[[cx, cy - rr], [cx, cy + rr]]} />);
        pts.forEach(([a, b, xi], i) => out.push(<Mark key={`p${i}`} x={cx + rr * a / smax} y={cy - rr * b / smax} shape="circle" size={1.3} c={angleInk(xi)} />));
        out.push(<T key="l1" x={4} y={bottom + 16} a="start" c={ink.jet}>amber bars: jet pairs</T>);
        out.push(<T key="l2" x={4} y={bottom + 29} a="start" c={ink.pressure}>blue bar: all gauges wetter</T>);
        out.push(<T key="l3" x={4} y={bottom + 42} a="start" c={ink.muted}>dots coloured by jet direction</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Narrowness ν (large = narrow jet)" value={k} min={0} max={NUS.length - 1} step={1} onChange={setK} format={v => `${NUS[v]}`} />
      <FlowSlider name="Pressure SD (log scale)" value={sp} min={0} max={0.8} step={0.1} onChange={setSp} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>
      One hidden angle{sp > 0 ? ' and the pressure' : ''}: <strong>{c80}</strong> straight {c80 === 1 ? 'axis holds' : 'axes hold'} 80% of the clean variance, the participation ratio is <strong>{fixed(prv, 2)}</strong>, and the first two axes keep <strong>{share3(two)}</strong>.
      {' '}Axis 1 is <strong>{name(axes[0])}</strong>, axis 2 <strong>{name(axes[1])}</strong>{axes[0].kind === 'pattern' || axes[1].kind === 'pattern' ? ': the flat picture now shows the pressure on one of its two axes (the dots fall in five lines, one for each pressure level the lab draws).' : '.'}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ structure lab */

const C_WORLDS = [['clogging only', 'clogging only'], ['rain gun', 'rain gun'], ['gun + clogging', 'gun + clogging']];
export function StructureLab() {
  const [w, setW] = useState('clogging only');
  const d = results.lab_c[w];
  const sc = d.scores, smax = Math.max(...sc.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1]))));
  const gmax = Math.max(0.05, d.gain, ...d.slid) * 1.08, gmin = Math.min(0, ...d.slid);
  const above = d.gain > Math.max(...d.slid);
  return <FlowLab id="dr-structure-lab" label="Structure with and without a shared cause">
    <Canvas label={`${w}: the first ${sc.length * 2} bins on the first two axes, joined in time order; and the held-out gain ${share3(d.gain)} beside the 19 gains of slid copies, the largest ${share3(Math.max(...d.slid))}.`} height={204} fit max={330}>
      {E => {
        const out = [], x0 = E - 104, cx = Math.min((x0 - 16) / 2, 84), cy = 96, rr = Math.min(cx - 8, 70);
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>axes 1–2 in time</T>);
        out.push(<L key="tr" plain c={ink.neutral} sw={1} p={sc.map(([a, b]) => [cx + rr * a / smax, cy - rr * b / smax])} />);
        out.push(<Mark key="st" x={cx + rr * sc[0][0] / smax} y={cy - rr * sc[0][1] / smax} shape="circle" size={3} c={ink.jet} />);
        const x1 = E - 10, top = 40, bottom = 160;
        const py = g => bottom - (bottom - top) * (g - gmin) / (gmax - gmin);
        out.push(<T key="h2" x={x0 - 8} y={26} a="start" c={ink.muted}>held-out gain</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[x0, top], [x0, bottom]]} />);
        out.push(<L key="z" plain c={ink.axis} sw={1} dash="2 2" p={[[x0, py(0)], [x1, py(0)]]} />);
        out.push(<T key="z0" x={x0 - 4} y={py(0) + 3.5} a="end" c={ink.axis}>0</T>);
        d.slid.forEach((g, i) => out.push(<Mark key={`s${i}`} x={x0 + 14 + (i % 5) * 7} y={py(g)} shape="cross" size={2.2} c={ink.warn} />));
        out.push(<Mark key="g" x={x0 + 72} y={py(d.gain)} shape="diamond" size={3.6} c={ink.jet} />);
        out.push(<T key="sl" x={x0 + 28} y={bottom + 14} c={ink.warn}>slid</T>);
        out.push(<T key="gl" x={x0 + 72} y={bottom + 14} c={ink.jet}>real</T>);
        out.push(<T key="st2" x={4} y={196} a="start" c={ink.muted}>amber dot: first bin</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="World" options={C_WORLDS} value={w} onChange={setW} />
    </FlowControls>
    <FlowReadout>
      {w}: held-out gain <strong>{share3(d.gain)}</strong>, largest of the 19 slid copies <strong>{share3(Math.max(...d.slid))}</strong>: the real gain is <strong>{above ? 'above every slid copy' : 'not above every slid copy'}</strong>.
      {' '}The first axis holds <strong>{share3(d.pc1)}</strong> of the variance of the square-root counts.
    </FlowReadout>
  </FlowLab>;
}
