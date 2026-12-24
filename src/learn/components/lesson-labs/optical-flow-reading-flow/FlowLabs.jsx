import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { SPAN, bytes, windowStudy } from '../../../data/optical-flow-models.js';
import { Canvas, Clip, Key, L, Mark, Photo, Pick, R, T, Waiting, ink, num, usePainted, useSaved } from './FlowShared.jsx';
import { Axis, box } from './FlowFigures.jsx';

const pair = ([a, b], digits = 2) => `(${num(a, digits)}, ${num(b, digits)})`;
const grey = v => { const g = Math.min(255, Math.max(0, Math.round(v))); return [g, g, g]; };

/* ------------------------------------------------------------ section 3: one window */

const PLACES = [['plain', 'plain saucer'], ['edge', 'saucer’s rim'], ['corner', 'spoon'], ['stones', 'stones']];
const DARKEST = 60, SIZES = ['5', '11', '21'];

export function WindowLab() {
  const { data, error } = useSaved('windows.json');
  const [place, setPlace] = useState('edge'), [angle, setAngle] = useState(0), [size, setSize] = useState('11');
  const fine = useMemo(() => (data ? Object.fromEntries(Object.entries(data.places).map(([k, v]) => [k, bytes(v)])) : null), [data]);
  const study = useMemo(() => (fine ? windowStudy(fine[place], data.side, angle, Number(size)) : null), [fine, data, place, angle, size]);
  if (!study) return <Waiting error={error} what="picture pieces" />;
  return <WindowView {...{ study, place, setPlace, angle, setAngle, size, setSize }} />;
}
function WindowView({ study, place, setPlace, angle, setAngle, size, setSize }) {
  const { n, I1, I2, truth, strong, weak, D, gaps, steps, best, close } = study, name = PLACES.find(p => p[0] === place)[1];
  const first = usePainted(n, n, i => grey(I1[i]), [I1]), second = usePainted(n, n, i => grey(I2[i]), [I2]);
  const map = usePainted(steps, steps, i => grey(235 * (1 - Math.min(1, (gaps[i] - best) / DARKEST) ** 0.5) + 10), [gaps]);
  const count = close.filter(Boolean).length, off = Math.hypot(D[0] - truth[0], D[1] - truth[1]);
  return <FlowLab id="of-window-lab" label="Which motions fit what this window shows?">
    <Canvas label={`A piece of ${name} in both frames with a window of ${size} pixels, and a map of all motions up to ${SPAN} pixels each way: bright where the two windows agree. True motion ${pair(truth)}, found ${pair(D)}.`} max={520} height={E => (E - 16) / 3 + 38}>
      {E => { const w = (E - 16) / 3, s = w / n, mid = (n - 1) / 2, half = Number(size) / 2, x0 = 2 * w + 16, y0 = 16, cell = w / steps, m = Math.min(5, w / 22);
        const X = d => x0 + ((d + SPAN) * 4 + 0.5) * cell, Y = d => y0 + ((d + SPAN) * 4 + 0.5) * cell;
        const frame = (x, href, c, title) => <g><T x={x} y={10} a="start" c={c}>{title}</T><Photo x={x} y={y0} w={w} h={w} href={href} /><R x={x + (mid + 0.5 - half) * s} y={y0 + (mid + 0.5 - half) * s} w={2 * half * s} h={2 * half * s} r={0} c={c} sw={2.2} /></g>;
        return <g>{frame(0, first, ink.one, 'frame 1')}{frame(w + 8, second, ink.two, 'frame 2')}
          <T x={x0} y={10} a="start" c={ink.neutral}>motions</T>
          <Photo x={x0} y={y0} w={w} h={w} href={map} />
          <L plain c={ink.axis} dash="2 3" sw={1.2} p={[[X(0), y0], [X(0), y0 + w]]} /><L plain c={ink.axis} dash="2 3" sw={1.2} p={[[x0, Y(0)], [x0 + w, Y(0)]]} />
          <Mark x={X(truth[0])} y={Y(truth[1])} shape="diamond" c="#1a1424" hollow size={m + 1.6} /><Mark x={X(truth[0])} y={Y(truth[1])} shape="diamond" c={ink.truth} hollow size={m} /><Mark x={X(D[0])} y={Y(D[1])} shape="cross" c={ink.bad} size={0.8 * m} />
          <T x={x0} y={y0 + w + 14} a="start" c={ink.muted}>−3</T><T x={x0 + w} y={y0 + w + 14} a="end" c={ink.muted}>3</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'true motion', shape: 'diamond', hollow: true, c: ink.truth }, { name: 'found motion', shape: 'cross', c: ink.bad }, { name: 'bright: fits', shape: 'square', c: '#e6e6e6' }]} />
    <FlowControls>
      <Pick label="Place" value={place} options={PLACES} onChange={setPlace} />
      <FlowSlider name="True direction" value={angle} min={0} max={345} step={15} onChange={setAngle} format={v => `${v}°`} />
      <FlowSlider name="Window" value={SIZES.indexOf(size)} min={0} max={2} step={1} onChange={i => setSize(SIZES[i])} format={i => `${SIZES[i]} px`} />
    </FlowControls>
    <FlowReadout>Eigenvalues of G: <strong>{num(strong, 0)}</strong> and <strong>{num(weak, weak < 10 ? 1 : 0)}</strong>. Of {gaps.length} motions tried, <strong>{count}</strong> {count === 1 ? 'fits' : 'fit'} about as well as the best. True {pair(truth)}, found {pair(D)}: <strong>{num(off, 2)} px</strong> off.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: reach */

