import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber as number } from './LessonFlow.jsx';
import { ConvNeXtNormalizationDrawing, ConvNeXtResponseDrawing, ConvNeXtFusionDrawing, ConvNeXtNonlinearDrawing, ConvNeXtBudgetDrawing } from './ConvNeXtDrawings.jsx';
import { blockBudget, defaultFusion, foldBranches, maxDifference, normalizeLocations, reconstruct, responseNormalize } from '../../data/convnext-models.js';
import measurements from '../../data/convnext-measurements.json';
import './neural-lesson-elements.css';
import './convnext.css';
import './convnext-flow.css';

export const convnextAsset = '/learn-assets/convnext-modern-cnn-designs/';
const integer = value => value.toLocaleString('en-US');
const superscript = text => String(text).replace(/[-0-9]/g, character => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(character)]);
/** Scientific notation as 2.84 × 10⁻¹⁴; values below 1e-300 print as 0. */
export const scientific = (value, digits = 2) => {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) < 1e-300) return '0';
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  return `${mantissa.replace('-', '−')} × 10${superscript(Number(exponent))}`;
};

export function ConvNeXtProgram({ file, title }) {
  return <RemoteCodeBlock source={convnextAsset + file} language="python" filename={file} title={title}/>;
}

// A table that wraps its cells first and, when it still does not fit the column,
// becomes one labelled card per row, so nothing scrolls sideways.
const cellText = cell => (cell === null || cell === undefined || cell === '' ? '—' : cell);
const signature = (caption, rows) => `${caption}\n${rows.map(row => row.map(cell => (typeof cell === 'object' ? '' : String(cell))).join('|')).join('\n')}`;
export function ConvNeXtTable({ caption, headers, rows }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table'), [width, setWidth] = useState(0);
  const key = signature(caption, rows);
  useLayoutEffect(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  return <div ref={ref} className="cnx-table-wrap">
    {mode === 'table'
      ? <table className="cnx-table"><caption>{caption}</caption>
        <thead><tr>{headers.map((heading, i) => <th key={i} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cellText(cell)}</th> : <td key={j}>{cellText(cell)}</td>))}</tr>)}</tbody></table>
      : <div className="cnx-cards"><p className="cnx-table-caption">{caption}</p>
        <ul>{rows.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headers[j]}</dt><dd>{cellText(cell)}</dd></div>)}</dl></li>)}</ul></div>}
  </div>;
}

export function ConvNeXtGenealogy() {
  const stages = [
    ['Prior ResNet', 'the older ResNet-50 training recipe; a cited baseline', 76.13],
    ['Enhanced recipe', 'same ResNet-50, longer and more regularized training', 78.82],
    ['Stage ratio + patchify stem', 'more blocks in the third stage; the first layer cuts the image into non-overlapping 4 × 4 patches', 79.51],
    ['Depthwise replacement', 'each spatial filter reads only its own channel', 78.28],
    ['Widen channels', 'more channels in every stage (64 → 96 at the start)', 80.50],
    ['Invert bottleneck', 'the block becomes wide in the middle and narrow at its ends', 80.64],
    ['Move depthwise first', 'the spatial filter runs before the widening, at the narrow width', 79.92],
    ['Increase kernel to 7', 'the spatial filter grows from 3 × 3 to 7 × 7', 80.57],
  ];
  return <figure data-figure="convnext-measured-history"><ConvNeXtTable caption="Published ImageNet top-1 accuracy after each change, in order (V1 paper, Appendix C, Table 10)" headers={['Change', 'What it means', 'Accuracy']} rows={stages.map(([name, meaning, accuracy]) => [name, meaning, `${accuracy.toFixed(2)}%`])}/><p className="cnx-note">Values from the enhanced recipe onward average three seeds; their standard deviations are 0.02–0.18 points. Side branches: kernel 5 gave 80.35%, kernel 9 gave 80.57% and kernel 11 gave 80.47%. Later changes reached 81.97%; the final reported checkpoint was 82.1%. Each row depends on the changes above it.</p></figure>;
}

