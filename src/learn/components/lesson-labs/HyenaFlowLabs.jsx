import { useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Exact, HyenaTable, Matrix, Plot, PlotTable, Stems, Values, f, vec } from './HyenaDrawingKit.jsx';
import { BlockLanes, ContributionsDrawing, GateRails, ModalRegisters, PathGeometry } from './HyenaFlowFigures.jsx';
import { blockedConvolution, circularConvolution, directConvolution, fftConvolution, finiteTruncation, gatePaths, gatedConvolution, modalFilter, modalScan } from '../../data/hyena-convolution-models.js';

// Each lab owns its state: no control changes a figure in another section.
function useLab(initial) {
  const [state, setState] = useState(initial);
  return [state, patch => setState(s => ({ ...s, ...patch })), () => setState(initial)];
}
const parse = text => text.replace(/−/g, '-').replace(/[[\]]/g, ' ').split(/[\s,]+/).filter(Boolean).map(Number);
export function VectorInput({ label, values, onChange, min = -8, max = 8, minLength = 1, maxLength = 8 }) {
  const [draft, setDraft] = useState(null), numbers = parse(draft ?? values.join(', '));
  const check = a => a.length >= minLength && a.length <= maxLength && a.every(n => Number.isFinite(n) && n >= min && n <= max), valid = check(numbers);
  const size = minLength === maxLength ? `${maxLength} numbers` : `${minLength} to ${maxLength} numbers`;
  return <label className="hy-field"><span>{label}</span>
    <input value={draft ?? values.join(', ')} aria-invalid={!valid} onBlur={() => valid && setDraft(null)} onChange={e => { setDraft(e.target.value); const a = parse(e.target.value); if (check(a)) onChange(a); }} />
    {!valid && <small role="alert">Use {size} from {f(min)} to {f(max)}. The last valid result is still shown.</small>}</label>;
}
const gapBetween = (a, b) => Math.max(0, ...a.map((v, i) => Math.abs(v - (b[i] ?? 0))));
const agreement = d => d < 1e-9 ? 'agree' : `differ by up to ${f(d, 5)}`;
const points = values => values.map((v, i) => [i, v]);
const binRows = ({ real, imaginary }) => real.map((v, i) => [i, f(v, 6), f(imaginary[i], 6)]);

export function ConvolutionLab({ view = 'sum' }) {
  return view === 'sum' ? <SumLab /> : <PaddingLab />;
}
function SumLab() {
  const [s, edit] = useLab({ u: [2, -1, 3, 0, 1], h: [.5, 1, -.25], t: 2 }), t = Math.min(s.t, s.u.length - 1), y = directConvolution(s.u, s.h);
  return <FlowLab label="Delayed contributions to one output" id="hyena-convolution-sum">
    <ContributionsDrawing u={s.u} h={s.h} t={t} />
    <FlowControls><FlowSlider name="Output position t" value={t} min={0} max={s.u.length - 1} step={1} onChange={t => edit({ t })} /><VectorInput label="Input u" values={s.u} minLength={2} onChange={u => edit({ u })} /><VectorInput label="Filter h" values={s.h} min={-4} max={4} maxLength={5} onChange={h => edit({ h })} /></FlowControls>
    <FlowReadout>Output {t} is <strong>{f(y[t], 5)}</strong>. The whole causal output is {vec(y)}.</FlowReadout>
  </FlowLab>;
}
function PaddingLab() {
  const [s, edit, reset] = useLab({ u: [2, -1, 3, 0, 1], kept: null }), h = [.5, 1, -.25], fft = fftConvolution(s.u, h), direct = directConvolution(s.u, h), circular = circularConvolution(s.u, h);
  const series = [{ label: 'causal sum', values: points(direct) }, { label: 'unpadded, so it wraps', values: points(circular) }, ...(s.kept ? [{ label: 'causal sum you kept', values: points(s.kept) }] : [])];
  return <FlowLab label="Padded and unpadded transforms" id="hyena-convolution-padding">
    <Plot title="The same filter with and without padding" xLabel="position" yLabel="output" series={series} />
    <FlowControls><VectorInput label="Input u (the filter stays [0.5, 1, −0.25])" values={s.u} minLength={3} onChange={u => edit({ u })} /><button type="button" onClick={() => edit({ kept: [...direct] })}>Keep this output to compare</button><button type="button" onClick={reset}>Reset</button></FlowControls>
    <FlowReadout>A padded transform of length {fft.size} and the direct causal sum {agreement(gapBetween(direct, fft.output))}. The unpadded one is wrong by up to <strong>{f(gapBetween(direct, circular), 4)}</strong>.</FlowReadout>
    <Exact summary="Padded arrays and frequency products"><Values rows={[['Input', vec(fft.input)], ['Filter', vec(fft.filter)], ['Result before cropping', vec(fft.full)]]} /><HyenaTable caption="Product in each frequency bin" headers={['Bin', 'Real part', 'Imaginary part']} rows={binRows(fft.product)} /></Exact>
  </FlowLab>;
}