export function ReachLab() {
  const { data, error } = useSaved('windows.json');
  const [shift, setShift] = useState(6), [levels, setLevels] = useState('1');
  if (!data) return <Waiting error={error} what="saved runs" />;
  const L_ = Number(levels), { path, good } = data.reach[`${shift}-${levels}`], last = path[path.length - 1];
  const names = ['full', '1/2', '1/4', '1/8'];
  return <FlowLab id="of-reach-lab" label="How far can the search reach?">
    <Canvas label={`Stones moved ${shift} pixels to the right, ${levels} pyramid levels. The typical estimate after each step, ending at ${num(last, 1)} pixels.`} max={400} height={172}>
      {E => { const b = box(0, path.length, -1, 13, 20, E - 8, 24, 134), points = [[0, 0], ...path.map((d, i) => [i + 1, d])];
        return <g>{Array.from({ length: L_ }, (_, i) => <g key={i}>{i > 0 && <L plain c={ink.axis} dash="2 4" sw={1.4} p={[[b.X(10 * i), b.top], [b.X(10 * i), b.bottom]]} />}<T x={b.X(10 * i + 5)} y={16} c={ink.muted}>{names[L_ - 1 - i]}</T></g>)}
          <Axis b={b} ticks={Array.from({ length: L_ + 1 }, (_, i) => 10 * i)} label="steps, 10 per size" />{[0, 4, 8, 12].map(g => <T key={g} x={14} y={b.Y(g) + 3} a="end" c={ink.muted}>{g}</T>)}
          <L plain c={ink.truth} sw={2} dash="6 4" p={[[b.left, b.Y(shift)], [b.right, b.Y(shift)]]} />
          <L plain c={ink.point} sw={2.2} p={points.map(([x, y]) => [b.X(x), b.Y(y)])} /><Mark x={b.X(path.length)} y={b.Y(last)} c={ink.point} size={3} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'true shift in pixels', line: true, dash: '6 4', c: ink.truth }, { name: 'typical estimate (median)', line: true, c: ink.point }]} />
    <FlowControls>
      <FlowSlider name="True shift" value={shift} min={1} max={12} step={1} onChange={setShift} format={v => `${v} px`} />
      <FlowChoice label="Pyramid levels" options={[['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']]} value={levels} onChange={setLevels} />
    </FlowControls>
    <FlowReadout>After {path.length} steps the typical estimate is <strong>{num(last, 1)} px</strong>. <strong>{num(100 * good, 0)}%</strong> of the windows end within half a pixel of the truth.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: which pixels to drop */