export function ConvNeXtNormalizationLab() {
  const [secondValue, setSecondValue] = useState(101);
  const locations = [[1, 3], [secondValue, 103]];
  const local = normalizeLocations(locations, 'channels');
  const whole = normalizeLocations(locations, 'whole');
  return <FlowLab id="convnext-normalization" label="Compare channel normalization groups on one image">
    <ConvNeXtNormalizationDrawing locations={locations} local={local} whole={whole}/>
    <FlowControls><FlowSlider name="Location 1, channel A input" value={secondValue} onChange={setSecondValue} min={-20} max={120} step={.25}/></FlowControls>
    <FlowReadout>Location 0 output: LayerNorm [{local.output[0].map(value => number(value)).join(', ')}]; GroupNorm [{whole.output[0].map(value => number(value)).join(', ')}]. Only GroupNorm shares statistics across locations.</FlowReadout>
    <ConvNeXtTable caption="The values in each outlined group determine these statistics" headers={['Group', 'Mean', 'Population variance']} rows={[
      ...local.statistics.map((stat, index) => [`Channel LayerNorm: location ${index}`, number(stat.mean), number(stat.variance)]),
      ['GroupNorm: both locations', number(whole.statistics[0].mean), number(whole.statistics[0].variance)],
    ]}/>
  </FlowLab>;
}

export function ConvNeXtBudgetLab() {
  const [channels, setChannels] = useState(96), [kernel, setKernel] = useState(7), [side, setSide] = useState(14);
  const result = blockBudget(channels, 4, kernel, side, side, 1);
  return <FlowLab id="convnext-budget" label="Allocate ConvNeXt V1 parameters and convolution work">
    <ConvNeXtBudgetDrawing result={result}/>
    <FlowControls><FlowSlider name="Channel width C" value={channels} onChange={setChannels} min={4} max={256} step={4}/><FlowSlider name="Odd spatial kernel side" value={kernel} onChange={setKernel} min={3} max={11} step={2}/><FlowSlider name="Square feature-grid side" value={side} onChange={setSide} min={1} max={56} step={1}/></FlowControls>
    <FlowReadout><strong>{integer(result.parameters)}</strong> parameters; <strong>{integer(result.macs)}</strong> convolution/linear MACs per image.</FlowReadout>
    <p className="cnx-note">Grid area changes the work; channel width and kernel size also change the learned parameter count.</p>
  </FlowLab>;
}

export function ConvNeXtResponseLab() {
  const [secondChannelValue, setSecondChannelValue] = useState(12), [firstScale, setFirstScale] = useState(.5);
  const maps = [[3, 4], [0, secondChannelValue]];
  const result = responseNormalize(maps, [firstScale, -.5], [0, 0]);
  return <FlowLab id="convnext-grn" label="One whole channel map changes another through a shared denominator">
    <ConvNeXtResponseDrawing maps={maps} result={result} scales={[firstScale, -.5]}/>
    <FlowControls><FlowSlider name="Map B, second spatial value" value={secondChannelValue} onChange={setSecondChannelValue} min={0} max={24} step={.25}/><FlowSlider name={<span>Map A scale γ<sub>A</sub></span>} value={firstScale} onChange={setFirstScale} min={-1} max={1} step={.05}/></FlowControls>
    <FlowReadout>A's first output: <strong>{number(result.output[0][0])}</strong> = 3 × (1 + γ<sub>A</sub> × R<sub>A</sub>).</FlowReadout>
    <p className="cnx-note">A's first input stays 3. The other map changes R<sub>A</sub> through the shared mean; γ<sub>A</sub> decides how much R<sub>A</sub> matters.</p>
  </FlowLab>;
}

const pixelStyle = value => ({ '--intensity': Math.max(0, Math.min(1, value)) });

