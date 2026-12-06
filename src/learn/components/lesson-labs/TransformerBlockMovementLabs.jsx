import { useEffect, useMemo, useRef, useState } from 'react';
import { Prose } from '../content';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { Canvas, T, Table, ink, linePlot, num, panelDrawing } from './TransformerBlockShared.jsx';
import { movementBlockForward, movementBlockForwardWithMasks } from '../../data/transformer-block-models.js';
import { maxDifference } from '../../data/sequence-tensor-operations.js';

/* The fitted movement classifier (§6) and the stored measurements (§§6–7). The JSON files are
 * fetched when the reader gets near them; every edit below runs the fitted weights in the page. */

function Stored({ file, children }) {
  const [state, setState] = useState({}), [attempt, setAttempt] = useState(0), [near, setNear] = useState(false), ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '1200px' });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    const controller = new AbortController();
    setState({});
    fetch(`/learn-code/transformer-block-architecture/${file}`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(data => setState({ data })).catch(() => { if (!controller.signal.aborted) setState({ failed: true }); });
    return () => controller.abort();
  }, [file, attempt, near]);
  return <div ref={ref}>{state.data ? children(state.data)
    : state.failed ? <div role="alert"><p>The results could not be loaded.</p><FlowControls><button type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button></FlowControls></div>
      : <p role="status">Loading the results…</p>}</div>;
}

const NAMES = ['pre-norm', 'post-norm'];
const percent = p => (p >= .0995 ? `${(100 * p).toFixed(0)}%` : p >= .00095 ? `${(100 * p).toFixed(1)}%` : '<0.1%');
const best = values => values.indexOf(Math.max(...values));

