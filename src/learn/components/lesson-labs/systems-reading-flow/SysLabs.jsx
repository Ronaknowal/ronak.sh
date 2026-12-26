import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, Mark, R, T, Tc } from './SysShared.jsx';
import { caseOf, d2, d3, e2 } from './SysFigures.jsx';

/* Labs of Signals and Systems for Neuroengineering.
 * A builds a convolution with exact arithmetic (convolve, below; the same as numpy.convolve).
 * B and C show the finals' own numbers and traces (systems-results.js): they compute nothing. */

/** numpy.convolve, full length. */
export const convolve = (x, h) => Array.from({ length: x.length + h.length - 1 }, (_, n) => x.reduce((s, v, k) => (n - k >= 0 && n - k < h.length ? s + v * h[n - k] : s), 0));
const exp = (tau, n) => Array.from({ length: n }, (_, k) => Number(Math.exp(-k / tau).toFixed(3)));

export const INPUTS = { worked: [2, 0, 1, 1], burst: [1, 1, 1, 1, 1], late: [1, 0, 0, 0, 0, 0, 1] };
export const RESPONSES = { worked: [1, 0.5, 0.25], quick: exp(1.5, 7), slow: exp(4, 12) };
const INPUT_NAMES = [['worked', '2, 0, 1, 1'], ['burst', 'five in a row'], ['late', 'one, then one late']];
const RESPONSE_NAMES = [['worked', '1, .5, .25'], ['quick', 'leaks in 1.5 ms'], ['slow', 'leaks in 4 ms']];
const fmt = v => Number(v.toFixed(2)).toString();

/* ------------------------------------------------------------------ lab A: build a convolution */

