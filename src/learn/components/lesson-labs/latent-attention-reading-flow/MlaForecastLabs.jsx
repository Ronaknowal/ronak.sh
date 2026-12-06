import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, Key, L, Mark, Pick, R, T, heads, ink, num, place, vec } from './MlaShared.jsx';
import { MovementPlane } from './MlaMovementPlane.jsx';
import { latentForecast, matvec } from '../../../data/latent-attention-models.js';
import { latentForecastTrace } from '../../../data/latent-attention-reading-traces.js';
import { latentMovementPoints as recorded } from '../../../data/latent-attention-reading-fixtures.js';

let pending = null;
const loadModel = () => {
  pending ??= fetch('/learn-assets/multi-head-latent-attention-mla/runtime.json').then(response => {
    if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) throw new Error('unavailable');
    return response.json();
  }).catch(error => { pending = null; throw error; });
  return pending;
};

/** Loads the saved model when the lab comes near the screen. */
function WithModel({ id, label, children }) {
  const host = useRef(null), [model, setModel] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setFailed(false);
      loadModel().then(value => live && setModel(value), () => live && setFailed(true));
    }, { rootMargin: '900px' });
    observer.observe(host.current);
    return () => { live = false; observer.disconnect(); };
  }, [attempt]);
  return <div ref={host}><FlowLab id={id} label={label}>
    {model ? children(model) : failed
      ? <><FlowReadout>The saved model could not load.</FlowReadout><FlowControls><button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></FlowControls></>
      : <FlowReadout>Loading the saved model…</FlowReadout>}
  </FlowLab></div>;
}
const prefix = recorded.slice(0, 32);
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function NextPointLab() {
  const [n, setN] = useState(32), [frame, setFrame] = useState(23), [move, setMove] = useState([0, 0]), at = Math.min(frame, n - 1);
  return <WithModel id="mla-next-point" label="Move one observed position and watch the forecast">{({ weights }) => {
    const points = recorded.slice(0, n).map((point, i) => (i === at ? [point[0] + move[0], point[1] + move[1]] : point));
    const next = latentForecast(weights, points).predictions.at(-1), before = latentForecast(weights, recorded.slice(0, n)).predictions.at(-1);
    const centre = recorded[n - 1], reach = Math.max(...[...points, recorded[n], next, before].flat().map((v, i) => Math.abs(v - centre[i % 2])));
    const span = [0.1, 0.16, 0.24, 0.4, 0.6, 0.9].find(s => s * 0.46 >= reach) ?? 1.4;
    return <>
      <MovementPlane label={`${n} observed hand positions, the next recorded position and the forecast of it`} centre={centre} span={span}>{(px, py) => <g>
        <L plain c={ink.input} sw={1.6} p={points.map(([x, y]) => [px(x), py(y)])} />
        {points.map(([x, y], i) => <Mark key={i} x={px(x)} y={py(y)} c={ink.input} size={i === at ? 5 : 1.6} hollow={i === at} />)}
        <Mark x={px(recorded[n][0])} y={py(recorded[n][1])} shape="cross" c={ink.text} size={4.5} />
        <Mark x={px(before[0])} y={py(before[1])} shape="diamond" c={ink.muted} size={4.6} hollow />
        <Mark x={px(next[0])} y={py(next[1])} shape="square" c={ink.computed} size={3.6} />
      </g>}</MovementPlane>
      <FlowControls>
        <FlowSlider name="Observed positions" value={n} min={2} max={40} step={1} onChange={setN} />
        <FlowSlider name="Position to move" value={at} min={0} max={n - 1} step={1} onChange={setFrame} />
        {['x', 'y'].map((name, axis) => <FlowSlider key={name} name={axis ? 'Move it in y (plus is down)' : 'Move it in x (plus is right)'} value={move[axis]} min={-0.1} max={0.1} step={0.01} format={value => num(value, 2)} onChange={value => setMove(all => all.map((v, i) => (i === axis ? value : v)))} />)}
      </FlowControls>
      <Key items={[{ name: 'observed positions (ring: the one you move)', line: true, c: ink.input }, { name: `recorded next position ${vec(recorded[n])}`, shape: 'cross', c: ink.text }, { name: `forecast ${vec(next)}`, shape: 'square', c: ink.computed }, { name: `forecast before the move ${vec(before)}`, shape: 'diamond', c: ink.muted, hollow: true }]} />
    </>;
  }}</WithModel>;
}

