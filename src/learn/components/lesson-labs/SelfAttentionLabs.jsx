import { useEffect, useMemo, useState } from 'react';
import useLessonViewport from './useLessonViewport.js';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { attentionRead, attentionTrajectory, multiHeadRead, mixtures, attentionStorage } from '../../data/self-attention-models.js';
import { Drawing, Grid, num, vec, big } from './SelfAttentionShared.jsx';
import { example, ProjectionDrawing, MatchingDrawing, NormalizationDrawing, ValuePlane, WorkedDrawing, LegalDrawing, PaddingDrawing, HeadDrawing, SplitDrawing, PipelineDrawing, PermutationDrawing, RankDrawing, CurveDrawing, GradientDrawing, CopyDrawing, StorageDrawing, BlocksDrawing, ContributionsDrawing, MovementDrawing, ClassDrawing } from './SelfAttentionFlowFigures.jsx';

const head = attentionRead([1, 0], example.keys, example.values);
const figures = {
  roles: ProjectionDrawing,
  compare: MatchingDrawing,
  normalize: NormalizationDrawing,
  values: () => <ValuePlane output={head.output} weights={head.weights} />,
  worked: WorkedDrawing,
  causal: () => {
    const read = attentionRead([0, 1], example.keys, example.values, { allowed: [true, true, false] });
    return <LegalDrawing weights={read.weights} />;
  },
  padding: PaddingDrawing,
  heads: SelfAttentionHeads,
  split: SplitDrawing,
  pipeline: PipelineDrawing,
  permutation: PermutationDrawing,
  gradient: GradientDrawing,
  rank: RankDrawing,
  entropy: () => <CurveDrawing kind="entropy" />,
  copy: CopyDrawing,
  blocks: BlocksDrawing,
  storage: SelfAttentionStorage,
};
export function SelfAttentionFigure({ kind }) {
  const Figure = figures[kind];
  return <Figure />;
}

export function SelfAttentionMessageLab() {
  const [queryY, setQueryY] = useState(0), [keyY, setKeyY] = useState(0), [valueY, setValueY] = useState(1);
  const keys = [[1, keyY], [0, 1], [1, 1]], values = [[2, 0], [0, 2], [1, valueY]], query = [1, queryY], result = attentionRead(query, keys, values);
  return <FlowLab id="self-attention-message" label="Separate matching from message content">
    <MatchingDrawing query={query} keys={keys} weights={result.weights} />
    <FlowControls><FlowSlider name="A's query, coordinate 2" value={queryY} min={-2} max={2} step={.5} onChange={setQueryY} /><FlowSlider name="A's key, coordinate 2" value={keyY} min={-2} max={2} step={.5} onChange={setKeyY} /></FlowControls>
    <FlowReadout>A's weights are {vec(result.weights)} and its mixture is <strong>{vec(result.output)}</strong>.</FlowReadout>
    <ValuePlane values={values} output={result.output} weights={result.weights} low={-2} high={3} unit={42} />
    <FlowControls><FlowSlider name="C's value, coordinate 2" value={valueY} min={-2} max={3} step={.5} onChange={setValueY} /></FlowControls>
  </FlowLab>;
}

export function SelfAttentionMaskLab() {
  const [future, setFuture] = useState(false), [value, setValue] = useState(-2), allowed = [true, true, false, future],
    values = [[1, 0], [0, 2], [3, 1], [value, 3]], result = attentionRead([0, 1], [[1, 0], [0, 1], [1, 1], [.5, -1]], values, { allowed });
  return <FlowLab id="self-attention-mask" label="A future donor matters only through an open edge">
    <LegalDrawing id="future-edge" donors={['A', 'B', 'C', 'D']} allowed={allowed} values={values} weights={result.weights} output={result.output} />
    <FlowControls><FlowChoice label="Edge from future D to B" value={future} onChange={setFuture} options={[[false, 'Blocked'], [true, 'Open']]} /><FlowSlider name="D's value, coordinate 1" value={value} min={-4} max={4} step={1} onChange={setValue} /></FlowControls>
    <FlowReadout>B outputs <strong>{vec(result.output)}</strong>. {future ? 'The open edge lets the future change B.' : 'While the edge is blocked, D can change without changing B.'}</FlowReadout>
  </FlowLab>;
}

