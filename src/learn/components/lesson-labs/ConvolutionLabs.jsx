import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { useEffect, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber } from './LessonFlow.jsx';
import { windowGeometry, poolVector, cnnAxisLayers, receptiveTrace, observedAncestors, dilationOffsets, averagingProfile, transpose1d, shiftComparison } from '../../data/convolution-models.js';
import useLessonViewport from './useLessonViewport.js';
import './convolution-labs.css';

// Colour vocabulary: cyan supplied inputs, amber learned parameters, violet computed values,
// orange gradients, thick white outline = currently traced. Value grids: amber +, blue −.
const assetRoot = '/learn-code/convolution-pooling-receptive-fields/';
const n = (value, digits = 4) => flowNumber(value, digits);
const subDigit = i => String(i).split('').map(d => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('');

// A row of indexed values, optionally coloured by sign or marked as traced.
function Rail({ label, values, traced = [], winners = [], signed = false, kind = '', start = 0 }) {
  return <div className={`cl-rail ${kind}`}>
    <p className="cl-label">{label}</p>
    <ol data-drawing="">{values.map((value, index) => <li key={index} className={`${traced.includes(index) ? 'is-traced' : ''}${winners.includes(index) ? ' is-max' : ''}${signed && value < 0 ? ' is-negative' : signed && value > 0 ? ' is-positive' : ''}`}>
      <span>{index + start}{winners.includes(index) ? ' · max' : ''}</span><strong>{n(value)}</strong>
    </li>)}</ol>
  </div>;
}

// A one-axis ruler whose cells share the column width instead of scrolling.
function Ruler({ cells, className = '', label }) {
  return <ol className={`cl-ruler ${className}`} data-drawing="" aria-label={label} style={{ '--cells': cells.length }}>
    {cells.map(cell => <li key={cell.key} className={cell.className}><small>{cell.index}</small><b>{cell.mark}</b></li>)}
  </ol>;
}

// Ink intensity for raw pixel values (0–16), the same drawing as §1's handwritten 7.
// Saved inputs are ink ÷ 16 (what the network reads); cells print the original 0–16 count.
function InkGrid({ label, values }) {
  return <div className="cl-grid-block"><p className="cl-label">{label}</p>
    <div className="cl-grid cl-ink-grid" data-drawing="" style={{ '--columns': values[0].length }}>{values.flatMap((row, r) => row.map((value, c) => <span key={`${r}-${c}`} title={`Row ${r}, column ${c}: ink ${n(value * 16, 0)}`} style={{ '--ink': value }}>{value ? n(value * 16, 0) : ''}</span>))}</div>
  </div>;
}

// Values below 0.005 in size print as "≈0" so every cell keeps a short number; the shading
// still shows the sign and the cell's title gives the exact saved value.
function SignedGrid({ label, values }) {
  const scale = Math.max(...values.flat().map(Math.abs), 1e-12);
  return <div className="cl-grid-block"><p className="cl-label">{label}</p>
    <div className="cl-grid" data-drawing="" style={{ '--columns': values[0].length }}>{values.flatMap((row, r) => row.map((value, c) => <span key={`${r}-${c}`} title={`Row ${r}, column ${c}: ${value}`} style={{ backgroundColor: value === 0 ? '#1d1d1d' : value < 0 ? `rgba(131,180,232,${0.1 + Math.abs(value) / scale * 0.6})` : `rgba(228,183,82,${0.08 + Math.abs(value) / scale * 0.6})` }}>{value !== 0 && Math.abs(value) < 0.005 ? '≈0' : n(value, 2)}</span>))}</div>
  </div>;
}

/* §4 One axis: dilation, asymmetric padding and window centres ---------------------------- */
const kernelOptions = [['k3', '3'], ['k3d2', '3, dilation 2'], ['k4', '4']];
const kernelSettings = { k3: { k: 3, d: 1 }, k3d2: { k: 3, d: 2 }, k4: { k: 4, d: 1 } };
const paddingOptions = [['0,0', '0, 0'], ['1,1', '1, 1'], ['1,2', '1, 2'], ['2,1', '2, 1'], ['2,2', '2, 2']];
export function DilationRulerLab() {
  const [kernel, setKernel] = useState('k4'), [padding, setPadding] = useState('1,2'), [selection, setSelection] = useState(0);
  const [left, right] = padding.split(',').map(Number);
  const settings = { n: 8, s: 1, left, right, ...kernelSettings[kernel] };
  const geometry = windowGeometry(settings);
  const current = Math.min(selection, Math.max(0, geometry.count - 1));
  const sampled = geometry.windows[current] || [];
  const cells = Array.from({ length: settings.n + left + right }, (_, i) => i - left).map(index => {
    const pad = index < 0 || index >= settings.n, tap = sampled.indexOf(index);
    return { key: index, index: n(index), mark: tap >= 0 ? String(tap) : pad ? 'P' : '·', className: `${pad ? 'is-padding' : 'is-input'}${tap >= 0 ? ' is-traced' : ''}` };
  });
  // The slider sits first, next to the ruler; the short status line follows the controls.
  return <FlowLab id="convolution-geometry" label="One axis: count the window starts, then check where they sit">
    <Ruler cells={cells} label="Input positions with padding; outlined cells are the traced window's taps" />
    {geometry.count > 0 && <div className="cl-geometry-controls"><FlowControls>
      <FlowSlider name="Traced window" value={current} onChange={setSelection} min={0} max={geometry.count - 1} step={1} format={value => String(value)} />
      <FlowChoice label="Kernel taps" options={kernelOptions} value={kernel} onChange={setKernel} />
      <FlowChoice label="Padding left, right" options={paddingOptions} value={padding} onChange={setPadding} />
    </FlowControls></div>}
    <FlowReadout>Span <strong>{geometry.span}</strong>, so <strong>{geometry.count}</strong> windows fit; first centre {n(geometry.center)}. Window {current} samples [{sampled.map(position => n(position)).join(', ')}].</FlowReadout>
    <p className="cl-legend">Width 8, stride 1. Top of each cell: position. Outlined: a tap of the traced window, numbered 0, 1, 2, …; P: padding; ·: an input pixel. Pixel centres are 0.5, 1.5, …, so a window's centre can fall on a pixel boundary.</p>
  </FlowLab>;
}

/* §5 Pooling routes in one dimension ---------------------------------------------------- */
// Inputs (cyan) on top, the two window outputs (violet) below, and an orange arrow from each
// output back to every input it sends gradient to. Orange numbers above the inputs are totals.
const routeIn = [60, 200, 340], routeOut = [130, 270];
function RouteArrow({ from, to, value, t, side, id }) {
  const [x1, y1, x2, y2] = [routeOut[from], 160, routeIn[to] + (from === 0 ? -6 : 6), 92];
  const px = x1 + t * (x2 - x1), py = y1 + t * (y2 - y1);
  return <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} className="cl-route" markerEnd={`url(#${id})`} />
    <text x={px + (side === 'left' ? -20 : 20)} y={py + 5} textAnchor={side === 'left' ? 'end' : 'start'} className="cl-grad-svg">+{n(value)}</text>
  </g>;
}
function PoolingRoutes({ values, result, mode }) {
  const id = `cl-arrow-${mode}`;
  const arrows = mode === 'max'
    ? result.windows.map((indices, w) => {
      const items = indices.map(i => values[i]);
      return { from: w, to: indices[items.indexOf(Math.max(...items))], value: 1, t: 0.5, side: w === 0 ? 'left' : 'right' };
    })
    : [{ from: 0, to: 0, side: 'left', t: 0.3 }, { from: 0, to: 1, side: 'right', t: 0.3 }, { from: 1, to: 1, side: 'right', t: 0.7 }, { from: 1, to: 2, side: 'right', t: 0.5 }].map(a => ({ ...a, value: 0.5 }));
  return <svg className="cl-svg cl-routes" data-drawing="" viewBox="0 0 400 226" role="img" aria-label={`${mode === 'max' ? 'Max' : 'Average'} pooling of inputs ${values.map(v => n(v)).join(', ')}: outputs ${result.outputs.map(v => n(v)).join(', ')}; input gradient ${result.gradient.map(v => n(v)).join(', ')}.`}>
    <defs><marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" className="cl-route-head" /></marker></defs>
    {arrows.map((a, i) => <RouteArrow key={i} {...a} id={id} />)}
    {values.map((value, i) => <g key={i}>
      <text x={routeIn[i]} y={24} textAnchor="middle" className="cl-grad-svg">{n(result.gradient[i])}</text>
      <rect x={routeIn[i] - 35} y={40} width="70" height="50" rx="4" className="cl-cell-in" />
      <text x={routeIn[i]} y={72} textAnchor="middle">{n(value)}</text>
    </g>)}
    {result.outputs.map((value, i) => <g key={i}>
      <rect x={routeOut[i] - 35} y={162} width="70" height="50" rx="4" className="cl-cell-out" />
      <text x={routeOut[i]} y={194} textAnchor="middle">{n(value)}</text>
    </g>)}
  </svg>;
}
export function PoolingRoutesLab() {
  const [values, setValues] = useState([1, 4, 3]);
  const max = poolVector(values), mean = poolVector(values, 2, 1, 'mean');
  const set = i => value => setValues(previous => previous.map((x, j) => (j === i ? value : x)));
  return <FlowLab id="convolution-pooling" label="Watch winners and shared gradients">
    <div className="cl-pair">
      <div className="cl-mode"><p className="cl-label">Max pool, size 2, stride 1</p><PoolingRoutes values={values} result={max} mode="max" /></div>
      <div className="cl-mode"><p className="cl-label">Average pool, size 2, stride 1</p><PoolingRoutes values={values} result={mean} mode="mean" /></div>
    </div>
    <div className="cl-inline-sliders"><FlowControls>{values.map((value, i) => <FlowSlider key={i} name={`x${subDigit(i)}`} value={value} onChange={set(i)} min={-4} max={5} step={0.5} format={v => n(v)} />)}</FlowControls></div>
    <FlowReadout>Max gradient <strong>[{max.gradient.map(g => n(g)).join(', ')}]</strong>{max.gradient.includes(2) ? ' (one input wins both windows)' : ''}; average <strong>[{mean.gradient.map(g => n(g)).join(', ')}]</strong>.{values[0] === values[1] || values[1] === values[2] ? ' Tie: the first maximum gets it.' : ''}</FlowReadout>
    <p className="cl-legend">Sliders x₀, x₁, x₂ set the three inputs (cyan). Violet: the outputs of windows [0, 1] and [1, 2]. Max sends each window's gradient only to its winner; average splits it equally. Each orange arrow carries one output's gradient back to an input; the orange number above each input is the total it receives for the sum of the outputs.</p>
  </FlowLab>;
}

