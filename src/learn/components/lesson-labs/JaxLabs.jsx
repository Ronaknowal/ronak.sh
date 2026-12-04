import { useReducer, useState } from 'react';
import { calibrationRows, calibrationState, cacheCall, dtypeChoices } from '../../data/jax-models.js';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Key, Label, NumberSlider, Table, boxSize, ink, round, textWidth } from './jax-reading-flow/JaxShared.jsx';
import { PytreeStateFigure } from './jax-reading-flow/JaxFigures.jsx';

/* The JAX lesson's two investigations. Each reads: drawing, controls, live readout,
 * then any table. Colour roles are declared in jax-reading-flow/JaxShared.jsx. */

/** Kept for the §2 import: the pytree passing through one update call. */
export const JaxStateFigure = PytreeStateFigure;

/* ============================================================ §3 gradient contributions */

const plotX = [-2.6, 2.6];
const plotY = [-6, 10];
const barDomain = [-24, 24];

/** Clip the segment (x1, y1)–(x2, y2) to the y range [yLow, yHigh] of a plot (screen y grows down). */
function clipY(x1, y1, x2, y2, top, bottom) {
  let t0 = 0, t1 = 1;
  const dy = y2 - y1;
  for (const [p, q] of [[-dy, y1 - top], [dy, bottom - y1]]) {
    if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
  }
  if (t0 > t1) return null;
  return { x1: x1 + t0 * (x2 - x1), y1: y1 + t0 * dy, x2: x1 + t1 * (x2 - x1), y2: y1 + t1 * dy };
}

function CalibrationPlot({ s, weight, bias }) {
  const describe = `The four measurements (−2, −3), (−1, −1), (1, 3) and (2, 5) with the current line ŷ = ${round(weight, 2)}x + ${round(bias, 2)}. Residual segments join each measurement to the line: ${s.contributions.map(row => round(row.residual, 2)).join(', ')}. The dashed line after one step has w = ${round(s.next.weight, 4)} and b = ${round(s.next.bias, 4)}.`;
  return <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
    const left = textWidth('−5', fs) + 0.9 * fs;
    const top = 0.6 * fs;
    const plotH = Math.max(12 * fs, Math.min(0.62 * (W - left), 20 * fs));
    const bottom = top + plotH;
    return { left, top, bottom, height: bottom + 6 + 2.7 * fs };
  }}>{({ width: W, fs, left, top, bottom }) => {
    const right = W - 0.6 * fs;
    const sx = value => left + (right - left) * (value - plotX[0]) / (plotX[1] - plotX[0]);
    const sy = value => bottom - (bottom - top) * (value - plotY[0]) / (plotY[1] - plotY[0]);
    const line = (w, b) => clipY(sx(plotX[0]), sy(w * plotX[0] + b), sx(plotX[1]), sy(w * plotX[1] + b), top, bottom);
    const current = line(weight, bias);
    const next = line(s.next.weight, s.next.bias);
    const clampY = value => Math.min(bottom, Math.max(top, value));
    return <>
      <line className="jx-guide" x1={left} x2={right} y1={sy(0)} y2={sy(0)} />
      <line className="jx-guide" x1={sx(0)} x2={sx(0)} y1={top} y2={bottom} />
      <line className="jx-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
      <line className="jx-axis" x1={left} x2={left} y1={top} y2={bottom} />
      {[-2, -1, 0, 1, 2].map(value => <g key={`x${value}`}>
        <line className="jx-axis" x1={sx(value)} x2={sx(value)} y1={bottom} y2={bottom + 5} />
        <Label x={sx(value)} y={bottom + 6 + fs} anchor="middle">{round(value)}</Label>
      </g>)}
      {[-5, 0, 5, 10].map(value => <g key={`y${value}`}>
        <line className="jx-axis" x1={left - 5} x2={left} y1={sy(value)} y2={sy(value)} />
        <Label x={left - 8} y={Math.max(top + 0.7 * fs, sy(value) + 0.35 * fs)} anchor="end">{round(value)}</Label>
      </g>)}
      <Label x={right} y={bottom + 6 + 2.2 * fs} anchor="end" fill={ink.muted}>x</Label>
      {next && <line {...next} stroke={ink.focus} strokeWidth="2.2" strokeDasharray="7 5" />}
      {current && <line {...current} stroke={ink.data} strokeWidth="2.4" />}
      {s.contributions.map(row => <line key={`r${row.x}`} x1={sx(row.x)} x2={sx(row.x)} y1={sy(row.y)} y2={clampY(sy(row.prediction))} stroke={ink.residual} strokeWidth="2.6" />)}
      {calibrationRows.map(row => <circle key={`p${row.x}`} cx={sx(row.x)} cy={sy(row.y)} r={0.32 * fs} fill={ink.data} stroke={ink.ground} strokeWidth="1.5" />)}
    </>;
  }}</Canvas>;
}