export function SelfAttentionCachedLab() {
  const [position, setPosition] = useState(2), allowed = [0, 1, 2].map(p => p <= position), result = attentionRead([1, 1], example.keys, example.values, { allowed });
  return <FlowLab id="self-attention-cache" label="The query's position decides which cached keys it may read">
    <LegalDrawing id="cached-keys" donors={['0', '1', '2']} receiver={String(position)} allowed={allowed} values={example.values} weights={result.weights} output={result.output} />
    <FlowControls><FlowSlider name="Position of the query" min={0} max={2} step={1} value={position} onChange={setPosition} /></FlowControls>
    <FlowReadout>The query [1, 1] at position {position} reads {position + 1} cached {position ? 'keys' : 'key'} and outputs <strong>{vec(result.output)}</strong>.</FlowReadout>
  </FlowLab>;
}

function SelfAttentionHeads() {
  const [coordinate, setCoordinate] = useState(1), [zero, setZero] = useState(false), identity = [[1, 0], [0, 1]], inputs = [[coordinate, 0], [0, 1]],
    map = zero ? [[0, 0], [0, 0]] : identity, maps = { query: identity, key: identity, value: map, output: identity },
    one = multiHeadRead(inputs, maps, 1), two = multiHeadRead(inputs, maps, 2);
  return <FlowLab id="self-attention-heads" label="Two heads mix separately before their results are joined">
    <HeadDrawing one={one} two={two} inputs={inputs} map={map} />
    <FlowControls><FlowSlider name="Input A, coordinate 1" value={coordinate} min={-2} max={2} step={.5} onChange={setCoordinate} /><FlowChoice label="Value map" value={zero} onChange={setZero} options={[[false, 'Identity'], [true, 'Zero']]} /></FlowControls>
    <FlowReadout>For A, one head outputs <strong>{vec(one.output[0])}</strong> and two heads output <strong>{vec(two.output[0])}</strong>. Both versions have sixteen learned numbers.</FlowReadout>
  </FlowLab>;
}

export function SelfAttentionSensitivityLab() {
  const [raw, setRaw] = useState(2), [dimension, setDimension] = useState(4), [temperature, setTemperature] = useState(1),
    gap = raw / Math.sqrt(dimension) / temperature, p = 1 / (1 + Math.exp(-gap));
  return <FlowLab id="self-attention-sensitivity" label="Key width and temperature change how concentrated the weights are">
    <div className="sa-pair"><CurveDrawing kind="probability" gap={gap} /><CurveDrawing kind="derivative" gap={gap} /></div>
    <FlowControls><FlowSlider name="Raw score gap" value={raw} min={-8} max={8} onChange={setRaw} /><FlowSlider name="Key width per head" value={dimension} min={1} max={64} step={1} onChange={setDimension} /><FlowSlider name="Temperature T" value={temperature} min={.25} max={4} onChange={setTemperature} /></FlowControls>
    <FlowReadout>The scaled gap <strong>{num(gap, 3)}</strong> gives the first donor probability {num(p, 4)}; the slope there is {num(p * (1 - p), 4)}. {Math.abs(gap) > 8 ? 'This gap lies beyond the drawn range.' : 'White rings mark it on both curves.'}</FlowReadout>
  </FlowLab>;
}

export function SelfAttentionOffsetLab() {
  const [offset, setOffset] = useState(0), result = attentionRead([1, 0], example.keys, example.values, { offset }), maximum = Math.max(...result.scores), differences = result.scores.map(s => s - maximum);
  return <FlowLab id="self-attention-offset" label="A common score offset cancels">
    <Drawing id="stable-softmax" label="Scores, scores minus their maximum, exponentials and weights for donors A, B and C" height={128}>
      <Grid x={104} y={22} cw={78} ch={25} plain columns={['A', 'B', 'C']} rows={['score', 'minus max', 'exponential', 'weight']} values={[result.scores, differences, differences.map(Math.exp), result.weights]} />
    </Drawing>
    <FlowControls><FlowSlider name="Added to every score" min={0} max={1000} step={10} value={offset} onChange={setOffset} /></FlowControls>
    <FlowReadout>Every score moved by {offset}; the mixture is still <strong>{vec(result.output)}</strong>. {offset > 709 ? 'Taking exponentials of these scores directly would overflow.' : 'The last three rows do not change.'}</FlowReadout>
  </FlowLab>;
}

