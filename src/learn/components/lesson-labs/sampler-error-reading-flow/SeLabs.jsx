import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Dot, Figure, Key, L, Pick, R, T, Waiting, ink, num, useSaved } from './SeShared.jsx';
import { fineNoise, grid, groupNoise, guided, meanGap, network, normals, scaled, solve, stepsFor, stochastic } from '../../../data/sampler-error-models.js';
import { gridNames, solverStyle } from './SeFigures.jsx';

/* Labs of the sampler-error lesson. Every number is computed in the browser from the saved weights;
 * only the fine reference end points come from page_data.py. */

const LN = [Math.log(0.002), Math.log(80)];
const ticks = [[0.002, '0.002'], [0.1, '0.1'], [1, '1'], [10, '10'], [80, '80']];
const show = v => (v >= 100 ? v.toFixed(0) : v >= 0.01 ? Number(v.toPrecision(3)).toString() : Number(v.toPrecision(2)).toString());

/** Paths against log noise level; the value axis grows until every path fits. */
function Paths({ E, fine, few, levels, fineLevels, top = 22, bottom = 162, dots = true, view }) {
  const left = 30, right = E - 14;
  const reach = Math.max(1.6, ...few.flat().map(Math.abs), ...fine.flat().map(Math.abs)) * 1.06, low = view ? view[0] : -reach, high = view ? view[1] : reach;
  const px = s => left + 6 + (Math.log(Math.max(s, 0.002)) - LN[0]) / (LN[1] - LN[0]) * (right - left - 6), py = v => top + (high - v) / (high - low) * (bottom - top);
  const mark = reach < 2.6 ? 1 : reach < 5.5 ? 2 : reach < 12 ? 5 : Number((reach * 0.6).toPrecision(1));
  return <g>
    <T x={2} y={11} a="start" c={ink.text}>value ÷ √(1 + σ²)</T>
    <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
    {(view ? view[2] : [-mark, 0, mark]).map(v => <T key={v} x={left - 3} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
    {ticks.map(([s, text], i) => <T key={text} x={i === 4 ? right + 10 : i ? px(s) : left - 2} a={i === 4 ? 'end' : i ? 'middle' : 'start'} y={bottom + 13} c={ink.muted}>{text}</T>)}
    <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>noise level σ (log scale)</T>
    {fine.map((p, i) => <L key={i} plain c={ink.exact} sw={1.4} dash="5 4" p={p.map((v, j) => [px(fineLevels[j]), py(v)])} />)}
    {few.map((p, i) => <g key={i}><L plain c={ink.computed} sw={1.7} p={p.map((v, j) => [px(levels[j]), py(v)])} />
      {dots && p.map((v, j) => <Dot key={j} x={px(levels[j])} y={py(v)} r={levels.length > 30 ? 1.3 : 2} c={ink.computed} o={1} />)}</g>)}
  </g>;
}

const shown = [15, 50, 66, 74, 110, 160, 190]; // seven of the 200 starts
const callChoices = [7, 11, 15, 19, 23, 31, 47, 63];
const fineGrid = grid('log', 160);

/** Section 1: one start with the saved network, fine steps and 15 Euler steps. */
const oneStart = 80 * 0.52584; // the start of quantile 0.7005
export function PathFigure() {
  const net = useSaved('sampler-net.json');
  const paths = useMemo(() => {
    if (!net.data) return null;
    const D = network(net.data.networks['silu-0']), levels = grid('karras', 15), at = (p, l) => p.map((x, j) => scaled(x, l[j]));
    return { levels, few: at(solve('euler', D, oneStart, levels), levels), fine: at(solve('2M', D, oneStart, fineGrid), fineGrid) };
  }, [net.data]);
  if (!paths) return <Waiting error={net.error} what="saved network" />;
  return <Figure id="se-path">
    <Canvas label="One sampling run, drawn against the noise level, which falls from 80 at the right to 0.002 at the left. Values are divided by √(1 + σ²). The dashed path of the fine run and the violet path of 15 Euler steps start together at 0.53. They stay close at high noise, separate as the noise falls, and end at 0.8255 and 0.7846." height={196} max={360}>
      {E => <Paths E={E} fine={[paths.fine]} few={[paths.few]} levels={paths.levels} fineLevels={fineGrid} view={[0.45, 0.9, [0.5, 0.6, 0.7, 0.8]]} />}
    </Canvas>
    <Key items={[{ name: 'fine steps', line: true, dash: '5 3', c: ink.exact }, { name: '15 Euler steps, one network call per dot', shape: 'circle', c: ink.computed }]} />
  </Figure>;
}

export function SamplerLab() {
  const net = useSaved('sampler-net.json'), ref = useSaved('lab-reference.json');
  const [model, setModel] = useState('network');
  const [solver, setSolver] = useState('euler');
  const [spacing, setSpacing] = useState('karras');
  const [at, setAt] = useState(2);
  const calls = callChoices[at];
  const D = useMemo(() => (model === 'guided' ? guided(7.5) : net.data ? network(net.data.networks['silu-0']) : null), [model, net.data]);
  const levels = useMemo(() => grid(spacing, stepsFor(solver, calls)), [spacing, solver, calls]);
  const fine = useMemo(() => (D && ref.data ? shown.map(i => solve('2M', D, ref.data.start[i], fineGrid).map((x, j) => scaled(x, fineGrid[j]))) : null), [D, ref.data]);
  const few = useMemo(() => (D && ref.data ? ref.data.start.map(x => solve(solver, D, x, levels)) : null), [D, ref.data, solver, levels]);
  if (!few || !fine) return <Waiting error={net.error || ref.error} what="saved network" />;
  const ends = few.map(p => p[p.length - 1]), target = ref.data[model], gap = meanGap(ends, target);
  const wrong = ends.filter((v, i) => (v > 0) !== (target[i] > 0)).length;
  const bars = [['solver', gap, ink.computed], ...(model === 'network' ? [['model', meanGap(ref.data.network, ref.data.exact), ink.model], ['start', meanGap(ref.data.exact, ref.data.truth), ink.input]] : [])];
  const style = solverStyle[solver], n = stepsFor(solver, calls);
  return <FlowLab id="se-sampler" label="Which solver, grid and number of calls brings the solver error under the model error?">
    <Canvas label={`Seven sampling paths of the ${model === 'network' ? 'trained network' : 'guided exact denoiser'} from fixed starts at σ = 80, on the right, to σ = 0.002 and then 0, on the left, with the value divided by √(1 + σ²). White dashed: the same denoiser with fine steps. Violet with dots: ${style.name} on the ${gridNames[spacing]} grid with ${n} steps and ${calls} model calls. Below, bars on a log scale: ${bars.map(([name, v]) => `${name} error ${show(v)}`).join(', ')}.`} height={196 + bars.length * 27 + 8} max={360}>
      {E => { const x0 = 4, lo = Math.log(0.0003), hi = Math.log(40), w = v => 6 + (Math.log(Math.max(0.0003, Math.min(40, v))) - lo) / (hi - lo) * (E - 14);
        return <g><Paths E={E} fine={fine} few={shown.map(i => few[i].map((x, j) => scaled(x, levels[j])))} levels={levels} fineLevels={fineGrid} />
          {bars.map(([name, v, c], i) => { const y = 206 + i * 27; return <g key={name}><T x={x0} y={y + 6} a="start" c={ink.text}>{`${name} error ${show(v)}`}</T><R x={x0} y={y + 10} w={w(v)} h={6} c={c} fill={c} r={0} sw={0} /></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Model calls" value={at} min={0} max={callChoices.length - 1} step={1} onChange={setAt} format={i => String(callChoices[i])} />
      <FlowChoice label="Solver" options={Object.entries(solverStyle).map(([k, v]) => [k, v.name])} value={solver} onChange={setSolver} />
      <Pick label="Grid" options={Object.entries(gridNames)} value={spacing} onChange={setSpacing} />
      <Pick label="Denoiser" options={[['network', 'trained network'], ['guided', 'guided, scale 7.5']]} value={model} onChange={setModel} />
    </FlowControls>
    <FlowReadout>{style.name}, <strong>{calls}</strong> calls, {n} steps: the 200 end points lie on average <strong>{show(gap)}</strong> from the fine run of the same denoiser, and <strong>{wrong}</strong> of them end on the other side of zero.</FlowReadout>
    <Key items={[{ name: 'same denoiser, fine steps', line: true, dash: '5 3', c: ink.exact }, { name: 'your sampler', shape: 'circle', c: ink.computed }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: the same random path, or another */

const FINE = 512, COUNT = 60;
const nested = grid('karras', FINE + 1).slice(0, -1);
const forcing = seed => Array.from({ length: COUNT }, (_, i) => fineNoise(nested, normals(1000 * seed + i, FINE)));
const starts = Array.from({ length: COUNT }, (_, i) => 80 * normals(77 + i, 1)[0]);
const drawn = [0, 1, 2];

export function CouplingLab() {
  const [steps, setSteps] = useState(32);
  const [path, setPath] = useState('A');
  const A = useMemo(() => forcing(1), []), B = useMemo(() => forcing(2), []);
  const ref = useMemo(() => starts.map((x, i) => stochastic(x, nested, A[i])), [A]);
  const k = FINE / steps, levels = useMemo(() => nested.filter((_, i) => i % k === 0), [k]);
  const run = useMemo(() => starts.map((x, i) => stochastic(x, levels, groupNoise(nested, (path === 'A' ? A : B)[i], k))), [levels, path, A, B, k]);
  const gap = meanGap(run.map(p => p[p.length - 1]), ref.map(p => p[p.length - 1]));
  const thin = nested.filter((_, i) => i % 4 === 0);
  return <FlowLab id="se-coupling" label="Does a stochastic sampler with fewer steps approach the fine run?">
    <Canvas label={`Three stochastic paths from fixed starts, noise at the right and data at the left. White dashed: ${FINE} ancestral steps with noise path A. Violet: ${steps} steps ${path === 'A' ? 'that add the same noise, summed over each long step' : 'with independent noise, path B'}. Over ${COUNT} starts the end points differ by ${show(gap)} on average.`} height={196} max={360}>
      {E => <Paths E={E} fine={drawn.map(i => ref[i].filter((_, j) => j % 4 === 0).map((x, j) => scaled(x, thin[j])))} fineLevels={thin} few={drawn.map(i => run[i].map((x, j) => scaled(x, levels[j])))} levels={levels} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Steps" options={[8, 16, 32, 64, 128].map(v => [v, String(v)])} value={steps} onChange={setSteps} />
      <FlowChoice label="Added noise" options={[['A', 'same path'], ['B', 'another path']]} value={path} onChange={setPath} />
    </FlowControls>
    <FlowReadout><strong>{steps}</strong> steps on {path === 'A' ? 'the same random path' : 'another random path'}: the {COUNT} end points lie on average <strong>{show(gap)}</strong> from the fine run.</FlowReadout>
    <Key items={[{ name: `${FINE} steps, path A`, line: true, dash: '5 3', c: ink.exact }, { name: 'your run', shape: 'circle', c: ink.computed }]} />
  </FlowLab>;
}
