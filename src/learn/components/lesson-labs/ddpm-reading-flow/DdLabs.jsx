import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Clip, Dot, L, Pixels, R, T, Waiting, ink, num, useSaved } from './DdShared.jsx';
import {
  density, drawData, exactShareBelow, forwardChain, gaussianChain, mostTwoPeaked, named, reverseChain,
  scoreRows, shareBelow, trueReverse, wasserstein,
} from '../../../data/ddpm-models.js';

/* Labs of the DDPM lesson. Every lab keeps its own state. The one-dimensional labs compute
 * everything live from the two-bump data; the spiral lab reads samples saved by ddpm_2d.py and
 * the score lab runs the network saved by ddpm_1d.py. */

const fmt = (v, d = 3) => num(v, d);
const pct = v => `${(100 * v).toFixed(1)}%`;
const sup = text => String(text).replace(/[-0-9]/g, ch => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(ch)]);
/** Four decimals, or a power of ten for small positive values, so nothing nonzero prints as 0. */
const small = v => {
  if (!(v > 0)) return '0';
  if (v >= 0.001) return num(v, 4);
  const [m, e] = v.toExponential(1).split('e');
  return `${m} × 10${sup(Number(e))}`;
};
const every10 = new Set(Array.from({ length: 101 }, (_, i) => i * 10));
const LO = -3, HI = 3;

/** Histogram heights (a density estimate) of values over [lo, hi] in bins of width `bin`. */
function histogram(values, lo = LO, hi = HI, bin = 0.1) {
  const n = Math.round((hi - lo) / bin), counts = new Array(n).fill(0);
  values.forEach(v => { const i = Math.floor((v - lo) / bin); if (i >= 0 && i < n) counts[i] += 1; });
  return counts.map((c, i) => [lo + i * bin, c / values.length / bin]);
}

/** Paths of a few particles through time (upper) and the spread of all of them now (lower). */
function ChainDrawing({ E, states, steps, now, timeDown, exactDensity, refDensity, startColour }) {
  const left = 34, right = E - 6, w = right - left, px = x => left + (x - LO) / (HI - LO) * w;
  const top = 16, tall = 110, py = t => top + (timeDown ? t : 1000 - t) / 1000 * tall;
  const base = top + tall + 108, high = 78;
  const shown = steps.filter(t => (timeDown ? t <= now : t >= now));
  const paths = Array.from({ length: 12 }, (_, i) => shown.map(t => [px(Math.max(LO, Math.min(HI, states.get(t)[i]))), py(t)]));
  const bars = histogram(states.get(now));
  const curveAt = f => Array.from({ length: 181 }, (_, i) => { const x = LO + (HI - LO) * i / 180; return [x, f(x)]; });
  const exact = curveAt(exactDensity), ref = refDensity ? curveAt(refDensity) : null;
  const peak = 2.3; /* the data density's tallest point is about 2.2: one scale for every step */
  const hy = d => base - Math.min(1, d / peak) * high;
  return <g>
    {[0, 1000].filter(v => Math.abs(py(v) - py(now)) > 13).map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{String(v)}</T>)}
    <T x={left - 4} y={py(now) + 3.6} a="end" c={ink.text} b>{String(now)}</T>
    {Math.abs(py(500) - py(now)) > 13 && <T x={2} y={py(500) + 3.6} a="start" c={ink.muted}>t</T>}
    <L plain c={ink.axis} sw={1} p={[[left, top], [left, top + tall]]} />
    {paths.map((p, i) => (p.length > 1 ? <L key={i} plain c={ink.computed} sw={1} p={p} /> : null))}
    {paths.map((p, i) => <C key={`s${i}`} x={p[0][0]} y={p[0][1]} r={1.8} c={startColour} fill={startColour} />)}
    <L plain c={ink.text} sw={1} dash="4 3" p={[[left, py(now)], [right, py(now)]]} />
    <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
    {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
    {bars.map(([x, d]) => (d > 0 ? <BarRect key={x} x={px(x)} w={px(x + 0.1) - px(x)} y={hy(d)} h={base - hy(d)} /> : null))}
    {ref && <L plain c={ink.input} sw={1.4} p={ref.map(([x, d]) => [px(x), hy(d)])} />}
    <L plain c={ink.exact} sw={1.6} dash="5 4" p={exact.map(([x, d]) => [px(x), hy(d)])} />
  </g>;
}