/* §6 Observed pixels through the fixed 32-wide architecture ------------------------------ */
const traceRows = receptiveTrace(cnnAxisLayers);
export function ReceptiveTraceLab() {
  const [stage, setStage] = useState(3), [index, setIndex] = useState(0);
  const row = traceRows[stage], position = Math.min(index, row.n - 1);
  const ancestors = observedAncestors(cnnAxisLayers.slice(0, stage + 1), position);
  const center = row.a + position * row.j;
  const [low, high] = [center - (row.r - 1) / 2, center + (row.r - 1) / 2];
  const cells = Array.from({ length: 32 }, (_, i) => ({ key: i, index: String(i), mark: '', className: `is-input${ancestors.includes(i) ? ' is-traced' : ''}` }));
  return <FlowLab id="convolution-receptive" label="A bounding interval is not the set of observed pixels">
    <Ruler cells={cells} className="cl-ruler-fold" label="The 32 input pixels in rows; outlined pixels reach the traced output" />
    <FlowControls>
      {row.n > 1 && <FlowSlider name="Traced output position" value={position} onChange={setIndex} min={0} max={row.n - 1} step={1} format={value => String(value)} />}
      <FlowSlider name="After layer" value={stage} onChange={value => { setStage(value); setIndex(0); }} min={0} max={traceRows.length - 1} step={1} format={value => `${value + 1}: ${traceRows[value].name}`} />
    </FlowControls>
    <FlowReadout>Output {position} of {row.n} after layer {stage + 1}: centre {n(center)}, interval [{n(low)}, {n(high)}] ({row.r} wide); <strong>{ancestors.length}</strong> real pixels reach it{ancestors.length < row.r ? `, ${row.r - ancestors.length} ${row.r - ancestors.length === 1 ? 'position is' : 'positions are'} padding` : ', none is padding'}.</FlowReadout>
    <p className="cl-legend">The 32 input pixels, read row by row. Outlined, tinted pixels reach the traced output. Padding positions inside the interval add no image information.</p>
  </FlowLab>;
}

