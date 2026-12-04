import { useMemo, useRef, useState } from 'react';
import { gaussianProcessData as data } from '../../../data/gaussian-process-data.js';
import { createConditioner, forecastFromPrefix, normal95, scoreForecast, spatialKernel } from '../../../data/gaussian-process-model.js';
import { grid, initialObservations, normalPdf, posteriorOnGrid } from '../../../data/gaussian-process-flow.js';
import { Investigation } from '../LessonInvestigation.jsx';
import {
  Axes, Canvas, Diamond, Key, Label, NumberSlider, bandPath, clampX, ink, plotFrame, points, round, scales, sig, textWidth,
} from './GpShared.jsx';
import { ForecastPlot, ResidualStrip, monthLabel } from './GpFigures.jsx';

/* ============================================================ §2 · one reading, one target */

const sliceNoise = 0.25;
const sliceStart = { rho: 0.5, reading: 2 };

function sliceState(rho, reading) {
  const total = 1 + sliceNoise;
  const mean = rho * reading / total;
  const variance = 1 - rho * rho / total;
  const sd = Math.sqrt(variance);
  const obsSd = Math.sqrt(variance + sliceNoise);
  return { mean, variance, sd, obsSd, latent: [mean - normal95 * sd, mean + normal95 * sd], observation: [mean - normal95 * obsSd, mean + normal95 * obsSd] };
}

function JointSlice({ rho, reading, s }) {
  const ticks = [-3, 0, 3];
  const describe = `Equal-density ellipses of the joint Gaussian of the reading y₀ (across) and the target value f* (up), covariance ${round(rho, 2)}, noise variance 0.25. The vertical slice at y₀ = ${round(reading, 2)} meets the ellipses around f* = ${round(s.mean, 4)}; the bracket on the slice spans the latent 95% interval [${round(s.latent[0], 3)}, ${round(s.latent[1], 3)}].`;
  return <Canvas label={describe} maxWidth={520} height={(W, fs) => {
    const side = Math.min(W - textWidth('−3', fs) - 24, 340);
    return 1.6 * fs + 1.9 * fs + side * 0.85 + 2.6 * fs + 18;
  }}>{({ width: W, fs }) => {
    const left = textWidth('−3', fs) + 14;
    const side = Math.min(W - left - 10, 340);
    const top = 1.6 * fs + 1.9 * fs;
    const box = { left, right: left + side, top, bottom: top + side * 0.85 };
    const { x, y } = scales({ ...box, domain: [-4, 4], range: [-3.4, 3.4] });
    const total = 1 + sliceNoise;
    const contours = [1, 2].map(level => Array.from({ length: 121 }, (_, i) => {
      const angle = 2 * Math.PI * i / 120;
      const a = Math.sqrt(total) * level * Math.cos(angle);
      const b = rho / Math.sqrt(total) * level * Math.cos(angle) + Math.sqrt(1 - rho * rho / total) * level * Math.sin(angle);
      return [a, b];
    }));
    const clip = v => Math.max(-3.4, Math.min(3.4, v));
    return <>
      <line className="gpf-guide" x1={box.left} x2={box.right} y1={y(0)} y2={y(0)} />
      <line className="gpf-guide" x1={x(0)} x2={x(0)} y1={box.top} y2={box.bottom} />
      {contours.map((pts, i) => <polyline key={i} fill="none" stroke={ink.sample} strokeWidth={i ? 1.4 : 2} points={points(pts, x, y)} />)}
      <line stroke={ink.target} strokeWidth="2" strokeDasharray="5 4" x1={x(reading)} x2={x(reading)} y1={box.top} y2={box.bottom} />
      <Label x={clampX(x(reading), textWidth(`slice y₀ = ${round(reading, 2)}`, fs), W)} y={box.top - 2.25 * fs} anchor="middle" fill={ink.target}>slice y₀ = {round(reading, 2)}</Label>
      <line stroke={ink.mean} strokeWidth="5" strokeLinecap="butt" x1={x(reading)} x2={x(reading)} y1={y(clip(s.latent[0]))} y2={y(clip(s.latent[1]))} />
      <circle cx={x(reading)} cy={y(s.mean)} r="5.5" fill={ink.mean} stroke="#050505" strokeWidth="1.4" />
      <Axes box={box} sx={x} sy={y} xTicks={ticks} yTicks={ticks} fs={fs} width={W} formatX={v => round(v)} formatY={v => round(v)} xTitle="reading y₀" yTitle="target f*" />
    </>;
  }}</Canvas>;
}

