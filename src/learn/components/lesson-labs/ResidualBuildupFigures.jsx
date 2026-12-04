import { useId, useState } from 'react';
import { anatomyState, identityRequirement, scalarChain, joinBoth, projectionBlock, highwayBlock, degradationTable, shortcutTable } from '../../data/residual-buildup-model.js';
import { FlowControls, FlowChoice, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { ink, fmt, vec, mat, textWidth, Canvas, Label, Markers, Arrow, Box, boxWidth, Op, Cut, Row, rowSize, col, CardTable } from './ResidualDraw.jsx';
import './residual-buildup.css';

const term = value => value < 0 ? `(${fmt(value)})` : fmt(value);
const labels = (values, digits = 4) => values.map(value => fmt(value, digits));
const grid = (rows, digits = 4) => rows.map(row => labels(row, digits));

/** Split text into lines no wider than maxWidth at size fs. */
export function wrapText(text, fs, maxWidth) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, fs) > maxWidth) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/* ------------------------------------------------------------ one residual block, drawn top to bottom
 * spec = {
 *   input: { items },                 the row at the top (name and value cells)
 *   skip: { label, value, removed },  the cyan rail on the left; removed draws it dashed and cut
 *   branch: { title, rows },          the amber box: a title and rows of items (text and value cells)
 *   gate: { left, right },            optional ⊗ on the branch, with label lines on either side
 *   join: 'text',                     note beside ⊕
 *   output: { items },                row under ⊕
 *   after: [items, ...],              extra rows under the output, centred on the drawing
 *   backward: true                    arrows point up, orange and dashed
 * }
 * Returns { height, element } for a drawing of width cwid starting at (x0, top). */
export function layoutBlock(spec, fs, x0, cwid, top, id) {
  const u = fs, r = 0.75 * u;
  const railX = x0 + 1.7 * u, bx = x0 + 3.2 * u, bw = cwid - 3.2 * u, cX = bx + bw / 2, mid = x0 + cwid / 2;
  const back = !!spec.backward, removed = !!spec.skip?.removed;
  const parts = [];
  let y = top;
  // input row
  const inRow = rowSize(spec.input.items, fs);
  parts.push(<Row key="in" cx={cX} y={y} items={spec.input.items} fs={fs} />);
  const yIn = y + inRow.h;
  const yf = yIn + 0.9 * u;
  // branch box
  const yb = yf + 1.1 * u;
  const rows = spec.branch.rows.map(items => rowSize(items, fs));
  const bh = 0.35 * u + 1.3 * u + rows.reduce((sum, row) => sum + row.h + 0.45 * u, 0) + 0.25 * u;
  parts.push(<rect key="box" x={bx} y={yb} width={bw} height={bh} rx="6" fill={ink.ground} stroke={ink.learned} strokeWidth="1.6" />);
  parts.push(<Label key="title" x={bx + bw / 2} y={yb + 0.35 * u + 0.95 * u} anchor="middle" fill={ink.learned}>{spec.branch.title}</Label>);
  let ry = yb + 0.35 * u + 1.3 * u + 0.3 * u;
  spec.branch.rows.forEach((items, index) => { parts.push(<Row key={`r${index}`} cx={bx + bw / 2} y={ry} items={items} fs={fs} />); ry += rows[index].h + 0.45 * u; });
  const ybEnd = yb + bh;
  // optional gate on the branch
  let yG = null, yJ = ybEnd + 1.75 * u;
  if (spec.gate) { yG = ybEnd + 1.4 * u; yJ = yG + r + 1.6 * u; }
  // join
  parts.push(<Op key="join" x={cX} y={yJ} r={r} glyph="+" stroke={removed ? ink.dim : back ? ink.grad : ink.op} dash={back || removed ? '4 3' : undefined} />);
  if (spec.join) {
    const avail = x0 + cwid - (cX + r + 0.4 * u);
    const lines = wrapText(spec.join, fs, avail);
    lines.forEach((line, i) => parts.push(<Label key={`j${i}`} x={cX + r + 0.4 * u} y={yJ + 0.35 * u + (i - (lines.length - 1) / 2) * 1.25 * u} fill={back ? ink.grad : ink.muted}>{line}</Label>));
  }
  // output row
  const yO = yJ + r + 1.0 * u;
  const outRow = rowSize(spec.output.items, fs);
  parts.push(<Row key="out" cx={cX} y={yO} items={spec.output.items} fs={fs} />);
  let yEnd = yO + outRow.h;
  (spec.after || []).forEach((items, index) => { const size = rowSize(items, fs); parts.push(<Row key={`a${index}`} cx={mid} y={yEnd + 0.5 * u} items={items} fs={fs} />); yEnd += 0.5 * u + size.h; });
  // routes
  const skipKind = removed ? 'fwd' : back ? 'grad' : 'skip';
  const skipColour = removed ? ink.dim : undefined;
  if (!back) {
    parts.push(<Arrow key="stemIn" id={id} kind="fwd" head={false} points={[[cX, yIn + 0.1 * u], [cX, yf]]} />);
    parts.push(<Arrow key="toBox" id={id} kind="fwd" points={[[cX, yf], [cX, yb - 0.15 * u]]} />);
    parts.push(<Arrow key="skip" id={id} kind={skipKind} colour={skipColour} dashed={removed} head={!removed} width={removed ? 1.6 : 2.4} points={[[cX, yf], [railX, yf], [railX, yJ], [cX - r - 0.1 * u, yJ]]} />);
    if (spec.gate) {
      parts.push(<Arrow key="toGate" id={id} kind="fwd" points={[[cX, ybEnd], [cX, yG - r - 0.1 * u]]} />);
      parts.push(<Arrow key="toJoin" id={id} kind="fwd" points={[[cX, yG + r], [cX, yJ - r - 0.1 * u]]} />);
    } else parts.push(<Arrow key="toJoin" id={id} kind="fwd" points={[[cX, ybEnd], [cX, yJ - r - 0.1 * u]]} />);
    parts.push(<Arrow key="toOut" id={id} kind="fwd" points={[[cX, yJ + r], [cX, yO - 0.15 * u]]} />);
  } else {
    parts.push(<Arrow key="fromOut" id={id} kind="grad" points={[[cX, yO - 0.1 * u], [cX, yJ + r + 0.1 * u]]} />);
    parts.push(<Arrow key="toBox" id={id} kind="grad" points={[[cX, yJ - r], [cX, ybEnd + 0.15 * u]]} />);
    parts.push(<Arrow key="skip" id={id} kind={skipKind} colour={skipColour} head={false} points={[[cX - r, yJ], [railX, yJ], [railX, yf], [cX, yf]]} />);
    parts.push(<Arrow key="fromBox" id={id} kind="grad" head={false} points={[[cX, yb], [cX, yf]]} />);
    parts.push(<Arrow key="toIn" id={id} kind="grad" points={[[cX, yf], [cX, yIn + 0.2 * u]]} />);
  }
  parts.push(<circle key="fork" cx={cX} cy={yf} r={0.18 * u} fill={back ? ink.grad : ink.axis} />);
  if (removed) parts.push(<Cut key="cut" x={railX} y={yJ - 1.2 * u} size={0.45 * u} colour={ink.muted} />);
  // rail label, written along the rail
  const railText = textWidth(spec.skip.label, fs) < (yJ - yf) * 0.8 - 2 * u ? spec.skip.label : (removed ? 'no skip' : 'skip');
  parts.push(<Label key="rail" x={railX - 0.4 * u} y={removed ? yb + 0.3 * u + textWidth(railText, fs) : (yf + yJ) / 2} anchor={removed ? 'start' : 'middle'} rotate={-90} fill={removed ? ink.muted : back ? ink.grad : ink.input}>{railText}</Label>);
  // value carried along the skip, written above its last segment
  if (spec.skip.value && !removed) {
    const avail = cX - r - 0.3 * u - (railX + 0.4 * u);
    if (textWidth(spec.skip.value, fs) <= avail) parts.push(<Label key="skipv" x={railX + 0.4 * u} y={yJ - 0.45 * u} fill={back ? ink.grad : ink.input}>{spec.skip.value}</Label>);
  }
  if (spec.gate) {
    parts.push(<Op key="gate" x={cX} y={yG} r={r} glyph="×" stroke={ink.learned} />);
    (spec.gate.right || []).forEach(([text, colour], i, all) => parts.push(<Label key={`gr${i}`} x={cX + r + 0.4 * u} y={yG + 0.35 * u + (i - (all.length - 1) / 2) * 1.25 * u} fill={colour}>{text}</Label>));
    (spec.gate.left || []).forEach(([text, colour], i, all) => parts.push(<Label key={`gl${i}`} x={cX - r - 0.4 * u} y={yG + 0.35 * u + (i - (all.length - 1) / 2) * 1.25 * u} anchor="end" fill={colour}>{text}</Label>));
  }
  return { height: yEnd - top, element: <g>{parts}</g> };
}