/* §6 Dilation can leave holes inside the bounding width ----------------------------------- */
export function DilationHolesLab() {
  const [first, setFirst] = useState(2), [second, setSecond] = useState(2);
  const offsets = dilationOffsets(first, second), bound = 2 * (first + second) + 1;
  const cells = Array.from({ length: bound }, (_, i) => i - (bound - 1) / 2).map(i => ({ key: i, index: n(i), mark: offsets.includes(i) ? '●' : '○', className: offsets.includes(i) ? 'is-input is-traced' : 'is-hole' }));
  return <FlowLab id="convolution-dilation-holes" label="Dilated layers can reach a wide region with holes in it">
    <Ruler cells={cells} label="Offsets around one output; filled circles are reachable" />
    <FlowControls>
      <FlowChoice label="First layer dilation" options={[[1, '1'], [2, '2']]} value={first} onChange={setFirst} />
      <FlowChoice label="Second layer dilation" options={[[1, '1'], [2, '2']]} value={second} onChange={setSecond} />
    </FlowControls>
    <FlowReadout>Two three-tap layers reach offsets {'{'}{offsets.map(o => n(o)).join(', ')}{'}'}: <strong>{offsets.length}</strong> connected positions inside a bounding width of {bound}.{offsets.length < bound ? ' The hollow circles are holes.' : ' Every position inside the bound is connected.'}</FlowReadout>
  </FlowLab>;
}