function SliceDensities({ s, reading }) {
  const xs = Array.from({ length: 201 }, (_, i) => -5 + i * 0.05);
  const yTicks = [0, 0.3, 0.6];
  const describe = `Densities of the target value: the prior N(0, 1) dashed and, given y₀ = ${round(reading, 2)}, N(${round(s.mean, 4)}, ${round(s.variance, 4)}) solid. Below the axis, the latent 95% interval [${round(s.latent[0], 3)}, ${round(s.latent[1], 3)}] and the wider new-observation interval [${round(s.observation[0], 3)}, ${round(s.observation[1], 3)}].`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(140, Math.min(200, W * 0.32)) }).height + 2 * 2.2 * fs}>{({ width: W, fs }) => {
    const { box, height } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(140, Math.min(200, W * 0.32)) });
    const { x, y } = scales({ ...box, domain: [-5, 5], range: [0, 0.72] });
    const lane = (index, [a, b], colour, dash, name) => {
      const yy = height + index * 2.2 * fs + 0.4 * fs;
      const lo = Math.max(-5, a);
      const hi = Math.min(5, b);
      const textW = textWidth(name, fs);
      const mid = (x(lo) + x(hi)) / 2;
      return <g key={name}>
        <line stroke={colour} strokeWidth="2.4" strokeDasharray={dash} x1={x(lo)} x2={x(hi)} y1={yy + 1.4 * fs} y2={yy + 1.4 * fs} />
        <line stroke={colour} strokeWidth="2" x1={x(lo)} x2={x(lo)} y1={yy + 1.4 * fs - 5} y2={yy + 1.4 * fs + 5} />
        <line stroke={colour} strokeWidth="2" x1={x(hi)} x2={x(hi)} y1={yy + 1.4 * fs - 5} y2={yy + 1.4 * fs + 5} />
        <Label x={clampX(mid, textW, W)} y={yy + 0.85 * fs} anchor="middle" fill={colour}>{name}</Label>
      </g>;
    };
    return <>
      <polyline fill="none" stroke={ink.sample} strokeWidth="2" strokeDasharray="6 4" points={points(xs.map(v => [v, normalPdf(v)]), x, y)} />
      <polyline fill="none" stroke={ink.mean} strokeWidth="2.6" points={points(xs.map(v => [v, normalPdf((v - s.mean) / s.sd) / s.sd]), x, y)} />
      <Axes box={box} sx={x} sy={y} xTicks={[-4, -2, 0, 2, 4]} yTicks={yTicks} fs={fs} width={W} formatX={v => round(v)} xTitle="target value f*" yTitle="density" />
      {lane(0, s.latent, ink.mean, undefined, 'latent 95%')}
      {lane(1, s.observation, ink.limits, '6 4', 'new reading 95%')}
    </>;
  }}</Canvas>;
}

