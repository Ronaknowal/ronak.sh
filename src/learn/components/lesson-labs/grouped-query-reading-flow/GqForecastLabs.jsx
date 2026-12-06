import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, Key, L, Mark, Pick, R, T, heads, ink, modelName, models, num, vec } from './GqShared.jsx';
import { groupedForecast, groupedRollout, linear } from '../../../data/grouped-query-models.js';
import { groupedForecastTrace } from '../../../data/grouped-query-reading-traces.js';
import { groupedMovementPoints as recorded } from '../../../data/grouped-query-reading-fixtures.js';

const assets = '/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/';
const branches = [4, 2, 1], shapes = { 4: 'circle', 2: 'square', 1: 'triangle' };
let pending = null;
const loadModels = () => {
  pending ??= Promise.all(branches.map(async n => {
    const response = await fetch(`${assets}runtime-${n}.json`);
    if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) throw new Error('unavailable');
    return [n, (await response.json()).weights];
  })).then(Object.fromEntries).catch(error => { pending = null; throw error; });
  return pending;
};

/** Loads the three saved models when the lab comes near the screen. */
function WithModels({ id, label, children }) {
  const host = useRef(null), [weights, setWeights] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setFailed(false);
      loadModels().then(value => live && setWeights(value), () => live && setFailed(true));
    }, { rootMargin: '900px' });
    observer.observe(host.current);
    return () => { live = false; observer.disconnect(); };
  }, [attempt]);
  return <div ref={host}><FlowLab id={id} label={label}>
    {weights ? children(weights) : failed
      ? <><FlowReadout>The saved models could not load.</FlowReadout><FlowControls><button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></FlowControls></>
      : <FlowReadout>Loading the three saved models…</FlowReadout>}
  </FlowLab></div>;
}

