import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Canvas, Choice, Key, Label, Lines, Markers, Slider, ink, list, round, signed, textWidth, wrap,
} from './PyTorchShared.jsx';
import { autogradGraph, dropoutMode, dropoutUniforms, lossAt, sgdStep, tensorStorage } from './pytorch-models.js';

/* ============================================================ §2 · strides and shared storage */

/** base [2, 3], its storage and the transposed tensor t, with one wire per cell to
 * the storage slot it reads. In copy mode t reads its own storage. */
function StorageDrawing({ s, value }) {
  const viewMode = s.copy === null;
  const describe = viewMode
    ? `base is the 2 by 3 tensor ${JSON.stringify([s.source.slice(0, 3), s.source.slice(3)])}, stored in six slots ${s.source.join(', ')}. t = base.T is a view with strides [1, 3]: its cell (i, j) reads slot i + 3j. Assigning t[1, 0] = ${value} writes slot 1, which base[0, 1] also reads.`
    : `base is the 2 by 3 tensor ${JSON.stringify([s.source.slice(0, 3), s.source.slice(3)])} in its own six slots. t = base.T.contiguous() is a copy with strides [2, 1] in separate slots ${s.copy.join(', ')}. Assigning t[1, 0] = ${value} writes slot 2 of the copy; base is unchanged.`;
  const layout = (W, fs) => {
    const gutter = textWidth('storage', fs) + 10;
    const content = W - gutter - 2;
    const cw = Math.min(textWidth('[1,0]', fs) + 0.8 * fs, content / 3);
    const sw = Math.min(textWidth('[1,0]', fs) + 0.8 * fs, content / 6);
    const ch = 3 * fs;
    const wire = 3.2 * fs;
    let y = 4;
    const rows = {};
    rows.base = y; y += 2 * ch + 2.8 * fs;
    rows.storage = y; y += ch;
    if (!viewMode) { y += 2.8 * fs; rows.copy = y; y += ch; }
    y += wire;
    rows.t = y; y += 3 * ch + 6;
    return { gutter, content, cw, sw, ch, rows, height: y };
  };
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
    const L = layout(W, fs);
    const mid = L.gutter + L.content / 2;
    const gridX = cols => mid - (cols * L.cw) / 2;
    const stripX = mid - (6 * L.sw) / 2;
    const baseCell = (r, c) => ({ x: gridX(3) + c * L.cw, y: L.rows.base + r * L.ch });
    const tCell = (i, j) => ({ x: gridX(2) + j * L.cw, y: L.rows.t + i * L.ch });
    const slot = (row, k) => ({ x: stripX + k * L.sw, y: row });
    const tStrip = viewMode ? L.rows.storage : L.rows.copy;
    const tValues = viewMode ? s.source : s.copy;
    const cell = (key, x, y, w, text, index, colour, fill, edited) => <g key={key}>
      <rect x={x + 1} y={y + 1} width={w - 2} height={L.ch - 2} fill={fill} stroke={edited ? ink.trace : colour} strokeWidth={edited ? 3 : 1.4} />
      <Label x={x + w / 2} y={y + 1.2 * fs} anchor="middle" fill={edited ? ink.trace : ink.text} weight={edited ? 700 : undefined}>{round(text)}</Label>
      <Label x={x + w / 2} y={y + 2.55 * fs} anchor="middle" fill={ink.muted}>{index}</Label>
    </g>;
    const tEdited = (i, j) => i === 1 && j === 0;
    const baseEdited = (r, c) => viewMode && r === 0 && c === 1;
    return <>
      <Markers id="pt-storage" />
      {/* brackets: which row each group of consecutive slots holds */}
      {[0, 1].map(r => {
        const x1 = stripX + 3 * r * L.sw + 3, x2 = stripX + (3 * r + 3) * L.sw - 3, yb = L.rows.storage - 0.5 * fs;
        return <g key={`rb${r}`}>
          <path d={`M${x1},${yb + 0.3 * fs} V${yb} H${x2} V${yb + 0.3 * fs}`} fill="none" stroke={ink.data} strokeWidth="1.4" />
          <Label x={(x1 + x2) / 2} y={yb - 0.4 * fs} anchor="middle" fill={ink.data}>base row {r}</Label>
        </g>;
      })}
      {!viewMode && [0, 1, 2].map(r => {
        const x1 = stripX + 2 * r * L.sw + 3, x2 = stripX + (2 * r + 2) * L.sw - 3, yb = L.rows.copy - 0.5 * fs;
        return <g key={`rc${r}`}>
          <path d={`M${x1},${yb + 0.3 * fs} V${yb} H${x2} V${yb + 0.3 * fs}`} fill="none" stroke={ink.computed} strokeWidth="1.4" />
          <Label x={(x1 + x2) / 2} y={yb - 0.4 * fs} anchor="middle" fill={ink.computed}>t row {r}</Label>
        </g>;
      })}
      {/* wires: each t cell (i, j) leaves from its own outer edge (column 0 left, column 1 right),
          runs out to its own vertical lane (row 0 innermost, so lanes never cross a later row's
          horizontal run), rises above t and goes to the slot its strides name */}
      {[0, 1, 2].flatMap(i => [0, 1].map(j => {
        const from = tCell(i, j);
        const k = viewMode ? i + 3 * j : 2 * i + j;
        const to = slot(tStrip, k);
        const hot = tEdited(i, j);
        const edge = j === 0 ? from.x + 1 : from.x + L.cw - 1;
        const lane = j === 0 ? from.x - (i + 1) * 0.55 * fs : from.x + L.cw + (i + 1) * 0.55 * fs;
        const cy = from.y + L.ch / 2;
        const top = L.rows.t - 0.6 * fs;
        return <polyline key={`t${i}${j}`} fill="none" points={`${edge},${cy} ${lane},${cy} ${lane},${top} ${to.x + L.sw / 2},${to.y + L.ch + 2}`}
          stroke={hot ? ink.trace : ink.dim} strokeWidth={hot ? 2.4 : 1.2} strokeLinejoin="round" />;
      }))}
      {[0, 1].flatMap(r => [0, 1, 2].map(c => {
        const p = baseCell(r, c);
        return cell(`bc${r}${c}`, p.x, p.y, L.cw, s.source[3 * r + c], `[${r},${c}]`, ink.data, ink.dataFill, baseEdited(r, c));
      }))}
      {s.source.map((v, k) => cell(`s${k}`, stripX + k * L.sw, L.rows.storage, L.sw, v, k, ink.data, ink.dataFill, viewMode && k === s.editedSlot))}
      {!viewMode && s.copy.map((v, k) => cell(`c${k}`, stripX + k * L.sw, L.rows.copy, L.sw, v, k, ink.computed, ink.computedFill, k === s.editedSlot))}
      {[0, 1, 2].flatMap(i => [0, 1].map(j => {
        const p = tCell(i, j);
        return cell(`tc${i}${j}`, p.x, p.y, L.cw, s.logical[2 * i + j], `[${i},${j}]`, viewMode ? ink.data : ink.computed,
          viewMode ? ink.dataFill : ink.computedFill, tEdited(i, j));
      }))}
      <Lines x={2} y={L.rows.base + 1.1 * fs} fs={fs} lines={['base', '2 × 3']} />
      <Lines x={2} y={L.rows.storage + 1.1 * fs} fs={fs} lines={viewMode ? ['storage', 'slots'] : ['base', 'slots']} />
      {!viewMode && <Lines x={2} y={L.rows.copy + 1.1 * fs} fs={fs} fill={ink.computed} lines={['copy', 'slots']} />}
      <Lines x={2} y={L.rows.t + 1.1 * fs} fs={fs} fill={viewMode ? ink.text : ink.computed} lines={['t', '3 × 2']} />
    </>;
  }}</Canvas>;
}