const gateStart = { v: [2, -1, 3, 1], k: [.5, 1, 0, -1], q: [1, -.5, 2, 1], h: [1, -.25, .5, 0] };
export function GateLab({ view = 'rails' }) {
  return view === 'rails' ? <RailsLab /> : view === 'matrix' ? <MatrixLab /> : <HierarchyLab />;
}
function RailsLab() {
  const [s, edit] = useLab(gateStart), r = gatedConvolution(s.v, s.h, s.q, s.k), field = (key, label, min = -4) => <VectorInput label={label} values={s[key]} min={min} max={-min} minLength={4} maxLength={4} onChange={a => edit({ [key]: a })} />;
  return <FlowLab label="Change the gates and follow the numbers" id="hyena-gates-rails">
    <GateRails {...s} />
    <FlowControls>{field('k', 'Sending gates k')}{field('q', 'Receiving gates q')}{field('v', 'Values v', -8)}{field('h', 'Filter h')}</FlowControls>
    <FlowReadout>The output is <strong>{vec(r.output)}</strong>. A negative gate changes the sign, and a zero gate closes that route.</FlowReadout>
  </FlowLab>;
}
function MatrixLab() {
  const [s, edit] = useLab({ ...gateStart, t: 3, j: 1 }), r = gatedConvolution(s.v, s.h, s.q, s.k);
  return <FlowLab label="One coefficient for each sender and receiver" id="hyena-gates-matrix">
    <FlowControls><VectorInput label="Sending gates k" values={s.k} min={-4} max={4} minLength={4} maxLength={4} onChange={k => edit({ k })} /><VectorInput label="Receiving gates q" values={s.q} min={-4} max={4} minLength={4} maxLength={4} onChange={q => edit({ q })} /></FlowControls>
    <Matrix title="Coefficients with the current gates held fixed" values={r.matrix} selected={[s.t, s.j]} causal onSelect={(t, j) => edit({ t, j })} note="Rows are receivers and columns are senders. Choose a cell to trace it; blank cells are future senders." />
    <FlowReadout>{s.j > s.t ? <>Sender {s.j} comes after receiver {s.t}, so it has no route.</> : <>The coefficient is {f(r.matrix[s.t][s.j], 5)}. Times the value {f(s.v[s.j], 5)}, it adds <strong>{f(r.contributions[s.t][s.j], 5)}</strong> to output {s.t}.</>}</FlowReadout>
    <Stems title={`What each sender adds to output ${s.t}`} values={r.contributions[s.t]} selected={s.j} names={['adds']} indexName="sender" />
  </FlowLab>;
}
function HierarchyLab() {
  const [s, edit, reset] = useLab({ phi: [1, -.5, 0, 0], t: 3, j: 0 }), { v, k, q, h } = gateStart, one = gatedConvolution(v, h, q, k), two = gatedConvolution(v, h, q, k, s.phi);
  return <FlowLab label="Two filters in a row" id="hyena-gates-hierarchy">
    <PathGeometry t={s.t} j={s.j} paths={gatePaths(h, q, k, s.phi, s.t, s.j)} />
    <FlowControls><FlowSlider name="Sender j" value={s.j} min={0} max={3} step={1} onChange={j => edit({ j })} /><FlowSlider name="Receiver t" value={s.t} min={0} max={3} step={1} onChange={t => edit({ t })} /><VectorInput label="First filter φ" values={s.phi} min={-2} max={2} minLength={4} maxLength={4} onChange={phi => edit({ phi })} /><button type="button" onClick={reset}>Reset</button></FlowControls>
    <FlowReadout>With the first filter the output is <strong>{vec(two.output)}</strong>. Without it, the output is {vec(one.output)}.</FlowReadout>
    <Plot title="Outputs with one filter and with two" xLabel="position" yLabel="output" series={[{ label: 'h only', values: points(one.output) }, { label: 'φ, gate k, then h', values: points(two.output) }]} />
  </FlowLab>;
}