/** A single block drawing that fills the column (content at most 34 label-widths wide). */
export function BlockDrawing({ label, spec, extraTop }) {
  const id = useId().replace(/:/g, '');
  const geometry = (width, fs) => { const cwid = Math.min(width - 2, 34 * fs); return { cwid, x0: (width - cwid) / 2 }; };
  return <Canvas label={label} height={(width, fs) => { const { cwid, x0 } = geometry(width, fs); return layoutBlock(spec, fs, x0, cwid, 0.3 * fs, id).height + 0.8 * fs + (extraTop ? 0 : 0); }}>
    {({ width, fs }) => { const { cwid, x0 } = geometry(width, fs); return <><Markers id={id} />{layoutBlock(spec, fs, x0, cwid, 0.3 * fs, id).element}</>; }}
  </Canvas>;
}

/* ------------------------------------------------------------ the anatomy of one block */

export function anatomySpec(s, backward) {
  const w = s.weight;
  if (backward) return {
    backward: true,
    input: { items: [{ text: '∂L/∂x =', colour: ink.grad }, { rows: [labels(s.totalGradient)], colour: ink.grad }] },
    skip: { label: 'skip passes g back', value: `g = ${vec(s.upstream)}` },
    branch: { title: 'branch F sends back', rows: [
      [{ text: 'Wᵀg =', colour: ink.grad }, { rows: [labels(s.branchGradient)], colour: ink.grad }],
      [{ text: '∇W = g xᵀ =', colour: ink.grad }, { rows: grid(s.weightGradient), colour: ink.grad, stroke: ink.learned }],
    ] },
    join: 'copies g into both routes',
    output: { items: [{ text: 'g = y − t =', colour: ink.grad }, { rows: [labels(s.upstream)], colour: ink.grad }] },
    after: [[{ text: `y = ${vec(s.output)}, t = [1, 0]`, colour: ink.muted }], [{ text: `loss ½‖y − t‖² = ${fmt(s.loss)}`, colour: ink.muted }]],
  };
  return {
    input: { items: [{ text: 'input x', colour: ink.input }, { rows: [labels(s.input)], colour: ink.input }] },
    skip: { label: 'skip · no weights', value: `x = ${vec(s.input)}` },
    branch: { title: 'branch F(x) = Wx', rows: [
      [{ text: 'W', colour: ink.learned }, { rows: grid(w), colour: ink.learned }, { text: '×' }, { rows: col(labels(s.input)), colour: ink.input }, { text: '=' }, { rows: col(labels(s.correction)), colour: ink.computed }],
      [{ text: `correction F(x) = ${vec(s.correction)}`, colour: ink.computed }],
    ] },
    join: 'adds matching coordinates',
    output: { items: [{ text: 'output y', colour: ink.computed }, { rows: [labels(s.output)], colour: ink.computed }] },
  };
}

