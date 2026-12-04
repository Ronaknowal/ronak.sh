import { useId, useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { defaultProbeProgram, denseSetTrace, hashFamilyState, probeProgramTrace, resizeScenarios, resizeTrace } from '../../data/hashing-amortized-models.js';
import { Arrow, Defs, KEY_HUE, NoneMark, Strike, hueOf } from './HashingAmortizedFigures.jsx';
import './hashing-amortized-labs.css';

const signed = value => String(value).replace('-', '−');
const modulo = (value, capacity) => (value % capacity + capacity) % capacity;

function TraceControls({ position, count, setPosition, onReset }) {
  return <div className="hs-stepper">
    <button type="button" disabled={!position} onClick={() => setPosition(position - 1)}>Back</button>
    <button type="button" disabled={position === count - 1} onClick={() => setPosition(position + 1)}>Next step</button>
    <button type="button" disabled={position === count - 1} onClick={() => setPosition(count - 1)}>Jump to end</button>
    <button type="button" onClick={onReset}>Reset</button>
    <span>Step {position + 1} of {count}</span>
  </div>;
}

/* ---------- §3 probe lab ---------- */

/** The slot array: up to eight slots per row, visit order on amber badges, ⊥ for EMPTY, hatched DEL. */
function ProbeTable({ state }) {
  const id = useId();
  const capacity = state.capacity, perRow = Math.min(8, capacity), rows = Math.ceil(capacity / perRow);
  const x = i => 4 + (i % perRow) * 43, rowTop = r => 4 + r * 96;
  const order = new Map(state.visited.map((slot, index) => [slot, index + 1]));
  const height = rowTop(rows - 1) + 130;
  const wrapY = rowTop(rows - 1) + 104, rightEnd = x(perRow - 1) + 39;
  const describe = (slot, index) => slot === null ? `slot ${index} EMPTY` : slot.deleted ? `slot ${index} DELETED` : `slot ${index} key ${slot.key} value ${slot.value}`;
  return <svg className="hs-svg" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Probe table with ${capacity} slots. ${state.slots.map(describe).join('; ')}.${state.visited.length ? ` Visited this operation: ${state.visited.join(', ')}.` : ''}`}>
    <Defs id={id} />
    {state.slots.map((slot, index) => {
      const r = Math.floor(index / perRow), sx = x(index), top = rowTop(r), y = top + 22;
      const visit = order.get(index), active = state.active === index;
      const hue = slot && !slot.deleted ? hueOf(slot.key) : null;
      const cls = active ? ' is-active' : visit ? ' is-visited' : hue ? ` hue-${hue}` : '';
      const keyText = slot && !slot.deleted ? signed(slot.key) : '';
      return <g key={index}>
        {visit && <g className="hs-visit"><rect x={sx + 8} y={top} width="23" height="17" rx="3" /><text x={sx + 19.5} y={top + 13} textAnchor="middle" className="t14">{visit}</text></g>}
        <rect x={sx} y={y} width="39" height="50" className={`hs-slot${cls}`} style={slot?.deleted ? { fill: `url(#${id}-hatch)` } : undefined} />
        {slot === null && <NoneMark cx={sx + 19.5} cy={y + 25} />}
        {slot?.deleted && <g><rect x={sx + 5} y={y + 16} width="29" height="18" fill="#1d1a15" /><text x={sx + 19.5} y={y + 29} textAnchor="middle" className="t13 is-bold is-dim">DEL</text></g>}
        {keyText && <>
          <text x={sx + 19.5} y={y + 22} textAnchor="middle" className={`${keyText.length > 3 ? 't14' : 't16'} is-bold is-${hue}`}>{keyText}</text>
          <text x={sx + 19.5} y={y + 41} textAnchor="middle" className="t14 is-dim">{signed(slot.value)}</text>
        </>}
        <text x={sx + 19.5} y={top + 90} textAnchor="middle" className="t14 is-dim">{index}</text>
      </g>;
    })}
    <Arrow id={id} kind="order" d={`M${rightEnd} ${wrapY} H8`} />
    <text x="8" y={wrapY + 20} className="t14 is-dim">after slot {capacity - 1}, probing continues at slot 0</text>
  </svg>;
}