/** The path, shaded from the earliest time tag (dark) to the latest (bright), beside all 15 class probabilities. */
function MovementCanvas({ label, points, times, valid = 45, selected, results }) {
  return <Canvas label={label} draw={U => {
    const wide = U >= 430, side = 150, left = 32, x = v => left + side * (v - .2) / .6, y = v => 8 + side * (v - .2) / .6; // the recorded y grows downwards, as in an image
    const tags = times.slice(0, valid), shade = t => Math.max(0, Math.min(1, (t + 1) / 2)), colour = t => `rgb(${[[30, 170], [64, 242], [84, 252]].map(([a, b]) => Math.round(a + (b - a) * shade(t))).join(',')})`;
    const early = tags.indexOf(Math.min(...tags)), late = tags.indexOf(Math.max(...tags)), padding = points.length - valid;
    const keyX = wide ? left : left + side + 8, keyY = wide ? side + 46 : 18, key = [
      [<circle key="a" cx="4" cy="-3.5" r="4.5" fill="none" stroke={ink.text} strokeWidth="1.4" />, 'first tag'],
      [<rect key="b" x="0" y="-8" width="9" height="9" fill="none" stroke={ink.text} strokeWidth="1.4" />, 'last tag'],
      ...(selected === undefined ? [] : [[<circle key="c" cx="4" cy="-3.5" r="4.5" fill="none" stroke={ink.param} strokeWidth="2" />, `point ${selected + 1}`]]),
      ...(padding ? [[<path key="d" d="M0 -8 L8 0 M0 0 L8 -8" stroke={ink.backward} strokeWidth="1.6" />, 'padding']] : [])];
    const barsX = wide ? left + side + 30 : 0, barsY = wide ? 0 : side + 38, panelW = (U - barsX - 14) / 2, step = 12.5, barW = panelW - 56;
    return { height: Math.max(barsY + 20 + 15 * step, wide ? keyY + key.length * 14 : 0), el: <g>
      <path d={`M${left} 8 V${8 + side} H${left + side}`} fill="none" stroke={ink.axis} strokeWidth="1" />
      {[.2, .8].map(v => <T key={v} x={x(v) + (v > .5 ? -8 : 8)} y={side + 25} c={ink.muted}>{num(v)}</T>)}<T x={x(.5)} y={side + 25} c={ink.muted}>x →</T>
      <T x={left - 9} y={14} a="end" c={ink.muted}>0.2</T><T x={left - 9} y={y(.5) + 3} a="end" c={ink.muted}>y ↓</T><T x={left - 9} y={y(.8)} a="end" c={ink.muted}>0.8</T>
      <polyline points={points.slice(0, valid).map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} fill="none" stroke={ink.axis} strokeWidth=".8" />
      {points.slice(0, valid).map(([a, b], i) => <circle key={i} cx={x(a)} cy={y(b)} r="2.4" fill={colour(times[i])} />)}
      <circle cx={x(points[early][0])} cy={y(points[early][1])} r="5" fill="none" stroke={ink.text} strokeWidth="1.4" />
      <rect x={x(points[late][0]) - 5} y={y(points[late][1]) - 5} width="10" height="10" fill="none" stroke={ink.text} strokeWidth="1.4" />
      {selected !== undefined && <circle cx={x(points[selected][0])} cy={y(points[selected][1])} r="5" fill="none" stroke={ink.param} strokeWidth="2" />}
      {padding > 0 && <path d={`M${x(.75) - 4} ${y(.75) - 4} l8 8 m0 -8 l-8 8`} stroke={ink.backward} strokeWidth="1.6" />}
      {key.map(([mark, text], i) => <g key={text} transform={`translate(${keyX} ${keyY + i * 14})`}>{mark}<T x={15} y={0} a="start" c={ink.muted}>{text}</T></g>)}
      {results.map((result, m) => { const px = barsX + m * (panelW + 14), top = best(result.probabilities); return <g key={m}>
        <T x={px} y={barsY + 10} a="start" bold>{NAMES[m]}</T>
        {result.probabilities.map((p, i) => { const by = barsY + 18 + i * step; return <g key={i}>
          {i === 3 && <rect x={px} y={by + .4} width={panelW} height={step - 1.4} fill="none" stroke={ink.text} strokeWidth="1" />}
          <T x={px + 14} y={by + 9} a="end" c={i === top ? ink.text : ink.muted}>{i + 1}</T>
          <rect x={px + 18} y={by + 2} width={Math.max(.6, p * barW)} height={step - 4} fill={i === top ? ink.computed : '#6f5f91'} />
          {p > .0005 && <T x={px + panelW - 2} y={by + 9} a="end" c={i === top ? ink.text : ink.muted}>{percent(p)}</T>}</g>; })}
      </g>; })}
    </g> };
  }} />;
}
function Verdict({ results, baseline }) {
  const change = results.map((r, i) => maxDifference(r.logits, baseline[i].logits));
  return <FlowReadout data-result="movement">Largest probability: class {best(results[0].probabilities) + 1} for pre-norm and class {best(results[1].probabilities) + 1} for post-norm. The largest change in any class score is {change[0] < 5e-6 ? '0' : num(change[0])} for pre-norm and {change[1] < 5e-6 ? '0' : num(change[1])} for post-norm.</FlowReadout>;
}