// The block with every number filled in. Forward: values flow down. Backward: derivatives flow up.
export function ResidualBlockAnatomy({ initialDirection = 'forward', allowBackward = true, id }) {
  const [direction, setDirection] = useState(initialDirection);
  const [weights, setWeights] = useState('lesson');
  const zeroBranch = weights === 'zero';
  const s = anatomyState(zeroBranch), backward = direction === 'backward';
  return <figure className="rb-figure" data-figure={backward ? 'residual-block-backward' : 'residual-block-anatomy'} id={id}>
    <BlockDrawing label={backward ? 'Residual block run backward: the loss derivative g enters at the output, the addition copies it into the skip and the branch, and the two contributions add at the input.' : 'Residual block: input x splits into a skip route that copies it and a branch that computes the correction Wx; an addition joins them into the output y.'} spec={anatomySpec(s, backward)} />
    <FlowControls>
      {allowBackward && <FlowChoice label="Show" value={direction} onChange={setDirection} options={[['forward', 'Forward values'], ['backward', 'Backward derivatives']]} />}
      <FlowChoice label="Branch weights" value={weights} onChange={setWeights} options={[['lesson', 'W from the text'], ['zero', 'All zero']]} />
    </FlowControls>
    <FlowReadout>{backward
      ? <><span className="rb-ink--backward">g</span> + <span className="rb-ink--backward">Wᵀg</span> = <span className="rb-ink--backward">{vec(s.upstream)}</span> + <span className="rb-ink--backward">{vec(s.branchGradient)}</span> = <strong>{vec(s.totalGradient)}</strong>. {zeroBranch
        ? 'With a zero branch only the skip carries g back, yet the branch weights still receive g xᵀ, so they can start learning.'
        : 'The second coordinate nearly cancels: −0.5 + 0.45 = −0.05.'}</>
      : <><span className="rb-ink--skip">x</span> + <span className="rb-ink--branch">F(x)</span> = <span className="rb-ink--skip">{vec(s.input)}</span> + <span className="rb-ink--branch">{vec(s.correction)}</span> = <strong>{vec(s.output)}</strong>{zeroBranch ? ': with every branch weight at 0 the output equals the input exactly.' : '.'}</>}</FlowReadout>
  </figure>;
}

/* ------------------------------------------------------------ plain versus residual on the same branch */

function identitySpecs(s, branch, weightName) {
  const branchRows = branch === 'tanh'
    ? [[{ text: 'h = tanh(x) =' }, { rows: [labels(s.hidden, 3)], colour: ink.computed }],
      [{ text: weightName, colour: ink.learned }, { rows: grid(s.weight), colour: ink.learned }, { text: '× h =' }, { rows: [labels(s.correction, 3)], colour: ink.computed }]]
    : [[{ text: weightName, colour: ink.learned }, { rows: grid(s.weight), colour: ink.learned }, { text: '× x =' }, { rows: [labels(s.correction, 3)], colour: ink.computed }]];
  const title = branch === 'tanh' ? 'F(x) = W₂ tanh(W₁x), W₁ = I' : 'branch F(x) = Wx';
  const verdict = keeps => [{ text: keeps ? 'equals x: changes nothing' : 'differs from x', colour: keeps ? ink.computed : ink.muted }];
  const input = { items: [{ text: 'x', colour: ink.input }, { rows: [labels(s.x)], colour: ink.input }] };
  return [
    { name: 'Plain block: y = F(x)', spec: { input, skip: { label: 'no skip', removed: true }, branch: { title, rows: branchRows }, join: 'nothing to add', output: { items: [{ text: 'y', colour: ink.computed }, { rows: [labels(s.plain, 3)], colour: ink.computed }] }, after: [verdict(s.plainKeepsX)] } },
    { name: 'Residual block: y = x + F(x)', spec: { input, skip: { label: 'skip', value: `x = ${vec(s.x)}` }, branch: { title, rows: branchRows }, join: 'adds', output: { items: [{ text: 'y', colour: ink.computed }, { rows: [labels(s.residual, 3)], colour: ink.computed }] }, after: [verdict(s.residualKeepsX)] } },
  ];
}

function TwoBlocks({ label, panels }) {
  const id = useId().replace(/:/g, '');
  const layout = (width, fs) => {
    const side = width >= 52 * fs;
    const pw = side ? (width - 2 * fs) / 2 : Math.min(width - 2, 30 * fs);
    let y = 0.3 * fs;
    const placed = panels.map((panel, index) => {
      const x0 = side ? index * (pw + 2 * fs) : (width - pw) / 2;
      const top = side ? 0.3 * fs + 1.7 * fs : y + 1.7 * fs;
      const block = layoutBlock(panel.spec, fs, x0, pw, top, id);
      if (!side) y = top + block.height + 1.4 * fs;
      return { ...panel, x0, top, block };
    });
    const height = side ? Math.max(...placed.map(p => p.top + p.block.height)) + 0.8 * fs : y;
    return { placed, height, pw };
  };
  return <Canvas label={label} height={(width, fs) => layout(width, fs).height}>
    {({ width, fs }) => { const { placed, pw } = layout(width, fs); return <><Markers id={id} />{placed.map((p, i) => <g key={i}>
      <Label x={p.x0 + pw / 2} y={p.top - 0.6 * fs} anchor="middle" weight="600">{p.name}</Label>
      {p.block.element}</g>)}</>; }}
  </Canvas>;
}

