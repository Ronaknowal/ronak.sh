import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, Mark, R, T, Tc } from './StrShared.jsx';
import { results } from '../../../data/spike-trains-results.js';
import { barRate, kernelRate } from '../../../data/spike-trains-model.js';
import { f2, f3 } from './StrFigures.jsx';

/* Labs of the lesson Spike Trains, Local Field Potentials & Neural Population Activity. Every
 * number they show comes from the programs' saved results (spike-trains-results.js) or from the
 * estimators of spike-trains-model.js applied to the saved spike times; check_labs.mjs compares
 * both with the programs. */

const LAB = results.finals.lab, ST = results.stats, FD = results.field;
const spikeInk = ink.shared, inputInk = ink.adapted, trueInk = ink.warn;
const KINDS3 = [['poisson', 'Poisson'], ['regular', 'regular'], ['bursty', 'bursty']];

/* ---------------------------------------------------------------- A: the same spikes, smooth or bursty */
export function TrainsLab() {
  const [kind, setKind] = useState('poisson');
  const [n, setN] = useState(20);
  const [fam, setFam] = useState('kernel');
  const [wi, setWi] = useState(6);                         // index into the list of widths
  const set = LAB.sets[`${kind}|${n}`];
  const grid = fam === 'kernel' ? LAB.sigmas_ms : LAB.widths_ms;
  const i = Math.min(wi, grid.length - 1), width = grid[i], S = set[fam === 'kernel' ? 'kernel' : 'bins'];
  const at = useMemo(() => Array.from({ length: 241 }, (_, k) => 5 * k), []);
  const curve = useMemo(() => (fam === 'kernel' ? kernelRate(set.spikes_ms, width, at) : barRate(set.spikes_ms, width)), [set, width, fam, at]);
  // The axis grows with the estimate in view, so no part of the curve is cut off.
  const top = Math.max(80, ...LAB.rate_5ms, ...curve) * 1.1;
  const shown = set.spikes_ms.slice(0, n);
  return <FlowLab id="str-trains-lab" label="The same spikes as a rate at different widths">
    <Canvas fit label={`${n} trials of a ${kind} train and its rate estimate with ${fam === 'kernel' ? 'a Gaussian kernel of' : 'bars of'} ${width} ms, against the true rate. Error ${f2(S.ratio[i])} times that of the best width.`} height={210} max={320}>
      {E => {
        const left = 30, right = E - 6, x = t => left + (right - left) * t / 1200, out = [], rowH = 70 / n;
        shown.forEach((tr, r) => tr.forEach((s, j) => { if (s >= 0 && s < 1200) out.push(<L key={`r${r}-${j}`} plain c={spikeInk} sw={n > 40 ? 0.7 : 1.1} p={[[x(s), 8 + rowH * r], [x(s), 8 + rowH * (r + 0.8)]]} />); }));
        out.push(<T key="tr" x={left - 4} y={14} a="end" c={ink.muted}>1</T>);
        out.push(<T key="tr2" x={left - 4} y={80} a="end" c={ink.muted}>{String(n)}</T>);
        const y = v => 176 - 86 * v / top;
        if (fam === 'kernel') out.push(<L key="est" plain c={spikeInk} sw={1.8} p={at.map((t, k) => [x(t), y(curve[k])])} />);
        else curve.forEach((v, b) => out.push(<R key={`b${b}`} x={x(b * width)} y={y(v)} w={Math.max(0.6, x(width) - x(0) - (width >= 20 ? 0.8 : 0))} h={176 - y(v)} c="none" fill={spikeInk} o={0.55} sw={0} r={0} />));
        out.push(<L key="true" plain c={trueInk} sw={1.6} dash="5 3" p={LAB.rate_5ms.map((v, k) => [x(2.5 + 5 * k), y(v)])} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 176], [right, 176]]} />);
        (top > 160 ? [0, 80, 160] : [0, 40, 80]).filter(v => v < top).forEach(v => out.push(<T key={`y${v}`} x={left - 4} y={y(v) + 4} a="end" c={ink.axis}>{String(v)}</T>));
        [0, 400, 800, 1200].forEach(t => out.push(<Tc key={`a${t}`} x={x(t)} y={190} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="ms" x={right} y={204} a="end" c={ink.muted}>ms; rate in Hz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'spikes and the rate estimate', c: spikeInk, line: true }, { name: 'true rate (simulation only)', c: trueInk, line: true, dash: '5 3' }]} />
    <FlowControls>
      <FlowChoice label="Train" options={KINDS3} value={kind} onChange={setKind} />
      <FlowChoice label="Trials" options={[[5, '5'], [20, '20'], [80, '80']]} value={n} onChange={setN} />
      <FlowChoice label="Estimator" options={[['kernel', 'Gaussian kernel'], ['bins', 'bars']]} value={fam} onChange={v => { setFam(v); setWi(v === 'kernel' ? 6 : 13); }} />
      <FlowSlider name={fam === 'kernel' ? 'Kernel SD σ (ms)' : 'Bin width Δt (ms)'} value={i} min={0} max={grid.length - 1} step={1} onChange={setWi} format={k => String(grid[Math.min(k, grid.length - 1)])} />
    </FlowControls>
    <FlowReadout>
      At {width} ms the error is <strong>{f2(S.ratio[i])} times</strong> that of the best width in the list ({grid[S.O]} ms, found by reading the true rate). From the spikes alone, the Poisson-based cost picks <strong>{grid[S.P]} ms</strong> and the cross-trial cost <strong>{grid[S.X]} ms</strong>. These {n} trains have interval CV {f2(set.cv)} and LV {f2(set.lv)}.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- B: is this train Poisson? */
