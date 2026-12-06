import { useEffect, useMemo, useRef, useState } from 'react';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowLab, FlowControls, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { HybridFlowSelect } from './HybridMemoryFlowLabs.jsx';
import {
  HybridFlowDrawing, HybridFlowLabel, HybridFlowWire, HybridFlowMatrix, HybridFlowTable, HybridFlowArray, HybridFlowOperation, HybridCells,
  HybridDotCircuit, HybridResidualDrawing, HybridStateCellCircuit, hybridFlowRoles, number, sub,
} from './HybridMemoryFlowFigures.jsx';
import { hybridStudy } from '../../data/hybrid-jamba-study.js';
import { hybridFlowStroke, hybridFlowContinuation, validateHybridFlowSnapshot } from '../../data/hybrid-memory-flow-models.js';

/* The saved handwriting study. Every investigation owns its inputs and settings; each loads
   its saved model when the reader reaches it, and models are cached by name. */

const base = '/learn-assets/hybrid-ssm-transformer-architectures-jamba/';
const modelCache = new Map();
const sourceById = id => hybridStudy.sources.find(source => source.id === id);
const defaultSource = 2970;
const coordinatesOf = id => structuredClone(sourceById(id).coordinates);
const argmax = values => values.indexOf(Math.max(...values));
const sup = text => text.replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
/** Small differences in scientific notation with a superscript exponent. */
const tiny = value => {
  if (value === 0) return '0';
  if (Math.abs(value) >= 1e-3) return number(value, 4);
  const [mantissa, exponent] = value.toExponential(2).split('e');
  return `${mantissa} × 10${sup(String(Number(exponent)))}`;
};


function useStudyModel(key) {
  const ref = useRef(null);
  const [near, setNear] = useState(false), [resource, setResource] = useState(null), [error, setError] = useState(null), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!('IntersectionObserver' in window) || !ref.current) { setNear(true); return undefined; }
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '600px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    const controller = new AbortController();
    setError(null);
    if (modelCache.has(key)) { setResource({ key, data: modelCache.get(key) }); return () => controller.abort(); }
    fetch(`${base}model-${key}.json`, { signal: controller.signal }).then(response => {
      if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) throw new Error('The saved model response was unavailable.');
      return response.json();
    }).then(candidate => {
      if (controller.signal.aborted) return;
      const data = validateHybridFlowSnapshot(candidate, key);
      modelCache.set(key, data); setResource({ key, data });
    }).catch(problem => { if (!controller.signal.aborted) setError({ key, message: problem.message }); });
    return () => controller.abort();
  }, [key, near, attempt]);
  return { ref, data: resource?.key === key ? resource.data : null, error: error?.key === key ? error.message : null, retry: () => setAttempt(value => value + 1) };
}

function ModelStatus({ model, children }) {
  if (model.error) return <p role="alert" className="hybrid-flow-error">The saved model could not load: {model.error} Your settings are kept. <button type="button" onClick={model.retry}>Retry loading</button></p>;
  if (!model.data) return <p role="status">The saved model loads as you reach this investigation.</p>;
  return children;
}

/* ---------------------------------------------------------------- pen path */

const penX = value => 68 + value * 2.65, penY = value => 346 - value * 2.65;

/** Axis tick labels the point numbers must avoid. */
const ticks = [0, 50, 100].flatMap(value => { const half = 5 * String(value).length + 2; return [[52 - 2 * half, penY(value) - 10, 54, penY(value) + 8], [penX(value) - half, 362, penX(value) + half, 380]]; });
/** Put each point number where it crosses no path segment, no dot and no other number. */
function placeNumbers(points, segments, grid = []) {
  const placed = [];
  const hitsSegment = (box, [a, b]) => {
    for (let t = 0; t <= 1; t += 0.02) {
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      if (x > box.x0 - 3 && x < box.x1 + 3 && y > box.y0 - 3 && y < box.y1 + 3) return true;
    }
    return false;
  };
  return points.map(([px, py], index) => {
    const label = String(index + 1), width = 10 * label.length;
    let best = null;
    for (let step = 0; step < 48; step++) {
      const angle = (step % 16) * Math.PI / 8, distance = [17, 22, 28][Math.floor(step / 16)];
      const cx = px + distance * Math.cos(angle), cy = py - distance * Math.sin(angle);
      const box = { x0: cx - width / 2, x1: cx + width / 2, y0: cy - 8, y1: cy + 8 };
      let cost = 0;
      if (box.x0 < 56 || box.x1 > 412 || box.y0 < 40 || box.y1 > 372) cost += 100;
      for (const [x0, y0, x1, y1] of ticks) if (box.x0 < x1 && box.x1 > x0 && box.y0 < y1 && box.y1 > y0) cost += 10;
      for (const segment of segments) if (hitsSegment(box, segment)) cost += 10;
      for (const segment of grid) if (hitsSegment(box, segment)) cost += 8;
      for (const [qx, qy] of points) if (qx > box.x0 - 8 && qx < box.x1 + 8 && qy > box.y0 - 8 && qy < box.y1 + 8) cost += 10;
      for (const other of placed) if (box.x0 < other.x1 + 3 && box.x1 > other.x0 - 3 && box.y0 < other.y1 + 3 && box.y1 > other.y0 - 3) cost += 10;
      cost += Math.floor(step / 16) * 0.5;
      if (!best || cost < best.cost) best = { cost, box, cx, cy };
    }
    placed.push(best.box);
    return { x: best.cx, y: best.cy + 6, label };
  });
}