function probeResultText(operation, result) {
  if (!operation) return '';
  if (operation.kind === 'get') return result.found ? `found value ${signed(result.value)}` : 'missing';
  if (operation.kind === 'del') return result ? 'removed' : 'nothing to remove';
  if (operation.kind === 'put') return result === 'full' ? 'rejected: no free slot' : result ? 'new key inserted' : 'existing key replaced';
  if (result === 'rejected') return 'rejected: too small for the live entries';
  return result.length ? `${result.length} entries, ${result.map(([key, value]) => `${signed(key)} → ${signed(value)}`).join(', ')}` : 'no entries';
}

export function ProbeChainLab() {
  const [draft, setDraft] = useState(defaultProbeProgram);
  const [program, setProgram] = useState(defaultProbeProgram);
  const [faulty, setFaulty] = useState(false);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState('');
  const trace = probeProgramTrace(program, 8, faulty);
  const state = trace.states[Math.min(position, trace.states.length - 1)];
  const operation = trace.operations[state.operationIndex];
  const keyed = operation && operation.kind !== 'rebuild';
  function apply(event) {
    event.preventDefault();
    try {
      probeProgramTrace(draft, 8, faulty);
      setProgram(draft);
      setPosition(0);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function restore() {
    setDraft(defaultProbeProgram);
    setProgram(defaultProbeProgram);
    setPosition(0);
    setError('');
  }
  return <Investigation id="probe-chain" kicker="Deletion and probing" title="After a deletion, can lookup still reach every live key?">
    <div className="hs-lab" data-lab="probe-chain">
      <p className="hs-readout">{state.operationIndex < 0 ? `Before operation 1 of ${trace.operations.length}: every slot is EMPTY` : `Operation ${state.operationIndex + 1} of ${trace.operations.length}: ${state.operation}`}</p>
      <ProbeTable state={state} />
      <div className="hs-controls"><label className="is-inline"><input type="checkbox" checked={faulty} onChange={event => {
            setFaulty(event.target.checked);
            setPosition(0);
          }} />Faulty deletion: erase to EMPTY instead of DELETED</label></div>
      <TraceControls position={position} count={trace.states.length} setPosition={setPosition} onReset={() => setPosition(0)} />
      <p className="hs-note" data-result="probe-action">{state.action}</p>
      {keyed && <p className="hs-note">Home {signed(operation.key)} mod {state.capacity} = {modulo(operation.key, state.capacity)} · visited {state.visited.length ? state.visited.join(' → ') : 'no slot yet'}</p>}
      <p className="hs-note" data-result="probe-load">Live {state.live}, deleted {state.deleted}, capacity {state.capacity}: live load α = {(state.live / state.capacity).toFixed(3)}, used load β = {((state.live + state.deleted) / state.capacity).toFixed(3)} · {state.totalProbes} slot inspections so far</p>
      {state.phase === 'commit' && <p className={state.agrees ? 'hs-check' : 'hs-check is-failure'} data-result="probe-result">Result: {probeResultText(operation, state.result)}. A dict given the same operations: {probeResultText(operation, state.expected)}. {state.agrees ? 'They agree.' : 'They disagree, so the map contract is broken.'}</p>}
      <div data-result="probe-invariant" className={state.issues.length ? 'hs-check is-failure' : 'hs-check'}>{state.issues.length ? <ul>{state.issues.map(issue => <li key={issue}>{issue}</li>)}</ul> : <p className="hs-note">✓ Every live key is reachable from its home before any EMPTY slot, and each key occurs once.</p>}</div>
      <details>
        <summary>Write your own operation script</summary>
        <p className="hs-note">One operation per line: <code>put key value</code>, <code>get key</code>, <code>del key</code> or <code>rebuild capacity</code> (4, 8 or 16). Keys and values are integers from −999 to 999; at most 24 lines. The table starts with 8 slots.</p>
        <form onSubmit={apply}>
          <textarea aria-label="Operation script" rows={9} value={draft} onChange={event => setDraft(event.target.value)} spellCheck={false} />
          <div className="hs-controls"><button type="submit">Run this script</button><button type="button" onClick={restore}>Restore the default script</button></div>
        </form>
        {error && <p role="alert" className="hs-alert">{error} The last script that ran is still shown.</p>}
      </details>
    </div>
  </Investigation>;
}

/* ---------- §5 hash-family lab ---------- */

const RAMP = ['#3b3224', '#6e5426', '#a5782b', '#d9a441', '#f0c46a', '#f6d899', '#fbe9c6', '#fff8ea'];

function Lattice({ state, select }) {
  const cellX = b => 54 + b * 17.6, cellY = a => 26 + (a - 1) * 14;
  const lengths = state.distribution.map(row => row.length);
  return <svg className="hs-svg" viewBox="0 0 360 286" aria-hidden="true" focusable="false">
    <text x="54" y="18" className="t14 is-dim">b = 0</text>
    <text x="351" y="18" textAnchor="end" className="t14 is-dim">b = 16</text>
    <text x="46" y="36" textAnchor="end" className="t14 is-dim">a = 1</text>
    <text x="46" y="246" textAnchor="end" className="t14 is-dim">a = 16</text>
    {state.family.map(row => <rect key={`${row.a}-${row.b}`} x={cellX(row.b)} y={cellY(row.a)} width="15.6" height="12" fill={RAMP[row.length - 1]} className={`hs-cell${row.a === state.multiplier && row.b === state.offset ? ' is-selected' : ''}`} onClick={() => select(row.a, row.b)} />)}
    <text x="4" y="278" className="t14 is-dim">length</text>
    {lengths.map((length, i) => <g key={length}>
      <rect x={60 + i * 28} y="264" width="22" height="18" fill={RAMP[length - 1]} stroke="#8f8064" strokeWidth="1" />
      <text x={71 + i * 28} y="277" textAnchor="middle" className={`t13 is-bold${length >= 3 ? ' is-ink' : ''}`}>{length}</text>
    </g>)}
  </svg>;
}

function BucketChains({ buckets, query }) {
  const id = useId();
  const rowY = b => 4 + b * 40, chipX = i => 66 + i * 36;
  const home = buckets.findIndex(bucket => bucket.includes(query));
  return <svg className="hs-svg" viewBox="0 0 360 164" role="img" aria-label={buckets.map((bucket, b) => `Bucket ${b}: ${bucket.length ? bucket.join(', ') : 'None'}`).join('. ') + `. Query ${query} is in bucket ${home}.`}>
    <Defs id={id} />
    {buckets.map((bucket, b) => {
      const y = rowY(b), cy = y + 15, active = b === home;
      return <g key={b}>
        <rect x="4" y={y} width="46" height="30" className={`hs-slot${active ? ' is-active' : ''}`} />
        <text x="27" y={y + 20} textAnchor="middle" className={`t15${active ? ' is-amber is-bold' : ' is-dim'}`}>[{b}]</text>
        {bucket.length ? <Arrow id={id} d={`M50 ${cy} H64`} /> : <NoneMark cx={68} cy={cy} />}
        {bucket.map((key, i) => {
          const hue = KEY_HUE[key] ? hueOf(key) : 'sand';
          return <g key={key}>
            {i > 0 && <Arrow id={id} d={`M${chipX(i - 1) + 26} ${cy} H${chipX(i) - 1}`} />}
            <rect x={chipX(i)} y={y} width="26" height="30" rx="3" className={`hs-slot hue-${hue}${key === query ? ' is-active' : ''}`} />
            <text x={chipX(i) + 13} y={y + 20} textAnchor="middle" className={`t15 is-bold is-${hue}`}>{key}</text>
          </g>;
        })}
      </g>;
    })}
  </svg>;
}

export function HashFamilyLab() {
  const [draft, setDraft] = useState('1, 5, 9, 13');
  const [keys, setKeys] = useState('1, 5, 9, 13');
  const [query, setQuery] = useState(9);
  const [multiplier, setMultiplier] = useState(1);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState('');
  const state = hashFamilyState(keys, multiplier, offset, query);
  const select = (a, b) => {
    setMultiplier(Math.min(16, Math.max(1, a)));
    setOffset(Math.min(16, Math.max(0, b)));
  };
  function onKey(event) {
    const moves = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[event.key];
    if (!moves) return;
    event.preventDefault();
    select(multiplier + moves[0], offset + moves[1]);
  }
  function apply(event) {
    event.preventDefault();
    try {
      const nextQuery = Number(draft.split(',')[0]);
      hashFamilyState(draft, multiplier, offset, nextQuery);
      setKeys(draft);
      setQuery(nextQuery);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setDraft('1, 5, 9, 13');
    setKeys('1, 5, 9, 13');
    setQuery(9);
    setMultiplier(1);
    setOffset(0);
    setError('');
  }
  return <Investigation id="hash-family" kicker="Exact hash family" title="With the keys fixed, how often is the query's bucket long?">
    <div className="hs-lab" data-lab="hash-family">
      <div className="hs-lattice" tabIndex={0} role="group" onKeyDown={onKey} aria-label={`All 272 hash choices as a grid: rows a = 1 to 16, columns b = 0 to 16, shaded by the query's candidate-bucket length. Click a cell or use the arrow keys to choose a function. Selected: a = ${multiplier}, b = ${offset}, length ${state.selectedLength}.`}>
        <Lattice state={state} select={select} />
      </div>
      <p className="hs-caption">Each cell is one equally likely (a, b) choice: columns b = 0…16, rows a = 1…16. Its shade is the query's candidate-bucket length (legend in the drawing); the blue outline is the selected function. Click a cell, or focus the grid and use the arrow keys.</p>
      <div className="hs-controls">
        <form onSubmit={apply}><label>Fixed keys: up to eight distinct integers from 0 to 16<input type="text" aria-label="Fixed keys" value={draft} onChange={event => setDraft(event.target.value)} /></label><button type="submit">Apply keys</button></form>
        <label>Query key<select aria-label="Query key" value={query} onChange={event => setQuery(Number(event.target.value))}>{state.keys.map(key => <option key={key}>{key}</option>)}</select></label>
        <button type="button" onClick={reset}>Reset</button>
      </div>
      {error && <p role="alert" className="hs-alert">{error} The previous keys remain active.</p>}
      <p className="hs-readout">Selected h(k) = (({multiplier}·k + {offset}) mod 17) mod 4: the query's bucket holds <span data-result="family-selected">{state.selectedLength}</span> candidate{state.selectedLength === 1 ? '' : 's'}.</p>
      <BucketChains buckets={state.buckets} query={query} />
      <ul className="hs-frequency" aria-label="How many of the 272 choices give each candidate length">{state.distribution.map(row => <li key={row.length}>
        <span className="hs-swatch" style={{ background: RAMP[row.length - 1] }} /><span>Length {row.length}: {row.count} of 272 choices</span>
        <span className="hs-track"><span style={{ width: `${100 * row.count / 272}%` }} /></span>
      </li>)}</ul>
      <p className="hs-readout">Exact mean over all 272 choices: <span data-result="family-mean">{state.totalLength} / 272 ≈ {(state.totalLength / 272).toFixed(6)}</span> · bound 1 + (n−1)/4 = {state.theoreticalBound}</p>
      <p className="hs-note">Choices that put each other key in the query's bucket: {state.pairCounts.length ? state.pairCounts.map(pair => `${pair.key} in ${pair.count} of 272`).join('; ') : 'no other stored key'}. These count candidates, not the equality comparisons a search makes before it stops.</p>
    </div>
  </Investigation>;
}

/* ---------- §6–7 resize lab ---------- */

function ArrayStrip({ before, after, maximum, operation }) {
  const id = useId();
  const pitch = 340 / maximum, w = Math.max(2, pitch - 1.6), x = i => 10 + i * pitch;
  const copies = after.copies, popped = operation === '-' && before.length > after.length;
  const cells = (state, y, isAfter) => Array.from({ length: state.capacity }, (_, i) => {
    let cls = i < state.length ? ' is-filled' : ' is-spare';
    if (copies && i < copies) cls = ' is-copied';
    if (isAfter && operation === '+' && i === state.length - 1) cls = ' is-new';
    if (!isAfter && popped && i === before.length - 1) cls = ' is-wrong';
    return <rect key={i} x={x(i)} y={y} width={w} height="20" className={`hs-slot${cls}`} />;
  });
  const arrowText = !operation ? 'no operation yet' : copies ? `copy ${copies} retained item${copies === 1 ? '' : 's'}` : after.cost ? 'no copies' : 'nothing to remove';
  return <svg className="hs-svg" viewBox="0 0 360 118" role="img" aria-label={`Before: length ${before.length}, capacity ${before.capacity}. After: length ${after.length}, capacity ${after.capacity}. ${arrowText}.`}>
    <Defs id={id} />
    <text x="10" y="14" className="t14 is-dim">before: length {before.length}, capacity {before.capacity}</text>
    {cells(before, 20, false)}
    <Arrow id={id} hue={copies ? 'amber' : 'sand'} d="M24 44 V70" />
    <text x="36" y="62" className={`t14${copies ? ' is-amber is-bold' : ' is-dim'}`}>{arrowText}</text>
    <text x="10" y="86" className="t14 is-dim">after: length {after.length}, capacity {after.capacity}</text>
    {cells(after, 92, true)}
  </svg>;
}

function CostPlot({ states, position, maximum, growth, label }) {
  const count = states.length - 1, base = 124, unit = 106 / maximum, pitch = 312 / count;
  return <svg className="hs-svg" viewBox="0 0 360 150" role="img" aria-label={label}>
    <path d="M38 16 V124 H354" className="hs-axis" />
    <text x="32" y="128" textAnchor="end" className="t14 is-dim">0</text>
    <text x="32" y="22" textAnchor="end" className="t14 is-dim">{maximum}</text>
    {growth && <path d={`M38 ${base - 3 * unit} H354`} className="hs-guide" />}
    {states.slice(1).map((state, index) => <rect key={index} x={40 + index * pitch} y={base - state.cost * unit} width={Math.max(1, pitch - 2)} height={state.cost * unit} className={`hs-bar ${index + 1 === position ? 'is-current' : index + 1 < position ? 'is-done' : 'is-future'}`} />)}
    <text x={40 + pitch / 2} y="143" textAnchor="middle" className="t14 is-dim">1</text>
    <text x="354" y="143" textAnchor="end" className="t14 is-dim">{count}</text>
  </svg>;
}

export function ResizeAccountingLab() {
  const [mode, setMode] = useState('growth');
  const [scenario, setScenario] = useState('boundary');
  const [position, setPosition] = useState(0);
  const growth = mode === 'growth';
  const operations = growth ? resizeScenarios.append : resizeScenarios[scenario];
  const panels = [
    { label: growth ? 'Double the capacity when full' : 'Shrink when a pop leaves n ≤ C/2', states: resizeTrace(operations, growth ? 'never' : 'half', 'double') },
    { label: growth ? 'Add one slot when full' : 'Shrink when a pop leaves n ≤ C/4', states: resizeTrace(operations, growth ? 'never' : 'quarter', growth ? 'one' : 'double') },
  ];
  const maximum = Math.max(1, ...panels.flatMap(panel => panel.states.map(row => row.cost)));
  const maxCapacity = Math.max(...panels.flatMap(panel => panel.states.map(row => row.capacity)));
  const operation = position ? operations[position - 1] : null;
  return <Investigation id="resize-accounting" kicker="Resize accounting" title="Where do the expensive steps fall in a sequence, and what do they add up to?">
    <div className="hs-lab" data-lab="resize-accounting">
      <p className="hs-readout">{position ? `Operation ${position} of ${operations.length}: ${operation === '+' ? 'append one item' : 'pop the last item'}` : `Before operation 1 of ${operations.length}`}</p>
      {panels.map((panel, index) => {
        const current = panel.states[position], previous = panel.states[Math.max(0, position - 1)];
        return <div key={panel.label}>
          <p className="hs-panel-title">{panel.label}</p>
          <ArrayStrip before={position ? previous : current} after={current} maximum={maxCapacity} operation={operation} />
          <CostPlot states={panel.states} position={position} maximum={maximum} growth={growth} label={`${panel.label}: counted cost of each of the ${operations.length} operations; the current operation is highlighted.`} />
          <p className="hs-note">{current.event} Cost {current.cost}{current.copies ? ` (${current.copies} copied + 1 ${operation === '+' ? 'written' : 'removed'})` : ''} · cumulative work <span data-result={`resize-total-${index}`}>{current.total}</span>{growth ? ` · charging 3 per append leaves ${signed(current.credits)} unit${current.credits === 1 || current.credits === -1 ? '' : 's'}${current.credits < 0 ? ': this charge cannot pay for the sequence' : ''}` : ''}.</p>
        </div>;
      })}
      <p className="hs-caption">In each array strip, filled cells hold items, dashed cells are spare capacity, amber cells are copied in this operation, the blue cell is the newly written item and a rose dashed cell is the item just popped. In each plot, bar height is the counted work of one operation from 1 to {operations.length}, on one shared scale; the amber bar is the current operation{growth ? ', and the dashed blue line is a flat charge of 3 per append' : ''}.</p>
      <div className="hs-controls"><label>Comparison<select aria-label="Comparison" value={mode} onChange={event => {
            setMode(event.target.value);
            setPosition(0);
          }}><option value="growth">Growth: double vs add one</option><option value="shrink">Shrink: n ≤ C/2 vs n ≤ C/4</option></select></label>{!growth && <label>Operation sequence<select aria-label="Operation sequence" value={scenario} onChange={event => {
            setScenario(event.target.value);
            setPosition(0);
          }}><option value="boundary">8 appends, then 8 append/pop pairs</option><option value="drain">16 appends, then 16 pops</option></select></label>}</div>
      <TraceControls position={position} count={operations.length + 1} setPosition={setPosition} onReset={() => setPosition(0)} />
    </div>
  </Investigation>;
}

/* ---------- §8 dense set lab ---------- */

const DENSE_HUE = { 10: 'blue', 30: 'rose', 20: 'violet', 40: 'cream' };
const denseHue = value => DENSE_HUE[value] ?? 'sand';

/** Frames of one swap-delete: copy the last value, update its index, then pop and drop the entry. */
function denseFrames(values, removed) {
  const states = denseSetTrace(values, removed);
  const start = { items: [...values], index: new Map(values.map((value, i) => [value, i])), action: 'Each stored value maps back to its exact position in the items array.' };
  if (!values.includes(removed)) return [start, { ...start, action: states[1].action }];
  const at = values.indexOf(removed), lastIndex = values.length - 1, last = values[lastIndex];
  const final = { items: states.at(-1).items, index: new Map(states.at(-1).positions), popped: lastIndex, struck: removed, action: `Pop the old last cell and delete the entry for ${removed}. Now [${states.at(-1).items.join(', ')}] and every remaining value maps to its own index again.` };
  if (at === lastIndex) return [start, { ...start, action: `${removed} is already in the last cell, so no other value has to move and no index changes.` }, final];
  const copied = [...values];
  copied[at] = last;
  return [start,
    { items: copied, index: start.index, copyFrom: lastIndex, copyTo: at, action: `Copy the last value, ${last}, into index ${at}, overwriting ${removed}. For a moment ${last} sits in two cells and the entry for ${removed} still says ${at}.` },
    { items: copied, index: new Map([...start.index, [last, at]]), staleFrom: [last, lastIndex], action: `Update positions[${last}] from ${lastIndex} to ${at}, so the moved value's entry points at its new cell.` },
    final];
}

function DenseDrawing({ frame, values }) {
  const id = useId();
  const cellX = i => 72 + i * 72, cellCx = i => cellX(i) + 31;
  const keys = [...values].sort((left, right) => left - right);
  const length = Math.max(values.length, frame.items.length);
  return <svg className="hs-svg" viewBox="0 0 360 196" role="img" aria-label={`Items array: ${frame.items.map((value, i) => `index ${i} holds ${value}`).join(', ')}. Positions map: ${keys.filter(key => frame.index.has(key)).map(key => `${key} to ${frame.index.get(key)}`).join(', ')}.`}>
    <Defs id={id} />
    <text x="4" y="66" className="t14 is-dim">items</text>
    <text x="4" y="174" className="t14 is-dim">positions</text>
    {Array.from({ length }, (_, i) => {
      const value = frame.items[i], gone = i === frame.popped;
      return <g key={i}>
        <rect x={cellX(i)} y="34" width="62" height="54" rx="3" className={`hs-slot${gone ? ' is-gone' : i === frame.copyTo ? ' is-active' : value !== undefined ? ` hue-${denseHue(value)}` : ''}`} />
        {gone ? <text x={cellCx(i)} y="64" textAnchor="middle" className="t13 is-dim">popped</text> : <text x={cellCx(i)} y="62" textAnchor="middle" className={`t17 is-bold is-${denseHue(value)}`}>{value}</text>}
        <text x={cellCx(i)} y="81" textAnchor="middle" className="t13 is-dim">[{i}]</text>
      </g>;
    })}
    {frame.copyFrom !== undefined && <Arrow id={id} kind="new" d={`M${cellCx(frame.copyFrom)} 33 Q${(cellCx(frame.copyFrom) + cellCx(frame.copyTo)) / 2} 0 ${cellCx(frame.copyTo) + 4} 31`} />}
    {keys.map((key, k) => {
      const struck = key === frame.struck, target = frame.index.get(key), boxCx = cellCx(k);
      if (!struck && target === undefined) return null;
      const stale = frame.staleFrom && frame.staleFrom[0] === key;
      return <g key={key}>
        {stale && <><Arrow id={id} kind="old" d={`M${boxCx} 150 L${cellCx(frame.staleFrom[1])} 91`} /><Strike cx={(boxCx + cellCx(frame.staleFrom[1])) / 2} cy={120} /></>}
        {!struck && <Arrow id={id} hue={stale ? 'amber' : denseHue(key)} kind={stale ? 'new' : ''} d={`M${boxCx} 150 L${cellCx(target)} 91`} />}
        <rect x={cellX(k)} y="150" width="62" height="36" rx="3" className={`hs-slot${struck ? ' is-gone' : ` hue-${denseHue(key)}`}`} />
        <text x={boxCx} y="173" textAnchor="middle" className="t15"><tspan className={`is-bold is-${denseHue(key)}`}>{key}</tspan><tspan className={struck ? 'is-dim' : ''}>: {struck ? frame.index.get(key) ?? values.indexOf(key) : target}</tspan></text>
        {struck && <path d={`M${cellX(k) + 6} 168 H${cellX(k) + 56}`} className="hs-strike" />}
      </g>;
    })}
  </svg>;
}

export function DenseSetLab() {
  const values = [10, 30, 20, 40];
  const [removed, setRemoved] = useState(30);
  const [position, setPosition] = useState(0);
  const frames = denseFrames(values, removed);
  const frame = frames[Math.min(position, frames.length - 1)];
  const remaining = frames.at(-1).items.length;
  return <Investigation id="dense-set" kicker="Dense set" title="Which reverse-index entry must change when a value is removed?">
    <div className="hs-lab" data-lab="dense-set">
      <DenseDrawing frame={frame} values={values} />
      <div className="hs-controls"><label>Value to remove<select aria-label="Value to remove" value={removed} onChange={event => {
            setRemoved(Number(event.target.value));
            setPosition(0);
          }}>{[10, 30, 20, 40, 99].map(value => <option key={value}>{value}</option>)}</select></label></div>
      <TraceControls position={position} count={frames.length} setPosition={setPosition} onReset={() => setPosition(0)} />
      <p className="hs-note" data-result="dense-action">{frame.action}</p>
      <p className="hs-note">Arrows run from each positions entry to the array cell it names; each value keeps its colour in both structures. After the removal, a uniformly chosen index selects each of the {remaining} remaining values with probability 1/{remaining}.</p>
    </div>
  </Investigation>;
}
