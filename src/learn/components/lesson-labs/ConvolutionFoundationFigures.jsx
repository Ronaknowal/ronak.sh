import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber } from './LessonFlow.jsx';
import { anatomyImage, anatomyKernel, centreChange, channelImage, channelWeight, channelBias, outputTerms, convolveChannels, squareWindows, poolingMap, pool2x2, cnnStages, realSeven, edgeKernels, channelMix, groupConnections } from '../../data/convolution-foundations.js';
import { sharedFilterUpdate } from '../../data/convolution-models.js';
import './convolution-foundations.css';

// Colour vocabulary (docs/teaching/deep-learning-beginner/visual-vocabulary.md):
// cyan supplied inputs, amber learned parameters, violet computed values, orange gradients,
// thick white outline = the element currently traced. Value grids: amber positive, blue negative.
const tapName = ['w₀₀', 'w₀₁', 'w₁₀', 'w₁₁'];
const subDigit = i => String(i).split('').map(d => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('');
const n = flowNumber;
const sub = value => (value < 0 ? `(${n(value)})` : n(value));

// Value grids shrink their cells to the column instead of scrolling sideways.
function Cells({ values, className = '', cell }) {
  return <div className={`cf-grid ${className}`} data-drawing="" style={{ '--cols': values[0].length }}>
    {values.flatMap((row, r) => row.map((value, c) => cell(value, r, c)))}
  </div>;
}

function Panel({ label, children }) {
  return <div className="cf-panel"><p className="cf-label">{label}</p>{children}</div>;
}

// An operation sign between panels; the arrow points down once the panels stack.
function Op({ arrow = false, children }) {
  if (!arrow) return <span className="cf-op" aria-hidden="true">{children}</span>;
  return <span className="cf-op cf-op-arrow" aria-hidden="true"><span className="cf-across">→</span><span className="cf-down">↓</span></span>;
}

// A table whose rows become labelled cards in a narrow column.
export function ConvTable({ caption, headers, labels, rows }) {
  return <div className="cf-table">
    <table>
      <caption>{caption}</caption>
      <thead><tr>{headers.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((v, j) => j === 0
        ? <th scope="row" key={j} data-label={labels[0] === headers[0] ? undefined : labels[0]}>{v}</th>
        : <td key={j} data-label={labels[j]}>{v}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

/* §1 Anatomy of one convolution output (interactive) -------------------------------- */
// The centre pixel lies in all four windows, under a different kernel tap in each. An
// output moves only if that tap's weight is nonzero, so the sentence is computed, not asserted.
function describeCentreChange(centre) {
  if (centre === anatomyImage[1][1]) return '';
  const windows = centreChange(centre);
  const signed = value => (value > 0 ? `+${n(value)}` : n(value));
  const moved = windows.filter(w => w.weight !== 0).map(w => `(${w.u}, ${w.v}) ${signed(w.delta)}`);
  const still = windows.filter(w => w.weight === 0).map(w => `(${w.u}, ${w.v}) unchanged, ${tapName[w.tap]} = 0`);
  return `Centre in all four windows: ${[...moved, ...still].join('; ')}.`;
}

export function ConvolutionAnatomyFigure() {
  const [[u, v], setPosition] = useState([0, 0]);
  const [centre, setCentre] = useState(anatomyImage[1][1]);
  const [bias, setBias] = useState(0);
  const image = anatomyImage.map((row, r) => row.map((value, c) => (r === 1 && c === 1 ? centre : value)));
  const one = outputTerms([image], [[anatomyKernel]], [bias], 0, u, v);
  const terms = one.channels[0].terms;
  const output = convolveChannels([image], [[anatomyKernel]], [bias])[0];
  const tapAt = (r, c) => (r >= u && r < u + 2 && c >= v && c < v + 2 ? (r - u) * 2 + (c - v) : -1);
  const centreNote = describeCentreChange(centre);
  // Input on its own; kernel and output side by side next to it, or under it in a narrow column.
  return <FlowLab id="convolution-anatomy" label="Anatomy of one convolution output">
    <div className="cf-anat">
      <Panel label="Input x · 3×3 · data">
        <Cells values={image} className="cf-input" cell={(value, r, c) => {
          const tap = tapAt(r, c);
          return <span key={`${r}${c}`} className={`cf-cell${tap >= 0 ? ' is-traced' : ''}${r === 1 && c === 1 ? ' cf-centre' : ''}`}>
            {n(value)}{tap >= 0 && <small>× {tapName[tap]}</small>}
          </span>;
        }} />
      </Panel>
      <div className="cf-anat-rest">
        <Op>×</Op>
        <Panel label="Kernel W">
          <Cells values={anatomyKernel} className="cf-param" cell={(value, r, c) => <span key={`${r}${c}`} className="cf-cell">{n(value)}<small>{tapName[r * 2 + c]}</small></span>} />
          <p className="cf-bias-chip"><span className="cf-param-text">+ b = {n(bias)}</span></p>
        </Panel>
        <Op>=</Op>
        <Panel label="Output y">
          <Cells values={output} className="cf-computed" cell={(value, r, c) => <button type="button" key={`${r}${c}`} className={`cf-cell${r === u && c === v ? ' is-traced' : ''}`} aria-pressed={r === u && c === v} aria-label={`Output row ${r}, column ${c}: ${n(value)}. Trace its window.`} onClick={() => setPosition([r, c])}>{n(value)}</button>} />
        </Panel>
      </div>
    </div>
    <FlowControls>
      <FlowSlider name="Centre pixel x₁,₁" value={centre} onChange={setCentre} min={0} max={4} step={1} />
      <FlowSlider name="Bias b" value={bias} onChange={setBias} min={-3} max={3} step={1} />
    </FlowControls>
    <FlowReadout>
      y{subDigit(u)},{subDigit(v)} = {terms.map(term => `${n(term.x)}×${sub(term.w)}`).join(' + ')} + {sub(bias)} = <strong>{n(one.value)}</strong>.
      {centreNote ? ` ${centreNote}` : ''}
    </FlowReadout>
    <p className="cf-small-note cf-legend">Kernel W and bias b are learned; the input is data. Each input pixel in the outlined window is multiplied by the weight written under it, the products are added, then the bias. Select an output cell to trace its window.</p>
  </FlowLab>;
}

/* §1 What a feature map says about a real digit -------------------------------------- */
const signedStyle = (value, scale) => ({ background: value === 0 ? '#1a1a1a' : value > 0 ? `rgba(228, 183, 82, ${0.12 + 0.6 * value / scale})` : `rgba(131, 180, 232, ${0.12 + 0.6 * -value / scale})` });
const edgeOptions = [['horizontal', 'Horizontal edge'], ['vertical', 'Vertical edge']];
export function EdgeMapsFigure() {
  const [key, setKey] = useState('horizontal');
  const [[u, v], setCell] = useState([4, 2]);
  const maps = Object.fromEntries(Object.entries(edgeKernels).map(([k, { kernel }]) => [k, convolveChannels([realSeven], [[kernel]], [0])[0]]));
  const scale = Math.max(...Object.values(maps).flatMap(map => map.flat().map(Math.abs)));
  const spec = edgeKernels[key], kernel = spec.kernel;
  const terms = outputTerms([realSeven], [[kernel]], [0], 0, u, v).channels[0].terms;
  const inWindow = (r, c) => r >= u && r < u + 2 && c >= v && c < v + 2;
  // The digit and its map sit side by side in a wide column and stack in a narrow one; the
  // kernel switch and the traced sum follow directly under the map.
  return <FlowLab id="edge-maps" label="Two hand-set kernels on a real handwritten 7">
    <div className="cf-edge-pair">
      <Panel label="Input · a real 7 (ink 0–16)">
        <Cells values={realSeven} className="cf-small cf-input" cell={(value, r, c) => <span key={`${r}${c}`} className={`cf-cell cf-ink${inWindow(r, c) ? ' is-traced' : ''}`} style={{ '--ink': value / 16 }}>{value || ''}</span>} />
      </Panel>
      <Panel label={`${spec.name} map`}>
        <Cells values={maps[key]} className="cf-small cf-signed" cell={(value, r, c) => {
          const current = r === u && c === v;
          return <button type="button" key={`${r}${c}`} className={`cf-cell${current ? ' is-traced' : ''}`} style={signedStyle(value, scale)} aria-pressed={current} aria-label={`${spec.name} map row ${r}, column ${c}: ${n(value)}`} onClick={() => setCell([r, c])}>{n(value)}</button>;
        }} />
      </Panel>
    </div>
    <FlowControls><FlowChoice label="Kernel" options={edgeOptions} value={key} onChange={setKey} /></FlowControls>
    <FlowReadout>Kernel <span className="cf-param-text">[{kernel.map(row => row.map(n).join(', ')).join('; ')}]</span>, {spec.reads}. Cell ({u}, {v}): {terms.map(term => `${n(term.x)}·${sub(term.w)}`).join(' + ')} = <strong>{n(maps[key][u][v])}</strong>.</FlowReadout>
    <p className="cf-small-note cf-legend">Select any map cell to outline its 2×2 window on the digit.</p>
  </FlowLab>;
}

/* §1 Dense layer versus convolution, same inputs and outputs ----------------------------- */
const tapStroke = ['#e8c36f', '#f0dca8', '#b98f3a'];
function Wiring({ dense }) {
  const xs = [30, 80, 130, 180, 230], ys = [80, 130, 180];
  const lines = [];
  ys.forEach((yx, j) => xs.forEach((xx, i) => {
    const tap = i - j;
    if (dense) lines.push(<line key={`${i}${j}`} x1={xx} y1={44} x2={yx} y2={126} stroke="rgba(228, 183, 82, 0.5)" strokeWidth="1.2" />);
    else if (tap >= 0 && tap < 3) lines.push(<line key={`${i}${j}`} x1={xx} y1={44} x2={yx} y2={126} stroke={tapStroke[tap]} strokeWidth="2.6" strokeDasharray={tap === 1 ? '6 3' : tap === 2 ? '2 3' : undefined} />);
  }));
  return <svg className="cf-wiring" viewBox="0 0 260 176" role="img" aria-label={dense ? 'Dense layer: every one of five inputs connects to each of three outputs with its own weight, fifteen weights.' : 'Convolution: each output connects to three neighbouring inputs; the left, centre and right connection of every output reuse the same three weights w0, w1, w2.'}>
    {lines}
    {xs.map((xx, i) => <g key={i}><circle cx={xx} cy={30} r="14" className="cf-node cf-node-in" /><text x={xx} y={35} textAnchor="middle">x{subDigit(i + 1)}</text></g>)}
    {ys.map((yx, j) => <g key={j}><circle cx={yx} cy={142} r="14" className="cf-node cf-node-out" /><text x={yx} y={147} textAnchor="middle">y{subDigit(j + 1)}</text></g>)}
  </svg>;
}
export function DenseVersusConvolutionFigure() {
  return <figure className="cf-figure" data-figure="dense-versus-convolution" id="dense-versus-convolution">
    <div className="cf-pair">
      <div><p className="cf-label">Dense layer · 15 weights + 3 biases</p><Wiring dense /><p className="cf-small-note">Every thin amber line is its own learned weight (dimmed only so fifteen lines stay readable).</p></div>
      <div><p className="cf-label">Convolution, 3-wide kernel · 3 weights + 1 bias</p><Wiring /><p className="cf-small-note">Solid line = w₀ (left neighbour), dashed = w₁ (centre), dotted = w₂ (right neighbour); every output reuses the same three.</p></div>
    </div>
  </figure>;
}

/* §2 One output channel reads a patch from every input channel --------------------------- */
export function ChannelStackFigure() {
  const [o, setO] = useState(0);
  const [[u, v], setPosition] = useState([0, 0]);
  const result = outputTerms(channelImage, channelWeight, channelBias, o, u, v);
  const maps = convolveChannels(channelImage, channelWeight, channelBias);
  const names = ['A', 'B'];
  const inWindow = (r, c) => r >= u && r < u + 2 && c >= v && c < v + 2;
  return <FlowLab id="convolution-channels-stack" label="One output channel reads a patch from every input channel">
    <div className="cf-channel-rows">
      {channelImage.map((channel, c) => <div className="cf-channel-row" key={c}>
        <Panel label={`Channel ${c}`}><Cells values={channel} className="cf-input cf-compact" cell={(value, r, cc) => <span key={`${r}${cc}`} className={`cf-cell${inWindow(r, cc) ? ' is-traced' : ''}`}>{n(value)}</span>} /></Panel>
        <Op>×</Op>
        <Panel label={`Kernel ${names[o]}${subDigit(c)}`}><Cells values={channelWeight[o][c]} className="cf-param cf-compact" cell={(value, r, cc) => <span key={`${r}${cc}`} className="cf-cell">{n(value)}</span>} />
          <p className="cf-partial">= <strong>{n(result.channels[c].sum)}</strong></p></Panel>
      </div>)}
    </div>
    <FlowControls><FlowChoice label="Output" options={[[0, 'A'], [1, 'B']]} value={o} onChange={setO} /></FlowControls>
    <div className="cf-outputs">
      {maps.map((map, i) => <Panel key={i} label={`Output ${names[i]}`}><Cells values={map} className="cf-computed cf-compact" cell={(value, r, c) => {
        const current = i === o && r === u && c === v;
        return <button type="button" key={`${r}${c}`} className={`cf-cell${current ? ' is-traced' : ''}`} aria-pressed={current} aria-label={`Output channel ${names[i]}, row ${r}, column ${c}: ${n(value)}`} onClick={() => { setO(i); setPosition([r, c]); }}>{n(value)}</button>;
      }} /></Panel>)}
    </div>
    <FlowReadout>y{names[o]}[{u}, {v}] = ({result.channels[0].terms.map(term => `${n(term.x)}·${sub(term.w)}`).join(' + ')}) + ({result.channels[1].terms.map(term => `${n(term.x)}·${sub(term.w)}`).join(' + ')}) + bias {sub(result.bias)} = {result.channels.map(ch => sub(ch.sum)).join(' + ')} + {sub(result.bias)} = <strong>{n(result.value)}</strong>.</FlowReadout>
    <p className="cf-small-note cf-legend">Kernel A₀ and A₁ (or B₀ and B₁) are the two slices of that output channel's kernel, one per input channel; the number under each slice is that slice's sum over the outlined window. Shapes: input [2, 3, 3], weight [2, 2, 2, 2], bias [2], output [2, 2, 2].</p>
  </FlowLab>;
}

/* §2 A 1×1 kernel mixes channels at one position ----------------------------------------- */
// Planar layout: the two channel values sit in the middle, output A on one side and output B
// on the other, so no wire crosses another and every weight label sits clear of the wires.
export function ChannelMixFigure() {
  const [x, setX] = useState([2, 3]);
  const out = channelMix.weights.map((row, o) => row.reduce((sum, w, c) => sum + w * x[c], channelMix.bias[o]));
  const set = i => value => setX(previous => previous.map((item, j) => (j === i ? value : item)));
  const inputs = [[200, 52], [200, 192]], outputs = [[330, 122], [70, 122]];
  return <FlowLab id="convolution-channel-mix" label="A 1×1 kernel mixes the channels at one position">
    <svg className="cf-svg cf-mix" data-drawing="" viewBox="0 0 400 246" role="img" aria-label={`One position with input channel values ${x[0]} and ${x[1]}. Output A uses weights 4 and −1 and bias 1; output B uses weights 2 and 1 and bias 0.`}>
      {channelMix.weights.map((row, o) => row.map((w, c) => {
        const [sx, sy] = inputs[c], [tx, ty] = outputs[o];
        // Label 30% of the way from the channel node, on the outer side of the wire.
        const px = sx + 0.3 * (tx - sx), py = sy + 0.3 * (ty - sy);
        const toRight = tx > sx;
        const lx = px + (toRight ? 8 : -8), ly = c === 0 ? py - 12 : py + 24;
        const len = Math.hypot(tx - sx, ty - sy), ux = (tx - sx) / len, uy = (ty - sy) / len;
        return <g key={`${o}${c}`}><line x1={sx + 22 * ux} y1={sy + 22 * uy} x2={tx - 22 * ux} y2={ty - 22 * uy} className="cf-mix-wire" /><text x={lx} y={ly} textAnchor={toRight ? 'start' : 'end'} className="cf-param-svg">×{n(w)}</text></g>;
      }))}
      {x.map((value, c) => <g key={c}><circle cx={inputs[c][0]} cy={inputs[c][1]} r="22" className="cf-node cf-node-in" /><text x={inputs[c][0]} y={inputs[c][1] + 6} textAnchor="middle">{n(value)}</text><text x={inputs[c][0]} y={c === 0 ? 23 : 240} textAnchor="middle" className="cf-svg-label">channel {c}</text></g>)}
      {out.map((value, o) => <g key={o}><circle cx={outputs[o][0]} cy={outputs[o][1]} r="22" className="cf-node cf-node-out" /><text x={outputs[o][0]} y={outputs[o][1] + 6} textAnchor="middle">{n(value)}</text><text x={outputs[o][0]} y={84} textAnchor="middle" className="cf-svg-label">{'AB'[o]} · bias {n(channelMix.bias[o])}</text></g>)}
    </svg>
    <FlowControls>
      <FlowSlider name="Input channel 0" value={x[0]} onChange={set(0)} min={-4} max={4} step={1} />
      <FlowSlider name="Input channel 1" value={x[1]} onChange={set(1)} min={-4} max={4} step={1} />
    </FlowControls>
    <FlowReadout>A = 4·{sub(x[0])} − 1·{sub(x[1])} + 1 = <strong>{n(out[0])}</strong>; B = 2·{sub(x[0])} + 1·{sub(x[1])} + 0 = <strong>{n(out[1])}</strong>. Each output is a different weighted mix of the same two numbers.</FlowReadout>
  </FlowLab>;
}

/* §2 Groups restrict which channels connect --------------------------------------------- */
export function GroupsFigure() {
  const inX = [40, 110, 230, 300], outX = [22, 72, 122, 218, 268, 318];
  return <figure className="cf-figure" data-figure="convolution-groups" id="convolution-groups">
    <svg className="cf-svg cf-groups" data-drawing="" viewBox="0 0 340 176" role="img" aria-label="Groups = 2: input channels 0 and 1 connect only to output channels 0, 1 and 2; input channels 2 and 3 connect only to output channels 3, 4 and 5.">
      <rect x="2" y="4" width="162" height="166" className="cf-group-box" /><rect x="176" y="4" width="162" height="166" className="cf-group-box" />
      <text x="10" y="24" className="cf-svg-label">group 1</text><text x="184" y="24" className="cf-svg-label">group 2</text>
      {groupConnections.map(([i, o]) => <line key={`${i}-${o}`} x1={inX[i]} y1={62} x2={outX[o]} y2={128} className="cf-mix-wire" />)}
      {inX.map((x, i) => <g key={i}><circle cx={x} cy={50} r="15" className="cf-node cf-node-in" /><text x={x} y={56} textAnchor="middle">i{subDigit(i)}</text></g>)}
      {outX.map((x, o) => <g key={o}><circle cx={x} cy={142} r="15" className="cf-node cf-node-out" /><text x={x} y={148} textAnchor="middle">o{subDigit(o)}</text></g>)}
    </svg>
    <figcaption>Four input channels (cyan, top), six output channels (violet, bottom), groups = 2. Every output channel's kernel has two slices, one per input channel in its group; no line crosses between the groups.</figcaption>
  </figure>;
}

/* §3 Two windows negotiate one shared update --------------------------------------------- */
export function SharedUpdateFigure() {
  const [view, setView] = useState('forward');
  const [rate, setRate] = useState(0.1);
  const r = sharedFilterUpdate([0, 0], rate);
  const inX = [60, 200, 340], outX = [130, 270], inY = 64, outY = 190;
  // Window i uses tap t on input i + t. Each wire's label sits beside its output node:
  // tap 0 (the window's left wire) on the node's left, tap 1 on its right, below both wires.
  const wires = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 2]];
  const backward = view === 'backward';
  return <FlowLab id="convolution-shared-update" label="Two windows negotiate one shared update">
    <svg className="cf-svg cf-update" data-drawing="" viewBox="0 0 400 252" role="img" aria-label={backward
      ? `Backward: errors ${r.errors.join(' and ')} flow back along the same wires. Weight w0 collects ${r.contributions[0][0]} and ${r.contributions[1][0]}, total ${r.gradient[0]}; weight w1 collects ${r.contributions[0][1]} and ${r.contributions[1][1]}, total ${r.gradient[1]}. Input gradients ${r.inputGradient.join(', ')}.`
      : 'Forward: inputs 1, 3, 2 and the shared weights w0 = 1, w1 = −1 give outputs −2 and 1.'}>
      {wires.map(([win, tap, inp]) => {
        const lx = outX[win] + (tap === 0 ? -26 : 26), ly = outY + 6;
        const label = backward ? n(r.contributions[win][tap]) : `w${tap === 0 ? '₀' : '₁'}`;
        return <g key={`${win}${tap}`}>
          <line x1={inX[inp]} y1={inY + 18} x2={outX[win]} y2={outY - 18} className={backward ? `cf-wire-back cf-wire-back-${tap}` : (tap === 0 ? 'cf-wire-w0' : 'cf-wire-w1')} />
          <text x={lx} y={ly} textAnchor={tap === 0 ? 'end' : 'start'} className={backward ? 'cf-grad-svg' : 'cf-param-svg'}>{label}</text>
        </g>;
      })}
      {[1, 3, 2].map((value, i) => <g key={i}><circle cx={inX[i]} cy={inY} r="18" className="cf-node cf-node-in" /><text x={inX[i]} y={inY + 6} textAnchor="middle">{value}</text>
        <text x={inX[i]} y={26} textAnchor="middle" className={backward ? 'cf-grad-svg' : 'cf-svg-label'}>{backward ? `∂L/∂x${subDigit(i)} = ${n(r.inputGradient[i])}` : `x${subDigit(i)}`}</text></g>)}
      {r.output.map((value, i) => <g key={i}><circle cx={outX[i]} cy={outY} r="18" className="cf-node cf-node-out" /><text x={outX[i]} y={outY + 6} textAnchor="middle">{n(value)}</text>
        <text x={outX[i]} y={240} textAnchor="middle" className={backward ? 'cf-grad-svg' : 'cf-svg-label'}>{backward ? `error ${n(r.errors[i])}` : `y${subDigit(i)}, target 0`}</text></g>)}
    </svg>
    <p className="cf-small-note cf-legend">{backward
      ? 'Each orange number beside an output is that output’s error times the input on the wire. Solid wires add into the gradient of w₀, dashed wires into the gradient of w₁.'
      : 'Solid wires carry w₀ = 1, dashed wires w₁ = −1, in both windows.'}</p>
    <FlowControls>
      <FlowChoice label="Show" options={[['forward', 'Forward: weights'], ['backward', 'Backward: contributions']]} value={view} onChange={setView} />
      {backward && <FlowSlider name="Step size η" value={rate} onChange={setRate} min={0} max={0.3} step={0.01} />}
    </FlowControls>
    {backward
      ? <FlowReadout>∂L/∂w₀ = {sub(r.contributions[0][0])} + {sub(r.contributions[1][0])} = <strong>{n(r.gradient[0])}</strong>; ∂L/∂w₁ = {sub(r.contributions[0][1])} + {sub(r.contributions[1][1])} = <strong>{n(r.gradient[1])}</strong>. Step: w′ = [{n(r.nextWeights[0])}, {n(r.nextWeights[1])}], updated outputs [{n(r.nextOutput[0])}, {n(r.nextOutput[1])}], loss {n(r.loss)} → <strong>{n(r.nextLoss)}</strong>{rate === 0 ? ' (a zero step does not move the weights).' : r.nextLoss > r.loss ? ' — this step overshoots.' : '.'}</FlowReadout>
      : <FlowReadout>Forward: outputs y = [<strong>{n(r.output[0])}</strong>, <strong>{n(r.output[1])}</strong>], each made by the same two weights; the targets are [0, 0].</FlowReadout>}
  </FlowLab>;
}

/* §4 Padding and stride in two dimensions ------------------------------------------------ */
export function PaddingStrideFigure() {
  const [padding, setPadding] = useState(1), [stride, setStride] = useState(2), [selected, setSelected] = useState([0, 0]);
  const size = 5 + 2 * padding, k = 3;
  const { count, starts } = squareWindows(5, k, padding, stride);
  const [su, sv] = [Math.min(selected[0], count - 1), Math.min(selected[1], count - 1)];
  const top = starts[su], left = starts[sv];
  const cells = Array.from({ length: size }, () => Array(size).fill(0));
  // Narrow column: input, then the two switches, then the output it produces. Wide column:
  // input and output side by side with the switches under both.
  return <FlowLab id="padding-stride-2d" label="Padding adds a border; stride sets how far the window jumps">
    <div className="cf-ps">
      <div className="cf-ps-in">
        <Panel label={padding ? 'Padded input · 7×7' : 'Input · 5×5'}>
          <Cells values={cells} className="cf-small" cell={(_, r, c) => {
            const pad = r < padding || c < padding || r >= size - padding || c >= size - padding;
            const inside = r >= top && r < top + k && c >= left && c < left + k;
            const isStart = starts.includes(r) && starts.includes(c);
            return <span key={`${r}${c}`} className={`cf-cell${pad ? ' cf-pad' : ' cf-pixel'}${inside ? ' is-traced' : ''}${isStart ? ' cf-start' : ''}`}>{pad ? '0' : ''}</span>;
          }} />
        </Panel>
      </div>
      <div className="cf-ps-ctl">
        <FlowControls>
          <FlowChoice label="Padding" options={[[0, '0'], [1, '1']]} value={padding} onChange={setPadding} />
          <FlowChoice label="Stride" options={[[1, '1'], [2, '2']]} value={stride} onChange={setStride} />
        </FlowControls>
      </div>
      <div className="cf-ps-out">
        <Panel label={`Output · ${count}×${count}`}>
          <Cells values={Array.from({ length: count }, () => Array(count).fill(0))} className="cf-computed" cell={(_, r, c) => <button type="button" key={`${r}${c}`} className={`cf-cell${r === su && c === sv ? ' is-traced' : ''}`} aria-pressed={r === su && c === sv} aria-label={`Output row ${r}, column ${c}: trace its window`} onClick={() => setSelected([r, c])}>{r},{c}</button>} />
        </Panel>
      </div>
    </div>
    <FlowReadout>Output size ⌊(5 + 2·{padding} − 3) / {stride}⌋ + 1 = <strong>{count}</strong> each way. Output ({su}, {sv}) starts at padded row {top}, column {left}.</FlowReadout>
    <p className="cf-small-note cf-legend">Dashed cells are padding zeros; a corner triangle marks each window's top-left start; the outlined 3×3 block is the traced window. Select an output cell to trace its window.</p>
  </FlowLab>;
}

/* §5 Pooling windows ------------------------------------------------------------------- */
const windowLetter = ['A', 'B', 'C', 'D'];
export function PoolingWindowsFigure() {
  const pooled = pool2x2(poolingMap);
  const windowOf = (r, c) => Math.floor(r / 2) * 2 + Math.floor(c / 2);
  const winner = (r, c) => pooled.flat().some(p => p.winner[0] === r && p.winner[1] === c);
  return <figure className="cf-figure" data-figure="pooling-windows" id="pooling-windows">
    <div className="cf-anatomy">
      <Panel label="Feature map · 4×4 · one channel">
        <Cells values={poolingMap} className="cf-computed" cell={(value, r, c) => <span key={`${r}${c}`} className={`cf-cell cf-win-${(Math.floor(r / 2) + Math.floor(c / 2)) % 2 ? 'b' : 'a'}${winner(r, c) ? ' cf-max' : ''}`}>{value}<small>{windowLetter[windowOf(r, c)]}{winner(r, c) ? ' · max' : ''}</small></span>} />
      </Panel>
      <Op arrow />
      <div className="cf-stack">
        <Panel label="Max pool · 2×2"><Cells values={pooled.map(row => row.map(p => p.max))} className="cf-computed" cell={(value, r, c) => <span key={`${r}${c}`} className="cf-cell">{value}<small>{windowLetter[r * 2 + c]}</small></span>} /></Panel>
        <Panel label="Average pool · 2×2"><Cells values={pooled.map(row => row.map(p => p.mean))} className="cf-computed" cell={(value, r, c) => <span key={`${r}${c}`} className="cf-cell">{n(value)}<small>{windowLetter[r * 2 + c]}</small></span>} /></Panel>
      </div>
    </div>
  </figure>;
}

/* §6 Receptive field growth across two layers -------------------------------------------- */
export function ReceptiveGrowthFigure() {
  const [[u, v], setCell] = useState([1, 1]);
  const [[p, q], setMiddle] = useState([2, 2]);
  const grid = size => Array.from({ length: size }, () => Array(size).fill(0));
  const inRange = (r, c, size) => r >= u && r < u + size && c >= v && c < v + size;
  const inPatch = (r, c) => r >= p && r < p + 3 && c >= q && c < q + 3;
  return <FlowLab id="receptive-growth" label="Stacking two 3×3 convolutions widens what one number can see">
    <div className="cf-rg">
      <Panel label="Input · 7×7"><Cells values={grid(7)} className="cf-tiny" cell={(_, r, c) => <span key={`${r}${c}`} className={`cf-cell${inRange(r, c, 5) ? ' cf-rf-input' : ''}${inPatch(r, c) ? ' is-traced' : ''}`} />} /></Panel>
      <div className="cf-rg-layers">
        <Panel label="Layer 1"><Cells values={grid(5)} className="cf-tiny" cell={(_, r, c) => <button type="button" key={`${r}${c}`} className={`cf-cell${inRange(r, c, 3) ? ' cf-rf-layer' : ''}${r === p && c === q ? ' is-traced' : ''}`} aria-pressed={r === p && c === q} aria-label={`Layer 1 row ${r}, column ${c}: outline its own input patch`} onClick={() => setMiddle([r, c])} />} /></Panel>
        <Panel label="Layer 2"><Cells values={grid(3)} className="cf-tiny cf-computed" cell={(_, r, c) => <button type="button" key={`${r}${c}`} className={`cf-cell${r === u && c === v ? ' is-traced' : ''}`} aria-pressed={r === u && c === v} aria-label={`Layer 2 row ${r}, column ${c}: trace its receptive field`} onClick={() => { setCell([r, c]); setMiddle([r + 1, c + 1]); }} />} /></Panel>
      </div>
    </div>
    <FlowReadout>Layer-2 ({u}, {v}) reads layer-1 rows {u}–{u + 2}, columns {v}–{v + 2}, and through them input rows {u}–{u + 4}, columns {v}–{v + 4}: a 5×5 field. Outlined on the input: layer-1 ({p}, {q})'s own 3×3 patch.</FlowReadout>
    <p className="cf-small-note cf-legend">Layer 1 (5×5) is a 3×3 convolution of the 7×7 input, and layer 2 (3×3) is a 3×3 convolution of layer 1. Cyan: the 5×5 input region the traced layer-2 value (white outline) can see. Violet: the 3×3 block of layer 1 it reads. White outline on the input: one layer-1 value's own 3×3 patch. Select a cell in layer 2 or layer 1 to move them.</p>
  </FlowLab>;
}

/* §7 The complete small CNN as tensor shapes ----------------------------------------------- */
export function CnnPipelineFigure() {
  return <figure className="cf-figure" data-figure="cnn-pipeline" id="cnn-pipeline">
    <ol className="cf-pipeline">
      {cnnStages.map((stage, i) => {
        const [c, h] = stage.shape;
        const spatial = stage.shape.length === 3;
        const visible = spatial ? Math.min(c, 4) : 0;
        return <li key={i} className="cf-stage">
          {i > 0 && <div className="cf-arrow"><span className="cf-arrow-glyph" aria-hidden="true"><span className="cf-across">→</span><span className="cf-down">↓</span></span><span className="cf-arrow-op">{stage.label}</span><span className="cf-param-text">{stage.parameters}</span><code>{stage.code}</code></div>}
          <div className={`cf-tensor${i === 0 ? ' is-input' : ''}`}>
            {i === 0
              ? <div className="cf-digit" aria-hidden="true">{realSeven.flat().map((value, j) => <i key={j} style={{ '--ink': value / 16 }} />)}</div>
              : spatial ? <div className="cf-slabs" style={{ '--side': `${h * 0.36 + 0.4}em`, '--count': visible }} aria-hidden="true">{Array.from({ length: visible }, (_, j) => <i key={j} style={{ '--j': j }} />)}</div>
                : <div className="cf-vector" style={{ '--len': Math.min(stage.shape[0], 16) }} aria-hidden="true">{Array.from({ length: Math.min(stage.shape[0], 16) }, (_, j) => <i key={j} />)}</div>}
            <strong>{spatial ? `${c} × ${h} × ${stage.shape[2]}` : `${stage.shape[0]} values`}</strong>
            <span>{i === 0 ? 'one grayscale digit (the 7 from §1)' : spatial && c > 4 ? `${c} channels (4 drawn)` : i === cnnStages.length - 1 ? 'one logit per digit class' : !spatial ? `${Math.min(stage.shape[0], 16)} of ${stage.shape[0]} drawn` : ''}</span>
          </div>
        </li>;
      })}
    </ol>
    <figcaption>Squares are channels (side grows with H × W); a stack is several channels, labelled C × H × W for one image. Each arrow is an operation with its learned parameters (amber) and its program line. Learned values: 80 + 1,168 + 650 = 1,898.</figcaption>
  </figure>;
}