/* §8 Many paths reach the centre --------------------------------------------------------- */
export function ConvolutionInfluenceLab() {
  const [depth, setDepth] = useState(20), [threshold, setThreshold] = useState(1);
  const result = averagingProfile(depth, threshold / 100);
  return <FlowLab id="convolution-influence" label="Many paths reach the center; fewer reach the edges">
    <div className="cl-profile" data-drawing="" role="img" aria-label={`Input coefficients for offsets −${depth} to ${depth}; peak ${n(result.peak)}; ${result.width} offsets meet ${threshold}% of the peak.`}>
      {result.coefficients.map((value, i) => <span key={i} title={`Offset ${i - depth}: ${value}`}><i className={result.retained.includes(i - depth) ? 'is-kept' : ''} style={{ height: `${value / result.peak * 100}%` }} /></span>)}
    </div>
    <p className="cl-axis"><span>offset −{depth}</span><span>0</span><span>+{depth}</span></p>
    <FlowControls>
      <FlowSlider name="Averaging layers" value={depth} onChange={setDepth} min={1} max={20} step={1} format={v => String(v)} />
      <FlowSlider name="Display threshold (% of peak)" value={threshold} onChange={setThreshold} min={0.1} max={20} step={0.1} format={v => `${n(v, 1)}%`} />
    </FlowControls>
    <FlowReadout>Possible reach <strong>{2 * depth + 1}</strong> positions; positions at or above {n(threshold, 1)}% of the peak (violet bars) span <strong>{result.width}</strong>. The coefficients sum to {n(result.coefficients.reduce((a, b) => a + b, 0))}.</FlowReadout>
  </FlowLab>;
}

/* §8 Boundary rules decide whether filtering commutes with shifting ------------------------ */
export function ShiftBoundaryLab() {
  const [boundary, setBoundary] = useState('circular');
  const values = shiftComparison(boundary);
  return <FlowLab id="convolution-shift" label="A boundary rule changes whether shift and filter commute">
    <Rail label="Input impulse" values={values.source} kind="cl-input" />
    <Rail label="Shift right, then filter with [1, 0, −1]" values={values.first} signed />
    <Rail label="Filter first, then shift the output" values={values.second} signed />
    <FlowControls><FlowChoice label="Outside the signal" options={[['circular', 'wraps around'], ['zero', 'is zero']]} value={boundary} onChange={setBoundary} /></FlowControls>
    <FlowReadout>Largest difference between the two orders: <strong>{values.difference}</strong>. {values.difference === 0 ? 'With a circular boundary the two orders agree.' : 'With zeros outside, the value that wrapped around is lost, so the orders disagree.'}</FlowReadout>
  </FlowLab>;
}

