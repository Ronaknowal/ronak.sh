import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FileName } from '../content/FileName.jsx';
import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider, flowNumber } from './LessonFlow.jsx';
import { activationMoments, directionalGeometry, initializationSchemes, symmetryState, widthConfiguration } from '../../data/weight-initialization-models.js';
import records from '../../data/weight-initialization-measurements.json';
import { SymmetryNetworkDiagram, WidthMatrices } from './InitializationBuildupFigures.jsx';
import { Canvas, Key, Label, Lines, Table, ink, labelBox, placeLabel, power10, round, sci, series as seriesColor, spread, textWidth, toSegments, wrap } from './weight-initialization/WiShared.jsx';
import './weight-initialization.css';

// Plot series colours are categorical and labelled on the curve (visual vocabulary, "plots").
const seedOptions = [1, 2, 3].map(value => [value, `seed ${value}`]);
const number = (value, digits = 4) => round(value, digits);
export const initializationAsset = '/learn-assets/weight-initialization-xavier-kaiming-p/';

export function InitializationProgram({ file = 'initialization-experiments.py', title = 'Read the complete CPU experiment' }) {
  return <>
    <RemoteCodeBlock source={initializationAsset + file} language="python" filename={file} title={(title)} />
    <p><a href={initializationAsset + file} download={file}>Download <FileName name={file} /></a></p>
  </>;
}