function EditPoint({ data, original, baseline }) {
  const [selected, setSelected] = useState(23), [points, setPoints] = useState(original.points), [times, setTimes] = useState(original.times), i = selected - 1;
  const results = useMemo(() => NAMES.map(name => movementBlockForward(data[name], points, times)), [data, points, times]);
  const move = (axis, value) => setPoints(points.map((p, k) => (k === i ? p.map((v, a) => (a === axis ? value : v)) : p)));
  return <FlowLab id="block-movement-point" label="Move one point or change its time tag">
    <MovementCanvas label="The edited movement path and the class probabilities of both models" points={points} times={times} selected={i} results={results} />
    <FlowControls><FlowSlider name="Point" value={selected} min={1} max={45} step={1} onChange={setSelected} /><FlowSlider name="Its x" value={points[i][0]} min={.2} max={.8} step={.01} format={v => num(v, 2)} onChange={v => move(0, v)} /><FlowSlider name="Its y" value={points[i][1]} min={.2} max={.8} step={.01} format={v => num(v, 2)} onChange={v => move(1, v)} /><FlowSlider name="Its time tag" value={times[i]} min={-2} max={2} step={.05} format={v => num(v, 2)} onChange={v => setTimes(times.map((t, k) => (k === i ? v : t)))} /></FlowControls>
    <Verdict results={results} baseline={baseline} />
  </FlowLab>;
}
function Reorder({ data, original, baseline }) {
  const [order, setOrder] = useState('recorded');
  const points = order === 'recorded' ? original.points : [...original.points].reverse(), times = order === 'records' ? [...original.times].reverse() : original.times;
  const results = useMemo(() => NAMES.map(name => movementBlockForward(data[name], points, times)), [data, order]); // eslint-disable-line react-hooks/exhaustive-deps
  return <FlowLab id="block-movement-order" label="Reverse the locations, or reverse whole records">
    <MovementCanvas label="The movement path after the chosen reordering and the class probabilities of both models" points={points} times={times} results={results} />
    <FlowControls><FlowChoice label="Reverse" options={[['recorded', 'Nothing'], ['coordinates', 'Locations only'], ['records', 'Locations with their tags']]} value={order} onChange={setOrder} /></FlowControls>
    <Verdict results={results} baseline={baseline} />
  </FlowLab>;
}
function Padding({ data, original, baseline }) {
  const [count, setCount] = useState(5), [keys, setKeys] = useState(true), [pool, setPool] = useState(true);
  const results = useMemo(() => { const points = [...original.points, ...Array.from({ length: count }, () => [.75, .75])], times = [...original.times, ...Array(count).fill(0)];
    return NAMES.map(name => movementBlockForwardWithMasks(data[name], points, times, { validity: points.map((_, i) => i < 45), excludeInvalidKeys: keys, excludeInvalidPool: pool })); }, [data, original, count, keys, pool]);
  return <FlowLab id="block-movement-padding" label="Add padding and switch its two exclusions">
    <MovementCanvas label="The movement path with padding records and the class probabilities of both models" points={[...original.points, ...Array.from({ length: count }, () => [.75, .75])]} times={[...original.times, ...Array(count).fill(0)]} results={results} />
    <FlowControls><FlowSlider name="Padding records" value={count} min={0} max={15} step={1} onChange={setCount} /><FlowChoice label="Attention may read padding" options={[[true, 'No'], [false, 'Yes']]} value={keys} onChange={setKeys} /><FlowChoice label="The final mean includes padding" options={[[true, 'No'], [false, 'Yes']]} value={pool} onChange={setPool} /></FlowControls>
    <Verdict results={results} baseline={baseline} />
  </FlowLab>;
}