function PixelMap({ label, values, mask, selected, onSelect, main = false }) {
  return <div className={`cnx-map${main ? ' cnx-map-main' : ''}`}><p>{label}</p><div className="cnx-pixel-grid">{values.flat().map((value, index) => {
    const row = Math.floor(index / 8), column = index % 8;
    const hidden = mask && !mask[Math.floor(row / 2)][Math.floor(column / 2)];
    const properties = { style: pixelStyle(value), 'data-hidden': !!hidden };
    return onSelect ? <button type="button" key={index} {...properties} aria-label={`${label}: row ${row}, column ${column}, value ${number(value)}${hidden ? ', hidden target' : ', visible input'}`} aria-pressed={selected === index} onClick={() => onSelect(index)}>{hidden ? '×' : ''}</button> : <span key={index} {...properties} title={`Row ${row}, column ${column}: ${number(value)}`}>{hidden ? '×' : ''}</span>;
  })}</div></div>;
}

function ValueBlocks({ title, values }) {
  return <div className="cnx-value-set"><p>{title}</p>{[0, 2, 4, 6].map(start => <div key={start} className="cnx-value-block" role="table" aria-label={`${title}, columns ${start} to ${start + 1}`}>
    <b>row</b>{[0, 1].map(c => <b key={c}>c{start + c}</b>)}
    {values.map((row, r) => [<b key={`r${r}`}>{r}</b>, ...row.slice(start, start + 2).map((value, c) => <span key={`${r}-${c}`}>{number(value, 4)}</span>)])}
  </div>)}</div>;
}

function useSavedModels() {
  const container = useRef(null);
  const [models, setModels] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let observer;
    const load = () => {
      observer?.disconnect();
      setFailed(false);
      fetch(convnextAsset + 'saved-models.json', { signal: controller.signal }).then(response => {
        if (!response.ok) throw new Error('Saved model request failed');
        return response.json();
      }).then(setModels).catch(error => { if (error.name !== 'AbortError') setFailed(true); });
    };
    if (attempt || typeof IntersectionObserver === 'undefined') load();
    else {
      observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) load(); }, { rootMargin: '800px' });
      if (container.current) observer.observe(container.current);
    }
    return () => { controller.abort(); observer?.disconnect(); };
  }, [attempt]);
  return { container, models, failed, retry: () => setAttempt(value => value + 1) };
}

function SavedModelView({ children }) {
  const { container, models, failed, retry } = useSavedModels();
  return <div ref={container}>{models ? children(models) : failed ? <><p role="alert">Saved weights could not load.</p><FlowControls><button type="button" onClick={retry}>Retry saved weights</button></FlowControls></> : <p role="status">Saved fixed weights load as this experiment approaches the viewport.</p>}</div>;
}

export function ConvNeXtReconstructionLab() {
  return <FlowLab id="convnext-mask" label="Edit a pixel with fixed seed 1 GRN weights"><SavedModelView>{models => <PixelIntervention models={models}/>}</SavedModelView></FlowLab>;
}

function PixelIntervention({ models }) {
  const model = models[1], example = model.examples[0];
  const [pixels, setPixels] = useState(example.input), [selectedPixel, setSelectedPixel] = useState(0);
  const baseline = useMemo(() => reconstruct(model.model_state, example.input, example.visible_patches), [model, example]);
  const result = useMemo(() => reconstruct(model.model_state, pixels, example.visible_patches), [model, pixels, example]);
  const row = Math.floor(selectedPixel / 8), column = selectedPixel % 8;
  const hidden = !example.visible_patches[Math.floor(row / 2)][Math.floor(column / 2)];
  return <div className="cnx-pixel-lab">
    <PixelMap main label={`Editable image: source ${example.source_id}, actual digit ${example.actual}; select a pixel`} values={pixels} mask={example.visible_patches} selected={selectedPixel} onSelect={setSelectedPixel}/>
    <FlowControls><FlowSlider name={`Row ${row}, column ${column} (${hidden ? 'hidden target' : 'visible input'})`} value={pixels[row][column]} onChange={value => setPixels(current => current.map((values, y) => values.map((entry, x) => y === row && x === column ? value : entry)))} min={0} max={1} step={.0625}/><button type="button" onClick={() => setPixels(example.input)}>Restore image</button></FlowControls>
    <FlowReadout>Hidden-pixel MSE <strong>{number(result.mse, 6)}</strong> (unedited: {number(baseline.mse, 6)}); largest output change: <strong>{number(maxDifference(result.output, baseline.output), 6)}</strong>. {hidden ? 'A hidden target enters scoring only.' : 'A visible value enters the encoder.'}</FlowReadout>
    <div className="cnx-map-row">
      <PixelMap label="Model output" values={result.output}/>
      <PixelMap label="Squared error" values={result.errors}/>
      <PixelMap label="Encoder input" values={result.visibleInput} mask={example.visible_patches}/>
    </div>
    <p className="cnx-note">Model output is the reconstruction; squared error is zero at visible pixels. Black = 0, amber = 1 (colour is clipped to that range; arithmetic is not). × marks a hidden pixel.</p>
    <details className="cnx-values"><summary>Exact values for the current state (follows the slider)</summary><ValueBlocks title="Reconstruction, rows 0–7" values={result.output}/><ValueBlocks title="Squared error; visible pixels contribute 0" values={result.errors}/></details>
  </div>;
}