const rows = [
  ['position, scaled', t => t.scaledInput], ['first layer: 24 numbers', t => t.stem], ['normalized', t => t.attentionInput],
  ['stored c: 8 numbers', t => t.latent], ['stored position key: 2', t => t.keyRotary], ['query latent: 12', t => t.queryNorm.output],
  ['four content queries of 4', t => t.queryContent], ['four position queries of 2', t => t.queryRotary.map(row => row.flat())], ['four reads of 4', t => t.joinedHeads],
  ['attention update', t => t.writtenAttention], ['first layer + update', t => t.attentionResidual], ['feedforward: 48 numbers', t => t.feedforwardActivated],
  ['feedforward update', t => t.feedforwardWritten], ['previous sum + update', t => t.feedforwardResidual], ['forecast (x, y)', t => t.taskOutput],
];
/** One row on its way through the saved model, one strip of numbers per stage. */
export function ModelStripsLab() {
  const [frame, setFrame] = useState(31), [stage, setStage] = useState('3');
  return <WithModel id="mla-strips" label="Follow one observed position through the saved model">{({ weights }) => <Strips weights={weights} frame={frame} setFrame={setFrame} stage={stage} setStage={setStage} />}</WithModel>;
}
function Strips({ weights, frame, setFrame, stage, setStage }) {
  const trace = useMemo(() => latentForecastTrace(weights, prefix), [weights]), values = rows.map(([, pick]) => pick(trace)[frame]);
  const y = i => 16 + i * 33, size = i => (values[i].length === 48 ? 3.75 : 7.5), hue = i => (i === 3 ? ink.computed : i === 4 ? place : null), per = i => ({ 6: 4, 7: 2, 8: 4 }[i]);
  return <>
    <Canvas label={`Observed position ${frame} inside the saved model: ${rows.length} strips of numbers from the scaled position to the forecast`} height={y(rows.length) - 14}>
      {E => { const x = (E - 236) / 2, left = x + 22, end = i => left + size(i) * values[i].length; return <g>
        {rows.map(([name], i) => <g key={name}>
          <T x={left} y={y(i) - 4} a="start" c={hue(i) ?? ink.neutral}>{name}</T>
          {values[i].map((v, j) => <R key={j} x={left + j * size(i)} y={y(i)} w={size(i)} h={13} c="#3a3631" sw={0.5} r={0} fill={v >= 0 ? ink.param : heads[0]} o={Math.min(1, 0.04 + Math.abs(v) / 2)} />)}
          {hue(i) && <R x={left} y={y(i)} w={end(i) - left} h={13} c={hue(i)} sw={3} r={0} />}
          {per(i) && [0, 1, 2, 3].map(h => <R key={h} x={left + h * per(i) * 7.5 + 0.8} y={y(i)} w={per(i) * 7.5 - 1.6} h={13} c={heads[h]} sw={2} r={0} />)}
        </g>)}
        {[0, 1, 8, 9, 10, 11, 12, 13].map(i => <L key={i} p={[[left - 3, y(i) + 9], [x + 12, y(i) + 9], [x + 12, y(i + 1) + 4], [left - 1, y(i + 1) + 4]]} />)}
        {[3, 4, 5].map(i => <L key={`b${i}`} p={[[left - 3, y(2) + 9], [x + 12, y(2) + 9], [x + 12, y(i) + 4], [left - 1, y(i) + 4]]} />)}
        {[6, 7].map(i => <L key={`q${i}`} p={[[left - 3, y(5) + 9], [x + 12, y(5) + 9], [x + 12, y(i) + 6], [left - 1, y(i) + 6]]} />)}
        {[3, 4, 6, 7].map(i => <L key={`c${i}`} plain p={[[end(i) + 2, y(i) + 6], [x + 214, y(i) + 6]]} />)}
        <L p={[[x + 214, y(3) + 6], [x + 214, y(8) + 6], [end(8) + 3, y(8) + 6]]} />
        <L c={ink.text} p={[[end(1) + 2, y(1) + 6], [x + 229, y(1) + 6], [x + 229, y(10) + 4], [end(10) + 3, y(10) + 4]]} />
        <L c={ink.text} p={[[end(10) + 2, y(10) + 9], [x + 229, y(10) + 9], [x + 229, y(13) + 6], [end(13) + 3, y(13) + 6]]} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Observed position" value={frame} min={0} max={31} step={1} onChange={setFrame} />
      <Pick label="Print one strip" value={stage} onChange={setStage} options={rows.map(([name], i) => [String(i), name])} />
    </FlowControls>
    <p className="mla-values">{values[Number(stage)].map(v => num(v, 3)).join('  ')}</p>
  </>;
}

const maps = [['stem', 'first layer'], ['kv_down', 'down-map to c'], ['key_up', 'key maps'], ['value_up', 'value maps'], ['rotary_key', 'position key map'], ['query_down', 'query down-map'], ['query_content', 'content query maps'], ['query_rotary', 'position query maps'], ['output', 'output map'], ['feedforward.0', 'feedforward, first'], ['feedforward.2', 'feedforward, second'], ['forecast', 'forecast map']];
export function LearnedMapLab() {
  const [name, setName] = useState('kv_down'), [row, setRow] = useState(0);
  return <WithModel id="mla-maps" label="Look at the learned numbers of one map">{({ weights }) => {
    const map = weights[`${name}.weight`], bias = weights[`${name}.bias`], on = Math.min(row, map.length - 1), top = Math.max(...map.flat().map(Math.abs));
    return <>
      <Canvas label={`The map has ${map.length} output rows and ${map[0].length} input columns; row ${on + 1} is outlined`} max={300} height={176}>
        {E => { const cell = Math.min((E - 8) / map[0].length, 168 / map.length, 24), x = (E - cell * map[0].length) / 2, y = (176 - cell * map.length) / 2; return <g>
          {map.map((line, i) => line.map((v, j) => <R key={`${i}:${j}`} x={x + j * cell} y={y + i * cell} w={cell} h={cell} c="#2b2824" sw={0.4} r={0} fill={v >= 0 ? ink.param : heads[0]} o={Math.abs(v) / top} />))}
          <R x={x - 1} y={y + on * cell - 1} w={cell * map[0].length + 2} h={cell + 2} c={ink.text} sw={2.4} r={0} />
        </g>; }}
      </Canvas>
      <FlowControls>
        <Pick label="Learned map" value={name} onChange={setName} options={maps} />
        <FlowSlider name="Output row" value={on + 1} min={1} max={map.length} step={1} onChange={value => setRow(value - 1)} />
      </FlowControls>
      <p className="mla-values">{map[on].map(v => num(v, 3)).join('  ')}{bias ? `  plus ${num(bias[on], 3)}` : ''}</p>
    </>;
  }}</WithModel>;
}

export function HeadReadLab() {
  const [head, setHead] = useState(1), [record, setRecord] = useState(31);
  return <WithModel id="mla-head" label="Where does one head of the saved model look?">{({ weights }) => {
    const h = latentForecast(weights, prefix).traces.at(-1)[head];
    return <>
      <Canvas label={`Weights of head ${head} over 32 stored records, with record ${record} outlined, and the four numbers the head writes`} max={420} height={166}>
        {E => { const w = (E - 28) / 32; return <g>
          <T x={E} y={12} a="end">weight</T>
          {[0, 0.05, 0.1].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[28, 98 - 780 * v], [E, 98 - 780 * v]]} /><T x={24} y={101.6 - 780 * v} a="end" c={ink.muted}>{v}</T></g>)}
          {h.weights.map((value, i) => <R key={i} x={28 + i * w + 0.6} y={98 - 780 * value} w={w - 1.2} h={780 * value} c={i === record ? ink.text : heads[head]} fill={i === record ? ink.text : heads[head]} r={0} sw={i === record ? 2 : 0.4} />)}
          {[0, 10, 20, 31].map(i => <T key={i} x={i === 31 ? E : 28 + (i + 0.5) * w} a={i === 31 ? 'end' : 'middle'} y={117} c={ink.muted}>{i}</T>)}
          <T x={0} y={136} a="start" c={heads[head]}>this head writes</T>
          <Cells x={0} y={140} w={E / 4} h={20} rows={[h.output.map(v => num(v, 3))]} c={heads[head]} />
        </g>; }}
      </Canvas>
      <FlowControls>
        <FlowChoice label="Head" options={[0, 1, 2, 3].map(i => [i, String(i)])} value={head} onChange={setHead} />
        <FlowSlider name="Stored record" value={record} min={0} max={31} step={1} onChange={setRecord} />
      </FlowControls>
      <FlowReadout>Record {record}: content match {num(h.contentScores[record])}, position match {num(h.rotaryScores[record])}. Their sum divided by √6 is {num(h.logits[record])}, which becomes the weight <strong>{num(h.weights[record])}</strong>.</FlowReadout>
    </>;
  }}</WithModel>;
}

