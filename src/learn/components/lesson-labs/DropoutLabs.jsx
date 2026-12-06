import { CodeBlock } from '../content/Code.jsx';
import useLessonViewport from './useLessonViewport.js';
import { useEffect, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { formatDropout as fmt, maskOutcomes, maskShapes, geometryOutput, residualMask, depthRates, expectedActive, executeDepth, monteCarloSummary } from '../../data/dropout-models.js';
import { modePass, branchSentence } from '../../data/dropout-flow.js';
import measurements from '../../data/dropout-measurements.json';
import { ResidualBranchDiagram } from './DropoutStructureFigures.jsx';
import { ExpectationPlane, DepthChain, ModeDrawing, MeasuredPlot, DropoutTable } from './DropoutDrawings.jsx';
import mcSummaries from '../../data/dropout-mc-summaries.json';
import './neural-lesson-elements.css';
import './dropout-labs.css';

const num = (value, digits) => fmt(value, digits).replace(/-/g, '−');
const vector = (values, digits) => '[' + values.map(value => num(value, digits)).join(', ') + ']';
const shapeProduct = shape => shape.reduce((product, value) => product * value, 1);

// §2: every two-bit mask for h = [1, 2] as a dot in the (h̃₁, h̃₂) plane, sized by its probability.
export function DropoutExpectationLab() {
  const [probability, setProbability] = useState(.5);
  const [scaling, setScaling] = useState('inverted');
  const keep = 1 - probability;
  const multiplier = scaling === 'inverted' ? 1 / keep : keep;
  const result = maskOutcomes(probability, multiplier);
  return <FlowLab id="dropout-expectation" label="Four outcomes and their average">
    <ExpectationPlane outcomes={result.outcomes} mean={result.mean} multiplier={multiplier} scaling={scaling} />
    <FlowControls>
      <FlowSlider name="Drop probability p" value={probability} onChange={setProbability} min={0} max={.5} step={.05} format={value => num(value, 2)} />
      <FlowChoice label="Survivors" options={[['inverted', 'divided by q (inverted)'], ['bug', 'multiplied by q (a bug)']]} value={scaling} onChange={setScaling} />
    </FlowControls>
    <FlowReadout>Survivors are multiplied by {num(multiplier, 4)}. The probability-weighted average of the four dots is <strong>{vector(result.mean, 4)}</strong>{scaling === 'inverted' ? ', exactly the unmasked h' : ', short of the unmasked [1, 2]'}; the variances are {vector(result.variance, 4)}.</FlowReadout>
  </FlowLab>;
}

// §3: two examples × two channels × a 2×2 grid. Choose which values share a bit; click a cell to flip its bit.
const geometryNames = { element: 'Element', channel: 'Channel', row: 'Example', batch: 'Whole batch' };
export function DropoutGeometryLab() {
  const [mode, setMode] = useState('channel');
  const [bits, setBits] = useState([1, 0, 0, 1]);
  const shape = maskShapes[mode];
  const result = geometryOutput({ mode, bits, probability: .5, training: true });
  const changeMode = next => { setMode(next); setBits(Array(shapeProduct(maskShapes[next])).fill(1)); };
  const flip = index => setBits(bits.map((bit, i) => i === index ? 1 - bit : bit));
  const dropped = result.filter(cell => cell.factor === 0).length;
  const bitCount = shapeProduct(shape);
  return <FlowLab id="dropout-geometry" label="Choose which values share one random bit">
    <FlowControls>
      <FlowChoice label="One bit covers" options={Object.entries(geometryNames)} value={mode} onChange={changeMode} />
    </FlowControls>
    <p className="dropout-cell-key" aria-live="polite">Mask shape <strong>{vector(shape)}</strong>: {bitCount} independent {bitCount === 1 ? 'bit' : 'bits'}; <strong>{dropped} of 16</strong> values dropped.</p>
    <div className="dropout-rows">{[0, 1].flatMap(example => [0, 1].map(channel => <div className="dropout-row" key={example + '-' + channel}>
      <p>Example {example + 1}, channel {channel + 1}</p>
      <div className="dropout-grid">{result.slice(example * 8 + channel * 4, example * 8 + channel * 4 + 4).map((cell, index) => <button type="button" key={index}
        data-mask={cell.factor === 0 ? 0 : 1} aria-pressed={Boolean(cell.bit)} onClick={() => flip(cell.maskIndex)}
        aria-label={`Example ${example + 1}, channel ${channel + 1}, value ${cell.input}: bit ${cell.maskIndex + 1} = ${cell.bit}, output ${cell.output}. Select to flip bit ${cell.maskIndex + 1}.`}>
        <span>{cell.maskIndex + 1}</span><b>{num(cell.input)} → {num(cell.output)}</b>
      </button>)}</div>
    </div>))}</div>
  </FlowLab>;
}

// §4: the residual block with one gate, placed on the branch or after the sum.
export function DropoutBranchLab() {
  const input = [2, -1], correction = [.5, 1];
  const [placement, setPlacement] = useState('branch');
  const [bit, setBit] = useState(0);
  const result = residualMask({ input, correction, probability: .5, bit, placement });
  return <FlowLab id="dropout-branch" label="Move the mask and see what survives">
    <ResidualBranchDiagram placement={placement} factor={result.factor} input={input} correction={correction} output={result.output} />
    <FlowControls>
      <FlowChoice label="Gate position" options={[['branch', 'On branch F'], ['whole', 'After the addition']]} value={placement} onChange={setPlacement} />
      <FlowChoice label="Gate bit" options={[[1, '1 · keep'], [0, '0 · drop']]} value={bit} onChange={setBit} />
    </FlowControls>
    <FlowReadout>{placement === 'branch' ? <>y = x + {num(result.factor)} × F(x)</> : <>y = {num(result.factor)} × (x + F(x))</>} = <strong>{vector(result.output)}</strong>. {branchSentence(placement, bit)}</FlowReadout>
  </FlowLab>;
}

// §4: four residual blocks with a drop-rate schedule; select a block to flip its sampled bit.
export function DropoutDepthLab() {
  const length = 4;
  const [endpoint, setEndpoint] = useState(.5);
  const [convention, setConvention] = useState('original');
  const [bits, setBits] = useState([1, 0, 1, 0]);
  const rates = depthRates(length, endpoint, convention);
  const eager = executeDepth({ rates, bits, strategy: 'eager' });
  const lazy = executeDepth({ rates, bits, strategy: 'lazy' });
  const active = eager.trace.map(row => Boolean(row.active));
  const toggle = index => setBits(bits.map((bit, i) => i === index ? 1 - bit : bit));
  const depth = active.filter(Boolean).length;
  return <FlowLab id="dropout-depth" label="Stochastic depth across four residual blocks">
    <DepthChain rates={rates} active={active} onToggle={toggle} />
    <FlowControls>
      <FlowSlider name="Last block's drop rate pₘₐₓ" value={endpoint} onChange={setEndpoint} min={0} max={1} step={.05} format={value => num(value, 2)} />
      <FlowChoice label="Schedule" options={[['original', 'pₗ = pₘₐₓ · l / L'], ['zero-first', 'zero-first']]} value={convention} onChange={setConvention} />
    </FlowControls>
    <FlowReadout>This pass keeps {depth} of {length} branches, so the example sees a network {depth} {depth === 1 ? 'block' : 'blocks'} deep. The rates give <strong>E[A] = {num(expectedActive(rates), 4)}</strong> expected active blocks. If the code computes every F(x) and then multiplies by the bit, {eager.calls} of {length} branch functions run; checking the bit first runs {lazy.calls}.</FlowReadout>
  </FlowLab>;
}

// §5: one batch through dropout → BatchNorm in three situations.
const modeOptions = [['train', 'Training pass'], ['noGrad', 'Training inside no_grad'], ['eval', 'Evaluation']];
export function DropoutModeLab() {
  const [name, setName] = useState('train');
  const pass = modePass(name);
  return <FlowLab id="dropout-mode" label="Dropout before BatchNorm in three situations">
    <ModeDrawing pass={pass} />
    <FlowControls>
      <FlowChoice label="Situation" options={modeOptions} value={name} onChange={setName} />
    </FlowControls>
    <FlowReadout>{{
      train: <>Training: the noisy X̃ has variance 6, BatchNorm normalizes with it, and it <strong>writes</strong> the unbiased estimate 8 into its stored variance.</>,
      noGrad: <>Same numbers as the training pass. Turning off gradient tracking does not switch modes: dropout still samples and BatchNorm still <strong>writes</strong> its buffers.</>,
      eval: <>Evaluation after one training pass: dropout is off, so the clean X arrives, but BatchNorm divides by the stored √8, giving <strong>about ±0.354</strong> instead of ±1.</>,
    }[name]}</FlowReadout>
  </FlowLab>;
}

function Digit({ specimen }) {
  return <figure className="dropout-digit"><div className="neural-pixels" role="img" aria-label={'Real UCI digit ' + specimen.target + ', source ID ' + specimen.id}>{specimen.pixels.map((value, index) => <span key={index} style={{ '--pixel': 'rgb(' + Array(3).fill(Math.round(value / 16 * 255)).join(',') + ')' }} />)}</div><figcaption>Source {specimen.id} · digit {specimen.target}</figcaption></figure>;
}

// §6: a few of the real 8×8 digits used in the experiment.
export function DigitSpecimensFigure() {
  return <figure className="dx-figure" data-figure="dropout-digit-specimens">
    <div className="dropout-specimens">{measurements.specimens.map(specimen => <Digit specimen={specimen} key={specimen.id} />)}</div>
    <figcaption>Three of the 400 real 8×8 UCI Optical Recognition digits (Alpaydin and Kaynak, CC BY 4.0). Each square is one pixel's grayscale value from 0 to 16.</figcaption>
  </figure>;
}

// §6: saved fits, baseline against one masking variant.
export function DropoutMeasuredLab() {
  const [family, setFamily] = useState('mlp');
  const [seed, setSeed] = useState(1);
  const [variantKey, setVariantKey] = useState('0.2-row');
  const [showTrain, setShowTrain] = useState(false);
  const options = measurements.fits.filter(run => run.family === family && run.seed === seed);
  const baseline = options.find(run => run.drop_probability === 0);
  const variants = options.filter(run => run.drop_probability !== 0);
  const variant = variants.find(run => run.drop_probability + '-' + run.mode === variantKey) || variants[0];
  const last = run => run.trace.at(-1);
  const gap = last(variant).validation.cross_entropy - last(baseline).validation.cross_entropy;
  const variantName = run => (family === 'mlp' ? 'element' : run.mode) + ' ' + run.drop_probability;
  return <FlowLab id="dropout-measured" label="Compare saved fits">
    <FlowControls>
      <FlowChoice label="Training curves" options={[[false, 'hidden'], [true, 'shown']]} value={showTrain} onChange={setShowTrain} />
    </FlowControls>
    <MeasuredPlot baseline={baseline} variant={variant} variantName={variantName(variant)} showTrain={showTrain} />
    <FlowControls>
      <FlowChoice label="Family" options={[['mlp', 'MLP'], ['residual', 'Residual MLP']]} value={family} onChange={value => { setFamily(value); setVariantKey('0.2-row'); }} />
      <FlowChoice label="Masking" options={variants.map(run => [run.drop_probability + '-' + run.mode, variantName(run)])} value={variant.drop_probability + '-' + variant.mode} onChange={setVariantKey} />
      <FlowChoice label="Seed" options={[[1, '1'], [2, '2'], [3, '3']]} value={seed} onChange={setSeed} />
    </FlowControls>
    <FlowReadout>Variant minus baseline validation CE = <strong>{num(gap, 6)}</strong>: {Math.abs(gap) < 1e-10 ? 'identical within 10⁻¹⁰' : gap > 0 ? 'worse with masking' : 'better with masking'}.</FlowReadout>
    <DropoutTable caption="Final values after 400 updates" headers={['Run', 'Train CE', 'Validation CE', 'Validation correct']} rows={[['No masking (white)', baseline], [variantName(variant) + ' (amber)', variant]].map(([name, run]) => [name, num(last(run).train.cross_entropy, 6), num(last(run).validation.cross_entropy, 6), last(run).validation.correct + ' / 120'])} />
  </FlowLab>;
}

const probabilityText = value => value > 0 && value < 0.0001 ? '<0.0001' : num(value, 4);

// §7: averages over a prefix of the 100 saved Monte Carlo passes for one digit.
export function DropoutMonteCarloLab() {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(10);
  const rows = measurements.samples.map(draw => draw[index]);
  const current = monteCarloSummary(rows.slice(0, count));
  const item = measurements.specimens[index];
  return <FlowLab id="dropout-monte-carlo" label="Average a prefix of saved passes">
    <div className="dropout-mc-layout"><Digit specimen={item} /><div className="dropout-class-bars"><p className="dropout-class-bars-title">Mean probability</p>{current.mean.map((value, digit) => <div key={digit} className={digit === current.choice ? 'is-choice' : undefined}><span>Digit {digit}</span><div className="dropout-probability" aria-hidden="true"><span style={{ width: value * 100 + '%' }} /></div><b>{probabilityText(value)}</b></div>)}</div></div>
    <FlowControls>
      <FlowChoice label="Digit image" options={measurements.specimens.map((entry, i) => [i, 'source ' + entry.id + ' (a ' + entry.target + ')'])} value={index} onChange={setIndex} />
      <FlowSlider name="Passes averaged T" value={count} onChange={setCount} min={1} max={100} step={1} format={value => String(value)} />
    </FlowControls>
    <FlowReadout>The average of the first {count} saved {count === 1 ? 'pass' : 'passes'} picks <strong>{current.choice}</strong> (true digit {item.target}). Entropy of the average {num(current.predictiveEntropy, 4)} nats; average entropy {num(current.meanEntropy, 4)}; disagreement <strong>D = {num(current.disagreement, 4)}</strong>{count === 1 ? ', zero by construction with one pass' : ''}.</FlowReadout>
  </FlowLab>;
}

export function DropoutProgram({ file = 'dropout-experiments.py', title = 'Read the complete experiment program', start, end }) {
  const [container, ready] = useLessonViewport();
  const [source, setSource] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  const url = '/learn-assets/dropout-droppath-stochastic-depth/' + file;
  useEffect(() => {
    if (!ready) return undefined;
    const controller = new AbortController();
    setSource(null); setFailed(false);
    fetch(url, { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Source unavailable');
      return response.text();
    }).then(text => {
      const first = start ? text.indexOf(start) : 0;
      const last = end ? text.indexOf(end, first + (start?.length || 0)) : text.length;
      if (first < 0 || last < first) throw new Error('Source boundary missing');
      if (!controller.signal.aborted) setSource(text.slice(first, last));
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [ready, url, start, end, attempt]);
  return <section ref={container} className="lesson-teaching-section" data-lesson-teaching="code">
    <h4 className="lesson-teaching-section__title">{title}</h4>
    {failed ? <p role="alert">The source could not load. <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry source</button></p>
      : source !== null ? <CodeBlock language="python" filename={start || end ? file.replace(/\.py$/, '-excerpt.py') : file}>{source}</CodeBlock>
        : <p role="status">Loading the canonical source…</p>}
    <p><a href={url} download>Download {file}</a></p>
  </section>;
}

// §7: two validation digits after all 100 passes (mean probability per class with ±1 standard deviation).
export function MonteCarloSummaryFigure() {
  return <figure className="dx-figure" data-figure="dropout-mc-summaries">
    <div className="dd-mc-summary">{mcSummaries.specimens.map(item => {
      const choice = item.mean.indexOf(Math.max(...item.mean));
      return <section key={item.id}>
        <Digit specimen={item} />
        <div className="dd-mc-bars" role="img" aria-label={`Source ${item.id}, a ${item.target}: mean probabilities ${item.mean.map(v => probabilityText(v)).join(', ')} for digits 0 to 9; standard deviations ${item.std.map(v => probabilityText(v)).join(', ')}.`}>
          {item.mean.map((value, digit) => <div key={digit} className={(digit === choice ? 'is-choice' : '') + (digit === item.target ? ' is-target' : '')} aria-hidden="true">
            <span>{digit}</span>
            <div className="dd-mc-track"><span className="dd-mc-mean" style={{ width: value * 100 + '%' }} />{item.std[digit] >= 0.005 && <span className="dd-mc-spread" style={{ left: Math.max(0, value - item.std[digit]) * 100 + '%', width: (Math.min(1, value + item.std[digit]) - Math.max(0, value - item.std[digit])) * 100 + '%' }} />}</div>
            <b>{probabilityText(value)}</b>
          </div>)}
        </div>
        <p>The mean picks <strong>{choice}</strong> (true digit {item.target}). Entropy of the mean {num(item.predictiveEntropy, 4)} nats; disagreement <strong>D = {num(item.disagreement, 4)}</strong>.</p>
      </section>;
    })}</div>
    <figcaption>Violet bars are the mean probability over all {mcSummaries.draws} passes; the white bar spans one standard deviation of the passes either side of the mean. The true digit is underlined. Values from the PyTorch 2.14 run.</figcaption>
  </figure>;
}
