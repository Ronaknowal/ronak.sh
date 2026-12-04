import { useMemo, useState } from 'react';
import { parseBoundedIntegers, subsetTree, summarizeSubarray, traceQueens, traceSubsetChoices } from '../../data/backtracking-divide-models.js';
import './backtracking-divide-labs.css';

/* Labs for Backtracking & Divide-and-Conquer. They sit inline in the reading flow: no eyebrow, no visible
   title (the section's aria-label names it) and no frame. Each lab shows its drawing first, then one control
   row and the stepper, then one live sentence. Identity hues follow input positions 0, 1, 2 (blue, rose,
   violet) through the tree's take labels, the shared path and the saved answers. The current call has an
   amber outline; calls pending on the stack have a blue outline; pruned subtrees are dashed and dimmed. */

const positionTone = ['blue', 'rose', 'violet'];

function TraceControls({ frames, step, setStep, solutions = false }) {
  const nextSolution = frames.findIndex((frame, index) => index > step && frame.phase === 'solution');
  return <div className="bd-controls bd-trace-controls">
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous event</button>
    <span>Event {step + 1} / {frames.length}</span>
    <button type="button" disabled={step === frames.length - 1} onClick={() => setStep(step + 1)}>Next event</button>
    {solutions && <button type="button" disabled={nextSolution < 0} onClick={() => setStep(nextSolution)}>Next solution</button>}
    <button type="button" disabled={step === frames.length - 1} onClick={() => setStep(frames.length - 1)}>Finish exploration</button>
  </div>;
}

function DecisionTree({ trace, frame }) {
  const layout = useMemo(() => subsetTree(trace.values), [trace.values]);
  const onStack = new Set(frame.calls.map(call => call.prefix));
  const r = 15;
  return <svg className="bd-svg bd-tree-svg" viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label="A tree of subset decisions. Each circle is one call, numbered with its running sum. A down-left edge takes the next position and is labelled plus its value; a down-right edge skips it and is labelled +0.">
    {layout.nodes.filter(node => node.parent).map(node => {
      const parent = layout.nodes.find(item => item.id === node.parent);
      const take = node.id.endsWith('1');
      const position = node.depth - 1;
      const x1 = parent.x, y1 = parent.y + r, x2 = node.x, y2 = node.y - r;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const offset = 6 + 5 * Math.abs((x2 - x1) / (y2 - y1));
      const seen = frame.visited[node.id];
      const pruned = seen === 'pruned';
      return <g key={`edge-${node.id}`} className={seen ? '' : 'bd-unseen'}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} className={`bd-edge${onStack.has(node.id) ? ' bd-edge--path' : ''}`} />
        <text className={`t13 ${take ? `is-${positionTone[position]}` : 'is-dim'}`} x={take ? mx - offset : mx + offset} y={my + 4} textAnchor={take ? 'end' : 'start'}>{take ? `+${trace.values[position]}` : '+0'}</text>
        {pruned && <path className="bd-cross" d={`M${x1 + (x2 - x1) * .86 - 4} ${y1 + (y2 - y1) * .86 - 4}l8 8m0 -8l-8 8`} />}
      </g>;
    })}
    {layout.nodes.map(node => {
      const state = frame.visited[node.id] || 'unseen';
      const current = node.id === frame.prefix;
      const pending = !current && onStack.has(node.id);
      return <g key={node.id} className={`bd-choice-node bd-choice-node--${state}${pending ? ' bd-choice-node--pending' : ''}${current ? ' bd-choice-node--current' : ''}`}>
        <circle cx={node.x} cy={node.y} r={r} />
        <text className="t14" x={node.x} y={node.y + 5} textAnchor="middle">{node.sum}</text>
        {state === 'solution' && <path className="bd-check" d={`M${node.x - 6} ${node.y + 26}l4 4l8 -9`} />}
      </g>;
    })}
  </svg>;
}

function CallStack({ frame }) {
  const frames = [...frame.calls].reverse();
  return <div className="bd-stack" aria-label="Call stack, top first">
    <p className="bd-stack-title">Call stack</p>
    <div className="bd-stack-column">
      {frames.length ? frames.map((call, index) => <div key={call.prefix} className={index === 0 ? 'bd-frame bd-frame--top' : 'bd-frame'}>
        {index === 0 && <span className="bd-top-tag">TOP</span>}
        <code>search({call.index}, {call.sum})</code>
      </div>) : <p className="bd-empty">empty: every call has returned</p>}
    </div>
  </div>;
}

