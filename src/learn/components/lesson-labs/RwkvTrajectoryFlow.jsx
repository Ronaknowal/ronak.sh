import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import useLessonViewport from './useLessonViewport.js';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { Canvas, Figure, Key, Label, Table, ink } from './RwkvShared.jsx';
import { num } from './rwkv-drawing-specs.js';
import { trajectoryMemoryForward } from '../../data/rwkv-memory-models.js';

const Context = createContext(null);
const url = '/learn-assets/rwkv-linear-attention-models/trajectory-reading-flow-models.json';
const modelNames = { rwkv4: 'RWKV-4 style', positive_kernel: 'Positive kernel' };
const copy = points => points.map(row => [...row]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Loads the four fitted models once, when the first lab that needs them comes near. */
export function RwkvTrajectoryProvider({ children }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (!load) return undefined;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error(`The fitted models could not load (${response.status}).`);
      return response.json();
    }).then(result => { setData(result); setError(''); })
      .catch(reason => { if (reason.name !== 'AbortError') setError(reason.message); });
    return () => controller.abort();
  }, [load, attempt]);
  const retry = () => { setError(''); setAttempt(value => value + 1); };
  return <Context.Provider value={{ data, error, retry, setLoad }}>{children}</Context.Provider>;
}

/** Children receive the data; until then a status line holds the place. */
function WithModels({ children }) {
  const { data, error, retry, setLoad } = useContext(Context);
  const [section, ready] = useLessonViewport();
  useEffect(() => { if (ready) setLoad(true); }, [ready, setLoad]);
  return <div ref={section}>
    {error ? <><p role="alert">{error}</p><FlowControls><button type="button" onClick={retry}>Try again</button></FlowControls></>
      : data ? children(data) : <p role="status">Loading the fitted models…</p>}
  </div>;
}

/** The recorded y is an image coordinate: 0 is the top edge and y grows downwards. */
function PathDrawing({ points, point, onMove, cut, after }) {
  const colour = i => (cut !== undefined && i >= cut ? ink.param : ink.input);
  return <Figure name="trajectory-path">
    <Canvas label={`Hand path of 45 points${cut !== undefined ? `, cut after point ${cut}` : point !== undefined ? `, point ${point + 1} selected` : ''}`} maxWidth={400}>{({ width, fs }) => {
      const left = 0.7 * fs + 18, side = width - left - 12, top = 12;
      const x = v => left + side * v, y = v => top + side * v;
      const drag = (event, index) => {
        const box = event.currentTarget.ownerSVGElement.getBoundingClientRect();
        const scale = width / box.width;
        const clamp = value => Math.max(0, Math.min(1, Number(value.toFixed(3))));
        onMove(index, [clamp(((event.clientX - box.left) * scale - left) / side), clamp(((event.clientY - box.top) * scale - top) / side)]);
      };
      return { height: top + side + 16 + 1.2 * fs, content: <>
        <rect x={left} y={top} width={side} height={side} fill="none" stroke={ink.axis} />
        {[0, 1].map(v => <g key={v}><Label x={left - 14} y={y(v) + (v ? 0 : 0.75) * fs} fs={fs} anchor="end">{v}</Label><Label x={x(v) - (v ? 0.4 * fs : -0.4 * fs)} y={top + side + 14 + 0.85 * fs} fs={fs}>{v}</Label></g>)}
        <Label x={left - 14} y={top + side / 2 + 0.35 * fs} fs={fs} anchor="end">y</Label>
        <Label x={left + side / 2} y={top + side + 14 + 0.85 * fs} fs={fs}>x</Label>
        <polyline points={points.map(p => `${x(p[0])},${y(p[1])}`).join(' ')} fill="none" stroke="#8d877c" />
        {points.map((p, i) => <circle key={i} cx={x(p[0])} cy={y(p[1])} r={i === point ? 7 : 3.5} fill={colour(i)} stroke={i === point ? '#fff' : 'none'} strokeWidth="2.5" />)}
        <circle cx={x(points[0][0])} cy={y(points[0][1])} r="10" fill="none" stroke="#fff" strokeWidth="1.6" />
        <rect x={x(points.at(-1)[0]) - 8} y={y(points.at(-1)[1]) - 8} width="16" height="16" fill="none" stroke="#fff" strokeWidth="1.6" />
        {onMove && points.map((p, i) => <circle key={`d${i}`} className="rwkv-drag-point" cx={x(p[0])} cy={y(p[1])} r="11" fill="transparent"
          onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); onMove(i, points[i]); }}
          onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event, i); }} />)}
      </> };
    }}</Canvas>
    <p className="rwkv-plot-note">x is measured from the left and y from the top, so a larger y is lower. White ring: first point. White square: last point.{point !== undefined && ` White outline: point ${point + 1}.`}</p>
    {after}
  </Figure>;
}

