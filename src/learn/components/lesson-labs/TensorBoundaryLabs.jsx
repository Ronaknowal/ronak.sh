import { useState } from 'react';
import { pairedAndCross, tensorBoundary } from '../../data/tensor-boundary-models.js';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Box, Canvas, Choice, Cut, Key, Label, Lines, Markers, Slider, boxSize, ink, list, round, textWidth, wrap,
} from './tensor-reading-flow/TensorShared.jsx';
import {
  AffineTensorFigure, BREAK, DeviceDtypeFigure, Flow, PullbackFigure, StorageGraphFigure, cellStyle, flowLayout, gridItem, opItem,
} from './tensor-reading-flow/TensorFigures.jsx';

/* The tensor-contract lesson's two investigations. Each reads: drawing, controls,
 * live readout. Colour roles are declared in tensor-reading-flow/TensorShared.jsx. */

export { AffineTensorFigure, PullbackFigure, StorageGraphFigure, DeviceDtypeFigure };

/* ============================================================ §2 broadcasting pairs */

const predictions = [1, 3];

function broadcastParts(W, fs, y) {
  const c = textWidth('−4.75', fs) + 0.6 * fs;
  const g = spec => gridItem({ c, ...spec }, fs);
  const pStyle = () => cellStyle.computed;
  const yStyle = () => cellStyle.data;
  const paired = flowLayout([
    g({ label: 'p [2,1]', colour: ink.computed, rows: 2, cols: 1, style: pStyle, text: r => round(predictions[r]) }),
    opItem('−', fs),
    g({ label: 'y[:, None]', colour: ink.data, rows: 2, cols: 1, style: yStyle, text: r => round(y[r]) }),
    opItem('→', fs),
    g({ label: 'r [2,1]', colour: ink.computed, rows: 2, cols: 1, style: pStyle, trace: { cells: [[0, 0], [1, 0]] },
      text: r => round(predictions[r] - y[r]) }),
  ], W, fs);
  const cross = flowLayout([
    g({ label: 'p stretched', colour: ink.computed, rows: 2, cols: 2, style: (r, k) => (k === 0 ? cellStyle.computed : cellStyle.ghost),
      text: r => round(predictions[r]), textColour: (r, k) => (k === 0 ? ink.text : ink.muted) }),
    opItem('−', fs),
    g({ label: 'y stretched', colour: ink.data, rows: 2, cols: 2, style: r => (r === 0 ? cellStyle.data : cellStyle.ghost),
      text: (r, k) => round(y[k]), textColour: r => (r === 0 ? ink.text : ink.muted) }),
    opItem('→', fs),
    g({ label: 'r [2,2]', colour: ink.computed, rows: 2, cols: 2, style: (r, k) => (r === k ? cellStyle.computed : cellStyle.faded),
      trace: { cells: [[0, 0], [1, 1]] }, text: (r, k) => round(predictions[r] - y[k]), textColour: (r, k) => (r === k ? ink.text : ink.muted) }),
    BREAK,
  ], W, fs);
  const slot = 2.2 * fs;
  const nameW = textWidth('p − y', fs) + 0.8 * fs;
  const note = wrap('A missing leading axis counts as 1, and each 1 stretches to the other length.', fs, W - 2);
  return { c, paired, cross, slot, nameW, note };
}

function broadcastLayout(W, fs, y) {
  const parts = broadcastParts(W, fs, y);
  const head = 1.6 * fs;
  let top = 1.1 * fs;
  const pairedHead = top;
  const pairedTop = top + 0.5 * fs;
  top = pairedTop + parts.paired.height + 1.6 * fs;
  const alignHead = top;
  const alignTop = top + 0.6 * fs;
  const rowH = parts.slot + 0.4 * fs;
  top = alignTop + 3 * rowH + 0.3 * fs;
  const noteTop = top + 1.1 * fs;
  top = noteTop + (parts.note.length - 1) * 1.3 * fs + 2 * fs;
  const crossHead = top;
  const crossTop = top + 0.5 * fs;
  top = crossTop + parts.cross.height;
  return { ...parts, head, pairedHead, pairedTop, alignHead, alignTop, rowH, noteTop, crossHead, crossTop, height: top + 4 };
}