/* §8 Sampling every second value depends on the phase -------------------------------------- */
export function SamplingPhaseLab() {
  const [alpha, setAlpha] = useState(1);
  const phase0 = 2 * alpha - 1, phase1 = -phase0;
  return <FlowLab id="convolution-sampling-phase" label="Sampling every second value depends on where you start">
    <Rail label="Alternating signal" values={[1, -1, 1, -1, 1, -1]} signed />
    <Rail label="Filter [α, 1 − α], sample from position 0" values={[phase0, phase0, phase0]} signed />
    <Rail label="Same, after shifting the signal by one" values={[phase1, phase1, phase1]} signed />
    <FlowControls><FlowSlider name="First filter weight α" value={alpha} onChange={setAlpha} min={0} max={1} step={0.05} format={v => n(v, 2)} /></FlowControls>
    <FlowReadout>{alpha === 1 ? 'α = 1 is plain sampling: the two phases give opposite answers, 1 and −1.' : alpha === 0.5 ? 'α = 0.5 averages each pair first: both phases give 0, so the shift no longer matters for this signal.' : `Phases give ${n(phase0, 2)} and ${n(phase1, 2)}; they agree only at α = 0.5.`}</FlowReadout>
  </FlowLab>;
}

/* §9 The transpose scatters each value back along its connections -------------------------- */
// Column addition: each footprint row is drawn under the input positions it reaches, the rows
// are added column by column, and the overlapped middle column is tinted.
const scatterX = [150, 240, 330];
const signFill = value => (value > 0 ? 'cl-pos' : value < 0 ? 'cl-neg' : 'cl-zero');
export function ScatterLab() {
  const [dual, setDual] = useState([2, -3]);
  const scatter = transpose1d(dual, [1, -1]);
  const left = -2 * dual[0] + dual[1], right = scatter.output.reduce((sum, value, i) => sum + value * [1, 3, 2][i], 0);
  const set = i => value => setDual(previous => previous.map((x, j) => (j === i ? value : x)));
  const rowsY = [34, 100], sumY = 186;
  return <FlowLab id="convolution-transpose" label="Scatter each footprint and add the overlaps">
    <div className="cl-scatter">
      <svg className="cl-svg cl-scatter-svg" data-drawing="" viewBox="0 0 380 248" role="img" aria-label={`g0 = ${n(dual[0])} scatters [${n(dual[0])}, ${n(-dual[0])}] onto positions 0 and 1; g1 = ${n(dual[1])} scatters [${n(dual[1])}, ${n(-dual[1])}] onto positions 1 and 2; the sum is [${scatter.output.map(v => n(v)).join(', ')}].`}>
        <rect x={scatterX[1] - 44} y={6} width="88" height="236" rx="6" className="cl-overlap-band" />
        {scatterX.map((x, i) => <text key={i} x={x} y={22} textAnchor="middle" className="cl-svg-muted">{`x${subDigit(i)}`}</text>)}
        {dual.map((g, row) => <g key={row}>
          <text x={8} y={rowsY[row] + 32} className="cl-dual-svg">{`g${subDigit(row)} = ${n(g)}`}</text>
          {[0, 1].map(tap => <g key={tap}>
            <rect x={scatterX[row + tap] - 38} y={rowsY[row]} width="76" height="48" rx="4" className={`cl-foot cl-foot-${row} ${signFill(scatter.contributions[row][row + tap])}`} />
            <text x={scatterX[row + tap]} y={rowsY[row] + 31} textAnchor="middle">{n(scatter.contributions[row][row + tap])}</text>
          </g>)}
        </g>)}
        <text x={24} y={rowsY[1] + 72} className="cl-svg-muted">+</text>
        <line x1={100} x2={372} y1={sumY - 10} y2={sumY - 10} className="cl-sum-rule" />
        <text x={8} y={sumY + 32} className="cl-svg-muted">Cᵀg</text>
        {scatter.output.map((value, i) => <g key={i}>
          <rect x={scatterX[i] - 38} y={sumY} width="76" height="48" rx="4" className={`cl-sum-cell ${signFill(value)}`} />
          <text x={scatterX[i]} y={sumY + 31} textAnchor="middle" className="cl-strong-svg">{n(value)}</text>
        </g>)}
      </svg>
    </div>
    <FlowControls>
      <FlowSlider name="g₀" value={dual[0]} onChange={set(0)} min={-4} max={4} step={0.5} format={v => n(v)} />
      <FlowSlider name="g₁" value={dual[1]} onChange={set(1)} min={-4} max={4} step={0.5} format={v => n(v)} />
    </FlowControls>
    <FlowReadout>Middle position: {n(-dual[0])} + {dual[1] < 0 ? `(${n(dual[1])})` : n(dual[1])} = <strong>{n(scatter.output[1])}</strong>. For x = [1, 3, 2]: ⟨Cx, g⟩ = <strong>{n(left)}</strong> and ⟨x, Cᵀg⟩ = <strong>{n(right)}</strong>. The transpose keeps this dot product; it does not give back x.</FlowReadout>
    <p className="cl-legend">Each footprint is g × [1, −1], drawn under the two positions it reaches (solid outline for g₀, dashed for g₁). Adding down each column gives Cᵀg; the tinted middle column is where the two footprints overlap.</p>
    <div className="cl-matrix-row">
      <div className="cl-matrix" aria-label="The transpose matrix C transposed: column 0 is g0's footprint, column 1 is g1's">
        <p className="cl-label">Cᵀ: column i is gᵢ's footprint</p>
        <div className="cl-matrix-grid" data-drawing="">{[[1, 0], [-1, 1], [0, -1]].flatMap((row, r) => row.map((value, c) => <span key={`${r}${c}`} className={`cl-foot-${c}`}>{n(value)}</span>))}</div>
      </div>
    </div>
  </FlowLab>;
}