/** Horizontal bars on a fixed 0 to 1 scale. Rows: [name, value, colour]. */
function Bars({ label, rows }) {
  return <Canvas label={label} maxWidth={560}>{({ width, fs }) => {
    const step = 1.75 * fs, left = Math.max(...rows.map(row => row[0].length)) * 0.62 * fs + 0.8 * fs, right = width - 4.2 * fs;
    return { height: rows.length * step + 4, content: rows.map(([name, value, colour = ink.computed], i) => <g key={name}>
      <Label x={0} y={i * step + 1.2 * fs} fs={fs} anchor="start">{name}</Label>
      <rect x={left} y={i * step + 0.4 * fs} width={right - left} height={fs} fill="#1c1b19" />
      <rect x={left} y={i * step + 0.4 * fs} width={(right - left) * value} height={fs} fill={colour} />
      <Label x={width} y={i * step + 1.2 * fs} fs={fs} anchor="end" fill={colour}>{num(value)}</Label>
    </g>) };
  }}</Canvas>;
}

function Fitted({ study, data }) {
  const specimen = row => data.specimens.find(item => item.sourceRow === row);
  const [source, setSource] = useState(20);
  const [kind, setKind] = useState('rwkv4');
  const [seed, setSeed] = useState(17);
  const [points, setPoints] = useState(() => copy(specimen(20).points));
  const [point, setPoint] = useState(15);
  const [cut, setCut] = useState(15);
  const [pin, setPin] = useState(null);
  const label = specimen(source).label;
  const original = specimen(source).points;
  const parameters = data.models[`${kind}:${seed}`];
  const current = useMemo(() => trajectoryMemoryForward(parameters, points, kind), [parameters, points, kind]);
  const split = useMemo(() => (study === 'cut' ? {
    carried: trajectoryMemoryForward(parameters, points, kind, { cut }),
    reset: trajectoryMemoryForward(parameters, points, kind, { cut, reset: true }),
  } : null), [study, parameters, points, kind, cut]);
  const before = useMemo(() => {
    if (study !== 'edit') return 0;
    const base = trajectoryMemoryForward(parameters, original, kind);
    return Math.max(0, ...current.features.slice(0, point).flatMap((row, i) => row.map((v, j) => Math.abs(v - base.features[i][j]))));
  }, [study, parameters, original, kind, current, point]);
  const move = (index, value) => { setPoint(index); setPoints(previous => previous.map((row, i) => (i === index ? value : row))); };
  const probability = result => result.probabilities[label - 1];
  const modelChoices = <><FlowChoice label="Model" value={kind} onChange={setKind} options={Object.entries(modelNames)} /><FlowChoice label="Seed" value={seed} onChange={setSeed} options={[[17, '17'], [41, '41']]} /></>;
  const now = { kind, seed, probabilities: current.probabilities };
  const verdict = <>The model predicts <strong>class {current.predicted}</strong>. It gives class {label}, the label of row {source}, a probability of <strong>{num(probability(current))}</strong>.</>;

  const drawing = study === 'model' || study === 'pin'
    ? <Figure name="class-probabilities"><Bars label="Probability of each of the fifteen classes" rows={current.probabilities.map((p, i) => [`class ${i + 1}`, p])} /></Figure>
    : study === 'cut'
      ? <PathDrawing points={points} cut={cut} after={<>
        <Key items={[{ block: true, colour: ink.input, name: 'before the cut' }, { block: true, colour: ink.param, name: 'after the cut' }]} />
        <p className="rwkv-plot-note">Probability of class {label}, the label of this path:</p>
        <Bars label="Probability of the labelled class without a cut, with carried memory and with reset memory" rows={[['no cut', probability(current)], ['carried', probability(split.carried)], ['reset', probability(split.reset), ink.credit]]} /></>} />
      : <PathDrawing points={points} point={study === 'source' ? undefined : point} onMove={study === 'edit' ? move : undefined} />;
  return <>
    {drawing}
    <FlowControls>
      {study === 'source' && <label className="rwkv-select"><span>Validation path</span><select value={source} onChange={event => { const row = Number(event.target.value); setSource(row); setPoints(copy(specimen(row).points)); }}>
        {data.specimens.map(row => <option key={row.sourceRow} value={row.sourceRow}>row {row.sourceRow}, class {row.label}</option>)}</select></label>}
      {study === 'edit' && <><FlowSlider name="Point" min={1} max={45} step={1} value={point + 1} onChange={v => setPoint(v - 1)} />
        {['x', 'y'].map((axis, i) => <FlowSlider key={axis} name={`Its ${axis}, from the ${axis === 'x' ? 'left' : 'top'}`} min={0} max={1} step={0.001} format={num} value={points[point][i]} onChange={v => move(point, points[point].map((old, j) => (i === j ? v : old)))} />)}</>}
      {(study === 'model' || study === 'pin') && modelChoices}
      {study === 'order' && <><button type="button" onClick={() => setPoints([...points].reverse())}>Reverse the order</button>
        <button type="button" onClick={() => move(point, [1 - points[point][0], points[point][1]])}>Mirror point {point + 1} left–right</button>
        <button type="button" disabled={same(points, original)} onClick={() => setPoints(copy(original))}>Restore the path</button></>}
      {study === 'cut' && <FlowSlider name="Cut after point" value={cut} min={1} max={44} step={1} onChange={setCut} />}
      {study === 'pin' && <><button type="button" disabled={same(pin, now)} onClick={() => setPin(now)}>Pin these probabilities</button><button type="button" disabled={!pin} onClick={() => setPin(null)}>Clear</button></>}
    </FlowControls>
    <FlowReadout>{study === 'cut'
      ? <>Without a cut the model predicts class {current.predicted}. With carried memory it predicts <strong>class {split.carried.predicted}</strong>; with reset memory, <strong>class {split.reset.predicted}</strong>.</>
      : verdict}
      {study === 'edit' && <> {before < 1e-9 ? `The features of the points before point ${point + 1} are unchanged.` : `An edited point lies before point ${point + 1}, so features there have changed too.`}</>}
      {study === 'pin' && <> {pin ? `Pinned: ${modelNames[pin.kind]}, seed ${pin.seed}.` : 'Nothing is pinned yet.'}</>}</FlowReadout>
    {study === 'cut' && <Table caption="First two of the 16 features at every point" headers={['Point', 'Feature 1', 'Feature 2', 'Chunk']} rows={current.features.map((row, i) => [i + 1, num(row[0]), num(row[1]), i < cut ? 'before the cut' : 'after the cut'])} />}
    {study === 'pin' && pin && <Table caption="Probability of every class" headers={['Class', 'Pinned', 'Now']} rows={pin.probabilities.map((p, i) => [i + 1, num(p), num(current.probabilities[i])])} />}
  </>;
}

