import { useEffect, useMemo, useState } from 'react';
import RemoteCodeBlock from '../../content/RemoteCodeBlock.jsx';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import useLessonViewport from '../useLessonViewport.js';
import { C, Canvas, Key, L, Mark, Pick, Plot, R, T, ink, num, vec } from './SpectralShared.jsx';
import { frozenForward, norm, swappedGenerator } from '../../../data/spectral-regularization-models.js';
import example from '../../../data/spectral-study-example.json';
import study from '../../../data/spectral-study-summary.json';

const base = '/learn-code/spectral-normalization-gradient-penalty/', two = value => num(value, 2), three = value => num(value, value < 0.1 ? 4 : 3), replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const methods = [['clipping', 'clipping', '#83b4e8', 'square'], ['gradient-penalty', 'gradient penalty', '#f0a0bd', 'triangle'], ['spectral-normalization', 'spectral norm.', '#e3dccb', 'circle']];
const runs = study.runs.map(run => [`${run.method}-${run.seed}`, `${methods.find(m => m[0] === run.method)[1]}, seed ${run.seed}`]);
const RunPick = ({ value, onChange }) => <Pick label="Trained pair" value={value} options={runs} onChange={onChange} />;

/** A complete program from the lesson folder. */
export function Program({ file, title }) { return <RemoteCodeBlock source={base + file} language="python" filename={file} title={title} />; }

/* Saved files are fetched once, when the first lab that needs them comes near. */
const files = new Map();
const load = name => {
  if (!files.has(name)) {
    const request = fetch(base + name).then(r => { if (!r.ok) throw new Error('unavailable'); return r.json(); });
    request.catch(() => files.delete(name)); files.set(name, request);
  }
  return files.get(name);
};
function useFile(name, near) {
  const [state, setState] = useState({}), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    load(name).then(data => live && setState({ name, data }), () => live && setState({ name, failed: true }));
    return () => { live = false; };
  }, [name, near, attempt]);
  return { data: state.data, current: state.name === name, failed: state.name === name && state.failed, retry: () => { setState({}); setAttempt(n => n + 1); } };
}
/** Keeps the last drawing while another run loads, so that the page does not jump. */
function Saved({ file, children, controls }) {
  if (file.failed) return <><p role="alert">The saved numbers did not load.</p><FlowControls>{controls}<button type="button" onClick={file.retry}>Try again</button></FlowControls></>;
  return file.data ? children(file.data) : <p role="status">Loading the saved numbers…</p>;
}

/* ------------------------------------------------------------ the measurement */