export function StorageLab() {
  const [mode, setMode] = useState('view');
  const [value, setValue] = useState(9);
  const s = tensorStorage(mode, value);
  return <Investigation id="pytorch-storage" kicker="Investigation" title="Edit a transposed cell: does base change?">
    <Key items={[
      { name: 'stored numbers of base', colour: ink.data, fill: ink.dataFill, mark: 'box' },
      { name: 'numbers in a separate copy', colour: ink.computed, fill: ink.computedFill, mark: 'box' },
      { name: 'the cell written by t[1, 0] = value', colour: ink.trace, mark: 'box' },
    ]} />
    <StorageDrawing s={s} value={value} />
    <div className="pt-controls">
      <Choice label="How t is made" value={mode} onChange={setMode}
        options={[['view', 't = base.T (a view)'], ['copy', 't = base.T.contiguous()']]} />
      <Slider label="Value assigned to t[1, 0]:" value={value} onChange={setValue} min={-5} max={12} step={1} format={v => round(v)} />
    </div>
    <p className="pt-readout" aria-live="polite">
      {mode === 'view'
        ? <>t has strides [1, 3], so t[1, 0] reads slot 1 × 1 + 0 × 3 = 1. That slot is also base[0, 1], which {value === 2 ? 'keeps its value 2 because the assignment writes the same number' : <>now reads {round(value)} instead of 2</>}.</>
        : <>contiguous() copied the six numbers into separate slots in t&rsquo;s row order, so t has strides [2, 1] and t[1, 0] reads slot 1 × 2 + 0 × 1 = 2 of the copy. base[0, 1] stays 2 whatever value you assign.</>}
    </p>
  </Investigation>;
}