function BroadcastDrawing({ y, result }) {
  const describe = `Predictions p = [1, 3] with shape [2, 1] and targets y = [${round(y[0])}, ${round(y[1])}]. Paired: y[:, None] has shape [2, 1], so p − y[:, None] gives two residuals ${list(result.paired)}, each prediction against its own target. Shapes align from the right: p is [2, 1], y is [2], so y gains a leading axis of length 1, and both stretch to [2, 2]. Cross: p is copied across two columns and y down two rows, drawn dashed, and p − y gives the 2 by 2 matrix ${result.cross.map(row => list(row)).join(', ')}. Its diagonal, outlined, holds the intended pairs; the two off-diagonal cells compare a prediction with the other observation's target.`;
  return <Canvas label={describe} maxWidth={640} height={(W, fs) => broadcastLayout(W - 2, fs, y).height}>{({ width: W, fs }) => {
    const L = broadcastLayout(W - 2, fs, y);
    const slotsX = L.nameW;
    const shapes = [
      { name: 'p', colour: ink.computed, slots: [['2'], ['1']] },
      { name: 'y', colour: ink.data, slots: [['1', 'inserted'], ['2']] },
      { name: 'p − y', colour: ink.computed, slots: [['2'], ['2']] },
    ];
    return <g transform="translate(1 0)">
      <Label x={0} y={L.pairedHead} fill={ink.text}>paired: p − y[:, None]</Label>
      <g transform={`translate(0 ${L.pairedTop})`}><Flow layout={L.paired} fs={fs} /></g>
      <Label x={0} y={L.alignHead} fill={ink.text}>shapes align from the right</Label>
      {shapes.map((row, index) => {
        const top = L.alignTop + index * L.rowH;
        return <g key={row.name}>
          <Label x={0} y={top + L.slot / 2 + 0.35 * fs} fill={row.colour}>{row.name}</Label>
          {row.slots.map(([text, kind], k) => <g key={k}>
            <rect x={slotsX + k * (L.slot + 0.3 * fs) + 1} y={top + 1} width={L.slot - 2} height={L.slot - 2}
              fill={kind ? 'none' : '#151515'} stroke={kind ? ink.dim : ink.op} strokeWidth="1.3" strokeDasharray={kind ? '4 3' : undefined} />
            <Label x={slotsX + k * (L.slot + 0.3 * fs) + L.slot / 2} y={top + L.slot / 2 + 0.35 * fs} anchor="middle"
              fill={kind ? ink.muted : ink.text}>{text}</Label>
          </g>)}
        </g>;
      })}
      <Lines x={0} y={L.noteTop} fs={fs} lines={L.note} fill={ink.muted} />
      <Label x={0} y={L.crossHead} fill={ink.text}>cross: p − y</Label>
      <g transform={`translate(0 ${L.crossTop})`}><Flow layout={L.cross} fs={fs} /></g>
    </g>;
  }}</Canvas>;
}

export function TensorBroadcastLab() {
  const [y0, setY0] = useState(2);
  const [y1, setY1] = useState(4);
  const result = pairedAndCross(predictions, [y0, y1]);
  return <Investigation id="tensor-broadcast-pairing" kicker="Investigation" title="Which gradients change when one target changes?">
    <Key items={[
      { name: 'prediction or residual', colour: ink.computed, mark: 'box', fill: ink.computedFill },
      { name: 'target', colour: ink.data, mark: 'box', fill: ink.dataFill },
      { name: 'broadcast copy, not stored', colour: ink.dim, mark: 'box', dash: '4 3' },
      { name: 'intended pair', colour: ink.trace, mark: 'box' },
    ]} />
    <BroadcastDrawing y={[y0, y1]} result={result} />
    <div className="tb-controls">
      <Slider label="Target y0" value={y0} onChange={setY0} min={-4} max={6} step={0.25} />
      <Slider label="Target y1" value={y1} onChange={setY1} min={-4} max={6} step={0.25} />
      <button type="button" onClick={() => { setY0(2); setY1(4); }}>Reset targets</button>
    </div>
    <p className="tb-readout" aria-live="polite">
      Paired, half the mean of 2 squared residuals: L = {round(result.pairedLoss, 4)}, <span className="tb-nowrap">∂L/∂p</span> = <span className="tb-nowrap">{list(result.pairedGradient, 4)}</span>.
      {' '}Cross, half the mean of 4 squared residuals: L = {round(result.crossLoss, 4)}, <span className="tb-nowrap">∂L/∂p</span> = <span className="tb-nowrap">{list(result.crossGradient, 4)}</span>.
      {' '}{y0 === 2 && y1 === 4
        ? 'Move y1 alone: the first paired derivative stays put, while both cross derivatives move.'
        : `The paired derivative of p0 depends only on y0; each cross derivative uses the mean of both targets, ${round((y0 + y1) / 2, 4)}.`}
    </p>
  </Investigation>;
}

/* ============================================================ §4 graph boundaries */

const routes = {
  connected: { button: 'p', text: 'p itself', storage: 'same storage as p' },
  clone: { button: 'p.clone()', text: 'p.clone()', storage: 'a copy in new storage' },
  detach: { button: 'p.detach()', text: 'p.detach()', storage: 'same storage as p' },
  'detached-copy': { button: 'p.detach().clone()', text: 'p.detach().clone()', storage: 'a copy in new storage' },
};
const fixedX = 3, fixedBias = 1;