export function BlockedFftLab({ view = 'tails' }) {
  return view === 'tails' ? <TailLab /> : <WorkspaceLab />;
}
const blockStart = { u: [2, -1, 3, 0, 1, 2, -.5], h: [.5, 1, -.25, .125], size: 3 };
function TailLab() {
  const [s, edit] = useLab(blockStart), r = blockedConvolution(s.u, s.h, s.size);
  return <FlowLab id="hyena-blocked-tails" label="Every block adds its tail">
    <BlockLanes blocks={r.blocks} full={r.full} />
    <FlowControls><FlowSlider name="Block size B" value={s.size} min={1} max={8} step={1} onChange={size => edit({ size })} /><VectorInput label="Signal u" values={s.u} minLength={2} min={-4} max={4} onChange={u => edit({ u })} /><VectorInput label="Filter h" values={s.h} min={-2} max={2} maxLength={5} onChange={h => edit({ h })} /></FlowControls>
    <FlowReadout>{r.blocks.length} {r.blocks.length === 1 ? 'block uses' : 'blocks share'} one filter transform of length {r.size}. With the tails added, the result and the direct causal sum <strong>{agreement(gapBetween(r.output, directConvolution(s.u, s.h)))}</strong>.</FlowReadout>
    <Exact summary="Exact sums"><Values rows={[...r.blocks.map((b, i) => [`Block ${i}, from position ${b.start}`, vec(b.convolved)]), ['Sum', vec(r.full)]]} /></Exact>
  </FlowLab>;
}
function WorkspaceLab() {
  const [s, edit, reset] = useLab({ ...blockStart, index: 0 }), r = blockedConvolution(s.u, s.h, s.size), index = Math.min(s.index, r.blocks.length - 1), block = r.blocks[index], direct = directConvolution(s.u, s.h);
  const dropped = s.u.flatMap((_, i) => i % s.size === 0 ? directConvolution(s.u.slice(i, i + s.size), s.h) : []), shift = Math.floor((s.h.length - 1) / 2), centred = r.full.slice(shift, shift + s.u.length);
  return <FlowLab id="hyena-blocked-workspace" label="Two mistakes in blocked convolution">
    <Plot title="Correct blocks and two common mistakes" xLabel="position" yLabel="output" series={[{ label: 'tails added', values: points(direct) }, { label: 'tails dropped', values: points(dropped) }, { label: 'centred “same” crop', values: points(centred) }]} />
    <FlowControls><FlowSlider name="Block size B" value={s.size} min={1} max={8} step={1} onChange={size => edit({ size })} /><FlowSlider name="Block to inspect" value={index} min={0} max={Math.max(1, r.blocks.length - 1)} step={1} onChange={index => edit({ index })} /><button type="button" onClick={reset}>Reset</button></FlowControls>
    <FlowReadout>Block {index} starts at position {block.start}. Its {block.input.length === 1 ? 'one input makes' : `${block.input.length} inputs make`} {block.convolved.length} outputs: {vec(block.convolved, 4)}. Running total: {vec(block.after, 4)}.</FlowReadout>
    <Exact summary="This block’s transform"><Values rows={[['Padded block', vec(block.padded)], ['Valid outputs', vec(block.convolved)]]} /><HyenaTable caption="Product in each frequency bin" headers={['Bin', 'Real part', 'Imaginary part']} rows={binRows(block.product)} /></Exact>
  </FlowLab>;
}