const ticks = (centre, span) => {
  const step = [0.04, 0.05, 0.1, 0.2, 0.4].find(value => span / value <= 4.1) ?? 0.5, low = centre - span * 0.46, high = centre + span * 0.46;
  const first = Math.ceil(low / step);
  return Array.from({ length: Math.floor(high / step) - first + 1 }, (_, i) => (first + i) * step);
};
/** A square view of the plane, with small y at the top as in the recording. Its size is one of a few fixed spans, so small edits do not rescale it. */
function Plane({ label, centre, span, children }) {
  return <Canvas label={`${label}; y is measured from the top`} height={252}>
    {E => { const S = 190, x0 = (E - S) / 2 + 14, px = v => x0 + (v - centre[0] + span / 2) / span * S, py = v => 20 + (v - centre[1] + span / 2) / span * S; return <g>
      {ticks(centre[0], span).map(v => <g key={`x${v}`}><L plain c="#2b2824" sw={1} p={[[px(v), 20], [px(v), 210]]} /><T x={px(v)} y={225} c={ink.muted}>{num(v, 2)}</T></g>)}
      {ticks(centre[1], span).map(v => <g key={`y${v}`}><L plain c="#2b2824" sw={1} p={[[x0, py(v)], [x0 + S, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
      <R x={x0} y={20} w={190} h={190} c={ink.axis} r={0} sw={1} />
      <T x={x0} y={12} a="start">y, measured from the top</T><T x={x0 + S / 2} y={242}>x</T>
      {children(px, py)}
    </g>; }}
  </Canvas>;
}
const shifted = (n, frame, dx, dy) => recorded.slice(0, n).map((point, i) => (i === frame ? [point[0] + dx, point[1] + dy] : point));

export function NextPointLab() {
  const [n, setN] = useState(32), [frame, setFrame] = useState(23), [move, setMove] = useState([0, 0]);
  const at = Math.min(frame, n - 1);
  return <WithModels id="gqa-next-point" label="Move one observed point and compare three forecasts">{weights => {
    const points = shifted(n, at, move[0], move[1]);
    const next = Object.fromEntries(branches.map(h => [h, groupedForecast(weights[h], points, h).predictions.at(-1)]));
    const centre = recorded[n - 1], marks = [...points, recorded[n], ...Object.values(next)];
    const reach = Math.max(...marks.flat().map((v, i) => Math.abs(v - centre[i % 2])));
    const span = [0.16, 0.24, 0.4, 0.6, 0.9].find(s => s * 0.46 >= reach) ?? 1.4;
    return <>
      <Plane label={`${n} observed hand positions, the next recorded position and three forecasts of it`} centre={centre} span={span}>{(px, py) => <g>
        <L plain c={ink.neutral} sw={1.6} p={points.map(([x, y]) => [px(x), py(y)])} />
        {points.map(([x, y], i) => <Mark key={i} x={px(x)} y={py(y)} c={ink.neutral} size={i === at ? 5 : 1.6} hollow={i === at} />)}
        <Mark x={px(recorded[n][0])} y={py(recorded[n][1])} shape="cross" c={ink.text} size={4.5} />
        {branches.map(h => <Mark key={h} x={px(next[h][0])} y={py(next[h][1])} shape={shapes[h]} c={models[h]} size={4.5} hollow />)}
      </g>}</Plane>
      <FlowControls>
        <FlowSlider name="Observed points" value={n} min={2} max={40} step={1} onChange={setN} />
        <FlowSlider name="Point to move" value={at} min={0} max={n - 1} step={1} onChange={setFrame} />
        {['x', 'y'].map((name, axis) => <FlowSlider key={name} name={axis ? 'Move it in y (plus is down)' : 'Move it in x (plus is right)'} value={move[axis]} min={-0.1} max={0.1} step={0.01} format={value => num(value, 2)} onChange={value => setMove(all => all.map((v, i) => (i === axis ? value : v)))} />)}
      </FlowControls>
      <Key items={[{ name: 'observed path (ring: the point you move)', line: true, c: ink.neutral }, { name: `recorded next point ${vec(recorded[n])}`, shape: 'cross', c: ink.text }, ...branches.map(h => ({ name: `${modelName[h]} forecast ${vec(next[h])}`, shape: shapes[h], c: models[h], hollow: true }))]} />
    </>;
  }}</WithModels>;
}

export function HeadWeightsLab() {
  const [model, setModel] = useState(2), [reader, setReader] = useState(2), [shift, setShift] = useState(0);
  return <WithModels id="gqa-real-head" label="Where does one reader of a saved model look?">{weights => {
    const points = recorded.slice(0, 32), result = groupedForecast(weights[model], points, model, shift);
    const row = result.attention.at(-1)[reader], group = Math.floor(reader / (4 / model)), output = result.heads.at(-1)[reader];
    const best = row.indexOf(Math.max(...row));
    return <>
      <Canvas label={`Weights of reader ${reader} over 32 stored positions, and its six-number output`} max={420} height={166}>
        {E => { const w = (E - 24) / 32; return <g>
          <T x={E} y={12} a="end" c={heads[group]}>stored head {group}</T><T x={24} y={12} a="start">weight</T>
          {[0, 0.5, 1].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[24, 98 - 78 * v], [E, 98 - 78 * v]]} /><T x={20} y={101.6 - 78 * v} a="end" c={ink.muted}>{v}</T></g>)}
          {row.map((value, i) => <R key={i} x={24 + i * w + 0.6} y={98 - 78 * value} w={w - 1.2} h={78 * value} c={heads[group]} fill={heads[group]} r={0} sw={0.4} />)}
          {[0, 10, 20, 31].map(i => <T key={i} x={i === 31 ? E : 24 + (i + 0.5) * w} a={i === 31 ? 'end' : 'middle'} y={117} c={ink.muted}>{i + shift}</T>)}
          <T x={0} y={136} a="start" c={ink.computed}>output of this reader</T>
          <Cells x={0} y={140} w={E / 6} h={20} rows={[output.map(v => num(v, 2))]} c={ink.computed} />
        </g>; }}
      </Canvas>
      <FlowControls>
        <FlowChoice label="Saved model" options={branches.map(h => [h, modelName[h]])} value={model} onChange={setModel} />
        <FlowChoice label="Reader" options={[0, 1, 2, 3].map(h => [h, String(h)])} value={reader} onChange={setReader} />
        <FlowSlider name="Add to every position" value={shift} min={0} max={128} step={1} onChange={setShift} />
      </FlowControls>
      <FlowReadout>This reader gives its largest weight, <strong>{num(row[best])}</strong>, to position {best + shift}.</FlowReadout>
    </>;
  }}</WithModels>;
}

/** The newest row on its way through the saved model, one strip of numbers per stage. */
export function ModelStripsLab() {
  const [model, setModel] = useState(2), [stage, setStage] = useState('1');
  return <WithModels id="gqa-model-strips" label="Follow the newest row through a saved model">{weights => {
    const w = weights[model], points = recorded.slice(0, 32);
    const t = groupedForecastTrace(w, points, model, 0, 0, groupedForecast(w, points, model)), normal = t.normalized.at(-1);
    const rows = [
      ['newest point, scaled', t.scaled.at(-1)], ['first layer: 24 numbers', t.stem.at(-1)], ['normalized', normal],
      ['four queries of 6', linear(normal, w, 'query')], [`${model} new key${model > 1 ? 's' : ''} of 6`, linear(normal, w, 'key')], [`${model} new value${model > 1 ? 's' : ''} of 6`, linear(normal, w, 'value')],
      ['four reads of 6', t.concatenated], ['attention update', t.attentionUpdate], ['first layer + update', t.context],
      ['feedforward: 48 numbers', t.activated], ['feedforward update', t.feedforwardUpdate], ['previous sum + update', t.final], ['forecast (x, y)', t.prediction],
    ];
    const y = i => 16 + i * 33, perGroup = i => (i === 3 || i === 6 ? h => Math.floor(h / (4 / model)) : i === 4 || i === 5 ? h => h : null);
    return <>
      <Canvas label={`The newest row inside the saved ${modelName[model]} model: ${rows.length} strips of numbers from the scaled point to the forecast`} height={y(rows.length) - 14}>
        {E => { const x = (E - 236) / 2, right = values => x + 16 + (values.length === 48 ? 192 : 8 * values.length); return <g>
          {rows.map(([name, values], i) => { const size = values.length === 48 ? 4 : 8, group = perGroup(i); return <g key={i}>
            <T x={x + 16} y={y(i) - 4} a="start" c={group ? ink.text : ink.neutral}>{name}</T>
            {values.map((v, j) => <R key={j} x={x + 16 + j * size} y={y(i)} w={size} h={13} c="#3a3631" sw={0.5} r={0} fill={v >= 0 ? ink.param : heads[0]} o={Math.min(1, 0.04 + Math.abs(v) / 2)} />)}
            {group && Array.from({ length: values.length / 6 }, (_, h) => <R key={h} x={x + 16 + h * 48 + 0.8} y={y(i)} w={46.4} h={13} c={heads[group(h)]} sw={2.2} r={0} />)}
          </g>; })}
          {[0, 1, 6, 7, 8, 9, 10, 11].map(i => <L key={i} p={[[x + 13, y(i) + 9], [x + 5, y(i) + 9], [x + 5, y(i + 1) + 4], [x + 14, y(i + 1) + 4]]} />)}
          {[3, 4, 5].map(i => <L key={`b${i}`} p={[[x + 13, y(2) + 9], [x + 5, y(2) + 9], [x + 5, y(i) + 6], [x + 14, y(i) + 6]]} />)}
          {[3, 4, 5].map(i => <L key={`c${i}`} plain p={[[right(rows[i][1]) + 2, y(i) + 6], [x + 216, y(i) + 6]]} />)}
          <L p={[[x + 216, y(3) + 6], [x + 216, y(6) + 6], [x + 210, y(6) + 6]]} />
          <L c={ink.text} p={[[x + 210, y(1) + 6], [x + 229, y(1) + 6], [x + 229, y(8) + 4], [x + 210, y(8) + 4]]} />
          <L c={ink.text} p={[[x + 210, y(8) + 9], [x + 229, y(8) + 9], [x + 229, y(11) + 6], [x + 210, y(11) + 6]]} />
        </g>; }}
      </Canvas>
      <FlowControls>
        <FlowChoice label="Saved model" options={branches.map(h => [h, modelName[h]])} value={model} onChange={setModel} />
        <Pick label="Print one strip" value={stage} onChange={setStage} options={rows.map(([name], i) => [String(i), name])} />
      </FlowControls>
      <p className="gq-values">{rows[Number(stage)][1].map(v => num(v, 3)).join('  ')}</p>
    </>;
  }}</WithModels>;
}

export function RolloutLab() {
  const [steps, setSteps] = useState(5);
  return <WithModels id="gqa-rollout" label="Feed each forecast back as the next input">{weights => <RolloutView weights={weights} steps={steps} setSteps={setSteps} />}</WithModels>;
}
function RolloutView({ weights, steps, setSteps }) {
  const paths = useMemo(() => Object.fromEntries(branches.map(h => [h, groupedRollout(weights[h], recorded.slice(0, 32), h, 5).rollout])), [weights]);
  const start = recorded[31], seen = recorded.slice(26, 32), future = recorded.slice(31, 32 + steps);
  return <>
    <Plane label={`${steps} generated points from each saved model next to the recorded future`} centre={[0.592, 0.271]} span={0.115}>{(px, py) => { const line = rows => rows.map(([x, y]) => [px(x), py(y)]); return <g>
      <L plain c={ink.neutral} sw={2} p={line(seen)} /><L plain c={ink.muted} sw={1.6} dash="3 4" p={line(future)} />
      {future.slice(1).map(([x, y]) => <Mark key={x} x={px(x)} y={py(y)} shape="cross" c={ink.text} size={3.6} />)}
      {branches.map(h => <g key={h}><L plain c={models[h]} sw={1.8} p={line([start, ...paths[h].slice(0, steps)])} />{paths[h].slice(0, steps).map(([x, y]) => <Mark key={x} x={px(x)} y={py(y)} shape={shapes[h]} c={models[h]} size={3.4} hollow />)}</g>)}
    </g>; }}</Plane>
    <Key items={[{ name: 'last observed points', line: true, c: ink.neutral }, { name: 'recorded future, never an input', shape: 'cross', c: ink.text }, ...branches.map(h => ({ name: `generated by ${modelName[h]}`, shape: shapes[h], c: models[h], hollow: true }))]} />
    <FlowControls><FlowSlider name="Points to generate" value={steps} min={1} max={5} step={1} onChange={setSteps} /></FlowControls>
    <FlowReadout>After {steps} {steps === 1 ? 'point' : 'points'} the distances to the recorded position are {branches.map((h, i) => <span key={h}>{i ? ', ' : ''}{modelName[h]} <strong>{num(Math.hypot(paths[h][steps - 1][0] - recorded[31 + steps][0], paths[h][steps - 1][1] - recorded[31 + steps][1]))}</strong></span>)}.</FlowReadout>
  </>;
}
