import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider, flowNumber as f } from './LessonFlow.jsx';
import { OptimizerFlowSelect } from './AdvancedOptimizerFlowLabs.jsx';
import { OptimizerFlowDrawing, OptimizerFlowText, OptimizerFlowCell, OptimizerFlowWire, OptimizerTable, OptimizerTraceDrawing, optimizerFlowColors as color, optimizerLabelNumber, optimizerProbability, optimizerScientific } from './AdvancedOptimizerFlowFigures.jsx';
import { digitUpdate, digitProbabilities } from '../../data/advanced-optimizer-models.js';
import { optimizerDigits as optimizerReadingDigits } from '../../data/advanced-optimizer-study.js';
import './advanced-optimizer-flow.css';
const assetBase = '/learn-assets/advanced-optimizers-lion-sophia-prodigy-schedule-free/';
const methods = [['adamw', 'AdamW, constant'], ['adamw_cosine', 'AdamW, cosine'], ['lion', 'Lion'], ['sophia_g', 'Sophia-G'], ['prodigy', 'Prodigy (paper)'], ['schedule_free', 'Schedule-Free']];
const shortNames = {
  adamw: 'constant AdamW',
  adamw_cosine: 'cosine AdamW',
  lion: 'Lion',
  sophia_g: 'Sophia-G',
  prodigy: 'paper Prodigy',
  schedule_free: 'Schedule-Free'
};
const stateNames = {
  step: 'update count',
  momentum: 'm (momentum)',
  second: 'v (second moment)',
  curvature: 'h (curvature)',
  initial: 'θ₀ (initial)',
  displacement_sum: 's (gradient sum)',
  numerator: 'r (numerator)',
  distance: 'd (scale)',
  average: 'x (average)',
  fast: 'z (fast point)',
  weight_sum: 'Σ weights'
};
const assetPromises = new Map();
function loadOptimizerAsset(file) {
  if (!assetPromises.has(file)) {
    const request = fetch(assetBase + file).then(async response => {
      if (!response.ok) throw new Error('Saved file unavailable.');
      const data = await response.json();
      if (file === 'histories.json') {
        if (!Array.isArray(data.runs) || data.runs.length !== 24 || data.runs.some(run => !Array.isArray(run.curve) || !run.curve.length)) throw new Error('Saved history shape is invalid.');
      } else {
        const match = /^model-(.+)-(11|29)\.json$/.exec(file);
        if (!match || data.method !== match[1] || data.seed !== Number(match[2]) || data.parameters?.length !== 65 || data.parameters.some(row => row.length !== 10 || row.some(value => !Number.isFinite(value))) || data.state?.step !== 400) throw new Error('Saved state identity or shape is invalid.');
      }
      return data;
    }).catch(error => {
      assetPromises.delete(file);
      throw error;
    });
    assetPromises.set(file, request);
  }
  return assetPromises.get(file);
}
function useSavedOptimizerAsset(file, enabled) {
  const [stored, setStored] = useState(null),
    [failure, setFailure] = useState(null),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let current = true;
    setFailure(null);
    loadOptimizerAsset(file).then(data => {
      if (current) setStored({
        file,
        data
      });
    }).catch(error => {
      if (current) setFailure({
        file,
        message: error.message
      });
    });
    return () => {
      current = false;
    };
  }, [file, enabled, attempt]);
  return {
    enabled,
    value: stored?.file === file ? stored.data : null,
    failed: failure?.file === file,
    retry: () => setAttempt(value => value + 1)
  };
}
function useNearOptimizerAsset() {
  const container = useRef(null),
    [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setEnabled(true);
      return undefined;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setEnabled(true);
        observer.disconnect();
      }
    }, {
      rootMargin: '240px'
    });
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  return {
    container,
    enabled
  };
}
function SavedOptimizerStatus({
  resource,
  label
}) {
  if (resource.failed) return <p role="alert">The saved {label} could not be loaded. Your edits are kept. <button className="optimizer-flow-retry" onClick={resource.retry}>Retry the saved {label}</button></p>;
  if (!resource.value) return <p role="status">{resource.enabled ? `Loading the saved ${label}; the calculation will use your latest inputs.` : `The saved ${label} loads when this part of the page comes near the screen.`}</p>;
  return null;
}
export function OptimizerDigitDrawing({
  pixels,
  selected = 28,
  source = 312
}) {
  return <OptimizerFlowDrawing label={`An 8 by 8 digit image, source ${source}`} description={`Labelled class 0, source ${source}. All 64 raw intensities in row-major order are ${pixels.join(', ')}. Selected pixel ${selected}, row ${Math.floor(selected / 8)}, column ${selected % 8}, raw ${pixels[selected]}; normalized ${pixels[selected] / 16}. Gray level shows raw intensity; the white outline marks the selected pixel.`} height={349}>
    <OptimizerFlowText x={15} y={18}>source {source}; labelled class 0</OptimizerFlowText>
    {Array.from({
      length: 8
    }, (_, i) => <g key={i}><OptimizerFlowText x={55 + i * 30} y={47} anchor="middle">{i}</OptimizerFlowText><OptimizerFlowText x={23} y={73 + i * 30} anchor="middle">{i}</OptimizerFlowText></g>)}
    {pixels.map((value, i) => {
      const shade = Math.round(18 + value / 16 * 222),
        x = 40 + i % 8 * 30,
        y = 54 + Math.floor(i / 8) * 30;
      return <g key={i}><rect x={x} y={y} width={29} height={29} fill={`rgb(${shade},${shade},${shade})`} stroke={i === selected ? '#fff' : '#444'} strokeWidth={i === selected ? 2 : 1} /><OptimizerFlowText x={x + 14.5} y={y + 19} anchor="middle" color={value > 8 ? '#070707' : '#fff'}>{value}</OptimizerFlowText></g>;
    })}
    <OptimizerFlowText x={15} y={318}>pixel {selected}: raw {pixels[selected]} ÷ 16 = {f(pixels[selected] / 16)}</OptimizerFlowText><OptimizerFlowText x={15} y={336}>row {Math.floor(selected / 8)}; column {selected % 8}; white = selected</OptimizerFlowText>
  </OptimizerFlowDrawing>;
}
export function OptimizerFullMapDrawing({
  snapshot,
  pixels,
  selected = 18
}) {
  const forward = digitProbabilities(pixels, snapshot.parameters),
    maximum = Math.max(...snapshot.parameters.flat().map(Math.abs), 1e-12),
    start = 80,
    rowY = start + selected * 4 + 2;
  return <OptimizerFlowDrawing label="All 65 features feed the 65 by 10 learned map" description={`All 650 parameters. Each of the 65 feature rows multiplies its 10 learned weights and each class column sums 65 terms. Pixel ${selected}'s row is enlarged below with its signed weights; gray level is input intensity and amber shade is the absolute weight. Scores ${forward.scores.join(', ')}.`} height={715}>{({
      forward: marker
    }) => <>
    <OptimizerFlowText x={15} y={18}>65 features → 65×10 weights → 10 scores</OptimizerFlowText><OptimizerFlowText x={15} y={48} color={color.input}>64 pixels ÷ 16, then a bias 1</OptimizerFlowText>
    {forward.features.map((value, i) => <rect key={i} x={30} y={start + i * 4} width={24} height={3.8} fill={color.input} opacity={.15 + .85 * Math.abs(value)} />)}
    {snapshot.parameters.map((row, i) => row.map((value, j) => <rect key={`${i}-${j}`} x={104 + j * 15} y={start + i * 4} width={14} height={3.8} fill={color.parameter} opacity={.12 + .88 * Math.abs(value) / maximum} />))}
    {Array.from({
        length: 10
      }, (_, j) => <OptimizerFlowText key={j} x={111 + j * 15} y={70} anchor="middle">{j}</OptimizerFlowText>)}
    <OptimizerFlowWire from={[54, rowY]} to={[104, rowY]} marker={marker} /><rect x={29} y={rowY - 2.5} width={226} height={5} fill="none" stroke="#fff" />
    <OptimizerFlowText x={262} y={96}>each class</OptimizerFlowText><OptimizerFlowText x={262} y={118}>sums 65</OptimizerFlowText><OptimizerFlowText x={262} y={140}>terms</OptimizerFlowText><OptimizerFlowWire from={[256, 207]} to={[300, 207]} marker={marker} /><OptimizerFlowText x={300} y={234} anchor="middle" color={color.computed}>z₀…z₉</OptimizerFlowText>
    <OptimizerFlowText x={15} y={371}>last row is the bias, not a pixel</OptimizerFlowText><OptimizerFlowText x={15} y={399}>amber shade = |weight|; signs below</OptimizerFlowText>
    <OptimizerFlowWire from={[256, rowY]} to={[330, 435]} bend={[[344, rowY], [344, 435]]} marker={marker} /><OptimizerFlowText x={15} y={462}>pixel {selected}'s row enlarged; x={f(forward.features[selected])}</OptimizerFlowText>
    {snapshot.parameters[selected].map((value, j) => <g key={j}><OptimizerFlowText x={51 + j % 5 * 65} y={496 + Math.floor(j / 5) * 77} anchor="middle">class {j}</OptimizerFlowText><OptimizerFlowCell x={22 + j % 5 * 65} y={508 + Math.floor(j / 5) * 77} width={58} value={f(value, 3)} role="parameter" /></g>)}
    <OptimizerFlowText x={15} y={672}>one row enlarged; whole map above</OptimizerFlowText><OptimizerFlowText x={15} y={707}>each score sums every feature and bias</OptimizerFlowText>
  </>}</OptimizerFlowDrawing>;
}
// One row of the gradient: ten class residuals times the selected feature.
export function OptimizerGradientDrawing({
  result,
  pixel,
  target
}) {
  const x = result.training.features[pixel],
    rowHeight = 26,
    top = 72;
  return <OptimizerFlowDrawing label="One input value multiplies all ten class residuals" description={`Feature ${pixel}, value ${x}, target class ${target}. For each class: probability P, target Y, residual P−Y and weight derivative x(P−Y). Every other feature and the bias still take part in the prediction; this is one parameter row.`} height={top + 10 * rowHeight + 34}>
    <OptimizerFlowText x={15} y={18} color={color.input}>feature {pixel}: x={f(x)}; target class {target}</OptimizerFlowText>
    <OptimizerFlowText x={15} y={50}>class</OptimizerFlowText><OptimizerFlowText x={70} y={50}>P</OptimizerFlowText><OptimizerFlowText x={155} y={50} color={color.derivative}>P−Y</OptimizerFlowText><OptimizerFlowText x={250} y={50} color={color.derivative}>x(P−Y)</OptimizerFlowText>
    <line x1={15} x2={335} y1={58} y2={58} stroke={color.operator} strokeOpacity={.5} />
    {result.training.probabilities.map((p, j) => {
      const y = top + j * rowHeight + 8,
        residual = p - Number(j === target);
      return <g key={j}><OptimizerFlowText x={15} y={y} color={j === target ? color.input : color.text}>{j}{j === target ? ' (Y=1)' : ''}</OptimizerFlowText><OptimizerFlowText x={70} y={y}>{f(p, 5)}</OptimizerFlowText><OptimizerFlowText x={155} y={y} color={color.derivative}>{f(residual, 5)}</OptimizerFlowText><OptimizerFlowText x={250} y={y} color={color.derivative}>{optimizerLabelNumber(result.gradient[pixel][j], 5)}</OptimizerFlowText></g>;
    })}
    <OptimizerFlowText x={15} y={top + 10 * rowHeight + 24}>a zero pixel zeroes only its own row</OptimizerFlowText>
  </OptimizerFlowDrawing>;
}
export function OptimizerDataRolesDrawing() {
  return <OptimizerFlowDrawing label="Fitting, validation selection and assessment have distinct directions" description="240 fitting records supply updates. 6 methods × 2 scales × 2 seeds give 24 fits. 80 validation records choose one scale per method using mean final cross-entropy across seeds. 80 assessment records report the 12 selected states. No arrow returns from assessment to tuning." height={498}>{({
      forward
    }) => <>
    {[[240, 'fitting rows', 'parameter updates'], [80, 'validation rows', 'choose scale'], [80, 'assessment rows', 'report states']].map(([count, name, destination], i) => <g key={name}><OptimizerFlowText x={15} y={24 + i * 127} color={color.input}>{count} {name}</OptimizerFlowText>{Array.from({
          length: Math.min(count / 10, 24)
        }, (_, j) => <circle key={j} cx={22 + j % 12 * 11} cy={45 + i * 127 + Math.floor(j / 12) * 12} r={3} fill={color.input} />)}<OptimizerFlowWire from={[150, 45 + i * 127]} to={[198, 45 + i * 127]} marker={forward} /><OptimizerFlowText x={209} y={50 + i * 127}>{destination}</OptimizerFlowText><OptimizerFlowText x={15} y={93 + i * 127}>each dot represents 10 records</OptimizerFlowText></g>)}
    <OptimizerFlowText x={15} y={417}>6 methods × 2 scales × 2 seeds = 24 fits</OptimizerFlowText><OptimizerFlowText x={15} y={451}>validation selects; assessment never tunes</OptimizerFlowText><OptimizerFlowText x={15} y={481}>UCI test-file subset, not a benchmark split</OptimizerFlowText>
  </>}</OptimizerFlowDrawing>;
}
// Before and after probabilities on the full 0-to-1 scale, with each class's
// small change marked on its own enlarged axis.
function OptimizerProbabilityChangeDrawing({
  before,
  after,
  pin = null
}) {
  const delta = after.map((value, j) => value - before[j]),
    largest = Math.max(0, ...delta.map(Math.abs)),
    exponent = largest === 0 ? 0 : Math.floor(Math.log10(largest)),
    unit = 10 ** exponent,
    limit = largest === 0 ? 1 : Math.ceil(largest / unit * 10) / 10,
    rowHeight = 38,
    top = 76,
    zero = 267.5,
    half = 67.5,
    power = exponent === 0 ? '' : `×10${String(exponent).replace('-', '⁻').replace(/\d/g, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit])}`;
  const pinTop = top + 10 * rowHeight + 30;
  return <OptimizerFlowDrawing label="Every class probability before and after the update, with its change enlarged" description={`Probabilities before ${before.join(', ')} and after ${after.join(', ')}. Gray and violet bars use the full 0 to 1 scale; the dots on the right show each change on an enlarged axis from −${limit}${power} to +${limit}${power}.${pin ? ` Pinned ${shortNames[pin.method]}, seed ${pin.seed}, target ${pin.target}: class 0 after the update was ${f(pin.after, 10)}; current minus pinned is ${optimizerLabelNumber(after[0] - pin.after, 6)}.` : ''}`} height={pinTop + (pin ? 78 : 0)}>
    <OptimizerFlowText x={15} y={18}>bars: gray before, violet after, 0 to 1</OptimizerFlowText>
    <OptimizerFlowText x={15} y={40}>dots: change on ±{limit}{power}</OptimizerFlowText>
    <OptimizerFlowText x={200} y={64} color={color.operator}>−</OptimizerFlowText><OptimizerFlowText x={zero} y={64} anchor="middle" color={color.operator}>0</OptimizerFlowText><OptimizerFlowText x={335} y={64} anchor="end" color={color.operator}>+</OptimizerFlowText>
    {before.map((p, j) => {
      const y = top + j * rowHeight;
      return <g key={j}>
        <OptimizerFlowText x={15} y={y + 8}>{j}: {optimizerProbability(p)} → {optimizerProbability(after[j])}</OptimizerFlowText>
        <OptimizerFlowText x={335} y={y + 8} anchor="end" color={color.computed}>{delta[j] === 0 ? '0' : `${delta[j] > 0 ? '+' : ''}${optimizerScientific(delta[j], 3)}`}</OptimizerFlowText>
        <rect x={15} y={y + 15} width={Math.max(.5, 160 * p)} height={5} fill={color.operator} /><rect x={15} y={y + 22} width={Math.max(.5, 160 * after[j])} height={5} fill={color.computed} />
        <line x1={200} x2={335} y1={y + 21} y2={y + 21} stroke={color.operator} strokeOpacity={.5} /><line x1={zero} x2={zero} y1={y + 16} y2={y + 26} stroke={color.operator} />
        <circle cx={zero + delta[j] / unit / limit * half} cy={y + 21} r={4} fill={color.computed} />
      </g>;
    })}
    <OptimizerFlowText x={15} y={top + 10 * rowHeight + 22}>each change keeps its sign</OptimizerFlowText>
    {pin && <g>
      <line x1={15} x2={335} y1={pinTop + 4} y2={pinTop + 4} stroke={color.operator} strokeOpacity={.5} />
      <OptimizerFlowText x={15} y={pinTop + 26}>pinned: {shortNames[pin.method]}, seed {pin.seed}, target {pin.target}</OptimizerFlowText>
      <OptimizerFlowText x={15} y={pinTop + 48}>pinned class 0 after = {f(pin.after, 10)}</OptimizerFlowText>
      <OptimizerFlowText x={15} y={pinTop + 70} color={color.computed}>current − pinned = {optimizerLabelNumber(after[0] - pin.after, 6)}</OptimizerFlowText>
    </g>}
  </OptimizerFlowDrawing>;
}
// One parameter cell of the copied optimizer state, before and after the update.
function OptimizerStateCellDrawing({
  snapshot,
  next,
  gradient,
  row,
  column
}) {
  const keys = Object.keys(snapshot.state),
    value = (state, key) => Array.isArray(state[key]) ? state[key][row][column] : state[key],
    lines = [['θ (weight)', snapshot.parameters[row][column], next.parameters[row][column]], ...keys.map(key => [stateNames[key] ?? key, value(snapshot.state, key), value(next.state, key)])];
  return <OptimizerFlowDrawing label={`Feature ${row}, class ${column}: one cell of the copied state`} description={`Gradient ${gradient}. ${lines.map(([name, old, updated]) => `${name}: ${old} → ${updated}`).join('; ')}.`} height={70 + lines.length * 46}>
    <OptimizerFlowText x={15} y={18}>feature {row}, class {column}</OptimizerFlowText>
    <OptimizerFlowText x={15} y={42} color={color.derivative}>gradient g = {optimizerLabelNumber(gradient, 7)}</OptimizerFlowText>
    {lines.map(([name, old, updated], i) => <g key={name}><OptimizerFlowText x={15} y={74 + i * 46} color={i ? color.computed : color.parameter}>{name}</OptimizerFlowText><OptimizerFlowText x={30} y={96 + i * 46}>{optimizerLabelNumber(old, 8)} → {optimizerLabelNumber(updated, 8)}</OptimizerFlowText></g>)}
  </OptimizerFlowDrawing>;
}
// Plain decimals for the worked tables: no e-notation for tiny values.
const plain = (value, digits) => {
  const text = (Number(value.toFixed(digits)) || 0).toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text.replace(/-/g, '−');
};
const initialDiagnosticPixels = () => {
  const pixels = [...optimizerReadingDigits[312].pixels];
  pixels[28] = 16;
  return pixels;
};
export function OptimizerWorkedStudyFlow({
  view = 'image'
}) {
  const near = useNearOptimizerAsset(),
    worked = useSavedOptimizerAsset('model-adamw-11.json', near.enabled),
    digit = optimizerReadingDigits[277],
    workedResult = useMemo(() => worked.value ? digitUpdate(worked.value, digit.pixels, 0) : null, [worked.value, digit]);
  if (view === 'image') return <OptimizerDigitDrawing pixels={digit.pixels} selected={18} source={277} />;
  if (view === 'model') return <div ref={near.container}><SavedOptimizerStatus resource={worked} label="AdamW model" />{workedResult && <><OptimizerFullMapDrawing snapshot={worked.value} pixels={digit.pixels} /><OptimizerTable caption="Each full score sums all 65 features" headers={['Class', 'Full score', 'Probability', 'Bias weight']} rows={workedResult.training.probabilities.map((p, j) => [j, plain(workedResult.training.scores[j], 8), plain(p, 8), plain(worked.value.parameters[64][j], 8)])} /></>}</div>;
  if (view === 'gradient') return <div ref={near.container}><SavedOptimizerStatus resource={worked} label="AdamW model" />{workedResult && <><OptimizerGradientDrawing result={workedResult} pixel={18} target={0} /><OptimizerTable caption="The bias row uses feature value 1" headers={['Class', 'Bias gradient', 'Pixel 18 gradient']} rows={workedResult.gradient[64].map((value, j) => [j, plain(value, 9), plain(workedResult.gradient[18][j], 9)])} /></>}</div>;
  throw new Error(`Unknown worked study view ${view}`);
}
const digitDefaults = () => ({
  method: 'adamw',
  seed: 11,
  pixels: initialDiagnosticPixels(),
  pixel: 28,
  target: 0,
  representation: 'evaluation'
});
// One saved state, one editable input and one diagnostic target, all in this lab.
export function OptimizerDigitFlowLab() {
  const [state, setState] = useState(digitDefaults),
    [pin, setPin] = useState(null);
  const update = (key, value) => setState(previous => ({
    ...previous,
    [key]: value
  }));
  const near = useNearOptimizerAsset(),
    resource = useSavedOptimizerAsset(`model-${state.method}-${state.seed}.json`, near.enabled);
  const result = useMemo(() => resource.value ? digitUpdate(resource.value, state.pixels, state.target) : null, [resource.value, state.pixels, state.target]);
  const evaluation = state.method !== 'schedule_free' || state.representation === 'evaluation';
  const before = result ? evaluation ? result.before : result.training : null,
    after = result ? evaluation ? result.after : digitProbabilities(state.pixels, result.next.parameters) : null;
  // Order keeps every field within one screen of everything it changes, even in a narrow
  // column with large text: the pixel field sits between the image and the gradient row it
  // selects; the intensity, actions and state fields sit between the gradient row and the
  // readout; the probability drawing (with any pinned comparison) follows.
  return <FlowLab id="optimizer-study-edit" label="Edit one input, choose a target and a saved state, and update once">
    <OptimizerDigitDrawing pixels={state.pixels} selected={state.pixel} />
    <FlowControls>
      <FlowSlider name="Pixel" value={state.pixel} min={0} max={63} step={1} onChange={value => update('pixel', value)} />
    </FlowControls>
    <div ref={near.container}>
      <SavedOptimizerStatus resource={resource} label={`${shortNames[state.method]} state`} />
      {result && <OptimizerGradientDrawing result={result} pixel={state.pixel} target={state.target} />}
    </div>
    <FlowControls>
      <FlowSlider name="Raw intensity" value={state.pixels[state.pixel]} min={0} max={16} step={1} onChange={value => setState(previous => ({
        ...previous,
        pixels: previous.pixels.map((old, i) => i === previous.pixel ? value : old)
      }))} />
    </FlowControls>
    <LabActions onPin={result ? () => setPin({
      method: state.method,
      seed: state.seed,
      target: state.target,
      after: after.probabilities[0]
    }) : null} onReset={() => {
      setState(digitDefaults());
      setPin(null);
    }} />
    <FlowControls>
      <OptimizerFlowSelect name="Saved method" value={state.method} onChange={value => update('method', value)} options={methods} />
      <div className="optimizer-flow-pair">
        <OptimizerFlowSelect name="Saved seed" value={state.seed} onChange={value => update('seed', Number(value))} options={[[11, 'Seed 11'], [29, 'Seed 29']]} />
        <OptimizerFlowSelect name="Target class" value={state.target} onChange={value => update('target', Number(value))} options={Array.from({
          length: 10
        }, (_, i) => [i, `Class ${i}`])} />
      </div>
    </FlowControls>
    <FlowReadout>{result ? <>Class 0: <strong>{f(before.probabilities[0], 9)}</strong> → <strong>{f(after.probabilities[0], 9)}</strong> at rate <strong>{f(result.next.diagnostics.rate, 8)}</strong>.{state.method === 'schedule_free' ? ` Gradient read at y; probabilities shown at ${evaluation ? 'x' : 'y'}.` : state.method === 'adamw_cosine' ? ' Rate 0 at update 401: no change.' : ''}</> : <>The {shortNames[state.method]} state, seed {state.seed}, is loading; your pixels and target are kept.</>}</FlowReadout>
    {result && <OptimizerProbabilityChangeDrawing before={before.probabilities} after={after.probabilities} pin={pin} />}
    {state.method === 'schedule_free' && <FlowControls><OptimizerFlowSelect name="Probabilities shown at" value={state.representation} onChange={value => update('representation', value)} options={[['evaluation', 'Average x'], ['training', 'Training point y']]} /></FlowControls>}
  </FlowLab>;
}
function LabActions({
  onPin,
  onReset
}) {
  return <div className="optimizer-flow-actions"><button type="button" disabled={!onPin} onClick={onPin ?? undefined} aria-label="Pin this diagnostic">Pin</button><button type="button" onClick={onReset} aria-label="Reset the diagnostic">Reset</button></div>;
}
const stateDefaults = Object.freeze({
  method: 'prodigy',
  seed: 11,
  row: 28,
  column: 0
});
// Fixed input: source 312 with pixel 28 set to 16, diagnostic target class 0.
export function OptimizerStateFlowLab() {
  const [state, setState] = useState({
      ...stateDefaults
    }),
    update = (key, value) => setState(previous => ({
      ...previous,
      [key]: value
    }));
  const near = useNearOptimizerAsset(),
    resource = useSavedOptimizerAsset(`model-${state.method}-${state.seed}.json`, near.enabled),
    pixels = useMemo(initialDiagnosticPixels, []);
  const result = useMemo(() => resource.value ? digitUpdate(resource.value, pixels, 0) : null, [resource.value, pixels]);
  return <div ref={near.container}><FlowLab id="optimizer-study-coordinate" label="Read one cell of the saved optimizer state before and after one update">
    <SavedOptimizerStatus resource={resource} label={`${shortNames[state.method]} state`} />
    {result && <OptimizerStateCellDrawing snapshot={resource.value} next={result.next} gradient={result.gradient[state.row][state.column]} row={state.row} column={state.column} />}
    <FlowReadout>{state.row === 64 ? 'Feature 64 is the bias 1.' : `Feature ${state.row} = pixel ${state.row} ÷ 16.`} {result ? <>Update count {resource.value.state.step} → {result.next.state.step}; every other cell is updated too.</> : <>Your row and column are kept while the state loads.</>}</FlowReadout>
    <FlowControls>
      <OptimizerFlowSelect name="Saved method" value={state.method} onChange={value => update('method', value)} options={methods} />
      <OptimizerFlowSelect name="Saved seed" value={state.seed} onChange={value => update('seed', Number(value))} options={[[11, 'Seed 11'], [29, 'Seed 29']]} />
      <FlowSlider name="Feature row" value={state.row} min={0} max={64} step={1} onChange={value => update('row', value)} />
      <FlowSlider name="Class column" value={state.column} min={0} max={9} step={1} onChange={value => update('column', value)} />
    </FlowControls>
    {result && <OptimizerTable caption={`Feature ${state.row}: all ten weights before and after`} headers={['Class', 'Old θ', 'Gradient', 'Next θ']} rows={result.gradient[state.row].map((value, j) => [j, f(resource.value.parameters[state.row][j], 8), optimizerLabelNumber(value, 5), f(result.next.parameters[state.row][j], 8)])} />}
  </FlowLab></div>;
}
const historyAxis = axis => axis === 'log' ? value => Math.log10(value) : value => value;
// Recorded curves for one candidate, then the selected method of every recipe.
export function OptimizerHistoryFlow() {
  const near = useNearOptimizerAsset(),
    resource = useSavedOptimizerAsset('histories.json', near.enabled),
    [candidate, setCandidate] = useState(0),
    [axis, setAxis] = useState('linear'),
    [seed, setSeed] = useState(11);
  const data = resource.value,
    run = data?.runs[candidate],
    transform = historyAxis(axis);
  const lossLabel = axis === 'log' ? 'log₁₀ cross-entropy' : 'cross-entropy (nats per example)';
  const lossDomain = data && axis === 'linear' ? [0, Math.max(...data.runs.flatMap(current => current.curve.flatMap(point => [point.fit.cross_entropy, point.validation.cross_entropy]))) * 1.05] : undefined;
  return <div ref={near.container}><SavedOptimizerStatus resource={resource} label="24 recorded histories" />{data && <FlowLab id="optimizer-study-histories" label="Inspect every recorded candidate on a stated loss axis">
    <OptimizerTraceDrawing label="Recorded fitting and validation loss for one candidate" description={`${shortNames[run.method]}, scale ${run.rate}, seed ${run.seed}; recorded points only, ${lossLabel}.`} yLabel={lossLabel} yDomain={lossDomain} series={['fit', 'validation'].map((key, i) => ({
        name: key === 'fit' ? 'fitting loss' : 'validation loss',
        dash: i ? '5 4' : undefined,
        points: run.curve.map(point => [point.step, transform(point[key].cross_entropy)])
      }))} />
    <FlowControls><OptimizerFlowSelect name="Recorded candidate" value={candidate} onChange={value => setCandidate(Number(value))} options={data.runs.map((current, i) => [i, `${shortNames[current.method]}, ${current.rate}, seed ${current.seed}`])} /><OptimizerFlowSelect name="Loss axis" value={axis} onChange={setAxis} options={[['linear', 'Linear'], ['log', 'Log₁₀']]} /></FlowControls>
    <FlowReadout>These are {run.curve.length} recorded measurements for {shortNames[run.method]}, scale {run.rate}, seed {run.seed}. Lines join recorded points; they add no measurements and say nothing about elapsed time.</FlowReadout>
    <OptimizerTraceDrawing label="Every selected method on one validation-loss axis" description={`Selected recipes at seed ${seed}, ${lossLabel}. Recorded validation points with distinct line patterns; the scale was chosen by mean final loss across both seeds.`} yLabel={lossLabel} yDomain={lossDomain} series={data.runs.filter(current => current.seed === seed && current.selected_by_validation).map((current, i) => ({
        name: `${shortNames[current.method]} (${current.rate})`,
        dash: [undefined, '5 4', '1 3', '8 3 1 3', '9 5', '2 2'][i],
        points: current.curve.map(point => [point.step, transform(point.validation.cross_entropy)])
      }))} />
    <FlowControls><OptimizerFlowSelect name="Seed for the selected methods" value={seed} onChange={value => setSeed(Number(value))} options={[[11, 'Seed 11'], [29, 'Seed 29']]} /></FlowControls>
    <OptimizerTable caption="All 24 candidates: validation selects before assessment" excerpt={12} headers={['Method', 'Scale', 'Seed', 'Validation CE', 'Selected', 'Assessment CE / correct']} rows={data.runs.map(current => [shortNames[current.method], current.rate, current.seed, f(current.validation.cross_entropy, 7), current.selected_by_validation ? 'yes' : 'no', current.assessment ? `${f(current.assessment.cross_entropy, 7)} / ${current.assessment.correct} of 80` : 'not assessed'])} />
  </FlowLab>}</div>;
}
// The state quantity that each method controls, for a candidate chosen here.
export function OptimizerHistoryStateFlow() {
  const near = useNearOptimizerAsset(),
    resource = useSavedOptimizerAsset('histories.json', near.enabled),
    data = resource.value;
  const [candidate, setCandidate] = useState(null);
  const choices = data ? data.runs.map((run, i) => [i, run]).filter(([, run]) => ['prodigy', 'sophia_g', 'schedule_free'].includes(run.method)) : [];
  const index = candidate ?? choices.find(([, run]) => run.method === 'prodigy' && run.selected_by_validation)?.[0] ?? 0,
    run = data?.runs[index];
  return <div ref={near.container}><SavedOptimizerStatus resource={resource} label="24 recorded histories" />{run && <FlowLab id="optimizer-study-state" label="Inspect the state quantity a method controls">
    {run.method === 'prodigy' && <OptimizerTraceDrawing label="Recorded Prodigy scale stored for the next update" description="Recorded d values for the next update of this candidate; they are not ordinary AdamW learning rates." yLabel="d for the next update" zero series={[{
        name: 'd for the next update',
        points: run.curve.map(point => [point.step, point.distance_next])
      }]} />}
    {run.method === 'sophia_g' && <OptimizerTraceDrawing label="Recorded fraction of clipped Sophia coordinates" description="Fraction of parameter coordinates whose ratio reached the clip limit, not a classification accuracy." yLabel="fraction clipped" yDomain={[0, 1]} zero series={[{
        name: 'clipped fraction',
        points: run.curve.map(point => [point.step, point.clipped_fraction])
      }]} />}
    {run.method === 'schedule_free' && <OptimizerTraceDrawing label="Recorded validation loss at the average x and at the training point y" description="Validation cross-entropy at the reported average x and at the training point y for this candidate." yLabel="validation cross-entropy" series={[{
        name: 'at average x (reported)',
        points: run.curve.map(point => [point.step, point.validation.cross_entropy])
      }, {
        name: 'at training point y',
        dash: '5 4',
        points: run.curve.map(point => [point.step, point.training_iterate_validation.cross_entropy])
      }]} />}
    <FlowControls><OptimizerFlowSelect name="Recorded candidate" value={index} onChange={value => setCandidate(Number(value))} options={choices.map(([i, current]) => [i, `${shortNames[current.method]}, ${current.rate}, seed ${current.seed}`])} /></FlowControls>
    <FlowReadout>{run.method === 'prodigy' ? <>The final stored scale is <strong>{f(run.curve.at(-1).distance_next, 5)}</strong>.</> : run.method === 'sophia_g' ? <>The final clipped fraction is <strong>{f(run.curve.at(-1).clipped_fraction, 5)}</strong>.</> : <>Final validation loss at x is <strong>{f(run.validation.cross_entropy, 8)}</strong>; at y it is <strong>{f(run.curve.at(-1).training_iterate_validation.cross_entropy, 8)}</strong>. The reported model stays x even when y is lower.</>}</FlowReadout>
    <OptimizerTable caption="Every recorded point of this candidate" excerpt={12} headers={['Update', 'Fitting CE', 'Validation CE (reported)', 'Validation CE at training point']} rows={run.curve.map(point => [point.step, f(point.fit.cross_entropy, 8), f(point.validation.cross_entropy, 8), f(point.training_iterate_validation.cross_entropy, 8)])} />
  </FlowLab>}</div>;
}
export function OptimizerFlowProgram({
  file,
  title
}) {
  return <RemoteCodeBlock source={assetBase + file} language="python" filename={file} title={title} />;
}
export function OptimizerFlowSupportingFiles() {
  const files = ['LICENSE-lion.txt', 'LICENSE-sophia.txt', 'digits-400.csv', 'study-results.json', 'fitted-optimizer-states.json', 'calculated-inputs.json', 'data-provenance.md'];
  return <ul className="optimizer-supporting-files">{files.map(file => <li key={file}><a href={assetBase + file} download={file}>{file}</a></li>)}</ul>;
}