export function MeasurementLab() {
  const [box, near] = useLessonViewport(), [index, setIndex] = useState(0), file = useFile('dataset.json', near), rows = file.data ? file.data.rows : [example], row = rows[Math.min(index, rows.length - 1)];
  const sums = [0, 1].map(half => row.pixels.reduce((total, v, i) => total + (Math.floor((i % 8) / 4) === half ? v : 0), 0));
  return <FlowLab id="spectral-measurement" label="How does an image become two numbers?"><div ref={box}>
    <Canvas label={`Digit ${row.digit} with its left and right half, and the same image as one dot among the 400 measured pairs`} height={172}>
      {E => { const x = (E - 236) / 2, o = [x + 134, 122], at = ([a, b]) => [o[0] + a * 166, o[1] - b * 166]; return <g>
        {row.pixels.map((v, i) => <R key={i} x={x + 1 + (i % 8) * 13} y={18 + (i >> 3) * 13} w={12.6} h={12.6} r={0} sw={0.4} c="#3a3631" fill={`rgb(${Array(3).fill(Math.round(12 + v / 16 * 230)).join(',')})`} />)}
        <L plain c={ink.param} sw={2.6} p={[[x + 53, 15], [x + 53, 125]]} />
        <T x={x + 27} y={11} c={ink.input}>left</T><T x={x + 79} y={11} c={ink.input}>right</T>
        <T x={x + 1} y={142} a="start">{`left ${sums[0]}/512 = ${(sums[0] / 512).toFixed(3)}`}</T><T x={x + 1} y={160} a="start">{`right ${sums[1]}/512 = ${(sums[1] / 512).toFixed(3)}`}</T>
        <L plain c={ink.axis} p={[[o[0], 18], o, [x + 234, o[1]]]} />
        {rows.length > 1 && rows.map(r => { const [a, b] = at(r.profile); return <C key={r.sourceId} x={a} y={b} r={0.9} sw={0} c="none" fill={ink.muted} />; })}
        <Mark x={at(row.profile)[0]} y={at(row.profile)[1]} c={ink.text} size={4.4} hollow />
        <T x={o[0] - 2} y={11} a="start" c={ink.muted}>right half</T><T x={x + 234} y={142} a="end" c={ink.muted}>left half</T>
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Image" value={index + 1} min={1} max={400} step={1} onChange={v => setIndex(v - 1)} /></FlowControls>
    {file.failed && <p role="alert">The other images did not load. <button type="button" onClick={file.retry}>Try again</button></p>}
    <FlowReadout>This digit {row.digit} becomes the pair <strong>{vec(row.profile)}</strong>, the white ring among the measured pairs.</FlowReadout>
  </div></FlowLab>;
}

/* ------------------------------------------------------------ the recorded training runs */

export function ProgressLab() {
  const [seed, setSeed] = useState(11), shown = methods.map(m => [...m, study.runs.find(r => r.method === m[0] && r.seed === seed).development]);
  return <FlowLab id="spectral-progress" label="Does longer training bring the generated pairs closer?">
    <Plot label={`Distance to the development images during training with seed ${seed}`} x={[-15, 615]} y={[0, 0.34]} xTicks={[1, 100, 300, 600]} yTicks={[0, 0.1, 0.2, 0.3]} xName="generator updates" yName="distance to recorded pairs" h={140} max={420}>
      {(px, py) => <g><L plain c={ink.text} dash="5 4" p={[[px(-15), py(study.resampling)], [px(615), py(study.resampling)]]} />
        {shown.map(([key, , c, shape, values]) => <g key={key}><L plain c={c} sw={1.8} p={values.map((v, i) => [px(study.steps[i]), py(v)])} />{values.map((v, i) => <Mark key={i} x={px(study.steps[i])} y={py(v)} shape={shape} size={3.4} c={c} />)}</g>)}</g>}
    </Plot>
    <FlowControls><FlowChoice label="Seed" options={[11, 29, 47].map(s => [s, String(s)])} value={seed} onChange={setSeed} /></FlowControls>
    <Key items={[...shown.map(([key, name, c, shape, values]) => ({ name: `${name}: ${values.at(-1).toFixed(3)} at the end`, shape, c })), { name: `resampled recorded pairs: ${study.resampling.toFixed(3)}`, line: true, dash: '5 4', c: ink.text }]} />
  </FlowLab>;
}

const Cloud = ({ px, py, points, c, size = 1.1 }) => <g>{points.map(([a, b], i) => <C key={i} x={px(a)} y={py(b)} r={size} sw={0} c="none" fill={c} />)}</g>;
const inkPlane = { x: [0, 1], y: [0, 1], xTicks: [0, 0.25, 0.5, 0.75, 1], yTicks: [0, 0.25, 0.5, 0.75, 1], xName: 'ink in the left half', yName: 'ink in the right half', equal: true, size: 250, max: 300 };
export function CloudLab() {
  const [box, near] = useLessonViewport(), [run, setRun] = useState('spectral-normalization-11'), [at, setAt] = useState(3), [role, setRole] = useState('all'), data = useFile('dataset.json', near), file = useFile(`model-${run}.json`, near);
  return <FlowLab id="spectral-cloud" label="What did one generator learn to produce?"><div ref={box}><Saved file={data.failed ? data : file} controls={<RunPick value={run} onChange={setRun} />}>{fit => {
    const rows = data.data ? data.data.rows.filter(r => role === 'all' || r.role === role) : [];
    return <>
      <Plot {...inkPlane} label={`${rows.length} recorded pairs and 256 pairs generated after ${study.steps[at]} updates`}>
        {(px, py) => <g><Cloud px={px} py={py} points={rows.map(r => r.profile)} c={ink.input} />{fit.history[at].generated.map(([a, b], i) => <L key={i} plain c={ink.param} sw={1} p={[[px(a) - 1.6, py(b)], [px(a) + 1.6, py(b)]]} />)}</g>}
      </Plot>
      <FlowControls>
        <RunPick value={run} onChange={setRun} />
        <FlowChoice label="Updates" options={study.steps.map((s, i) => [i, String(s)])} value={at} onChange={setAt} />
        <Pick label="Recorded pairs shown" options={[['all', 'all'], ['fit', 'fitting'], ['development', 'development'], ['assessment', 'assessment']]} value={role} onChange={setRole} />
      </FlowControls>
      <Key items={[{ name: `${rows.length} recorded pairs`, shape: 'circle', c: ink.input }, { name: '256 generated pairs', line: true, c: ink.param }]} />
    </>; }}</Saved></div></FlowLab>;
}

export function SlopesLab() {
  const [run, setRun] = useState('spectral-normalization-29'), r = study.runs[runs.findIndex(([key]) => key === run)], most = Math.max(...r.slopes), rows = [['images', 34], ['grid', 60], ['bound', 86]];
  return <FlowLab id="spectral-slopes" label="How steep is the critic where it was measured, and how steep could it be?">
    <Canvas label={`Largest slope at 80 images ${num(most)}, on a grid ${num(r.gridSlope)}, upper bound ${num(r.bound)}`} max={420} height={134}>
      {E => { const X = v => 52 + (Math.log10(v) + 3) / 4 * (E - 64); return <g>
        {[0.001, 0.01, 0.1, 1, 10].map(v => <g key={v}><L plain c={v === 1 ? ink.text : '#2b2824'} dash={v === 1 ? '4 3' : undefined} sw={1.2} p={[[X(v), 16], [X(v), 100]]} /><T x={X(v)} y={115} c={ink.muted}>{num(v)}</T></g>)}
        {rows.map(([name, y]) => <T key={name} x={0} y={y + 3.6} a="start">{name}</T>)}<T x={(E + 40) / 2} y={131} c={ink.muted}>slope (each step × 10)</T>
        {r.slopes.map((v, i) => <L key={i} plain c={ink.input} sw={1} p={[[X(v), 27], [X(v), 41]]} />)}
        <Mark x={X(r.gridSlope)} y={60} shape="diamond" c={ink.computed} /><Mark x={X(r.bound)} y={86} shape="square" size={4.4} c={ink.param} />
      </g>; }}
    </Canvas>
    <FlowControls><RunPick value={run} onChange={setRun} /></FlowControls>
    <Key items={[{ name: `at 80 assessment images: at most ${three(most)}`, line: true, c: ink.input }, { name: `on a 41 × 41 grid: at most ${three(r.gridSlope)}`, shape: 'diamond', c: ink.computed }, { name: `product of layer stretches: ${num(r.bound, 5)}`, shape: 'square', c: ink.param }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ the saved functions */

export function SurfaceLab() {
  const [box, near] = useLessonViewport(), [run, setRun] = useState('gradient-penalty-11'), [point, setPoint] = useState([0.3, 0.3]), file = useFile(`model-${run}.json`, near);
  return <FlowLab id="spectral-surface" label="Which way does the critic's score rise?"><div ref={box}><Saved file={file} controls={<RunPick value={run} onChange={setRun} />}>{fit => <SurfacePanel {...{ fit, run, setRun, point, setPoint }} />}</Saved></div></FlowLab>;
}
function SurfacePanel({ fit, run, setRun, point, setPoint }) {
  const low = Math.min(...fit.grid_score), high = Math.max(...fit.grid_score), here = frozenForward(point, fit.critic_layers, 'critic'), g = here.jacobian[0];
  const edge = 0.35, paint = t => `rgb(${[24 + 180 * t, 24 + 120 * t, 30 + 40 * t].map(Math.round).join(',')})`;
  const cells = useMemo(() => fit.grid_coordinates.map((p, i) => [p, (fit.grid_score[i] - low) / (high - low), fit.grid_gradient[i]]).filter(([p]) => Math.round(p[0] * 40) % 2 === 0 && Math.round(p[1] * 40) % 2 === 0), [fit, low, high]);
  const arrow = (px, py, p, d, length) => [[px(p[0]), py(p[1])], [px(p[0]) + d[0] * length, py(p[1]) - d[1] * length]];
  return <>
    <Plot {...inkPlane} grid={false} label={`Score of the critic over all pairs, from ${num(low)} to ${num(high)}, with arrows that point to higher scores`}>
      {(px, py) => { const s = px(0.05) - px(0); return <g>
        {cells.map(([p, t], i) => { const x = Math.max(px(0), px(p[0]) - s / 2), y = Math.max(py(1), py(p[1]) - s / 2); return <R key={i} x={x} y={y} w={Math.min(px(1), px(p[0]) + s / 2 + edge) - x} h={Math.min(py(0), py(p[1]) + s / 2 + edge) - y} r={0} sw={0} c="none" fill={paint(t)} />; })}
        {cells.filter(([p]) => [0.1, 0.3, 0.5, 0.7, 0.9].some(v => Math.abs(p[0] - v) < 0.01) && [0.1, 0.3, 0.5, 0.7, 0.9].some(v => Math.abs(p[1] - v) < 0.01)).map(([p, , d], i) => <L key={i} c="#d8d3c8" sw={1.2} p={arrow(px, py, p, d, 16 / fit.grid_max_gradient)} />)}
        <L c={ink.text} sw={3} p={arrow(px, py, point, g, 17 / (norm(g) || 1))} /><Mark x={px(point[0])} y={py(point[1])} c={ink.text} size={3.4} />
      </g>; }}
    </Plot>
    <FlowControls>
      <RunPick value={run} onChange={setRun} />
      {['left', 'right'].map((name, i) => <FlowSlider key={name} name={`Ink in the ${name} half`} value={point[i]} min={0.1} max={0.9} step={0.05} format={two} onChange={v => setPoint(replace(point, i, v))} />)}
    </FlowControls>
    <FlowReadout>At {vec(point, 2)} the score is <strong>{num(here.value[0])}</strong> and the slope is <strong>{num(norm(g))}</strong>. Scores run from {num(low)} (dark) to {num(high)} (bright).</FlowReadout>
  </>;
}

const firstInput = [-0.7, 0.4];
export function GeneratorLab() {
  const [box, near] = useLessonViewport(), [run, setRun] = useState('spectral-normalization-11'), [z, setZ] = useState(firstInput), file = useFile(`model-${run}.json`, near);
  return <FlowLab id="spectral-generator" label="Where does one random input land?"><div ref={box}><Saved file={file} controls={<RunPick value={run} onChange={setRun} />}>{fit => {
    const out = (v, layers = fit.generator_layers) => frozenForward(v, layers).value, now = out(z), back = [...z].reverse(), swapped = out(back), both = out(back, swappedGenerator(fit.generator_layers));
    return <>
      <Plot {...inkPlane} label={`The generator sends ${vec(z, 2)} to ${vec(now)}`}>
        {(px, py) => <g><Cloud px={px} py={py} points={fit.generated} c={ink.muted} /><Mark x={px(swapped[0])} y={py(swapped[1])} shape="square" size={4} c={ink.computed} /><Mark x={px(both[0])} y={py(both[1])} size={6.4} c={ink.param} hollow /><Mark x={px(now[0])} y={py(now[1])} size={3.4} c={ink.text} /></g>}
      </Plot>
      <FlowControls>
        <RunPick value={run} onChange={setRun} />
        {['First', 'Second'].map((name, i) => <FlowSlider key={name} name={`${name} random number`} value={z[i]} min={-3} max={3} step={0.1} format={two} onChange={v => setZ(replace(z, i, v))} />)}
      </FlowControls>
      <Key items={[{ name: `output ${vec(now)}`, shape: 'circle', c: ink.text }, { name: `the two inputs swapped: ${vec(swapped)}`, shape: 'square', c: ink.computed }, { name: 'inputs and first-layer columns swapped', shape: 'circle', hollow: true, c: ink.param }, { name: 'the 256 saved outputs', shape: 'circle', c: ink.muted }]} />
    </>; }}</Saved></div></FlowLab>;
}