function ContributionBars({ s }) {
  const rows = [
    ...s.contributions.map(row => ({ name: `x = ${round(row.x)}`, w: row.weightGradient, b: row.biasGradient })),
    { name: 'mean', w: s.gradient.weight, b: s.gradient.bias, mean: true },
  ];
  const describe = `Signed contributions on one axis from −24 to 24. For each measurement, a blue bar r × x for the weight and a peach bar r for the bias: ${rows.slice(0, 4).map(row => `${row.name}: ${round(row.w, 2)} and ${round(row.b, 2)}`).join('; ')}. Their means are the gradient: ∂L/∂w = ${round(s.gradient.weight, 4)}, ∂L/∂b = ${round(s.gradient.bias, 4)}.`;
  return <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
    const leftG = textWidth('x = −2', fs) + 0.8 * fs;
    const rightG = textWidth('−10.35', fs) + 0.6 * fs;
    const pitch = 1.3 * fs;
    const rowH = 2 * pitch + 0.7 * fs;
    const top = 0.3 * fs;
    const axisY = top + rows.length * rowH + 0.2 * fs;
    return { leftG, rightG, pitch, rowH, top, axisY, height: axisY + 2.6 * fs };
  }}>{({ width: W, fs, leftG, rightG, pitch, rowH, top, axisY }) => {
    const x0 = leftG;
    const x1 = W - rightG;
    const sx = value => x0 + (x1 - x0) * (value - barDomain[0]) / (barDomain[1] - barDomain[0]);
    const barH = 0.8 * fs;
    return <>
      <line className="jx-guide" x1={0} x2={W} y1={top + 4 * rowH - 0.35 * fs} y2={top + 4 * rowH - 0.35 * fs} />
      <line stroke={ink.axis} strokeWidth="1.2" x1={sx(0)} x2={sx(0)} y1={top} y2={axisY} />
      {rows.map((row, index) => {
        const y = top + index * rowH;
        const yW = y + pitch / 2;
        const yB = y + pitch * 1.5;
        const bar = (value, cy, colour) => <rect x={Math.min(sx(0), sx(value))} y={cy - barH / 2} width={Math.abs(sx(value) - sx(0))} height={barH} fill={colour} />;
        return <g key={row.name}>
          <Label x={0} y={y + pitch + 0.35 * fs} fill={row.mean ? ink.focus : ink.data} weight={row.mean ? 600 : undefined}>{row.name}</Label>
          {bar(row.w, yW, ink.w)}
          {bar(row.b, yB, ink.b)}
          <Label x={W} y={yW + 0.35 * fs} anchor="end" fill={ink.w} weight={row.mean ? 600 : undefined}>{round(row.w, 2)}</Label>
          <Label x={W} y={yB + 0.35 * fs} anchor="end" fill={ink.b} weight={row.mean ? 600 : undefined}>{round(row.b, 2)}</Label>
        </g>;
      })}
      <line className="jx-axis" x1={x0} x2={x1} y1={axisY} y2={axisY} />
      {[-20, -10, 0, 10, 20].map(value => <g key={value}>
        <line className="jx-axis" x1={sx(value)} x2={sx(value)} y1={axisY} y2={axisY + 5} />
        <Label x={sx(value)} y={axisY + 6 + fs} anchor="middle">{round(value)}</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

export function JaxGradientLab() {
  const [weight, setWeight] = useState(0);
  const [bias, setBias] = useState(0);
  const [rate, setRate] = useState(0.1);
  const s = calibrationState(weight, bias, rate);
  const exact = s.loss < 1e-12;
  const note = exact
    ? 'Every residual is zero, so both gradient entries are 0 and no step moves the line.'
    : rate === 0
      ? 'The gradient is not zero, but a zero learning rate makes no move: the dashed line sits on the solid one.'
      : s.nextLoss > s.loss
        ? 'This step increases the loss: the move overshoots the useful local progress. A smaller rate gives a smaller move.'
        : 'Both parameters move from the same gradient, taken before the update; a negative entry asks for an increase.';
  return <Investigation id="jax-gradient" kicker="Investigation" title="Which measurements push w and b, and in which direction?">
    <Key items={[
      { name: 'r × x, the weight contribution', colour: ink.w, mark: 'block' },
      { name: 'r, the bias contribution', colour: ink.b, mark: 'block' },
    ]} />
    <ContributionBars s={s} />
    <Key items={[
      { name: 'measurement (x, y)', colour: ink.data, mark: 'dot' },
      { name: 'current line ŷ = wx + b', colour: ink.data, mark: 'line' },
      { name: 'residual r = ŷ − y', colour: ink.residual, mark: 'tick' },
      { name: 'line after one step', colour: ink.focus, mark: 'line', dash: '7 5' },
    ]} />
    <CalibrationPlot s={s} weight={weight} bias={bias} />
    <div className="jx-controls">
      <NumberSlider label="Weight w" value={weight} onChange={setWeight} min={-2} max={4} step={0.05} decimals={2} />
      <NumberSlider label="Bias b" value={bias} onChange={setBias} min={-2} max={4} step={0.05} decimals={2} />
      <NumberSlider label="Learning rate η" value={rate} onChange={setRate} min={0} max={1} step={0.01} decimals={2} />
      <button type="button" className="jx-reset" onClick={() => { setWeight(0); setBias(0); setRate(0.1); }}>Reset</button>
    </div>
    <p className="jx-readout" aria-live="polite">
      Loss L = {round(s.loss, 4)}. Gradient <span className="jx-nowrap">(∂L/∂w, ∂L/∂b)</span> = <span className="jx-nowrap">({round(s.gradient.weight, 4)}, {round(s.gradient.bias, 4)})</span>.
      {' '}One step with η = {round(rate, 2)} moves to w = {round(s.next.weight, 4)} and b = {round(s.next.bias, 4)}, where the loss is {round(s.nextLoss, 4)}. {note}
    </p>
    <Table caption="Each measurement's prediction, residual and weight contribution at the current w and b"
      headings={['x', 'y', 'prediction wx + b', 'residual r', 'r × x']}
      rows={s.contributions.map(row => [round(row.x), round(row.y), round(row.prediction, 2), round(row.residual, 2), round(row.weightGradient, 2)])} />
  </Investigation>;
}

/* ============================================================ §5 compilation cache */

const firstCall = cacheCall({ cache: [], calls: 0, traces: 0 }, 4, 0, 'float32');
const maxSignatures = 14;

function cacheReducer(state, action) {
  if (action.type === 'reset') return firstCall;
  const next = { length: state.length, offset: state.offset, choice: state.choice, ...action.patch };
  return cacheCall(state, next.length, next.offset, next.choice);
}

function CacheDrawing({ state }) {
  const describe = `Call ${state.calls}: x holds ${state.values.join(', ')}. The tracer sees only ${state.signature}. The cache holds ${state.cache.join(', ')}; ${state.signature} is ${state.hit ? 'reused' : 'traced and added now'}. ${state.traces} traces in ${state.calls} calls.`;
  return <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
    const gutter = textWidth('tracer', fs) + 0.8 * fs;
    const cell = Math.min(2.4 * fs, (W - gutter) / 8);
    const box = boxSize(['f64[8]'], fs, 0.5, 0.35);
    const gap = 0.5 * fs;
    const perRow = Math.max(1, Math.floor((W - gutter + gap) / (box.w + gap)));
    const shelfRows = Math.ceil(maxSignatures / perRow);
    const yX = 0.3 * fs;
    const yT = yX + cell + 2.2 * fs;
    const yS = yT + cell + 3.4 * fs;
    return { gutter, cell, box, gap, perRow, yX, yT, yS, height: yS + shelfRows * (box.h + gap) + 0.2 * fs };
  }}>{({ fs, gutter, cell, box, gap, perRow, yX, yT, yS }) => {
    const cellsCx = gutter + (state.length * cell) / 2;
    return <>
      <Label x={0} y={yX + cell / 2 + 0.35 * fs} fill={ink.data}>x</Label>
      {state.values.map((value, index) => <g key={`v${index}`}>
        <rect x={gutter + index * cell} y={yX} width={cell} height={cell} fill={ink.fill} stroke={ink.box} strokeWidth="1.3" />
        <Label x={gutter + index * cell + cell / 2} y={yX + cell / 2 + 0.35 * fs} anchor="middle" fill={ink.data}>{round(value)}</Label>
      </g>)}
      <line x1={cellsCx} x2={cellsCx} y1={yX + cell + 0.2 * fs} y2={yT - 0.3 * fs} stroke={ink.tracer} strokeWidth="1.6" />
      <path d={`M${cellsCx},${yT - 0.1 * fs} l${-0.3 * fs},${-0.5 * fs} l${0.6 * fs},0 Z`} fill={ink.tracer} />
      <Label x={0} y={yT + cell / 2 + 0.35 * fs} fill={ink.tracer}>tracer</Label>
      {state.values.map((value, index) => <rect key={`t${index}`} x={gutter + index * cell} y={yT} width={cell} height={cell} fill={ink.fill} stroke={ink.tracer} strokeWidth="1.3" strokeDasharray="4 3" />)}
      <Label x={gutter} y={yT + cell + 1.2 * fs} fill={ink.tracer}>{`sees ${state.signature}`}</Label>
      <Label x={0} y={yS + box.h / 2 + 0.35 * fs} fill={ink.focus}>cache</Label>
      {state.cache.map((signature, index) => {
        const x = gutter + (index % perRow) * (box.w + gap);
        const y = yS + Math.floor(index / perRow) * (box.h + gap);
        const current = signature === state.signature;
        const colour = current ? (state.hit ? ink.focus : ink.tracer) : ink.muted;
        return <g key={signature}>
          <rect x={x} y={y} width={box.w} height={box.h} rx="4" fill={current ? '#1d1a12' : ink.fill} stroke={current ? colour : ink.box} strokeWidth={current ? 2.6 : 1.2} strokeDasharray={current && !state.hit ? '5 3' : undefined} />
          <Label x={x + box.w / 2} y={y + box.h / 2 + 0.35 * fs} anchor="middle" fill={current ? colour : ink.neutral}>{signature}</Label>
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function JaxTraceLab() {
  const [state, dispatch] = useReducer(cacheReducer, firstCall);
  const call = patch => dispatch({ type: 'call', patch });
  const narrowed = state.choice === 'noX64';
  return <Investigation id="jax-trace" kicker="Investigation" title="Which changes reuse the compiled recipe?">
    <Key items={[
      { name: 'this call reuses a cached recipe', colour: ink.focus, mark: 'box' },
      { name: 'this call traces and compiles', colour: ink.tracer, mark: 'box', dash: '5 3' },
    ]} />
    <CacheDrawing state={state} />
    <div className="jx-controls">
      <NumberSlider label="Array length" value={state.length} onChange={value => call({ length: value })} min={2} max={8} step={1} decimals={0} />
      <NumberSlider label="Value offset" value={state.offset} onChange={value => call({ offset: value })} min={-4} max={4} step={1} decimals={0} />
      <Choice label="Requested dtype" value={state.choice} onChange={value => call({ choice: value })}
        options={Object.entries(dtypeChoices).map(([value, choice]) => [value, choice.text])} />
      <button type="button" className="jx-reset" onClick={() => dispatch({ type: 'reset' })}>Reset</button>
    </div>
    <p className="jx-readout" aria-live="polite">
      Call {state.calls}: the sum of squares of [{state.values.map(value => round(value)).join(', ')}] is {round(state.result)}.
      {' '}{state.hit
        ? `Signature ${state.signature} is already in the cache, so the compiled recipe runs again without tracing.`
        : `Signature ${state.signature} is not in the cache yet, so f is traced and compiled for it.`}
      {narrowed ? ' float64 was requested with x64 disabled, so the array is float32 and shares the f32 signatures.' : ''}
      {' '}{state.traces} {state.traces === 1 ? 'trace' : 'traces'} in {state.calls} {state.calls === 1 ? 'call' : 'calls'}.
    </p>
  </Investigation>;
}