export function DirectionsLab() {
  const [kept, setKept] = useState(4);
  return <WithModel id="mla-directions" label="Store fewer directions of c">{({ weights, completeBasis }) => {
    const joint = [...weights['key_up.weight'], ...weights['value_up.weight']], strength = completeBasis[0].map((_, j) => matvec(joint, completeBasis.map(row => row[j])).reduce((s, v) => s + v * v, 0));
    const full = latentForecast(weights, prefix).predictions.at(-1), now = latentForecast(weights, prefix, { basis: completeBasis.map(row => row.slice(0, kept)) }).predictions.at(-1), top = strength[0];
    return <>
      <Canvas label={`Eight directions of the stored description with their squared singular values; the first ${kept} are kept`} max={340} height={146}>
        {E => { const w = E / 8; return <g><T x={0} y={12} a="start">squared singular value</T>
          {strength.map((v, i) => { const on = i < kept, h = 78 * v / top; return <g key={i}><T x={(i + 0.5) * w} y={112 - h - 5} c={on ? ink.text : ink.muted}>{v.toFixed(1)}</T><R x={i * w + 3} y={112 - h} w={w - 6} h={h} c={on ? ink.computed : ink.muted} fill={on ? ink.computed : ink.ground} o={on ? 0.6 : 1} dash={on ? undefined : '3 3'} r={0} /><T x={(i + 0.5) * w} y={128} c={ink.muted}>{i + 1}</T></g>; })}
          <T x={E / 2} y={143} c={ink.muted}>direction</T></g>; }}
      </Canvas>
      <FlowControls><FlowSlider name="Directions stored" value={kept} min={1} max={8} step={1} onChange={setKept} /></FlowControls>
      <FlowReadout>The forecast is {vec(now)}, <strong>{num(distance(now, full), 4)}</strong> away from the forecast with the full c. The cache for 32 positions takes {32 * (kept + 2) * 4} bytes.</FlowReadout>
    </>;
  }}</WithModel>;
}

