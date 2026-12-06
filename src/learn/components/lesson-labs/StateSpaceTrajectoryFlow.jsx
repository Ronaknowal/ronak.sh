import { useMemo, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber as number } from './LessonFlow.jsx';
import { Prose } from '../content';
import StateTable from './StateSpaceTable.jsx';
import { StateTrace, useStateResource, movementLabels } from './StateSpaceLabs.jsx';
import useLessonViewport from './useLessonViewport.js';
import { trajectoryForward } from '../../data/state-space-models.js';
import './state-space-flow.css';

const kinds = [['diagonal', 'Diagonal'], ['selective', 'Selective']];
// Both labs need the same small file of fitted weights; it loads when the section is near.
export function StateTrajectoryFlow() {
  const [observer, ready] = useLessonViewport();
  const resource = useStateResource('trajectory-inference.json', ready, true);
  return <div ref={observer} className="state-trajectory-flow">
    {resource.error && <><p role="alert">{resource.error}</p><FlowControls><button type="button" onClick={resource.retry}>Load the fitted models again</button></FlowControls></>}
    {!resource.data && !resource.error && <p role="status">{ready ? 'Loading the fitted models and fifty recordings…' : 'The fitted models load when you reach them.'}</p>}
    {resource.data && <><PathLab data={resource.data} />
      <Prose>Reverse the order next. The drawn shape stays the same, yet the probabilities change, because the model reads positions in sequence. An edited path has no true label: the class shown for it is the model’s answer, not a fact about the movement.</Prose>
      <Prose>Where does the change enter the first temporal mixer? The next plot uses row 275, a vertical wavy movement that both models classify correctly. It moves one point to the mirrored horizontal position and compares the mixer’s response before and after. The dashed upright line marks the moved point.</Prose>
      <ResponseLab data={resource.data} />
      <Prose>Everything to the left of that line is identical, because the mixer only looks back. The class can still change, because the classifier averages all 45 positions. Mirroring point 15 turns the diagonal model’s answer from vertical wavy (probability 0.476) into vertical zigzag (0.442). Mirroring point 30 instead leaves the answer at vertical wavy.</Prose></>}
  </div>;
}