// Plain block y = F(x) beside residual block y = x + F(x), on the same branch.
export function IdentityRequirementFigure() {
  const [branch, setBranch] = useState('linear');
  const [setting, setSetting] = useState('zero');
  const s = identityRequirement(branch, setting);
  const weightName = branch === 'tanh' ? 'W₂' : 'W';
  return <figure className="rb-figure" data-figure="residual-identity-requirement">
    <TwoBlocks label={`A plain block and a residual block share the branch for x = [2, −1]; the plain block outputs ${vec(s.plain, 3)} and the residual block ${vec(s.residual, 3)}.`} panels={identitySpecs(s, branch, weightName)} />
    <FlowControls>
      <FlowChoice label="Branch" value={branch} onChange={setBranch} options={[['linear', 'One matrix Wx'], ['tanh', 'Two layers with tanh']]} />
      <FlowChoice label={`${weightName} set to`} value={setting} onChange={setSetting} options={[['zero', 'All zero'], ['identity', 'Identity I']]} />
    </FlowControls>
    <FlowReadout>{branch === 'tanh'
      ? (setting === 'zero' ? 'With W₂ = 0 the residual block returns x exactly; the plain block returns [0, 0].' : 'With W₂ = I the plain block returns tanh(x), squeezed into (−1, 1), not x; the residual block adds that squeezed value to x.')
      : (setting === 'zero' ? 'With W = 0 the residual block returns x; the plain block returns [0, 0].' : 'With W = I the plain block returns x; the residual block returns 2x.')}</FlowReadout>
  </figure>;
}

/* ------------------------------------------------------------ a stack of three scalar blocks */

function stackCaption(s, slope, skips) {
  const near = value => Math.abs(value) < 1e-9;
  if (!skips) {
    if (near(Math.abs(slope) - 1)) return slope > 0 ? 'A well-scaled plain stack: each layer has gain 1, so the derivative stays 1 with no skips at all. Good initialization does this; the Weight Initialization lesson chose scales for exactly this reason. What this toy stack lacks is an easy “change nothing” setting: each scalar branch must equal its input, not zero.' : `Each layer has gain magnitude 1, so the derivative keeps magnitude 1 but flips sign at every layer: three layers give ${fmt(s.total)}. The size of the signal is kept without skips; its sign alternates.`;
    return `Without skips every value passes through every branch, so the derivative is a³ = ${fmt(s.total)}. Branch gain ${fmt(Math.abs(slope))} per layer is a badly scaled plain network: ${Math.abs(slope) < 1 ? 'the product vanishes' : 'the product grows'} with depth.`;
  }
  if (!near(s.lambda - 1)) return `The skip is no longer an identity. Its purely direct term is λ³ = ${fmt(s.directTerm)}${s.lambda < 1 ? ', shrinking with every added block' : s.lambda > 1 ? ', growing with every added block' : ''}, whatever the branches do. He et al. 2016 tested λ = 0.5 and several other modified shortcuts in ResNet-110; all trained worse than the identity (table below).`;
  if (near(s.multiplier)) return 'At a = −1 each branch cancels its skip exactly: skips everywhere, yet the derivative is 0.';
  if (Math.abs(s.multiplier) < 0.02) return `Each branch nearly cancels its skip: 1 + a = ${fmt(s.multiplier)}, so three blocks give ${fmt(s.total)}.`;
  if (Math.abs(slope) <= 0.1 + 1e-9) return 'Small branches keep each block’s gain near 1.';
  return `Each block multiplies by 1 + a = ${fmt(s.multiplier)}, so three blocks give ${fmt(s.total)}. Skips do not stop a product of imperfect gains from growing or shrinking with depth.`;
}

// The residual stream drawn as a vertical cyan line; each block's branch hangs off it and rejoins at ⊕.
function StackDrawing({ s, skips, identity, lambda }) {
  const id = useId().replace(/:/g, '');
  const sub = '₀₁₂₃';
  const band = fs => 5.2 * fs;
  return <Canvas label={`Three scalar blocks on one stream: values ${s.values.map(v => fmt(v)).join(', ')}; derivatives of the final value ${s.sensitivities.map(v => fmt(v)).join(', ')}.`} height={(width, fs) => 2.2 * fs + 3 * band(fs) + 1.2 * fs}>
    {({ width, fs }) => {
      const u = fs, cwid = Math.min(width - 2, 30 * u), x0 = (width - cwid) / 2;
      const sx = x0 + 11.4 * u, r = 0.7 * u;
      const bx = sx + 2.2 * u;
      const parts = [];
      const yAt = k => 1.6 * u + k * band(u);
      for (let k = 0; k <= 3; k++) {
        const y = yAt(k);
        if (k === 0) parts.push(<circle key="start" cx={sx} cy={y} r={0.3 * u} fill={ink.input} />);
        else parts.push(<Op key={`op${k}`} x={sx} y={y} r={r} glyph="+" stroke={skips ? ink.op : ink.dim} dash={skips ? undefined : '4 3'} />);
        parts.push(<Label key={`v${k}`} x={sx - r - 0.5 * u} y={y - 0.15 * u} anchor="end" fill={k === 0 ? ink.input : ink.computed}>{`x${sub[k]} = ${fmt(s.values[k])}`}</Label>);
        parts.push(<Label key={`d${k}`} x={sx - r - 0.5 * u} y={y + 1.15 * u} anchor="end" fill={ink.grad}>{`∂x₃/∂x${sub[k]} = ${fmt(s.sensitivities[k])}`}</Label>);
        if (k === 3) continue;
        const yNext = yAt(k + 1), yBox = y + 1.3 * u, hBox = 2.6 * u;
        const lines = [[`block ${k + 1}: F = a·x`, ink.learned], [fmt(s.corrections[k]), ink.computed]];
        const bw = Math.min(x0 + cwid - bx, boxWidth(lines, u));
        // branch: out of the stream, through the box, back into ⊕
        parts.push(<Arrow key={`b${k}`} id={id} kind="fwd" points={[[sx + (k === 0 ? 0.3 * u : r), y], [bx + bw / 2, y], [bx + bw / 2, yBox - 0.15 * u]]} />);
        parts.push(<Box key={`box${k}`} x={bx} y={yBox} w={bw} h={hBox} lines={lines} fs={u} stroke={ink.learned} />);
        parts.push(<Arrow key={`c${k}`} id={id} kind="fwd" points={[[bx + bw / 2, yBox + hBox], [bx + bw / 2, yNext], [sx + r + 0.15 * u, yNext]]} />);
        // the skip segment of the stream
        const top = y + (k === 0 ? 0.3 * u : r), bottom = yNext - r - 0.15 * u;
        if (skips) {
          parts.push(<Arrow key={`s${k}`} id={id} kind="skip" width={2.6} points={[[sx, top], [sx, bottom]]} />);
          parts.push(<Label key={`sl${k}`} x={sx - 0.5 * u} y={(top + bottom) / 2 + 0.35 * u} anchor="end" fill={ink.input}>{identity ? 'skip ×1' : `skip ×${fmt(lambda)}`}</Label>);
        } else {
          parts.push(<Arrow key={`s${k}`} id={id} kind="fwd" colour={ink.dim} dashed head={false} points={[[sx, top], [sx, bottom]]} />);
          parts.push(<Cut key={`x${k}`} x={sx} y={(top + bottom) / 2} size={0.4 * u} colour={ink.muted} />);
          parts.push(<Label key={`sl${k}`} x={sx - 0.8 * u} y={(top + bottom) / 2 + 0.35 * u} anchor="end" fill={ink.muted}>removed</Label>);
        }
      }
      return <><Markers id={id} />{parts}</>;
    }}
  </Canvas>;
}

