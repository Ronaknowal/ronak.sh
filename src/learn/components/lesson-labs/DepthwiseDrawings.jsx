// Structure drawings for Depthwise Separable & Dilated Convolutions. They follow the module
// vocabulary (docs/teaching/deep-learning-beginner/visual-vocabulary.md): cyan supplied inputs,
// amber learned weights, violet computed values, neutral white-outlined operations, thick white
// outline for the traced element.
// Every drawing is at most 336 units wide and drawn at least 1:1 in CSS pixels, so its 13-unit
// labels never render below 12 px in a 349 px reading column. Drawings made of independent
// panels draw each panel as its own SVG; the panels sit side by side when there is room and
// stack otherwise.
import { useLayoutEffect, useRef, useState } from 'react';
import { samplingSupport } from '../../data/depthwise-convolution-models.js';
import { flowNumber as f } from './LessonFlow.jsx';
import './depthwise-drawings.css';

export const signed = value => (value < 0 ? `(${f(value)})` : f(value));

/** A real subscript inside an SVG label (never smaller than 12 units). */
export const Sub = ({ children }) => <tspan baselineShift="-4" fontSize="12">{children}</tspan>;
/** A symbol with a subscript, for example <Sym s="D" i="A" /> → D_A. */
export const Sym = ({ s, i }) => <>{s}<Sub>{i}</Sub></>;

/** One drawing; `w` × `h` user units, rendered at width min(column, 1.3 w) px. */
export function Svg({ w, h, label, className = '', children }) {
  return <svg viewBox={`0 0 ${w} ${h}`} className={`dd-svg ${className}`} style={{ '--w': w }} role="img" aria-label={label}>{children}</svg>;
}
/** Independent panels: each drawn 1:1, side by side when they fit, stacked otherwise. */
export const Panels = ({ children }) => <div className="dd-panels">{children}</div>;

export function Grid({ x, y, rows, cols, cell, role, traced = [] }) {
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    cells.push(<rect key={`${r}-${c}`} x={x + c * cell} y={y + r * cell} width={cell} height={cell} className={`dd-cell dd-${role}`} />);
  }
  traced.forEach(([r, c, h = 1, w = 1], index) => cells.push(<rect key={`t${index}`} x={x + c * cell} y={y + r * cell} width={w * cell} height={h * cell} className="dd-traced" />));
  return <g>{cells}</g>;
}

export const Label = ({ x, y, children, anchor = 'start', className = '' }) =>
  <text x={x} y={y} textAnchor={anchor} className={`dd-label ${className}`}>{children}</text>;

// A row of numbered cells; `traced` outlines a run of cells, `under` writes "× w" below cells.
export function NumberCells({ x, y, values, cell = 30, role, traced = [], under = [], format = f }) {
  return <g>
    {values.map((value, i) => <g key={i}>
      <rect x={x + i * cell} y={y} width={cell} height={cell} className={`dd-cell dd-${role}`} />
      <text x={x + i * cell + cell / 2} y={y + cell / 2 + 5} textAnchor="middle" className="dd-cell-text">{format(value)}</text>
      {under[i] !== undefined && <text x={x + i * cell + cell / 2} y={y + cell + 16} textAnchor="middle" className="dd-label dd-param-text">×{f(under[i])}</text>}
    </g>)}
    {traced.length > 0 && <rect x={x + traced[0] * cell} y={y} width={traced.length * cell} height={cell} className="dd-traced" />}
  </g>;
}