function graphRows(s, mode, weight, target) {
  const route = routes[mode];
  const grad = s.tracked ? `∂L/∂w = ${round(s.residual)} × ${fixedX} = ${round(s.weightGradient)}` : '∂L/∂w = None: no route to w';
  return [
    { kind: 'input', lines: [`x = ${fixedX}`] },
    { kind: 'op', symbol: '×', leaf: ['w', round(weight)], leafRole: 'param',
      forward: `p = w × x = ${round(s.product)}`, backward: grad, gradToLeaf: s.tracked },
    { kind: 'op', symbol: 'route', cut: !s.tracked,
      forward: `${route.text} = ${round(s.product)}, ${route.storage}`,
      backward: s.tracked ? `${round(s.residual)} passes back to p` : 'cut: nothing passes back to p' },
    { kind: 'op', symbol: '+', leaf: ['b', round(fixedBias)], leafRole: 'param',
      forward: `output = ${round(s.output)}`, backward: `∂L/∂b = ${round(s.residual)}`, gradToLeaf: true },
    { kind: 'op', symbol: '−', leaf: ['target', round(target)], leafRole: 'data',
      forward: `residual = ${round(s.residual)}`, backward: `${round(s.residual)} flows back` },
    { kind: 'op', symbol: '½r²', forward: `L = ${round(s.loss, 4)}`, backward: 'backward starts with 1' },
  ];
}

function graphLayout(W, fs, rows) {
  const leafBox = boxSize(['target', '−10.75'], fs, 0.45, 0.3);
  const opBox = boxSize(['route'], fs, 0.5, 0.35);
  const inputBox = boxSize(['x = 3'], fs, 0.5, 0.35);
  const spine = leafBox.w + 2.6 * fs + Math.max(opBox.w, inputBox.w) / 2;
  const tx = spine + Math.max(opBox.w, inputBox.w) / 2 + 0.9 * fs;
  const textMax = Math.max(6 * fs, W - tx - 2);
  const line = 1.3 * fs;
  let y = 2;
  const placed = rows.map(row => {
    const forward = row.forward ? wrap(row.forward, fs, textMax) : [];
    const backward = row.backward ? wrap(row.backward, fs, textMax) : [];
    const textH = (forward.length + backward.length) * line;
    const boxH = row.kind === 'input' ? inputBox.h : row.leaf ? leafBox.h : opBox.h;
    const h = Math.max(boxH, textH + 0.2 * fs);
    const cy = y + h / 2;
    const out = { ...row, y, h, cy, forward, backward, boxH };
    y += h + 1.5 * fs;
    return out;
  });
  return { leafBox, opBox, inputBox, spine, tx, line, rows: placed, height: y - 1.5 * fs + 4 };
}