const STAGES = [['input', 'carried in'], ['attentionInput', 'attention reads'], ['update', 'attention update'], ['context', 'after first add'], ['ffnInput', 'FFN reads'], ['hidden', 'FFN hidden, 48'], ['ffnUpdate', 'FFN update'], ['output', 'block output']];
function Inspect({ baseline }) {
  const [wiring, setWiring] = useState(0), [layer, setLayer] = useState(0), [feature, setFeature] = useState(1), p = 22, trace = baseline[wiring].traces[layer];
  return <FlowLab id="block-movement-inspect" label="All features of point 23 inside a fitted block">
    <Canvas label={`Colour strips of point 23's features at each stage of block ${layer + 1} in the ${NAMES[wiring]} model, and the attention weights of its two heads over the 45 points`} draw={full => {
      const U = Math.min(full, 460), off = (full - U) / 2, strip = (i, name, values, right, kind) => { const largest = Math.max(...values.map(Math.abs)), w = U / values.length, y = i * 29 + 3;
        return <g key={name}><T x={0} y={y + 9} a="start" c={kind ? ink.computed : ink.text}>{name}</T><T x={U} y={y + 9} a="end" c={ink.muted}>{right(largest)}</T>
          {values.map((v, j) => <rect key={j} x={j * w} y={y + 13} width={w} height={10} fill={kind ? ink.computed : v >= 0 ? ink.param : '#5aa5e0'} fillOpacity={largest ? Math.max(.05, Math.abs(v) / largest) : .05} />)}
          {values.length === 24 && <rect x={(feature - 1) * w} y={y + 12} width={w} height={12} fill="none" stroke={ink.text} strokeWidth="1.4" />}</g>; };
      return { height: 10 * 29 + 4, el: <g transform={`translate(${off} 0)`}>
        {STAGES.map(([key, name], i) => strip(i, name, trace[key][p], largest => (key === 'hidden' ? `largest ${num(largest, 2)}` : `feature ${feature}: ${num(trace[key][p][feature - 1], 2)}`)))}
        {trace.weights.map((head, h) => strip(8 + h, `head ${h + 1}: 45 weights`, head[p], largest => `largest ${num(largest, 2)}`, true))}</g> };
    }} />
    <FlowControls><FlowChoice label="Model" options={NAMES.map((name, i) => [i, name])} value={wiring} onChange={setWiring} /><FlowChoice label="Block" options={[[0, '1'], [1, '2']]} value={layer} onChange={setLayer} /><FlowSlider name="Feature to read" value={feature} min={1} max={24} step={1} onChange={setFeature} /></FlowControls>
    <FlowReadout>In block {layer + 1} of the {NAMES[wiring]} model, feature {feature} of point 23 enters as {num(trace.input[p][feature - 1])} and leaves as {num(trace.output[p][feature - 1])}.</FlowReadout>
  </FlowLab>;
}
function Movement({ data }) {
  const original = data['pre-norm'], baseline = useMemo(() => NAMES.map(name => movementBlockForward(data[name], data[name].points, data[name].times)), [data]), shared = { data, original, baseline };
  return <>
    <Prose>What changes if one location moves, or if a point claims a different time? Dots run from dark (early time tag) to bright (late). The white frame marks class 4, the movement that was recorded; an edited path has no measured class of its own.</Prose>
    <EditPoint {...shared} />
    <Prose>Which order does the model see: the order of the time tags, or the order in which the rows are stored? Reverse the locations first, then reverse each location together with its tag.</Prose>
    <Reorder {...shared} />
    <Prose>What must be excluded when shorter movements are padded? Here the added records sit at (.75, .75) with tag zero. One switch lets attention read them in both blocks; the other lets them into the final mean.</Prose>
    <Padding {...shared} />
    <Prose>What do the 24 features of one point look like on their way through a fitted block? Each strip below is point 23 at one stage, for the unedited path. Amber is positive, blue is negative, and a stronger colour is closer to that strip's largest value. The last two strips show how much each attention head reads from each of the 45 points.</Prose>
    <Inspect baseline={baseline} />
  </>;
}
export function BlockMovementLab() { return <Stored file="movement-runtime.json">{data => <Movement data={data} />}</Stored>; }

/* ------------------------------------------------------------ stored measurements */