export function RwkvFittedFlow({ study }) {
  return <FlowLab id={`rwkv-fitted-${study}`} label={`Movement classifier: ${study}`}><WithModels>{data => <Fitted study={study} data={data} />}</WithModels></FlowLab>;
}

const curves = [[1, 'fitting paths', '#83b4e8'], [2, 'validation paths', '#c7a5ee']];
export function RwkvLearningCurves() {
  return <WithModels>{data => <Figure name="learning-curves" caption="All 100 epochs on one loss scale. The dashed line marks the epoch that was kept, where validation loss was lowest.">
    <div className="flow-columns-2">{data.recorded.map(run => <div key={`${run.kind}${run.seed}`}>
      <p className="rwkv-panel-title">{modelNames[run.kind]}, seed {run.seed}: epoch {run.selected_epoch} kept</p>
      <Canvas label={`${modelNames[run.kind]}, seed ${run.seed}: fitting and validation loss over 100 epochs`} maxWidth={420}>{({ width, fs }) => {
        const left = 2.2 * fs, right = width - 1.2 * fs, top = 2 * fs, bottom = top + Math.max(140, 9 * fs);
        const x = epoch => left + (right - left) * (epoch - 1) / 99, y = loss => bottom - (bottom - top) * loss / 3;
        return { height: bottom + 3.3 * fs, content: <>
          <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={ink.axis} /><line x1={left} x2={left} y1={top} y2={bottom} stroke={ink.axis} />
          {[0, 1, 2, 3].map(v => <Label key={v} x={left - 0.5 * fs} y={y(v) + 0.35 * fs} fs={fs} anchor="end">{v}</Label>)}
          {[1, 50, 100].map(v => <Label key={v} x={x(v)} y={bottom + 1.4 * fs} fs={fs}>{v}</Label>)}
          <Label x={0} y={0.9 * fs} fs={fs} anchor="start">loss</Label><Label x={(left + right) / 2} y={bottom + 2.8 * fs} fs={fs}>epoch</Label>
          <line x1={x(run.selected_epoch)} x2={x(run.selected_epoch)} y1={top} y2={bottom} stroke="#e4b752" strokeDasharray="4 4" />
          {curves.map(([c, name, colour]) => <polyline key={name} points={run.history.map(row => `${x(row[0]).toFixed(1)},${y(row[c]).toFixed(1)}`).join(' ')} fill="none" stroke={colour} strokeWidth="2" />)}
        </> };
      }}</Canvas></div>)}</div>
    <Key items={curves.map(([, name, colour]) => ({ name, colour }))} />
  </Figure>}</WithModels>;
}