// Three scalar blocks in a row. mode "skips": slope and skips on/off. mode "lambda": scale the skip by λ.
export function ResidualStackFigure({ id, mode = 'skips' }) {
  const [slopeChoice, setSlope] = useState(0.1);
  const slope = mode === 'lambda' ? 0 : slopeChoice;
  const [skipChoice, setSkipChoice] = useState('on');
  const [skipScale, setSkipScale] = useState(mode === 'lambda' ? 0.5 : 1);
  const skips = mode === 'lambda' ? true : skipChoice === 'on';
  const lambda = mode === 'lambda' ? skipScale : 1;
  const s = scalarChain(slope, skips, 3, 1, lambda);
  const identity = skips && Math.abs(lambda - 1) < 1e-9;
  const perBlock = !skips ? 'a' : identity ? '1 + a' : 'λ + a';
  return <figure className="rb-figure" data-figure={mode === 'lambda' ? 'residual-stack-lambda' : 'residual-stack'} id={id}>
    <StackDrawing s={s} skips={skips} identity={identity} lambda={lambda} />
    <FlowControls>
      {mode === 'lambda'
        ? <FlowSlider name="Skip multiplier λ" value={skipScale} onChange={setSkipScale} min={0} max={1.5} step={0.05} format={fmt} />
        : <><FlowChoice label="Skips" value={skipChoice} onChange={setSkipChoice} options={[['on', 'Keep the skips'], ['off', 'Remove the skips']]} />
      <FlowSlider name="Branch slope a" value={slope} onChange={setSlope} min={-1.5} max={1.5} step={0.05} format={fmt} /></>}
    </FlowControls>
    <FlowReadout>Final value x₃ = <strong>{fmt(s.values[3])}</strong>; end-to-end derivative ∂x₃/∂x₀ = {skips ? `(${perBlock})³` : 'a³'} = {term(s.multiplier)}³ = <strong>{fmt(s.total)}</strong>. {stackCaption(s, slope, skips)}</FlowReadout>
  </figure>;
}

/* ------------------------------------------------------------ HTML block for the static comparison figures */

function Block({ input, skip, branch, join, after = [], output, compact = false }) {
  const arrow = <span className="rb-arrow" aria-hidden="true">↓</span>;
  return <div className={`rb-block${compact ? ' rb-block--compact' : ''}`}>
    {input && <div className="rb-node rb-node--input"><span className="rb-tag">{input.tag}</span>{input.value && <b className="rb-value">{input.value}</b>}</div>}
    {input && <div className="rb-lanes rb-fork" aria-hidden="true"><span>↓ x</span><span>↓ x</span></div>}
    <div className="rb-lanes">
      <div className="rb-lane rb-lane--skip">
        <p className="rb-lane-title">{skip.title}</p>
        {skip.steps?.map((step, i) => <p key={i} className={`rb-step${step.learned ? ' rb-step--learned' : ''}`}>{step.label}{step.learned && <em> learned</em>}</p>)}
        {skip.value && <b className="rb-value">{skip.value}</b>}
      </div>
      <div className="rb-lane rb-lane--branch">
        <p className="rb-lane-title">{branch.title}</p>
        {branch.steps.map((step, i) => <p key={i} className={`rb-step${step.learned ? ' rb-step--learned' : ''}`}>{step.label}{step.learned && <em> learned</em>}</p>)}
        {branch.value && <b className="rb-value">{branch.value}</b>}
      </div>
    </div>
    <div className="rb-lanes rb-merge" aria-hidden="true"><span>↓ into ⊕</span><span>↓ into ⊕</span></div>
    <div className="rb-join"><span aria-hidden="true">⊕</span> {join}</div>
    {after.map((step, i) => <div key={i} className="rb-after">{arrow}<p className="rb-step rb-step--stream">{step} <em>on the direct path</em></p></div>)}
    {output && arrow}
    {output && <div className="rb-node rb-node--output"><span className="rb-tag">{output.tag}</span>{output.value && <b className="rb-value">{output.value}</b>}</div>}
  </div>;
}

