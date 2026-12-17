import { useId, useMemo, useState } from 'react';
import { rewardTrace, defaultGrid, gridPlan, lcsPlan, capacityTrace, routeNames, routeCosts, subsetRoutePlan } from '../../data/dynamic-programming-models.js';
import { SuffixDag, RouteGraph } from './DynamicProgrammingDrawings.jsx';
import './dynamic-programming-labs.css';

/** A lab sits inline in the reading flow. Its title is the section's accessible name only;
 * the lesson prose states the question just before it. Colour mapping: DynamicProgrammingDrawings.jsx. */
function Lab({ name, title, children }) {
  const id = useId();
  return <section className="dp-lab" data-live-exploration="" data-lab={name} aria-labelledby={id}><h3 id={id} className="dp-hidden">{title}</h3>{children}</section>;
}
function Steps({ step, length, setStep, noun = 'state' }) {
  return <div className="dp-controls">
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous {noun}</button>
    <button type="button" disabled={step === length - 1} onClick={() => setStep(step + 1)}>Next {noun}</button>
    <button type="button" disabled={step === length - 1} onClick={() => setStep(length - 1)}>Finish</button>
    <span>{step + 1} / {length}</span>
  </div>;
}
export function StateHistoryFigure() {
  return <figure className="dpd-figure" aria-label="Two histories leave different legal choices at the same session index">
    <div className="dp-history-box"><div className="dp-history">
      <div className="dp-history-row dp-history-headrow"><span className="dp-history-head">Earlier choice</span><span className="dp-history-head">Now: session 3</span><span className="dp-history-head">Best future</span></div>
      <div className="dp-history-row"><span className="dp-mark-taken" data-label="Earlier choice">Session 2 taken</span><span className="dp-mark-blocked" data-label="Now: session 3">9 · blocked</span><strong data-label="Best future">0</strong></div>
      <div className="dp-history-row"><span className="dp-mark-free" data-label="Earlier choice">Session 2 skipped</span><span className="dp-mark-taken" data-label="Now: session 3">9 · available</span><strong data-label="Best future">9</strong></div>
    </div></div>
    <figcaption>Blue outline: a selected session. Hatched: blocked by its neighbour. Same remaining index, different permission: a key of index alone merges answers 0 and 9 unless the function's entry contract guarantees that its first session is free.</figcaption>
  </figure>;
}
export function TailDominanceFigure() {
  return <figure className="dpd-figure" aria-label="Minimum tails are a summary, not necessarily an input subsequence">
    <div className="dp-tail-row"><span>Input order</span>{[3, 5, 6, 2].map((value, index) => <b key={index} className={index === 3 ? 'is-new' : ''}>{value}<small>index {index}</small></b>)}</div>
    <div className="dp-tail-row"><span>Before last 2</span>{[3, 5, 6].map((value, index) => <b key={index}>{value}<small>length {index + 1}</small></b>)}</div>
    <div className="dp-tail-row"><span>After last 2</span>{[2, 5, 6].map((value, index) => <b key={index} className={index === 0 ? 'is-new' : ''}>{value}<small>length {index + 1}</small></b>)}</div>
    <figcaption>Amber: the new value 2 and the tail it replaces. The best tail for length 1 improves from 3 to 2. The witness 3→5→6 of length 3 still exists, but combining tails 2→5→6 violates input order. Each summary cell belongs to its own best candidate of that length.</figcaption>
  </figure>;
}
export function WeightedIntervalFigure() {
  return <figure className="dpd-figure" aria-label="One long interval worth ten versus two touching intervals worth eight">
    <div className="dp-interval-scale"><span>time 0</span><span>2</span><span>5</span></div>
    <div className="dp-interval-lane"><b style={{ gridColumn: '1 / 6' }} className="is-chosen">A [0,5) · value 10</b></div>
    <div className="dp-interval-lane"><b style={{ gridColumn: '1 / 3' }}>B · value 4</b><b style={{ gridColumn: '3 / 6' }}>C · value 4</b></div>
    <figcaption>Horizontal extent encodes the stated interval times; blue outline marks the better schedule. B and C can touch at 2 without overlap. More jobs gives value 8; choosing A gives 10.</figcaption>
  </figure>;
}
export function RewardDependencyLab() {
  const [draft, setDraft] = useState('4, 7, 2, 9');
  const [rewards, setRewards] = useState([4, 7, 2, 9]);
  const [method, setMethod] = useState('memo');
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const model = useMemo(() => rewardTrace(rewards, method), [rewards, method]);
  const state = model.frames[step];
  function apply(event) {
    event.preventDefault();
    try {
      const values = draft.trim() ? draft.split(',').map(part => {
        if (!/^\s*-?\d+\s*$/.test(part)) throw new Error('Use comma-separated integers.');
        return Number(part);
      }) : [];
      rewardTrace(values, method);
      setRewards(values);
      setStep(0);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setDraft('4, 7, 2, 9');
    setRewards([4, 7, 2, 9]);
    setMethod('memo');
    setStep(0);
    setError('');
  }
  const pending = new Set(state.stack);
  const nodeClass = index => {
    const classes = [state.cache[index] === null ? 'is-unknown' : 'is-known'];
    if (index >= rewards.length) classes.push('is-base');
    if (state.index === index && state.phase !== 'start') classes.push('is-active');
    else if (method === 'memo' && pending.has(index)) classes.push('is-pending');
    return classes.join(' ');
  };
  return <Lab name="reward-dependency" title="Follow a request; reuse an answer">
    <SuffixDag count={rewards.length} label={`Suffix graph for rewards ${rewards.join(', ') || 'none'}: F(i) needs F(i+1) and F(i+2). ${state.message}`} nodeLines={index => [`F(${index})`, state.cache[index] === null ? '—' : String(state.cache[index]), index < rewards.length ? `r ${rewards[index]}` : 'empty']} nodeClass={nodeClass} edgeClass={index => state.index === index && state.phase === 'write' ? 'is-read' : ''} />
    <p className="dp-key">Amber: the state being evaluated and the two arcs it reads. Blue: calls still waiting on the stack. Filled: stored answer. Dashed with —: not computed yet. Dashed with “empty”: an empty suffix, whose answer is 0.</p>
    <form className="dp-controls" onSubmit={apply}>
      <label>Session rewards<input value={draft} onChange={event => setDraft(event.target.value)} /></label>
      <button>Apply</button>
      <label>Evaluation order<select value={method} onChange={event => { setMethod(event.target.value); setStep(0); }}><option value="memo">Requests + memoization</option><option value="table">Reverse tabulation</option></select></label>
      <button type="button" onClick={reset}>Reset</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <Steps step={step} length={model.frames.length} setStep={setStep} />
    <p className="dp-status" role="status" data-dp-status>{state.message}{method === 'memo' && state.stack.length ? ` Waiting calls: ${state.stack.map(index => `F(${index})`).join(' → ')}.` : ''}</p>
  </Lab>;
}
export function GridDependencyLab() {
  const [blocked, setBlocked] = useState([]);
  const [step, setStep] = useState(0);
  const [showPath, setShowPath] = useState(false);
  const model = useMemo(() => gridPlan(defaultGrid, blocked), [blocked]);
  const current = model.steps[step];
  const completed = step === model.steps.length - 1;
  const pathCells = new Set(showPath && completed ? model.path.map(cell => cell.join(',')) : []);
  function toggle(row, column) {
    const key = `${row},${column}`;
    setBlocked(blocked.includes(key) ? blocked.filter(cell => cell !== key) : [...blocked, key]);
    setStep(0);
    setShowPath(false);
  }
  return <Lab name="grid-dependency" title="Grow an answer across the actual grid">
    <div className="dp-grid" aria-label="Grid costs and minimum prefix totals">
      {defaultGrid.flatMap((row, rowIndex) => row.map((cost, columnIndex) => {
        const key = `${rowIndex},${columnIndex}`;
        const evaluated = rowIndex * row.length + columnIndex <= step;
        const forbidden = blocked.includes(key);
        const active = rowIndex === current.row && columnIndex === current.column;
        const predecessor = current.candidates.some(cell => cell.row === rowIndex && cell.column === columnIndex);
        return <button type="button" key={key} onClick={() => toggle(rowIndex, columnIndex)} aria-pressed={forbidden} aria-label={`Cell ${key}, cost ${cost}, ${forbidden ? 'blocked' : 'open'}; toggle obstacle`} className={`${forbidden ? 'is-blocked-cell' : ''} ${active ? 'is-active-cell' : ''} ${predecessor ? 'is-read-cell' : ''} ${pathCells.has(key) ? 'is-path-cell' : ''}`}>
          <small>{key}</small><span>{forbidden ? '× blocked' : `cost ${cost}`}</span><strong>{evaluated ? current.costs[rowIndex][columnIndex] ?? '∞' : '—'}</strong><small>{evaluated ? `ways ${current.ways[rowIndex][columnIndex]}` : 'ways —'}</small>
        </button>;
      }))}
    </div>
    <p className="dp-key">Large number: cheapest total so far; ways: all valid paths, not only cheapest ones; ∞ unreachable; — not yet evaluated. Amber: current cell; dashed amber: the predecessors it reads; blue: the cheapest witness.</p>
    <Steps step={step} length={model.steps.length} setStep={value => { setStep(value); setShowPath(false); }} noun="cell" />
    <div className="dp-controls"><button type="button" disabled={!completed || model.result === null} onClick={() => setShowPath(!showPath)}>{showPath ? 'Hide witness' : 'Trace cheapest witness'}</button><button type="button" onClick={() => { setBlocked([]); setStep(0); setShowPath(false); }}>Reset grid</button></div>
    <p className="dp-status" role="status" data-dp-status>Cell ({current.row},{current.column}): {current.costs[current.row][current.column] === null ? 'unreachable.' : current.row === 0 && current.column === 0 ? 'start cost = 1; one empty move sequence.' : `min(${current.candidates.map(candidate => candidate.cost).join(', ')}) + ${defaultGrid[current.row][current.column]} = ${current.costs[current.row][current.column]}.`} {completed && `Destination: ${model.result ?? 'unreachable'}; ${model.ways[2][3]} paths.`} {showPath && `Parent trail: ${model.path.map(cell => `(${cell.join(',')})`).join(' → ')}, cost ${model.result}; on equal predecessor costs, choose above.`}</p>
  </Lab>;
}
const MOVE_GLYPH = { match: '↖', up: '↑', left: '←' };
export function SequenceAlignmentLab() {
  const [draftFirst, setDraftFirst] = useState('CABAC');
  const [draftSecond, setDraftSecond] = useState('ABC');
  const [inputs, setInputs] = useState(['CABAC', 'ABC']);
  const [selected, setSelected] = useState([3, 2]);
  const [step, setStep] = useState(0);
  const [tracing, setTracing] = useState(false);
  const [error, setError] = useState('');
  const model = useMemo(() => lcsPlan(...inputs), [inputs]);
  const state = model.trace[step];
  const [row, column] = tracing ? [state.row, state.column] : selected;
  const matching = row > 0 && column > 0 && inputs[0][row - 1] === inputs[1][column - 1];
  const dependencies = row && column ? matching ? [[row - 1, column - 1]] : [[row - 1, column], [row, column - 1]] : [];
  const traced = new Map(tracing ? model.trace.slice(0, step + 1).map(frame => [`${frame.row},${frame.column}`, frame.action]) : []);
  function apply(event) {
    event.preventDefault();
    try {
      lcsPlan(draftFirst, draftSecond);
      setInputs([draftFirst, draftSecond]);
      setSelected([draftFirst.length, draftSecond.length]);
      setStep(0);
      setTracing(false);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setDraftFirst('CABAC');
    setDraftSecond('ABC');
    setInputs(['CABAC', 'ABC']);
    setSelected([3, 2]);
    setStep(0);
    setTracing(false);
    setError('');
  }
  return <Lab name="sequence-alignment" title="Match prefixes, then walk the answer backward">
    <table className="dp-lcs-table"><caption>Row i uses first[:i], column j uses second[:j]</caption><thead><tr><th>i \ j</th>{Array.from({ length: inputs[1].length + 1 }, (_, index) => <th key={index}>{index}<small>{index ? inputs[1][index - 1] : '∅'}</small></th>)}</tr></thead><tbody>
      {model.lengths.map((values, rowIndex) => <tr key={rowIndex}><th>{rowIndex}<small>{rowIndex ? inputs[0][rowIndex - 1] : '∅'}</small></th>{values.map((length, columnIndex) => {
        const key = `${rowIndex},${columnIndex}`;
        const move = traced.get(key);
        const classes = [row === rowIndex && column === columnIndex ? 'is-active-cell' : '', dependencies.some(pair => pair[0] === rowIndex && pair[1] === columnIndex) ? 'is-read-cell' : '', traced.has(key) ? 'is-path-cell' : ''].join(' ');
        return <td key={columnIndex}><button type="button" aria-label={`LCS prefix ${rowIndex},${columnIndex} length ${length}${move && MOVE_GLYPH[move] ? `, trace moves ${move}` : ''}`} className={classes} onClick={() => { setSelected([rowIndex, columnIndex]); setTracing(false); }}>{length}{move && MOVE_GLYPH[move] && <i aria-hidden="true">{MOVE_GLYPH[move]}</i>}</button></td>;
      })}</tr>)}
    </tbody></table>
    <p className="dp-key">Amber: selected cell; dashed amber: the cells its value reads. During a witness trace, blue cells are visited and the corner arrow shows the move taken: ↖ keep a match, ↑ skip a letter of the first sequence, ← skip a letter of the second.</p>
    <form onSubmit={apply} className="dp-controls"><label>First sequence<input value={draftFirst} onChange={event => setDraftFirst(event.target.value)} /></label><label>Second sequence<input value={draftSecond} onChange={event => setDraftSecond(event.target.value)} /></label><button>Apply</button><button type="button" onClick={() => { setTracing(true); setStep(0); }}>Start witness trace</button><button type="button" onClick={reset}>Reset</button></form>
    {error && <p role="alert">{error}</p>}
    {tracing && <Steps step={step} length={model.trace.length} setStep={setStep} noun="choice" />}
    <p className="dp-status" role="status" data-dp-status>L({row},{column}) for “{inputs[0].slice(0, row) || '∅'}” and “{inputs[1].slice(0, column) || '∅'}”: {row === 0 || column === 0 ? 'one prefix is empty, so zero.' : matching ? `equal final letters ${inputs[0][row - 1]}: 1 + diagonal ${model.lengths[row - 1][column - 1]} = ${model.lengths[row][column]}.` : `different final letters: max(above ${model.lengths[row - 1][column]}, left ${model.lengths[row][column - 1]}) = ${model.lengths[row][column]}.`}{tracing && (state.action === 'done' ? ` Finished: ${model.witness || 'empty sequence'}, length ${model.result}.` : state.action === 'match' ? ` Next choice: keep ${inputs[0][state.row - 1]}, then move diagonally.` : ` Next choice: move ${state.action}; no letter is copied.`)}</p>
    {tracing && <div className="dp-alignment">{inputs.map((text, inputIndex) => <div key={inputIndex}><span>{inputIndex === 0 ? 'First' : 'Second'}</span>{[...text].map((character, index) => <b key={index} className={state.pairs.some(pair => pair[inputIndex] === index) ? 'is-kept' : ''}>{character}<small>{index}</small></b>)}{!text && <b>∅</b>}</div>)}</div>}
  </Lab>;
}
const ITEMS = [{ weight: 2, value: 3 }, { weight: 3, value: 4 }];
function Witness({ items }) {
  if (!items.length) return <span className="dp-witness"><span className="dp-chip-empty">empty</span></span>;
  return <span className="dp-witness">{items.map((item, index) => <span key={index} className={`dp-chip dp-chip-${item}`}>{item}</span>)}</span>;
}
export function CapacityGenerationLab() {
  const [capacity, setCapacity] = useState(6);
  const [direction, setDirection] = useState('descending');
  const [step, setStep] = useState(0);
  const model = useMemo(() => capacityTrace(ITEMS, capacity, direction), [capacity, direction]);
  const state = model.frames[step];
  return <Lab name="capacity-generation" title="Which version of this cell are you reading?">
    <div className="dp-capacities" role="group" aria-label="Capacity array, its row generation and witness">{state.best.map((value, budget) => <div key={budget} className={`${state.destination === budget ? 'is-active-cell' : ''} ${state.source === budget && state.destination !== budget ? 'is-read-cell' : ''}`}><small>cap {budget}</small><strong>{value}</strong><span>{state.generations[budget] < 0 ? 'initial' : `row ${state.generations[budget]}`}</span><Witness items={state.witnesses[budget]} /></div>)}</div>
    <p className="dp-key">Amber: the capacity being written; dashed amber: the capacity c − w it reads. Each cell names the item row that last wrote it (“row 1” means item 1's pass) and lists the item numbers in its witness: <span className="dp-chip dp-chip-0">0</span> is item 0, weight 2 and value 3; <span className="dp-chip dp-chip-1">1</span> is item 1, weight 3 and value 4.</p>
    <div className="dp-controls">
      <label>Capacity<select value={capacity} onChange={event => { setCapacity(Number(event.target.value)); setStep(0); }}>{Array.from({ length: 9 }, (_, value) => <option key={value}>{value}</option>)}</select></label>
      <label>Capacity order<select value={direction} onChange={event => { setDirection(event.target.value); setStep(0); }}><option value="descending">Descending (0/1)</option><option value="ascending">Ascending (reusable)</option></select></label>
      <button type="button" onClick={() => { setCapacity(6); setDirection('descending'); setStep(0); }}>Reset</button>
    </div>
    <Steps step={step} length={model.frames.length} setStep={setStep} noun="update" />
    <p className="dp-status" role="status" data-dp-status>{state.message}</p>
  </Lab>;
}
export function SubsetEndpointLab() {
  const [mask, setMask] = useState(7);
  const [endpoint, setEndpoint] = useState(2);
  const model = useMemo(() => subsetRoutePlan(), []);
  const present = routeNames.flatMap((name, index) => mask & 1 << index ? [name] : []);
  const path = model.witness(mask, endpoint);
  const cost = model.best[mask][endpoint];
  const unused = routeNames.map((_, index) => index).filter(index => !(mask & 1 << index) && routeCosts[endpoint][index] !== null);
  const candidates = cost === null ? [] : unused;
  return <Lab name="subset-endpoint" title="One subset can contain several different states">
    <RouteGraph mask={mask} endpoint={endpoint} path={path} candidates={candidates} label={`Vertices in the mask are filled; endpoint ${routeNames[endpoint]} is outlined in amber. ${path.length ? `Cheapest prefix ${path.map(index => routeNames[index]).join(' to ')}.` : 'No valid prefix.'}`} />
    <p className="dp-key">Filled vertex: its bit is 1 (visited). Amber ring: the endpoint. Blue: the cheapest prefix for this state. Dashed amber: possible next edges.</p>
    <div className="dp-bits">{[3, 2, 1, 0].map(index => <button type="button" key={index} aria-pressed={Boolean(mask & 1 << index)} aria-label={`Toggle ${routeNames[index]} membership bit ${index}`} onClick={() => setMask(mask ^ 1 << index)}><small>{routeNames[index]} · bit {index}</small><strong>{mask & 1 << index ? 1 : 0}</strong></button>)}</div>
    <div className="dp-controls"><label>Endpoint<select value={endpoint} onChange={event => setEndpoint(Number(event.target.value))}>{routeNames.map((name, index) => <option value={index} key={name}>{name}</option>)}</select></label><button type="button" onClick={() => { setMask(7); setEndpoint(2); }}>Reset</button></div>
    <p className="dp-status" role="status" data-dp-status>Mask {mask.toString(2).padStart(4, '0')} = {mask}, visited set {present.length ? present.join(', ') : 'empty'}. {cost === null ? 'This state is unreachable: the prefix must start at A, contain its endpoint and visit each vertex once.' : `D(${mask}, ${routeNames[endpoint]}) = ${cost} via ${path.map(index => routeNames[index]).join(' → ')}.${candidates.length ? ` Next: ${candidates.map(next => `${routeNames[endpoint]} → ${routeNames[next]} gives ${cost} + ${routeCosts[endpoint][next]} = ${cost + routeCosts[endpoint][next]}`).join('; ')}.` : ' Every vertex is visited: this is a complete path.'}`}</p>
  </Lab>;
}
