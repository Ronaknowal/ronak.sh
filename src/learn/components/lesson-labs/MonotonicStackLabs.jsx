import { useId, useMemo, useState } from 'react';
import { histogramState, nextGreaterTrace, parseStackValues } from '../../data/monotonic-stack-models.js';
import { Stepper } from './LessonInvestigation.jsx';
import { Markers, StackColumn } from './LinkedListFigures.jsx';

const num = value => value === null || value === undefined ? '?' : value < 0 ? `−${-value}` : String(value);
const list = values => `[${values.map(num).join(', ')}]`;

/* Bars scale to the column through the viewBox: up to 12 bars always fit, labels stay at 13–14 px. */
function Bars({ values, current = null, stacked = [], resolved = null, candidate = null, rowLabel = null, row = null, label }) {
  const id = useId();
  const n = values.length;
  const x0 = 50, pitch = Math.min(50, 302 / n), bw = pitch - 6;
  const minimum = Math.min(0, ...values), maximum = Math.max(1, ...values);
  const y = value => 26 + 150 * (maximum - value) / (maximum - minimum);
  const cx = index => x0 + index * pitch + pitch / 2;
  const size = pitch >= 34 ? 't14' : 't13';
  const indexY = 198 + (minimum < 0 ? 14 : 0), rowY = indexY + 24, arcY = (row ? rowY : indexY) + 10;
  const height = resolved !== undefined && row && rowLabel === 'wait' ? arcY + 46 : (row ? rowY : indexY) + 12;
  const blockers = candidate ? [candidate.left, candidate.right] : [];
  return <svg className="ll-svg" viewBox={`0 0 362 ${height}`} role="img" aria-label={label}>
    <Markers id={id} />
    {values.map((value, index) => {
      const cls = index === current ? ' is-current' : blockers.includes(index) ? ' is-blocker' : stacked.includes(index) ? ' is-stacked' : '';
      return <g key={index} data-bar={index}>
        <rect x={cx(index) - bw / 2} y={Math.min(y(value), y(0))} width={bw} height={Math.max(0.5, Math.abs(y(value) - y(0)))} className={`ll-bar${cls}`} />
        <text x={cx(index)} y={value >= 0 ? y(value) - 6 : y(value) + 15} textAnchor="middle" className={`${size} is-bold`}>{num(value)}</text>
        <text x={cx(index)} y={indexY} textAnchor="middle" className={`${size}${index === current ? ' is-amber is-bold' : ' is-dim'}`}>{index}</text>
        {row && <text x={cx(index)} y={rowY} textAnchor="middle" className={`${size} is-bold${row[index] === null ? ' is-faint' : ''}`}>{num(row[index])}</text>}
      </g>;
    })}
    <path d={`M${x0 - 4} ${y(0)} H${x0 + n * pitch + 2}`} className="ll-axis" />
    <text x={x0 - 8} y={y(0) + 5} textAnchor="end" className="t13 is-dim">0</text>
    <text x="4" y={indexY} className="t13 is-dim">index</text>
    {row && <text x="4" y={rowY} className="t13 is-dim">{rowLabel}</text>}
    {candidate && candidate.height > 0 && <rect data-rectangle="candidate" x={x0 + candidate.start * pitch + 1} y={y(candidate.height)} width={candidate.width * pitch - 2} height={y(0) - y(candidate.height)} className="ll-rect" />}
    {resolved !== null && resolved !== undefined && current !== null && <g>
      <path d={`M${cx(resolved)} ${arcY} Q${(cx(resolved) + cx(current)) / 2} ${arcY + 26} ${cx(current)} ${arcY}`} className="ll-ref is-amber" markerEnd={`url(#${id}-amber)`} />
      <text x={Math.min(300, Math.max(60, (cx(resolved) + cx(current)) / 2))} y={arcY + 40} textAnchor="middle" className="t14 is-amber is-bold">{`d = ${current} − ${resolved} = ${current - resolved}`}</text>
    </g>}
  </svg>;
}

function ValuesForm({ draft, setDraft, apply, label, placeholder }) {
  return <form onSubmit={apply}><label>{label}<input type="text" aria-label={label} placeholder={placeholder} value={draft} onChange={event => setDraft(event.target.value)} /></label><button type="submit">Apply</button></form>;
}

function useValues(initial, nonnegative) {
  const [values, setValues] = useState(initial);
  const [draft, setDraft] = useState(initial.join(', '));
  const [error, setError] = useState('');
  const apply = (event, after) => {
    event.preventDefault();
    try {
      const next = parseStackValues(draft, nonnegative);
      setValues(next);
      setDraft(next.join(', '));
      setError('');
      after(next);
    } catch (problem) {
      setError(problem.message);
    }
  };
  return { values, draft, setDraft, error, apply };
}