const KINDS5 = [['poisson', 'Poisson'], ['dead', 'dead time'], ['regular', 'regular'], ['bursty', 'bursty'], ['gain', 'gain per second']];
export function PoissonLab() {
  const [kind, setKind] = useState('poisson');
  const [depth, setDepth] = useState(0);
  const [length, setLength] = useState(200);
  const d = ST.lab[`${kind}|${depth}|${length}`];
  const total = d.hist.reduce((a, b) => a + b, 0) + d.over, meanIsi = 1000 * length / d.n;
  const expo = d.hist.map((_, b) => total * (Math.exp(-5 * b / meanIsi) - Math.exp(-5 * (b + 1) / meanIsi)));
  const W = ST.windows_ms;
  return <FlowLab id="str-poisson-lab" label="Is this train Poisson?">
    <Canvas fit label={`Interval histogram of a simulated ${kind} train, ${length} s, rate change depth ${depth}: CV ${f2(d.cv)}, LV ${f2(d.lv)}; with the exponential a Poisson train of the same mean rate would give, and the Fano factor against the window.`} height={248} max={320}>
      {E => {
        const out = [], left = 30, right = E - 6, x = ms => left + (right - left) * ms / 250, m = Math.max(...d.hist, ...expo);
        const y = v => 100 - 90 * v / m;
        d.hist.forEach((v, b) => out.push(<R key={`h${b}`} x={x(5 * b) + 0.3} y={y(v)} w={x(5) - x(0) - 0.6} h={100 - y(v)} c="none" fill={spikeInk} o={0.6} sw={0} r={0} />));
        out.push(<L key="ex" plain c={trueInk} sw={1.6} dash="5 3" p={expo.map((v, b) => [x(5 * b + 2.5), y(v)])} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 100], [right, 100]]} />);
        [0, 100, 200].forEach(t => out.push(<Tc key={`a${t}`} x={x(t)} y={114} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="xl" x={right} y={128} a="end" c={ink.muted}>interval between spikes (ms)</T>);
        if (d.over > 0) out.push(<T key="ov" x={right} y={12} a="end" c={ink.muted}>{`${d.over} beyond 250 ms`}</T>);
        // The Fano axis grows with the largest value in view, so no point is cut off.
        const fmax = Math.max(3.5, ...d.ff) * 1.05, X = w => left + (right - left) * Math.log10(w) / 3, Y = v => 226 - 70 * v / fmax;
        (fmax > 8 ? [0, 1, 5, 10] : fmax > 4 ? [0, 1, 3, 6] : [0, 1, 2, 3]).filter(v => v < fmax).forEach(v => { out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.7} dash={v === 1 ? undefined : '2 3'} p={[[left, Y(v)], [right, Y(v)]]} />); if (v !== 1 || fmax <= 4) out.push(<T key={`y${v}`} x={left - 4} y={Y(v) + 4} a="end" c={ink.axis}>{String(v)}</T>); });
        out.push(<L key="ff" plain c={spikeInk} sw={1.6} p={W.map((w, i) => [X(w), Y(d.ff[i])])} />);
        W.forEach((w, i) => out.push(<Mark key={`m${i}`} x={X(w)} y={Y(d.ff[i])} c={spikeInk} size={2.4} />));
        out.push(<T key="fl" x={left} y={146} a="start" c={ink.muted}>{fmax > 4 ? 'Fano vs window; solid line = 1' : 'Fano factor against window'}</T>);
        [1, 10, 100, 1000].forEach(w => out.push(<Tc key={`w${w}`} x={X(w)} y={242} c={ink.axis} lo={1} hi={E - 1}>{String(w)}</Tc>));
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'intervals of this train', c: spikeInk, line: true }, { name: 'what a Poisson train of the same mean rate gives', c: trueInk, line: true, dash: '5 3' }]} />
    <FlowControls>
      <FlowChoice label="Kind" options={KINDS5} value={kind} onChange={setKind} />
      <FlowChoice label="Slow rate change" options={[[0, 'none'], [0.5, '±50 %'], [0.9, '±90 %']]} value={depth} onChange={setDepth} />
      <FlowChoice label="Recording" options={[[20, '20 s'], [200, '200 s']]} value={length} onChange={setLength} />
    </FlowControls>
    <FlowReadout>
      {d.n} spikes. Interval CV <strong>{f2(d.cv)}</strong>, LV <strong>{f2(d.lv)}</strong>; a Poisson train gives 1 for both. Fano factor in 1 s windows <strong>{f2(d.ff[W.indexOf(1000)])}</strong>, in 10 ms windows {f2(d.ff[W.indexOf(10)])}.
      {depth > 0 && (kind === 'poisson' || kind === 'dead') ? ' The rate changes slowly here: CV rises above what the train does from one spike to the next, while LV stays near its value without the change.' : ''}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- C: what does the field add up? */
