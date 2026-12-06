import { useMemo, useRef, useState } from 'react';
import { NeuralSelect } from './NeuralLessonElements.jsx';
import { FlowLab, FlowControls, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { completion, hiddenEnumeration, rbmMetrics, exactSample } from '../../data/rbm-models.js';
import summary from '../../data/rbm-study-summary.js';
import { PixelTile, RbmResource, RbmTable, rbmNumber as f, useRbmAsset } from './RbmElements.jsx';

const methodName = { exact: 'Exact gradient', cd1: 'CD-1', pcd1: 'PCD-1' };
const runName = run => methodName[run.method] + ', seed ' + run.seed;
const choices = summary.fits.map(run => [run.method + '-' + run.seed, runName(run).replace('Exact gradient', 'Exact')]);
const half = () => Array.from({ length: 64 }, (_, i) => i % 8 < 4);
const place = i => 'pixel ' + i + ' (row ' + Math.floor(i / 8) + ', column ' + i % 8 + ')';

export function RbmStudyInputFigure() {
  const resource = useRbmAsset('assessment-images.json');
  return <RbmResource resource={resource}>{sources => <figure className="rbm-study-input">
    <svg viewBox="0 0 280 248" role="img" aria-label="A digit image as 64 visible variables, with eight hidden variables above it. Only the eight wires of one pixel are drawn.">
      {sources[0].pixels.map((value, i) => <rect key={i} x={61 + (i % 8) * 20} y={62 + Math.floor(i / 8) * 20} width="18" height="18" fill={value ? '#eee' : '#222'} stroke={i === 18 ? '#e6b854' : '#777'} strokeWidth={i === 18 ? 3 : 1} />)}
      {Array.from({ length: 8 }, (_, i) => <g key={i}><line x1={21 + i * 34} y1="32" x2="110" y2="102" stroke="#e6b854" strokeWidth="1.5" /><circle cx={21 + i * 34} cy="18" r="14" fill="#2a2431" stroke="#bd9ee5" /><text x={21 + i * 34} y="23" textAnchor="middle">h{'₁₂₃₄₅₆₇₈'[i]}</text></g>)}
      <text x="140" y="241" textAnchor="middle">64 visible binary variables</text>
    </svg><figcaption>White cells are on and charcoal cells are off. The amber wires join pixel 18 to all eight hidden variables. Every other pixel has eight wires too.</figcaption>
  </figure>}</RbmResource>;
}
function ModelChoice({ value, onChange }) {
  return <NeuralSelect label="Trained model" value={value} onChange={onChange} options={choices} />;
}
export function RbmStudyFigure() {
  const [selected, setSelected] = useState('exact-11');
  const run = summary.fits.find(row => row.method + '-' + row.seed === selected);
  const x = epoch => 42 + (epoch - 1) * 220 / 299, y = nll => 185 - (nll - 18) * 16;
  return <FlowLab id="rbm-study" label="Fit and development NLL during training">
    <figure className="rbm-measured-chart"><svg viewBox="0 0 280 246" role="img" aria-label="Exact NLL at five measured epochs, for the fit images in amber and the development images in violet">
      <path d="M42 22 V185 H264" fill="none" stroke="#aaa" />
      {[18, 23, 28].map(value => <text key={value} x="35" y={y(value) + 5} textAnchor="end">{value}</text>)}
      {[1, 150, 300].map(value => <text key={value} x={x(value)} y="207" textAnchor={value === 1 ? 'start' : value === 300 ? 'end' : 'middle'}>{value}</text>)}
      {['fit', 'development'].map((role, i) => <g key={role}><polyline fill="none" stroke={i ? '#bd9ee5' : '#e6b854'} strokeWidth="2" points={run.history.map(row => x(row.epoch) + ',' + y(row[role])).join(' ')} />{run.history.map(row => <circle key={row.epoch} cx={x(row.epoch)} cy={y(row[role])} r="3" fill={i ? '#bd9ee5' : '#e6b854'} />)}</g>)}
      <text x="153" y="234" textAnchor="middle">completed epoch</text>
    </svg></figure>
    <FlowControls><ModelChoice value={selected} onChange={setSelected} /></FlowControls>
    <FlowReadout>{runName(run)}: final assessment NLL <strong>{f(run.nll, 6)}</strong> nats per image.</FlowReadout>
    <p>The vertical axis is exact NLL in nats per image. Amber is the fit images and violet is the development images. Only the dots, at epochs 1, 10, 50, 100 and 300, were measured; the lines join them. The assessment images were scored once, after the last epoch.</p>
    <RbmTable caption="Final assessment NLL for every run" headers={['Method and seed', 'NLL, nats per image']} rows={summary.fits.map(row => [runName(row), f(row.nll, 6)]).concat([['Independent pixels', f(summary.baseline.nll_nats_per_image.assessment, 6)]])} />
  </FlowLab>;
}
export function RbmStudyDiagnostics() {
  return <RbmTable caption="All assessment results, with the right half of each image hidden for completion" headers={['Method and seed', 'NLL, nats per image', 'Reconstruction MSE', 'Completion MSE', 'Correct hidden pixels, of 2,560']} rows={summary.fits.map(row => [runName(row), f(row.nll, 6), f(row.reconstruction, 6), f(row.completionMse, 6), row.completionCorrect.toLocaleString('en-US')]).concat([['Independent pixels', f(summary.baseline.nll_nats_per_image.assessment, 6), '—', f(summary.baseline.completion_mse, 6), summary.baseline.completion_correct.toLocaleString('en-US')]])} />;
}

// Keeps the last loaded model on screen while another one downloads, so controls do not jump.
function DigitModel({ name, children }) {
  const resource = useRbmAsset('model-' + name + '.json'), held = useRef(null);
  if (resource.data) held.current = { name, data: resource.data };
  return <div ref={resource.host}>
    {resource.error && <div role="alert"><p>{resource.error}</p><FlowControls><button type="button" onClick={resource.retry}>Retry</button></FlowControls></div>}
    {held.current ? children(held.current.data, held.current.name) : !resource.error && <p role="status">Loading the digit model…</p>}
  </div>;
}
export function RbmSampleGallery() {
  const [selected, setSelected] = useState('exact-11');
  return <FlowLab id="rbm-samples" label="Sixteen images generated without any input">
    <DigitModel name={selected}>{data => <div className="rbm-sample-grid">{data.samples.map((pixels, i) => <PixelTile key={i} title={i + 1} label={'Draw ' + (i + 1)} values={pixels} />)}</div>}</DigitModel>
    <FlowControls><ModelChoice value={selected} onChange={setSelected} /></FlowControls>
  </FlowLab>;
}

// Every digit lab below owns its image, pixels and selection. None changes another.
function useDigit(sources, initial = 0) {
  const [index, setIndex] = useState(initial);
  return { index, source: sources[index], setIndex };
}
function SourceChoice({ sources, value, onChange }) {
  return <NeuralSelect label="Digit image" value={value} onChange={next => onChange(Number(next))} options={sources.map((row, i) => [i, 'Image ' + row.id + ' (a ' + row.digit + ')'])} />;
}
function WithSources({ children }) {
  const images = useRbmAsset('assessment-images.json');
  return <RbmResource resource={images}>{children}</RbmResource>;
}
function useCompletion(data, pixels, mask) {
  const prepared = useMemo(() => hiddenEnumeration(data.model), [data]);
  const result = useMemo(() => completion(pixels, mask, data.model, prepared), [data, prepared, pixels, mask]);
  return { prepared, result };
}
const halfMask = half();
// Narrow: evidence, controls, readout, computed grids. Wide: the computed grids move beside the evidence.
function DigitCase({ evidence, controls, outputs, readout }) {
  return <div className="rbm-case"><div className="rbm-case-evidence">{evidence}</div><div className="rbm-case-controls"><FlowControls>{controls}</FlowControls></div><div className="rbm-case-readout"><FlowReadout>{readout}</FlowReadout></div><div className="rbm-case-outputs">{outputs}</div></div>;
}

export function RbmDigitLab() {
  return <FlowLab id="rbm-digits" label="Complete the missing half of a digit"><WithSources>{sources => <CompletionCase sources={sources} />}</WithSources></FlowLab>;
}
function CompletionCase({ sources }) {
  const [name, setName] = useState('exact-11'), [selected, setSelected] = useState(22), digit = useDigit(sources);
  return <DigitModel name={name}>{data => <CompletionView data={data} sources={sources} digit={digit} selected={selected} setSelected={setSelected} model={<ModelChoice value={name} onChange={setName} />} />}</DigitModel>;
}
function CompletionView({ data, sources, digit, selected, setSelected, model }) {
  const { source } = digit, { prepared, result } = useCompletion(data, source.pixels, halfMask);
  const nll = useMemo(() => rbmMetrics(source.pixels, data.model, prepared).nll, [source, data, prepared]);
  const missing = halfMask.flatMap((seen, i) => seen ? [] : [i]);
  const mse = missing.reduce((sum, i) => sum + (result.probabilities[i] - source.pixels[i]) ** 2, 0) / missing.length;
  const correct = missing.filter(i => Number(result.probabilities[i] >= .5) === source.pixels[i]).length;
  return <DigitCase
    evidence={<PixelTile title="Evidence" values={source.pixels.map((v, i) => halfMask[i] ? v : 0)} mask={halfMask} selected={selected} onSelect={setSelected} />}
    controls={<>{model}<SourceChoice sources={sources} value={digit.index} onChange={digit.setIndex} /></>}
    outputs={<><PixelTile title="Model" values={result.probabilities} /><PixelTile title="Truth" values={source.pixels} /></>}
    readout={<>On-probability of {place(selected)}: <strong>{f(result.probabilities[selected], 4)}</strong>. Missing half: MSE <strong>{f(mse, 4)}</strong>, <strong>{correct} of 32</strong> correct. Whole image: NLL <strong>{f(nll, 3)}</strong>.</>} />;
}
// The opening case of the completion lab, as numbers. No control changes it.
export function RbmPixelTable() {
  return <figure><WithSources>{sources => <DigitModel name="exact-11">{data => <PixelRows data={data} source={sources[0]} />}</DigitModel>}</WithSources></figure>;
}
function PixelRows({ data, source }) {
  const [all, setAll] = useState(false), { result } = useCompletion(data, source.pixels, halfMask);
  const rows = halfMask.flatMap((seen, i) => seen ? [] : [[i + ' (' + Math.floor(i / 8) + ', ' + i % 8 + ')', source.pixels[i], f(result.probabilities[i], 4)]]);
  return <><RbmTable caption={'Missing pixels of image ' + source.id + ', exact-gradient model, seed 11: ' + (all ? 'all 32' : 'first 8 of 32')} headers={['Pixel (row, column)', 'True value', 'On-probability']} rows={all ? rows : rows.slice(0, 8)} />
    <FlowControls><button type="button" onClick={() => setAll(!all)}>{all ? 'Show the first 8 rows' : 'Show all 32 rows'}</button></FlowControls></>;
}

export function RbmDigitValueLab() {
  return <FlowLab id="rbm-digit-value" label="Change one pixel value"><WithSources>{sources => <DigitModel name="exact-11">{data => <ValueCase data={data} sources={sources} />}</DigitModel>}</WithSources></FlowLab>;
}
function ValueCase({ data, sources }) {
  const digit = useDigit(sources), [pixels, setPixels] = useState(sources[0].pixels), [selected, setSelected] = useState(18);
  const { prepared, result } = useCompletion(data, pixels, halfMask);
  const before = useMemo(() => completion(digit.source.pixels, halfMask, data.model, prepared), [digit.source, data, prepared]);
  const change = Math.max(...halfMask.flatMap((seen, i) => seen ? [] : [Math.abs(result.probabilities[i] - before.probabilities[i])]));
  const choose = next => { digit.setIndex(next); setPixels(sources[next].pixels); };
  return <DigitCase
    evidence={<PixelTile title="Evidence" values={pixels} mask={halfMask} selected={selected} onSelect={setSelected} />}
    controls={<><button type="button" onClick={() => setPixels(old => old.map((v, i) => i === selected ? 1 - v : v))}>Flip pixel {selected}: {pixels[selected]} → {1 - pixels[selected]}</button><button type="button" onClick={() => setPixels(digit.source.pixels)}>Reset pixels</button><SourceChoice sources={sources} value={digit.index} onChange={choose} /></>}
    outputs={<><PixelTile title="Before" values={before.probabilities} /><PixelTile title="After" values={result.probabilities} /></>}
    readout={<>{place(selected).replace('p', 'P')} is {halfMask[selected] ? 'evidence' : 'missing, so its value is ignored'}. Largest change in the missing half: <strong>{f(change, 4)}</strong>.</>} />;
}

export function RbmDigitMaskLab() {
  return <FlowLab id="rbm-digit-mask" label="Change which pixels are observed"><WithSources>{sources => <DigitModel name="exact-11">{data => <MaskCase data={data} sources={sources} />}</DigitModel>}</WithSources></FlowLab>;
}
const maskName = mask => mask.every(Boolean) ? 'all' : mask.every(seen => !seen) ? 'none' : mask.every((seen, i) => seen === halfMask[i]) ? 'half' : 'custom';
function MaskCase({ data, sources }) {
  const digit = useDigit(sources), [mask, setMask] = useState(half), [selected, setSelected] = useState(22);
  const { result } = useCompletion(data, digit.source.pixels, mask), missing = mask.filter(seen => !seen).length;
  return <DigitCase
    evidence={<PixelTile title="Evidence" values={digit.source.pixels.map((v, i) => mask[i] ? v : 0)} mask={mask} selected={selected} onSelect={setSelected} />}
    controls={<><button type="button" onClick={() => setMask(old => old.map((seen, i) => i === selected ? !seen : seen))}>{mask[selected] ? 'Hide' : 'Reveal'} pixel {selected}</button>
      <NeuralSelect label="Observed pixels" value={maskName(mask)} options={[['half', 'Left half'], ['none', 'None'], ['all', 'All'], ['custom', 'Your choice']]} onChange={value => { if (value !== 'custom') setMask(value === 'half' ? half() : Array(64).fill(value === 'all')); }} />
      <SourceChoice sources={sources} value={digit.index} onChange={digit.setIndex} /></>}
    outputs={<><PixelTile title="Model" values={result.probabilities} /><PixelTile title="Truth" values={digit.source.pixels} /></>}
    readout={<><strong>{missing}</strong> {missing === 1 ? 'pixel is' : 'pixels are'} missing. On-probability of {place(selected)}: <strong>{f(result.probabilities[selected], 4)}</strong>.</>} />;
}

export function RbmDigitHiddenLab() {
  return <FlowLab id="rbm-digit-hidden" label="Hidden switches and their weights"><WithSources>{sources => <HiddenCase sources={sources} />}</WithSources></FlowLab>;
}
function HiddenCase({ sources }) {
  const [name, setName] = useState('exact-11'), digit = useDigit(sources);
  return <DigitModel name={name}>{data => <><HiddenMaps data={data} pixels={digit.source.pixels} /><FlowControls><ModelChoice value={name} onChange={setName} /><SourceChoice sources={sources} value={digit.index} onChange={digit.setIndex} /></FlowControls></>}</DigitModel>;
}
function HiddenMaps({ data, pixels }) {
  const { prepared, result } = useCompletion(data, pixels, halfMask);
  return <div className="rbm-filter-grid">{data.model.b.map((_, j) => {
    const on = prepared.states.reduce((sum, h, k) => sum + h[j] * result.posterior[k], 0);
    return <div key={j}><PixelTile title={<>h{'₁₂₃₄₅₆₇₈'[j]}: <strong>{on.toFixed(2)}</strong></>} label={'Weights of hidden switch ' + (j + 1)} values={data.model.w.map(row => row[j])} signed extent={summary.sharedWeightExtent} /><div className="rbm-probability-track"><i style={{ width: on * 100 + '%' }} /></div></div>;
  })}</div>;
}

export function RbmDigitSamplesLab() {
  return <FlowLab id="rbm-conditional-samples" label="Eight whole completions of one digit"><WithSources>{sources => <DigitModel name="exact-11">{data => <SamplesCase data={data} sources={sources} />}</DigitModel>}</WithSources></FlowLab>;
}
function SamplesCase({ data, sources }) {
  const digit = useDigit(sources), [seed, setSeed] = useState(71);
  const samples = useMemo(() => exactSample(data.model, seed, 8, digit.source.pixels, halfMask), [data, seed, digit.source]);
  return <><div className="rbm-sample-grid">{samples.map((sample, i) => <PixelTile key={i} title={i + 1} label={'Draw ' + (i + 1)} values={sample.pixels} />)}</div>
    <FlowControls><FlowSlider name="Random seed" value={seed} min={0} max={100} step={1} onChange={setSeed} /><SourceChoice sources={sources} value={digit.index} onChange={digit.setIndex} /></FlowControls></>;
}