export const ArrowDefs = ({ id }) => <defs>
  <marker id={`${id}-fwd`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 Z" className="dd-head-fwd" /></marker>
  <marker id={`${id}-back`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 Z" className="dd-head-back" /></marker>
</defs>;
export const Arrow = ({ id, d, back = false }) => <path d={d} className={back ? 'dd-back' : 'dd-wire'} markerEnd={`url(#${id}-${back ? 'back' : 'fwd'})`} />;

/* §1 Standard convolution versus depthwise + pointwise on real C × H × W tensors -------- */
// Both drawings run top to bottom: the two input channels, the learned slices, then the outputs.
function InputPair({ y }) {
  return <>
    <Label x={68.5} y={y - 8} anchor="middle" className="dd-input-text">channel A · 5 × 5</Label>
    <Grid x={36} y={y} rows={5} cols={5} cell={13} role="input" traced={[[0, 0, 3, 3]]} />
    <Label x={268.5} y={y - 8} anchor="middle" className="dd-input-text">channel B · 5 × 5</Label>
    <Grid x={236} y={y} rows={5} cols={5} cell={13} role="input" traced={[[0, 0, 3, 3]]} />
  </>;
}

function OutputMap({ cx, y, label }) {
  return <g>
    <Grid x={cx - 21} y={y} rows={3} cols={3} cell={14} role="computed" traced={[[0, 0]]} />
    <Label x={cx} y={y + 58} anchor="middle" className="dd-computed-text">{label}</Label>
  </g>;
}

const Sigma = ({ cx, cy, r = 13 }) => <g>
  <circle cx={cx} cy={cy} r={r} className="dd-op" />
  <text x={cx} y={cy + 5} textAnchor="middle" className="dd-op-text">Σ</text>
</g>;

export function TensorAnatomyFigure({ kind }) {
  if (kind === 'standard') {
    // Each output channel owns one 3×3 slice per input channel: 2 outputs × 2 inputs = 4 slices.
    const slices = [[0, 'A', 46], [0, 'B', 89], [1, 'A', 214], [1, 'B', 257]];
    return <figure className="dd-figure" data-figure="standard-tensor-anatomy">
      <Svg w={336} h={336} label="Standard convolution drawn top to bottom, with two input channels and two output channels. Each input channel's 3 by 3 window is wired to both output kernels. Kernel 0 owns two 3 by 3 slices, one for A and one for B, summed into output map 0; kernel 1 owns two different slices summed into output map 1. Four slices in all.">
        <InputPair y={26} />
        {slices.map(([o, name, x]) => <g key={`${o}${name}`}>
          <line x1={name === 'A' ? 55.5 : 255.5} y1={91} x2={x + 16.5} y2={150} className="dd-wire" />
          <Grid x={x} y={150} rows={3} cols={3} cell={11} role="param" />
          <Label x={name === 'A' ? x - 6 : x + 39} y={172} anchor={name === 'A' ? 'end' : 'start'} className="dd-param-text">{name}</Label>
          <line x1={x + 16.5} y1={183} x2={o ? 252 : 84} y2={202} className="dd-wire" />
        </g>)}
        <Sigma cx={84} cy={215} /><Sigma cx={252} cy={215} />
        <Label x={66} y={220} anchor="end" className="dd-param-text">kernel 0</Label>
        <Label x={270} y={220} className="dd-param-text">kernel 1</Label>
        <line x1={84} y1={228} x2={84} y2={245} className="dd-wire" /><line x1={252} y1={228} x2={252} y2={245} className="dd-wire" />
        <OutputMap cx={84} y={245} label="output 0" />
        <OutputMap cx={252} y={245} label="output 1" />
        <Label x={168} y={330} anchor="middle" className="dd-note">4 slices = 2 inputs × 2 outputs</Label>
      </Svg>
    </figure>;
  }
  return <figure className="dd-figure" data-figure="separable-tensor-anatomy">
    <Svg w={336} h={424} label="Depthwise then pointwise, drawn top to bottom, with two input and two output channels. Above a dashed line, each input channel's window is filtered only by its own 3 by 3 filter, D A or D B, making filtered maps z A and z B. Below the line, a 1 by 1 pointwise step reads one position in both filtered maps and mixes them twice, with two different pairs of amber weights P0 and P1, into output channels 0 and 1. The two spatial filters are shared by both outputs; only the mixing weights differ.">
      <InputPair y={42} />
      <Label x={168} y={132} anchor="middle" className="dd-heading">depthwise:</Label>
      <Label x={168} y={148} anchor="middle" className="dd-heading">each channel</Label>
      <Label x={168} y={164} anchor="middle" className="dd-heading">alone</Label>
      {[['A', 68.5, 'end', -1], ['B', 268.5, 'start', 1]].map(([name, cx, anchor, side]) => <g key={name}>
        <line x1={cx} y1={107} x2={cx} y2={130} className="dd-wire" />
        <Grid x={cx - 18} y={130} rows={3} cols={3} cell={12} role="param" />
        <Label x={cx + side * 25} y={153} anchor={anchor} className="dd-param-text"><Sym s="D" i={name} /></Label>
        <line x1={cx} y1={166} x2={cx} y2={190} className="dd-wire" />
        <Grid x={cx - 21} y={190} rows={3} cols={3} cell={14} role="computed" traced={[[0, 0]]} />
        <Label x={cx + side * 28} y={215} anchor={anchor} className="dd-computed-text"><Sym s="z" i={name} /></Label>
        <line x1={cx} y1={232} x2={cx} y2={272} className="dd-weight-wire" />
        <circle cx={cx} cy={272} r={3} className="dd-dot-param" />
      </g>)}
      <line x1={0} y1={244} x2={336} y2={244} className="dd-divider" />
      <Label x={168} y={264} anchor="middle" className="dd-heading">pointwise 1×1: mix</Label>
      {[[68.5, 68.5], [268.5, 68.5], [68.5, 268.5], [268.5, 268.5]].map(([from, to]) => <line key={`${from}${to}`} x1={from} y1={272} x2={to} y2={from === to ? 317 : 319} className="dd-weight-wire" />)}
      <Label x={58} y={302} anchor="end" className="dd-param-text">P₀</Label>
      <Label x={279} y={302} className="dd-param-text">P₁</Label>
      <Sigma cx={68.5} cy={330} /><Sigma cx={268.5} cy={330} />
      <line x1={68.5} y1={343} x2={68.5} y2={354} className="dd-wire" /><line x1={268.5} y1={343} x2={268.5} y2={354} className="dd-wire" />
      <OutputMap cx={68.5} y={354} label="output 0" />
      <OutputMap cx={268.5} y={354} label="output 1" />
    </Svg>
    <figcaption className="dd-caption">Two shared spatial filters; each output adds only its own two mixing weights.</figcaption>
  </figure>;
}

/* §2 Groups between dense and depthwise, and channel shuffle ---------------------------- */
const wireX = [24, 58, 92, 126];
const connected = (groups, i, o) => Math.floor(i / (4 / groups)) === Math.floor(o / (4 / groups));

export function GroupWiringFigure() {
  const panels = [[1, 'groups 1 (dense)', 16], [2, 'groups 2', 8], [4, 'groups 4 (depthwise)', 4]];
  return <figure className="dd-figure" data-figure="group-wiring">
    <Panels>{panels.map(([groups, title, slices]) => {
      const size = 4 / groups;
      return <Svg key={groups} w={150} h={172} className="dd-panel" label={`${title}: input channels i0 to i3 on top, output channels o0 to o3 below, each group in a dashed box; ${slices} kernel slices.`}>
        {Array.from({ length: groups }, (_, g) => <rect key={g} x={wireX[g * size] - 17} y={12} width={(size - 1) * 34 + 34} height={116} className="dd-group-box" />)}
        {wireX.flatMap((xi, i) => wireX.map((xo, o) => connected(groups, i, o) && <line key={`${i}${o}`} x1={xi} y1={39} x2={xo} y2={101} className="dd-weight-wire" />))}
        {wireX.map((x, i) => <g key={`i${i}`}><circle cx={x} cy={28} r={11} className="dd-node dd-node-input" /><text x={x} y={32} textAnchor="middle" className="dd-node-text">i{i}</text></g>)}
        {wireX.map((x, o) => <g key={`o${o}`}><circle cx={x} cy={112} r={11} className="dd-node dd-node-computed" /><text x={x} y={116} textAnchor="middle" className="dd-node-text">o{o}</text></g>)}
        <Label x={75} y={150} anchor="middle">{title}</Label>
        <Label x={75} y={167} anchor="middle" className="dd-param-text">{slices} kernel slices</Label>
      </Svg>;
    })}</Panels>
  </figure>;
}

const shufflePermutation = [0, 2, 1, 3]; // reshape (2 groups, 2 channels), transpose, flatten
function ShufflePanel({ shuffle }) {
  const x = [78, 112, 146, 180];
  const rows = [36, 96, 140, 200];
  const reach1 = new Set([0, 1, 2, 3].filter(o => connected(2, 0, o)));
  const after = shuffle ? shufflePermutation : [0, 1, 2, 3];
  const reach2 = new Set([0, 1, 2, 3].filter(position => reach1.has(after[position])));
  const reach3 = new Set([0, 1, 2, 3].filter(o => [...reach2].some(i => connected(2, i, o))));
  const lines = [];
  for (let i = 0; i < 4; i++) for (let o = 0; o < 4; o++) {
    if (!connected(2, i, o)) continue;
    lines.push(<line key={`a${i}${o}`} x1={x[i]} y1={rows[0] + 11} x2={x[o]} y2={rows[1] - 11} className={i === 0 ? 'dd-reach-wire' : 'dd-weight-wire dd-faint'} />);
    lines.push(<line key={`b${i}${o}`} x1={x[i]} y1={rows[2] + 11} x2={x[o]} y2={rows[3] - 11} className={reach2.has(i) ? 'dd-reach-wire' : 'dd-weight-wire dd-faint'} />);
  }
  for (let position = 0; position < 4; position++) {
    lines.push(<line key={`s${position}`} x1={x[after[position]]} y1={rows[1] + 11} x2={x[position]} y2={rows[2] - 11} className={reach1.has(after[position]) ? 'dd-reach-wire' : 'dd-wire dd-faint'} />);
  }
  const node = (row, index, label, reached, role) => <g key={`${row}${index}`}>
    <circle cx={x[index]} cy={rows[row]} r={11} className={`dd-node dd-node-${role}${reached ? ' dd-node-reached' : ''}`} />
    <text x={x[index]} y={rows[row] + 4} textAnchor="middle" className="dd-node-text">{label}</text>
  </g>;
  const boxes = [0, 2].flatMap(row => [0, 1].map(g => <rect key={`${row}${g}`} x={x[g * 2] - 16} y={rows[row] - 15} width={66} height={rows[row + 1] - rows[row] + 30} className="dd-group-box" />));
  const title = shuffle ? 'shuffle between layers' : 'no shuffle';
  return <Svg w={206} h={236} className="dd-panel" label={shuffle
    ? 'With a shuffle that reorders the channels to 0, 2, 1, 3 between two grouped layers of 2 groups, channel 0\'s white paths enter both groups of the second layer and reach all 4 outputs.'
    : 'Without a shuffle, channel 0\'s white paths through two grouped layers of 2 groups stay inside the first group and reach outputs 0 and 1 only.'}>
    <Label x={129} y={16} anchor="middle" className="dd-heading">{title}</Label>
    {boxes}{lines}
    {[0, 1, 2, 3].map(i => node(0, i, i, i === 0, 'input'))}
    {[0, 1, 2, 3].map(i => node(1, i, i, reach1.has(i), 'computed'))}
    {[0, 1, 2, 3].map(i => node(2, i, after[i], reach2.has(i), 'computed'))}
    {[0, 1, 2, 3].map(i => node(3, i, i, reach3.has(i), 'computed'))}
    <Label x={2} y={70} className="dd-row-label">layer 1</Label>
    <Label x={2} y={122} className="dd-row-label">reorder</Label>
    <Label x={2} y={174} className="dd-row-label">layer 2</Label>
    <Label x={4} y={230}>channel 0 reaches {reach3.size} of 4</Label>
  </Svg>;
}

export function ChannelShuffleFigure() {
  return <figure className="dd-figure" data-figure="channel-shuffle">
    <Panels><ShufflePanel shuffle={false} /><ShufflePanel shuffle /></Panels>
  </figure>;
}

/* §3 A dilated 3 × 3 kernel on an image grid ------------------------------------------- */
export function DilatedKernelsFigure() {
  const cell = 12;
  return <figure className="dd-figure" data-figure="dilated-kernels-2d">
    <Panels>{[1, 2, 4].map(d => {
      const x0 = 8, y0 = 6;
      const taps = [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => [4 + a * d, 4 + b * d]));
      return <Svg key={d} w={124} h={172} className="dd-panel" label={`A 9 by 9 input grid with the nine taps of a 3 by 3 kernel at dilation ${d} around the centre cell, spanning ${2 * d + 1} by ${2 * d + 1}; still 9 weights.`}>
        <Grid x={x0} y={y0} rows={9} cols={9} cell={cell} role="input" />
        {taps.map(([r, c]) => <rect key={`${r}-${c}`} x={x0 + c * cell + 1.5} y={y0 + r * cell + 1.5} width={cell - 3} height={cell - 3} className="dd-tap" />)}
        <rect x={x0 + (4 - d) * cell - 3} y={y0 + (4 - d) * cell - 3} width={(2 * d + 1) * cell + 6} height={(2 * d + 1) * cell + 6} className="dd-span" />
        <rect x={x0 + 4 * cell} y={y0 + 4 * cell} width={cell} height={cell} className="dd-traced" />
        <Label x={62} y={136} anchor="middle">dilation {d}</Label>
        <Label x={62} y={152} anchor="middle" className="dd-note">span {2 * d + 1} × {2 * d + 1}</Label>
        <Label x={62} y={168} anchor="middle" className="dd-param-text">9 weights</Label>
      </Svg>;
    })}</Panels>
  </figure>;
}

/* §3 Gridding: reachable 2D sites after three serial layers ---------------------------- */
export function GriddingFigure() {
  const cell = 9;
  return <figure className="dd-figure" data-figure="gridding-2d">
    <Panels>{[[2, 2, 2], [1, 2, 4]].map(rates => {
      const support = samplingSupport(rates);
      const sites = new Set(support.sites);
      const x0 = 7.5, y0 = 6;
      const half = (support.width - 1) / 2;
      const cells = [];
      for (let r = -7; r <= 7; r++) for (let c = -7; c <= 7; c++) {
        const reached = sites.has(r) && sites.has(c);
        cells.push(<rect key={`${r}${c}`} x={x0 + (c + 7) * cell + 1} y={y0 + (r + 7) * cell + 1} width={cell - 2} height={cell - 2} className={reached ? 'dd-reached' : 'dd-hole'} />);
      }
      return <Svg key={rates.join()} w={150} h={182} className="dd-panel" label={`A 15 by 15 grid of offsets −7 to 7 around one output. Rates ${rates.join(', ')}: ${sites.size ** 2} of the ${support.width ** 2} sites inside the dashed bounding box are reached.`}>
        {cells}
        <rect x={x0 + (7 - half) * cell} y={y0 + (7 - half) * cell} width={support.width * cell} height={support.width * cell} className="dd-span" />
        <rect x={x0 + 7 * cell} y={y0 + 7 * cell} width={cell} height={cell} className="dd-traced" />
        <Label x={75} y={158} anchor="middle">rates {rates.join(', ')}</Label>
        <Label x={75} y={175} anchor="middle" className="dd-computed-text">{sites.size ** 2} of {support.width ** 2} in the box</Label>
      </Svg>;
    })}</Panels>
  </figure>;
}

/* §5 Bottleneck versus inverted residual, drawn to scale -------------------------------- */
const channelWidth = channels => channels * 0.47;
function BlockColumn({ id, center, width, title, tensors, ops, skip, note, label }) {
  const tops = [30, 130, 230, 352];
  return <Svg w={width} h={420} className="dd-panel" label={label}>
    <defs><marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" className="dd-head-fwd" /></marker></defs>
    <Label x={center} y={16} anchor="middle" className="dd-heading">{title}</Label>
    {tensors.map(([channels, side, height], index) => {
      const w = channelWidth(channels);
      return <g key={index}>
        <rect x={center - w / 2} y={tops[index]} width={w} height={height} className={`dd-slab ${index === 0 ? 'dd-slab-input' : 'dd-slab-computed'}`} />
        <Label x={center} y={tops[index] + height + 14} anchor="middle" className={index === 0 ? 'dd-input-text' : 'dd-computed-text'}>{channels} × {side} × {side}</Label>
      </g>;
    })}
    {ops.map(([name, weights], index) => <g key={name}>
      <Label x={center} y={tops[index] + (tensors[index][2] + 34)} anchor="middle">{name}</Label>
      <Label x={center} y={tops[index] + (tensors[index][2] + 52)} anchor="middle" className="dd-param-text">{weights} weights</Label>
      <path d={`M ${center} ${tops[index] + tensors[index][2] + 57} V ${tops[index + 1] - (skip && index === 2 ? 24 : 3)}`} className="dd-wire" markerEnd={skip && index === 2 ? undefined : `url(#${id})`} />
    </g>)}
    {skip && <g>
      <circle cx={center} cy={tops[3] - 13} r={9} className="dd-op" />
      <path d={`M ${center - 5.5} ${tops[3] - 13} H ${center + 5.5} M ${center} ${tops[3] - 18.5} V ${tops[3] - 7.5}`} className="dd-op-stroke" />
      <path d={`M ${center} ${tops[3] - 4} V ${tops[3] - 1}`} className="dd-wire" />
      <path d={`M ${center - 62} ${tops[0] + 13} H ${center - 76} V ${tops[3] - 13} H ${center - 11}`} className="dd-skip" markerEnd={`url(#${id})`} />
      <Label x={center - 70} y={tops[3] - 22} className="dd-note">skip</Label>
    </g>}
    <Label x={center} y={412} anchor="middle" className="dd-note">{note}</Label>
  </Svg>;
}

export function BlockShapesFigure() {
  return <figure className="dd-figure" data-figure="block-shapes">
    <Panels>
      <BlockColumn id="dd-block-head-a" center={110} width={204} title="ResNet-50 bottleneck" tensors={[[256, 56, 26], [64, 56, 26], [64, 56, 26], [256, 56, 26]]}
        ops={[['1×1 reduce', '16,384'], ['3×3 standard', '36,864'], ['1×1 expand', '16,384']]} skip note="⊕ adds the input back"
        label="A ResNet-50 bottleneck at 56 by 56, drawn with tensor width proportional to channel count: 256 channels narrow to 64 with a 1 by 1, a 3 by 3 works on 64, a 1 by 1 widens back to 256, and a skip path adds the input at a plus node." />
      <BlockColumn id="dd-block-head-b" center={100} width={200} title="Inverted residual, stride 2" tensors={[[32, 14, 26], [192, 14, 26], [192, 7, 13], [32, 7, 13]]}
        ops={[['1×1 expand ×6', '6,144'], ['3×3 depthwise, stride 2', '1,728'], ['1×1 linear projection', '6,144']]} note="shapes change: no skip"
        label="A MobileNet V2 inverted residual with stride 2: 32 channels at 14 by 14 widen to 192, a 3 by 3 depthwise step with stride 2 halves the grid to 7 by 7, drawn as a shorter slab, and a linear 1 by 1 projection narrows back to 32. Its shapes change, so it has no skip." />
    </Panels>
  </figure>;
}

/* §5 Output stride: how a backbone keeps a finer grid ------------------------------------ */
export function OutputStrideFigure() {
  const rows = [['output stride 32', [56, 28, 14, 7], ['', '', '', '']], ['output stride 16', [56, 28, 14, 14], ['', '', '', 'd = 2']], ['output stride 8', [56, 28, 28, 28], ['', '', 'd = 2', 'd = 4']]];
  const side = grid => grid * 0.7;
  return <figure className="dd-figure" data-figure="output-stride">
    <Svg w={290} h={272} label="ResNet's last four stages drawn as squares sized by their grid, for a 224 by 224 input. Output stride 32: grids 56, 28, 14, 7. Output stride 16: the last stage keeps 14 by 14 by removing its stride and dilating its 3 by 3 convolutions by 2. Output stride 8: the last two stages keep 28 by 28, dilated by 2 and 4.">
      {rows.map(([title, grids, dilation], r) => {
        const y = 4 + r * 88;
        return <g key={title}>
          <Label x={4} y={y + 13} className="dd-heading">{title}</Label>
          {grids.map((grid, s) => {
            const x = 8 + s * 72, size = side(grid), cy = y + 44;
            return <g key={s}>
              <rect x={x} y={cy - size / 2} width={size} height={size} className={`dd-slab ${dilation[s] ? 'dd-slab-dilated' : 'dd-slab-computed'}`} />
              <Label x={x + size + 4} y={cy + 5} className="dd-note">{grid}</Label>
              {dilation[s] && <Label x={x + size / 2} y={cy + Math.max(size / 2, 10) + 22} anchor="middle" className="dd-param-text">{dilation[s]}</Label>}
            </g>;
          })}
        </g>;
      })}
    </Svg>
    <figcaption className="dd-caption">224 × 224 input; ResNet stages 2–5 drawn to scale. Amber dashed squares with an amber d are dilated stages.</figcaption>
  </figure>;
}

/* §5 Parallel ASPP branches over one feature map ---------------------------------------- */
export function AsppBranchesFigure() {
  const centers = [36, 102, 168, 234, 300];
  const branches = [['1×1', 'centre'], ['3×3', 'rate 6'], ['3×3', 'rate 12'], ['3×3', 'rate 18'], ['avg', 'pool', '1×1', 'resize']];
  return <figure className="dd-figure" data-figure="aspp-branches">
    <Svg w={336} h={338} label="One feature map, C by H by W, feeds five parallel branches: a 1 by 1 convolution, three 3 by 3 convolutions at rates 6, 12 and 18, and an image-pooling branch that averages the whole map to 1 by 1, projects it with a 1 by 1 and resizes it back to H by W. Each branch makes B channels at H by W. The five results are concatenated into 5B channels, and a 1 by 1 projection mixes them back to B channels.">
      <rect x={93} y={8} width={150} height={22} className="dd-slab dd-slab-input" />
      <Label x={168} y={46} anchor="middle" className="dd-input-text">feature map C × H × W</Label>
      {centers.map((x, index) => <g key={x}>
        <line x1={168} y1={52} x2={x} y2={64} className="dd-wire" />
        <rect x={x - 31} y={64} width={62} height={72} rx={6} className="dd-op" />
        {branches[index].map((line, k) => <Label key={k} x={x} y={(branches[index].length === 2 ? 95 : 82) + k * 16} anchor="middle" className="dd-op-text-small">{line}</Label>)}
        <line x1={x} y1={136} x2={x} y2={148} className="dd-wire" />
        <rect x={x - 26} y={148} width={52} height={14} className="dd-slab dd-slab-computed" />
        <Label x={x} y={180} anchor="middle" className="dd-computed-text">B×H×W</Label>
        <line x1={x} y1={186} x2={68 + index * 50} y2={208} className="dd-wire" />
      </g>)}
      {centers.map((x, index) => <rect key={`c${x}`} x={43 + index * 50} y={208} width={50} height={16} className="dd-slab dd-slab-computed" />)}
      <Label x={168} y={244} anchor="middle" className="dd-computed-text">‖ concatenate: 5B × H × W</Label>
      <line x1={168} y1={250} x2={168} y2={260} className="dd-wire" />
      <rect x={88} y={260} width={160} height={26} rx={6} className="dd-op" />
      <Label x={168} y={278} anchor="middle" className="dd-op-text-small">1×1 projection: 5B → B</Label>
      <line x1={168} y1={286} x2={168} y2={296} className="dd-wire" />
      <rect x={142} y={296} width={52} height={14} className="dd-slab dd-slab-computed" />
      <Label x={168} y={330} anchor="middle" className="dd-computed-text">output B × H × W</Label>
    </Svg>
  </figure>;
}

/* §5 Where rates 6, 12 and 18 land on a 33 × 33 map ------------------------------------ */
export const footprintMap = 33;
export const footprintRates = [6, 12, 18];
export function footprintTaps(rate, centre = 16) {
  return [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => [centre + a * rate, centre + b * rate]))
    .map(([r, c]) => ({ r, c, inside: r >= 0 && c >= 0 && r < footprintMap && c < footprintMap }));
}