function PositionChip({ index, value }) {
  return <span className={`bd-chip bd-chip--${positionTone[index]}`}><small>position {index}</small><b>{value}</b></span>;
}

export function SubsetChoicesLab() {
  const [values, setValues] = useState('2, 4, 5');
  const [target, setTarget] = useState('5');
  const [prune, setPrune] = useState(true);
  const [trace, setTrace] = useState(() => traceSubsetChoices());
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const frame = trace.frames[step];
  function apply(event) {
    event.preventDefault();
    try {
      if (!/^\d+$/.test(target.trim())) throw new Error('Target must be a whole number from 0 through 30.');
      const input = parseBoundedIntegers(values, { maximumLength: 3, minimum: 1, maximum: 9, allowEmpty: true });
      setTrace(traceSubsetChoices(input, Number(target), prune));
      setStep(0);
      setError('');
    } catch (issue) {
      setError(issue.message);
    }
  }
  return <section className="bd-lab" data-bd-lab="subsets" aria-label="Choose, explore, undo: a temporary path is not a saved answer">
    <div className="bd-tree-row">
      <DecisionTree trace={trace} frame={frame} />
      <CallStack frame={frame} />
    </div>
    <form className="bd-controls" onSubmit={apply}>
      <label>Values (up to three, each 1 to 9)<input value={values} onChange={event => setValues(event.target.value)} maxLength={30} /></label>
      <label>Target sum<input className="bd-input-short" value={target} onChange={event => setTarget(event.target.value)} inputMode="numeric" maxLength={3} /></label>
      <label className="bd-checkbox"><input type="checkbox" checked={prune} onChange={event => setPrune(event.target.checked)} />Positive-value pruning</label>
      <button type="submit">Apply search</button>
    </form>
    {error && <p className="bd-error" role="alert">{error}</p>}
    <TraceControls frames={trace.frames} step={step} setStep={setStep} solutions />
    <p className="bd-status" aria-live="polite">{frame.message}</p>
    <div className="bd-path"><span className="bd-path-label">Shared path</span>{frame.path.length ? frame.path.map(index => <PositionChip key={index} index={index} value={trace.values[index]} />) : <span className="bd-empty">empty</span>}</div>
    <div className="bd-path"><span className="bd-path-label">Saved answers</span>{frame.answers.length ? frame.answers.map((answer, index) => <span key={index} className="bd-answer">positions [{answer.map((item, k) => <span key={item}>{k ? ', ' : ''}<span className={`is-${positionTone[item]}`}>{item}</span></span>)}] → values [{answer.map(item => trace.values[item]).join(', ')}]</span>) : <span className="bd-empty">none yet</span>}</div>
    <p className="bd-note">Applied values [{trace.values.join(', ')}], target {trace.target}, pruning {trace.prune ? 'on' : 'off'}; calls entered so far: {frame.entered}. Circle numbers are running sums. Amber: the current call. Blue: calls still waiting on the stack. Dashed with ×: a pruned subtree. A tick marks a saved answer; faint circles were never entered.</p>
  </section>;
}