/* ============================================================ §3 · the autograd graph */

const graphRows = g => {
  const cut = g.detached;
  const back = text => (cut ? null : text);
  return [
    { kind: 'value', id: 'w', colour: ink.param, fill: ink.paramFill, forward: 'w = 1, a leaf with requires_grad=True',
      backward: back(`∂L/∂w = ${round(g.contributions[0])} + (${round(g.contributions[1])}) = ${round(g.gradWeight)}`) },
    { kind: 'op', symbol: '×', text: `multiply by x = ${list(g.x)}`, colour: ink.data },
    { kind: 'value', id: 'wx', colour: ink.computed, fill: ink.computedFill, forward: `wx = ${list(g.product)}`,
      backward: back(`∂L/∂(wx) = ${list(g.gradProduct)}`) },
    ...(cut ? [{ kind: 'cut', text: 'detach(): same numbers, no link back to w' }] : []),
    { kind: 'op', symbol: '−', text: `subtract y = ${list(g.y)}`, colour: ink.data },
    { kind: 'value', id: 'r', colour: ink.computed, fill: ink.computedFill, forward: `r = ${list(g.residual)}`,
      backward: back(`∂L/∂r = ${list(g.gradResidual)}`) },
    { kind: 'op', symbol: '²', text: 'square each entry', colour: ink.text },
    { kind: 'value', id: 's', colour: ink.computed, fill: ink.computedFill, forward: `r² = ${list(g.squared)}`,
      backward: back(`∂L/∂(r²) = ${list(g.gradSquared)}`) },
    { kind: 'op', symbol: 'mean', text: 'average the 2 rows, then × ½', colour: ink.text },
    { kind: 'value', id: 'L', colour: ink.computed, fill: ink.computedFill, forward: `L = ${round(g.loss)}`,
      backward: cut ? 'requires_grad=False and no grad_fn: backward() raises' : 'backward() starts here with ∂L/∂L = 1' },
  ];
};

function graphLayout(W, fs, g) {
  const boxW = textWidth('mean', fs) + 0.8 * fs;
  const spine = 2 + boxW / 2;
  const tx = spine + boxW / 2 + 0.8 * fs;
  const textMax = W - tx - 4;
  const line = 1.3 * fs;
  const gradLines = wrap(g.detached
    ? 'w.grad stays None: backward() raised before reaching w'
    : `w.grad after ${g.passes} backward ${g.passes === 1 ? 'pass' : 'passes'}: ${g.passes === 1 ? round(g.gradWeight) : `${[round(g.gradWeight), ...Array(g.passes - 1).fill(`(${round(g.gradWeight)})`)].join(' + ')} = ${round(g.accumulated)}`}`, fs, W - 2 * fs - 8);
  let y = 2;
  const grad = { y, height: gradLines.length * line + 0.8 * fs, lines: gradLines };
  y += grad.height + 2.2 * fs;
  const rows = graphRows(g).map(row => {
    if (row.kind === 'value') {
      const forward = wrap(row.forward, fs, textMax);
      const backward = row.backward ? wrap(row.backward, fs, textMax) : [];
      const h = Math.max(1.6 * fs, (forward.length + backward.length) * line + 0.4 * fs);
      const out = { ...row, y, h, forward, backward, cy: y + Math.min(h / 2, 0.9 * fs) };
      y += h + 1.4 * fs;
      return out;
    }
    const lines = wrap(row.text, fs, textMax);
    const h = Math.max(1.5 * fs, lines.length * line + 0.3 * fs);
    const out = { ...row, y, h, lines, cy: y + 0.75 * fs };
    y += h + 1.4 * fs;
    return out;
  });
  return { boxW, spine, tx, line, grad, rows, height: y - 1.4 * fs + 6 };
}