const FootprintMark = ({ rate, x, y, inside }) => {
  const cls = `dd-mark dd-mark-${rate}${inside ? '' : ' dd-mark-outside'}`;
  if (rate === 6) return <circle cx={x} cy={y} r={3.6} className={cls} />;
  if (rate === 12) return <rect x={x - 3.4} y={y - 3.4} width={6.8} height={6.8} className={cls} />;
  return <path d={`M ${x} ${y - 4.6} L ${x + 4.6} ${y} L ${x} ${y + 4.6} L ${x - 4.6} ${y} Z`} className={cls} />;
};

export function AsppFootprintFigure() {
  const cell = 7, origin = 30;
  const at = position => origin + position * cell + cell / 2;
  const lines = [];
  for (let i = 0; i <= footprintMap; i++) {
    lines.push(<line key={`h${i}`} x1={origin} y1={origin + i * cell} x2={origin + footprintMap * cell} y2={origin + i * cell} className="dd-fine" />);
    lines.push(<line key={`v${i}`} x1={origin + i * cell} y1={origin} x2={origin + i * cell} y2={origin + footprintMap * cell} className="dd-fine" />);
  }
  return <figure className="dd-figure" data-figure="aspp-footprints">
    <Svg w={291} h={326} label="A 33 by 33 feature map with the output position at its centre, outlined in white; all three rates share that centre tap. Rate 6 taps, circles, and rate 12 taps, squares, all land inside the map. The other eight rate 18 taps, diamonds, fall two cells outside the map, in zero padding, drawn hollow.">
      <rect x={origin} y={origin} width={footprintMap * cell} height={footprintMap * cell} className="dd-map" />
      {lines}
      {footprintRates.flatMap(rate => footprintTaps(rate).filter(({ r, c }) => r !== 16 || c !== 16).map((tap, index) => <FootprintMark key={`${rate}-${index}`} rate={rate} x={at(tap.c)} y={at(tap.r)} inside={tap.inside} />))}
      <rect x={origin + 16 * cell - 1.5} y={origin + 16 * cell - 1.5} width={cell + 3} height={cell + 3} className="dd-traced" />
      <FootprintMark rate={6} x={36} y={296} inside /><Label x={46} y={301} className="dd-rate-6">rate 6</Label>
      <FootprintMark rate={12} x={124} y={296} inside /><Label x={134} y={301} className="dd-rate-12">rate 12</Label>
      <FootprintMark rate={18} x={212} y={296} inside /><Label x={222} y={301} className="dd-rate-18">rate 18</Label>
      <FootprintMark rate={18} x={36} y={318} inside={false} /><Label x={46} y={323} className="dd-note">in zero padding</Label>
      <rect x={168} y={312} width={10} height={10} className="dd-traced" /><Label x={186} y={323} className="dd-note">output</Label>
    </Svg>
    <figcaption className="dd-caption">33 × 33 map. The white outline is the output position and the centre tap all three rates share; hollow marks are taps that land in zero padding.</figcaption>
  </figure>;
}

