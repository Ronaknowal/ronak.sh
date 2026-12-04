import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { loopPatterns, loopWork, parseSumValues, sumCallTrace, recurrencePatterns, recurrenceLevels } from '../../data/complexity-recursion-models.js';
import './complexity-recursion-labs.css';

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** §1: which loop bodies run. Rows are outer indices i, columns inner indices j. */
export function IterationLatticeLab() {
  const [pattern, setPattern] = useState('triangle');
  const [size, setSize] = useState(6);
  const [selectedRow, setSelectedRow] = useState(0);
  const model = loopWork(pattern, size);
  const doubled = loopWork(pattern, 2 * size);
  const row = model.rows[selectedRow];
  return <Investigation id="iteration-lattice" kicker="Live count" title="Iteration lattice investigation">
    {size > 0 ? <div className="cr-lattice" style={{ '--columns': size }}>
      <div className="cr-lattice-grid" role="group" aria-label={`Execution lattice for n = ${size}; rows i and columns j`}>
        <span className="cr-lattice-corner" aria-hidden="true">i \ j</span>
        {Array.from({ length: size }, (_, index) => <span className="cr-lattice-head" key={index} aria-hidden="true">{index}</span>)}
        {model.rows.map(item => <button type="button" className={`cr-lattice-row${selectedRow === item.outer ? ' is-selected' : ''}`} key={item.outer} aria-pressed={selectedRow === item.outer} aria-label={`Inspect outer index ${item.outer}: ${plural(item.columns.length, 'work call')}`} onClick={() => setSelectedRow(item.outer)}>
          <span className="cr-lattice-index">{item.outer}</span>
          {Array.from({ length: size }, (_, column) => <span key={column} className={item.columns.includes(column) ? 'cr-lattice-cell is-work' : 'cr-lattice-cell'} />)}
        </button>)}
      </div>
    </div> : <p className="cr-empty">n = 0: no outer iterations, so there are no work cells.</p>}
    <div className="cr-controls">
      <label>Loop pattern<select value={pattern} onChange={event => {
          setPattern(event.target.value);
          setSelectedRow(0);
        }}>{Object.entries(loopPatterns).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label>
      <label className="cr-range">n = {size}<input aria-label="Loop input size" type="range" min="0" max="16" value={size} onChange={event => {
          setSize(Number(event.target.value));
          setSelectedRow(0);
        }} /></label>
    </div>
    <p className="cr-readout" data-lattice-total={model.total} aria-live="polite">Inner loop <code>{loopPatterns[pattern].inner}</code>. {size ? `Row ${selectedRow}: j = ${row.columns.join(', ') || 'none'}. ` : ''}<strong>{plural(model.total, 'work call')}</strong> at n = {size}; {doubled.total} at n = {2 * size}.</p>
    <p className="lesson-note">Exact body-call counts, not milliseconds. {loopPatterns[pattern].bound} describes large n.</p>
  </Investigation>;
}

/** §4: the suffix-sum call stack beside the one shared list it reads. */
export function RecursiveFramesLab() {
  const [draft, setDraft] = useState('3, 1, 4');
  const [values, setValues] = useState([3, 1, 4]);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const trace = sumCallTrace(values);
  const state = trace[step];
  const current = state.frames.at(-1);
  function apply(event) {
    event.preventDefault();
    try {
      setValues(parseSumValues(draft));
      setStep(0);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  const remaining = current ? values.length - current.index : 0;
  return <Investigation id="recursive-frames" kicker="Step through" title="Recursive frames investigation">
    <div className="cr-array-wrap" style={{ '--cols': values.length + 1 }}><div className="cr-array" aria-label={`Shared list [${values.join(', ')}]${current ? `; the current call suffix(${current.index}) covers indices ${current.index} to the end` : ''}`} role="group">
      {values.map((value, index) => <span key={index} className={`cr-array-cell${current && current.index === index ? ' is-current' : ''}`}><small>{index}</small><strong>{value}</strong></span>)}
      <span className={`cr-array-cell cr-array-cell--end${current && current.index === values.length ? ' is-current' : ''}`}><small>{values.length}</small><strong>end</strong></span>
      {current && <span className="cr-array-bracket" aria-hidden="true" style={{ gridColumn: `${current.index + 1} / ${values.length + 2}` }} />}
      {current && <span className="cr-array-caption">suffix({current.index}) covers {remaining ? `indices ${current.index} to ${values.length - 1}: ${plural(remaining, 'value')}` : 'no values: the empty suffix'}</span>}
    </div></div>
    <div className="cr-stack" data-frame-count={state.frames.length}>
      {state.frames.length ? <p className="cr-stack-top">top of the call stack</p> : null}
      {[...state.frames].reverse().map((frame, position) => <div className={`cr-frame${position === 0 ? ' is-current' : ''}`} key={frame.index}>
        <strong>suffix({frame.index})</strong>
        <span>{frame.phase === 'enter' ? 'checks the base case' : frame.phase === 'waiting' ? `${values[frame.index]} + ?` : `returns ${frame.value}`}</span>
        <small>{position === 0 ? 'current call' : `waits for suffix(${frame.index + 1})`}</small>
      </div>)}
      {!state.frames.length && <p className="cr-empty">Stack empty. The caller receives <strong>{state.result}</strong>.</p>}
    </div>
    <p className="cr-readout" aria-live="polite" data-frame-step={step}>Event {step + 1} of {trace.length}: {state.message} {plural(state.calls, 'call')} entered so far; {state.frames.length} live now.</p>
    <div className="cr-controls">
      <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back one event</button>
      <button type="button" disabled={step === trace.length - 1} onClick={() => setStep(step + 1)}>Advance one event</button>
      <button type="button" disabled={step === 0} onClick={() => setStep(0)}>Restart</button>
      <form className="cr-values" onSubmit={apply}>
        <label>Values (up to eight, −99 to 99; empty allowed)<input value={draft} aria-label="Suffix sum values" onChange={event => setDraft(event.target.value)} /></label>
        <button type="submit">Apply values</button>
      </form>
    </div>
    {error && <p role="alert" className="cr-error">{error} The trace above is unchanged.</p>}
  </Investigation>;
}

const treeSizes = [1, 2, 4, 8, 16];

/** §5: the recursion tree of a toy recurrence, with the work of each level summed at its right edge. */
export function RecursionTreeLab() {
  const [pattern, setPattern] = useState('twoHalfLinear');
  const [size, setSize] = useState(8);
  const model = recurrenceLevels(pattern, size);
  const configuration = recurrencePatterns[pattern];
  const levels = model.levels;
  const rowHeight = levels.length > 6 ? 32 : 44;
  const treeLeft = 36;
  const treeWidth = 226;
  const rowY = depth => 10 + depth * rowHeight;
  const height = rowY(levels.length) + 30;
  const nodeX = (count, index) => treeLeft + (index + 0.5) * (treeWidth / count);
  const drawn = level => level.nodes <= 8;
  const boxWidth = count => Math.min(44, treeWidth / count - 6);
  const summary = levels.map(level => `depth ${level.depth}: ${level.nodes} × ${level.localWork} = ${level.work}`).join('; ');
  return <Investigation id="recursion-tree" kicker="Live tree" title="Recurrence level investigation">
    <svg className="cr-svg cr-svg--tree" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Recursion tree for ${configuration.formula} at n = ${size}. ${summary}. Total ${model.totalWork}.`} data-recurrence-total={model.totalWork}>
      <path className="cr-axis" d={`M10 ${rowY(0)}H16M10 ${rowY(0)}V${rowY(levels.length - 1) + 24}M10 ${rowY(levels.length - 1) + 24}H16`} />
      {levels.slice(1).map(level => {
        const parent = levels[level.depth - 1];
        if (!drawn(parent)) return null;
        return Array.from({ length: level.nodes }, (_, index) => {
          const parentIndex = configuration.children === 2 ? Math.floor(index / 2) : index;
          const childX = drawn(level) ? nodeX(level.nodes, index) : treeLeft + 4 + (index + 0.5) * ((treeWidth - 8) / level.nodes);
          return <path key={`${level.depth}-${index}`} className="cr-edge" d={`M${nodeX(parent.nodes, parentIndex)} ${rowY(parent.depth) + 24}L${childX} ${rowY(level.depth)}`} />;
        });
      })}
      {levels.map(level => <g key={level.depth} className={level.leaf ? 'cr-node cr-node--base' : 'cr-node cr-node--top'}>
        {drawn(level) ? Array.from({ length: level.nodes }, (_, index) => <g key={index}>
          <rect x={nodeX(level.nodes, index) - boxWidth(level.nodes) / 2} y={rowY(level.depth)} width={boxWidth(level.nodes)} height="24" />
          <text x={nodeX(level.nodes, index)} y={rowY(level.depth) + 17} textAnchor="middle">{level.size}</text>
        </g>) : <g>
          <rect x={treeLeft} y={rowY(level.depth)} width={treeWidth} height="24" />
          <text x={treeLeft + treeWidth / 2} y={rowY(level.depth) + 17} textAnchor="middle">{level.nodes} leaves of size {level.size}</text>
        </g>}
        <text className="cr-level-sum" x="356" y={rowY(level.depth) + 17} textAnchor="end">{level.nodes} × {level.localWork} = {level.work}</text>
      </g>)}
      <path className="cr-axis" d={`M272 ${rowY(levels.length) - 2}H356`} />
      <text x="4" y={rowY(levels.length) + 16}>{plural(levels.length, 'level')}</text>
      <text className="cr-strong" x="356" y={rowY(levels.length) + 16} textAnchor="end">total {model.totalWork}</text>
    </svg>
    <div className="cr-controls">
      <label>Recurrence<select value={pattern} onChange={event => setPattern(event.target.value)}>{Object.entries(recurrencePatterns).map(([key, value]) => <option value={key} key={key}>{value.formula}</option>)}</select></label>
      <label>Starting size n<select aria-label="Recurrence input size" value={size} onChange={event => setSize(Number(event.target.value))}>{treeSizes.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    </div>
    <p className="cr-readout" aria-live="polite"><strong>{configuration.formula}</strong>, n = {size}: {plural(model.totalCalls, 'call')} on {plural(levels.length, 'level')}, <strong>{model.totalWork} work units</strong>; grows as {configuration.bound}. At most {model.peakFrames} frames are live at once in a sequential evaluation.</p>
  </Investigation>;
}