export function NextGreaterLab() {
  const input = useValues([6, 6, 4, 7, 5, 8], false);
  const [inclusive, setInclusive] = useState(false);
  const [step, setStep] = useState(0);
  const trace = useMemo(() => nextGreaterTrace(input.values, inclusive), [input.values, inclusive]);
  const frame = trace.frames[step];
  const values = input.values;
  return <section className="ll-lab nt-lab" data-monostack-lab="greater" aria-label="Next greater unresolved-index investigation">
    {values.length ? <div className="ll-drawings">
      <Bars values={values} current={frame.current} stacked={frame.stack} resolved={frame.resolved} rowLabel="wait" row={frame.distances} label={`Readings ${list(values)}. ${frame.current === null ? '' : `Arriving index ${frame.current}. `}Distances so far ${list(frame.distances)}.`} />
      <StackColumn depth={values.length} cellH={26} entries={frame.stack.map(index => ({ key: index, text: `i=${index} · ${num(values[index])}`, hue: 'blue' }))} label={`Unresolved stack, bottom to top: ${frame.stack.map(index => `index ${index} value ${num(values[index])}`).join(', ') || 'empty'}.`} title="unresolved stack" />
    </div> : <p className="ll-empty">Empty readings: no index waits, and the answer is [].</p>}
    <p className="ll-readout" aria-live="polite">{frame.phase}{frame.current !== null && ` at index ${frame.current}`} · pushes {frame.pushes} · pops {frame.pops}</p>
    <p className="ll-note">{frame.note}</p>
    {input.error && <p className="ll-alert" role="alert">{input.error} The previous readings stay active.</p>}
    <div className="ll-controls"><ValuesForm label="Readings (up to 12 integers, −20 to 20)" placeholder="for example 5, 5, 6" draft={input.draft} setDraft={input.setDraft} apply={event => input.apply(event, () => setStep(0))} />
      <label>A later reading qualifies when it is<select aria-label="Future comparison" value={inclusive ? 'inclusive' : 'strict'} onChange={event => {
          setInclusive(event.target.value === 'inclusive');
          setStep(0);
        }}><option value="strict">strictly greater</option><option value="inclusive">greater or equal</option></select></label></div>
    <Stepper step={step} count={trace.frames.length} setStep={setStep} />
  </section>;
}

export function HistogramBoundaryLab() {
  const [direction, setDirection] = useState('left');
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(5);
  const input = useValues([2, 2, 1, 4, 4, 3], true);
  const heights = input.values;
  const state = useMemo(() => histogramState(heights), [heights]);
  const trace = direction === 'left' ? state.leftTrace : state.rightTrace;
  const frame = trace.frames[step];
  const candidate = state.candidates[selected] ?? null;
  const letter = direction === 'left' ? 'L' : 'R';
  return <section className="ll-lab nt-lab" data-monostack-lab="histogram" aria-label="Nearest smaller boundaries and rectangle investigation">
    {heights.length ? <div className="ll-drawings">
      <Bars values={heights} current={frame.current} stacked={frame.stack} rowLabel={letter} row={frame.boundaries} label={`Heights ${list(heights)}. ${frame.current === null ? '' : `Inspecting bar ${frame.current}. `}${letter} so far ${list(frame.boundaries)}.`} />
      <StackColumn depth={heights.length} cellH={26} entries={frame.stack.map(index => ({ key: index, text: `i=${index} · ${heights[index]}`, hue: 'blue' }))} label={`Candidate stack, bottom to top: ${frame.stack.map(index => `index ${index} height ${heights[index]}`).join(', ') || 'empty'}.`} title="candidate stack" />
    </div> : <p className="ll-empty">Empty histogram: no bar, no boundary and no positive rectangle; the area is 0.</p>}
    <p className="ll-note" aria-live="polite">{frame.note}</p>
    {input.error && <p className="ll-alert" role="alert">{input.error} The previous heights stay active.</p>}
    <div className="ll-controls"><ValuesForm label="Heights (up to 12 integers, 0 to 20)" placeholder="for example 2, 2" draft={input.draft} setDraft={input.setDraft} apply={event => input.apply(event, next => {
        setSelected(Math.max(0, next.length - 1));
        setStep(0);
      })} />
      <label>Scan for the nearest smaller bar on the<select aria-label="Smaller boundary direction" value={direction} onChange={event => {
          setDirection(event.target.value);
          setStep(0);
        }}><option value="left">left (L)</option><option value="right">right (R)</option></select></label></div>
    <Stepper step={step} count={trace.frames.length} setStep={setStep} />
    {heights.length > 0 && <>
      <p className="ll-note">With both scans complete, L = {list(state.leftTrace.boundaries)} and R = {list(state.rightTrace.boundaries)}. Choose a bar to treat as the rectangle's lowest bar:</p>
      <Bars values={heights} candidate={candidate} label={`Bar ${selected} as the limiting height: rectangle over indices ${candidate?.start} to ${(candidate?.end ?? 1) - 1}, blocked by ${candidate?.left} and ${candidate?.right}.`} />
      {candidate && <p className="ll-readout">L = {num(candidate.left)}, R = {candidate.right}: indices {candidate.start} to {candidate.end - 1}, width {candidate.right} − ({num(candidate.left)}) − 1 = {candidate.width}, area {candidate.height} × {candidate.width} = {candidate.area}. Largest area over all bars: {state.area}.</p>}
      <div className="ll-controls"><label>Lowest bar<select aria-label="Limiting histogram bar" value={selected} onChange={event => setSelected(Number(event.target.value))}>{heights.map((height, index) => <option key={index} value={index}>index {index}, height {height}</option>)}</select></label></div>
    </>}
  </section>;
}