export function ConvolutionLab() {
  const [input, setInput] = useState('worked');
  const [resp, setResp] = useState('worked');
  const [upto, setUpto] = useState(3);
  const x = INPUTS[input], h = RESPONSES[resp], y = convolve(x, h), n = y.length;
  const last = Math.min(upto, x.length - 1);
  const partial = convolve(x.map((v, k) => (k <= last ? v : 0)), h);
  const peak = y.indexOf(Math.max(...y)), lastInput = x.length - 1 - [...x].reverse().findIndex(v => v > 0);
  const top = Math.max(...y, 1);
  return <FlowLab id="sys-convolution-lab" label="Build an output from shifted, scaled copies of one response">
    <Canvas label={`Inputs at 1 ms steps (${x.join(', ')}) and the response to one input (${h.map(fmt).join(', ')} mV). Each input adds a copy of the response, shifted to its time and scaled by its size; faint bars are the copies of the inputs up to ${last} ms, the outlined bars the full output. The output peaks at ${peak} ms.`} height={204} fit max={340}>
      {E => {
        const left = 30, right = E - 8, out = [];
        const w = (right - left) / Math.max(n, 12), bx = k => left + k * w;
        const ib = 44, ob = 168, oy = v => ob - 86 * v / top;
        out.push(<T key="il" x={2} y={12} a="start" c={ink.muted}>input sizes</T>);
        x.forEach((v, k) => {
          out.push(<R key={`i${k}`} x={bx(k) + 2} y={ib - 26 * v / 2} w={w - 4} h={26 * v / 2} c={ink.neutral} fill={ink.neutral} o={k <= last ? 0.8 : 0.25} sw={1} r={1} />);
        });
        out.push(<L key="ia" plain c={ink.axis} sw={1} p={[[left, ib], [right, ib]]} />);
        out.push(<T key="ol" x={2} y={64} a="start" c={ink.muted}>output (mV): copies and their sum</T>);
        let base = Array(n).fill(0);
        x.forEach((v, k) => {
          if (k > last || !v) return;
          h.forEach((hv, j) => {
            const m = k + j, hgt = v * hv;
            out.push(<R key={`c${k}-${j}`} x={bx(m) + 3} y={oy(base[m] + hgt)} w={w - 6} h={oy(base[m]) - oy(base[m] + hgt)} c={ink.shared} fill={ink.shared} o={0.18 + 0.5 * ((k % 2) ? 0.3 : 0.6)} sw={0.8} r={0} />);
            base[m] += hgt;
          });
        });
        y.forEach((v, m) => out.push(<R key={`y${m}`} x={bx(m) + 2} y={oy(v)} w={w - 4} h={ob - oy(v)} c={ink.text} sw={1.2} r={0} />));
        out.push(<L key="oa" plain c={ink.axis} sw={1} p={[[left, ob], [right, ob]]} />);
        out.push(<Mark key="pk" x={bx(peak) + w / 2} y={oy(y[peak]) - 7} shape="triangle" c={ink.warn} size={3.2} />);
        for (let m = 0; m < Math.max(n, 12); m += 2) out.push(<Tc key={`t${m}`} x={bx(m) + w / 2} y={ob + 13} c={ink.axis} lo={1} hi={E - 1}>{String(m)}</Tc>);
        out.push(<T key="xl" x={right} y={ob + 27} a="end" c={ink.muted}>time (ms)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'copies added so far', shape: 'square', c: ink.shared }, { name: 'the whole output', shape: 'square', c: ink.text, hollow: true }, { name: 'its peak', shape: 'triangle', c: ink.warn }]} />
    <FlowControls>
      <FlowChoice label="Inputs" value={input} onChange={v => { setInput(v); setUpto(INPUTS[v].length - 1); }} options={INPUT_NAMES} />
      <FlowChoice label="Response to one input" value={resp} onChange={setResp} options={RESPONSE_NAMES} />
      <FlowSlider name="Copies added up to (ms)" value={Math.min(upto, x.length - 1)} min={0} max={x.length - 1} step={1} onChange={setUpto} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      Output so far: <strong>{partial.slice(0, n).map(fmt).join(', ')}</strong> mV at 0, 1, 2, … ms. Whole output peaks at <strong>{peak} ms</strong>; the last input arrives at {lastInput} ms.
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab B: the band on a spike */

const ARMS = [['causal', 'causal'], ['same magnitude, no phase', 'same size, no phase'], ['forward-backward', 'forward-backward']];
const WIDTHS = [[0.35, 'narrow'], [0.6, 'middle'], [0.9, 'broad']];

export function BandLab() {
  const [width, setWidth] = useState(0.9);
  const [lo, setLo] = useState(300);
  const [order, setOrder] = useState(2);
  const [arm, setArm] = useState('causal');
  const c = caseOf(order, lo, width), m = c[arm], tr = c.trace;
  const colour = arm === 'causal' ? ink.shared : ink.adapted;
  const lowest = Math.min(...tr.raw, ...tr[arm]), highest = Math.max(...tr.raw, ...tr[arm]);
  return <FlowLab id="sys-band-lab" label="One spike through the spike band, run three ways">
    <Canvas label={`The ${WIDTHS.find(w => w[0] === width)[1]} waveform (${d2(c.raw_trough_to_peak_ms)} ms trough to peak) before and after a ${lo} to 6000 Hz band of order ${order} per edge, run ${arm}. Trough moved ${Math.round(m.trough_shift_us)} microseconds, depth kept ${d3(m.depth_kept)}, rebound ${d2(m.rebound_over_trough)} times the trough, ${d3(m.precursor)} of the depth before the spike starts.${m.deepest_is_filter_made ? ` The deepest point is a lobe the filter made, ${(m.deepest_moves_us / 1000).toFixed(2)} ms after the true trough.` : ''}`} height={190} fit max={340}>
      {E => {
        const left = 8, right = E - 8, top = 16, bottom = 156, out = [];
        const x = t => left + (right - left) * (t + 1) / 4;
        const span = Math.max(highest, -lowest, 1);
        const zero = top + (bottom - top) * span / (2 * span), y = v => zero - (bottom - top) * v / (2 * span);
        out.push(<R key="pre" x={left} y={top} w={x(-0.4) - left} h={bottom - top} c="none" fill={ink.warn} o={0.12} sw={0} r={0} />);
        out.push(<L key="zero" plain c={ink.axis} sw={1} dash="2 3" p={[[left, zero], [right, zero]]} />);
        out.push(<L key="raw" plain c={ink.neutral} sw={2} p={tr.t_ms.map((t, i) => [x(t), y(tr.raw[i])])} />);
        out.push(<L key="arm" plain c={colour} sw={2.2} p={tr.t_ms.map((t, i) => [x(t), y(tr[arm][i])])} />);
        out.push(<Mark key="tr" x={x(m.trough_shift_us / 1000)} y={y(-m.depth_kept)} shape="circle" c={colour} size={3.4} />);
        if (m.deepest_is_filter_made) {
          const jt = m.deepest_moves_us / 1000, jv = tr[arm][tr.t_ms.findIndex(t => t >= jt)];
          out.push(<Mark key="lobe" x={x(jt)} y={y(jv)} shape="triangle" c={ink.warn} size={4} />);
        }
        [-1, 0, 1, 2, 3].forEach(t => out.push(<Tc key={`t${t}`} x={x(t)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>ms from the true trough</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'before the band', c: ink.neutral, line: true }, { name: 'after the band', c: colour, line: true }, { name: 'main trough after the band', shape: 'circle', c: colour }, { name: 'deepest point, if the filter made it', shape: 'triangle', c: ink.warn }]} />
    <FlowControls>
      <FlowChoice label="Waveform" value={width} onChange={setWidth} options={WIDTHS} />
      <FlowChoice label="Lower corner (Hz)" value={lo} onChange={setLo} options={[[150, '150'], [300, '300'], [500, '500']]} />
      <FlowChoice label="Order of each edge" value={order} onChange={setOrder} options={[[1, '1'], [2, '2'], [4, '4']]} />
      <FlowChoice label="Run" value={arm} onChange={setArm} options={ARMS} />
    </FlowControls>
    <FlowReadout>
      Trough moved <strong>{Math.round(m.trough_shift_us) > 0 ? '+' : ''}{Math.round(m.trough_shift_us).toString().replace('-', '−')} µs</strong>, depth kept <strong>{d3(m.depth_kept)}</strong>, rebound <strong>{d2(m.rebound_over_trough)}</strong> times the trough, before the spike <strong>{d3(m.precursor)}</strong> of its depth.
      {m.deepest_is_filter_made ? <> The deepest point is the filter’s own lobe, <strong>{(m.deepest_moves_us / 1000).toFixed(2)} ms</strong> late.</> : null}
      {arm === 'causal' ? <> The one-delay rule would have said {Math.round(c.one_delay_rule_us) > 0 ? '+' : ''}{Math.round(c.one_delay_rule_us).toString().replace('-', '−')} µs.</> : null}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab C: how far one response carries */

const TRACE_ARMS = [['rest response', 'rest response'], ['driving-force rule', 'driving-force rule'], ['fitted kernel', 'fitted kernel'], ['averaged response, 1200 inputs', 'averaged, 1200, raw'], ['limit: twin runs', 'twin runs (a limit)']];
const BUDGETS = ['75', '300', '1200', '4800'];

export function CarryLab() {
  const [rate, setRate] = useState('1000');
  const [arm, setArm] = useState('driving-force rule');
  const r = e2.rates[rate], tr = r.trace;
    const armScore = arm === 'averaged response, 1200 inputs' ? r.averaged['1200'].raw_rmse_sd.median : r.arms[arm].rmse_sd.median;
  const shape = BUDGETS.map(b => r.averaged[b].shape_rmse_sd.median), raw = BUDGETS.map(b => r.averaged[b].raw_rmse_sd.median);
  const rule = r.arms['driving-force rule'].rmse_sd.median, fit = r.arms['fitted kernel'].rmse_sd.median, twin = r.arms['limit: twin runs'].rmse_sd.median;
  const lo = Math.min(...tr.true, ...tr[arm]), hi = Math.max(...tr.true, ...tr[arm]);
  return <FlowLab id="sys-carry-lab" label="How far one measured response carries: a membrane driven by many excitatory inputs">
    <Canvas label={`Top: 300 ms of the simulated voltage at ${rate} Hz of input, mean ${d2(r.dV.median)} mV above rest, with the ${arm} beside it. Bottom: the trace error (root-mean-square error over the voltage's spread) of the averaged response against the number of test inputs averaged, 75 to 4800 on a logarithmic axis, beside the driving-force rule (${d3(rule)}), the fitted kernel (${d3(fit)}) and the twin-run limit (${d3(twin)}).`} height={266} fit max={340}>
      {E => {
        const left = 34, right = E - 10, out = [];
        const tx = t => left + (right - left) * t / 300;
        const pad = 0.08 * (hi - lo || 1), ty = v => 108 - 88 * (v - lo + pad) / (hi - lo + 2 * pad);
        out.push(<T key="tl" x={2} y={12} a="start" c={ink.muted}>voltage (mV)</T>);
        [lo, hi].forEach((v, i) => out.push(<T key={`v${i}`} x={left - 4} y={ty(v) + 3.5} a="end" c={ink.axis}>{v.toFixed(0)}</T>));
        out.push(<L key="true" plain c={ink.neutral} sw={1.8} p={tr.t_ms.map((t, i) => [tx(t), ty(tr.true[i])])} />);
        out.push(<L key="arm" plain c={arm === 'rest response' ? ink.shared : ink.adapted} sw={1.6} p={tr.t_ms.map((t, i) => [tx(t), ty(tr[arm][i])])} />);
        [0, 100, 200, 300].forEach(t => out.push(<Tc key={`t${t}`} x={tx(t)} y={124} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="txl" x={right} y={137} a="end" c={ink.muted}>ms</T>);
        const top = 160, bottom = 236, bx = k => left + (right - left) * k / 3;
        const ymax = Math.max(1, ...raw, ...shape), by = v => bottom - (bottom - top) * Math.log10(v / 0.01) / Math.log10(ymax / 0.01);
        out.push(<T key="bl" x={2} y={152} a="start" c={ink.muted}>trace error by test inputs</T>);
        [0.01, 0.1, 1].filter(v => v <= ymax).forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.6} p={[[left, by(v)], [right, by(v)]]} />);
          out.push(<T key={`gv${v}`} x={left - 4} y={by(v) + 3.5} a="end" c={ink.axis}>{String(v)}</T>);
        });
        out.push(<L key="rule" plain c={ink.shared} sw={1.6} dash="5 3" p={[[left, by(rule)], [right, by(rule)]]} />);
        out.push(<L key="fit" plain c={ink.adapted} sw={1.6} dash="2 3" p={[[left, by(fit)], [right, by(fit)]]} />);
        out.push(<L key="twin" plain c={ink.line} sw={1.2} dash="1 4" p={[[left, by(twin)], [right, by(twin)]]} />);
        out.push(<L key="raw" plain c={ink.muted} sw={1.4} p={raw.map((v, k) => [bx(k), by(v)])} />);
        out.push(<L key="shape" plain c={ink.text} sw={1.8} p={shape.map((v, k) => [bx(k), by(v)])} />);
        shape.forEach((v, k) => out.push(<Mark key={`s${k}`} x={bx(k)} y={by(v)} shape="circle" c={ink.text} size={2.8} />));
        BUDGETS.forEach((b, k) => out.push(<Tc key={`b${b}`} x={bx(k)} y={bottom + 19} c={ink.axis} lo={1} hi={E - 1}>{b}</Tc>));
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'true voltage', c: ink.neutral, line: true }, { name: 'averaged response, two-number shape', shape: 'circle', c: ink.text }, { name: 'averaged response, raw', c: ink.muted, line: true }, { name: 'driving-force rule', c: ink.shared, line: true, dash: '5 3' }, { name: 'fitted kernel', c: ink.adapted, line: true, dash: '2 3' }, { name: 'twin runs (a limit)', c: ink.line, line: true, dash: '1 4' }]} />
    <FlowControls>
      <FlowChoice label="Input rate (Hz)" value={rate} onChange={setRate} options={['200', '500', '1000', '1500', '2000'].map(v => [v, v])} />
      <FlowChoice label="Drawn beside the truth" value={arm} onChange={setArm} options={TRACE_ARMS} />
    </FlowControls>
    <FlowReadout>
      At {rate} Hz the cell sits <strong>{d2(r.dV.median)} mV</strong> above rest{r.claimed ? '' : ' (above 15 mV: spikes blocked; a real cell would be firing)'}. Trace error of the {TRACE_ARMS.find(t => t[0] === arm)[1]}: <strong>{d3(armScore)}</strong>{arm === 'averaged response, 1200 inputs' ? ' (median of 4 sets of 1,200; the trace uses the first)' : ''}{arm === 'driving-force rule' ? '' : `; driving-force rule ${d3(rule)}`}{arm === 'fitted kernel' ? '' : `; fitted kernel ${d3(fit)}`}.
    </FlowReadout>
  </FlowLab>;
}