export function QueensSearchLab() {
  const [trace, setTrace] = useState(() => traceQueens());
  const [step, setStep] = useState(0);
  const frame = trace.frames[step];
  const candidateVisible = ['try', 'reject'].includes(frame.phase);
  const n = trace.n;
  const coordinates = list => list.map((column, row) => `(${row},${column})`).join(', ');
  return <section className="bd-lab" data-bd-lab="queens" aria-label="N-Queens: reject a threatened square before searching below it">
    <div className="bd-queen-layout">
      <div className="bd-board-wrap" style={{ gridTemplateColumns: `auto repeat(${n}, minmax(0, 1fr))` }}>
        <span aria-hidden="true" />
        {Array.from({ length: n }, (_, column) => <span key={`c${column}`} className="bd-board-index" aria-hidden="true">{column}</span>)}
        <div className="bd-board-rows" style={{ gridTemplateRows: `repeat(${n}, minmax(0, 1fr))` }} aria-hidden="true">
          {Array.from({ length: n }, (_, row) => <span key={`r${row}`} className="bd-board-index">{row}</span>)}
        </div>
        <div className="bd-chessboard" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gridColumn: `2 / span ${n}` }} role="img" aria-label={`Queen board: ${coordinates(frame.queens) || 'empty'}. ${candidateVisible ? `Candidate (${frame.row},${frame.column}), ${frame.conflicts.length ? 'conflict' : 'available'}.` : ''}`}>
          {Array.from({ length: n * n }, (_, index) => {
            const row = Math.floor(index / n);
            const column = index % n;
            const queen = frame.queens[row] === column;
            const candidate = candidateVisible && row === frame.row && column === frame.column;
            const attacking = candidateVisible && frame.conflicts.some(conflict => conflict.row === row && conflict.column === column);
            return <div key={index} className={`bd-square${(row + column) % 2 ? ' bd-square--dark' : ''}${queen ? ' bd-square--queen' : ''}${candidate ? ' bd-square--candidate' : ''}${attacking ? ' bd-square--attacker' : ''}`}><b>{queen ? 'Q' : candidate ? frame.conflicts.length ? '×' : '?' : ''}</b></div>;
          })}
          <svg viewBox={`0 0 ${n} ${n}`} aria-hidden="true">{candidateVisible && frame.conflicts.map(conflict => {
            const dx = frame.column - conflict.column, dy = frame.row - conflict.row;
            const gap = .45 / Math.hypot(dx, dy);
            return <line key={`${conflict.row},${conflict.column}`} x1={conflict.column + .5 + dx * gap} y1={conflict.row + .5 + dy * gap} x2={frame.column + .5 - dx * gap} y2={frame.row + .5 - dy * gap} />;
          })}</svg>
        </div>
      </div>
      <div className="bd-queen-ledger">
        <p><strong>{frame.answers.length} solutions copied</strong>, {frame.candidates} candidate tests so far.</p>
        <p>Columns occupied: {frame.queens.join(', ') || 'none'}</p>
        <p>Down-diagonal keys r − c: {frame.queens.map((column, row) => row - column).join(', ') || 'none'}</p>
        <p>Up-diagonal keys r + c: {frame.queens.map((column, row) => row + column).join(', ') || 'none'}</p>
      </div>
    </div>
    <div className="bd-controls">
      <label>Board size<select value={String(n)} onChange={event => { setTrace(traceQueens(Number(event.target.value))); setStep(0); }}><option value="4">4 × 4</option><option value="5">5 × 5</option></select></label>
    </div>
    <TraceControls frames={trace.frames} step={step} setStep={setStep} solutions />
    <p className="bd-status" aria-live="polite">{frame.message}</p>
    <p className="bd-note">Rows and columns are numbered from zero along the board's edges. Q: a placed queen. Amber outline: the square being tested; ? means free, × means attacked, and the dashed lines join it to each attacking queen. Search goes row by row in ascending column order, with no symmetry elimination. Saved solutions: {frame.answers.length ? frame.answers.map(coordinates).join('; ') : 'none yet'}.</p>
  </section>;
}

function SummaryTable({ title, node }) {
  return <table className="bd-summary-table"><caption>{title} [{node.low}, {node.high})</caption><tbody>
    <tr><th>total</th><td>{node.total}</td></tr>
    {['prefix', 'suffix', 'best'].map(key => <tr key={key}><th>{key}</th><td>{node[key].sum} <small>on [{node[key].low}, {node[key].high})</small></td></tr>)}
  </tbody></table>;
}