function GraphDrawing({ g }) {
  const describe = g.detached
    ? `The graph for L = mean of ½(wx − y)² with x = [1, 2], y = [2, 4] and w = 1, with the output wx detached. The forward values are the same and L = ${round(g.loss)}, but L has no grad_fn, so backward() raises and w.grad stays None.`
    : `The graph for L = mean of ½(wx − y)² with x = [1, 2], y = [2, 4] and w = 1. Forward: wx = [1, 2], r = [−1, −2], r² = [1, 4], L = 1.25. Backward, in orange: ∂L/∂(r²) = [0.25, 0.25], ∂L/∂r = [−0.5, −1], ∂L/∂(wx) = [−0.5, −1], ∂L/∂w = −0.5 + (−2) = −2.5. After ${g.passes} backward ${g.passes === 1 ? 'pass' : 'passes'} w.grad holds ${round(g.accumulated)}.`;
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => graphLayout(W, fs, g).height}>{({ width: W, fs }) => {
    const L = graphLayout(W, fs, g);
    const r = 0.55 * fs;
    const top = row => (row.kind === 'value' ? row.cy - r : row.cy - 0.7 * fs);
    const bottom = row => (row.kind === 'value' ? row.cy + r : row.kind === 'cut' ? row.cy + 0.7 * fs : row.cy + 0.7 * fs);
    const wRow = L.rows[0];
    const cutIndex = L.rows.findIndex(row => row.kind === 'cut');
    return <>
      <Markers id="pt-graph" />
      {/* the .grad box w accumulates into */}
      <rect x={1} y={L.grad.y} width={W - 2} height={L.grad.height} fill={g.detached ? 'none' : '#22150d'}
        stroke={g.detached ? ink.dim : ink.grad} strokeWidth="1.6" strokeDasharray={g.detached ? '5 4' : undefined} />
      <Lines x={0.6 * fs} y={L.grad.y + 1.15 * fs} fs={fs} lines={L.grad.lines} fill={g.detached ? ink.muted : ink.grad} />
      {!g.detached && <line x1={L.spine - 0.35 * fs} x2={L.spine - 0.35 * fs} y1={top(wRow) - 3} y2={L.grad.y + L.grad.height + 3}
        stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#pt-graph-grad)" />}
      {/* forward arrows down the spine; backward arrows up beside them */}
      {L.rows.slice(0, -1).map((row, index) => {
        const next = L.rows[index + 1];
        const blocked = g.detached && cutIndex >= 0 && index < cutIndex;
        return <g key={`e${index}`}>
          <line x1={L.spine + 0.3 * fs} x2={L.spine + 0.3 * fs} y1={bottom(row) + 2} y2={top(next) - 3}
            stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#pt-graph-fwd)" />
          {!g.detached && <line x1={L.spine - 0.35 * fs} x2={L.spine - 0.35 * fs} y1={top(next) - 2} y2={bottom(row) + 3}
            stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#pt-graph-grad)" />}
          {blocked && null}
        </g>;
      })}
      {L.rows.map((row, index) => {
        if (row.kind === 'value') {
          return <g key={index}>
            <circle cx={L.spine} cy={row.cy} r={r} fill={row.fill} stroke={row.colour} strokeWidth="2" />
            <Lines x={L.tx} y={row.y + 1.05 * fs} fs={fs} lines={row.forward} fill={row.colour} />
            {row.backward.length > 0 && <Lines x={L.tx} y={row.y + 1.05 * fs + row.forward.length * L.line} fs={fs} lines={row.backward}
              fill={g.detached ? ink.muted : ink.grad} />}
          </g>;
        }
        if (row.kind === 'cut') {
          const s = 0.55 * fs;
          return <g key={index}>
            <line x1={L.spine - s} x2={L.spine + s} y1={row.cy - s} y2={row.cy + s} stroke={ink.trace} strokeWidth="2.6" />
            <line x1={L.spine - s} x2={L.spine + s} y1={row.cy + s} y2={row.cy - s} stroke={ink.trace} strokeWidth="2.6" />
            <Lines x={L.tx} y={row.y + 1.05 * fs} fs={fs} lines={row.lines} fill={ink.trace} />
          </g>;
        }
        return <g key={index}>
          <rect x={L.spine - L.boxW / 2} y={row.cy - 0.7 * fs} width={L.boxW} height={1.4 * fs} rx="6" fill={ink.ground} stroke={ink.op} strokeWidth="1.4" />
          <Label x={L.spine} y={row.cy + 0.35 * fs} anchor="middle" fill={ink.op}>{row.symbol}</Label>
          <Lines x={L.tx} y={row.y + 1.05 * fs} fs={fs} lines={row.lines} fill={row.colour} />
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function AutogradLab() {
  const [passes, setPasses] = useState(1);
  const [connection, setConnection] = useState('connected');
  const g = autogradGraph({ weight: 1, passes, detached: connection === 'detached' });
  return <Investigation id="pytorch-autograd-graph" kicker="Investigation" title="What does each backward pass leave in w.grad?">
    <Key items={[
      { name: 'leaf parameter w', colour: ink.param, fill: ink.paramFill, mark: 'ring' },
      { name: 'computed value', colour: ink.computed, mark: 'ring' },
      { name: 'operation', colour: ink.op, mark: 'box' },
      { name: 'forward', colour: ink.axis, line: true },
      { name: 'backward and gradients', colour: ink.grad, line: true, dash: '5 3' },
    ]} />
    <GraphDrawing g={g} />
    <div className="pt-controls">
      <Choice label="Backward passes before clearing .grad" value={passes} onChange={setPasses}
        options={[[1, '1'], [2, '2'], [3, '3']]} />
      <Choice label="Model output" value={connection} onChange={setConnection}
        options={[['connected', 'connected to w'], ['detached', 'detached with .detach()']]} />
    </div>
    <p className="pt-readout" aria-live="polite">
      {g.detached
        ? <>The forward numbers are the same and L is still {round(g.loss)}, but no recorded operation leads back to w. L has no grad_fn, so calling backward() raises an error, and w.grad stays None however many times you try.</>
        : passes === 1
          ? <>One backward pass writes ∂L/∂w = {round(g.gradWeight)} into w.grad, which was empty.</>
          : <>Each pass builds a fresh graph at the same w = 1 and computes the same {round(g.gradWeight)}; backward() adds it to what w.grad already holds, so after {passes} passes w.grad is {round(g.accumulated)}. An optimizer step now moves w as if the gradient were {passes} times larger.</>}
    </p>
  </Investigation>;
}

/* ============================================================ §3 · one step on the loss curve */

const stepDomain = [-1, 5];
const stepRange = [0, 11.25];

function StepDrawing({ s }) {
  const describe = `The loss curve L(w) = 1.25(w − 2)² for w from −1 to 5. At w = ${round(s.weight, 2)} the loss is ${round(s.loss)} and the tangent has slope ${round(s.slope)}. With learning rate ${round(s.rate, 2)} the step ${signed(s.step)} lands at w′ = ${round(s.next)}, where the loss is ${round(s.nextLoss)}.`;
  const plotH = W => Math.max(210, Math.min(300, W * 0.5));
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => 1.6 * fs + plotH(W) + 6.6 * fs + 10}>{({ width: W, fs }) => {
    const left = textWidth('7.5', fs) + 14;
    const box = { left, right: W - 0.6 * fs, top: 1.6 * fs, bottom: 1.6 * fs + plotH(W) };
    const x = v => box.left + (box.right - box.left) * (v - stepDomain[0]) / (stepDomain[1] - stepDomain[0]);
    const y = v => box.bottom - (box.bottom - box.top) * (v - stepRange[0]) / (stepRange[1] - stepRange[0]);
    const curve = Array.from({ length: 121 }, (_, i) => stepDomain[0] + i * (stepDomain[1] - stepDomain[0]) / 120)
      .map(w => `${x(w).toFixed(2)},${y(lossAt(w)).toFixed(2)}`).join(' ');
    // Tangent through (w, L(w)) with slope g, clipped to the plot box.
    let t0 = -1.2, t1 = 1.2;
    const clip = (low, high, base, rate) => {
      if (Math.abs(rate) < 1e-12) return;
      const a = (low - base) / rate, b = (high - base) / rate;
      t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
    };
    clip(stepDomain[0], stepDomain[1], s.weight, 1);
    clip(stepRange[0], stepRange[1], s.loss, s.slope);
    const tangent = t1 > t0 ? [[s.weight + t0, s.loss + s.slope * t0], [s.weight + t1, s.loss + s.slope * t1]] : null;
    const tickY = box.bottom + 9 + fs;
    const arrowY = tickY + 1.1 * fs;
    const laneW = arrowY + 1.7 * fs;
    const laneN = laneW + 1.5 * fs;
    const place = (v, text) => Math.min(W - textWidth(text, fs) / 2 - 1, Math.max(textWidth(text, fs) / 2 + 1, x(v)));
    const wText = `w = ${round(s.weight, 2)}`;
    const nText = `w′ = ${round(s.next, 4)}`;
    return <>
      <Markers id="pt-step" />
      <line x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} stroke={ink.axis} strokeWidth="1.2" />
      <line x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} stroke={ink.axis} strokeWidth="1.2" />
      {[0, 2.5, 5, 7.5, 10].map(v => <g key={`y${v}`}>
        <line x1={box.left - 5} x2={box.left} y1={y(v)} y2={y(v)} stroke={ink.axis} strokeWidth="1.2" />
        <Label x={box.left - 8} y={Math.min(y(v) + 0.35 * fs, box.bottom)} anchor="end" fill={ink.muted}>{round(v)}</Label>
      </g>)}
      {[-1, 0, 1, 2, 3, 4, 5].map(v => <g key={`x${v}`}>
        <line x1={x(v)} x2={x(v)} y1={box.bottom} y2={box.bottom + 5} stroke={ink.axis} strokeWidth="1.2" />
        <Label x={x(v)} y={tickY} anchor="middle" fill={ink.muted}>{round(v)}</Label>
      </g>)}
      <Label x={2} y={fs}>loss L(w)</Label>
      <polyline fill="none" stroke={ink.computed} strokeWidth="2.4" points={curve} />
      {tangent && <line x1={x(tangent[0][0])} y1={y(tangent[0][1])} x2={x(tangent[1][0])} y2={y(tangent[1][1])} stroke={ink.grad} strokeWidth="2" strokeDasharray="6 4" />}
      <line x1={x(s.weight)} x2={x(s.weight)} y1={y(s.loss)} y2={box.bottom} stroke={ink.param} strokeWidth="1" strokeDasharray="2 3" />
      <line x1={x(s.next)} x2={x(s.next)} y1={y(s.nextLoss)} y2={box.bottom} stroke={ink.text} strokeWidth="1" strokeDasharray="2 3" />
      <circle cx={x(s.weight)} cy={y(s.loss)} r="6" fill={ink.param} />
      <circle cx={x(s.next)} cy={y(s.nextLoss)} r="6.5" fill={ink.ground} stroke={ink.text} strokeWidth="2.2" />
      {Math.abs(x(s.next) - x(s.weight)) > 8
        ? <line x1={x(s.weight)} x2={x(s.next) + (s.next > s.weight ? -2 : 2)} y1={arrowY} y2={arrowY} stroke={ink.text} strokeWidth="2" markerEnd="url(#pt-step-move)" />
        : <circle cx={x(s.weight)} cy={arrowY} r="3" fill={ink.text} />}
      <Label x={place(s.weight, wText)} y={laneW} anchor="middle" fill={ink.param}>{wText}</Label>
      <Label x={place(s.next, nText)} y={laneN} anchor="middle" fill={ink.text}>{nText}</Label>
    </>;
  }}</Canvas>;
}

export function StepSizeLab() {
  const [weight, setWeight] = useState(1);
  const [rate, setRate] = useState(0.1);
  const s = sgdStep({ weight, rate });
  const change = s.nextLoss - s.loss;
  const verdict = Math.abs(s.slope) < 1e-12
    ? 'The slope is zero at w = 2, so there is nothing to step along: the targets are already matched.'
    : rate === 0
      ? 'A rate of 0 takes no step at all.'
      : Math.abs(change) < 1e-12
        ? 'The step jumps to the point at the same height on the other side of the minimum: the loss is unchanged.'
        : change < 0
          ? (Math.sign(s.next - 2) !== Math.sign(s.weight - 2) && Math.abs(s.next - 2) > 1e-12 ? 'The step crosses the minimum but still lands lower.' : 'The step lands lower on the curve.')
          : 'The step overshoots so far that it lands higher than it started: the gradient was correct, the step was too long.';
  return <Investigation id="pytorch-step-size" kicker="Investigation" title="When does a correct gradient give a bad step?">
    <Key items={[
      { name: 'loss L(w)', colour: ink.computed, line: true },
      { name: 'tangent at w, slope g', colour: ink.grad, line: true, dash: '6 4' },
      { name: 'current weight w', colour: ink.param, mark: 'dot' },
      { name: 'after one step, w′', colour: ink.text, mark: 'ring' },
    ]} />
    <StepDrawing s={s} />
    <div className="pt-controls">
      <Slider label="Starting weight w:" value={weight} onChange={setWeight} min={0} max={4} step={0.1} format={v => round(v, 2)} />
      <Slider label="Learning rate η:" value={rate} onChange={setRate} min={0} max={0.9} step={0.05} format={v => round(v, 2)} />
    </div>
    <p className="pt-readout" aria-live="polite">
      At w = {round(weight, 2)} the loss is {round(s.loss)} and the slope is g = {round(s.slope)}. The step −ηg = {signed(s.step)} moves
      {' '}to w′ = {round(s.next)}, where the loss is {round(s.nextLoss)}. {verdict}
    </p>
  </Investigation>;
}

/* ============================================================ §6 · train/eval × gradient recording */

// eval() cells first, so the cells that p changes sit next to its slider.
const joinList = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

const modeCells = [
  { training: false, recording: true, title: 'eval() · recording on' },
  { training: false, recording: false, title: 'eval() · inside no_grad()' },
  { training: true, recording: true, title: 'train() · recording on' },
  { training: true, recording: false, title: 'train() · inside no_grad()' },
];

function modeLayout(W, fs) {
  const unitText = textWidth('13.333', fs) + 0.6 * fs;
  const twoColumns = (W - fs) / 2 / 4 >= unitText + 6;
  const columns = twoColumns ? 2 : 1;
  const cellW = twoColumns ? (W - fs) / 2 : W;
  const unit = Math.min(unitText, cellW / 4 - 6);
  const titleLines = Math.max(...modeCells.map(cell => wrap(cell.title, fs, cellW - 4).length));
  const statusLines = Math.max(...['output.requires_grad = True: a backward graph is recorded', 'output.requires_grad = False: no graph is recorded']
    .map(text => wrap(text, fs, cellW - 4).length));
  const cellH = titleLines * 1.3 * fs + 0.6 * fs + 1.8 * fs + 1.3 * fs + 2.2 * fs + 1.8 * fs + 0.8 * fs + statusLines * 1.3 * fs + 1.6 * fs;
  return { columns, cellW, unit, titleLines, cellH, height: (4 / columns) * cellH };
}

function ModeDrawing({ p }) {
  const results = modeCells.map(cell => dropoutMode({ probability: p, training: cell.training, recording: cell.recording }));
  const describe = `Four combinations of module mode and gradient recording, with activations 1, 2, 3, 4 and dropout probability ${round(p, 2)}. In train(), units whose fixed uniform is below p are dropped and the rest are divided by ${round(1 - p, 2)}: outputs ${results[2].rows.map(row => round(row.output, 3)).join(', ')}, whether or not recording is on. In eval(), outputs equal inputs. Recording on gives output.requires_grad True; inside no_grad() it is False, in either mode.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => modeLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = modeLayout(W, fs);
    return <>
      <Markers id="pt-mode" />
      {modeCells.map((cell, index) => {
        const result = results[index];
        const col = L.columns === 2 ? index % 2 : 0;
        const row = L.columns === 2 ? Math.floor(index / 2) : index;
        const x0 = col * (L.cellW + fs);
        const y0 = row * L.cellH;
        const title = wrap(cell.title, fs, L.cellW - 4);
        const yIn = y0 + title.length * 1.3 * fs + 0.6 * fs;
        const yU = yIn + 1.8 * fs + 1.1 * fs;
        const yOut = yU + 2.2 * fs;
        const yStatus = yOut + 1.8 * fs + 0.8 * fs + fs;
        const status = wrap(cell.recording ? 'output.requires_grad = True: a backward graph is recorded' : 'output.requires_grad = False: no graph is recorded', fs, L.cellW - 4);
        const cx = k => x0 + (L.cellW / 4) * (k + 0.5);
        return <g key={index}>
          {row > 0 && col === 0 && <line x1={0} x2={W} y1={y0 - 0.6 * fs} y2={y0 - 0.6 * fs} stroke="#2c2f33" strokeWidth="1" />}
          <Lines x={x0 + 2} y={y0 + fs} fs={fs} lines={title} weight={600} fill={ink.text} />
          {result.rows.map((unit, k) => {
            const dropped = !unit.kept;
            return <g key={k}>
              <rect x={cx(k) - L.unit / 2} y={yIn} width={L.unit} height={1.8 * fs} fill={ink.dataFill} stroke={ink.data} strokeWidth="1.4" />
              <Label x={cx(k)} y={yIn + 1.25 * fs} anchor="middle" fill={ink.data}>{unit.input}</Label>
              <Label x={cx(k)} y={yU} anchor="middle" fill={cell.training ? ink.muted : ink.dim}>{cell.training ? `u ${dropoutUniforms[k]}` : 'kept'}</Label>
              <line x1={cx(k)} x2={cx(k)} y1={yU + 0.4 * fs} y2={yOut - 3} stroke={dropped ? ink.dim : ink.axis} strokeWidth="1.6"
                strokeDasharray={dropped ? '3 3' : undefined} markerEnd={dropped ? undefined : 'url(#pt-mode-fwd)'} />
              <rect x={cx(k) - L.unit / 2} y={yOut} width={L.unit} height={1.8 * fs} fill={dropped ? 'none' : ink.computedFill}
                stroke={dropped ? ink.dim : ink.computed} strokeWidth="1.4" strokeDasharray={dropped ? '4 3' : undefined} />
              <Label x={cx(k)} y={yOut + 1.25 * fs} anchor="middle" fill={dropped ? ink.muted : ink.computed}>{dropped ? '× 0' : round(unit.output, 3)}</Label>
            </g>;
          })}
          <Lines x={x0 + 2} y={yStatus} fs={fs} lines={status} fill={cell.recording ? ink.grad : ink.muted} />
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function ModeGridLab() {
  const [p, setP] = useState(0.5);
  const dropped = dropoutUniforms.map((u, k) => (u < p ? k + 1 : null)).filter(value => value !== null);
  return <Investigation id="pytorch-mode" kicker="Investigation" title="Two independent switches: forward behaviour and gradient recording">
    <Key items={[
      { name: 'input activation', colour: ink.data, fill: ink.dataFill, mark: 'box' },
      { name: 'dropout output', colour: ink.computed, fill: ink.computedFill, mark: 'box' },
      { name: 'dropped unit', colour: ink.dim, mark: 'box', dash: '4 3' },
      { name: 'u: the unit’s fixed uniform draw; train() keeps it when u ≥ p', colour: ink.muted, glyph: 'u' },
    ]} />
    <ModeDrawing p={p} />
    <div className="pt-controls">
      <Slider label="Drop probability p:" value={p} onChange={setP} min={0} max={0.9} step={0.05} format={v => round(v, 2)} />
    </div>
    <p className="pt-readout" aria-live="polite">
      In both train() cells, {dropped.length === 0 ? 'no uniform is below p, so every unit is kept' : `the ${dropped.length === 1 ? 'unit with input' : 'units with inputs'} ${joinList(dropped)} ${dropped.length === 1 ? 'is' : 'are'} dropped`}
      {p > 0 ? <> and every kept unit is divided by 1 − p = {round(1 - p, 2)}</> : <> and dividing by 1 − p = 1 changes nothing</>}, with or without no_grad(). Both eval() cells pass the inputs through as they are. Only the bottom line of each cell depends on no_grad().
    </p>
  </Investigation>;
}
