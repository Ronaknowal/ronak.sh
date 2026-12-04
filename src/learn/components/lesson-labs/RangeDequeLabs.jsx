import { useState } from 'react';
import { movingMaximumTrace, parseDequeValues, signedShortestTrace } from '../../data/range-deque-models.js';
import { Bracket, CellRow, Drawing, Field, GLYPH, Lab, Measured, Steps, clamp, labelSizes, minus, textWidth } from './RangeQueryDrawings.jsx';
import { rangeInteger } from './RangeQueryLabs.jsx';
import './range-query-labs.css';

/* Same drawing vocabulary as RangeQueryDrawings.jsx: the current window and the deque's
   candidates are blue (pending), the arriving or departing item is amber, emitted window
   maxima and the best range found have the light neutral fill. No green. */

function MovingMaximumDrawing({ trace, frame }) {
  const values = trace.values;
  const n = values.length;
  return <Measured>{(width, base) => {
    const s0 = clamp(base * 0.7, 12, 19);
    const first = labelSizes(base, (width - 6 - Math.ceil(9 * GLYPH * s0 + 18)) / Math.max(n, 1), 3);
    const s = Math.min(first.s, s0);
    const headW = Math.ceil(5 * GLYPH * s + 10);
    const rightM = Math.ceil(textWidth('back', s) + 8);
    const x0 = 6 + headW;
    const colW = (width - x0 - rightM) / Math.max(n, 1);
    const { v } = labelSizes(base, colW, 3);
    const tallH = Math.round(v * 1.2 + s * 1.3 + 12);
    const cellH = Math.round(v * 1.6 + 8);
    const bracketY = 4 + tallH + 6;
    const dequeY = bracketY + s * 1.4 + 18;
    const tagY = dequeY + cellH + s + 4;
    const maxY = tagY + 12;
    const height = Math.ceil(maxY + tallH + 4);
    const label = `Values ${values.join(', ')} with window width ${trace.width}. ${frame.index < 0 ? 'No arrival yet.' : `Current range [${frame.left},${frame.right}).`} Deque front to back: ${frame.deque.map(i => `index ${i} value ${values[i]}`).join('; ') || 'empty'}. Maxima emitted: ${frame.answers.map(a => `[${a.left},${a.right}) ${a.value} at ${a.index}`).join('; ') || 'none'}.`;
    if (!n) return <Drawing width={width} height={Math.ceil(s * 2 + 10)} label="Empty input: no positions and no windows."><text className="rq-s" x={6} y={s + 6} style={{ fontSize: s }}>empty input · no windows</text></Drawing>;
    const head = (text, y, h) => <text className="rq-s rq-head-text is-strong" x={6} y={y + h / 2 + s * 0.36} style={{ fontSize: s }}>{text}</text>;
    const removing = ['expire', 'dominate'].includes(frame.phase) ? frame.removed : null;
    const slots = removing === null ? frame.deque : [...frame.deque, removing].sort((a, b) => a - b);
    const front = frame.deque[0], back = frame.deque.at(-1);
    const answersByEnd = Object.fromEntries(frame.answers.map(a => [a.right - 1, a]));
    return <Drawing width={width} height={height} label={label}>
      {head('value', 4, tallH)}
      <CellRow x0={x0} y={4} colW={colW} h={tallH} values={values} s={s} v={v} sub={i => `i=${i}`}
        cls={i => (i === frame.index ? 'is-current' : frame.index >= 0 && i >= frame.left && i < frame.right ? 'is-pending' : '')} />
      {frame.index >= 0 && <Bracket x0={x0} colW={colW} left={frame.left} right={frame.right} y={bracketY} s={s} text={`[${frame.left},${frame.right})`} minX={x0} maxX={width - 2} className="is-blue" />}
      {head('deque', dequeY, cellH)}
      {slots.map(i => <g key={i} className={`rq-cell ${i === removing ? 'is-current is-padding' : 'is-pending'}`}>
        <rect x={x0 + i * colW + 1.5} y={dequeY} width={colW - 3} height={cellH} rx="2" />
        <text className="rq-v" x={x0 + (i + 0.5) * colW} y={dequeY + cellH / 2 + v * 0.36} textAnchor="middle" style={{ fontSize: v }}>{minus(values[i])}</text>
      </g>)}
      {front !== undefined && <text className="rq-s is-strong" x={x0 + front * colW - 3} y={tagY} textAnchor="end" style={{ fontSize: s }}>front</text>}
      {back !== undefined && <text className="rq-s is-strong" x={x0 + (back + 1) * colW + 3} y={tagY} style={{ fontSize: s }}>back</text>}
      {head('max', maxY, tallH)}
      {Object.values(answersByEnd).map(answer => <g key={answer.right} className="rq-cell is-taken">
        <rect x={x0 + (answer.right - 1) * colW + 1.5} y={maxY} width={colW - 3} height={tallH} rx="2" />
        <text className="rq-v" x={x0 + (answer.right - 0.5) * colW} y={maxY + 4 + v * 0.95} textAnchor="middle" style={{ fontSize: v }}>{minus(answer.value)}</text>
        <text className="rq-s" x={x0 + (answer.right - 0.5) * colW} y={maxY + tallH - 5} textAnchor="middle" style={{ fontSize: s }}>{`i=${answer.index}`}</text>
      </g>)}
    </Drawing>;
  }}</Measured>;
}