export function ConvNeXtPatchLab() {
  return <FlowLab id="convnext-patch-visibility" label="Swap available patches while keeping six visible"><SavedModelView>{models => <PatchIntervention models={models}/>}</SavedModelView></FlowLab>;
}

function PatchIntervention({ models }) {
  const model = models[1], example = model.examples[0];
  const [mask, setMask] = useState(example.visible_patches), [selectedPatch, setSelectedPatch] = useState(null);
  const baseline = useMemo(() => reconstruct(model.model_state, example.input, example.visible_patches), [model, example]);
  const result = useMemo(() => reconstruct(model.model_state, example.input, mask), [model, example, mask]);
  const select = index => {
    if (selectedPatch === null || mask.flat()[selectedPatch] === mask.flat()[index]) { setSelectedPatch(selectedPatch === index ? null : index); return; }
    setMask(current => current.map((values, row) => values.map((entry, column) => row * 4 + column === index || row * 4 + column === selectedPatch ? 1 - entry : entry)));
    setSelectedPatch(null);
  };
  return <div className="cnx-pixel-lab">
    <p className="cnx-note">Select one visible and one hidden patch to swap them.</p>
    <div className="cnx-pair"><div className="cnx-map"><p>Image patches</p><div className="cnx-patch-grid" role="group" aria-label="Sixteen 2 by 2 patches; choose two with opposite visibility">{mask.flat().map((visible, index) => {
        const pr = Math.floor(index / 4), pc = index % 4;
        return <button type="button" key={index} data-visible={!!visible} aria-pressed={selectedPatch === index} aria-label={`Patch row ${pr}, column ${pc}: ${visible ? 'visible' : 'hidden'}`} onClick={() => select(index)}>
          {[0, 1, 2, 3].map(k => <span key={k} style={pixelStyle(example.input[pr * 2 + Math.floor(k / 2)][pc * 2 + k % 2])}/>)}{!visible && <b aria-hidden="true">×</b>}
        </button>;
      })}</div></div><PixelMap label="Model output" values={result.output}/></div>
    <FlowReadout>{selectedPatch === null ? 'Six patches visible, ten hidden.' : `Patch row ${Math.floor(selectedPatch / 4)}, column ${selectedPatch % 4} selected; now choose one with the opposite visibility.`} MSE: <strong>{number(result.mse, 6)}</strong>; largest output change from the starting mask: <strong>{number(maxDifference(result.output, baseline.output), 6)}</strong>.</FlowReadout>
    <FlowControls><button type="button" onClick={() => { setMask(example.visible_patches); setSelectedPatch(null); }}>Restore visibility</button></FlowControls>
  </div>;
}