/* §9 Overlap counts behind checkerboard artifacts ----------------------------------------- */
export function CoverageLab() {
  const [size, setSize] = useState(3);
  const coverage = transpose1d([1, 1, 1], Array(size).fill(1), 2).output;
  const grid = coverage.map(a => coverage.map(b => a * b));
  return <FlowLab id="convolution-coverage" label="Stride-2 footprints overlap unevenly">
    <Rail label="1-D: footprints covering each position" values={coverage} kind="cl-computed cl-rail-compact" />
    <FlowControls><FlowChoice label="Footprint size (stride 2)" options={[[2, '2'], [3, '3'], [4, '4']]} value={size} onChange={setSize} /></FlowControls>
    <div className="cl-coverage-grid"><SignedGrid label="2-D: row count × column count" values={grid} /></div>
    <FlowReadout>{size === 3 ? 'Size 3: interior counts alternate 1, 2, 1, 2, a checkerboard in 2-D.' : size === 4 ? 'Size 4, a multiple of 2: equal interior counts.' : 'Size 2 equals the stride: no overlap.'}</FlowReadout>
    <p className="cl-legend">Each input value's footprint is written into the output with stride 2; the numbers count how many footprints cover each output position. A count that alternates across the interior shows up as a checkerboard in two dimensions; only the borders differ when the size is a multiple of the stride.</p>
  </FlowLab>;
}

/* §10 Patches as columns ----------------------------------------------------------------- */
export function ConvolutionPatchMatrixFigure() {
  return <figure className="cl-figure" data-figure="patch-matrix" id="patch-matrix">
    <div className="cl-pair">
      <SignedGrid label="Unfolded: each column is one window, read row by row" values={[[1, 2, 0, 1], [2, 0, 1, 3], [0, 1, 2, 1], [1, 3, 1, 0]]} />
      <SignedGrid label="Fold overlap counts on the 3×3 image" values={[[1, 2, 1], [2, 4, 2], [1, 2, 1]]} />
    </div>
  </figure>;
}

/* Programs and saved training results ----------------------------------------------------- */
function RemoteContent({ file, json = false, children }) {
  const [data, setData] = useState(null), [error, setError] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    fetch(assetRoot + file, { signal: controller.signal }).then(response => { if (!response.ok) throw new Error('Load failed'); return json ? response.json() : response.text(); }).then(setData).catch(error => { if (error.name !== 'AbortError') setError(true); });
    return () => controller.abort();
  }, [file, json, attempt]);
  if (error) return <p role="alert">This file could not load. <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry</button> or use the download link.</p>;
  return data ? children(data) : <p role="status">Loading the saved training results…</p>;
}