export function SliceLab() {
  const [state, setState] = useState(sliceStart);
  const s = sliceState(state.rho, state.reading);
  const set = patch => setState(current => ({ ...current, ...patch }));
  return <Investigation id="gp-one-reading" kicker="Investigation" title="Slice the joint Gaussian at the observed reading">
    <Key items={[
      { name: 'joint density, 1 and 2 standard deviations', colour: ink.sample },
      { name: 'slice at the observed reading', colour: ink.target, dash: '5 4' },
      { name: 'updated mean and latent 95% interval', colour: ink.mean },
      { name: 'prior density of f*', colour: ink.sample, dash: '6 4' },
    ]} />
    <JointSlice rho={state.rho} reading={state.reading} s={s} />
    <SliceDensities s={s} reading={state.reading} />
    <div className="gpf-controls">
      <NumberSlider label="Covariance ρ" value={state.rho} min={-0.9} max={0.9} step={0.05} onChange={rho => set({ rho })} />
      <NumberSlider label="Reading y₀" value={state.reading} min={-3} max={3} step={0.1} decimals={1} onChange={reading => set({ reading })} />
      <button type="button" className="gpf-reset" onClick={() => setState(sliceStart)}>Reset</button>
    </div>
    <p className="gpf-readout" aria-live="polite">
      Mean ρ × y₀ / 1.25 = {round(s.mean, 4)}; latent variance 1 − ρ² / 1.25 = {round(s.variance, 4)} (standard deviation {round(s.sd, 4)}).
      {' '}Latent 95% interval [{round(s.latent[0], 3)}, {round(s.latent[1], 3)}]; a new reading at the target: [{round(s.observation[0], 3)}, {round(s.observation[1], 3)}].
      {state.rho === 0 ? ' With ρ = 0 the slice cuts the ellipses at their widest, so the updated curve is the prior curve.' : ''}
    </p>
  </Investigation>;
}

/* ============================================================ §3 · drag the readings */

const posteriorStart = { length: 1, observations: initialObservations.map(row => ({ id: row.id, x: row.x, y: row.y })) };
const snap = (value, step) => Math.round(value / step) * step;