export function MovingMaximumLab() {
  const initial = [4, 2, 2, 5, 1, 3, 0, 2];
  const [draft, setDraft] = useState(initial.join(', '));
  const [width, setWidth] = useState('3');
  const [trace, setTrace] = useState(() => movingMaximumTrace());
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const frame = trace.frames[step];
  function apply() {
    try { setTrace(movingMaximumTrace(parseDequeValues(draft), rangeInteger(width))); setStep(0); setError(''); } catch (problem) { setError(problem.message); }
  }
  return <Lab name="moving-maximum" title="Expired is different from dominated">
    <MovingMaximumDrawing trace={trace} frame={frame} />
    <p className="rq-readout">appends {frame.pushes} · removals {frame.pops}</p>
    <p className="rq-status" role="status">{frame.message}</p>
    <Steps step={step} count={trace.frames.length} setStep={setStep} />
    <div className="rq-controls">
      <Field label="Values (up to 8, −20…20)" value={draft} onChange={setDraft} wide />
      <Field label="width (1…8)" value={width} onChange={setWidth} />
      <button type="button" onClick={apply}>Run</button>
      <button type="button" onClick={() => { setDraft(initial.join(', ')); setWidth('3'); setTrace(movingMaximumTrace()); setStep(0); setError(''); }}>Reset</button>
    </div>
    {error && <p className="rq-error" role="alert">{error}</p>}
  </Lab>;
}

const NICE = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500];

