import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { sensorValues, sensorOf, shapeText, coordinates, selectionCases, selectionResult, memoryCases, memoryState, broadcastCases, broadcastResult, reductionResult, ITEMSIZE } from '../../data/numpy-foundations-model';
import { Arrow, BroadcastDrawing, Cell, Drawing, NpDefs, broadcastTone, cellAt, coordText, gridOf, useNpIds } from './NumpyFigures.jsx';
import './numpy-foundations-labs.css';

export { NumpyDataDiagram } from './NumpyFigures.jsx';

/** X as a (3, 2) grid with time and sensor labels, drawn at the top of a lab drawing. */
function SensorGrid({ selected = [], groups, activeGroup }) {
  const x0 = 86, y0 = 42, w = 120, h = 48, gap = 6;
  const at = i => cellAt(i, 2, x0, y0, w, h, gap);
  return <g>
    <text x="0" y="14" className="np-t-b np-t-m">X (3, 2)</text>
    {['sensor A', 'sensor B'].map((t, c) => <text key={t} x={x0 + c * (w + gap) + w / 2} y="34" textAnchor="middle" className={`np-t-b ${c ? 'np-t-bl' : 'np-t-a'}`}>{t}</text>)}
    {[0, 1, 2].map(r => <text key={r} x={x0 - 10} y={y0 + r * (h + gap) + h / 2 + 5} textAnchor="end" className="np-t-s">time {r}</text>)}
    {groups && groups.map((g, k) => {
      const first = at(g[0]), last = at(g[g.length - 1]);
      return <rect key={k} x={first.x - 3} y={first.y - 3} width={last.x - first.x + w + 6} height={last.y - first.y + h + 6} rx="5" className={k === activeGroup ? 'np-group np-group--on' : 'np-group'} />;
    })}
    {sensorValues.map((v, i) => <Cell key={i} {...at(i)} w={w} h={h} tone={sensorOf(i)} value={v} sub={coordText(coordinates([3, 2])[i])} selected={selected.includes(i)} />)}
  </g>;
}

/** A result array drawn in its own shape: a 1-D array is one row, (3, 1) is one column. */
function ResultGrid({ shape, values, tones, selected, onPick, y0 = 242, name }) {
  const { cols } = gridOf(shape);
  const w = cols === 4 ? 80 : 96, h = 48, gap = 6;
  const x0 = (360 - (cols * w + (cols - 1) * gap)) / 2;
  const coords = shape.length ? coordinates(shape) : [[]];
  return <g>
    <text x="0" y={y0 - 12} className="np-t-b">{name} · {shape.length ? `shape ${shapeText(shape)}` : 'scalar, no axes'}</text>
    {values.map((v, i) => { const p = cellAt(i, cols, x0, y0, w, h, gap); return <Cell key={i} {...p} w={w} h={h} tone={tones[i]} value={v} sub={shape.length ? coordText(coords[i]) : 'no index'}
      selected={i === selected} onPick={values.length > 1 ? () => onPick(i) : undefined} label={`${name} ${shape.length ? coordText(coords[i]) : ''}: ${v}`} />; })}
  </g>;
}

/** Height of a lab drawing whose result grid starts at y = 242. */
const resultHeight = shape => 242 + gridOf(shape).rows * 54 - 6 + 6;

