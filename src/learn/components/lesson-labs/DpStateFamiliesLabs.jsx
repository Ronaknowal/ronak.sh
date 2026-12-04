import { useId, useMemo, useState } from 'react';
import { matrixChainPlan, balloonPlan, treeBoundaryPlan, treeBoundaryWitness, treePresetEdges, createDigitCounter, defaultChainDimensions, defaultTreeWeights } from '../../data/dp-state-families-models.js';
import { svgSize } from './DynamicProgrammingDrawings.jsx';
import './dp-state-families-labs.css';

/* Interval, tree and digit state families. Colour mapping as in DynamicProgrammingDrawings.jsx:
 * amber = the state being inspected and the boundary it reads; blue = the conditional witness;
 * light neutral fill = stored or chosen value; dashed and dimmed = outside the inspected subtree. No green. */
const TREE_LIMIT = 7;
function parseIntegers(text) {
  if (!text.trim()) return [];
  return text.split(',').map(part => {
    if (!/^\s*-?\d+\s*$/.test(part)) throw new Error('Use comma-separated integers without empty entries.');
    const value = Number(part);
    if (!Number.isSafeInteger(value)) throw new Error('Every entry must be an exactly representable integer.');
    return value;
  });
}
function Lab({ name, title, children }) {
  const id = useId();
  return <section className="dpf-lab" data-live-exploration="" data-lab={name} aria-labelledby={id}><h3 id={id} className="dpf-hidden">{title}</h3>{children}</section>;
}
function Shape({ rows, columns, label }) {
  return <span className="dpf-shape"><strong>{label}</strong><span>{rows}×{columns}</span></span>;
}
export function IntervalSplitLab() {
  const [dimensions, setDimensions] = useState(defaultChainDimensions);
  const [draft, setDraft] = useState(defaultChainDimensions.join(', '));
  const [interval, setInterval] = useState([0, 4]);
  const [split, setSplit] = useState(1);
  const [error, setError] = useState('');
  const model = useMemo(() => matrixChainPlan(dimensions), [dimensions]);
  const [left, right] = interval;
  const cell = model.cells.find(candidate => candidate.left === left && candidate.right === right);
  const candidate = cell.candidates.find(item => item.split === split);
  function chooseInterval(first, last) {
    setInterval([first, last]);
    setSplit(model.splits[first][last]);
  }
  function apply(event) {
    event.preventDefault();
    try {
      const values = parseIntegers(draft);
      const next = matrixChainPlan(values);
      setDimensions(values);
      setInterval([0, next.count]);
      setSplit(next.splits[0][next.count]);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setDimensions(defaultChainDimensions);
    setDraft(defaultChainDimensions.join(', '));
    setInterval([0, 4]);
    setSplit(1);
    setError('');
  }
  return <Lab name="interval-split" title="Where should the final multiplication split?">
    <div className="dpf-factor-row">{dimensions.slice(0, -1).map((rows, index) => <Shape key={index} rows={rows} columns={dimensions[index + 1]} label={`A${index}`} />)}</div>
    <table className="dpf-table"><caption>Cell (i, j) is the cheapest cost for matrices [i, j); choose a cell to inspect it.</caption><thead><tr><th>i \ j</th>{Array.from({ length: model.count }, (_, index) => <th key={index}>{index + 1}</th>)}</tr></thead><tbody>{Array.from({ length: model.count }, (_, first) => <tr key={first}><th>{first}</th>{Array.from({ length: model.count }, (_, index) => <td key={index}>{index + 1 > first ? <button type="button" aria-label={`Inspect interval ${first} to ${index + 1}, cost ${model.costs[first][index + 1]}`} aria-pressed={left === first && right === index + 1} onClick={() => chooseInterval(first, index + 1)}>{model.costs[first][index + 1]}</button> : '—'}</td>)}</tr>)}</tbody></table>
    {cell.candidates.length ? <div className="dpf-split-band"><span>left [{left},{split})<b>{dimensions[left]}×{dimensions[split]}</b></span><span>×</span><span>right [{split},{right})<b>{dimensions[split]}×{dimensions[right]}</b></span></div> : null}
    <form className="dpf-controls" onSubmit={apply}>
      <label>Dimensions<input value={draft} onChange={event => setDraft(event.target.value)} /></label>
      <button>Apply</button>
      {cell.candidates.length ? <label>Final split k<select value={split} onChange={event => setSplit(Number(event.target.value))}>{cell.candidates.map(item => <option key={item.split} value={item.split}>k = {item.split} · {item.total}{item.split === cell.split ? ' (best)' : ''}</option>)}</select></label> : null}
      <button type="button" onClick={reset}>Reset</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <p className="dpf-status" role="status" data-dpf-status>{cell.candidates.length ? <>Interval [{left},{right}) has result shape {dimensions[left]}×{dimensions[right]}. Split k = {split}: left {candidate.first} + right {candidate.second} + final {dimensions[left]}·{dimensions[split]}·{dimensions[right]} = {candidate.merge}, total <strong>{candidate.total}</strong>. Best for this interval: <strong>{cell.cost}</strong>.</> : <>Interval [{left},{right}) is one existing matrix: cost 0, no multiplication and no split.</>}</p>
  </Lab>;
}
export function BalloonLastFigure() {
  const model = balloonPlan();
  return <figure className="dpf-figure" aria-label="Balloon removal snapshots for values two, four, three; original IDs one, zero, two earn 24, six, three">
    <ol className="dpf-balloon-replay">{model.replay.map((step, index) => <li key={index}><div className="dpf-balloon-row"><span className="dpf-sentinel">1<small>end</small></span>{step.live.map(balloon => <span key={balloon.id} className="dpf-balloon">{balloon.value}<small>ID {balloon.id}</small></span>)}<span className="dpf-sentinel">1<small>end</small></span></div><span>{index === 0 ? 'Initial row' : `Remove ID ${step.removed}: ${step.first}·${step.value}·${step.second} = ${step.earned}; total ${step.total}`}</span></li>)}</ol>
    <figcaption>Square boxes are the permanent value-1 sentinels at both ends. The whole interval's chosen last object is ID 2, the split-tree root; its left child interval removes ID 1 and then ID 0. Reading the split tree root-first would give the wrong chronological order.</figcaption>
  </figure>;
}
function treeGeometry(plan) {
  let leaves = 0;
  const positions = {};
  function place(node) {
    const children = plan.children[node];
    const childPositions = children.map(place);
    const x = children.length ? (childPositions[0] + childPositions.at(-1)) / 2 : 52 * leaves++;
    positions[node] = { x, y: 30 + 62 * plan.depth[node] };
    return x;
  }
  if (plan.count) place(plan.root);
  const span = Math.max(0, leaves - 1) * 52;
  const width = Math.max(208, span + 60);
  const offset = (width - span) / 2;
  for (const position of Object.values(positions)) position.x += offset;
  return { positions, width, height: Math.max(80, plan.depth.length ? (Math.max(...plan.depth) + 1) * 62 : 62) };
}
export function TreeBoundaryLab() {
  const [weights, setWeights] = useState(defaultTreeWeights);
  const [draft, setDraft] = useState(defaultTreeWeights.join(', '));
  const [shape, setShape] = useState('binary');
  const [node, setNode] = useState(1);
  const [parentSelected, setParentSelected] = useState(false);
  const [error, setError] = useState('');
  const plan = useMemo(() => treeBoundaryPlan(weights, treePresetEdges(weights.length, shape)), [weights, shape]);
  const witness = useMemo(() => treeBoundaryWitness(plan, node, parentSelected), [plan, node, parentSelected]);
  const geometry = useMemo(() => treeGeometry(plan), [plan]);
  const requested = new Set(witness.requests.map(request => request.node));
  function apply(event) {
    event.preventDefault();
    try {
      const values = parseIntegers(draft);
      if (values.length > TREE_LIMIT) throw new Error('Use at most seven integer weights from −9 through 20.');
      treeBoundaryPlan(values, treePresetEdges(values.length, shape));
      setWeights(values);
      setNode(values.length > 1 ? 1 : 0);
      setParentSelected(false);
      setError('');
    } catch (failure) {
      setError(failure.message.replace('nine', 'seven'));
    }
  }
  function reset() {
    setWeights(defaultTreeWeights);
    setDraft(defaultTreeWeights.join(', '));
    setShape('binary');
    setNode(1);
    setParentSelected(false);
    setError('');
  }
  const children = plan.count ? plan.children[node] : [];
  return <Lab name="tree-boundary" title="Which answer can cross the parent edge?">
    {plan.count ? <svg className="dpd-svg" viewBox={`0 0 ${geometry.width} ${geometry.height}`} style={svgSize(geometry.width)} role="img" aria-label={`Input ${shape} tree, inspected subtree root N${node}, external parent ${parentSelected ? 'selected' : 'not selected'}, chosen nodes ${witness.selected.join(', ') || 'none'}`}>
      {plan.edges.map(([first, second], index) => <line key={index} className={requested.has(first) && requested.has(second) ? 'dpf-edge is-inside' : 'dpf-edge'} x1={geometry.positions[first].x} y1={geometry.positions[first].y + 22} x2={geometry.positions[second].x} y2={geometry.positions[second].y - 22} />)}
      {weights.map((weight, index) => {
        const chosen = witness.selected.includes(index);
        const classes = ['dpf-node', requested.has(index) ? '' : 'is-outside', index === node ? 'is-root' : '', chosen ? 'is-chosen' : ''].join(' ');
        return <g key={index} className={classes}>
          <rect x={geometry.positions[index].x - 23} y={geometry.positions[index].y - 22} width="46" height="44" rx="5" />
          <text x={geometry.positions[index].x} y={geometry.positions[index].y - 4} textAnchor="middle" className="dpd-t">{`N${index}${chosen ? ' ✓' : ''}`}</text>
          <text x={geometry.positions[index].x} y={geometry.positions[index].y + 14} textAnchor="middle" className="dpd-t dpd-sub">w {weight}</text>
        </g>;
      })}
    </svg> : null}
    {plan.count ? <p className="dpf-key">Amber box: the inspected subtree root. Blue with ✓: nodes chosen for the requested answer. Dashed and dimmed: outside this subtree.</p> : null}
    <form className="dpf-controls" onSubmit={apply}>
      <label>Weights in ID order<input value={draft} onChange={event => setDraft(event.target.value)} /></label>
      <button>Apply</button>
      <button type="button" onClick={reset}>Reset</button>
    </form>
    <div className="dpf-controls">
      <label>Tree shape<select value={shape} onChange={event => { setShape(event.target.value); setNode(weights.length > 1 ? 1 : 0); }}><option value="binary">Binary</option><option value="chain">Chain</option><option value="star">Star</option></select></label>
      {plan.count > 0 && <label>Subtree root<select value={node} onChange={event => setNode(Number(event.target.value))}>{weights.map((_, index) => <option key={index} value={index}>N{index}</option>)}</select></label>}
      {plan.count > 0 && <label className="dpf-check"><input type="checkbox" checked={parentSelected} onChange={event => setParentSelected(event.target.checked)} />External parent selected</label>}
    </div>
    {error && <p role="alert">{error}</p>}
    {!plan.count ? <p className="dpf-status" role="status" data-dpf-status>Empty tree: value 0, no selected nodes.</p> : <p className="dpf-status" role="status" data-dpf-status>
      F(N{node}, 0) = {plan.free[node]} with a free parent; F(N{node}, 1) = {plan.blocked[node]} with a selected parent. Requested F(N{node}, {Number(parentSelected)}) = <strong>{witness.result}</strong>, choosing {witness.selected.length ? witness.selected.map(index => `N${index}`).join(', ') : 'no nodes'}.
      {' '}Skip N{node}: {children.length ? children.map(child => `F(N${child}, 0) = ${plan.free[child]}`).join(' + ') : 'no children, 0'} gives {plan.blocked[node]}. Take it: weight {weights[node]}{children.length ? ` + ${children.map(child => `F(N${child}, 1) = ${plan.blocked[child]}`).join(' + ')}` : ''} gives {plan.take[node]}.{parentSelected ? ' The parent condition forbids taking this root.' : ' Choose the larger; ties skip.'}
      {' '}Postorder evaluation: {plan.postorder.map(index => `N${index}`).join(' → ')}. Whole tree: F(N0, 0) = {plan.result}.
    </p>}
  </Lab>;
}
export function DigitPaddingFigure() {
  return <figure className="dpf-figure" aria-label="Padding zero is not an actual digit, whereas zero after the number starts consumes digit zero">
    <div className="dpf-padding-row"><span><i>0</i><i>0</i><b>7</b></span><div><strong>007 → number 7</strong><p>Two padding positions (dashed); used digits: 7. Count this number once.</p></div></div>
    <div className="dpf-padding-row"><span><b>1</b><b>0</b><b>2</b></span><div><strong>102 → valid</strong><p>Zero is real after starting; used digits: 1, 0, 2.</p></div></div>
    <div className="dpf-padding-row"><span><b>1</b><b>0</b><b className="dpf-invalid-digit">0</b></span><div><strong>100 → rejected</strong><p>The second real zero (struck) repeats a used digit.</p></div></div>
    <figcaption>Each fixed-width spelling corresponds to one integer. Padding does not create extra numbers or consume the actual digit zero.</figcaption>
  </figure>;
}
export function DigitPrefixLab() {
  const [bound, setBound] = useState(213);
  const [draft, setDraft] = useState('213');
  const [prefix, setPrefix] = useState('');
  const [error, setError] = useState('');
  const counter = useMemo(() => createDigitCounter(bound), [bound]);
  const model = useMemo(() => counter.inspect(prefix), [counter, prefix]);
  function apply(event) {
    event.preventDefault();
    try {
      if (!/^(0|[1-9]\d*)$/.test(draft.trim())) throw new Error('Use ordinary decimal notation, without signs, spaces inside the number or extra leading zeros.');
      const next = Number(draft.trim());
      createDigitCounter(next);
      setBound(next);
      setPrefix('');
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setBound(213);
    setDraft('213');
    setPrefix('');
    setError('');
  }
  const usedDigits = Array.from({ length: 10 }, (_, digit) => digit).filter(digit => model.state.used & 1 << digit);
  return <Lab name="digit-prefix" title="Count all continuations of one prefix">
    <div className="dpf-prefix-strip"><span>Bound</span><div>{model.digits.map((digit, index) => <b key={index}>{digit}</b>)}</div><span>Prefix</span><div>{model.digits.map((_, index) => <b key={index} className={index < prefix.length && !model.history[index + 1].started ? 'dpf-padding' : index === prefix.length ? 'dpf-cursor' : ''}>{prefix[index] ?? '·'}</b>)}</div></div>
    <div className="dpf-prefix-facts"><span>Next position <b>{model.state.position}/{model.digits.length}</b></span><span>Bound prefix <b>{model.state.tight ? 'equal · tight' : 'smaller · loose'}</b></span><span>Number <b>{model.state.started ? 'started' : 'not started'}</b></span></div>
    <div className="dpf-digit-tray" aria-label={`Used digit set: ${usedDigits.join(', ') || 'empty'}`}>{Array.from({ length: 10 }, (_, digit) => <span key={digit} className={usedDigits.includes(digit) ? 'dpf-used' : ''}>{digit}<small>{usedDigits.includes(digit) ? 'used' : 'free'}</small></span>)}</div>
    {model.complete ? <p className="dpf-key">{model.state.started ? `End of spelling: ${Number(prefix)} is one valid number, so this leaf contributes 1.` : 'All positions were padding. This represents 0, which is excluded, so this leaf contributes 0.'}</p> : <>
      <p className="dpf-key">Next digit: each enabled button shows how many valid completions it leads to; dashed means a padding zero. “Bound”: too large while tight. “Used”: an actual digit would repeat.</p>
      <div className="dpf-digit-choices">{model.branches.map(branch => <button type="button" key={branch.digit} className={branch.padding ? 'is-padding' : ''} disabled={!branch.allowed} aria-label={`Append digit ${branch.digit}: ${branch.allowed ? `${branch.count} completions${branch.padding ? ', padding zero' : ''}` : branch.reason}`} onClick={() => setPrefix(prefix + branch.digit)}><strong>{branch.digit}</strong><span>{branch.allowed ? `${branch.count} ${branch.count === 1 ? 'way' : 'ways'}` : branch.reason === 'above bound' ? 'bound' : 'used'}</span></button>)}</div>
    </>}
    <div className="dpf-controls"><button type="button" disabled={!prefix.length} onClick={() => setPrefix(prefix.slice(0, -1))}>Remove last digit</button><button type="button" disabled={!prefix.length} onClick={() => setPrefix('')}>Empty prefix</button>{bound === 213 && <><button type="button" onClick={() => setPrefix('12')}>Prefix 12</button><button type="button" onClick={() => setPrefix('21')}>Prefix 21</button></>}</div>
    <form className="dpf-controls" onSubmit={apply}><label>Upper bound<input inputMode="numeric" value={draft} onChange={event => setDraft(event.target.value)} /></label><button>Apply</button><button type="button" onClick={reset}>Reset</button></form>
    {error && <p role="alert">{error}</p>}
    <p className="dpf-status" role="status" data-dpf-status>Bound {bound}: {model.total} positive integers with all digits distinct. Prefix {prefix || '(empty)'} has <strong>{model.remaining}</strong> valid positive completions.{model.completion !== null ? ` One is ${model.completion}.` : ' No positive integer completes this prefix.'}</p>
  </Lab>;
}