// Loads the saved results once the lab is near the viewport.
function SavedResults({ children }) {
  const [container, ready] = useLessonViewport();
  return <div ref={container}>{ready ? <RemoteContent file="calculated-inputs.json" json>{children}</RemoteContent> : <p role="status">Loading the saved training results…</p>}</div>;
}

export function ConvolutionProgram({ file, title }) {
  return <>
    <RemoteCodeBlock source={assetRoot + file} language="python" filename={file} title={title} />
    <p><a href={assetRoot + file} download>Download {file.split(/(?<=[_.])/).map((part, i) => <span key={i}>{i > 0 && <wbr />}{part}</span>)}</a></p>
  </>;
}

const modelOptions = [['mlp', 'Dense'], ['cnn_max', 'CNN, max pool'], ['cnn_average', 'CNN, average pool'], ['cnn_global_average', 'CNN, global-average head']];
const modelName = Object.fromEntries(modelOptions);

// Fixed logarithmic loss axis shared by both splits and every run, so late differences
// (0.05 versus 0.18) stay visible and switching runs never rescales the picture.
const lossTicks = [0.001, 0.01, 0.1, 1];
const [lossLow, lossHigh] = [0.0008, 3];
const lossY = value => 196 - (Math.log10(Math.max(value, lossLow)) - Math.log10(lossLow)) / (Math.log10(lossHigh) - Math.log10(lossLow)) * 160;
const splitOptions = [['validation', 'Development (120)'], ['train', 'Training (280)']];

function RecordedRuns({ data }) {
  const [name, setName] = useState('cnn_max'), [seed, setSeed] = useState(1), [split, setSplit] = useState('validation');
  const runs = data.experiment.fits;
  const run = runs.find(r => r.name === name && r.seed === seed), baseline = runs.find(r => r.name === 'mlp' && r.seed === seed);
  const last = run.trace.at(-1)[split], count = split === 'train' ? 280 : 120;
  const splitWord = split === 'train' ? 'training' : 'development';
  const x = step => 62 + step / 400 * 318;
  const series = [[baseline, 'cl-series-base'], [run, 'cl-series-run']].filter((_, i) => !(i === 0 && name === 'mlp'));
  return <>
    <p className="cl-plot-legend"><span className="cl-key cl-key-run" aria-hidden="true" />{modelName[name]}, seed {seed}{name !== 'mlp' && <><span className="cl-key cl-key-base" aria-hidden="true" />dense baseline, seed {seed}</>}</p>
    <svg className="cl-svg cl-trace" data-drawing="" viewBox="0 0 400 258" role="img" aria-label={`Saved ${splitWord} cross-entropy on a logarithmic axis for ${modelName[name]} seed ${seed} at updates ${run.trace.map(r => `${r.step}: ${n(r[split].cross_entropy)}`).join(', ')}; dense baseline ${baseline.trace.map(r => `${r.step}: ${n(r[split].cross_entropy)}`).join(', ')}.`}>
      <path d="M62 30 V196 H384" fill="none" stroke="#999" />
      {lossTicks.map(t => <g key={t}><line x1="58" x2="384" y1={lossY(t)} y2={lossY(t)} className="cl-gridline" /><text x="54" y={lossY(t) + 5} textAnchor="end">{t}</text></g>)}
      {[0, 200, 400].map(t => <text key={t} x={x(t)} y="218" textAnchor={t === 400 ? 'end' : 'middle'}>{t}</text>)}
      {series.map(([record, cls]) => <g key={cls} className={cls}>
        <polyline fill="none" points={record.trace.map(row => `${x(row.step)},${lossY(row[split].cross_entropy)}`).join(' ')} />
        {record.trace.map(row => <circle key={row.step} cx={x(row.step)} cy={lossY(row[split].cross_entropy)} r="3.5" />)}
      </g>)}
      <text x="222" y="250" textAnchor="middle" className="cl-axis-label">parameter updates</text>
      <text x="62" y="22" className="cl-axis-label">cross-entropy, log scale</text>
    </svg>
    <FlowControls>
      <FlowChoice label="Model" options={modelOptions} value={name} onChange={setName} />
      <FlowChoice label="Seed" options={[[1, '1'], [2, '2'], [3, '3']]} value={seed} onChange={setSeed} />
      <FlowChoice label="Data" options={splitOptions} value={split} onChange={setSplit} />
    </FlowControls>
    <FlowReadout>{modelName[name]}, seed {seed}, after 400 updates: {splitWord} cross-entropy <strong>{n(last.cross_entropy)}</strong>, <strong>{last.correct}</strong>/{count} correct.{split === 'validation' ? ` Shifted one pixel right: ${run.shifted_right.correct}/120; down: ${run.shifted_down.correct}/120.` : ' The training images are the ones the weights were fitted to.'} The vertical axis is logarithmic: each gridline is ten times the one below. Lines join the six saved checkpoints (0, 1, 25, 100, 200, 400); nothing between them was measured.</FlowReadout>
  </>;
}