/* §6 One trained 12 × 9 matrix, its singular values, and its rank-2 factors -------------- */
// Seed 1, dilation 1, second-layer weights for input channel 0 (digit-inference.json),
// rounded to two decimals; scripts/verify-depthwise-drawings.py recomputes every value.
export const svdMatrix = [[-0.25, -0.17, 0.15, -0.22, 0.2, 0.1, -0.2, 0.25, -0.15], [-0.19, -0.16, 0.04, -0.26, 0.12, 0.16, 0.29, 0.16, -0.14], [0.25, 0.15, 0.2, 0.29, 0.32, 0.31, -0.21, -0.09, 0.28], [-0.13, 0.23, 0.12, -0.29, 0.2, 0.18, -0.01, 0.11, -0.18], [0.24, 0.22, -0.18, 0.2, -0.16, -0.2, -0.16, -0.17, 0.08], [0.14, 0.35, 0.09, 0.3, 0.26, 0.12, -0.23, -0.14, -0.26], [-0.31, 0.29, 0.26, -0.41, 0.15, 0.11, 0.14, 0.19, -0.3], [0.2, 0.11, 0.17, 0.14, 0.3, 0.32, -0.25, 0.22, 0.21], [-0.06, 0.35, 0.18, 0.2, 0.15, 0.33, 0.18, 0.13, 0.3], [-0.16, -0.12, -0.12, 0.23, 0.06, 0.04, 0.24, 0.22, 0.28], [0.26, 0.32, 0.3, 0.32, 0.16, 0.23, 0.19, 0.26, -0.21], [0.21, 0.24, 0.22, 0.19, 0.17, 0.23, -0.24, -0.3, 0.07]];
export const svdValues = [1.414, 1.202, 0.831, 0.664, 0.472, 0.347, 0.299, 0.19, 0.076];
export const svdPatterns = [[0.36, 0.46, 0.29, 0.47, 0.35, 0.39, -0.22, -0.05, 0.15], [-0.36, 0.17, 0.36, -0.42, 0.34, 0.35, 0.19, 0.41, -0.32]];
export const keptEnergy = m => svdValues.slice(0, m).reduce((s, v) => s + v * v, 0) / svdValues.reduce((s, v) => s + v * v, 0);