function PosteriorDrawing({ state, setState, result }) {
  const svgRef = useRef(null);
  const [active, setActive] = useState(null);
  const yTicks = [-2, 0, 2];
  const move = (id, patch) => setState(current => ({ ...current, observations: current.observations.map(row => (row.id === id ? { ...row, ...patch } : row)) }));
  const clampXv = v => Math.max(-1, Math.min(4, Number(snap(v, 0.05).toFixed(2))));
  const clampYv = v => Math.max(-2.5, Math.min(2.5, Number(snap(v, 0.05).toFixed(2))));
  const describe = `Posterior with RBF length ${round(state.length, 2)} given readings ${state.observations.map(row => `(${round(row.x, 2)}, ${round(row.y, 2)})`).join(' and ')}: mean, latent 95% band and new-observation limits from −1 to 4. At x = 1 the mean is ${round(result.targetMean[0], 4)} with latent variance ${round(result.targetVariance[0], 4)}; at x = 4 the mean is ${round(result.targetMean[1], 4)} with latent variance ${round(result.targetVariance[1], 4)}. Drag a reading, or focus it and use the arrow keys.`;
  return <Canvas label={describe} maxWidth={760} svgProps={{ ref: svgRef }} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(170, Math.min(270, W * 0.45)), top: 1.6 * fs }).height}>{({ width: W, fs }) => {
    const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(170, Math.min(270, W * 0.45)), top: 1.6 * fs });
    const { x, y } = scales({ ...box, domain: [-1.25, 4.25], range: [-3, 3] });
    const fromEvent = event => {
      const rect = svgRef.current.getBoundingClientRect();
      const px = (event.clientX - rect.left) * (W / rect.width);
      const py = (event.clientY - rect.top) * (W / rect.width);
      return { x: -1.25 + 5.5 * (px - box.left) / (box.right - box.left), y: -3 + 6 * (box.bottom - py) / (box.bottom - box.top) };
    };
    const clip = v => Math.max(-3, Math.min(3, v));
    return <>
      <path d={bandPath(grid, result.mean.map((m, i) => clip(m - normal95 * result.latentSD[i])), result.mean.map((m, i) => clip(m + normal95 * result.latentSD[i])), x, y)} fill={ink.band} fillOpacity="0.22" />
      {[-1, 1].map(side => <polyline key={side} fill="none" stroke={ink.limits} strokeWidth="1.6" strokeDasharray="6 4" points={points(grid.map((v, i) => [v, clip(result.mean[i] + side * normal95 * result.observationSD[i])]), x, y)} />)}
      <polyline fill="none" stroke={ink.mean} strokeWidth="2.6" points={points(grid.map((v, i) => [v, result.mean[i]]), x, y)} />
      {[1, 4].map((v, i) => <g key={v}>
        <line className="gpf-leader" strokeDasharray="3 3" x1={x(v)} x2={x(v)} y1={box.top} y2={box.bottom} />
        <Label x={clampX(x(v), textWidth(`x = ${v}`, fs), W)} y={box.top - 2.25 * fs} anchor="middle" fill={ink.target}>x = {v}</Label>
        <Diamond cx={x(v)} cy={y(clip(result.targetMean[i]))} r={6} />
      </g>)}
      {state.observations.map((row, index) => <g key={row.id} className={`gpf-handle${active === row.id ? ' is-active' : ''}`} tabIndex={0} role="slider"
        aria-label={`Reading ${index + 1}: position ${round(row.x, 2)}, value ${round(row.y, 2)}. Left and right arrows move it along x, up and down change its value.`}
        aria-valuemin={-2.5} aria-valuemax={2.5} aria-valuenow={row.y} aria-valuetext={`position ${round(row.x, 2)}, value ${round(row.y, 2)}`}
        onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); setActive(row.id); }}
        onPointerMove={event => { if (active !== row.id) return; const p = fromEvent(event); move(row.id, { x: clampXv(p.x), y: clampYv(p.y) }); }}
        onPointerUp={() => setActive(null)} onPointerCancel={() => setActive(null)}
        onKeyDown={event => {
          const step = event.shiftKey ? 0.25 : 0.05;
          const keys = { ArrowLeft: { x: clampXv(row.x - step) }, ArrowRight: { x: clampXv(row.x + step) }, ArrowUp: { y: clampYv(row.y + step) }, ArrowDown: { y: clampYv(row.y - step) } };
          if (keys[event.key]) { event.preventDefault(); move(row.id, keys[event.key]); }
        }}>
        <circle cx={x(row.x)} cy={y(row.y)} r="16" fill="none" stroke="none" pointerEvents="all" />
        <circle className="gpf-ring" cx={x(row.x)} cy={y(row.y)} r="7" fill={ink.observed} stroke="#050505" strokeWidth="1.6" />
      </g>)}
      <Axes box={box} sx={x} sy={y} xTicks={[-1, 0, 1, 2, 3, 4]} yTicks={yTicks} fs={fs} width={W} xTitle="position x" yTitle="function value" />
    </>;
  }}</Canvas>;
}

export function PosteriorLab() {
  const [state, setState] = useState(posteriorStart);
  const result = useMemo(() => posteriorOnGrid({ observations: state.observations, length: state.length, targets: [1, 4] }), [state]);
  const [first, second] = state.observations;
  const contributions = result.cross[0].map((c, i) => c * result.weights[i]);
  return <Investigation id="gp-drag-readings" kicker="Investigation" title="Drag the readings; change the length scale">
    <Key items={[
      { name: 'readings (drag them)', colour: ink.observed, line: false, mark: 'dot' },
      { name: 'posterior mean', colour: ink.mean },
      { name: 'latent 95% band', colour: ink.band, mark: 'block', opacity: 0.3 },
      { name: 'new-observation 95% limits', colour: ink.limits, dash: '6 4' },
      { name: 'targets x = 1 and x = 4', colour: ink.target, line: false, mark: 'diamond' },
    ]} />
    <PosteriorDrawing state={state} setState={setState} result={result} />
    <div className="gpf-controls">
      <NumberSlider label="RBF length ℓ" value={state.length} min={0.2} max={4} step={0.05} onChange={length => setState(current => ({ ...current, length }))} />
      <button type="button" className="gpf-reset" onClick={() => setState(posteriorStart)}>Reset</button>
    </div>
    <p className="gpf-readout" aria-live="polite">
      Readings ({round(first.x, 2)}, {round(first.y, 2)}) and ({round(second.x, 2)}, {round(second.y, 2)}), ℓ = {round(state.length, 2)}.
      {' '}At x = 1: mean {round(result.targetMean[0], 4)} (contributions {sig(contributions[0], 4)} and {sig(contributions[1], 4)} from the two readings), latent variance {round(result.targetVariance[0], 4)}.
      {' '}At x = 4: mean {round(result.targetMean[1], 4)}, latent variance {round(result.targetVariance[1], 4)}.
    </p>
  </Investigation>;
}