export function SelfAttentionMixtureLab() {
  const [first, setFirst] = useState(0), [third, setThird] = useState(4), values = [first, 2, third], result = mixtures([.6, .3, .1], [.2, .3, .5], values);
  return <FlowLab id="self-attention-mixtures" label="Different weights can give the same mixture">
    <ContributionsDrawing result={result} values={values} />
    <FlowControls><FlowSlider name="Value of donor 1" min={-6} max={6} value={first} step={.5} onChange={setFirst} /><FlowSlider name="Value of donor 3" min={-6} max={6} value={third} step={.5} onChange={setThird} /></FlowControls>
    <FlowReadout>Row A outputs <strong>{num(result.outputA)}</strong> and row B outputs <strong>{num(result.outputB)}</strong>, a difference of {num(result.outputB - result.outputA)}.</FlowReadout>
  </FlowLab>;
}

function SelfAttentionStorage() {
  const [length, setLength] = useState(2048), [heads, setHeads] = useState(16), result = attentionStorage({ length, heads }), mib = bytes => `${num(bytes / 2 ** 20, 2)} MiB`;
  return <FlowLab id="self-attention-storage" label="Attention weights and the cache grow differently with length">
    <StorageDrawing length={length} heads={heads} matrix={mib(result.matrixBytes)} cache={mib(result.cacheBytes)} />
    <FlowControls><FlowSlider name="Sequence length" min={64} max={8192} step={64} value={length} onChange={setLength} /><FlowChoice label="Heads, total width 1024" options={[[4, '4'], [8, '8'], [16, '16']]} value={heads} onChange={setHeads} /></FlowControls>
    <FlowReadout>One layer's weights take <strong>{mib(result.matrixBytes)}</strong>; the cache of twelve layers takes <strong>{mib(result.cacheBytes)}</strong>. The learned maps need {big(result.projectionMACs)} multiply-adds, the pairwise products {big(result.pairMACs)}.</FlowReadout>
  </FlowLab>;
}

const classText = result => <>The model chooses class <strong>{result.predicted}</strong>: {num(result.probabilities[4] * 100, 2)}% for clockwise arc (class 5) and {num(result.probabilities[3] * 100, 2)}% for anticlockwise arc (class 4).</>;
const largestChange = (a, b) => Math.max(...a.logits.map((v, i) => Math.abs(v - b.logits[i])));
const changeText = change => change < 1e-4 ? 'No class score moves by more than 0.0001.' : `The largest change in a class score is ${num(change, 4)}.`;