function BarRect({ x, y, w, h }) {
  return <R x={x} y={y} w={w} h={h} c={ink.computed} fill={ink.computed} o={0.45} r={0} sw={0.6} />;
}

/* ------------------------------------------------------------ section 2: the forward process */

export function ForwardLab() {
  const s = named('linear');
  const states = useMemo(() => forwardChain(s, drawData(2000, 11), 12, every10), [s]);
  const [t, setT] = useState(250);
  const ab = s.alphaBar[t], now = states.get(t);
  const share = shareBelow(now), exact = exactShareBelow(ab);
  return <FlowLab id="dd-forward" label="What does the forward process do to the whole distribution?">
    <Canvas label={`Forward process on the two-bump data, linear schedule. Upper part: 12 points traced from step 0 down to step ${t}. Lower part: the spread of all 2,000 points at step ${t} as a histogram, with the exact density of xₜ dashed and the data density in cyan. alpha-bar is ${small(ab)}.`}
      height={16 + 110 + 108 + 20} max={340}>
      {E => <ChainDrawing E={E} states={states} steps={[...every10].sort((a, b) => a - b)} now={t} timeDown exactDensity={x => density(x, ab)} refDensity={x => density(x, 1)} startColour={ink.input} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step t" value={t} min={0} max={1000} step={10} onChange={setT} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>At step <strong>{t}</strong>, ᾱ<sub>t</sub> = <strong>{small(ab)}</strong>: every point keeps <strong>{fmt(Math.sqrt(ab), 3)}</strong> of its starting value and carries noise with standard deviation <strong>{fmt(Math.sqrt(1 - ab), 3)}</strong>. Of the 2,000 points, <strong>{pct(share)}</strong> are below zero; the exact share for x<sub>t</sub> is {pct(exact)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3: schedules */

export function ScheduleLab() {
  const { data, error } = useSaved('schedules.json');
  const [t, setT] = useState(500);
  if (!data) return <Waiting error={error} what="saved schedules" />;
  const kinds = [['linear', ink.linear], ['cosine', ink.cosine]];
  const ab = Object.fromEntries(kinds.map(([k]) => [k, named(k).alphaBar]));
  const image = k => data.digit.pixels.map((v, i) => (Math.sqrt(ab[k][t]) * v + Math.sqrt(1 - ab[k][t]) * data.noise[i] + 1) / 2);
  const snr = k => ab[k][t] / Math.max(1e-300, 1 - ab[k][t]);
  return <FlowLab id="dd-schedules" label="How much of the image is left at step t under each schedule?">
    <Canvas label={`Upper: alpha-bar against step for the linear schedule (blue) and the cosine schedule (gold), with a marker at step ${t}. Linear: ${small(ab.linear[t])}; cosine: ${small(ab.cosine[t])}. Lower: the same test digit with the same noise draw at step ${t} under each schedule.`}
      height={124 + 108} max={340}>
      {E => { const left = 44, right = E - 6, top = 12, bottom = 104;
        const px = s => left + s / 1000 * (right - left), py = v => bottom - v * (bottom - top);
        const cell = 8, size = 8 * cell, gap = 26, x0 = (E - 2 * size - gap) / 2;
        return <g>
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
          {[0, 0.5, 1].map(v => <T key={v} x={left - 8} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          {[0, 500, 1000].map(s => <T key={s} x={px(s)} y={bottom + 13} c={ink.muted} a={s === 1000 ? 'end' : s === 0 ? 'start' : 'middle'}>{String(s)}</T>)}
          {kinds.map(([k, c]) => <L key={k} plain c={c} sw={2} p={ab[k].filter((_, i) => i % 5 === 0).map((v, i) => [px(i * 5), py(v)])} />)}
          <T x={px(300)} y={py(ab.linear[300]) + 17} a="end" c={ink.linear}>linear</T>
          <T x={px(640)} y={py(ab.cosine[640]) - 10} a="start" c={ink.cosine}>cosine</T>
          <L plain c={ink.text} sw={1.6} p={[[px(t), bottom - 5], [px(t), bottom + 3]]} />
          {kinds.map(([k, c]) => <C key={k} x={px(t)} y={py(ab[k][t])} r={2.8} c={c} fill={c} />)}
          <T x={2} y={(top + bottom) / 2 + 3.6} a="start" c={ink.muted}>ᾱ</T>
          {kinds.map(([k, c], j) => <g key={k}>
            <T x={x0 + j * (size + gap) + size / 2} y={124 + 6} c={c}>{k}</T>
            <Pixels x={x0 + j * (size + gap)} y={124 + 12} cell={cell} values={image(k)} c={c} />
          </g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step t" value={t} min={0} max={1000} step={10} onChange={setT} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>At step <strong>{t}</strong> the linear schedule keeps ᾱ = <strong>{small(ab.linear[t])}</strong> of the signal’s variance ({t === 0 ? 'no noise yet' : <>signal-to-noise ratio {small(snr('linear'))}</>}); the cosine schedule keeps <strong>{small(ab.cosine[t])}</strong> ({t === 0 ? 'no noise yet' : <>ratio {small(snr('cosine'))}</>}).</FlowReadout>
  </FlowLab>;
}



/* ------------------------------------------------------------ section 7: ancestral sampling */

const variances = [['beta', 'σ² = β'], ['betaTilde', 'σ² = β̃'], ['none', 'no fresh noise']];

export function SamplerLab() {
  const s = named('linear');
  const [variance, setVariance] = useState('beta');
  const [taken, setTaken] = useState(1000);
  const states = useMemo(() => reverseChain(s, 2000, 21, variance, every10), [s, variance]);
  const t = 1000 - taken, now = states.get(t);
  const share = shareBelow(now), exact = exactShareBelow(s.alphaBar[t]);
  const w1 = t === 0 ? wasserstein(now) : null;
  return <FlowLab id="dd-sampler" label="What does ancestral sampling do, step by step, and what does the fresh noise contribute?">
    <Canvas label={`Ancestral sampling of the two-bump data with the best possible noise prediction and ${variances.find(v => v[0] === variance)[1]}. Upper part: 12 samples traced from step 1000 down to step ${t}. Lower part: all 2,000 samples at step ${t} as a histogram, with the exact density of xₜ dashed.`}
      height={16 + 110 + 108 + 20} max={340}>
      {E => <ChainDrawing E={E} states={states} steps={[...every10].sort((a, b) => b - a)} now={t} timeDown={false} exactDensity={x => density(x, s.alphaBar[t])} startColour={ink.computed} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Reverse steps taken" value={taken} min={0} max={1000} step={10} onChange={setTaken} format={v => String(v)} />
      <FlowChoice label="Fresh noise in each step" options={variances} value={variance} onChange={setVariance} />
    </FlowControls>
    <FlowReadout>After <strong>{taken}</strong> of 1,000 reverse steps (now at t = {t}), <strong>{pct(share)}</strong> of the 2,000 samples are below zero; the exact share for x<sub>t</sub> is {pct(exact)}.{w1 !== null && <> Their distance to the data is W<sub>1</sub> = <strong>{fmt(w1, 4)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: the spiral */

const spiralVariances = [['beta', 'σ² = β'], ['beta_tilde', 'σ² = β̃'], ['none', 'no fresh noise']];

export function SpiralLab() {
  const { data, error } = useSaved('ddpm-2d-chain.json');
  const [variance, setVariance] = useState('beta');
  if (!data) return <Waiting error={error} what="saved spiral samples" />;
  const chain = data.chains[variance], steps = data.steps;
  const reach = 2.4;
  const outside = steps.map(t => chain[String(t)].filter(([a, b]) => Math.abs(a) > reach || Math.abs(b) > reach).length);
  /* with no fresh noise the samples collapse onto one spot: ring it so it can be seen on the cyan data */
  const last = chain['0'], mid = [0, 1].map(k => last.reduce((sum, p) => sum + p[k], 0) / last.length);
  const clump = last.every(p => Math.hypot(p[0] - mid[0], p[1] - mid[1]) < 0.05) ? mid : null;
  return <FlowLab id="dd-spiral" label="How does the spiral come out of noise, and what happens without fresh noise?">
    <Canvas label={`Six frames of the reverse chain on the spiral, 600 of the 2,000 samples, with ${spiralVariances.find(v => v[0] === variance)[1]}: steps ${steps.join(', ')}. In the last frame the held-out data are drawn in cyan under the samples${clump ? ', and a ring marks the one spot where all the samples have landed' : ''}.`}
      height={E => { const cols = E >= 300 ? 3 : 2, size = (E - (cols - 1) * 8) / cols; return Math.ceil(6 / cols) * (size + 18); }} max={360}>
      {E => { const cols = E >= 300 ? 3 : 2, size = (E - (cols - 1) * 8) / cols;
        return <g>{steps.map((t, i) => { const x0 = (i % cols) * (size + 8), y0 = Math.floor(i / cols) * (size + 18) + 14;
          const px = v => x0 + (v + reach) / (2 * reach) * size, py = v => y0 + (reach - v) / (2 * reach) * size;
          const pts = chain[String(t)];
          return <g key={t}>
            <T x={x0 + size / 2} y={y0 - 4} c={ink.muted}>{`t = ${t}`}</T>
            <L plain close c={ink.axis} sw={1} p={[[x0, y0], [x0 + size, y0], [x0 + size, y0 + size], [x0, y0 + size]]} />
            {t === 0 && data.data.map(([a, b], j) => <Dot key={`d${j}`} x={px(a)} y={py(b)} r={1.1} c={ink.input} o={0.5} />)}
            {pts.map(([a, b], j) => (Math.abs(a) <= reach && Math.abs(b) <= reach ? <Dot key={j} x={px(a)} y={py(b)} r={1.1} c={ink.computed} o={0.8} /> : null))}
            {clump && t === 0 ? <C x={px(clump[0])} y={py(clump[1])} r={6} c={ink.computed} fill="none" sw={1.8} /> : null}
          </g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Fresh noise in each step" options={spiralVariances} value={variance} onChange={setVariance} />
    </FlowControls>
    <FlowReadout>Saved run of <Code>ddpm_2d.py</Code>, {spiralVariances.find(v => v[0] === variance)[1]}. Frames span −2.4 to 2.4 on both axes; {outside[0]} of the 600 samples at step 1000 lie outside them{outside[steps.length - 1] ? `, and ${outside[steps.length - 1]} at step 0` : ''}.</FlowReadout>
  </FlowLab>;
}

const Code = ({ children }) => <code>{children}</code>;

/* ------------------------------------------------------------ section 8: noise prediction and score */

export function ScoreLab() {
  const { data, error } = useSaved('ddpm-1d-model.json');
  const [t, setT] = useState(100);
  const s = named('linear');
  const scored = useMemo(() => (data ? scoreRows(data, t) : null), [data, t]);
  if (!data) return <Waiting error={error} what="saved noise predictor" />;
  const { rows, gap } = scored, ab = s.alphaBar[t];
  return <FlowLab id="dd-score" label="Does the trained noise predictor point along the score?">
    <Canvas label={`At step ${t}: the exact score of xₜ times the square root of one minus alpha-bar (white, dashed), and the trained network's minus eps-hat (amber), over x from −3 to 3; the density of xₜ is shaded at the bottom. The typical gap between the two curves, weighted by the density, is ${fmt(gap, 3)}.`}
      height={170} max={340}>
      {E => { const left = 30, right = E - 6, top = 12, bottom = 132, yLo = -3, yHi = 3;
        const px = x => left + (x - LO) / (HI - LO) * (right - left), py = v => bottom - (Math.max(yLo - 0.2, Math.min(yHi + 0.2, v)) - yLo) / (yHi - yLo) * (bottom - top);
        const peak = Math.max(...rows.map(r => r.d));
        const shade = rows.map(r => [px(r.x), bottom - r.d / peak * 40]);
        return <g>
          <L plain close c={ink.input} fill={ink.input} o={0.14} sw={1} p={[[px(LO), bottom], ...shade, [px(HI), bottom]]} />
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
          <L plain c={ink.axis} sw={1} dash="2 3" p={[[left, py(0)], [right, py(0)]]} />
          {[-3, 0, 3].map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={bottom + 13} c={ink.muted}>{num(v)}</T>)}
          <Clip x={left} y={top - 2} w={right - left} h={bottom - top + 4}>
            <L plain c={ink.param} sw={2} p={rows.map(r => [px(r.x), py(r.net)])} />
            <L plain c={ink.exact} sw={1.6} dash="5 4" p={rows.map(r => [px(r.x), py(r.exact)])} />
          </Clip>
                            </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step t" value={t} min={1} max={1000} step={1} onChange={setT} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>At step <strong>{t}</strong> (noise sd {fmt(Math.sqrt(1 - ab), 3)}), the network’s −ε̂ and the exact √(1 − ᾱ<sub>t</sub>) × score differ by <strong>{fmt(gap, 3)}</strong> on average, weighting each x by how much data sits there.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: why so many steps */

const stepChoices = [1, 2, 5, 10, 25, 100, 1000];

export function StepsLab() {
  const [steps, setSteps] = useState(10);
  const result = useMemo(() => {
    const s = named('cosine', steps);
    const x = gaussianChain(steps, 8000, 40 + steps);
    const worst = steps === 1 ? { t: 1, x: 0, gap: null } : mostTwoPeaked(steps);
    const parts = trueReverse(worst.x, s.alpha[worst.t], s.alphaBar[worst.t - 1]);
    const mean = parts[0].w * parts[0].mean + parts[1].w * parts[1].mean;
    const sd = worst.t > 1 ? Math.sqrt(s.beta[worst.t]) : 0;
    return { samples: x, worst, parts, mean, sd };
  }, [steps]);
  const { samples, worst, parts, mean, sd } = result;
  const share = shareBelow(samples), w1 = wasserstein(samples);
  return <FlowLab id="dd-steps" label="How many steps does a chain of Gaussian reverse steps need?">
    <Canvas label={`T = ${steps} steps of a cosine schedule. Upper: 8,000 samples from Gaussian reverse steps that use the best possible noise prediction, as a histogram, against the data density in cyan. Lower: the most two-peaked true reverse step of this chain, step ${worst.t} from xₜ = ${fmt(worst.x, 2)}, drawn in white, and DDPM's normal for that step in amber${sd ? '' : ', which at the last step adds no noise and is a single point'}.`}
      height={124 + 120} max={340}>
      {E => { const left = 6, right = E - 6, px = x => left + (x - LO) / (HI - LO) * (right - left);
        const base1 = 100, base2 = 214;
        const bars = histogram(samples);
        const data = Array.from({ length: 181 }, (_, i) => { const v = LO + (HI - LO) * i / 180; return [v, density(v)]; });
        const peak1 = Math.max(2.2, ...bars.map(b => b[1]));
        const hy1 = d => base1 - Math.min(1, d / peak1) * 82;
        const kernel = v => parts.reduce((sum, p) => sum + p.w * Math.exp(-0.5 * (v - p.mean) ** 2 / p.variance) / Math.sqrt(2 * Math.PI * p.variance), 0);
        const ddpm = v => (sd ? Math.exp(-0.5 * ((v - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI)) : 0);
        const grid = Array.from({ length: 401 }, (_, i) => LO + (HI - LO) * i / 400);
        const peak2 = Math.max(...grid.map(kernel), ...grid.map(ddpm));
        const hy2 = d => base2 - Math.min(1, d / peak2) * 78;
        return <g>
          <T x={left} y={12} a="start" c={ink.muted}>{`samples after ${steps} step${steps > 1 ? 's' : ''}`}</T>
          <L plain c={ink.axis} sw={1} p={[[left, base1], [right, base1]]} />
          {bars.map(([v, d]) => (d > 0 ? <BarRect key={v} x={px(v)} w={px(v + 0.1) - px(v)} y={hy1(d)} h={base1 - hy1(d)} /> : null))}
          <L plain c={ink.input} sw={1.6} p={data.map(([v, d]) => [px(v), hy1(d)])} />
          {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={base1 + 13} c={ink.muted}>{num(v)}</T>)}
          <T x={left} y={base1 + 32} a="start" c={ink.muted}>{`step ${worst.t}, from xₜ = ${fmt(worst.x, 2)}`}</T>
          <L plain c={ink.axis} sw={1} p={[[left, base2], [right, base2]]} />
          <L plain c={ink.exact} sw={1.8} p={grid.map(v => [px(v), hy2(kernel(v))])} />
          {sd ? <L plain c={ink.param} sw={1.8} dash="5 4" p={grid.map(v => [px(v), hy2(ddpm(v))])} />
            : <L c={ink.param} sw={2.2} p={[[px(mean), base2], [px(mean), base2 - 80]]} />}
          <C x={px(worst.x)} y={base2} r={2.6} c={ink.computed} fill={ink.computed} />
          {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={base2 + 13} c={ink.muted}>{num(v)}</T>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Number of steps T" options={stepChoices.map(k => [k, String(k)])} value={steps} onChange={setSteps} />
    </FlowControls>
    <FlowReadout>With <strong>{steps}</strong> step{steps > 1 ? 's' : ''}, <strong>{pct(share)}</strong> of the 8,000 samples fall below zero (the data: 35.0%), and their distance to the data is W<sub>1</sub> = <strong>{fmt(w1, 4)}</strong>. {worst.gap === null
      ? <>The one reverse step starts from pure noise, so the true step is the data distribution itself, two bumps; DDPM’s last step adds no noise and puts every sample at the mean, {fmt(mean, 3)}.</>
      : <>The most two-peaked true reverse step is step <strong>{worst.t}</strong>, from x<sub>t</sub> = {fmt(worst.x, 2)}: its two parts sit <strong>{fmt(worst.gap, 2)}</strong> standard deviations apart{worst.gap > 2 ? ', so it has two peaks and no single normal can match it' : ', close enough that it has one peak and a normal fits it well'}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: sampled digits */

const digitRuns = [['plain', 'Algorithm 2 as written'], ['clipped', 'guess of x₀ clipped']];

export function DigitsLab() {
  const { data, error } = useSaved('digits-samples.json');
  const [run, setRun] = useState('plain');
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const { samples, labels, sure } = data[run];
  const confident = sure.filter(p => p > 0.9).length;
  const lo = Math.min(...samples.flat()), hi = Math.max(...samples.flat());
  return <FlowLab id="dd-digits" label="What do the sampled digits look like, and what does clipping the guess change?">
    <Canvas label={`The first 24 of the 500 sampled digits from the run "${digitRuns.find(r => r[0] === run)[1]}", each with the digit the classifier assigns to it below; bright labels mark samples the classifier is more than 90% sure about. Labels in order: ${labels.join(', ')}.`}
      height={E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4); return Math.ceil(24 / cols) * (8 * cell + 20) + 4; }} max={360}>
      {E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4), size = 8 * cell, gap = (E - cols * size) / (cols - 1);
        return <g>{samples.map((values, i) => { const x = (i % cols) * (size + gap), y = Math.floor(i / cols) * (size + 20);
          return <g key={i}>
            <Pixels x={x} y={y + 2} cell={cell} values={values.map(v => (v + 1) / 2)} c={ink.computed} />
            <T x={x + size / 2} y={y + size + 15} c={sure[i] > 0.9 ? ink.text : ink.muted}>{String(labels[i])}</T>
          </g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Sampling run" options={digitRuns} value={run} onChange={setRun} />
    </FlowControls>
    <FlowReadout>Saved run of <Code>ddpm_digits.py</Code>. Of these 24 samples, the classifier is more than 90% sure about <strong>{confident}</strong>. Their pixel values run from <strong>{fmt(lo, 2)}</strong> to <strong>{fmt(hi, 2)}</strong>{lo < -1 || hi > 1 ? '; the data run from −1 to 1, and pixels outside that range are drawn as black or white' : ', the same range as the data'}.</FlowReadout>
  </FlowLab>;
}