function PrefixBoundaryPlot({ trace, frame }) {
  const { prefixes, values } = trace;
  const n = values.length;
  const thresholds = prefixes.map(p => p - trace.target);
  let lo = Math.min(0, ...prefixes, ...thresholds);
  let hi = Math.max(0, ...prefixes);
  if (hi === lo) hi = lo + 1;
  return <Measured>{(width, base) => {
    const s0 = clamp(base * 0.7, 12, 19);
    const plotH0 = clamp(s0 * 11, 170, 300);
    const yTop = 6 + s0 + 18;
    const yBot = plotH0 - s0 - 14;
    const per = (yBot - yTop) / (hi - lo);
    const step = NICE.find(candidate => (hi - lo) / candidate <= 4 && candidate * per >= s0 * 1.8) || NICE.at(-1);
    const ticks = [];
    for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
    const tickChars = Math.max(...ticks.map(t => minus(t).length), 1);
    const leftM = Math.ceil(tickChars * GLYPH * s0 + 14);
    const colW = (width - leftM - 6) / (n + 1);
    const { s, v } = labelSizes(base, colW, 3);
    const x = i => leftM + (i + 0.5) * colW;
    const y = value => yBot - (value - lo) * per;
    const r = clamp(s * 0.42, 5, 8);
    const axisY = plotH0;
    const elemY = axisY + s * 1.3 + 12;
    const cellH = Math.round(v * 1.6 + 8);
    const bracketY = elemY + cellH + 6;
    const height = Math.ceil(bracketY + s * 1.4 + 16);
    const ty = y(frame.threshold);
    // Place each point label above or below its point, away from the threshold line and the previous label.
    const placed = [];
    prefixes.forEach((value, i) => {
      const text = minus(value), w = textWidth(text, s), cy = y(value);
      // candidate baselines: above, below, then one and two lines further out
      const candidates = [cy - r - 4, cy + r + 4 + s * 0.85, cy - r - 4 - s * 1.15, cy + r + 4 + s * 2, cy - r - 4 - s * 2.3];
      const boxOf = baseline => [baseline - s * 0.95, baseline + s * 0.3];
      const clear = baseline => {
        const [top, bottom] = boxOf(baseline);
        if (top < 2 || bottom > axisY - 2) return false;
        if (ty >= top - 2 && ty <= bottom + 2) return false;
        for (const prev of placed.slice(-2)) if (Math.abs(x(i) - prev.x) < (w + prev.w) / 2 + 3 && top < prev.bottom + 1 && bottom > prev.top - 1) return false;
        for (let j = 0; j < prefixes.length; j++) { const py = y(prefixes[j]); if (Math.abs(x(j) - x(i)) < w / 2 + r + 1 && py + r > top && py - r < bottom) return false; }
        return true;
      };
      const baseline = candidates.find(clear) ?? candidates[0];
      const [top, bottom] = boxOf(baseline);
      placed.push({ text, w, x: x(i), top, bottom, baseline });
    });
    const best = frame.best;
    return <Drawing width={width} height={height} label={`Prefix totals P at boundaries 0 to ${n}: ${prefixes.join(', ')}. Target ${trace.target}. Current end boundary ${frame.index}; the dashed threshold is P[end] minus target, ${frame.threshold}. Candidate starts in the deque: ${frame.deque.join(', ') || 'none'}. ${best ? `Best range so far [${best.left},${best.right}) with sum ${best.sum}.` : 'No qualifying range yet.'}`}>
      <g className="rq-axis">{ticks.map(t => <g key={t}><line x1={leftM - 6} x2={leftM} y1={y(t)} y2={y(t)} /><text className="rq-s" x={leftM - 9} y={y(t) + s * 0.36} textAnchor="end" style={{ fontSize: s }}>{minus(t)}</text></g>)}</g>
      <line className="rq-threshold" x1={leftM} x2={width - 6} y1={ty} y2={ty} />
      {prefixes.map((value, i) => <g key={i} className={`rq-point${i > frame.index ? ' is-future' : ''}${frame.deque.includes(i) ? ' is-pending' : ''}${i === frame.index ? ' is-current' : ''}`}>
        <circle cx={x(i)} cy={y(value)} r={r} />
        <text className="rq-s rq-point-label" x={placed[i].x} y={placed[i].baseline} textAnchor="middle" style={{ fontSize: s }}>{placed[i].text}</text>
      </g>)}
      <g className="rq-axis">
        <line x1={leftM} x2={width - 6} y1={axisY} y2={axisY} />
        {prefixes.map((_, i) => <g key={i}><line x1={x(i)} x2={x(i)} y1={axisY} y2={axisY + 5} /><text className="rq-s" x={x(i)} y={axisY + 7 + s * 0.9} textAnchor="middle" style={{ fontSize: s }}>{i}</text></g>)}
      </g>
      <CellRow x0={x(0)} y={elemY} colW={colW} h={cellH} values={values} s={s} v={v} cls={i => (best && i >= best.left && i < best.right ? 'is-taken' : '')} />
      {best && <Bracket x0={x(0)} colW={colW} left={best.left} right={best.right} y={bracketY} s={s} text={`best [${best.left},${best.right})`} minX={2} maxX={width - 2} />}
    </Drawing>;
  }}</Measured>;
}

export function SignedShortestRangeLab() {
  const [draft, setDraft] = useState('1, -1, 5');
  const [target, setTarget] = useState('5');
  const [trace, setTrace] = useState(() => signedShortestTrace());
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const frame = trace.frames[step];
  function apply() {
    try { setTrace(signedShortestTrace(parseDequeValues(draft), rangeInteger(target))); setStep(0); setError(''); } catch (problem) { setError(problem.message); }
  }
  return <Lab name="signed-shortest" title="A later, lower prefix is a better start">
    <PrefixBoundaryPlot trace={trace} frame={frame} />
    <p className="rq-readout">candidate starts, front → back: <strong>{frame.deque.join(', ') || 'none'}</strong> · threshold P[{frame.index}] − {trace.target} = {minus(frame.threshold)}</p>
    <p className="rq-status" role="status">{frame.message}</p>
    <Steps step={step} count={trace.frames.length} setStep={setStep} />
    <div className="rq-controls">
      <Field label="Values (up to 8, −20…20)" value={draft} onChange={setDraft} wide />
      <Field label="target (1…100)" value={target} onChange={setTarget} />
      <button type="button" onClick={apply}>Run</button>
      <button type="button" onClick={() => { setDraft('1, -1, 5'); setTarget('5'); setTrace(signedShortestTrace()); setStep(0); setError(''); }}>Reset</button>
    </div>
    {error && <p className="rq-error" role="alert">{error}</p>}
  </Lab>;
}