/* ============================================================ §6 · move the forecast origin */

const forecastStart = 72;
const forecastCache = new Map();
/** The 24-month forecast from the first `cutoff` months, kernel settings fixed from the
 * 1990–95 development fit. */
export function forecastAt(cutoff) {
  if (!forecastCache.has(cutoff)) {
    const forecast = forecastFromPrefix(data.observations, data.real.development, { family: 'trend_periodic', cutoff, horizon: 24 }, createConditioner());
    const scores = scoreForecast(forecast.rows, forecast.mean, forecast.observationSD);
    forecastCache.set(cutoff, { forecast, scores });
  }
  return forecastCache.get(cutoff);
}
export const forecastDomain = [1994, 2000];
export const forecastRange = [355, 373];

export function ForecastLab() {
  const [state, setState] = useState({ cutoff: forecastStart, from: null });
  const { cutoff, from } = state;
  const result = forecastAt(cutoff);
  const before = from === null ? null : forecastAt(from);
  const change = next => setState(current => (next === current.cutoff ? current : { cutoff: next, from: current.cutoff }));
  const segment = result.forecast.rows.map((row, i) => ({
    t: 1990 + row.x, month: row.month, actual: row.co2, mean: result.forecast.mean[i], latent: result.forecast.latentSD[i], obs: result.forecast.observationSD[i],
    residual: row.co2 - result.forecast.mean[i], inside: result.scores.inside[i],
  }));
  const history = data.observations.slice(48, cutoff).map(row => ({ t: 1990 + row.x, actual: row.co2 }));
  const lastObserved = monthLabel(cutoff - 1);
  const firstForecast = monthLabel(cutoff);
  const lastForecast = monthLabel(cutoff + 23);
  const describe = `Forecast conditioned on the ${cutoff} months through ${lastObserved}, kernel settings fixed from the 1990–95 fit: observed months from 1994, then 24 forecast months ${firstForecast} to ${lastForecast} with mean, latent band and new-observation limits. ${result.scores.covered} of 24 actual months fall inside the limits; MAE ${round(result.scores.mae, 3)} ppm.`;
  const moved = before ? Math.abs(cutoff - from) : 0;
  return <Investigation id="gp-forecast-origin" kicker="Investigation" title="Move the forecast origin">
    <Key items={[
      { name: 'observed months', colour: ink.observed, line: false, mark: 'dot' },
      { name: 'outside the 95% limits', colour: ink.rose, line: false, mark: 'ring' },
      { name: 'forecast mean', colour: ink.mean },
      { name: 'latent 95% band', colour: ink.band, mark: 'block', opacity: 0.35 },
      { name: 'new-observation 95% limits', colour: ink.limits, dash: '6 4' },
    ]} />
    <ForecastPlot segments={[segment]} observed={[...history, ...segment]} domain={forecastDomain} range={forecastRange} label={describe} boundaries={[{ t: 1990 + cutoff / 12, label: 'last reading' }]} />
    <div className="gpf-controls">
      <NumberSlider label={`Months observed (through ${lastObserved})`} value={cutoff} min={72} max={96} step={1} decimals={0} onChange={change} />
      <button type="button" className="gpf-reset" onClick={() => setState({ cutoff: forecastStart, from: null })}>Reset</button>
    </div>
    <p className="gpf-readout" aria-live="polite">
      Conditioning on {cutoff} months through {lastObserved}; forecasting {firstForecast} to {lastForecast}. MAE {round(result.scores.mae, 3)} ppm; {result.scores.covered} of 24 months inside the 95% new-observation limits.
      {before && <>{' '}Compared with {from} months observed, the model now conditions on {moved} {cutoff > from ? 'more' : 'fewer'} {moved === 1 ? 'month' : 'months'}, the 24 forecast months shift by the same amount, and MAE moves from {round(before.scores.mae, 3)} to {round(result.scores.mae, 3)} ppm ({before.scores.covered} → {result.scores.covered} months inside).</>}
    </p>
    <ResidualStrip segments={[segment]} domain={forecastDomain} label={`Residuals actual minus forecast mean for ${firstForecast} to ${lastForecast}, with the 95% new-observation envelope.`} />
  </Investigation>;
}