function GraphDrawing({ s, mode, weight, target }) {
  const rows = graphRows(s, mode, weight, target);
  const describe = `The computation graph for L = ½(w × x + b − target)² with x = ${fixedX}, b = ${fixedBias}, w = ${round(weight)} and target ${round(target)}, the product routed through ${routes[mode].text}. Forward values: p = ${round(s.product)}, output ${round(s.output)}, residual ${round(s.residual)}, L = ${round(s.loss, 4)}. Backward, in orange: ${round(s.residual)} reaches b, so ∂L/∂b = ${round(s.residual)}. ${s.tracked ? `It also passes through the route to the multiplication and reaches w as ${round(s.residual)} × ${fixedX} = ${round(s.weightGradient)}.` : 'The route is cut between the multiplication and the rest of the graph, so nothing reaches w and its gradient is None.'}`;
  return <Canvas label={describe} maxWidth={640} height={(W, fs) => graphLayout(W, fs, rows).height}>{({ width: W, fs }) => {
    const L = graphLayout(W, fs, rows);
    const { spine, opBox, leafBox, inputBox } = L;
    const top = row => (row.kind === 'input' ? row.cy - inputBox.h / 2 : row.cy - opBox.h / 2);
    const bottom = row => (row.kind === 'input' ? row.cy + inputBox.h / 2 : row.cy + opBox.h / 2);
    const fwdX = spine + 0.3 * fs, backX = spine - 0.35 * fs;
    return <>
      <Markers id="tb-graph" />
      {L.rows.slice(0, -1).map((row, index) => {
        const next = L.rows[index + 1];
        const cutHere = next.cut;
        const backward = index > 0 && !(cutHere) && (s.tracked || index >= 2);
        const midY = (bottom(row) + top(next)) / 2;
        return <g key={`e${index}`}>
          <line x1={index === 0 ? spine : fwdX} x2={index === 0 ? spine : fwdX} y1={bottom(row) + 2} y2={top(next) - 3}
            stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#tb-graph-fwd)" />
          {backward && <line x1={backX} x2={backX} y1={top(next) - 2} y2={bottom(row) + 3}
            stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#tb-graph-grad)" />}
          {cutHere && <Cut x={backX - 0.5 * fs} y={midY} size={Math.min(0.45 * fs, (top(next) - bottom(row)) / 2 - 2)} />}
        </g>;
      })}
      {L.rows.map((row, index) => {
        const textY = row.cy - ((row.forward.length + row.backward.length) * L.line) / 2 + 0.95 * fs;
        const text = <g>
          <Lines x={L.tx} y={textY} fs={fs} lines={row.forward} fill={ink.computed} />
          <Lines x={L.tx} y={textY + row.forward.length * L.line} fs={fs} lines={row.backward}
            fill={row.backward.length && (row.cut || (index === 1 && !s.tracked)) ? ink.muted : ink.grad} />
        </g>;
        if (row.kind === 'input') {
          return <g key={index}>
            <Box x={spine - inputBox.w / 2} y={row.cy - inputBox.h / 2} w={inputBox.w} h={inputBox.h} fs={fs}
              stroke={ink.data} fill={ink.dataFill} lines={[[row.lines[0], ink.data]]} />
          </g>;
        }
        const leaf = row.leaf && (() => {
          const colour = row.leafRole === 'param' ? ink.param : ink.data;
          const fill = row.leafRole === 'param' ? ink.paramFill : ink.dataFill;
          const lx = 0, ly = row.cy - leafBox.h / 2;
          const right = lx + leafBox.w, left = spine - opBox.w / 2;
          const dead = row.symbol === '×' && !s.tracked;
          return <g>
            <line x1={right + 2} x2={left - 3} y1={row.cy - 0.3 * fs} y2={row.cy - 0.3 * fs} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#tb-graph-fwd)" />
            {row.gradToLeaf && <line x1={left - 2} x2={right + 3} y1={row.cy + 0.35 * fs} y2={row.cy + 0.35 * fs}
              stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#tb-graph-grad)" />}
            <Box x={lx} y={ly} w={leafBox.w} h={leafBox.h} fs={fs} stroke={colour} fill={fill}
              dash={dead ? '5 4' : undefined} lines={[[row.leaf[0], colour], row.leaf[1]]} />
          </g>;
        })();
        const routeBox = row.symbol === 'route';
        return <g key={index}>
          {leaf}
          <Box x={spine - opBox.w / 2} y={row.cy - opBox.h / 2} w={opBox.w} h={opBox.h} fs={fs}
            stroke={routeBox && row.cut ? ink.trace : ink.op} dash={routeBox && mode === 'clone' ? '6 3' : undefined}
            lines={[row.symbol]} />
          {text}
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function TensorBoundaryLab() {
  const [mode, setMode] = useState('connected');
  const [weight, setWeight] = useState(2);
  const [target, setTarget] = useState(0);
  const s = tensorBoundary(mode, weight, fixedX, fixedBias, target);
  const note = s.tracked
    ? s.weightGradient === 0
      ? 'The route to w exists, but its derivative is zero at these values: the residual is 0. Zero is a computed value, not a missing one.'
      : `This loss can update w through p.${mode === 'clone' ? ' The clone copied the storage and kept the edge.' : ''}`
    : 'p still provides its forward value, so the loss is the same. Only the route back to w is gone; b stays connected.';
  return <Investigation id="tensor-storage-gradient-boundary" kicker="Investigation" title="Which parameters can this loss update?">
    <Key items={[
      { name: 'parameter leaf', colour: ink.param, mark: 'box', fill: ink.paramFill },
      { name: 'input or target', colour: ink.data, mark: 'box', fill: ink.dataFill },
      { name: 'operation', colour: ink.op, mark: 'box' },
      { name: 'forward', colour: ink.axis, line: true },
      { name: 'backward and gradients', colour: ink.grad, line: true, dash: '5 3' },
    ]} />
    <GraphDrawing s={s} mode={mode} weight={weight} target={target} />
    <div className="tb-controls">
      <Choice label="Route p through" value={mode} onChange={setMode}
        options={Object.entries(routes).map(([key, route]) => [key, route.button])} />
      <Slider label="Weight w" value={weight} onChange={setWeight} min={-3} max={3} step={0.25} />
      <Slider label="Target" value={target} onChange={setTarget} min={-10} max={10} step={0.25} />
      <button type="button" onClick={() => { setMode('connected'); setWeight(2); setTarget(0); }}>Reset</button>
    </div>
    <p className="tb-readout" aria-live="polite">
      Loss {round(s.loss, 4)}. <span className="tb-nowrap">∂L/∂b = {round(s.biasGradient)}</span>; <span className="tb-nowrap">∂L/∂w = {s.weightGradient === null ? 'None' : round(s.weightGradient)}</span>. {note}
    </p>
  </Investigation>;
}