// Four published blocks drawn in one layout; the only difference is where operations sit.
export function ResidualPlacementFigure() {
  const designs = [
    { title: 'ResNet (2015)', source: 'He et al. 2015 Fig. 2, with BatchNorm after each weight (§3.4); Torchvision BasicBlock', steps: ['weight', 'BatchNorm', 'ReLU', 'weight', 'BatchNorm'], after: ['ReLU'] },
    { title: 'Full pre-activation ResNet', source: 'He et al. 2016 Fig. 1(b)', steps: ['BatchNorm', 'ReLU', 'weight', 'BatchNorm', 'ReLU', 'weight'], after: [] },
    { title: 'Post-norm Transformer sublayer', source: 'Vaswani et al. 2017', steps: ['attention or MLP'], after: ['LayerNorm'] },
    { title: 'Pre-norm Transformer sublayer', source: 'GPT-2 and many later language models', steps: ['LayerNorm', 'attention or MLP'], after: [] },
  ];
  return <figure className="rb-figure" data-figure="residual-placement">
    <div className="flow-columns-2">{designs.map(design => <section key={design.title}><h5>{design.title}</h5><p className="rb-source">{design.source}</p>
      <Block compact input={{ tag: 'x' }} skip={{ title: 'identity' }} branch={{ title: 'branch', steps: design.steps.map(label => ({ label })) }} join="add" after={design.after} output={{ tag: design.after.length ? 'y' : 'y: skip value reaches the output untouched' }} />
    </section>)}</div>
  </figure>;
}

// Shapes differ: the skip becomes a 3×2 projection.
export function ResidualProjectionDiagram() {
  const s = projectionBlock();
  return <figure className="rb-figure" data-figure="residual-projection">
    <Block
      input={{ tag: 'input x · 2 features', value: vec(s.input) }}
      skip={{ title: 'Skip · projection P (3×2)', steps: [{ label: `P = ${mat(s.projection)}`, learned: true }, { label: 'row 3 means “x₁ + x₂”' }], value: `Px = ${vec(s.skip)}` }}
      branch={{ title: 'Branch F: must output 3 features', steps: [{ label: 'its own layers', learned: true }], value: `F(x) = ${vec(s.correction)}` }}
      join="Add: both inputs now have 3 coordinates"
      output={{ tag: 'output y · 3 features', value: vec(s.output) }} />
  </figure>;
}

/* ------------------------------------------------------------ the whole digit classifier */

function drawDigitNetwork(width, fs, id) {
  const u = fs;
  const steps = [['LayerNorm', true], ['Linear 32 → 32', true], ['tanh', false], ['Linear 32 → 32', true], ['× scale', false]];
  const cwid = Math.min(width - 2, 30 * u), x0 = (width - cwid) / 2, cX = x0 + cwid / 2 + 1.2 * u;
  const parts = [];
  let y = 0.3 * u;
  const node = (key, lines, stroke) => { const w = Math.min(cwid - 3 * u, boxWidth(lines, u)); parts.push(<Box key={key} x={cX - w / 2} y={y} w={w} h={(lines.length * 1.3 + 0.9) * u} lines={lines} fs={u} stroke={stroke} />); y += (lines.length * 1.3 + 0.9) * u; };
  const link = (key, shape) => { parts.push(<Arrow key={key} id={id} kind="fwd" points={[[cX, y], [cX, y + 2.05 * u]]} />); if (shape) parts.push(<Label key={`${key}l`} x={cX + 0.6 * u} y={y + 1.35 * u} fill={ink.computed}>{shape}</Label>); y += 2.2 * u; };
  node('pixels', [['pixels ÷ 16', ink.input], ['[N, 64]', ink.input]], ink.input);
  link('a1');
  node('stem', [['stem: Linear 64 → 32', ink.learned], ['then tanh', ink.text]], ink.learned);
  link('a2', 'h₀ [N, 32]');
  const top = y, railX = x0 + 1.6 * u;
  parts.push(<Label key="rep" x={x0 + cwid - 0.5 * u} y={top + 1.3 * u} anchor="end" weight="600">× L blocks</Label>);
  y += 1.9 * u;
  parts.push(<circle key="fork" cx={cX} cy={y} r={0.18 * u} fill={ink.axis} />);
  const forkY = y;
  y += 0.2 * u;
  steps.forEach(([name, learned], i) => {
    const w = Math.min(cwid - 5 * u, boxWidth([name], u) + u);
    parts.push(<Arrow key={`sa${i}`} id={id} kind="fwd" points={[[cX, y], [cX, y + 0.75 * u]]} />);
    parts.push(<Box key={`s${i}`} x={cX - w / 2} y={y + 0.8 * u} w={w} h={1.8 * u} lines={[[name, learned ? ink.learned : ink.text]]} fs={u} stroke={learned ? ink.learned : ink.op} />);
    y += 2.6 * u;
  });
  const r = 0.7 * u, joinY = y + 1.3 * u;
  parts.push(<Arrow key="tj" id={id} kind="fwd" points={[[cX, y], [cX, joinY - r - 0.1 * u]]} />);
  parts.push(<Op key="join" x={cX} y={joinY} r={r} />);
  parts.push(<Arrow key="rail" id={id} kind="skip" width={2.4} points={[[cX, forkY], [railX, forkY], [railX, joinY], [cX - r - 0.1 * u, joinY]]} />);
  parts.push(<Label key="raill" x={railX - 0.4 * u} y={(forkY + joinY) / 2} anchor="middle" rotate={-90} fill={ink.input}>identity skip: hₖ</Label>);
  y = joinY + r + 0.2 * u;
  parts.push(<Label key="eq" x={x0 + cwid / 2} y={y + 1.1 * u} anchor="middle" fill={ink.computed}>hₖ₊₁ = hₖ + scale × F(hₖ)</Label>);
  parts.push(<Label key="sc" x={x0 + cwid / 2} y={y + 2.45 * u} anchor="middle" fill={ink.muted}>scale: 1, 1/√L, or learned α</Label>);
  y += 3.4 * u;
  parts.push(<rect key="repbox" x={x0 + 0.1 * u} y={top + 0.2 * u} width={cwid - 0.2 * u} height={y - top - 0.2 * u} rx="6" fill="none" stroke="#8a8a8a" strokeDasharray="5 4" />);
  link('a3', 'last h [N, 32]');
  node('head', [['head: Linear 32 → 10', ink.learned]], ink.learned);
  link('a4', 'logits [N, 10]');
  node('loss', [['cross-entropy', ink.text], ['with the true digit', ink.text]], ink.op);
  return { height: y + 0.5 * u, parts };
}