const SCEN = [['A', 'A: excitation ×2'], ['B', 'B: excitation and inhibition up'], ['C', 'C: threshold lowered']];
export function FieldLab() {
  const [sc, setSc] = useState('B');
  const [proxy, setProxy] = useState('field');
  const tr = FD.traces[sc], s = FD.scenarios[sc];
  const ftop = Math.max(2.2, ...FD.traces.A[proxy], ...FD.traces.B[proxy]) * 1.05, rtop = Math.max(...['A', 'B', 'C'].flatMap(k => FD.traces[k].rate)) * 1.05;
  return <FlowLab id="str-field-lab" label="What does the field add up?">
    <Canvas fit label={`Scenario ${sc}: the field read-out as a share of its value before the change, and the population rate, over 3 s; the change runs from 1 to 2 s. A model built to show the idea, not evidence about tissue.`} height={208} max={320}>
      {E => {
        const out = [], left = 34, right = E - 6, x = t => left + (right - left) * t / 3000;
        out.push(<R key="win" x={x(1000)} y={18} w={x(2000) - x(1000)} h={158} c={ink.axis} dash="3 3" sw={1} />);
        const y1 = v => 84 - 70 * v / ftop, y2 = v => 176 - 70 * v / rtop;
        out.push(<T key="h1" x={left} y={12} a="start" c={inputInk}>{proxy === 'field' ? 'Σ|I| (field)' : 'weighted, delayed form'}</T>);
        out.push(<L key="f" plain c={inputInk} sw={1.6} p={tr[proxy].map((v, i) => [x(5 + 10 * i), y1(v)])} />);
        [0, 1, 2].filter(v => v <= ftop).forEach(v => out.push(<T key={`yf${v}`} x={left - 4} y={y1(v) + 4} a="end" c={ink.axis}>{`${v}×`}</T>));
        out.push(<T key="h2" x={left} y={104} a="start" c={spikeInk}>rate (Hz)</T>);
        out.push(<L key="r" plain c={spikeInk} sw={1.4} p={tr.rate.map((v, i) => [x(5 + 10 * i), y2(v)])} />);
        [0, Math.round(rtop / 20) * 10].forEach(v => out.push(<T key={`yr${v}`} x={left - 4} y={y2(v) + 4} a="end" c={ink.axis}>{String(v)}</T>));
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 176], [right, 176]]} />);
        [0, 1, 2, 3].forEach(t => out.push(<Tc key={`a${t}`} x={x(1000 * t)} y={190} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="s" x={right} y={204} a="end" c={ink.muted}>s; rate in Hz</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Scenario" options={SCEN} value={sc} onChange={setSc} />
      <FlowChoice label="Field read-out" options={[['field', 'Σ|I|'], ['weighted', 'weighted, delayed']]} value={proxy} onChange={setProxy} />
    </FlowControls>
    <FlowReadout>
      Medians over ten runs: the {proxy === 'field' ? 'Σ|I| read-out' : 'weighted read-out'} changes by <strong>{`${Math.round(100 * s[proxy]) > 0 ? '+' : Math.round(100 * s[proxy]) < 0 ? '−' : ''}${Math.abs(Math.round(100 * s[proxy]))}\u00a0%`}</strong>; the population rate goes from {s.rate_pre.toFixed(1)} to {s.rate_mid.toFixed(1)} Hz (<strong>{`${s.rate >= 0 ? '+' : '−'}${Math.abs(100 * s.rate).toFixed(0)}\u00a0%`}</strong>). A model built to show the idea, not evidence about tissue.
    </FlowReadout>
  </FlowLab>;
}