export function HybridStrokeDrawing({ coordinates, original = null, boundary = 8, selected = null }) {
  const points = coordinates.map(([x, y]) => [penX(x), penY(y)]);
  const segments = points.slice(1).map((point, index) => [points[index], point]);
  const ghost = original ? original.map(([x, y]) => [penX(x), penY(y)]) : [];
  const grid = [0, 50, 100].flatMap(value => [[[penX(value), 81], [penX(value), 346]], [[68, penY(value)], [333, penY(value)]]]);
  const numbers = placeNumbers(points, [...segments, ...ghost.slice(1).map((point, index) => [ghost[index], point])], grid);
  return <HybridFlowDrawing id="pen-stroke" label="Eight spatially resampled pen positions with labelled x and y axes and direction arrows" width={420} height={400}
    caption={original ? 'Grey dashed: the unedited row. White ring: the point being edited.' : 'Arrows run from point 1 to point 8; y grows upwards, the PenDigits convention. No times or pen lifts are recorded.'}>
    {[0, 50, 100].map(value => <g key={value}>
      <line x1={penX(value)} x2={penX(value)} y1={81} y2={346} stroke="#444" />
      <line x1={68} x2={333} y1={penY(value)} y2={penY(value)} stroke="#444" />
      <HybridFlowLabel x={penX(value)} y={376} anchor="middle">{value}</HybridFlowLabel>
      <HybridFlowLabel x={52} y={penY(value) + 5} anchor="end">{value}</HybridFlowLabel>
    </g>)}
    <HybridFlowLabel x={366} y={376}>x →</HybridFlowLabel>
    <HybridFlowLabel x={10} y={40}>y ↑</HybridFlowLabel>
    {original && <polyline points={ghost.map(point => point.join(',')).join(' ')} fill="none" stroke="#a5a5a5" strokeDasharray="5 4" />}
    {segments.map(([from, to], index) => <HybridFlowWire key={index} role="input" points={[from, to]} dash={index >= boundary - 1 ? '4 5' : undefined} />)}
    {points.map(([x, y], index) => <g key={index}>
      <circle cx={x} cy={y} r={6} fill={hybridFlowRoles.input} />
      {selected === index && <circle cx={x} cy={y} r={12} fill="none" stroke="#eee" />}
    </g>)}
    {numbers.map(({ x, y, label }) => <HybridFlowLabel key={label} x={x} y={y} anchor="middle" color="#eee">{label}</HybridFlowLabel>)}
  </HybridFlowDrawing>;
}

const fitOptions = hybridStudy.fits.filter(fit => fit.pattern !== 'linear').map(fit => [fit.key, `${fit.key} (${fit.parameters} parameters)`]);
const sourceOptions = hybridStudy.sources.map(source => [source.id, `row ${source.id} (digit ${source.label})`]);