function MovementHeads({ points, result, reader }) {
  return <div className="sa-pair">{[0, 1].map(h => <MovementDrawing key={h} head={h} points={points} reader={reader} weights={result.heads[h][reader].weights} />)}</div>;
}
function EditLab({ data, recorded }) {
  const [selected, setSelected] = useState(22), [points, setPoints] = useState(() => data.points.map(p => [...p])),
    result = useMemo(() => attentionTrajectory(data.state_dict, points), [data, points]);
  const move = (axis, v) => setPoints(points.map((p, i) => i === selected ? p.map((c, j) => j === axis ? v : c) : p));
  return <FlowLab id="self-attention-trajectory-edit" label="Move one recorded point">
    <FlowControls><FlowSlider name="Point number" min={1} max={45} step={1} value={selected + 1} onChange={v => setSelected(v - 1)} /></FlowControls>
    <MovementHeads points={points} result={result} reader={selected} />
    <FlowControls><FlowSlider name={`x of point ${selected + 1}`} min={.34} max={.7} step={.01} value={points[selected][0]} format={v => num(v, 3)} onChange={v => move(0, v)} /><FlowSlider name={`y of point ${selected + 1}`} min={.2} max={.36} step={.01} value={points[selected][1]} format={v => num(v, 3)} onChange={v => move(1, v)} />
      <button type="button" onClick={() => setPoints(data.points.map(p => [...p]))}>Recorded path</button></FlowControls>
    <FlowReadout>{classText(result)} {changeText(largestChange(result, recorded))}</FlowReadout>
  </FlowLab>;
}
function OrderLab({ data, recorded }) {
  const [reverse, setReverse] = useState(false), points = useMemo(() => reverse ? [...data.points].reverse() : data.points, [data, reverse]),
    result = useMemo(() => attentionTrajectory(data.state_dict, points), [data, points]);
  return <FlowLab id="self-attention-trajectory-order" label="Reverse the order of the same points">
    <MovementHeads points={points} result={result} reader={reverse ? 4 : 40} />
    <FlowControls><FlowChoice label="Visit order" value={reverse} onChange={setReverse} options={[[false, 'As recorded'], [true, 'Reversed']]} /></FlowControls>
    <FlowReadout>{classText(result)} {changeText(largestChange(result, recorded))}</FlowReadout>
  </FlowLab>;
}
function PaddingLab({ data, recorded }) {
  const [padding, setPadding] = useState(5), [maskKeys, setMaskKeys] = useState(false), [maskPool, setMaskPool] = useState(false),
    result = useMemo(() => {
      const points = [...data.points, ...Array.from({ length: padding }, () => [.75, .75])];
      return attentionTrajectory(data.state_dict, points, points.map((_, i) => i < 45), maskKeys, maskPool);
    }, [data, padding, maskKeys, maskPool]);
  return <FlowLab id="self-attention-trajectory-padding" label="Exclude dummy points from keys and from the mean">
    <ClassDrawing probabilities={result.probabilities} reference={recorded.probabilities} />
    <FlowControls><FlowSlider name="Dummy points at (0.75, 0.75)" min={0} max={5} step={1} value={padding} onChange={setPadding} /><FlowChoice label="Dummy keys" value={maskKeys} onChange={setMaskKeys} options={[[false, 'Include'], [true, 'Exclude']]} /><FlowChoice label="Dummy outputs in the mean" value={maskPool} onChange={setMaskPool} options={[[false, 'Include'], [true, 'Exclude']]} /></FlowControls>
    <FlowReadout>{classText(result)} {changeText(largestChange(result, recorded))}</FlowReadout>
  </FlowLab>;
}

let modelRequest = null;
function loadModel() {
  modelRequest ||= fetch('/learn-assets/self-attention-multi-head-attention/trajectory-model.json').then(r => {
    if (!r.ok) throw new Error(`The recorded movement did not load (${r.status}).`);
    return r.json();
  }).catch(error => { modelRequest = null; throw error; });
  return modelRequest;
}
function TrajectoryModel({ Lab }) {
  const [data, setData] = useState(null), [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    loadModel().then(value => live && setData(value)).catch(e => live && setError(e.message));
    return () => { live = false; };
  }, [attempt]);
  const recorded = useMemo(() => data && attentionTrajectory(data.state_dict, data.points), [data]);
  if (error) return <p role="alert">{error} <button type="button" onClick={() => { setError(''); setAttempt(attempt + 1); }}>Try again</button></p>;
  return data ? <Lab data={data} recorded={recorded} /> : <p role="status">Loading the recorded movement…</p>;
}
const trajectoryLabs = { edit: EditLab, order: OrderLab, padding: PaddingLab };
export function SelfAttentionTrajectoryLab({ kind = 'edit' }) {
  const [ref, ready] = useLessonViewport();
  return <div ref={ref} id={kind === 'edit' ? 'self-attention-trajectory' : undefined}>{ready && <TrajectoryModel Lab={trajectoryLabs[kind]} />}</div>;
}

export function SelfAttentionProgram() {
  return <RemoteCodeBlock source="/learn-code/self-attention-multi-head-attention/trajectory_attention.py" language="python" filename="trajectory_attention.py" title="Data, models, training and checks" />;
}