function FitHistory({ fits }) {
  const [index, setIndex] = useState(0), fit = fits[index], top = useMemo(() => Math.max(...fits.flatMap(f => f.history.flatMap(h => [h.train.loss, h.validation.loss]))), [fits]);
  return <FlowLab id="block-fit-history" label="Training and validation loss of six fits">
    <Canvas label="Cross entropy by epoch on the training and validation records, with the selected epoch marked" draw={U => {
      const plot = linePlot({ x: 0, y: 14, w: U, h: 150, xDomain: [1, 180], yDomain: [0, top * 1.03], xTicks: [1, 60, 120, 180].map(v => [v]), yTicks: Array.from({ length: Math.floor(top) + 1 }, (_, v) => [v]), nameW: 72, tickW: 18, xLabel: 'epoch', yLabel: '',
        series: [['train', 'training', ink.computed], ['validation', 'validation', ink.param]].map(([key, name, c]) => ({ name, c, points: fit.history.map(h => [h.epoch, h[key].loss]) })),
        children: ({ X, Y, py, h }) => <g><line x1={X(fit.selected_epoch)} x2={X(fit.selected_epoch)} y1={py} y2={py + h} stroke={ink.text} strokeWidth="1" strokeDasharray="3 3" />
          <circle cx={X(fit.selected_epoch)} cy={Y(fit.history[fit.selected_epoch - 1].validation.loss)} r="4" fill={ink.ground} stroke={ink.text} strokeWidth="1.6" /></g> });
      return { height: plot.height + 14, el: <g><T x={0} y={10} a="start" c={ink.muted}>cross entropy (nats)</T>{plot.el}</g> };
    }} />
    <FlowControls><label className="tb-select">Placement and seed<select value={index} onChange={event => setIndex(Number(event.target.value))}>{fits.map((f, i) => <option key={i} value={i}>{f.placement}, {f.seed}</option>)}</select></label></FlowControls>
    <FlowReadout>This {fit.placement} fit (seed {fit.seed}) keeps the weights from epoch {fit.selected_epoch}, the dashed line. They classify {fit.test.correct} of the 60 test movements correctly.</FlowReadout>
  </FlowLab>;
}
function Depth({ records }) {
  const [depth, setDepth] = useState(4), rows = records.filter(r => r.depth === depth);
  const top = key => Math.max(...records.flatMap(r => r[key])) * 1.05;
  return <FlowLab id="block-gradient-depth" label="Gradient length and feature size through a stack">
    <Canvas label="Two plots against the state index in the stack: gradient length and feature RMS, for pre-norm and post-norm" draw={U => panelDrawing(U, ['gradient length', 'feature RMS'], 250, (i, w) => {
      const key = i ? 'state_rms' : 'state_gradient_l2';
      return linePlot({ x: 0, y: 0, w, h: 110, xDomain: [0, depth], yDomain: [0, top(key)], xTicks: [...new Set([0, depth / 2, depth])].filter(Number.isInteger).map(v => [v]), yTicks: [0, .5, 1, 1.5].filter(v => v < top(key)).map(v => [v]), nameW: 66, tickW: 28, xLabel: 'blocks passed', yLabel: '',
        series: rows.map(r => ({ name: r.pre_norm ? 'pre-norm' : 'post-norm', c: r.pre_norm ? ink.computed : ink.param, points: r[key].map((v, k) => [k, v]) })) });
    })} />
    <FlowControls><FlowChoice label="Blocks in the stack" options={[1, 4, 12].map(v => [v, String(v)])} value={depth} onChange={setDepth} /></FlowControls>
    <FlowReadout>With {depth} {depth === 1 ? 'block' : 'blocks'}, the gradient that reaches the input has length {num(rows[0].state_gradient_l2[0])} in the pre-norm stack and {num(rows[1].state_gradient_l2[0])} in the post-norm stack.</FlowReadout>
    <Table limit={3} caption="Every state in this stack" headers={['Blocks passed', 'Pre-norm gradient', 'Post-norm gradient', 'Pre-norm RMS', 'Post-norm RMS']} rows={rows[0].state_rms.map((_, k) => [k, ...['state_gradient_l2', 'state_rms'].flatMap(key => rows.map(r => num(r[key][k], 4)))])} />
  </FlowLab>;
}
export function BlockEvidenceFigure({ gradients = false }) {
  return <Stored file="evidence-runtime.json">{data => (gradients ? <Depth records={data.gradientDepth} /> : <FitHistory fits={data.fits} />)}</Stored>;
}