export function DigitNetworkDiagram() {
  const id = useId().replace(/:/g, '');
  return <figure className="rb-figure" data-figure="residual-digit-network">
    <Canvas label="The digit classifier: 64 pixel inputs, a stem to 32 features, L residual blocks that keep 32 features, a head to 10 logits and a cross-entropy loss." height={(width, fs) => drawDigitNetwork(width, fs, id).height}>
      {({ width, fs }) => <><Markers id={id} />{drawDigitNetwork(width, fs, id).parts}</>}
    </Canvas>
    <figcaption>Plain mode removes the cyan skip and returns F(hₖ) alone; the three residual modes differ only in the scale.</figcaption>
  </figure>;
}

export function AddConcatFigure() {
  const s = joinBoth();
  const cells = (values, kinds) => <span className="rb-cells">{values.map((value, i) => <span key={i} className={`rb-cell rb-cell--${kinds[i]}`}>{fmt(value)}</span>)}</span>;
  return <figure className="rb-figure" data-figure="residual-add-concat">
    <div className="rb-compare flow-columns-2">
      <section><h5>Addition (ResNet): 2 numbers</h5>{cells(s.added, ['mixed', 'mixed'])}<p>Each output mixes one <span className="rb-ink--skip">skip value</span> with its matching <span className="rb-ink--branch">correction</span>; the width never grows.</p></section>
      <section><h5>Concatenation (DenseNet): 4 numbers</h5>{cells(s.concatenated, ['skip', 'skip', 'branch', 'branch'])}<p>The <span className="rb-ink--skip">skip values</span> and the <span className="rb-ink--branch">correction</span> stay in separate positions; the next layer sees a wider input.</p></section>
    </div>
  </figure>;
}

/* ------------------------------------------------------------ Highway block: lane thickness shows the gate's split */

export function HighwayBlockDiagram() {
  const id = useId().replace(/:/g, '');
  const s = highwayBlock();
  const closedStart = highwayBlock(1, -3);
  return <figure className="rb-figure" data-figure="residual-highway">
    <Canvas label={`Highway block at x = 1: gate T = ${fmt(s.gate)}; the carry route delivers ${fmt(s.carry)}, the transform route ${fmt(s.carried)}, output ${fmt(s.output)}.`} height={(width, fs) => 18.8 * fs}>
      {({ width, fs }) => {
        const u = fs, cwid = Math.min(width - 2, 30 * u), x0 = (width - cwid) / 2;
        const xL = x0 + 0.27 * cwid, xR = x0 + 0.72 * cwid, cX = x0 + cwid / 2, r = 0.75 * u;
        const thick = weight => 1.5 + 12 * weight, tL = thick(1 - s.gate), tR = thick(s.gate);
        const parts = [];
        parts.push(<Row key="in" cx={cX} y={0.3 * u} items={[{ text: 'input x', colour: ink.input }, { rows: [[fmt(s.x)]], colour: ink.input }]} fs={u} />);
        parts.push(<Label key="gate" x={cX} y={3.2 * u} anchor="middle" fill={ink.learned}>{`gate T = sigmoid(x) = ${fmt(s.gate)}`}</Label>);
        const yf = 4.4 * u, yG = 8.9 * u, yJ = 15.2 * u;
        parts.push(<Arrow key="f0" id={id} kind="fwd" head={false} points={[[cX, 1.95 * u], [cX, 2.3 * u]]} />);
        parts.push(<Arrow key="fL" id={id} kind="skip" width={2.2} points={[[cX, yf], [xL, yf], [xL, yG - r - 0.1 * u]]} />);
        parts.push(<Arrow key="fR" id={id} kind="fwd" points={[[cX, yf], [xR, yf], [xR, 5.3 * u]]} />);
        parts.push(<circle key="dot" cx={cX} cy={yf} r={0.18 * u} fill={ink.axis} />);
        const hLines = [['H(x) = 2x = 2', ink.learned]], hw = boxWidth(hLines, u);
        parts.push(<Box key="H" x={Math.min(xR - hw / 2, x0 + cwid - hw)} y={5.4 * u} w={hw} h={1.8 * u} lines={hLines} fs={u} stroke={ink.learned} />);
        parts.push(<Arrow key="hR" id={id} kind="fwd" points={[[xR, 7.2 * u], [xR, yG - r - 0.1 * u]]} />);
        parts.push(<Label key="carry" x={xL - 0.5 * u} y={6.6 * u} anchor="end" fill={ink.input}>carry</Label>);
        parts.push(<Op key="gL" x={xL} y={yG} r={r} glyph="×" stroke={ink.learned} />);
        parts.push(<Op key="gR" x={xR} y={yG} r={r} glyph="×" stroke={ink.learned} />);
        parts.push(<Label key="gLl" x={xL - r - 0.3 * u} y={yG + 0.35 * u} anchor="end" fill={ink.learned}>1 − T</Label>);
        parts.push(<Label key="gRl" x={xR - r - 0.3 * u} y={yG + 0.35 * u} anchor="end" fill={ink.learned}>T</Label>);
        parts.push(<polyline key="lL" points={`${xL},${yG + r} ${xL},${yJ} ${cX - r - 2},${yJ}`} fill="none" stroke={ink.input} strokeWidth={tL} strokeLinejoin="round" />);
        parts.push(<polyline key="lR" points={`${xR},${yG + r} ${xR},${yJ} ${cX + r + 2},${yJ}`} fill="none" stroke={ink.computed} strokeWidth={tR} strokeLinejoin="round" />);
        parts.push(<Label key="mL" x={xL + 0.6 * u + tL / 2} y={yG + r + 1.3 * u} fill={ink.learned}>{`× ${fmt(1 - s.gate)}`}</Label>);
        parts.push(<Label key="mR" x={xR + 0.6 * u + tR / 2} y={yG + r + 1.3 * u} fill={ink.learned}>{`× ${fmt(s.gate)}`}</Label>);
        parts.push(<Label key="vL" x={xL + 0.6 * u + tL / 2} y={yG + r + 3.3 * u} fill={ink.input}>{fmt(s.carry)}</Label>);
        parts.push(<Label key="vR" x={xR + 0.6 * u + tR / 2} y={yG + r + 3.3 * u} fill={ink.computed}>{fmt(s.carried)}</Label>);
        parts.push(<Op key="join" x={cX} y={yJ} r={r} />);
        parts.push(<Arrow key="out" id={id} kind="fwd" points={[[cX, yJ + r], [cX, yJ + r + 0.9 * u]]} />);
        parts.push(<Row key="o" cx={cX} y={yJ + r + 1.0 * u} items={[{ text: 'output y', colour: ink.computed }, { rows: [[fmt(s.output)]], colour: ink.computed }]} fs={u} />);
        return <><Markers id={id} />{parts}</>;
      }}
    </Canvas>
    <figcaption>Line thickness shows each route’s share: the gate sends {fmt(s.gate)} of the transform and {fmt(1 - s.gate)} of the input. With gate bias −3 the same block gives T = {fmt(closedStart.gate)} and output {fmt(closedStart.output)}, close to x = 1: it starts mostly carrying its input.</figcaption>
  </figure>;
}