export function RecordedRunsLab() {
  return <FlowLab id="convolution-measured" label="Training runs saved by the downloadable program">
    <SavedResults>{data => <RecordedRuns data={data} />}</SavedResults>
  </FlowLab>;
}

const layerOptions = [['first_maps', 'First conv, 8×8'], ['second_maps', 'Second conv, 4×4'], ['final_maps', 'Final pooled, 2×2']];
function SavedMaps({ data }) {
  const maps = data.experiment.fits.find(run => run.name === 'cnn_max' && run.seed === 1);
  // Channel 3 opens the viewer: its kernel is a horizontal-edge detector (top rows +, bottom row −),
  // and ReLU has zeroed part of its map, so both points the prose makes are visible at once.
  const [specimen, setSpecimen] = useState(0), [layer, setLayer] = useState('first_maps'), [channel, setChannel] = useState(3);
  const row = maps.visual_rows[specimen], count = row[layer].length, ch = Math.min(channel, count - 1);
  const firstLayer = layer === 'first_maps';
  // The controls sit between the two rows of grids: each control changes a grid directly above or below it.
  return <>
    <div className="cl-pair">
      <InkGrid label={`Input · true digit ${row.actual} (source ${row.source_id}), ink 0–16 (the network reads ink ÷ 16)`} values={row.input} />
      <SignedGrid label={`${layerOptions.find(([key]) => key === layer)[1]} map, channel ${ch} (after ReLU)`} values={row[layer][ch]} />
    </div>
    <FlowControls>
      <FlowChoice label="Digit" options={maps.visual_rows.map((r, i) => [i, `${r.actual} (source ${r.source_id})`])} value={specimen} onChange={setSpecimen} />
      <FlowChoice label="Layer" options={layerOptions} value={layer} onChange={value => { setLayer(value); setChannel(value === 'first_maps' ? 3 : 0); }} />
      <FlowSlider name="Channel" value={ch} onChange={setChannel} min={0} max={count - 1} step={1} format={v => String(v)} />
    </FlowControls>
    <div className="cl-pair">
      {firstLayer
        ? <SignedGrid label={`First-layer kernel ${ch}: the learned 3×3 weights that made this map`} values={maps.first_layer_kernels[ch]} />
        : <p className="cl-note">Deeper maps mix all eight first-layer channels through further learned kernels, so no single 3×3 kernel produced this map; choose the first layer to see the kernel behind each map.</p>}
      <SignedGrid label={`How logit ${row.predicted} changes per input pixel (local gradient)`} values={row.logit_input_gradient} />
    </div>
    <FlowReadout>Predicted digit <strong>{row.predicted}</strong> with probability {n(Math.max(...row.probabilities), 3)}. These are the max-pool CNN's saved values for seed 1 at update 400; maps are after ReLU, so negative responses show as 0. A cell marked ≈0 is nonzero but smaller than 0.005 in size. Each grid scales its shading to its own largest value, so compare the printed numbers, not the shading, between grids.</FlowReadout>
    {row.logit_input_gradient.flat().every(value => value === 0) && <FlowReadout>All input derivatives are zero at this input: every route to the logit is closed by ReLU here, which is not the same as the pixels being irrelevant.</FlowReadout>}
  </>;
}

export function SavedMapsLab() {
  return <FlowLab id="convolution-saved-maps" label="Look inside the saved max-pool CNN">
    <SavedResults>{data => <SavedMaps data={data} />}</SavedResults>
  </FlowLab>;
}