export function SubarraySummaryLab() {
  const defaults = '-2, 4, -1, 3, -5, 2';
  const [draft, setDraft] = useState(defaults);
  const [result, setResult] = useState(() => summarizeSubarray());
  const [selected, setSelected] = useState('0:6');
  const [highlight, setHighlight] = useState('best');
  const [error, setError] = useState('');
  const node = result.nodes.find(item => item.id === selected) || result.root;
  const left = result.nodes.find(item => item.id === node.left);
  const right = result.nodes.find(item => item.id === node.right);
  const region = highlight === 'crossing' ? node.crossing : node[highlight];
  const depth = item => {
    let count = 0;
    let parent = result.nodes.find(candidate => candidate.left === item.id || candidate.right === item.id);
    while (parent) {
      count++;
      const current = parent;
      parent = result.nodes.find(candidate => candidate.left === current.id || candidate.right === current.id);
    }
    return count;
  };
  const levels = Math.max(...result.nodes.map(depth)) + 1;
  const columns = { gridTemplateColumns: `repeat(${result.values.length}, minmax(0, 1fr))` };
  function apply(event) {
    event.preventDefault();
    try {
      const next = summarizeSubarray(parseBoundedIntegers(draft));
      setResult(next);
      setSelected(next.root.id);
      setError('');
    } catch (issue) {
      setError(issue.message);
    }
  }
  return <section className="bd-lab" data-bd-lab="summary" aria-label="Divide tree for maximum subarray: a crossing answer needs a suffix and a prefix">
    <div className="bd-split" role="group" aria-label="Divide tree over the indexed array; select a range to inspect it">
      {Array.from({ length: levels }, (_, level) => <div className="bd-split-level" key={level} style={columns}>
        {result.nodes.filter(item => depth(item) === level).map(item => <button type="button" key={item.id} style={{ gridColumn: `${item.low + 1} / ${item.high + 1}` }} onClick={() => setSelected(item.id)} aria-label={`Inspect range ${item.low} through ${item.high} exclusive`} aria-pressed={item.id === node.id}>{item.high - item.low === 1 ? result.values[item.low] : `[${item.low},${item.high})`}</button>)}
      </div>)}
      <div className="bd-array" style={columns}>{result.values.map((value, index) => <div key={index} className={`bd-array-cell${index >= node.low && index < node.high ? '' : ' bd-array-cell--outside'}${region && index >= region.low && index < region.high ? ' bd-array-cell--selected' : ''}`}><small>{index}</small><b>{value}</b></div>)}</div>
    </div>
    <form className="bd-controls" onSubmit={apply}>
      <label>Signed array (one to eight integers, −9 to 9)<input value={draft} onChange={event => setDraft(event.target.value)} maxLength={60} /></label>
      <button type="submit">Apply array</button>
      <label>Highlight interval<select value={highlight} onChange={event => setHighlight(event.target.value)}><option value="best">Best anywhere</option><option value="prefix">Best prefix</option><option value="suffix">Best suffix</option><option value="crossing">Crossing candidate</option></select></label>
    </form>
    {error && <p className="bd-error" role="alert">{error}</p>}
    <p className="bd-status" aria-live="polite">Range [{node.low}, {node.high}): {region ? `${highlight === 'crossing' ? 'crossing candidate' : `${highlight} sum`} ${region.sum} on [${region.low}, ${region.high}).` : 'a singleton has no split, so it has no crossing candidate.'}</p>
    {left ? <>
      <div className="bd-summary-children"><SummaryTable title="Left child" node={left} /><SummaryTable title="Right child" node={right} /></div>
      <ul className="bd-combine">
        <li>total = {left.total} + {right.total} = <b>{node.total}</b></li>
        <li>prefix = max({left.prefix.sum}, {left.total} + {right.prefix.sum}) = <b>{node.prefix.sum}</b></li>
        <li>suffix = max({right.suffix.sum}, {left.suffix.sum} + {right.total}) = <b>{node.suffix.sum}</b></li>
        <li>crossing = left suffix {left.suffix.sum} + right prefix {right.prefix.sum} = <b>{node.crossing.sum}</b></li>
        <li>best = max({left.best.sum}, {right.best.sum}, {node.crossing.sum}) = <b>{node.best.sum}</b></li>
      </ul>
    </> : <><SummaryTable title="Selected leaf" node={node} /><p className="bd-note">A leaf's total, prefix, suffix and best are all its one value, including when it is negative.</p></>}
    <p className="bd-note">Applied [{result.values.join(', ')}]: {result.nodes.length} calls and {result.combines} combines. Ranges [lo, hi) include lo and stop before hi. For highlighting, equal sums choose the earliest start, then the earliest end; the Python function returns only sums.</p>
  </section>;
}