/* ============================================================ §8 · where to measure next */

const probeTarget = 1;
const probeStart = 4;

function probeState(z) {
  const kernel = spatialKernel('rbf', 1);
  const posterior = createConditioner().predict({
    x: initialObservations.map(row => row.x), y: initialObservations.map(row => row.y),
    targets: [probeTarget, z, ...grid], noise: 0.25, kernel, kernelKey: 'rbf:1',
  });
  const covariance = posterior.covariance[0][1];
  const own = posterior.variance[1];
  const reduction = covariance ** 2 / (own + 0.25);
  const curve = grid.map((_, i) => posterior.covariance[0][i + 2] ** 2 / (posterior.variance[i + 2] + 0.25));
  return {
    current: posterior.variance[0], covariance, own, reduction, remaining: posterior.variance[0] - reduction, curve,
    mean: posterior.mean.slice(2), latentSD: posterior.latentSD.slice(2), candidateMean: posterior.mean[1], targetMean: posterior.mean[0],
  };
}

function ProbeDrawings({ z, p }) {
  const yTicks = [-2, 0, 2];
  const gainTicks = [0, 0.1, 0.2, 0.3];
  const describeA = `Current posterior from readings (0, 1) and (2, −1), RBF length 1, with the target at x = 1 and the candidate measurement at z = ${round(z, 2)}. The link between them has width proportional to their posterior covariance ${round(p.covariance, 4)}${p.covariance < 0 ? ', dashed because it is negative' : ''}.`;
  const describeB = `Reduction in the target's latent variance for a noisy reading at every candidate position from −1 to 4; highest at z = 1, ${round(Math.max(...p.curve), 6)}. The current candidate z = ${round(z, 2)} gives ${sig(p.reduction, 6)}.`;
  return <>
    <Canvas label={describeA} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(150, Math.min(230, W * 0.38)), top: 1.6 * fs }).height}>{({ width: W, fs }) => {
      const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(150, Math.min(230, W * 0.38)), top: 1.6 * fs });
      const { x, y } = scales({ ...box, domain: [-1.2, 4.2], range: [-3, 3] });
      const width = Math.max(1, 10 * Math.abs(p.covariance));
      return <>
        <path d={bandPath(grid, p.mean.map((m, i) => m - normal95 * p.latentSD[i]), p.mean.map((m, i) => m + normal95 * p.latentSD[i]), x, y)} fill={ink.band} fillOpacity="0.2" />
        <polyline fill="none" stroke={ink.mean} strokeWidth="2.4" points={points(grid.map((v, i) => [v, p.mean[i]]), x, y)} />
        {initialObservations.map(row => <circle key={row.id} cx={x(row.x)} cy={y(row.y)} r="5.5" fill={ink.observed} stroke="#050505" strokeWidth="1.4" />)}
        {Math.abs(p.covariance) > 1e-12 && Math.abs(z - probeTarget) > 1e-9 && <path d={`M${x(probeTarget)},${y(p.targetMean)} Q${(x(probeTarget) + x(z)) / 2},${box.top + 6} ${x(z)},${y(p.candidateMean)}`} fill="none" stroke={ink.limits} strokeWidth={width} strokeDasharray={p.covariance < 0 ? '5 4' : undefined} strokeLinecap="round" />}
        <line className="gpf-leader" strokeDasharray="3 3" x1={x(z)} x2={x(z)} y1={box.top} y2={box.bottom} />
        <Label x={clampX(x(z), textWidth(`z = ${round(z, 2)}`, fs), W)} y={box.top - 2.25 * fs} anchor="middle" fill={ink.candidate}>z = {round(z, 2)}</Label>
        <Diamond cx={x(probeTarget)} cy={y(p.targetMean)} r={7} />
        <rect x={x(z) - 6} y={y(p.candidateMean) - 6} width="12" height="12" fill={ink.candidate} stroke="#050505" strokeWidth="1.2" />
        <Axes box={box} sx={x} sy={y} xTicks={[-1, 0, 1, 2, 3, 4]} yTicks={yTicks} fs={fs} width={W} xTitle="position x" yTitle="function value" />
      </>;
    }}</Canvas>
    <Canvas label={describeB} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks: gainTicks, plotHeight: Math.max(110, Math.min(170, W * 0.26)) }).height}>{({ width: W, fs }) => {
      const { box } = plotFrame(W, fs, { yTicks: gainTicks, plotHeight: Math.max(110, Math.min(170, W * 0.26)) });
      const { x, y } = scales({ ...box, domain: [-1.2, 4.2], range: [0, 0.34] });
      return <>
        <polyline fill="none" stroke={ink.mean} strokeWidth="2.4" points={points(grid.map((v, i) => [v, p.curve[i]]), x, y)} />
        <line className="gpf-leader" strokeDasharray="3 3" x1={x(z)} x2={x(z)} y1={box.top} y2={box.bottom} />
        <rect x={x(z) - 6} y={y(p.reduction) - 6} width="12" height="12" fill={ink.candidate} stroke="#050505" strokeWidth="1.2" />
        <Axes box={box} sx={x} sy={y} xTicks={[-1, 0, 1, 2, 3, 4]} yTicks={gainTicks} fs={fs} width={W} xTitle="candidate position z" yTitle="variance reduction at x = 1" />
      </>;
    }}</Canvas>
  </>;
}