export function ChangedReadLab() {
  const [shift, setShift] = useState(100);
  return <WithModel id="mla-changed-read" label="Which changes leave the forecast alone?">{({ weights }) => {
    const base = latentForecast(weights, prefix).predictions.at(-1), older = latentForecast(weights, prefix.slice(0, 31)).cache;
    const change = [['every position moved', latentForecast(weights, prefix, { shift }).predictions.at(-1), heads[0]], ['only the newest moved', latentForecast(weights, prefix.slice(31), { cache: older, shift }).predictions.at(-1), heads[1]], ['divided by √10', latentForecast(weights, prefix, { wrongScale: true }).predictions.at(-1), ink.param]].map(([name, p, c]) => [name, distance(p, base), c]);
    return <>
      <Canvas label="Distance between the changed forecast and the original one for three changes, on a logarithmic axis" max={420} height={136}>
        {E => { const x = v => (v < 1e-9 ? 8 : 44 + (Math.log10(v) + 6) / 5 * (E - 62)); return <g>
          {change.map(([name, v, c], i) => <g key={name}><T x={0} y={i * 34 + 12} a="start" c={c}>{name}</T><T x={E} y={i * 34 + 12} a="end" c={ink.text}>{v < 1e-9 ? '0' : v.toPrecision(2)}</T>
            <L plain c="#34312c" sw={1} p={[[8, i * 34 + 23], [E - 12, i * 34 + 23]]} /><Mark x={x(v)} y={i * 34 + 23} c={c} size={4.6} /></g>)}
          {[['0', 0], ['10⁻⁵', 1e-5], ['10⁻³', 1e-3], ['0.1', 0.1]].map(([name, v]) => <T key={name} x={x(v)} y={116} c={ink.muted}>{name}</T>)}
          <T x={E / 2} y={132} c={ink.muted}>distance the forecast moves</T>
        </g>; }}
      </Canvas>
      <FlowControls><FlowSlider name="Positions are moved by" value={shift} min={0} max={128} step={1} onChange={setShift} /></FlowControls>
    </>;
  }}</WithModel>;
}