export function DegradationTable() {
  return <figure className="rb-figure" data-figure="residual-degradation">
    <CardTable caption="ImageNet validation top-1 error (%, 10-crop; lower is better), He et al. 2015, Table 2" headings={['Depth', 'Plain', 'ResNet (same layers + identity skips)']} rows={degradationTable.map(row => [`${row.depth} layers`, row.plain.toFixed(2), row.residual.toFixed(2)])} />
  </figure>;
}

export function ShortcutVariantsTable() {
  return <figure className="rb-figure" data-figure="residual-shortcut-variants">
    <CardTable caption="ResNet-110 on CIFAR-10 with every unit’s shortcut changed (He et al. 2016, Table 1 excerpt). Test error %; “fail” means above 20%." headings={['Shortcut', 'Skip ×', 'Branch ×', 'Error %']} rows={shortcutTable.map(row => [row.variant, row.shortcut, row.branch, row.error])} />
  </figure>;
}

/* ------------------------------------------------------------ a zero last layer: can the branch begin learning? */

export function ResidualZeroBranchFigure() {
  const [last, setLast] = useState('linear');
  const relu = last === 'relu';
  const gradient = relu ? [[0, 0], [0, 0]] : [[1, 2], [2, 4]];
  const spec = {
    input: { items: [{ text: 'input x', colour: ink.input }, { rows: [['1', '2']], colour: ink.input }] },
    skip: { label: 'skip · identity', value: 'x = [1, 2]' },
    branch: { title: relu ? 'branch ending in ReLU' : 'branch ending in W₂h', rows: [
      [{ text: 'h = φ(W₁x) =' }, { rows: [['1', '2']], colour: ink.computed }],
      [{ text: 'W₂', colour: ink.learned }, { rows: [['0', '0'], ['0', '0']], colour: ink.learned }, { text: '× h =' }, { rows: [['0', '0']], colour: ink.computed }],
      ...(relu ? [[{ text: 'ReLU(W₂h) =' }, { rows: [['0', '0']], colour: ink.computed }, { text: 'slope 0', colour: ink.grad }]] : []),
      [{ text: '∇W₂ =', colour: ink.grad }, { rows: grid(gradient), colour: ink.grad, stroke: ink.learned }],
    ] },
    join: 'adds F(x) = [0, 0]',
    output: { items: [{ text: 'output y', colour: ink.computed }, { rows: [['1', '2']], colour: ink.computed }] },
    after: [[{ text: 'loss ½‖y‖² = 2.5, g = y = [1, 2]', colour: ink.grad }]],
  };
  return <figure className="rb-figure" data-figure="residual-zero-branch">
    <BlockDrawing label={relu ? 'Zero last layer followed by ReLU: the block outputs x, and the gradient for W₂ is all zero.' : 'Zero last layer W₂: the block outputs x, and W₂ receives the gradient g hᵀ = [[1, 2], [2, 4]].'} spec={spec} />
    <FlowControls>
      <FlowChoice label="Branch's last operation" value={last} onChange={setLast} options={[['linear', 'Linear W₂h'], ['relu', 'ReLU after W₂h']]} />
    </FlowControls>
    <FlowReadout>{relu
      ? <>ReLU's derivative at 0 is 0 in PyTorch, so no gradient passes below it: <span className="rb-ink--backward">∇W₂ = [[0, 0], [0, 0]]</span> and <span className="rb-ink--backward">∇W₁ = 0</span>. The block passes x through, yet its branch cannot begin learning.</>
      : <>The gradient reaches the last layer: <span className="rb-ink--backward">∇W₂ = g hᵀ = [[1, 2], [2, 4]]</span>. It does not yet reach W₁, because W₂ᵀg = [0, 0]; after W₂ moves, it will.</>}</FlowReadout>
  </figure>;
}