export function ProbeLab() {
  const [z, setZ] = useState(probeStart);
  const p = useMemo(() => probeState(z), [z]);
  return <Investigation id="gp-next-measurement" kicker="Investigation" title="Choose where one more reading helps the target most">
    <Key items={[
      { name: 'readings', colour: ink.observed, line: false, mark: 'dot' },
      { name: 'target x = 1', colour: ink.target, line: false, mark: 'diamond' },
      { name: 'candidate z', colour: ink.candidate, line: false, mark: 'square' },
      { name: 'covariance link (width ∝ |covariance|)', colour: ink.limits },
      { name: 'posterior mean and latent band', colour: ink.mean },
    ]} />
    <ProbeDrawings z={z} p={p} />
    <div className="gpf-controls">
      <NumberSlider label="Candidate position z" value={z} min={-1} max={4} step={0.05} onChange={setZ} />
      <button type="button" className="gpf-reset" onClick={() => setZ(probeStart)}>Reset</button>
    </div>
    <p className="gpf-readout" aria-live="polite">
      Candidate z = {round(z, 2)}: covariance with the target {sig(p.covariance, 6)}, own latent variance {round(p.own, 6)}.
      {' '}Reduction ({sig(p.covariance, 6)})² / ({round(p.own, 6)} + 0.25) = {sig(p.reduction, 6)}, so the target's latent variance would fall from {round(p.current, 6)} to {round(p.remaining, 6)}.
    </p>
  </Investigation>;
}

