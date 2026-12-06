import { useEffect, useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import useLessonViewport from '../useLessonViewport.js';
import { Canvas, Key, L, Mark, Pick, R, T, Table, experts, ink, num } from './MoeReaderShared.jsx';
import { Classes, Digit, Values, conditionName } from './MoeImageFigures.jsx';
import { modelTrace } from '../../../data/moe-reading-traces.js';
import examples from '../../../data/moe-examples.json';

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const upTo = n => Array.from({ length: n }, (_, i) => [i, String(i)]);
const images = Object.fromEntries(examples.examples.map(row => [row.label, row.pixels.map(v => Math.round(v * 16))]));
const zero = images[0], run0 = (weights, options) => modelTrace(weights, zero.map(v => v / 16), options);

/* The saved model (about 100 kB) is fetched once, when the first lab that needs it comes near. */
let loading = null;
const getWeights = () => {
  loading ??= fetch('/learn-assets/mixture-of-experts-transformers-moe/moe-001-17.json')
    .then(r => { if (!r.ok) throw new Error('unavailable'); return r.json(); })
    .catch(error => { loading = null; throw error; });
  return loading;
};
function ModelLab({ id, label, children }) {
  const [box, near] = useLessonViewport(), [weights, setWeights] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    setFailed(false);
    getWeights().then(w => live && setWeights(w), () => live && setFailed(true));
    return () => { live = false; };
  }, [near, attempt]);
  return <FlowLab id={id} label={label}><div ref={box}>{weights ? children(weights)
    : failed ? <><p role="alert">The saved model did not load.</p><FlowControls><button type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button></FlowControls></>
      : <p role="status">Loading the saved model…</p>}</div></FlowLab>;
}

/* ------------------------------------------------------------ one patch, any step */