// One drawing: the path being edited, and what the fitted model makes of it.
function PathDrawing({
  record,
  points,
  selected,
  before,
  after,
  onDrag
}) {
  const drag = useRef(null);
  const px = x => 50 + 260 * x,
    py = y => 50 + 260 * y; // y is measured from the top
  const pointer = event => {
    const svg = event.currentTarget.ownerSVGElement || event.currentTarget;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [(at.x - 50) / 260, (at.y - 50) / 260];
  };
  const line = values => values.map(([x, y]) => `${px(x)},${py(y)}`).join(' ');
  const last = points.at(-1);
  const top = 400;
  return <figure className="state-flow-drawing" data-figure="state-space-fitted-path"><svg viewBox="0 0 360 940" role="img" aria-label={`Recording ${record.id}, ${movementLabels[record.label - 1]}. The path has 45 points, with x measured from the left and y from the top; point ${selected + 1} is at ${number(points[selected][0], 3)}, ${number(points[selected][1], 3)}. The model’s top class is ${movementLabels[after.top - 1]} with probability ${number(after.probabilities[after.top - 1], 3)}.`}
    onPointerMove={event => {
      if (!drag.current) return;
      const at = pointer(event);
      onDrag(at.map((value, axis) => Math.max(0, Math.min(1, value + drag.current[axis]))));
    }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
    <circle cx="20" cy="16" r="6" fill="#f2f2f2" /><text x="34" y="21" fill="#dedede" fontSize="14">start</text>
    <rect x="100" y="11" width="10" height="10" fill="#79c5d8" /><text x="118" y="21" fill="#79c5d8" fontSize="14">end</text>
    <line x1="168" x2="192" y1="16" y2="16" stroke="#9a9a9a" strokeWidth="2" strokeDasharray="5 4" /><text x="200" y="21" fill="#bdbdbd" fontSize="14">recorded path</text>
    <rect x="50" y="50" width="260" height="260" fill="none" stroke="#555" />
    {[0, .5, 1].map(value => <g key={value}><text x={px(value)} y="346" textAnchor="middle" fill="#dedede" fontSize="13">{number(value)}</text><text x="27" y={py(value) + 5} textAnchor="end" fill="#dedede" fontSize="13">{number(value)}</text></g>)}
    <text x="245" y="346" textAnchor="middle" fill="#dedede" fontSize="13">x →</text><text x="27" y={py(.25) + 5} textAnchor="end" fill="#dedede" fontSize="13">y ↓</text>
    <polyline points={line(record.points)} fill="none" stroke="#9a9a9a" strokeWidth="2" strokeDasharray="5 4" />
    <polyline points={line(points)} fill="none" stroke="#79c5d8" strokeWidth="2" />
    <circle cx={px(points[0][0])} cy={py(points[0][1])} r="6" fill="#f2f2f2" stroke="#050505" />
    <rect x={px(last[0]) - 5} y={py(last[1]) - 5} width="10" height="10" fill="#79c5d8" stroke="#050505" />
    <circle cx={px(points[selected][0])} cy={py(points[selected][1])} r="5" fill="#e2b55a" />
    <circle data-ssm-drag-handle="true" cx={px(points[selected][0])} cy={py(points[selected][1])} r="20" fill="transparent" stroke="#f2f2f2" strokeDasharray="3 4" style={{
        touchAction: 'none',
        cursor: 'grab'
      }} onPointerDown={event => {
        const at = pointer(event);
        drag.current = [points[selected][0] - at[0], points[selected][1] - at[1]];
        event.currentTarget.ownerSVGElement.setPointerCapture(event.pointerId);
        event.preventDefault();
      }} />
    <rect x="12" y={top - 33} width="14" height="6" fill="#bdbdbd" /><text x="34" y={top - 25} fill="#bdbdbd" fontSize="14">recorded</text>
    <rect x="120" y={top - 33} width="14" height="6" fill="#baa1e3" /><text x="142" y={top - 25} fill="#baa1e3" fontSize="14">now: class probability</text>
    {movementLabels.map((label, i) => {
      const y = top + 35 * i;
      return <g key={label}><text x="12" y={y + 12} fill={after.top === i + 1 ? '#f2f2f2' : '#bdbdbd'} fontSize="13">{i + 1} {label.replace('horizontal', 'horiz.').replace('anti-clockwise', 'anti-clock.')}</text>
        <rect x="186" y={y - 1} width={120 * before.probabilities[i]} height="6" fill="#bdbdbd" /><rect x="186" y={y + 8} width={120 * after.probabilities[i]} height="6" fill="#baa1e3" />
        <line x1="186" x2="186" y1={y - 3} y2={y + 16} stroke="#777" /><text x="354" y={y + 12} textAnchor="end" fill="#baa1e3" fontSize="13">{after.probabilities[i] < .005 ? '<0.01' : after.probabilities[i].toFixed(2)}</text></g>;
    })}
  </svg></figure>;
}
function PathLab({
  data
}) {
  const [recordId, setRecordId] = useState(7),
    [kind, setKind] = useState('diagonal'),
    [edited, setEdited] = useState(null),
    [selected, setSelected] = useState(22),
    [part, setPart] = useState('point'),
    [table, setTable] = useState('classes');
  const record = data.records.find(row => row.id === recordId),
    points = edited || record.points;
  const before = useMemo(() => trajectoryForward(record.points, data.models[kind], kind), [record, data, kind]);
  const after = useMemo(() => trajectoryForward(points, data.models[kind], kind), [points, data, kind]);
  const move = value => setEdited(points.map((point, i) => i === selected ? value : point));
  const name = movementLabels[record.label - 1];
  return <FlowLab id="ssm-trajectory-path" label="Change a recorded path and watch the class probabilities">
    <PathDrawing record={record} points={points} selected={selected} before={before} after={after} onDrag={move} />
    <FlowControls><FlowChoice label="Change" value={part} onChange={setPart} options={[['point', 'One point'], ['order', 'Order'], ['record', 'Recording']]} />
      {part === 'point' && <><FlowSlider name="Point" value={selected + 1} min={1} max={45} step={1} onChange={value => setSelected(value - 1)} />
        <FlowSlider name="x" value={points[selected][0]} format={value => number(value, 3)} min={0} max={1} step={.001} onChange={value => move([value, points[selected][1]])} />
        <FlowSlider name="y, from the top" value={points[selected][1]} format={value => number(value, 3)} min={0} max={1} step={.001} onChange={value => move([points[selected][0], value])} />
        <button type="button" onClick={() => move([1 - points[selected][0], points[selected][1]])}>Mirror point {selected + 1}</button></>}
      {part === 'order' && <button type="button" onClick={() => setEdited([...points].reverse())}>Reverse the order</button>}
      {part === 'record' && <><label className="state-flow-select"><span>Recording</span><select aria-label="Recording" value={recordId} onChange={event => {
            setRecordId(Number(event.target.value));
            setEdited(null);
          }}>{data.records.map(row => <option key={row.id} value={row.id}>Row {row.id}</option>)}</select></label>
        <FlowChoice label="Model" value={kind} options={kinds} onChange={setKind} /></>}
      <button type="button" disabled={!edited} onClick={() => setEdited(null)}>Reset path</button></FlowControls>
    <FlowReadout>Row {record.id}, {name}: the probability of that class goes from {number(before.probabilities[record.label - 1], 3)} to <strong>{number(after.probabilities[record.label - 1], 3)}</strong>.</FlowReadout>
    <FlowControls><FlowChoice label="Exact values" value={table} onChange={setTable} options={[['classes', 'Classes'], ['points', 'Points']]} /></FlowControls>
    {table === 'classes' ? <StateTable caption="Probability and score of every class" headers={['Class', 'Recorded path', 'Current path', 'Current score']} limit={15} rows={movementLabels.map((label, i) => [`${i + 1}. ${label}`, number(before.probabilities[i], 6), number(after.probabilities[i], 6), number(after.logits[i], 5)])} />
      : <StateTable caption="Every point of the current path" headers={['Point', 'x', 'y']} rows={points.map((point, i) => [i + 1, number(point[0], 5), number(point[1], 5)])} />}
  </FlowLab>;
}
function ResponseLab({
  data
}) {
  const [moved, setMoved] = useState(14),
    [channel, setChannel] = useState(0),
    [kind, setKind] = useState('diagonal');
  const record = data.records.find(row => row.id === 275);
  const [before, after] = useMemo(() => [record.points, record.points.map((point, i) => i === moved ? [1 - point[0], point[1]] : point)].map(points => trajectoryForward(points, data.models[kind], kind)), [record, data, kind, moved]);
  const series = [before, after].map(run => run.traces[0].map(row => row[channel]));
  return <FlowLab id="ssm-trajectory-response" label="Which mixer responses change when one point moves?">
    <StateTrace title={`Row 275, first mixer, channel ${channel}`} series={[{
      label: 'Recorded path',
      color: '#dedede',
      values: series[0]
    }, {
      label: `Point ${moved + 1} mirrored`,
      color: '#baa1e3',
      dashed: true,
      values: series[1]
    }]} yLabel="mixer response" marker={moved} />
    <FlowControls><FlowSlider name="Moved point" value={moved + 1} min={1} max={45} step={1} onChange={value => setMoved(value - 1)} /><FlowSlider name="Channel" value={channel} min={0} max={15} step={1} onChange={setChannel} /><FlowChoice label="Model" value={kind} options={kinds} onChange={setKind} /></FlowControls>
    <FlowReadout>{moved === 0 ? 'Every response can change, because the very first point moved.' : moved === 1 ? 'The response at point 1 is identical.' : `The responses at points 1–${moved} are identical.`} {after.top === before.top
      ? <>The top class stays {movementLabels[before.top - 1]}; its probability goes from {before.probabilities[before.top - 1].toFixed(3)} to <strong>{after.probabilities[after.top - 1].toFixed(3)}</strong>.</>
      : <>The top class changes from {movementLabels[before.top - 1]}, with probability {before.probabilities[before.top - 1].toFixed(3)}, to <strong>{movementLabels[after.top - 1]}</strong>, with probability {after.probabilities[after.top - 1].toFixed(3)}.</>}</FlowReadout>
  </FlowLab>;
}