export function HybridStudySelectionFlow() {
  const [key, setKey] = useState('MAM-37'), [source, setSource] = useState(defaultSource);
  const model = useStudyModel(key), coordinates = coordinatesOf(source);
  const run = useMemo(() => model.data ? hybridFlowStroke(model.data, coordinates) : null, [model.data, source]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={model.ref}><FlowLab id="hybrid-study-selection" label="Choose a saved model and a validation row">
    <HybridStrokeDrawing coordinates={coordinates} />
    <FlowControls>
      <HybridFlowSelect name="Saved model" value={key} onChange={setKey} options={fitOptions} />
      <HybridFlowSelect name="Validation row" value={source} onChange={value => setSource(Number(value))} options={sourceOptions} />
    </FlowControls>
    <ModelStatus model={model}><FlowReadout>{key} reads these eight points and predicts digit <strong>{run && argmax(run.probabilities)}</strong> with probability {run && number(Math.max(...run.probabilities), 6)}. Row {source} is labelled {sourceById(source).label}.</FlowReadout></ModelStatus>
  </FlowLab></div>;
}

export function HybridStrokeEditFlow() {
  const [coordinates, setCoordinates] = useState(() => coordinatesOf(defaultSource)), [point, setPoint] = useState(3);
  const model = useStudyModel('MAM-37'), original = sourceById(defaultSource);
  const run = useMemo(() => model.data ? hybridFlowStroke(model.data, coordinates) : null, [model.data, coordinates]);
  const edited = coordinates.some((pair, index) => pair.some((value, column) => value !== original.coordinates[index][column]));
  const edit = (column, value) => setCoordinates(current => current.map((pair, index) => pair.map((old, c) => index === point && c === column ? value : old)));
  return <div ref={model.ref}><FlowLab id="hybrid-study-edit" label="Edit one point and run the frozen model again">
    <HybridStrokeDrawing coordinates={coordinates} original={original.coordinates} selected={point} />
    <FlowControls>
      <FlowSlider name="Point to edit" value={point + 1} min={1} max={8} step={1} onChange={value => setPoint(value - 1)} />
      <FlowSlider name="Its x" value={coordinates[point][0]} min={0} max={100} step={1} onChange={value => edit(0, value)} />
      <FlowSlider name="Its y" value={coordinates[point][1]} min={0} max={100} step={1} onChange={value => edit(1, value)} />
      <button type="button" onClick={() => setCoordinates(coordinatesOf(defaultSource))}>Reset to row {defaultSource}</button>
    </FlowControls>
    <ModelStatus model={model}><FlowReadout>Point {point + 1} is at ({coordinates[point].join(', ')}). MAM-37 now predicts digit <strong>{run && argmax(run.probabilities)}</strong>. {edited ? 'An edited shape has no ground-truth label.' : `The unedited row is labelled ${original.label}.`}</FlowReadout></ModelStatus>
  </FlowLab></div>;
}

/* ---------------------------------------------------------------- embedding and layers */

const featureNames = ['x/50 − 1', 'y/50 − 1', 't/7', '(t/7)²'];

export function HybridEmbeddingFlow() {
  const [point, setPoint] = useState(3), [channel, setChannel] = useState(0);
  const model = useStudyModel('MAM-37');
  const run = useMemo(() => model.data ? hybridFlowStroke(model.data, coordinatesOf(defaultSource)) : null, [model.data]);
  const frame = run?.frames[point], weights = model.data?.state['embed.weight'][channel], bias = model.data?.state['embed.bias'][channel];
  return <div ref={model.ref}><FlowLab id="hybrid-study-embedding" label="Trace the four input features through one learned embedding row">
    <ModelStatus model={model}>{frame && <HybridDotCircuit id="embedding-row" label="Four fixed features meet one learned embedding row and its bias" inputs={frame.input} weights={weights} bias={bias} output={frame.layers[0].before[channel]} inputNames={featureNames} outputName={`h${sub(channel)}`} biasName="learned bias" digits={3} explain />}</ModelStatus>
    <FlowControls>
      <FlowSlider name="Point" value={point + 1} min={1} max={8} step={1} onChange={value => setPoint(value - 1)} />
      <FlowSlider name="Embedding coordinate" value={channel} min={0} max={15} step={1} onChange={setChannel} />
    </FlowControls>
    <ModelStatus model={model}><FlowReadout>At point {point + 1} of row {defaultSource}, the features are [{frame && frame.input.map(value => number(value, 4)).join(', ')}] and embedding coordinate {channel} is <strong>{frame && number(frame.layers[0].before[channel], 6)}</strong>. The position tag uses the global index {point}.</FlowReadout></ModelStatus>
  </FlowLab></div>;
}

export function HybridStudyArchitectureDrawing() {
  const pattern = 'MAM', step = 430;
  return <HybridFlowDrawing id="trained-stack" label="The saved small model contains three causal mixers with two residual additions per layer and a final last-position readout" height={1372}
    caption="The MAM pattern: layers 0 and 2 are selective mixers, each with its own H and projected history; layer 1 is attention with its own growing K and V. Every layer has both residual additions and a dense SwiGLU FFN.">
    <HybridFlowLabel x={220} y={26} role="input" anchor="middle">4 features → 16 coordinates</HybridFlowLabel>
    <HybridFlowWire points={[[220, 36], [220, 77]]} />
    {[0, 1, 2].map(layer => {
      const o = layer * step;
      return <g key={layer}>
        <HybridFlowLabel x={10} y={106 + o}>layer {layer}</HybridFlowLabel>
        <HybridFlowOperation x={220} y={100 + o} name="RMSNorm" width={122} />
        <HybridFlowWire points={[[220, 122 + o], [220, 147 + o]]} />
        <HybridFlowOperation x={220} y={170 + o} name={pattern[layer] === 'M' ? 'selective' : 'attention'} width={128} />
        <HybridFlowWire points={[[220, 192 + o], [220, 210 + o]]} />
        <circle cx={220} cy={228 + o} r={17} fill="#080808" stroke={hybridFlowRoles.operation} />
        <HybridFlowLabel x={220} y={234 + o} anchor="middle">+</HybridFlowLabel>
        <HybridFlowWire points={[[220, 65 + o], [110, 65 + o], [110, 228 + o], [202, 228 + o]]} />
        <HybridFlowLabel x={102} y={201 + o} role="input" anchor="end">carry x</HybridFlowLabel>
        <HybridFlowWire points={[[220, 245 + o], [220, 257 + o]]} />
        <HybridFlowOperation x={220} y={280 + o} name="RMSNorm" width={122} />
        <HybridFlowWire points={[[220, 302 + o], [220, 321 + o]]} />
        <HybridFlowOperation x={220} y={344 + o} name="SwiGLU" width={122} />
        <HybridFlowWire points={[[220, 366 + o], [220, 382 + o]]} />
        <circle cx={220} cy={400 + o} r={17} fill="#080808" stroke={hybridFlowRoles.operation} />
        <HybridFlowLabel x={220} y={406 + o} anchor="middle">+</HybridFlowLabel>
        <HybridFlowWire points={[[220, 252 + o], [330, 252 + o], [330, 400 + o], [238, 400 + o]]} />
        <HybridFlowLabel x={338} y={334 + o} role="computed">carry u</HybridFlowLabel>
        {layer < 2 && <HybridFlowWire points={[[220, 418 + o], [220, 507 + o]]} />}
        <rect x={300} y={142 + o} width={135} height={66} fill="none" stroke={hybridFlowRoles.computed} />
        {pattern[layer] === 'M' ? <><HybridFlowLabel x={367} y={168 + o} role="computed" anchor="middle">H 16×4</HybridFlowLabel>
          <HybridFlowLabel x={367} y={196 + o} role="computed" anchor="middle">history 16×2</HybridFlowLabel></>
          : <><HybridFlowLabel x={367} y={168 + o} role="computed" anchor="middle">K, V each</HybridFlowLabel>
            <HybridFlowLabel x={367} y={196 + o} role="computed" anchor="middle">positions×16</HybridFlowLabel></>}
        <HybridFlowWire role="computed" points={[[300, 170 + o], [285, 170 + o]]} />
      </g>;
    })}
    <HybridFlowWire points={[[220, 1278], [220, 1302]]} />
    <HybridFlowLabel x={220} y={1328} anchor="middle">final RMSNorm → 10 readout rows</HybridFlowLabel>
    <HybridFlowLabel x={220} y={1358} role="computed" anchor="middle">10 logits → softmax → probabilities</HybridFlowLabel>
  </HybridFlowDrawing>;
}

export function HybridLayerTraceFlow() {
  const [point, setPoint] = useState(3), [layerIndex, setLayerIndex] = useState(0), [channel, setChannel] = useState(0);
  const model = useStudyModel('MAM-37');
  const run = useMemo(() => model.data ? hybridFlowStroke(model.data, coordinatesOf(defaultSource)) : null, [model.data]);
  const layer = run?.frames[point].layers[layerIndex];
  return <div ref={model.ref}><FlowLab id="hybrid-study-layer" label="Trace one coordinate through both residual additions of a saved layer">
    <ModelStatus model={model}>{layer && <HybridResidualDrawing id="saved-layer-residuals" input={layer.before[channel]} normalized={layer.normalized[channel]} mixer={layer.mixed[channel]} normalizedU={layer.normalizedFfn[channel]} feedForward={layer.ffn[channel]} digits={3} />}</ModelStatus>
    <FlowControls>
      <FlowSlider name="Point" value={point + 1} min={1} max={8} step={1} onChange={value => setPoint(value - 1)} />
      <FlowSlider name="Depth layer" value={layerIndex} min={0} max={2} step={1} onChange={setLayerIndex} />
      <FlowSlider name="Vector coordinate" value={channel} min={0} max={15} step={1} onChange={setChannel} />
    </FlowControls>
    <ModelStatus model={model}><FlowReadout>Layer {layerIndex} of MAM-37 is {layer?.kind === 'M' ? 'a selective state update' : 'causal attention'}. Coordinate {channel} enters at {layer && number(layer.before[channel], 6)}, becomes u = {layer && number(layer.intermediate[channel], 6)} after the first addition and <strong>{layer && number(layer.output[channel], 6)}</strong> after the second. Norm and FFN act on the whole 16-coordinate vector, not on this coordinate alone.</FlowReadout></ModelStatus>
  </FlowLab></div>;
}

export function HybridStateCellFlow() {
  const [point, setPoint] = useState(3), [layerIndex, setLayerIndex] = useState(0), [p, setP] = useState(0), [n, setN] = useState(0);
  const model = useStudyModel('MAM-37');
  const run = useMemo(() => model.data ? hybridFlowStroke(model.data, coordinatesOf(defaultSource)) : null, [model.data]);
  const layer = run?.frames[point].layers[layerIndex], previous = point ? run?.frames[point - 1].layers[layerIndex] : null;
  const rate = model.data ? -Math.exp(model.data.state[`layers.${layerIndex}.mixer.log_rates`][p][n]) : null;
  return <div ref={model.ref}><FlowLab id="hybrid-study-state" label="Inspect one selective state cell of the saved model">
    <ModelStatus model={model}>{layer && <HybridStateCellCircuit id="saved-state-cell" old={previous ? previous.state[p][n] : 0} delta={layer.delta[p]} rate={rate} decay={layer.decay[p][n]} retained={layer.retained[p][n]} u={layer.u[p]} write={layer.write[n]} written={layer.written[p][n]} next={layer.state[p][n]} cell={`${p},${n}`} channel={sub(p)} digits={3} explain={false} />}</ModelStatus>
    <FlowControls>
      <HybridFlowSelect name="Selective layer" value={layerIndex} onChange={value => setLayerIndex(Number(value))} options={[[0, 'layer 0 (M)'], [2, 'layer 2 (M)']]} />
      <FlowSlider name="Channel" value={p} min={0} max={15} step={1} onChange={setP} />
      <FlowSlider name="State coordinate" value={n} min={0} max={3} step={1} onChange={setN} />
      <FlowSlider name="Point" value={point + 1} min={1} max={8} step={1} onChange={value => setPoint(value - 1)} />
    </FlowControls>
    <ModelStatus model={model}><FlowReadout>At global index {point}, H[{p},{n}] of layer {layerIndex} becomes <strong>{layer && number(layer.state[p][n], 6)}</strong>{point ? '' : '; before the first point the old cell is 0'}. The output projection later mixes all sixteen gated channels; one cell is not a classifier decision.</FlowReadout></ModelStatus>
    <ModelStatus model={model}>{layer && <>
      <HybridFlowTable caption={`Channel ${p}: the causal window that produced u, the four cells of its read contraction, and its read and gate`} headings={['quantity', 'value']}
        rows={[['stored t−2', number(layer.window[p][0], 6)], ['stored t−1', number(layer.window[p][1], 6)], ['current projected', number(layer.window[p][2], 6)], ['transformed u', number(layer.u[p], 6)],
          ...layer.state[p].map((value, index) => [`new H[${p},${index}] × C${sub(index)}`, `${number(value, 5)} × ${number(layer.read[index], 5)} = ${number(value * layer.read[index], 5)}`]),
          ['read contraction + D × u', number(layer.value[p], 6)], ['output-gate precursor', number(layer.gate[p], 6)], ['gated value', number(layer.gated[p], 6)]]} />
    </>}</ModelStatus>
  </FlowLab></div>;
}

function HybridAttentionWeightsDrawing({ layer, selected }) {
  const rows = layer.weights.length;
  return <HybridFlowDrawing id="attention-weights" label="The current query's normalized weight on every permitted stored position" height={46 + rows * 40}
    caption="Violet bar length is the attention weight (a full bar is 1). The white outline marks the highlighted stored position.">
    <HybridFlowLabel x={10} y={24}>stored position</HybridFlowLabel>
    {layer.weights.map((weight, index) => {
      const y = 40 + index * 40;
      return <g key={index}>
        {index === selected && <rect x={4} y={y - 4} width={432} height={36} fill="none" stroke="#eee" />}
        <HybridFlowLabel x={20} y={y + 20}>{index}</HybridFlowLabel>
        <rect x={60} y={y + 4} width={Math.max(1, 250 * weight)} height={20} fill={hybridFlowRoles.computed} />
        <HybridFlowLabel x={320} y={y + 20} role="computed">{number(weight, 5)}</HybridFlowLabel>
      </g>;
    })}
  </HybridFlowDrawing>;
}

export function HybridAttentionCellFlow() {
  const [point, setPoint] = useState(3), [position, setPosition] = useState(0), [channel, setChannel] = useState(0);
  const model = useStudyModel('MAM-37');
  const run = useMemo(() => model.data ? hybridFlowStroke(model.data, coordinatesOf(defaultSource)) : null, [model.data]);
  const layer = run?.frames[point].layers[1], selected = Math.min(position, point);
  return <div ref={model.ref}><FlowLab id="hybrid-study-attention" label="Trace the attention layer's scores, weights and one value coordinate">
    <ModelStatus model={model}>{layer && <HybridAttentionWeightsDrawing layer={layer} selected={selected} />}</ModelStatus>
    <FlowControls>
      <FlowSlider name="Query point" value={point + 1} min={1} max={8} step={1} onChange={value => setPoint(value - 1)} />
      <FlowSlider name="Stored position to highlight" value={selected} min={0} max={point} step={1} onChange={setPosition} />
      <FlowSlider name="Vector coordinate" value={channel} min={0} max={15} step={1} onChange={setChannel} />
    </FlowControls>
    <ModelStatus model={model}><FlowReadout>In layer 1 (attention), the query at point {point + 1} can read positions 0 to {point}, itself included. Position {selected} has score {layer && number(layer.scores[selected], 5)} and weight {layer && number(layer.weights[selected], 5)}. Coordinate {channel} of the read is <strong>{layer && number(layer.read[channel], 6)}</strong>.</FlowReadout></ModelStatus>
    <ModelStatus model={model}>{layer && <HybridFlowTable caption={`Every permitted stored position: the full score sums all sixteen query–key products divided by 4; the last two columns follow coordinate ${channel}`} headings={['position', 'key coordinate', 'query coordinate', 'full score', 'weight', 'value coordinate', 'weight × value']} selectedRow={selected}
      rows={layer.keys.map((key, index) => [index, number(key[channel], 5), number(layer.query[channel], 5), number(layer.scores[index], 5), number(layer.weights[index], 5), number(layer.values[index][channel], 5), number(layer.weights[index] * layer.values[index][channel], 5)])} />}</ModelStatus>
  </FlowLab></div>;
}

function softmax(values) {
  const maximum = Math.max(...values), masses = values.map(value => Math.exp(value - maximum)), total = masses.reduce((a, b) => a + b, 0);
  return masses.map(value => value / total);
}

export function HybridProbabilityDrawing({ probabilities, comparison = null, label, id = 'class-probabilities' }) {
  const row = comparison ? 54 : 40;
  return <HybridFlowDrawing id={id} label={label} height={20 + probabilities.length * row}
    caption={comparison ? null : 'Violet bar length is the probability of each digit; a full bar is probability 1.'}>
    {probabilities.map((value, index) => {
      const y = 12 + index * row;
      return <g key={index}>
        <HybridFlowLabel x={12} y={y + 18}>{index}</HybridFlowLabel>
        <rect x={44} y={y + 4} width={Math.max(1, 220 * value)} height={16} fill={hybridFlowRoles.computed} />
        <HybridFlowLabel x={280} y={y + 18} role="computed">{number(value, 6)}</HybridFlowLabel>
        {comparison && <><rect x={44} y={y + 26} width={Math.max(1, 220 * comparison[index])} height={12} fill="none" stroke="#eee" />
          <HybridFlowLabel x={280} y={y + 40} color="#eee">{number(comparison[index], 6)}</HybridFlowLabel></>}
      </g>;
    })}
  </HybridFlowDrawing>;
}

export function HybridClassifierFlow() {
  const [point, setPoint] = useState(7), [digit, setDigit] = useState(1);
  const model = useStudyModel('MAM-37');
  const run = useMemo(() => model.data ? hybridFlowStroke(model.data, coordinatesOf(defaultSource)) : null, [model.data]);
  const frame = run?.frames[point], weights = model.data?.state['classifier.weight'][digit], bias = model.data?.state['classifier.bias'][digit];
  return <div ref={model.ref}><FlowLab id="hybrid-study-classifier" label="Inspect one classifier row and all ten probabilities">
    <ModelStatus model={model}>{frame && <HybridProbabilityDrawing probabilities={softmax(frame.logits)} label="The current class probability vector" />}</ModelStatus>
    <FlowControls>
      <FlowSlider name="Readout point" value={point + 1} min={1} max={8} step={1} onChange={value => setPoint(value - 1)} />
      <FlowSlider name="Classifier row: digit" value={digit} min={0} max={9} step={1} onChange={setDigit} />
    </FlowControls>
    <ModelStatus model={model}><FlowReadout>At point {point + 1}, digit {digit}'s logit is <strong>{frame && number(frame.logits[digit], 6)}</strong>: the sixteen terms below plus the learned bias {bias !== undefined && number(bias, 6)}. All ten logits share one softmax denominator. Readouts before point 8 are diagnostics: training supervised only point 8.</FlowReadout></ModelStatus>
    <ModelStatus model={model}>{frame && <HybridFlowTable caption={`Digit ${digit}'s classifier row meets the final normalized vector, coordinate by coordinate`} headings={['coordinate', 'last layer output', 'final RMSNorm', 'row coefficient', 'coefficient × normalized']}
      rows={frame.normalized.map((value, index) => [index, number(frame.hidden[index], 5), number(value, 5), number(weights[index], 5), number(weights[index] * value, 5)])} />}</ModelStatus>
  </FlowLab></div>;
}

const historyStyles = [{ color: '#eee', dash: null }, { color: '#c5a5e8', dash: '9 4' }, { color: '#79c8e8', dash: '2 4' }, { color: '#e6bb60', dash: '12 4 2 4' }, { color: '#eea782', dash: '5 3' }, { color: '#9ba9d2', dash: '14 5' }];

export function HybridTrainingHistoriesDrawing() {
  const [logarithmic, setLogarithmic] = useState(false);
  const value = row => logarithmic ? Math.log10(row.validation) : row.validation;
  const values = hybridStudy.fits.flatMap(fit => fit.history.map(value));
  const low = logarithmic ? Math.floor(Math.min(...values)) : 0, high = Math.ceil(Math.max(...values));
  const x = epoch => 62 + (epoch - 1) * 366 / 79, y = v => 300 - 260 * (v - low) / (high - low);
  return <FlowLab id="hybrid-study-histories" label="Inspect every saved validation history without smoothing or rerunning the fits">
    <ul className="hybrid-flow-key">{hybridStudy.fits.map((fit, index) => <li key={fit.key}><svg viewBox="0 0 34 14" aria-hidden="true"><line x1="1" x2="33" y1="7" y2="7" stroke={historyStyles[index].color} strokeWidth="2.4" strokeDasharray={historyStyles[index].dash} /></svg><span>{fit.key}, chosen epoch {fit.selected_epoch}</span></li>)}</ul>
    <HybridFlowDrawing id="fit-histories" label="All six measured validation cross-entropy histories and their selected epochs" height={362}
      caption="Hollow dots mark each fit's chosen epoch.">
      <HybridFlowLabel x={10} y={20}>{logarithmic ? 'log₁₀ validation CE ↑' : 'validation CE (nats) ↑'}</HybridFlowLabel>
      {[0, 1, 2, 3, 4].map(index => { const v = low + (high - low) * index / 4; return <g key={index}><line x1={62} x2={428} y1={y(v)} y2={y(v)} stroke="#333" /><HybridFlowLabel x={54} y={y(v) + 5} anchor="end">{number(v, 2)}</HybridFlowLabel></g>; })}
      {[1, 20, 40, 60, 80].map(epoch => <HybridFlowLabel key={epoch} x={x(epoch)} y={324} anchor="middle">{epoch}</HybridFlowLabel>)}
      <HybridFlowLabel x={428} y={354} anchor="end">training epoch →</HybridFlowLabel>
      {hybridStudy.fits.map((fit, index) => {
        const row = fit.history[fit.selected_epoch - 1];
        return <g key={fit.key}>
          <polyline points={fit.history.map(entry => `${x(entry.epoch)},${y(value(entry))}`).join(' ')} fill="none" stroke={historyStyles[index].color} strokeDasharray={historyStyles[index].dash} strokeWidth={1.8} />
          <circle cx={x(row.epoch)} cy={y(value(row))} r={5} fill="#080808" stroke={historyStyles[index].color} strokeWidth={2} />
        </g>;
      })}
    </HybridFlowDrawing>
    <FlowControls><HybridFlowSelect name="Validation axis" value={logarithmic ? 'log' : 'linear'} onChange={choice => setLogarithmic(choice === 'log')} options={[['linear', 'Cross-entropy in nats'], ['log', 'log₁₀ of cross-entropy']]} /></FlowControls>
    <FlowReadout>All six 80-epoch histories are drawn: 480 measured rows. Each hollow dot is that fit's earliest minimum validation cross-entropy; assessment results played no part in choosing it.</FlowReadout>
    <HybridFlowTable caption="All six measured outcomes; both MAM seeds and the linear baseline stay distinct" headings={['fit', 'parameters', 'chosen epoch', 'fit errors / 1000', 'validation errors / 300', 'assessment errors / 3498']}
      rows={hybridStudy.fits.map(fit => [fit.key, fit.parameters, fit.selected_epoch, fit.metrics.fit.errors, fit.metrics.validation.errors, fit.metrics.assessment.errors])} />
  </FlowLab>;
}

/* ---------------------------------------------------------------- request state */

function HybridBankDrawing({ cache, kind, channel, position }) {
  if (kind === 'M') return <HybridFlowDrawing id="prefix-recurrent" label="One channel's carried H row and its two projected history slots" height={170}
    caption={`Channel ${channel}: the four H cells and the two projected inputs carried to the next point.`}>
    <HybridFlowLabel x={10} y={24} role="computed">H row, channel {channel}</HybridFlowLabel>
    <HybridCells x={10} y={36} rows={[cache.state[channel]]} w={104} h={42} digits={4} />
    <HybridFlowLabel x={10} y={112} role="computed">history t−2, t−1</HybridFlowLabel>
    <HybridCells x={10} y={124} rows={[cache.history[channel]]} w={104} h={42} digits={4} />
  </HybridFlowDrawing>;
  const banks = [['K', cache.keys], ['V', cache.values]], rows = cache.keys.length;
  const maximum = Math.max(1e-9, ...cache.keys.flat().map(Math.abs), ...cache.values.flat().map(Math.abs));
  const bankHeight = 40 + rows * 22;
  return <HybridFlowDrawing id="prefix-attention" label="The carried K and V banks: one row per prefix position, sixteen coordinates per row" height={banks.length * bankHeight + 10}
    caption="Each row is one prefix position and each cell one of 16 coordinates. Amber cells are positive and blue cells negative, stronger for larger magnitude; the white outline marks the position listed in the table.">
    {banks.map(([name, bank], b) => <g key={name}>
      <HybridFlowLabel x={10} y={b * bankHeight + 24} role="computed">{name} bank, position ↓ coordinate →</HybridFlowLabel>
      {bank.map((row, r) => <g key={r}>
        <HybridFlowLabel x={26} y={b * bankHeight + 52 + r * 22} anchor="end">{r}</HybridFlowLabel>
        {row.map((value, c) => <rect key={c} x={36 + c * 24} y={b * bankHeight + 36 + r * 22} width={22} height={20} fill={value >= 0 ? '#e6bb60' : '#79c8e8'} fillOpacity={0.15 + 0.85 * Math.abs(value) / maximum} stroke="none" />)}
        {r === position && <rect x={34} y={b * bankHeight + 34 + r * 22} width={386} height={24} fill="none" stroke="#eee" />}
      </g>)}
    </g>)}
  </HybridFlowDrawing>;
}

export function HybridPrefixCacheFlow() {
  const [layerIndex, setLayerIndex] = useState(1), [channel, setChannel] = useState(0), [boundary, setBoundary] = useState(3), [position, setPosition] = useState(0);
  const model = useStudyModel('MAM-37');
  const coordinates = useMemo(() => coordinatesOf(defaultSource), []);
  const result = useMemo(() => model.data ? hybridFlowContinuation(model.data, coordinates, boundary, {}, null) : null, [model.data, coordinates, boundary]);
  const kind = 'MAM'[layerIndex], cache = result?.prefixCache[layerIndex], row = Math.min(position, Math.max(0, boundary - 1));
  return <div ref={model.ref}><FlowLab id="hybrid-study-cache" label="Inspect the carried prefix of each layer before any damage">
    <ModelStatus model={model}>{cache ? <HybridBankDrawing cache={cache} kind={kind} channel={channel} position={row} /> : result && <p>With an empty prefix no cache value has been written yet.</p>}</ModelStatus>
    <FlowControls>
      <FlowSlider name="Cache layer" value={layerIndex} min={0} max={2} step={1} onChange={setLayerIndex} />
      {kind === 'M' ? <FlowSlider name="Channel" value={channel} min={0} max={15} step={1} onChange={setChannel} />
        : <FlowSlider name="Prefix position to list" value={row} min={0} max={Math.max(0, boundary - 1)} step={1} onChange={setPosition} />}
      <FlowSlider name="Prefix boundary (points)" value={boundary} min={0} max={8} step={1} onChange={setBoundary} />
    </FlowControls>
    <FlowReadout>Layer {layerIndex} ({kind === 'M' ? 'selective' : 'attention'}) carries the prefix of the first {boundary} {boundary === 1 ? 'point' : 'points'}. {kind === 'M' ? 'Its allocation is the same at every boundary: H and two history slots for all sixteen channels.' : `Its K and V banks have one row per processed point: ${boundary} ${boundary === 1 ? 'row' : 'rows'} each.`} These are input-specific representations, not model weights.</FlowReadout>
    <ModelStatus model={model}>{cache && kind === 'A' && <HybridFlowTable caption={`Prefix position ${row}: its stored key and value`} headings={['coordinate', 'key', 'value']}
      rows={cache.keys[row].map((value, index) => [index, number(value, 6), number(cache.values[row][index], 6)])} />}</ModelStatus>
  </FlowLab></div>;
}

const noFaults = { recurrent: false, history: false, kv: false, position: false, donor: false };
const faultNames = [['recurrent', 'Clear H and history'], ['history', 'Clear history only'], ['kv', 'Clear K/V only'], ['position', 'Restart position at 0'], ['donor', 'Borrow another prefix']];

export function HybridContinuationFlow() {
  const [boundary, setBoundary] = useState(3), [faults, setFaults] = useState(noFaults);
  const model = useStudyModel('MAM-37');
  const coordinates = useMemo(() => coordinatesOf(defaultSource), []);
  const donor = hybridStudy.sources.find(source => source.id !== defaultSource);
  const result = useMemo(() => model.data ? hybridFlowContinuation(model.data, coordinates, boundary, faults, donor.coordinates) : null, [model.data, coordinates, boundary, faults, donor]);
  const active = faultNames.filter(([field]) => faults[field]).map(([, name]) => name);
  return <div ref={model.ref}><FlowLab id="hybrid-study-continuation" label="Stop after a boundary, change what the cloned prefix carries, and resume">
    <ModelStatus model={model}>{result && <HybridProbabilityDrawing id="branch-probabilities" probabilities={result.full.probabilities} comparison={result.probabilities} label="The uninterrupted and current branch probability vectors" />}</ModelStatus>
    <FlowControls>
      <FlowSlider name="Boundary after this many points" value={boundary} min={0} max={8} step={1} onChange={setBoundary} />
      {faultNames.map(([field, name]) => <label key={field} className="hybrid-flow-checkbox"><input type="checkbox" checked={faults[field]} onChange={event => setFaults(current => ({ ...current, [field]: event.target.checked }))} /><span>{name}</span></label>)}
      <button type="button" onClick={() => { setBoundary(3); setFaults(noFaults); }}>Reset</button>
    </FlowControls>
    <ModelStatus model={model}><FlowReadout>{result && <>Uninterrupted class {result.fullPrediction}; branch class <strong>{result.prediction}</strong>. The largest logit difference over every point and class is <strong>{tiny(result.difference)}</strong>. {active.length ? `Applied together: ${active.join('; ')}.` : 'No fault is applied: the branch carries the complete prefix.'} {boundary === 0 || boundary === 8 ? 'At this boundary the prefix or the remaining suffix is empty, so no carried-state fault can change an output.' : ''}</>}</FlowReadout></ModelStatus>
    <ModelStatus model={model}>{result && <HybridFlowTable caption="Largest logit change at each point; points before the boundary were produced before any fault" headings={['point', 'global index', 'largest logit change']}
      rows={result.positionDifferences.map((value, index) => [index + 1, index, tiny(value)])} />}</ModelStatus>
  </FlowLab></div>;
}


export function HybridFlowProgram({ file }) {
  return <RemoteCodeBlock source={base + file} filename={file} language="python" title={`Complete ${file}`} />;
}

export function HybridFlowDownloads() {
  const files = ['hybrid_mechanisms.py', 'stroke_models.py', 'inspect_stroke.py', 'hybrid_cache_tools.py', 'deployment_example.py', 'pendigits.tra', 'pendigits.tes', 'pendigits.names', 'stroke-fits.npz', 'stroke-results.json', 'data-provenance.md'];
  return <ul className="hybrid-flow-downloads">{files.map(file => <li key={file}><a href={base + file} download>{file}</a></li>)}</ul>;
}