/* ---------- A small line chart laid out in CSS pixels ---------- */
function plotLayout(W, fs, { series, logarithmic, yLabel, xLabel, xDomain, xTicks }) {
  const positive = series.flatMap(line => line.values.map(([, value]) => value)).filter(value => !logarithmic || value > 0);
  const hasZero = logarithmic && series.some(line => line.values.some(([, value]) => value === 0));
  const allX = series.flatMap(line => line.values.map(([value]) => value));
  const [xmin, xmax] = xDomain || [Math.min(...allX), Math.max(...allX)];
  let [ymin, ymax] = logarithmic ? [Math.floor(Math.log10(Math.min(...positive))), Math.ceil(Math.log10(Math.max(...positive)))] : [0, Math.max(...positive) * 1.1];
  if (ymax === ymin) { ymin -= 1; ymax += 1; }
  const middle = logarithmic ? Math.round((ymin + ymax) / 2) : (ymin + ymax) / 2;
  const ticks = [...new Set([ymin, middle, ymax])];
  const tickText = tick => (logarithmic ? power10(tick) : number(tick, 2));
  const titleLines = wrap(yLabel, fs, W - 4);
  const left = Math.max(...ticks.map(tick => textWidth(tickText(tick), fs)), hasZero ? textWidth('zero', fs) : 0) + 0.5 * fs;
  const right = W - Math.max(...series.map(line => textWidth(line.name, fs))) - 0.7 * fs;
  const top = titleLines.length * 1.3 * fs + 1.3 * fs;
  const bottom = top + 9 * fs;
  const zeroY = bottom + 1.4 * fs;
  const xTickY = (hasZero ? zeroY : bottom) + 1.4 * fs;
  const xTitleLines = wrap(xLabel, fs, W - 4);
  return { xmin, xmax, ymin, ymax, ticks, tickText, titleLines, left, right, top, bottom, hasZero, zeroY, xTickY, xTitleLines, xTicks: xTicks || [xmin, xmax], height: xTickY + 0.3 * fs + xTitleLines.length * 1.3 * fs + 0.3 * fs, logarithmic };
}
function Plot({ series, logarithmic = false, xLabel, yLabel, xDomain, xTicks, maxWidth = 560 }) {
  const options = { series, logarithmic, xLabel, yLabel, xDomain, xTicks };
  const describe = `${yLabel} against ${xLabel}${logarithmic ? ', logarithmic vertical scale' : ''}. ${series.map(line => `${line.name}: from ${sci(line.values[0][1])} to ${sci(line.values.at(-1)[1])}`).join('; ')}.`;
  return <Canvas maxWidth={maxWidth} label={describe} height={(W, fs) => plotLayout(W, fs, options).height}>{({ width: W, fs }) => {
    const L = plotLayout(W, fs, options);
    const x = value => L.left + (value - L.xmin) / (L.xmax - L.xmin || 1) * (L.right - L.left);
    const y = value => (value === 0 && logarithmic ? L.zeroY : L.bottom - ((logarithmic ? Math.log10(value) : value) - L.ymin) / (L.ymax - L.ymin) * (L.bottom - L.top));
    const ends = spread(series.map(line => y(line.values.at(-1)[1]) + 0.35 * fs), 1.5 * fs, L.top + 0.4 * fs, L.xTickY - 1.4 * fs);
    return <>
      <Lines x={0} y={1.1 * fs} lines={L.titleLines} fs={fs} fill={ink.text} />
      <line x1={L.left} x2={L.left} y1={L.top} y2={L.bottom} stroke={ink.axis} />
      <line x1={L.left} x2={L.right} y1={L.bottom} y2={L.bottom} stroke={ink.axis} />
      {L.ticks.map(tick => <Label key={tick} x={L.left - 0.4 * fs} y={y(logarithmic ? 10 ** tick : tick) + 0.35 * fs} anchor="end" fill={ink.muted}>{L.tickText(tick)}</Label>)}
      {L.hasZero && <><line x1={L.left} x2={L.right} y1={L.zeroY} y2={L.zeroY} stroke={ink.axis} strokeDasharray="2 4" /><Label x={L.left - 0.4 * fs} y={L.zeroY + 0.35 * fs} anchor="end" fill={ink.muted}>zero</Label></>}
      {L.xTicks.map((tick, k) => <Label key={tick} x={x(tick)} y={L.xTickY} anchor={k === 0 ? 'start' : 'middle'} fill={ink.muted}>{tick}</Label>)}
      <Lines x={(L.left + L.right) / 2} y={L.xTickY + 1.4 * fs} lines={L.xTitleLines} fs={fs} anchor="middle" fill={ink.text} />
      {series.map((line, index) => <g key={line.name}>
        {line.values.map(([a, b], i) => { const next = line.values[i + 1]; return next && !(logarithmic && ((b === 0) !== (next[1] === 0))) ? <line key={i} x1={x(a)} y1={y(b)} x2={x(next[0])} y2={y(next[1])} stroke={seriesColor[index]} strokeWidth="2.2" strokeDasharray={index ? '6 4' : undefined} /> : null; })}
        {line.values.map(([a, b], i) => <circle key={i} cx={x(a)} cy={y(b)} r="3" fill={seriesColor[index]} />)}
        <Label x={L.right + 0.5 * fs} y={ends[index]} fill={seriesColor[index]} weight={600}>{line.name}</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

const shortName = { zero: 'all zero', small: 'std 0.01', xavier: 'Xavier', kaiming: 'Kaiming', orthogonal: 'orthogonal', large: 'std 0.5' };

export function InitializationSignalLab() {
  const [scheme, setScheme] = useState('small'), [seed, setSeed] = useState(1);
  const current = records.propagation.find(row => row.seed === seed && row.scheme === scheme), baseline = records.propagation.find(row => row.seed === seed && row.scheme === 'kaiming');
  const ratio = current.layers.at(-1).q / current.layers[0].q;
  const series = key => [{ name: shortName[scheme], values: current.layers.map(row => [row.layer, row[key]]) }].concat(scheme === 'kaiming' ? [] : [{ name: 'Kaiming', values: baseline.layers.map(row => [row.layer, row[key]]) }]);
  return <FlowLab id="initialization-signal" label="Follow a signal forward and its gradient backward through twenty layers">
    <div className="wi-pair">
      <Plot logarithmic xLabel="layer" yLabel="forward: mean(h²)" xDomain={[0, 20]} xTicks={[0, 10, 20]} series={series('q')} />
      <Plot logarithmic xLabel="layer" yLabel="backward: gradient RMS" xDomain={[0, 20]} xTicks={[0, 10, 20]} series={series('g')} />
    </div>
    <FlowControls>
      <FlowChoice label="Initialization" value={scheme} onChange={setScheme} options={initializationSchemes.map(([key, name]) => [key, key === 'zero' ? 'All-zero weights' : name.replace(' · ', ' ')])} />
      <FlowChoice label="Seed" value={seed} onChange={setSeed} options={seedOptions} />
    </FlowControls>
    <FlowReadout>Layer 20 mean square ÷ input mean square = <strong>{sci(ratio)}</strong> (Kaiming, same seed: {sci(baseline.layers.at(-1).q / baseline.layers[0].q)}). The gradient RMS that reaches the input is <strong>{sci(current.layers[0].g)}</strong>; it started at the output as {number(records.cotangentRms, 3)}.</FlowReadout>
    <p className="flow-note">Float64 results of the lesson's program for the chosen initialization and seed; nothing is trained in your browser. The dashed line is Kaiming with the same seed.</p>
  </FlowLab>;
}

/* ---------- Four values: distance from zero versus distance from the mean ---------- */
const valueSets = { symmetric: [-2, -1, 1, 2], shifted: [-1, 0, 2, 3] };
function MomentsPanel({ label, row, origin }) {
  const distance = value => (value - (origin === 'mean' ? row.mean : 0)) ** 2;
  const maximum = Math.max(1, ...row.values.map(distance));
  const layout = fs => ({ head: 1.1 * fs, pointsTop: 2.2 * fs, axisY: 2.2 * fs + 4 * 1.25 * fs + 0.3 * fs, barTop: 0, barH: 3.6 * fs });
  return <Canvas maxWidth={460} label={`Values ${label}: ${row.values.map(v => number(v, 2)).join(', ')}. Mean ${number(row.mean, 3)}. Bars: squared distance from ${origin === 'mean' ? 'the mean' : 'zero'}.`} height={(W, fs) => { const L = layout(fs); return L.axisY + 2 * 1.35 * fs + 1.3 * fs + L.barH + 0.4 * fs; }}>{({ width: W, fs }) => {
    const L = layout(fs);
    const x = value => 0.6 * fs + (value + 4) / 8 * (W - 1.2 * fs);
    const tickY = L.axisY + 1.35 * fs, meanY = tickY + 1.35 * fs;
    const barBase = meanY + 1.3 * fs + L.barH, slot = W / 4;
    return <>
      <Label x={0} y={L.head} fill={ink.text}>{label}</Label>
      <line x1={x(-4)} x2={x(4)} y1={L.axisY} y2={L.axisY} stroke={ink.axis} />
      {[-4, -2, 0, 2, 4].map(t => <g key={t}><line x1={x(t)} x2={x(t)} y1={L.axisY - 4} y2={L.axisY + 4} stroke={ink.axis} /><Label x={x(t)} y={tickY} anchor={t === 4 ? 'end' : t === -4 ? 'start' : 'middle'} fill={ink.muted}>{flowNumber(t, 0)}</Label></g>)}
      <line x1={x(0)} x2={x(0)} y1={L.pointsTop - 0.4 * fs} y2={L.axisY} stroke="#8a8a8a" strokeDasharray="3 4" />
      <line x1={x(row.mean)} x2={x(row.mean)} y1={L.pointsTop - 0.4 * fs} y2={L.axisY + 4} stroke={ink.param} strokeWidth="2" strokeDasharray="5 4" />
      <Label x={Math.min(Math.max(x(row.mean), textWidth('mean 0.75', fs) / 2), W - textWidth('mean 0.75', fs) / 2)} y={meanY} anchor="middle" fill={ink.param}>{`mean ${number(row.mean, 2)}`}</Label>
      {row.values.map((value, i) => { const cy = L.pointsTop + i * 1.25 * fs; return <g key={i}><circle cx={x(value)} cy={cy} r={0.32 * fs} fill={ink.computed} /><Label x={x(value) + 0.55 * fs} y={cy + 0.35 * fs}>{'ABCD'[i]}</Label></g>; })}
      {row.values.map((value, i) => { const d = distance(value), h = d / maximum * L.barH; return <g key={`d${i}`}>
        <rect x={i * slot + 0.3 * fs} y={barBase - h} width={slot - 0.6 * fs} height={h} fill={ink.computed} fillOpacity="0.7" />
        <Label x={(i + 0.5) * slot} y={barBase - h - 0.3 * fs} anchor="middle">{`${'ABCD'[i]}: ${number(d, 2)}`}</Label></g>; })}
    </>;
  }}</Canvas>;
}
export function InitializationMomentsLab() {
  const [set, setSet] = useState('symmetric'), [activation, setActivation] = useState('relu'), [origin, setOrigin] = useState('zero');
  const result = activationMoments(valueSets[set], activation);
  const rows = [['before the activation', result.before], [activation === 'relu' ? 'after ReLU' : 'after no activation', result.after]];
  return <FlowLab id="initialization-moments" label="Four values: distance from zero versus distance from the mean">
    <div className="wi-pair">{rows.map(([label, row]) => <div key={label} className="init-moments">
      <MomentsPanel label={label} row={row} origin={origin} />
      <p className="init-moments__stats">mean <strong>{number(row.mean, 4)}</strong> · mean square <strong>{number(row.secondMoment, 4)}</strong> · variance <strong>{number(row.variance, 4)}</strong></p>
    </div>)}</div>
    <FlowControls>
      <FlowChoice label="Values" value={set} onChange={setSet} options={[['symmetric', '−2, −1, 1, 2'], ['shifted', '−1, 0, 2, 3']]} />
      <FlowChoice label="Activation" value={activation} onChange={setActivation} options={[['relu', 'ReLU'], ['identity', 'none']]} />
      <FlowChoice label="Bars show squared distance from" value={origin} onChange={setOrigin} options={[['zero', 'zero'], ['mean', 'the mean']]} />
    </FlowControls>
    <FlowReadout>Mean square: {number(result.before.secondMoment, 4)} → <strong>{number(result.after.secondMoment, 4)}</strong>{result.before.secondMoment ? ` (× ${number(result.after.secondMoment / result.before.secondMoment, 4)})` : ''}. Variance: {number(result.before.variance, 4)} → <strong>{number(result.after.variance, 4)}</strong>. {activation === 'identity' ? 'With no activation nothing changes.' : set === 'symmetric' ? 'The values are symmetric about zero, so ReLU keeps exactly half the mean square; the variance does not halve because the mean moved.' : 'These values are not symmetric about zero, so ReLU removes less than half the mean square.'}</FlowReadout>
  </FlowLab>;
}

/* ---------- Repeat a matrix with one weak direction ---------- */
const directions = { horizontal: [1, 0], vertical: [0, 1], diagonal: [Math.SQRT1_2, Math.SQRT1_2] };
export function InitializationGeometryLab() {
  const [smallerSquared, setSmallerSquared] = useState(0.1), [depth, setDepth] = useState(1), [direction, setDirection] = useState('vertical');
  const smaller = Math.sqrt(smallerSquared), vector = directions[direction];
  const geometry = directionalGeometry(smaller, vector, depth);
  const radius = Math.max(1.2, ...geometry.gains) * 1.15;
  const describe = `Unit circle and the ellipse after ${depth} repetitions: horizontal gain ${number(geometry.gains[0])}, vertical gain ${number(geometry.gains[1])}. The ${direction} input of length 1 becomes length ${number(geometry.normGain)}.`;
  return <FlowLab id="initialization-geometry" label="Repeat a matrix with one weak direction">
    <Canvas maxWidth={460} label={describe} height={(W, fs) => Math.min(W, 22 * fs) + 3.2 * fs}>{({ width: W, fs }) => {
      const size = Math.min(W, 22 * fs), cx = W / 2, cy = size / 2, scale = (size / 2 - 0.4 * fs) / radius;
      const x = value => cx + scale * value, y = value => cy - scale * value;
      const ellipse = Array.from({ length: 129 }, (_, i) => { const angle = i * Math.PI / 64; return [x(geometry.gains[0] * Math.cos(angle)), y(geometry.gains[1] * Math.sin(angle))]; });
      const circle = Array.from({ length: 129 }, (_, i) => { const angle = i * Math.PI / 64; return [x(Math.cos(angle)), y(Math.sin(angle))]; });
      const inTip = [x(vector[0]), y(vector[1])], outTip = [x(geometry.output[0]), y(geometry.output[1])];
      const axes = [[0, cy, W, cy], [cx, 0, cx, size]];
      // The vectors move with every control, so they are named in a key line under the plot
      // rather than by labels that would cross the circle, ellipse or axes in some states.
      const outText = depth > 1 ? `after M${'⁰¹²³⁴⁵⁶⁷⁸⁹'[depth]}` : 'after M';
      const keyY = size + 1.3 * fs, sample = 1.8 * fs, inEnd = sample + 0.4 * fs + textWidth('input', fs), outStart = inEnd + 1.2 * fs;
      return <>
        {axes.map(([a, b, c, d], k) => <line key={k} x1={a} y1={b} x2={c} y2={d} stroke={ink.axis} strokeWidth="1" />)}
        <circle cx={cx} cy={cy} r={scale} fill="none" stroke={ink.text} strokeWidth="1.6" strokeDasharray="4 4" />
        <polyline points={ellipse.map(p => p.join(',')).join(' ')} fill="rgba(199,165,238,0.10)" stroke={ink.computed} strokeWidth="2.2" />
        <line x1={cx} y1={cy} x2={inTip[0]} y2={inTip[1]} stroke={ink.text} strokeWidth="2.5" strokeDasharray="4 3" /><circle cx={inTip[0]} cy={inTip[1]} r="4" fill={ink.text} />
        <line x1={cx} y1={cy} x2={outTip[0]} y2={outTip[1]} stroke={ink.computed} strokeWidth="3" /><circle cx={outTip[0]} cy={outTip[1]} r="4" fill={ink.computed} />
        <line x1={0} x2={sample} y1={keyY - 0.35 * fs} y2={keyY - 0.35 * fs} stroke={ink.text} strokeWidth="2.5" strokeDasharray="4 3" />
        <Label x={sample + 0.4 * fs} y={keyY}>input</Label>
        <line x1={outStart} x2={outStart + sample} y1={keyY - 0.35 * fs} y2={keyY - 0.35 * fs} stroke={ink.computed} strokeWidth="3" />
        <Label x={outStart + sample + 0.4 * fs} y={keyY} fill={ink.computed}>{outText}</Label>
        <Label x={W / 2} y={size + 2.75 * fs} anchor="middle" fill={ink.muted}>same scale on both axes</Label>
      </>;
    }}</Canvas>
    <FlowControls>
      <FlowSlider name="Weaker gain squared" value={smallerSquared} onChange={setSmallerSquared} min={0.01} max={1} step={0.01} format={value => number(value, 2)} />
      <FlowSlider name="Repeated layers" value={depth} onChange={setDepth} min={1} max={8} step={1} format={value => String(value)} />
      <FlowChoice label="Follow input direction" value={direction} onChange={setDirection} options={[['horizontal', 'horizontal'], ['vertical', 'vertical'], ['diagonal', 'diagonal']]} />
    </FlowControls>
    <FlowReadout>One layer stretches horizontally by <strong>{number(geometry.larger)}</strong> and vertically by <strong>{number(smaller)}</strong>; the average squared gain stays <strong>{number(geometry.averageSquaredGain)}</strong>. After {depth} {depth === 1 ? 'layer' : 'layers'} the {direction} input of length 1 has length <strong>{sci(geometry.normGain, 5)}</strong>.</FlowReadout>
    <p className="flow-note">The same diagonal matrix repeated, not a random network. Dashed white: the input circle and vector; violet: their images after the map. The view rescales as gains grow; both axes keep one scale.</p>
  </FlowLab>;
}

/* ---------- Singular values of one Gaussian draw ---------- */
export function InitializationSpectrumFigure() {
  const values = records.fixtures.gaussian_singular_values, bins = Array.from({ length: 10 }, () => 0);
  values.forEach(value => { bins[Math.min(9, Math.floor(value / 0.2))]++; });
  const top = Math.max(...bins);
  const note = 'orthogonal × √2: all 64 values here';
  const describe = `Histogram of the 64 singular values of one fixed 64 by 64 Gaussian draw, ten bins from 0 to 2. Counts ${bins.join(', ')}. Minimum ${number(Math.min(...values))}, maximum ${number(Math.max(...values))}. An orthogonal matrix with gain √2 would put all 64 at 1.414.`;
  return <figure className="wi-figure" id="gaussian-spectrum">
    <Canvas maxWidth={600} label={describe} height={(W, fs) => { const lines = wrap(note, fs, W * 0.6); return lines.length * 1.3 * fs + 0.6 * fs + 1.3 * fs + 8 * fs + 1.4 * fs + 0.3 * fs + 2 * 1.3 * fs; }}>{({ width: W, fs }) => {
      const x0 = 0.6 * fs, x1 = W - 0.8 * fs, x = value => x0 + value / 2 * (x1 - x0);
      const lineX = x(Math.SQRT2);
      const noteLines = wrap(note, fs, lineX - 0.4 * fs);
      const countTop = noteLines.length * 1.3 * fs + 0.6 * fs, barTop = countTop + 1.3 * fs, axisY = barTop + 8 * fs;
      const titleLines = wrap('singular value (one directional gain)', fs, W - 4);
      return <>
        {bins.map((count, k) => { const h = count / top * 8 * fs; return <g key={k}>
          <rect x={x(k * 0.2) + 1} width={x(0.2) - x0 - 2} y={axisY - h} height={h} fill="#3f4a5a" />
          <Label x={x(k * 0.2 + 0.1)} y={axisY - h - 0.3 * fs} anchor="middle" fill={ink.muted}>{count}</Label></g>; })}
        <line x1={x0} x2={x1} y1={axisY} y2={axisY} stroke={ink.axis} />
        {[0, 0.5, 1, 1.5, 2].map(t => <Label key={t} x={x(t)} y={axisY + 1.35 * fs} anchor={t === 2 ? 'end' : 'middle'} fill={ink.muted}>{t}</Label>)}
        <line x1={lineX} x2={lineX} y1={0.2 * fs} y2={axisY} stroke={ink.param} strokeWidth="2" strokeDasharray="5 4" />
        <Lines x={lineX - 0.4 * fs} y={1.1 * fs} lines={noteLines} fs={fs} anchor="end" fill={ink.param} />
        <Lines x={W / 2} y={axisY + 2.75 * fs} lines={titleLines} fs={fs} anchor="middle" fill={ink.text} />
      </>;
    }}</Canvas>
  </figure>;
}

/* ---------- Symmetry lab ---------- */
const symmetryCases = { identical: { weights: [0.2, 0.2], outgoing: [0.3, 0.3] }, distinct: { weights: [0.1, 0.3], outgoing: [0.3, 0.3] }, zeroHead: { weights: [0.1, 0.3], outgoing: [0, 0] } };
export function InitializationSymmetryLab() {
  const [start, setStart] = useState('identical'), [state, setState] = useState(symmetryCases.identical), [steps, setSteps] = useState(0);
  const result = symmetryState(state.weights, state.outgoing), rate = 0.1;
  const choose = key => { setStart(key); setState(symmetryCases[key]); setSteps(0); };
  const step = () => { setState({ weights: state.weights.map((value, i) => value - rate * result.hiddenGradient[i]), outgoing: state.outgoing.map((value, i) => value - rate * result.headGradient[i]) }); setSteps(value => value + 1); };
  return <FlowLab id="initialization-symmetry" label="Which parameter can learn on the first step?">
    <SymmetryNetworkDiagram weights={state.weights} outgoing={state.outgoing} features={result.features} output={result.output} hiddenGradient={result.hiddenGradient} headGradient={result.headGradient} />
    <FlowControls>
      <FlowChoice label="Start from" value={start} onChange={choose} options={[['identical', 'identical units'], ['distinct', 'distinct units'], ['zeroHead', 'distinct, zero head']]} />
      <button type="button" disabled={steps >= 30} onClick={step}>Apply one gradient step</button>
      <button type="button" onClick={() => choose(start)}>Start over</button>
    </FlowControls>
    <FlowReadout>After {steps} {steps === 1 ? 'step' : 'steps'} (rate {rate}): incoming-weight gradients <strong>{number(result.hiddenGradient[0], 5)}</strong> and <strong>{number(result.hiddenGradient[1], 5)}</strong>; outgoing-weight gradients <strong>{number(result.headGradient[0], 5)}</strong> and <strong>{number(result.headGradient[1], 5)}</strong>. Loss {number(result.loss, 5)}.{steps >= 30 ? ' This trace stops at 30 steps; start over to continue.' : ''}</FlowReadout>
  </FlowLab>;
}

export function InitializationTrainingLab() {
  const [scheme, setScheme] = useState('small'), [seed, setSeed] = useState(1);
  const current = records.digitFits.find(row => row.scheme === scheme && row.seed === seed);
  const last = current.trace.at(-1);
  return <FlowLab id="initialization-training" label="Training and validation cross-entropy of one digit fit">
    <Plot logarithmic xLabel="full-batch updates" yLabel="cross-entropy" xDomain={[0, 300]} xTicks={[0, 100, 200, 300]} series={['train', 'validation'].map(key => ({ name: key === 'train' ? 'training' : 'validation', values: current.trace.map(row => [row.step, row[key].ce]) }))} />
    <FlowControls>
      <FlowChoice label="Hidden initialization" value={scheme} onChange={setScheme} options={initializationSchemes.map(([key, name]) => [key, name.replace(' · ', ' ')])} />
      <FlowChoice label="Seed" value={seed} onChange={setSeed} options={seedOptions} />
    </FlowControls>
    <FlowReadout>After 300 updates: training CE <strong>{number(last.train.ce, 6)}</strong>, validation CE <strong>{number(last.validation.ce, 6)}</strong>, validation correct <strong>{last.validation.correct}/120</strong>.</FlowReadout>
    <p className="flow-note">Markers are the checkpoints at updates {current.trace.map(row => row.step).join(', ')}; straight lines join them, so the path between checkpoints is not shown. Validation is development evidence, not a final test.</p>
  </FlowLab>;
}

export function WidthRecipeLab() {
  const [width, setWidth] = useState(96), [mode, setMode] = useState('mu');
  const rate = 0.003, config = widthConfiguration(width, rate, mode);
  return <FlowLab id="initialization-width" label="Width changes the forward path and the update together">
    <WidthMatrices width={width} maxWidth={128} annotate={mode} />
    <FlowControls>
      <FlowSlider name="Hidden width n" value={width} onChange={setWidth} min={32} max={128} step={1} format={value => String(value)} />
      <FlowChoice label="Parametrization" value={mode} onChange={setMode} options={[['standard', 'standard'], ['mu', 'μP']]} />
    </FlowControls>
    <FlowReadout>m = {width}/32 = <strong>{number(config.multiplier)}</strong>. {width === 32 ? 'At the base width both parametrizations are the same training procedure.' : mode === 'mu' ? <>The hidden rate is η/m = <strong>{number(config.hiddenRate, 6)}</strong> and the readout divides its input by m. Leaving out that division would multiply the same raw readout's output by {number(config.multiplier)}.</> : 'Standard training uses the same rate in every group and no forward division.'}</FlowReadout>
    <p className="flow-note">Exact arithmetic for the restricted bias-free model with base Adam rate 0.003 at the widths the experiment trains; it calculates a recipe and runs no training.</p>
  </FlowLab>;
}

const tensorNames = ['first preactivation', 'first ReLU', 'second preactivation', 'second ReLU', 'output logits'];
export function CoordinateCheckLab() {
  const [step, setStep] = useState(150), [tensor, setTensor] = useState(4);
  const series = ['standard', 'mu'].map(mode => ({ name: mode === 'mu' ? 'μP' : 'standard', values: records.widthFits.filter(row => row.mode === mode && row.seed === 1 && row.rate === 0.01).sort((a, b) => a.width - b.width).map(row => [row.width, row.trace.find(value => value.step === step).coordinate_mean_abs[tensor]]) }));
  return <FlowLab id="coordinate-check" label="Coordinate check: one tensor's typical size at three widths">
    <Plot xLabel="hidden width" yLabel={`mean |${tensorNames[tensor]}|`} xDomain={[32, 128]} xTicks={[32, 64, 128]} series={series} />
    <FlowControls>
      <FlowChoice label="After update" value={step} onChange={setStep} options={[0, 1, 2, 5, 150].map(value => [value, String(value)])} />
      <FlowChoice label="Tensor" value={tensor} onChange={setTensor} options={tensorNames.map((name, i) => [i, name])} />
    </FlowControls>
    <FlowReadout>Mean |{tensorNames[tensor]}| at widths 32, 64, 128 after {step} {step === 1 ? 'update' : 'updates'}: μP {series[1].values.map(([, v]) => number(v, 3)).join(', ')}; standard {series[0].values.map(([, v]) => number(v, 3)).join(', ')}.</FlowReadout>
    <p className="flow-note">Seed-1 fits at base rate 0.01, measured on the same 32 training rows; the program trains widths 32, 64 and 128.</p>
  </FlowLab>;
}

/* ---------- Truncated normal: redrawn, not clipped ---------- */
export function TruncationFigure() {
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const kept = 0.9544997361036416; // P(|z| ≤ 2) for a standard normal
  return <figure className="wi-figure" id="truncated-normal">
    <Canvas maxWidth={560} label="A standard normal curve, dashed, and the truncated normal on ±2 standard deviations, solid: inside the interval it is the normal curve divided by 0.9545, so slightly taller; outside it is zero. Draws that land in the tails are redrawn, not moved to the edge." height={(W, fs) => 9.5 * fs + 1.6 * fs + 2 * 1.3 * fs + 0.4 * fs}>{({ width: W, fs }) => {
      const base = 9.5 * fs, x = z => W / 2 + z * (W / 2 - 0.5 * fs) / 3.4, y = d => base - d / 0.45 * 8.4 * fs;
      const zs = Array.from({ length: 137 }, (_, i) => -3.4 + i * 0.05);
      const normal = zs.map(z => `${x(z)},${y(phi(z))}`).join(' ');
      const inside = zs.filter(z => Math.abs(z) <= 2.0001);
      const truncated = [`${x(-3.4)},${base}`, `${x(-2)},${base}`, ...inside.map(z => `${x(z)},${y(phi(z) / kept)}`), `${x(2)},${base}`, `${x(3.4)},${base}`].join(' ');
      return <>
        <rect x={x(-2)} width={x(2) - x(-2)} y={y(phi(0) / kept) - 0.2 * fs} height={base - y(phi(0) / kept) + 0.2 * fs} fill="rgba(241,199,108,0.08)" />
        <polyline points={normal} fill="none" stroke={ink.text} strokeWidth="1.6" strokeDasharray="5 4" />
        <polyline points={truncated} fill="none" stroke={ink.param} strokeWidth="2.6" />
        <line x1={0} x2={W} y1={base} y2={base} stroke={ink.axis} />
        {[[-2, '−2σ'], [0, '0'], [2, '2σ']].map(([z, text]) => <Label key={z} x={x(z)} y={base + 1.35 * fs} anchor="middle" fill={ink.muted}>{text}</Label>)}
        <Label x={0} y={base + 2.75 * fs} fill={ink.muted}>tail: redrawn</Label>
        <Label x={W} y={base + 2.75 * fs} anchor="end" fill={ink.muted}>tail: redrawn</Label>
        <Label x={W / 2} y={base + 4.05 * fs} anchor="middle" fill={ink.param}>kept: draws inside ±2σ</Label>
      </>;
    }}</Canvas>
    <Key items={[{ line: true, colour: ink.text, dash: '5 4', name: 'standard normal' }, { line: true, colour: ink.param, name: 'truncated: the same curve ÷ 0.9545 inside ±2σ, zero outside' }]} />
  </figure>;
}

export function TruncationTable() {
  return <Table caption="100,000-value samples with requested std 0.02 (PyTorch 2.14.0, CPU)" headers={['Absolute bounds', 'Measured std', 'Largest absolute sample']} rows={Object.values(records.fixtures.truncation).map(row => [row.bounds.map(b => flowNumber(b, 4)).join(' to '), number(row.std, 8), number(row.max_abs, 8)])} />;
}

// Eight significant figures in scientific notation with a true minus sign, so float16 and BF16 rounding is visible.
const scientific = value => { if (value === 0) return '0'; const [mantissa, exponent] = value.toExponential(7).split('e'); return `${mantissa.replace('-', '−')} × ${power10(Number(exponent))}`; };
export function PrecisionTable() {
  const precision = records.fixtures.precision;
  return <Table caption="Precision conversion, back to float32 for display" headers={['Float32 value', 'BF16 → float32', 'Float16 → float32']} rows={precision.float32.map((value, i) => [scientific(value), scientific(precision.bfloat16_back_to_float32[i]), scientific(precision.float16_back_to_float32[i])])} />;
}

export { Key, labelBox };
