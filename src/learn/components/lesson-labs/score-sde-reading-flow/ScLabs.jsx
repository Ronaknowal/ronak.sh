import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, L, Pixels, R, T, Waiting, ink, num, useSaved } from './ScShared.jsx';
import {
  blurredParts, dataDensity, dataVariance, density, drawData, forwardRun, histogram, langevinRun, mean, mixDensity, ncsnSigmas,
  sampler, shareBelow, ve, vp, wasserstein,
} from '../../../data/score-sde-models.js';

/* Labs of the score-based models lesson. Every lab keeps its own state. The one-dimensional
 * labs compute everything live from the two-bump data with the exact score; the digit lab
 * reads samples saved by score_sde_digits.py. */

const fmt = (v, d = 3) => num(v, d);
const pct = v => `${(100 * v).toFixed(1)}%`;
const COUNT = 4000;
/** W1 of 4,000 fresh draws from the data: the distance sampling noise alone gives. */
const floor = (() => { let cached = null; return () => (cached ??= wasserstein(drawData(COUNT, 99))); })();

/** A histogram of samples against the data density and, optionally, a dashed target density. */
function Spread({ E, values, target, lo = -3, hi = 3, marks = [], height = 110 }) {
  const left = 6, right = E - 6, base = height - 18, top = 8;
  const px = x => left + (x - lo) / (hi - lo) * (right - left);
  const bin = (hi - lo) / 60, bars = histogram(values, lo, hi, bin);
  const grid = Array.from({ length: 241 }, (_, i) => lo + (hi - lo) * i / 240);
  const data = grid.map(x => [x, dataDensity(x)]);
  const peak = Math.max(2.3, ...bars.map(b => b[1]));
  const py = d => base - Math.min(1, d / peak) * (base - top);
  const ticks = hi > 5 ? [-10, 0, 10] : [-2, 0, 2];
  return <g>
    {bars.map(([x, d]) => (d > 0 ? <R key={x} x={px(x)} y={py(d)} w={px(x + bin) - px(x)} h={base - py(d)} c={ink.computed} fill={ink.computed} o={0.45} r={0} sw={0.6} /> : null))}
    <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
    {ticks.map(v => <T key={v} x={px(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
    <L plain c={ink.input} sw={1.6} p={data.map(([x, d]) => [px(x), py(d)])} />
    {target && <L plain c={ink.exact} sw={1.5} dash="5 4" p={grid.map(x => [px(x), py(target(x))])} />}
    {marks.map(m => <L key={m.x} plain c={m.c} sw={2} dash={m.dash} p={[[px(m.x), base + 3], [px(m.x), top + 6]]} />)}
  </g>;
}

/* ------------------------------------------------------------ section 3: annealed Langevin dynamics */

const langevinModes = [['data', 'data score only'], ['one', 'one level, σ = 4'], ['annealed', 'ten levels, annealed']];

export function LangevinLab() {
  const [mode, setMode] = useState('annealed');
  const [done, setDone] = useState(10);
  const run = useMemo(() => langevinRun(mode), [mode]);
  const now = run.after[done], block = done > 0 ? run.blocks[done - 1] : null;
  const share = shareBelow(now), w1 = wasserstein(now);
  const target = block && block.sigma > 0 ? x => mixDensity(blurredParts(block.sigma), x) : null;
  return <FlowLab id="sc-langevin" label="Which Langevin run puts the right share of points in each bump?">
    <Canvas label={`Langevin dynamics, ${langevinModes.find(m => m[0] === mode)[1]}, after ${done} of 10 blocks of 100 steps. Histogram of the 4,000 points in violet against the data density in cyan${target ? `, with the density this block samples, the data blurred by noise of standard deviation ${fmt(block.sigma, 3)}, dashed` : ''}. ${pct(share)} of the points are below zero.`}
      height={124} max={340}>
      {E => <Spread E={E} values={now} target={target} height={124} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Score used" options={langevinModes} value={mode} onChange={setMode} />
      <FlowSlider name="Blocks of 100 steps done" value={done} min={0} max={10} step={1} onChange={setDone} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>{done === 0 ? <>Start: 4,000 points spread evenly over −3 to 3, <strong>{pct(share)}</strong> of them below zero.</>
      : <>After block <strong>{done}</strong> ({block.sigma > 0 ? <>score of the data blurred by σ = {fmt(block.sigma, 3)}</> : 'the data score'}, step size {fmt(block.step, 5)}), <strong>{pct(share)}</strong> of the points are below zero (the data: 35.0%) and their distance to the data is W<sub>1</sub> = <strong>{fmt(w1, 3)}</strong>. Sampling noise alone puts 4,000 true draws {fmt(floor(), 3)} away.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: the forward SDEs */

const sdeChoices = [['vp', 'VP SDE'], ['ve', 'VE SDE']];

export function ForwardSdeLab() {
  const [kind, setKind] = useState('vp');
  const [step, setStep] = useState(10);
  const sde = useMemo(() => (kind === 've' ? ve() : vp()), [kind]);
  const states = useMemo(() => forwardRun(sde, 2000, 7), [sde]);
  const t = step / 50, now = states[step];
  const [scale, variance] = sde.kernel(t);
  const reach = kind === 've' ? 12 : 3;
  const sd = Math.sqrt(now.reduce((a, v) => a + (v - mean(now)) ** 2, 0) / now.length);
  const exactSd = Math.sqrt(scale * scale * dataVariance + variance);
  return <FlowLab id="sc-forward" label="How do the VE and VP SDEs blur the data over time?">
    <Canvas label={`${sdeChoices.find(c => c[0] === kind)[1]} at time t = ${fmt(t, 2)}. Upper: twelve of the 2,000 points traced from t = 0 at the top down to the dashed line at t = ${fmt(t, 2)}. Lower: all 2,000 points at that time as a violet histogram over −${reach} to ${reach}, with the exact density of x(t) dashed and the data density in cyan.`}
      height={110 + 124} max={340}>
      {E => { const left = 6, right = E - 58, lo = -reach, hi = reach, px = x => left + (Math.max(lo, Math.min(hi, x)) - lo) / (hi - lo) * (right - left);
        const top = 12, tall = 90, py = k => top + k / 50 * tall;
        return <g>
          {Array.from({ length: 12 }, (_, i) => <L key={i} plain c={ink.computed} sw={1} p={states.slice(0, step + 1).map((s, k) => [px(s[i]), py(k)])} />)}
          {Array.from({ length: 12 }, (_, i) => <C key={`s${i}`} x={px(states[0][i])} y={py(0)} r={1.8} c={ink.input} fill={ink.input} />)}
          <L plain c={ink.text} sw={1} dash="4 3" p={[[left, py(step)], [right, py(step)]]} />
          {step > 6 && <T x={right + 4} y={py(0) + 3.6} a="start" c={ink.muted}>t = 0</T>}
          <T x={right + 4} y={py(step) + 3.6} a="start" c={ink.text}>{`t = ${fmt(t, 2)}`}</T>
          <SpreadAt E={E} values={now} sde={sde} t={t} reach={reach} top={110} right={right} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Forward SDE" options={sdeChoices} value={kind} onChange={setKind} />
      <FlowSlider name="Time t" value={step} min={0} max={50} step={1} onChange={setStep} format={v => fmt(v / 50, 2)} />
    </FlowControls>
    <FlowReadout>At t = <strong>{fmt(t, 2)}</strong> every point is multiplied by <strong>{fmt(scale, 3)}</strong> and carries noise of standard deviation <strong>{fmt(Math.sqrt(variance), 3)}</strong>. The 2,000 simulated points have standard deviation <strong>{fmt(sd, 3)}</strong>; the exact value is {fmt(exactSd, 3)}.</FlowReadout>
  </FlowLab>;
}

/** The lower part of the forward lab: histogram of x(t) against its exact density, offset by `top`. */
function SpreadAt({ E, values, sde, t, reach, top, right }) {
  const left = 6, lo = -reach, hi = reach, base = top + 100, high = 86;
  const px = x => left + (x - lo) / (hi - lo) * (right - left);
  const bin = (hi - lo) / 60, bars = histogram(values, lo, hi, bin);
  const grid = Array.from({ length: 241 }, (_, i) => lo + (hi - lo) * i / 240);
  const peak = reach > 5 ? 0.6 : 2.3;
  const py = d => base - Math.min(1, d / peak) * high;
  const ticks = reach > 5 ? [-10, 0, 10] : [-2, 0, 2];
  return <g>
    {bars.map(([x, d]) => (d > 0 ? <R key={x} x={px(x)} y={py(d)} w={px(x + bin) - px(x)} h={base - py(d)} c={ink.computed} fill={ink.computed} o={0.45} r={0} sw={0.6} /> : null))}
    <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
    {ticks.map(v => <T key={v} x={px(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
    <L plain c={ink.input} sw={1.4} p={grid.map(x => [px(x), py(dataDensity(x))])} />
    <L plain c={ink.exact} sw={1.6} dash="5 4" p={grid.map(x => [px(x), py(density(sde, x, t))])} />
  </g>;
}

/* ------------------------------------------------------------ section 6: predictor and corrector */

const samplerChoices = [['sde', 'reverse SDE'], ['pc', 'predictor–corrector']];
const stepChoices = [5, 10, 20, 50, 100, 1000];

export function SamplerLab() {
  const [kind, setKind] = useState('sde');
  const [steps, setSteps] = useState(20);
  const out = useMemo(() => sampler(ve(), kind, steps, COUNT, 11).samples, [kind, steps]);
  const share = shareBelow(out), w1 = wasserstein(out);
  const calls = kind === 'pc' ? 2 * steps - 1 : steps;
  return <FlowLab id="sc-sampler" label="How do the number of steps and a corrector change the samples?">
    <Canvas label={`${steps} steps of the ${samplerChoices.find(c => c[0] === kind)[1]} sampler for the VE SDE with the exact score: 4,000 samples as a violet histogram against the data density in cyan. ${pct(share)} are below zero.`}
      height={124} max={340}>
      {E => <Spread E={E} values={out} height={124} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Sampler" options={samplerChoices} value={kind} onChange={setKind} />
      <FlowChoice label="Steps N" options={stepChoices.map(k => [k, String(k)])} value={steps} onChange={setSteps} />
    </FlowControls>
    <FlowReadout>With <strong>{steps}</strong> steps ({calls} score evaluations), <strong>{pct(share)}</strong> of the samples fall below zero (the data: 35.0%) and their distance to the data is W<sub>1</sub> = <strong>{fmt(w1, 3)}</strong>. Sampling noise alone puts 4,000 true draws {fmt(floor(), 3)} away.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: a wrong start */

const sigmaChoices = [1, 2, 4, 8];
const processChoices = [['sde', 'reverse SDE'], ['ode', 'flow ODE']];
const startChoices = [['prior', 'N(0, σₘₐₓ²)'], ['exact', 'true p₁']];

export function PriorLab() {
  const [sigmaMax, setSigmaMax] = useState(1);
  const [kind, setKind] = useState('ode');
  const [start, setStart] = useState('prior');
  const out = useMemo(() => sampler(ve(0.01, sigmaMax), kind, 1000, COUNT, 13, { start, stratified: true }).samples, [sigmaMax, kind, start]);
  const m = mean(out), share = shareBelow(out), w1 = wasserstein(out);
  return <FlowLab id="sc-prior" label="Which sampler forgives a wrong starting distribution?">
    <Canvas label={`VE SDE with σₘₐₓ = ${sigmaMax}, exact score, 1,000 steps of the ${processChoices.find(c => c[0] === kind)[1]}, started from ${start === 'exact' ? 'the true p₁' : `N(0, ${sigmaMax}²)`}. 4,000 samples as a violet histogram against the data density in cyan; the solid white line marks the samples' mean, ${fmt(m, 3)}, and the dashed cyan line the data's mean, 0.17.`}
      height={124} max={340}>
      {E => <Spread E={E} values={out} height={124} marks={[{ x: 0.17, c: ink.input, dash: '4 3' }, { x: m, c: ink.text }]} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Largest noise σₘₐₓ" options={sigmaChoices.map(k => [k, String(k)])} value={sigmaMax} onChange={setSigmaMax} />
      <FlowChoice label="Process" options={processChoices} value={kind} onChange={setKind} />
      <FlowChoice label="Start from" options={startChoices} value={start} onChange={setStart} />
    </FlowControls>
    <FlowReadout>Mean <strong>{fmt(m, 3)}</strong> (the data: 0.17), <strong>{pct(share)}</strong> below zero (the data: 35.0%), distance to the data W<sub>1</sub> = <strong>{fmt(w1, 3)}</strong>. Sampling noise alone puts 4,000 true draws {fmt(floor(), 3)} away.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: sampled digits */

const digitRuns = [['sde', 'reverse SDE'], ['pc', 'predictor–corrector'], ['ode', 'flow ODE']];

export function DigitsLab() {
  const { data, error } = useSaved('digits-sde-samples.json');
  const [run, setRun] = useState('sde');
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const { samples, labels, sure } = data[run];
  const confident = sure.filter(p => p > 0.9).length;
  return <FlowLab id="sc-digits" label="What do the three samplers draw from the same network?">
    <Canvas label={`The first 24 of the 500 digits sampled with the ${digitRuns.find(r => r[0] === run)[1]}, each with the digit a classifier assigns to it below; bright labels mark samples the classifier is more than 90% sure about. Labels in order: ${labels.join(', ')}.`}
      height={E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4); return Math.ceil(24 / cols) * (8 * cell + 20) + 4; }} max={360}>
      {E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4), size = 8 * cell, gap = (E - cols * size) / (cols - 1);
        return <g>{samples.map((values, i) => { const x = (i % cols) * (size + gap), y = Math.floor(i / cols) * (size + 20);
          return <g key={i}>
            <Pixels x={x} y={y + 2} cell={cell} values={values.map(v => (v + 1) / 2)} c={ink.computed} />
            <T x={x + size / 2} y={y + size + 15} c={sure[i] > 0.9 ? ink.text : ink.muted}>{String(labels[i])}</T>
          </g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Sampler" options={digitRuns} value={run} onChange={setRun} />
    </FlowControls>
    <FlowReadout>Saved run of <code>score_sde_digits.py</code>, all three samplers starting from the same 500 noise images. Of these 24 samples, the classifier is more than 90% sure about <strong>{confident}</strong>.{run === 'ode' ? <> The ODE solver used <strong>{data.ode.evaluations}</strong> score evaluations.</> : ''}</FlowReadout>
  </FlowLab>;
}