const streamStart = { u: [2, 0, -1, 3, 1, -.5], R: [.6, .4], p: [.5, -.25] };
export function StreamingLab({ view = 'registers' }) {
  return view === 'registers' ? <RegisterLab /> : view === 'carry' ? <CarryLab /> : <TruncateLab />;
}
function RegisterLab() {
  const [s, edit] = useLab({ ...streamStart, t: 2 }), t = Math.min(s.t, s.u.length - 1), scan = modalScan(s.u, s.R, s.p), direct = directConvolution(s.u, modalFilter(s.R, s.p, s.u.length));
  const resize = (key, a) => { const other = key === 'R' ? 'p' : 'R'; edit({ [key]: a, [other]: a.map((_, i) => s[other][i] ?? (other === 'R' ? .1 : .2)) }); };
  return <FlowLab id="hyena-streaming-registers" label="Follow the states one input at a time">
    <ModalRegisters row={scan[t]} residues={s.R} poles={s.p} />
    <FlowControls><FlowSlider name="Input position" value={t} min={0} max={s.u.length - 1} step={1} onChange={t => edit({ t })} /><VectorInput label="Inputs u" values={s.u} minLength={2} min={-4} max={4} onChange={u => edit({ u })} /><VectorInput label="Weights R" values={s.R} min={-2} max={2} maxLength={3} onChange={R => resize('R', R)} /><VectorInput label="Poles λ" values={s.p} min={-.95} max={.95} maxLength={3} onChange={p => resize('p', p)} /></FlowControls>
    <FlowReadout>Output {t} is <strong>{f(scan[t].output, 5)}</strong>. Over the whole input, the states and the direct convolution {agreement(gapBetween(scan.map(r => r.output), direct))}.</FlowReadout>
  </FlowLab>;
}
function CarryLab() {
  const [s, edit] = useLab({ ...streamStart, split: 4, kept: null }), split = Math.min(s.split, s.u.length - 1), { R, p } = s;
  const first = modalScan(s.u.slice(0, split), R, p), carried = [...first, ...modalScan(s.u.slice(split), R, p, { initial: first.at(-1).state })].map(r => r.output), lost = [...first, ...modalScan(s.u.slice(split), R, p)].map(r => r.output);
  return <FlowLab id="hyena-streaming-carry" label="Carry or lose the state between chunks">
    <Plot title="The second chunk with and without the saved state" xLabel="position" yLabel="output" series={[{ label: 'state carried', values: points(carried) }, { label: 'state reset to zero', values: points(lost) }, ...(s.kept ? [{ label: 'carried output you kept', values: points(s.kept) }] : [])]} />
    <FlowControls><FlowSlider name="Second chunk begins at" value={split} min={1} max={s.u.length - 1} step={1} onChange={split => edit({ split })} /><VectorInput label="Inputs u" values={s.u} minLength={3} min={-4} max={4} onChange={u => edit({ u })} /><VectorInput label="Poles λ" values={s.p} min={-.95} max={.95} minLength={2} maxLength={2} onChange={p => edit({ p })} /><button type="button" onClick={() => edit({ kept: [...carried] })}>Keep this output to compare</button></FlowControls>
    <FlowReadout>The saved state is {vec(first.at(-1).state, 4)}. Resetting it changes the second chunk by up to <strong>{f(gapBetween(carried, lost), 4)}</strong>.</FlowReadout>
    <Exact summary="Plotted values"><PlotTable xLabel="Position" series={[{ label: 'carried', values: points(carried) }, { label: 'reset', values: points(lost) }]} /></Exact>
  </FlowLab>;
}
function TruncateLab() {
  const [s, edit, reset] = useLab({ ...streamStart, keep: 2 }), h = modalFilter(s.R, s.p, 6), r = finiteTruncation(s.u, h, s.keep);
  return <FlowLab id="hyena-streaming-truncate" label="Shorten the filter and compare error with its bound">
    <Stems title="Full and shortened filter" values={r.approximation} reference={h} names={['short', 'full']} note="White rings: the full filter. Solid stems: the taps you keep." />
    <FlowControls><FlowSlider name="Taps to keep" value={s.keep} min={1} max={6} step={1} onChange={keep => edit({ keep })} /><VectorInput label="Inputs u" values={s.u} minLength={6} maxLength={6} min={-4} max={4} onChange={u => edit({ u })} /><VectorInput label="Poles λ" values={s.p} min={-.95} max={.95} minLength={2} maxLength={2} onChange={p => edit({ p })} /><button type="button" onClick={reset}>Reset</button></FlowControls>
    <FlowReadout>The dropped taps add up to {f(r.omitted, 5)} in size, so the bound is {f(r.bound, 5)}. The largest actual error is <strong>{f(Math.max(...r.errors), 5)}</strong>.</FlowReadout>
    <Plot title="Output error and its bound" xLabel="position" yLabel="absolute error" series={[{ label: 'actual error', values: points(r.errors) }, { label: 'bound', values: r.errors.map((_, i) => [i, r.bound]) }]} />
  </FlowLab>;
}

const comma = n => n.toLocaleString('en-US');
const count = n => n < 1e6 ? comma(Math.round(n)) : n.toLocaleString('en-US', { notation: 'compact', compactDisplay: 'long', maximumSignificantDigits: 4 });
export function HyenaWorkloadLab() {
  const [s, edit] = useLab({ L: 4096, D: 256, N: 1, bytes: 2 }), { L, D, N, bytes } = s;
  const rows = [['Convolution terms, N D L log₂ L', count(N * D * L * Math.log2(L))], ['Projection terms, N L D²', count(N * L * D * D)], ['Pairwise attention terms, N L² D', count(N * L * L * D)], ['Bytes in one N × L × D array', count(N * L * D * bytes)], ['Bytes in an N × L × L array, if it is stored', count(N * L * L * bytes)]];
  return <FlowLab label="Operation and storage counts" id="hyena-workload">
    <HyenaTable caption="Counts for this workload" headers={['Quantity', 'Count']} rows={rows} stack />
    <FlowControls><FlowSlider name="Length L = 2 to the power" value={Math.log2(L)} min={4} max={20} step={1} onChange={e => edit({ L: 2 ** e })} /><FlowSlider name="Channels D" value={D} min={16} max={1024} step={16} onChange={D => edit({ D })} /><FlowSlider name="Examples N" value={N} min={1} max={64} step={1} onChange={N => edit({ N })} /><FlowSlider name="Bytes per number" value={bytes} min={1} max={8} step={1} onChange={bytes => edit({ bytes })} /></FlowControls>
    <FlowReadout>At L = {comma(L)} the pairwise count is <strong>{comma(Math.round(L / Math.log2(L)))}</strong> times the convolution count. This is a ratio of counts, not a measured speed. Good attention code need not store the L × L array.</FlowReadout>
  </FlowLab>;
}
