import { useEffect, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, Key, L, Mark, Pick, R, T, Table, ink, models, modelName, num, vec } from './SlShared.jsx';
import { forecastTrajectory } from '../../../data/sparse-attention-models.js';
import { sparseForecastTrace } from '../../../data/sparse-attention-reading-traces.js';
import data from '../../../data/sparse-attention-reading-data.json';

const recorded = data.points, modes = ['dense', 'window', 'kernel'], shapes = { dense: 'circle', window: 'square', kernel: 'triangle' };
let pending = null;
const loadModels = () => {
  pending ??= Promise.all(modes.map(async mode => {
    const response = await fetch(`/learn-assets/sparse-linear-attention-variants/${mode}-forecast.json`);
    if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) throw new Error('unavailable');
    return [mode, (await response.json()).weights];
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
  const step = [0.02, 0.04, 0.05, 0.1, 0.2, 0.4].find(value => span / value <= 4.1) ?? 0.5, low = centre - span * 0.46, high = centre + span * 0.46;
  const first = Math.ceil(low / step);
  return Array.from({ length: Math.floor(high / step) - first + 1 }, (_, i) => (first + i) * step);
};
const unit = v => Math.min(1, Math.max(0, v));

/** The end of the path close up, with equal units on both axes and small y at the top, as in the recording. The inset shows the whole frame. */
export function ForecastLab() {
  const [n, setN] = useState(32), [frame, setFrame] = useState(29), [move, setMove] = useState([0, 0]);
  const at = Math.min(frame, n - 1);
  return <WithModels id="sla-forecast" label="Move one observed point and compare three forecasts">{weights => {
    const run = points => Object.fromEntries(modes.map(mode => [mode, forecastTrajectory(weights[mode], points, mode).forecast]));
    const points = recorded.slice(0, n).map((p, i) => (i === at ? [p[0] + move[0], p[1] + move[1]] : p));
    const next = run(points), before = run(recorded.slice(0, n)), centre = recorded[n - 1], truth = recorded[n], moved = move[0] !== 0 || move[1] !== 0;
    const reach = Math.max(...[truth, ...Object.values(next)].flat().map((v, i) => Math.abs(v - centre[i % 2])));
    const span = [0.08, 0.12, 0.2, 0.4, 0.8].find(s => s * 0.46 >= reach) ?? 1.6;
    return <>
      <Canvas label={`The last part of ${n} observed hand positions, the recorded next position and three forecasts of it; y is measured from the top`} max={430} height={E => (E >= 370 ? 248 : 364)}>
        {E => {
          const wide = E >= 370, S = 190, x0 = wide ? 42 : (E - S) / 2 + 14, px = v => x0 + (v - centre[0] + span / 2) / span * S, py = v => 20 + (v - centre[1] + span / 2) / span * S;
          const inside = ([a, b]) => Math.abs(a - centre[0]) < span / 2 && Math.abs(b - centre[1]) < span / 2;
          const I = 94, ix = wide ? E - I - 4 : (E - I) / 2, iy = wide ? 34 : 264, mx = v => ix + unit(v) * I, my = v => iy + unit(v) * I, edge = (v, s) => unit(v + s * span / 2);
          return <g>
            {ticks(centre[0], span).map(v => <g key={`x${v}`}><L plain c="#2b2824" sw={1} p={[[px(v), 20], [px(v), 210]]} /><T x={px(v)} y={225} c={ink.muted}>{num(v, 2)}</T></g>)}
            {ticks(centre[1], span).map(v => <g key={`y${v}`}><L plain c="#2b2824" sw={1} p={[[x0, py(v)], [x0 + S, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
            <R x={x0} y={20} w={S} h={S} c={ink.axis} r={0} sw={1} />
            <T x={x0} y={12} a="start">y, measured from the top</T><T x={x0 + S / 2} y={242}>x</T>
            {points.slice(1).map((p, i) => inside(p) && inside(points[i]) && <L key={i} plain c={ink.neutral} sw={1.8} p={[[px(points[i][0]), py(points[i][1])], [px(p[0]), py(p[1])]]} />)}
            {points.map((p, i) => inside(p) && <Mark key={i} x={px(p[0])} y={py(p[1])} c={ink.neutral} size={i === at ? 5.5 : 2} hollow={i === at} />)}
            {moved && modes.map(mode => inside(before[mode]) && <Mark key={mode} x={px(before[mode][0])} y={py(before[mode][1])} c={models[mode]} size={1.8} />)}
            <Mark x={px(truth[0])} y={py(truth[1])} shape="cross" c={ink.text} size={4.5} />
            {modes.map(mode => inside(next[mode]) && <Mark key={mode} x={px(next[mode][0])} y={py(next[mode][1])} shape={shapes[mode]} c={models[mode]} size={4.5} hollow />)}
            <T x={ix + I / 2} y={iy - 6}>whole frame</T><R x={ix} y={iy} w={I} h={I} c={ink.axis} r={0} sw={1} />
            <L plain c={ink.neutral} sw={1.4} p={points.map(p => [mx(p[0]), my(p[1])])} />
            <Mark x={mx(points[at][0])} y={my(points[at][1])} c={ink.neutral} size={3} hollow />
            <R x={ix + edge(centre[0], -1) * I} y={iy + edge(centre[1], -1) * I} w={(edge(centre[0], 1) - edge(centre[0], -1)) * I} h={(edge(centre[1], 1) - edge(centre[1], -1)) * I} c={ink.param} r={0} />
          </g>;
        }}
      </Canvas>
      <FlowControls>
        <FlowSlider name="Observed points" value={n} min={8} max={44} step={1} onChange={setN} />
        <FlowSlider name="Point to move" value={at} min={0} max={n - 1} step={1} onChange={setFrame} />
        {['x', 'y'].map((name, axis) => <FlowSlider key={name} name={axis ? 'Move it in y (plus is down)' : 'Move it in x (plus is right)'} value={move[axis]} min={-0.3} max={0.3} step={0.02} format={value => num(value, 2)} onChange={value => setMove(all => all.map((v, i) => (i === axis ? value : v)))} />)}
      </FlowControls>
      <FlowReadout>{moved ? <>Moving point {at} shifts the forecasts by {modes.map((mode, i) => { const d = Math.hypot(next[mode][0] - before[mode][0], next[mode][1] - before[mode][1]); return <span key={mode}>{i ? ', ' : ''}{modelName[mode].toLowerCase()} <strong>{d === 0 ? 'exactly 0' : num(d, 5)}</strong></span>; })}.</> : 'No point is moved yet.'} The window model reads points {n - 5} to {n - 1}.</FlowReadout>
      <Key items={[{ name: 'observed path (ring: the point you move)', line: true, c: ink.neutral }, { name: `recorded next point ${vec(truth)}`, shape: 'cross', c: ink.text }, ...modes.map(mode => ({ name: `${modelName[mode]} forecast ${vec(next[mode])}`, shape: shapes[mode], c: models[mode], hollow: true })), { name: 'amber box: the part shown large', shape: 'square', c: ink.param, hollow: true }]} />
    </>;
  }}</WithModels>;
}

export function HeadSharesLab() {
  const [mode, setMode] = useState('dense'), [head, setHead] = useState(0);
  return <WithModels id="sla-head" label="Where does one head of a saved model look?">{weights => {
    const result = forecastTrajectory(weights[mode], recorded.slice(0, 32), mode), row = result.weightRows[head].at(-1), values = result.values[head];
    const output = values[0].map((_, d) => row.reduce((s, w, j) => s + w * values[j][d], 0)), most = Math.max(...row), best = row.indexOf(most), top = most > 0.5 ? 1 : most > 0.2 ? 0.5 : most > 0.1 ? 0.2 : 0.1;
    return <>
      <Canvas label={`Shares of 32 positions for the newest query in head ${head} of the ${modelName[mode]} model, and the eight numbers the head returns`} max={420} height={182}>
        {E => { const w = (E - 30) / 32; return <g>
          <T x={30} y={12} a="start">share of each position</T>
          {[0, top / 2, top].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[30, 98 - 78 * v / top], [E, 98 - 78 * v / top]]} /><T x={26} y={101.6 - 78 * v / top} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
          {row.map((value, i) => <R key={i} x={30 + i * w + 0.6} y={98 - 78 * value / top} w={w - 1.2} h={78 * value / top} c={models[mode]} fill={models[mode]} r={0} sw={0.4} />)}
          {[0, 10, 20, 31].map(i => <T key={i} x={i === 31 ? E : 30 + (i + 0.5) * w} a={i === 31 ? 'end' : 'middle'} y={117} c={ink.muted}>{i}</T>)}
          <T x={0} y={138} a="start" c={ink.computed}>what the head returns</T>
          <Cells x={1} y={143} w={(E - 2) / 4} rows={[output.slice(0, 4), output.slice(4)].map(r => r.map(v => num(v, 2)))} c={ink.computed} />
        </g>; }}
      </Canvas>
      <FlowControls>
        <FlowChoice label="Saved model" options={modes.map(m => [m, modelName[m]])} value={mode} onChange={setMode} />
        <FlowChoice label="Head" options={[0, 1, 2].map(h => [h, String(h)])} value={head} onChange={setHead} />
      </FlowControls>
      <FlowReadout>The largest share, <strong>{num(most)}</strong>, goes to position {best}.</FlowReadout>
    </>;
  }}</WithModels>;
}

/** The newest row on its way through the saved model, one strip of numbers per stage. */
export function ModelStripsLab() {
  const [mode, setMode] = useState('dense'), [stage, setStage] = useState('1');
  return <WithModels id="sla-strips" label="Follow the newest row through a saved model">{weights => {
    const t = sparseForecastTrace(weights[mode], recorded.slice(0, 32), mode), last = rows => rows.at(-1), qkv = last(t.qkv);
    const rows = [
      ['newest point, scaled', last(t.scaled)], ['first layer + position: 24', last(t.state)], ['normalized', last(t.attentionNorm).output],
      ['three queries of 8', qkv.slice(0, 24)], ['three keys of 8', qkv.slice(24, 48)], ['three values of 8', qkv.slice(48, 72)],
      ['three head answers of 8', last(t.merged)], ['attention update', last(t.attentionWrite)], ['row + attention update', last(t.residual)],
      ['feedforward: 48 numbers', last(t.activated)], ['feedforward update', last(t.feedforwardWrite)], ['row + feedforward update', last(t.fed)], ['forecast (x, y)', t.forecast],
    ];
    const y = i => 16 + i * 33;
    return <>
      <Canvas label={`The newest row inside the saved ${modelName[mode]} model: ${rows.length} strips of numbers from the scaled point to the forecast`} height={y(rows.length) - 14}>
        {E => { const x = (E - 236) / 2; return <g>
          {rows.map(([name, values], i) => { const size = values.length === 48 ? 4 : 8; return <g key={name}>
            <T x={x + 16} y={y(i) - 4} a="start">{name}</T>
            {values.map((v, j) => <R key={j} x={x + 16 + j * size} y={y(i)} w={size} h={13} c="#3a3631" sw={0.5} r={0} fill={v >= 0 ? ink.param : '#83b4e8'} o={Math.min(1, 0.04 + Math.abs(v) / 2)} />)}
            {i > 2 && i < 7 && [0, 1, 2].map(h => <R key={h} x={x + 16 + h * 64 + 0.8} y={y(i)} w={62.4} h={13} c={ink.computed} sw={2.2} r={0} />)}
          </g>; })}
          {[0, 1, 6, 7, 8, 9, 10, 11].map(i => <L key={i} p={[[x + 13, y(i) + 9], [x + 5, y(i) + 9], [x + 5, y(i + 1) + 4], [x + 14, y(i + 1) + 4]]} />)}
          {[3, 4, 5].map(i => <L key={`b${i}`} p={[[x + 13, y(2) + 9], [x + 5, y(2) + 9], [x + 5, y(i) + 6], [x + 14, y(i) + 6]]} />)}
          {[3, 4, 5].map(i => <L key={`c${i}`} plain p={[[x + 210, y(i) + 6], [x + 216, y(i) + 6]]} />)}
          <L p={[[x + 216, y(3) + 6], [x + 216, y(6) + 6], [x + 210, y(6) + 6]]} />
          <L c={ink.text} p={[[x + 210, y(1) + 6], [x + 229, y(1) + 6], [x + 229, y(8) + 4], [x + 210, y(8) + 4]]} />
          <L c={ink.text} p={[[x + 210, y(8) + 9], [x + 229, y(8) + 9], [x + 229, y(11) + 6], [x + 210, y(11) + 6]]} />
        </g>; }}
      </Canvas>
      <FlowControls>
        <FlowChoice label="Saved model" options={modes.map(m => [m, modelName[m]])} value={mode} onChange={setMode} />
        <Pick label="Print one strip" value={stage} onChange={setStage} options={rows.map(([name], i) => [String(i), name])} />
      </FlowControls>
      <p className="sl-values">{rows[Number(stage)][1].map(v => num(v, 3)).join('  ')}</p>
    </>;
  }}</WithModels>;
}

export function TrialsLab() {
  const [seed, setSeed] = useState(5), counts = [16, 64, 256], errors = s => data.trials.filter(row => row[0] === s).map(row => row[2]);
  const mine = errors(seed), worse = mine[1] > mine[0] || mine[2] > mine[1];
  return <FlowLab id="sla-trials" label="Does one draw improve every time features are added?">
    <Canvas label="Relative output error of eight fixed draws at 16, 64 and 256 features" max={420} height={212}>
      {E => { const px = i => 50 + i * (E - 66) / 2, py = v => 172 - v / 0.08 * 148; return <g>
        <T x={0} y={11} a="start">relative error of the head's output</T>
        {[0, 0.04, 0.08].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[36, py(v)], [E, py(v)]]} /><T x={30} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {counts.map((c, i) => <T key={c} x={px(i)} y={188} c={ink.muted}>{c}</T>)}<T x={px(1)} y={205}>features</T>
        {Array.from({ length: 8 }, (_, s) => s !== seed && <L key={s} plain c="#77726a" sw={1.2} p={errors(s).map((v, i) => [px(i), py(v)])} />)}
        <L plain c={ink.computed} sw={3} p={mine.map((v, i) => [px(i), py(v)])} />{mine.map((v, i) => <Mark key={i} x={px(i)} y={py(v)} c={ink.computed} size={4.5} />)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Draw to follow (seed)" value={seed} min={0} max={7} step={1} onChange={setSeed} /></FlowControls>
    <FlowReadout>Seed {seed}: <strong>{mine.map(v => v.toFixed(4)).join(', then ')}</strong>. {worse ? 'Adding features made this draw worse at least once.' : 'This draw improves both times.'}</FlowReadout>
    <Table caption="Relative error of every draw" headings={['Seed', '16 features', '64 features', '256 features']} rows={Array.from({ length: 8 }, (_, s) => [s, ...errors(s).map(v => v.toFixed(4))])} />
  </FlowLab>;
}