const fixed2 = value => (value < 0 ? '−' : '') + Math.abs(value).toFixed(2);
const signedClass = value => Math.abs(value) < 0.005 ? 'dd-zero' : value < 0 ? 'dd-negative' : 'dd-positive';

/** Width of an element and the root font size, kept current. */
export function useBox() {
  const ref = useRef(null);
  const [box, setBox] = useState({ width: 0, rem: 16 });
  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = ref.current.clientWidth;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setBox(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    update();
    return () => observer.disconnect();
  }, []);
  return [ref, box];
}

// A value grid shows all its columns when they fit; otherwise it splits the nine taps into the
// three rows of the 3×3 kernel, drawn as separate 12 × 3 blocks that wrap.
function ValueGrid({ values, label, columns }) {
  const [ref, { width, rem }] = useBox();
  const need = columns * 3.1 * rem;
  const split = columns === 9 && width > 0 && width < need;
  const blocks = split ? [0, 1, 2].map(k => ({ title: `kernel row ${k + 1}: taps ${3 * k + 1}–${3 * k + 3}`, cols: [3 * k, 3 * k + 1, 3 * k + 2] }))
    : [{ title: null, cols: Array.from({ length: columns }, (_, i) => i) }];
  return <div className="dd-value-block" ref={ref}><p className="dd-grid-label">{label}</p>
    <div className="dd-value-blocks">{blocks.map(block => <div key={block.title || 'all'}>
      {block.title && <p className="dd-grid-sub">{block.title}</p>}
      <div className="dd-value-grid" style={{ '--cols': block.cols.length }}>{values.flatMap((row, r) => block.cols.map(c => <span key={`${r}-${c}`} className={signedClass(row[c])}>{fixed2(row[c])}</span>))}</div>
    </div>)}</div></div>;
}