// Section 2: which cells survive a selection.
export function NumpySelectionLab() {
  const [choice, setChoice] = useState('column');
  const [cell, setCell] = useState(0);
  const result = selectionResult(choice);
  const pick = Math.min(cell, result.values.length - 1);
  const choose = id => { setChoice(id); setCell(0); };
  const src = result.source[pick];
  const label = `${result.code} keeps ${result.values.length === 1 ? 'one value' : `${result.values.length} values`} from X, shape ${shapeText(result.shape)}. Result ${shapeText(result.shape) === '()' ? 'value' : coordText(coordinates(result.shape)[pick])} comes from X[${Math.floor(src / 2)}, ${src % 2}] = ${result.values[pick]}.`;
  return <Investigation id="numpy-selection" kicker="Coordinates" title="Which cells survive this selection?">
    <div className="np-lab-body">
      <Drawing W={360} H={resultHeight(result.shape)} label={label} interactive>
        <SensorGrid selected={[src]} />
        <ResultGrid shape={result.shape} values={result.values} tones={result.source.map(sensorOf)} selected={pick} onPick={setCell} name="result" />
      </Drawing>
      <div className="np-controls"><label>Selection<select value={choice} onChange={e => choose(e.target.value)}>{selectionCases.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label></div>
      <p className="np-code"><code>{result.code}</code></p>
      <p className="np-readout" aria-live="polite">{result.why} <strong>Traced:</strong> result {result.shape.length ? coordText(coordinates(result.shape)[pick]) : 'value'} is X[{Math.floor(src / 2)},&nbsp;{src % 2}] = {result.values[pick]} °C.</p>
    </div>
  </Investigation>;
}

// Section 3: does writing through picked change X?
export function NumpyMemoryLab() {
  const [kind, setKind] = useState('view');
  const [index, setIndex] = useState(1);
  const [written, setWritten] = useState(true);
  const state = memoryState(kind, written ? index : null);
  const ids = useNpIds();
  const slotX = k => 12 + k * 56, sw = 54;
  const stripTop = 44, sh = 60, pickTop = 150;
  const pickX = k => (state.shares ? slotX(2 * k) : slotX(k));
  const coords = coordinates([3, 2]);
  const label = `${state.code}. X's buffer holds ${state.original.join(', ')} at byte offsets 0 to 40. ${state.shares
    ? `picked has no buffer of its own: its three cells read X's slots at +0, +16 and +32 bytes, a stride of 16 bytes.`
    : `picked owns a separate three-slot buffer, ${state.picked.join(', ')}, at +0, +8 and +16 bytes.`} ${written ? `After picked[${index}] = 99, ${state.shares ? `X[${index}, 0] is 99 too.` : `X[${index}, 0] is still ${sensorValues[index * 2]}.`}` : 'Nothing has been written yet.'}`;
  return <Investigation id="numpy-memory" kicker="Views and copies" title="Does writing through picked change X?">
    <div className="np-lab-body">
      <Drawing W={360} H={state.shares ? 230 : 292} label={label}>
        <NpDefs ids={ids} />
        <text x="348" y="14" textAnchor="end" className="np-t-b">X&apos;s buffer</text>
        {state.shares && [0, 1].map(k => <g key={k}>
          <text x={slotX(2 * k + 1) + sw / 2} y="14" textAnchor="middle" className="np-t-s">+16 B</text>
          <Arrow ids={ids} d={`M${slotX(2 * k) + sw / 2},${stripTop - 2} Q${slotX(2 * k + 1) + sw / 2},6 ${slotX(2 * k + 2) + sw / 2},${stripTop - 2}`} />
        </g>)}
        {state.original.map((v, k) => <Cell key={k} x={slotX(k)} y={stripTop} w={sw} h={sh} tone={sensorOf(k)} top={coordText(coords[k])} value={v} sub={`+${k * ITEMSIZE} B`} selected={written && state.shares && k === index * 2} />)}
        {state.shares && [0, 1, 2].map(k => <Arrow key={k} ids={ids} d={`M${slotX(2 * k) + sw / 2},${pickTop - 2} L${slotX(2 * k) + sw / 2},${stripTop + sh + 3}`} />)}
        {state.picked.map((v, k) => <Cell key={k} x={pickX(k)} y={pickTop} w={sw} h={state.shares ? 52 : sh} tone="a" top={`[${k}]`} value={v} sub={state.shares ? undefined : `+${state.offsets[k]} B`} selected={written && k === index} />)}
        {!state.shares && [0, 1].map(k => <g key={k}>
          <Arrow ids={ids} d={`M${slotX(k) + sw / 2},${pickTop + sh + 2} Q${slotX(k) + sw},${pickTop + sh + 30} ${slotX(k + 1) + sw / 2},${pickTop + sh + 2}`} />
          <text x={slotX(k) + sw} y={pickTop + sh + 46} textAnchor="middle" className="np-t-s">+8 B</text>
        </g>)}
        {!state.shares && <text x="190" y={pickTop + 36} className="np-t-s">a separate buffer</text>}
        <text x="0" y={state.shares ? pickTop + 74 : pickTop + sh + 76} className="np-t-s">{state.shares ? 'picked: strides (16,), no buffer of its own' : "picked's own buffer: strides (8,)"}</text>
      </Drawing>
      <div className="np-controls">
        <label>Make picked<select value={kind} onChange={e => setKind(e.target.value)}>{memoryCases.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>Write to<select value={index} onChange={e => setIndex(Number(e.target.value))}>{[0, 1, 2].map(k => <option key={k} value={k}>{`picked[${k}]`}</option>)}</select></label>
        <button type="button" aria-pressed={written} onClick={() => setWritten(!written)}>{written ? 'Undo write' : 'Write 99'}</button>
      </div>
      <p className="np-code"><code>{state.code}</code>{written && <><br /><code>{`picked[${index}] = 99`}</code></>}</p>
      <p className="np-readout" aria-live="polite">{written
        ? state.shares ? <>X[{index},&nbsp;0] is now <strong>99</strong>: picked[{index}] is the slot at +{index * 16} B of X&apos;s buffer.</> : <>Only picked&apos;s own buffer changed; X[{index},&nbsp;0] is still <strong>{sensorValues[index * 2]}</strong>.</>
        : 'No write yet: both arrays read 18, 24 and 30.'} {state.shares ? "picked shares X's memory" : "picked does not share X's memory"}: <code>np.shares_memory</code> is {state.shares ? 'True' : 'False'}.</p>
    </div>
  </Investigation>;
}

// Section 4: which operand values reach each output cell.
export function NumpyBroadcastLab() {
  const [choice, setChoice] = useState('time');
  const [cell, setCell] = useState(5);
  const result = broadcastResult(broadcastCases.find(item => item.id === choice));
  const pick = result.valid ? Math.min(cell, result.cells.length - 1) : 0;
  const active = result.valid ? result.cells[pick] : null;
  const choose = id => { setChoice(id); setCell(id === 'outer' ? 3 : 5); };
  return <Investigation id="numpy-broadcast" kicker="Broadcasting" title="Which offset reaches this exact reading?">
    <div className="np-lab-body">
      <BroadcastDrawing result={result} selected={pick} onPick={setCell} toneOf={broadcastTone(result)} />
      <div className="np-controls"><label>Offsets<select value={choice} onChange={e => choose(e.target.value)}>{broadcastCases.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label></div>
      <p className="np-code"><code>{result.code}</code></p>
      <p className="np-readout" aria-live="polite">{result.valid
        ? <><strong>Result {shapeText(result.shape)}.</strong> {result.meaning} Output {coordText(active.coordinate)} reads {result.a[active.aIndex]} from the left operand at {active.aCoordinate.length ? coordText(active.aCoordinate) : 'its only value'} and {result.b[active.bIndex]} from the right operand at {active.bCoordinate.length ? coordText(active.bCoordinate) : 'its only value'}: a stretched axis is always read at coordinate 0.</>
        : <><strong>ValueError: operands could not be broadcast together.</strong> {result.meaning} Insert the intended axis with <code>t[:, None]</code>; do not tile or drop data to force a fit.</>}</p>
    </div>
  </Investigation>;
}

// Section 5: which values contribute to each mean.
export function NumpyReductionLab() {
  const [axis, setAxis] = useState(0);
  const [keepdims, setKeepdims] = useState(false);
  const [cell, setCell] = useState(0);
  const result = reductionResult(axis, keepdims);
  const pick = Math.min(cell, result.values.length - 1);
  const group = result.groups[pick];
  const tones = axis === 0 ? ['a', 'b'] : ['n', 'n', 'n'];
  const label = `X.mean(axis=${axis}, keepdims=${keepdims ? 'True' : 'False'}) has shape ${shapeText(result.shape)}: ${result.values.join(', ')}. The outlined groups are the cells averaged together; result ${pick} averages ${group.map(i => sensorValues[i]).join(', ')}.`;
  const toggle = (name, options, value, set) => <div role="group" aria-label={name}><span className="np-group-label" aria-hidden="true">{name}</span>
    {options.map(([v, text]) => <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => set(v)}><code>{text}</code></button>)}</div>;
  return <Investigation id="numpy-reduction" kicker="Reductions" title="Which values contribute to this mean?">
    <div className="np-lab-body">
      <Drawing W={360} H={resultHeight(result.shape)} label={label} interactive>
        <SensorGrid selected={group} groups={result.groups} activeGroup={pick} />
        <ResultGrid shape={result.shape} values={result.values} tones={tones} selected={pick} onPick={setCell} name="mean" />
      </Drawing>
      <div className="np-controls">
        {toggle('Average over', [[0, 'axis=0'], [1, 'axis=1']], axis, v => { setAxis(v); setCell(0); })}
        {toggle('Reduced axis', [[false, 'keepdims=False'], [true, 'keepdims=True']], keepdims, setKeepdims)}
      </div>
      <p className="np-code"><code>{`X.mean(axis=${axis}, keepdims=${keepdims ? 'True' : 'False'})`}</code></p>
      <p className="np-readout" aria-live="polite">({group.map(i => sensorValues[i]).join(' + ')}) ÷ {group.length} = <strong>{result.values[pick]} °C</strong>. {axis === 0 ? 'Time varies inside each group and the sensor stays fixed, so one mean survives per sensor.' : 'Sensor varies inside each group and the time stays fixed, so one mean survives per time.'} {keepdims ? `The reduced axis stays with length 1: ${shapeText(result.shape)}.` : `The reduced axis is removed: ${shapeText(result.shape)}.`}</p>
    </div>
  </Investigation>;
}