const stages = [['positioned', 'Projected, with position'], ['afterAttention', 'After attention, u'], ['expertInputs', 'Expert input'], ['combined', 'Expert update'], ['afterExperts', 'After the experts'], ['final', 'Final normalized row']];
function StagePanel({ weights }) {
  const [patch, setPatch] = useState(5), [stage, setStage] = useState('combined');
  const t = useMemo(() => run0(weights), [weights]), r = t.reference;
  const row = { positioned: t.positioned, afterAttention: t.afterAttention, expertInputs: r.expertInputs, combined: r.combined, afterExperts: t.afterExperts, final: t.finalNorm.map(x => x.output) }[stage][patch];
  return <>
    <Canvas label={`Patch ${patch} of the handwritten zero and its sixteen numbers at the chosen step`} height={166}>
      {E => { const x = (E - 234) / 2; return <g><Digit x={x + 61} y={2} pixels={zero} patch={patch} /><Values x={x + 1} y={124} values={row} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Patch" value={patch} min={0} max={15} step={1} onChange={setPatch} />
      <Pick label="Step" value={stage} options={stages} onChange={setStage} />
    </FlowControls>
    <FlowReadout>Patch {patch} runs experts <strong>{r.selected[patch][0]}</strong> (gate {r.weights[patch][0].toFixed(3)}) and <strong>{r.selected[patch][1]}</strong> (gate {r.weights[patch][1].toFixed(3)}).</FlowReadout>
  </>;
}
export const StageLab = () => <ModelLab id="moe-stages" label="What does any patch hold at each step?">{w => <StagePanel weights={w} />}</ModelLab>;

/* ------------------------------------------------------------ attention between patches */

function AttentionPanel({ weights }) {
  const [patch, setPatch] = useState(2), [head, setHead] = useState(0);
  const t = useMemo(() => run0(weights), [weights]), w = t.reference.attention[head][patch], best = w.indexOf(Math.max(...w));
  return <>
    <Canvas label={`Weights with which patch ${patch} reads the sixteen patches in head ${head}`} height={166}>
      {E => { const x = (E - 164) / 2; return w.map((v, p) => { const cx = x + (p % 4) * 41, cy = 2 + (p >> 2) * 41; return <g key={p}>
        <R x={cx} y={cy} w={39} h={39} r={0} c={p === patch ? ink.text : ink.axis} sw={p === patch ? 3 : 1} fill={ink.ground} /><R x={cx + 2} y={cy + 2} w={35} h={35} r={0} c="none" fill={ink.computed} o={Math.min(0.6, v * 1.5)} />
        <T x={cx + 19.5} y={cy + 23} c={ink.text}>{v.toFixed(3)}</T></g>; }); }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Reading patch" value={patch} min={0} max={15} step={1} onChange={setPatch} />
      <FlowChoice label="Head" options={upTo(2)} value={head} onChange={setHead} />
    </FlowControls>
    <FlowReadout>Patch {patch} (white outline) reads patch <strong>{best}</strong> most in head {head}. The sixteen weights add up to 1.</FlowReadout>
  </>;
}
export const AttentionLab = () => <ModelLab id="moe-attention" label="Which patches does one patch read?">{w => <AttentionPanel weights={w} />}</ModelLab>;

/* ------------------------------------------------------------ edit the image */

function ImagePanel({ weights }) {
  const [label, setLabel] = useState(0), [pixels, setPixels] = useState(zero), [row, setRow] = useState(4), [column, setColumn] = useState(2);
  const r = useMemo(() => modelTrace(weights, pixels.map(v => v / 16)).reference, [weights, pixels]), at = row * 8 + column;
  const start = useMemo(() => modelTrace(weights, images[label].map(v => v / 16)).reference, [weights, label]);
  return <>
    <Canvas label={`The edited image beside the two experts of every patch. Predicted digit ${r.predicted}`} height={212}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 56} y={12} c={ink.input}>image</T><T x={x + 180} y={12} c={ink.text}>experts</T>
        <Digit x={x + 1} y={18} pixels={pixels} /><R x={x + 1 + column * 14} y={18 + row * 14} w={14} h={14} r={0} c="#ffcf5c" sw={2.6} />
        {r.selected.map((pair, p) => pair.map((e, s) => { const cx = x + 123 + (p % 4) * 28 + s * 14, cy = 18 + (p >> 2) * 28; return <g key={`${p}${s}`}><R x={cx} y={cy} w={13} h={27} r={0} c={experts[e]} fill={experts[e]} o={0.25} sw={1} /><T x={cx + 6.5} y={cy + 17} c={ink.text}>{e}</T></g>; }))}
        <Classes x={x} y={142} probabilities={r.classProbabilities} marked={r.predicted} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Digit" options={[[0, 'zero'], [7, 'seven']]} value={label} onChange={v => { setLabel(v); setPixels(images[v]); }} />
      <FlowSlider name="Pixel row" value={row} min={0} max={7} step={1} onChange={setRow} /><FlowSlider name="Pixel column" value={column} min={0} max={7} step={1} onChange={setColumn} />
      <FlowSlider name="Ink in this pixel" value={pixels[at]} min={0} max={16} step={1} onChange={v => setPixels(replace(pixels, at, v))} />
      <button type="button" onClick={() => setPixels(pixels.map((v, i) => (i >= 32 ? 0 : v)))}>Empty lower half</button>
      <button type="button" onClick={() => setPixels(pixels.map((v, i) => ([0, 1, 8, 9].includes(i) ? 0 : v)))}>Empty patch 0</button>
      <button type="button" onClick={() => setPixels(images[label])}>Restore</button>
    </FlowControls>
    <FlowReadout>Predicted digit: <strong>{r.predicted}</strong>. Probability of {label}: <strong>{num(r.classProbabilities[label], 6)}</strong>; with the whole image it is {num(start.classProbabilities[label], 6)}. Experts 0–3 run {r.counts.join(', ')} times.</FlowReadout>
  </>;
}
export const ImageLab = () => <ModelLab id="moe-image" label="What happens when part of the image disappears?">{w => <ImagePanel weights={w} />}</ModelLab>;

/* ------------------------------------------------------------ change the mixture */

function MixturePanel({ weights }) {
  const [temperature, setTemperature] = useState(1), [off, setOff] = useState('none');
  const disabled = off === 'none' ? null : off, r = useMemo(() => run0(weights, { temperature, disabled }).reference, [weights, temperature, disabled]);
  return <>
    <Canvas label={`The two gates of each of sixteen patches at temperature ${num(temperature, 1)}`} height={120}>
      {E => { const x = (E - 236) / 2, w = 14.7; return <g>
        {r.selected.map((pair, p) => { const h0 = 96 * r.weights[p][0]; return <g key={p}>{[[pair[0], 100 - h0, h0], [pair[1], 4, 96 - h0]].map(([e, y, h]) => <R key={e} x={x + 1 + p * w} y={y} w={w - 2.5} h={h} r={0} c={e === disabled ? ink.muted : experts[e]} fill={e === disabled ? ink.ground : experts[e]} o={e === disabled ? 1 : 0.55} dash={e === disabled ? '3 2' : undefined} sw={1.2} />)}
          {p % 5 === 0 && <T x={x + 7 + p * w} y={114} c={ink.muted}>{p}</T>}</g>; })}
        <T x={x + 118} y={114} c={ink.neutral}>patch</T>
      </g>; }}
    </Canvas>
    <Key items={experts.slice(0, 4).map((c, e) => ({ name: `expert ${e}${e === disabled ? ' (off)' : ''}`, shape: 'square', c, hollow: e === disabled }))} />
    <FlowControls>
      <FlowSlider name="Router temperature, τ" value={temperature} min={0.5} max={3} step={0.1} format={v => num(v, 1)} onChange={setTemperature} />
      <FlowChoice label="Switch off" options={[['none', 'none'], ...upTo(4)]} value={off} onChange={setOff} />
    </FlowControls>
    <FlowReadout>Predicted digit: <strong>{r.predicted}</strong>. Probability of 0: <strong>{num(r.classProbabilities[0], 6)}</strong>. {disabled !== null && (r.counts[disabled] ? `${r.counts[disabled]} of 32 chosen answers ${r.counts[disabled] === 1 ? 'is' : 'are'} replaced by zero.` : 'No patch had chosen this expert, so nothing changes.')}</FlowReadout>
  </>;
}
export const MixtureLab = () => <ModelLab id="moe-temperature" label="What changes when the gates flatten or an expert is switched off?">{w => <MixturePanel weights={w} />}</ModelLab>;

/* ------------------------------------------------------------ recorded runs */

const runName = run => `${conditionName[run.condition]}, seed ${run.seed}`;
const series = [['minibatch_ce_before', 'training batch, before the update', '#7dd5e9'], ['validation_ce_after', 'validation images, after the update', '#e4b752'], ['minibatch_aux_before', 'balance loss, before the update', '#c7a5ee']];
export function CurveLab() {
  const [run, setRun] = useState('6'), now = examples.study[run], dense = now.condition === 'dense', shown = dense ? series.slice(0, 2) : series;
  return <FlowLab id="moe-curves" label="How did one run learn?">
    <Canvas label={`Losses over 240 updates for ${runName(now)}; update ${now.selected_step} was kept`} max={460} height={218}>
      {E => { const X = s => 26 + s / 240 * (E - 44), Y = v => 182 - v / 3 * 158; return <g>
        <T x={0} y={11} a="start">loss</T><T x={Math.min(E - 30, X(now.selected_step))} y={11} c={ink.text}>kept: {now.selected_step}</T>
        {[0, 1, 2, 3].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[26, Y(v)], [E - 16, Y(v)]]} /><T x={19} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {[0, 80, 160, 240].map(s => <T key={s} x={X(s)} y={197} c={ink.muted}>{s}</T>)}<T x={E / 2} y={214}>update</T>
        <L plain c={ink.text} dash="4 3" sw={1.2} p={[[X(now.selected_step), 17], [X(now.selected_step), 182]]} />
        {shown.map(([key, , c]) => <g key={key}><L plain c={c} sw={2} p={now.curve.map(p => [X(p.step), Y(p[key])])} />{now.curve.map(p => <Mark key={p.step} x={X(p.step)} y={Y(p[key])} c={c} size={2} />)}</g>)}
      </g>; }}
    </Canvas>
    <FlowControls><Pick label="Run" value={run} options={examples.study.map((r, i) => [String(i), runName(r)])} onChange={setRun} /></FlowControls>
    <Key items={shown.map(([, name, c]) => ({ name, c, line: true }))} />
    <FlowReadout>The weights after update <strong>{now.selected_step}</strong> have the lowest recorded validation loss. They classify {now.measurements.assessment.correct} of 300 test images correctly.</FlowReadout>
    <Table caption="Every recorded loss of this run" headings={['Update', 'Batch, before', 'Balance, before', 'Validation, after']} rows={now.curve.map(p => [p.step, p.minibatch_ce_before.toFixed(3), dense ? '—' : p.minibatch_aux_before.toFixed(3), p.validation_ce_after.toFixed(3)])} />
  </FlowLab>;
}

const routed = examples.study.map((r, i) => [r, i]).filter(([r]) => r.condition !== 'dense');
export function DigitRoutesLab() {
  const [run, setRun] = useState('6'), [digit, setDigit] = useState(0), counts = examples.study[run].measurements.assessment.class_route_counts[digit];
  return <FlowLab id="moe-digit-routes" label="Where do the patches of one digit go?">
    <Canvas label={`Patches of digit ${digit} sent to experts 0 to 3: ${counts.join(', ')} of 960`} max={360} height={102}>
      {E => counts.map((c, e) => <g key={e}><T x={0} y={17 + e * 25} a="start" c={experts[e]}>E{e}</T><R x={20} y={5 + e * 25} w={Math.max(0.6, (E - 52) * c / 480)} h={16} r={0} c={experts[e]} fill={experts[e]} o={0.55} /><T x={E} y={17 + e * 25} a="end" c={ink.text}>{c}</T></g>)}
    </Canvas>
    <FlowControls><FlowSlider name="Digit" value={digit} min={0} max={9} step={1} onChange={setDigit} /><Pick label="Run" value={run} options={routed.map(([r, i]) => [String(i), runName(r)])} onChange={setRun} /></FlowControls>
    <FlowReadout>The 30 test images of digit {digit} make 30 × 16 × 2 = 960 expert choices. The busiest expert gets <strong>{num(Math.max(...counts) / 9.6, 1)}%</strong> of them.</FlowReadout>
  </FlowLab>;
}