export function ConvNeXtRecordedExperiment() {
  const [seed, setSeed] = useState(1);
  const runs = measurements.runs.filter(run => run.seed === seed);
  return <FlowLab id="convnext-recorded-experiment" label="Inspect the paired training seeds"><div className="cnx-seed-lab"><FlowControls><FlowChoice label="Paired seed" value={seed} onChange={setSeed} options={[1, 2, 3].map(value => [value, String(value)])}/></FlowControls><div>{runs.map(run => {
    const mse = run.trace.at(-1).development_masked_mse;
    return <div key={String(run.global_response)}><p>Seed {seed}, GRN {run.global_response ? 'present' : 'absent'}: MSE {number(mse, 7)}; probe {run.linear_probe.development_correct}/120; cosine distance {number(run.development_feature_diagnostics.mean_nonself_cosine_distance, 7)}</p><div className="cnx-bar" role="img" aria-label={`Final MSE ${number(mse, 7)}, focused scale 0.050 to 0.053`}><span style={{ width: `${100 * (mse - .05) / .003}%` }}/></div></div>;
  })}</div></div><p className="flow-note">Both final-MSE bars share a focused 0.050–0.053 scale; zero length means 0.050, not zero error. Each seed shows its two saved fits; nothing is retrained here. The reconstruction criterion and the frozen-classifier count answer different questions, and the tables after this lab list every seed at once.</p>
  </FlowLab>;
}

export function ConvNeXtSeedTables() {
  const pairs = [1, 2, 3].map(seed => measurements.runs.filter(run => run.seed === seed));
  return <>
    <ConvNeXtTable caption="Training trajectory for every paired seed, including the untrained update 0" headers={['Seed', 'Update', 'GRN absent MSE', 'GRN present MSE']} rows={pairs.flatMap(([absent, present]) => absent.trace.map((entry, index) => [absent.seed, entry.step, number(entry.development_masked_mse, 7), number(present.trace[index].development_masked_mse, 7)]))}/>
    <ConvNeXtTable caption="Separate downstream and feature diagnostics for every paired seed" headers={['Representation', 'Probe correct / 120', 'Mean cosine distance', 'Near-zero fraction']} rows={[['Raw pixels', measurements.raw_pixel_linear_probe.development_correct, '—', '—'], ...pairs.flat().map(run => [`Seed ${run.seed}, GRN ${run.global_response ? 'present' : 'absent'}`, run.linear_probe.development_correct, number(run.development_feature_diagnostics.mean_nonself_cosine_distance, 7), number(run.development_feature_diagnostics.near_zero_channel_fraction)])]}/>
  </>;
}

export function ConvNeXtFusionLab() {
  const [centreWeight, setCentreWeight] = useState(.4), [gamma, setGamma] = useState(3);
  const config = { ...defaultFusion, gamma, kernel: defaultFusion.kernel.map((entry, index) => index === 4 ? centreWeight : entry) };
  const result = foldBranches(config, false);
  return <FlowLab id="convnext-fusion" label="Fold fixed affine branches into one kernel"><ConvNeXtFusionDrawing config={config} result={result}/><FlowControls><FlowSlider name="Centre spatial weight" value={centreWeight} onChange={setCentreWeight} min={-3} max={3} step={.1}/><FlowSlider name="First BatchNorm scale γ" value={gamma} onChange={setGamma} min={-3} max={3} step={.1}/></FlowControls><FlowReadout>Centre output: separate branches <strong>{number(result.separate[12], 6)}</strong>, fused <strong>{number(result.folded[12], 6)}</strong>; largest difference over all 25 outputs: <strong>{scientific(result.difference)}</strong>.</FlowReadout><p className="cnx-note">Input: the 5 × 5 grid 1, 2, …, 25. First BatchNorm: mean 1, variance 4, β = −0.2, ε = 10⁻⁵. All other branch parameters stay fixed. White outlines mark where the 1 × 1 and identity coefficients enter.</p></FlowLab>;
}

export function ConvNeXtNonlinearLab() {
  const [input, setInput] = useState(1);
  return <FlowLab id="convnext-nonlinear-fusion" label="Test the boundary of linear branch folding"><ConvNeXtNonlinearDrawing input={input}/><FlowControls><FlowSlider name="Scalar input x" value={input} onChange={setInput} min={-3} max={3} step={.1}/></FlowControls><FlowReadout>The two routes differ by <strong>{number(Math.abs(input))}</strong>; agreement at x = 0 does not make the two functions identical elsewhere.</FlowReadout></FlowLab>;
}