const TOLERANCES = ['0.25', '0.5', '1', '2', '4', '6'];
export function RoundTripLab() {
  const { data, error } = useSaved('round-trip.json');
  const [method, setMethod] = useState('DIS (OpenCV)'), [k, setK] = useState(2);
  if (!data) return <Waiting error={error} what="flows" />;
  return <RoundTripView {...{ data, method, setMethod, k, setK }} />;
}
function RoundTripView({ data, method, setMethod, k, setK }) {
  const { width, height } = data, trip = data.methods[method].trip, tol = TOLERANCES[k], row = data.methods[method].table[tol];
  const hidden = useMemo(() => new Set(data.hidden), [data]), leaves = useMemo(() => new Set(data.leaves), [data]);
  const map = usePainted(width, height, i => {
    const drop = trip[i] > 100 * Number(tol);
    if (leaves.has(i)) return [20, 20, 20];
    if (hidden.has(i)) return drop ? [199, 165, 238] : [240, 138, 122];
    return drop ? [228, 183, 82] : [70, 70, 70];
  }, [trip, tol, hidden, leaves]);
  const percent = v => `${num(100 * v, 100 * v < 10 ? 1 : 0)}%`;
  return <FlowLab id="of-round-trip-lab" label="What does a stricter round trip remove, and what does it cost?">
    <Canvas label={`Map of frame 1 for ${method} at a tolerance of ${tol} pixels. ${percent(row.hidden)} of the hidden pixels and ${percent(row.visible)} of the visible ones are dropped.`} max={320} tall height={E => E * 0.75}>
      {E => <Photo x={0} y={0} w={E} h={E * 0.75} href={map} />}
    </Canvas>
    <Key items={[{ name: 'hidden and dropped', shape: 'square', c: ink.truth }, { name: 'hidden but kept', shape: 'square', c: ink.bad }, { name: 'visible but dropped', shape: 'square', c: ink.two }, { name: 'visible and kept', shape: 'square', c: '#6a6a6a' }]} />
    <FlowControls>
      <Pick label="Method" value={method} options={Object.keys(data.methods).map(m => [m, m === 'Horn-Schunck' ? 'Horn-Schunck (section 7)' : m])} onChange={setMethod} />
      <FlowSlider name="Tolerance" value={k} min={0} max={5} step={1} onChange={setK} format={i => `${TOLERANCES[i]} px`} />
    </FlowControls>
    <FlowReadout>Dropped: <strong>{percent(row.hidden)}</strong> of the hidden pixels and <strong>{percent(row.visible)}</strong> of the visible ones. The mean error falls from {num(row.all, 2)} px to <strong>{num(row.rest, 2)} px</strong> on the pixels that are left.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: compare once, look again */

const CELLS = [['rim', 'cup rim'], ['plain', 'inside of the cup'], ['handle', 'handle'], ['stones', 'stones'], ['covered', 'stones that get covered']];
export function LookupLab() {
  const { data, error } = useSaved('lookup.json');
  const [point, setPoint] = useState('rim'), [step, setStep] = useState(0), [copy, setCopy] = useState('0');
  if (!data) return <Waiting error={error} what="similarities" />;
  return <LookupView {...{ data, point, setPoint, step, setStep, copy, setCopy }} />;
}
function LookupView({ data, point, setPoint, step, setStep, copy, setCopy }) {
  const p = data.points[point], q = 2 ** Number(copy), W = Math.floor(data.width / q), H = Math.floor(data.height / q);
  const values = useMemo(() => Array.from({ length: W * H }, (_, i) => { let sum = 0; const u = i % W, v = Math.floor(i / W); for (let b = 0; b < q; b += 1) for (let a = 0; a < q; a += 1) sum += p.map[(v * q + b) * data.width + u * q + a]; return sum / q / q; }), [p, q, W, H, data.width]);
  const [low, high] = useMemo(() => [Math.min(...p.map), Math.max(...p.map)], [p]);
  const map = usePainted(W, H, i => grey(12 + 238 * (values[i] - low) / (high - low)), [values, low, high]);
  const D = p.steps[step], end = [p.cell[0] + D[0], p.cell[1] + D[1]], goal = [p.cell[0] + p.true[0], p.cell[1] + p.true[1]], off = 4 * Math.hypot(D[0] - p.true[0], D[1] - p.true[1]);
  return <FlowLab id="of-lookup-lab" label="Where in frame 2 does this place look similar, and how much of that is read?">
    <FlowControls>
      <FlowSlider name="Copy shown" value={Number(copy)} min={0} max={2} step={1} onChange={k => setCopy(String(k))} format={k => ['full size', 'half', 'quarter'][k]} />
      <Pick label="Place in frame 1" value={point} options={CELLS} onChange={setPoint} />
    </FlowControls>
    <Canvas label={`Similarity of one cell of frame 1 to every cell of frame 2, bright where alike, in copy ${copy}. After ${step} updates the estimate is ${num(off, 1)} pixels from the truth. The square shows the part that is read next.`} max={320} tall height={E => E * data.height / data.width + 2}>
      {E => { const s = E / data.width, X = u => (u + 0.5) * s, Y = v => (v + 0.5) * s, half = 3.5 * q * s, h = E * data.height / data.width;
        return <Clip x={0} y={0} w={E} h={h}><Photo x={0} y={0} w={W * q * s} h={H * q * s} href={map} />
          <R x={X(end[0]) - half} y={Y(end[1]) - half} w={2 * half} h={2 * half} r={0} c={ink.two} sw={2.4} />
          <Mark x={X(p.cell[0])} y={Y(p.cell[1])} c="#1a1424" size={9.4} hollow /><Mark x={X(p.cell[0])} y={Y(p.cell[1])} c={ink.one} size={8.4} hollow /><Mark x={X(goal[0])} y={Y(goal[1])} shape="diamond" c="#1a1424" size={6.6} hollow /><Mark x={X(goal[0])} y={Y(goal[1])} shape="diamond" c={ink.truth} size={5} hollow /><Mark x={X(end[0])} y={Y(end[1])} shape="cross" c={ink.bad} size={3.4} /></Clip>; }}
    </Canvas>
    <Key items={[{ name: 'start', shape: 'circle', hollow: true, c: ink.one }, { name: 'true place', shape: 'diamond', hollow: true, c: ink.truth }, { name: 'estimate', shape: 'cross', c: ink.bad }, { name: 'read next', shape: 'square', hollow: true, c: ink.two }]} />
    <FlowReadout>After <strong>{step}</strong> {step === 1 ? 'update' : 'updates'}, in pixels: estimate {pair(D.map(a => 4 * a), 1)}, truth {pair(p.true.map(a => 4 * a), 1)}, <strong>{num(off, 1)}</strong> apart.</FlowReadout>
    <FlowControls>
      <FlowSlider name="Updates done" value={step} min={0} max={12} step={1} onChange={setStep} />
    </FlowControls>
  </FlowLab>;
}