export function SvdMatrixFigure() {
  return <figure className="dd-figure" data-figure="trained-weight-matrix">
    <ValueGrid values={svdMatrix} columns={9} label="W for input channel 0: 12 rows (output filters) × 9 columns (taps of a 3×3 kernel, read row by row)" />
  </figure>;
}

export function SvdSpectrumFigure({ kept = 2 }) {
  const height = value => value / svdValues[0] * 104;
  const share = Math.round(keptEnergy(kept) * 100);
  return <figure className="dd-figure" data-figure="singular-values-and-factors">
    <Svg w={336} h={190} label={`Bar chart of the nine singular values of W, from largest to smallest: ${svdValues.join(', ')}. The first ${kept} bars are filled to show the patterns kept; the remaining bars are dashed outlines, the discarded patterns. Keeping ${kept} keeps ${share} percent of the squared weight energy.`}>
      <line x1={30} y1={140} x2={332} y2={140} className="dd-axis" />
      {svdValues.map((value, index) => {
        const x = 40 + index * 32, h = height(value);
        return <g key={index}>
          <rect x={x} y={140 - h} width={22} height={h} className={index < kept ? 'dd-bar-kept' : 'dd-bar-dropped'} />
          <text x={x + 11} y={134 - h} textAnchor="middle" className="dd-label dd-bar-value">{value.toFixed(2)}</text>
          <text x={x + 11} y={158} textAnchor="middle" className="dd-label">σ<Sub>{index + 1}</Sub></text>
        </g>;
      })}
      <Label x={332} y={16} anchor="end" className="dd-param-text">kept: {share}% of Σσ²</Label>
      <Label x={4} y={184} className="dd-param-text">filled: kept (m = {kept})</Label>
      <Label x={332} y={184} anchor="end" className="dd-note">dashed: discarded</Label>
    </Svg>
    <Svg w={336} h={132} label={`Shapes of the factorization: W, 12 rows by 9 columns, approximately equals P, 12 rows by ${kept} columns, times D, ${kept} rows by 9 columns. Each row of D is one 3 by 3 depthwise filter; each column of P holds that pattern's 12 mixing weights.`}>
      <Grid x={8} y={10} rows={12} cols={9} cell={8} role="param" />
      <Label x={44} y={124} anchor="middle">W · 12 × 9</Label>
      <text x={98} y={62} textAnchor="middle" className="dd-op-text">≈</text>
      <Grid x={118} y={10} rows={12} cols={kept} cell={8} role="param" />
      <Label x={126} y={124} anchor="middle" className="dd-label-p">P · 12 × {kept}</Label>
      <text x={152} y={62} textAnchor="middle" className="dd-op-text">×</text>
      <Grid x={168} y={46} rows={kept} cols={9} cell={8} role="param" />
      <Label x={204} y={82} anchor="middle">D · {kept} × 9</Label>
      <line x1={242} y1={50} x2={270} y2={25} className="dd-wire" />
      {kept > 1 && <line x1={242} y1={58} x2={270} y2={81} className="dd-wire" />}
      {svdPatterns.slice(0, kept).map((_, index) => <g key={index}>
        <Grid x={276} y={10 + index * 56} rows={3} cols={3} cell={10} role="param" />
        <Label x={291} y={56 + index * 56} anchor="middle">filter {index + 1}</Label>
      </g>)}
    </Svg>
    <div className="flow-columns-2">{svdPatterns.slice(0, kept).map((pattern, index) =>
      <ValueGrid key={index} columns={3} values={[pattern.slice(0, 3), pattern.slice(3, 6), pattern.slice(6, 9)]} label={`Row ${index + 1} of D as a 3×3 depthwise filter (σ${['₁', '₂'][index]} = ${svdValues[index].toFixed(2)})`} />)}</div>
  </figure>;
}
