import { useEffect, useId, useState } from 'react';
import { correctionFixture, correctionModel, scalarStack, operatorPlacement, projectionModel, gateModel, nonlinearPaths } from '../../data/residual-connections-model.js';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { CodeBlock } from '../content/Code.jsx';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { ink, fmt as drawFmt, textWidth, Canvas, Label, Markers, Arrow, Box, boxWidth, Op, Cut, Row, rowSize, col, CardTable } from './ResidualDraw.jsx';
import { BlockDrawing } from './ResidualBuildupFigures.jsx';
import './mechanism-program.css';
import './residual-connections.css';

export const residualAssets = '/learn-assets/residual-connections';
const fmt = value => {
  if (Math.abs(value) < 5e-13) return '0';
  const text = Math.abs(value) > 0 && (Math.abs(value) < 0.00001 || Math.abs(value) >= 1e6)
    ? drawFmt(value, 5)
    : Number(value.toFixed(7)).toLocaleString('en-US', { maximumFractionDigits: 7 });
  return text.replace(/-/g, '−');
};
const vec = values => `[${values.map(fmt).join(', ')}]`;
const matrix = rows => `[${rows.map(vec).join(', ')}]`;
/** Three decimals for drawn cells; round-off below 0.0005 shows as 0. */
const f3 = value => Math.abs(value) < 5e-4 ? '0' : drawFmt(value, 3);
const l3 = values => values.map(f3);
const r3 = value => Math.abs(value) < 5e-4 ? 0 : Number(value.toFixed(3));
/** Fixed three decimals for the training drawing, so every cell has the same width at every step. */
const x3 = value => { const text = value.toFixed(3); return (text === '-0.000' ? '0.000' : text).replace('-', '−'); };

function Table({ caption, headers, rows }) { return <CardTable caption={caption} headings={headers} rows={rows} />; }
export { Table as ResidualTable };

/* ------------------------------------------------------------ one gradient step on the block's weights */

export function ResidualCorrectionLab() {
  const [weight, setWeight] = useState(correctionFixture), [rate, setRate] = useState(0.1), [steps, setSteps] = useState(0);
  const state = correctionModel(weight, rate);
  const canStep = steps < 10 && rate > 0;
  const spec = {
    input: { items: [{ text: 'input x', colour: ink.input }, { rows: [['2', '−1']], colour: ink.input }] },
    skip: { label: 'skip · no weights', value: 'x = [2, −1]' },
    branch: { title: 'branch F(x) = Wx', rows: [
      [{ text: 'W × x = F(x)', colour: ink.learned }],
      [{ rows: weight.map(row => row.map(x3)), colour: ink.learned }, { text: '×' }, { rows: col(['2', '−1']), colour: ink.input }, { text: '=' }, { rows: col(state.correction.map(x3)), colour: ink.computed }],
      [{ text: '∇W =', colour: ink.grad }, { rows: state.weightGradient.map(row => row.map(x3)), colour: ink.grad, stroke: ink.learned }],
    ] },
    join: 'adds matching coordinates',
    output: { items: [{ text: 'output y', colour: ink.computed }, { rows: [state.output.map(x3)], colour: ink.computed }] },
    after: [[{ text: 'target t = [1, 0]', colour: ink.muted }], [{ text: `loss ½‖y − t‖² = ${drawFmt(state.loss)}`, colour: ink.text }], [{ text: `next step at η = ${drawFmt(rate, 2)}:`, colour: ink.muted }], [{ text: `loss ${drawFmt(state.newLoss)}`, colour: ink.muted }]],
  };
  return <FlowLab id="res-correction" label="Train the correction with gradient steps">
    <BlockDrawing label={`Block during training after ${steps} steps: W = ${matrix(weight)}, output ${vec(state.output)}, loss ${fmt(state.loss)}.`} spec={spec} />
    <FlowControls>
      <FlowSlider name="Learning rate η" value={rate} onChange={setRate} min={0} max={0.2} step={0.01} format={fmt} />
      <button type="button" disabled={!canStep} onClick={() => { setWeight(state.newWeight); setSteps(value => value + 1); }}>Take one step: W ← W − η∇W</button>
      <button type="button" onClick={() => { setWeight(correctionFixture()); setSteps(0); }}>Start over</button>
    </FlowControls>
    <FlowReadout>After {steps} {steps === 1 ? 'step' : 'steps'} the loss is <strong>{fmt(state.loss)}</strong>; the next step would give W = {matrix(state.newWeight)}, output {vec(state.newOutput)} and loss <strong>{fmt(state.newLoss)}</strong>. The skip has no weight to update; only W changes. The W, ∇W, correction and output cells in the drawing are rounded to three decimals.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ log-scale dot plot (CSS-pixel layout) */

const sup = exponent => exponent === 0 ? '1' : exponent === 1 ? '10' : `10${String(exponent).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;

/* series: [{ name, colour, dashed, points: [{ x, value }] }]. Values are drawn by magnitude on a log axis:
 * filled dots are positive, hollow dots negative, an exact zero is a cross on the floor and a value
 * beyond the axis is a triangle on the edge. */
function LogPlot({ label, series, xMax, xTicks, xTitle, yMin, yMax, yTicks, yTitle, yTitleShort, reference, sign = true }) {
  const id = useId().replace(/:/g, '');
  const layout = (width, fs) => {
    const u = fs;
    const tickW = Math.max(...yTicks.map(t => textWidth(sup(t), fs)));
    const left = 2.2 * u + tickW + 0.5 * u;
    const names = [...series.map(s => s.name), ...(reference ? [reference.name] : [])];
    const endW = Math.max(...names.map(n => textWidth(n, fs))) + 0.9 * u;
    const ends = width - left - endW >= 16 * u;
    const right = ends ? endW : 1.2 * u;
    const plotW = width - left - right;
    const plotH = Math.max(10 * u, Math.min(0.55 * plotW, 15 * u));
    const top = 0.9 * u;
    const keyRows = ends ? 0 : names.length;
    const height = top + plotH + 3.4 * u + keyRows * 1.5 * u + 0.4 * u;
    return { u, left, right, plotW, plotH, top, ends, height };
  };
  return <Canvas label={label} height={(width, fs) => layout(width, fs).height}>
    {({ width, fs }) => {
      const { u, left, plotW, plotH, top, ends } = layout(width, fs);
      const bottom = top + plotH;
      const X = x => left + (x / xMax) * plotW;
      const Y = exponent => top + ((yMax - exponent) / (yMax - yMin)) * plotH;
      const place = value => {
        if (value === 0) return { y: bottom, kind: 'zero' };
        const e = Math.log10(Math.abs(value));
        if (e < yMin) return { y: bottom, kind: 'below' };
        if (e > yMax) return { y: top, kind: 'above' };
        return { y: Y(e), kind: value < 0 && sign ? 'neg' : 'pos' };
      };
      const parts = [];
      parts.push(<line key="ax" x1={left} x2={left + plotW} y1={bottom} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />);
      parts.push(<line key="ay" x1={left} x2={left} y1={top} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />);
      yTicks.forEach(t => { parts.push(<line key={`gt${t}`} x1={left} x2={left + plotW} y1={Y(t)} y2={Y(t)} stroke="#262626" strokeWidth="1" />); parts.push(<Label key={`yt${t}`} x={left - 0.5 * u} y={Y(t) + 0.35 * u} anchor="end" fill={ink.muted}>{sup(t)}</Label>); });
      xTicks.forEach(t => parts.push(<Label key={`xt${t}`} x={X(t)} y={bottom + 1.3 * u} anchor="middle" fill={ink.muted}>{String(t)}</Label>));
      parts.push(<Label key="xtitle" x={left + plotW / 2} y={bottom + 2.7 * u} anchor="middle" fill={ink.muted}>{xTitle}</Label>);
      const title = textWidth(yTitle, u) <= plotH - 0.5 * u || !yTitleShort ? yTitle : yTitleShort;
      parts.push(<Label key="ytitle" x={1.3 * u} y={top + plotH / 2} anchor="middle" rotate={-90} fill={ink.muted}>{title}</Label>);
      if (reference) {
        const ry = Y(Math.log10(reference.value));
        parts.push(<line key="ref" x1={left} x2={left + plotW} y1={ry} y2={ry} stroke="#9a9a9a" strokeWidth="1.4" strokeDasharray="2 4" />);
      }
      const endLabels = [];
      series.forEach((s, si) => {
        const placed = s.points.map(p => ({ x: X(p.x), ...place(p.value) }));
        for (let i = 1; i < placed.length; i++) {
          const a = placed[i - 1], b = placed[i];
          if ((a.kind === 'pos' || a.kind === 'neg') && (b.kind === 'pos' || b.kind === 'neg')) parts.push(<line key={`l${si}-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={s.colour} strokeWidth="1.8" strokeDasharray={s.dashed ? '5 4' : undefined} />);
        }
        const r = Math.max(3, 0.28 * u);
        placed.forEach((p, i) => {
          const key = `p${si}-${i}`;
          if (p.kind === 'pos') parts.push(<circle key={key} cx={p.x} cy={p.y} r={r} fill={s.colour} />);
          else if (p.kind === 'neg') parts.push(<circle key={key} cx={p.x} cy={p.y} r={r} fill={ink.ground} stroke={s.colour} strokeWidth="1.8" />);
          else if (p.kind === 'zero') parts.push(<Cut key={key} x={p.x} y={p.y - r - 1} size={r} colour={s.colour} />);
          else if (p.kind === 'below') parts.push(<path key={key} d={`M${p.x - r},${p.y - 2 * r - 1} L${p.x + r},${p.y - 2 * r - 1} L${p.x},${p.y - 1} Z`} fill={s.colour} />);
          else parts.push(<path key={key} d={`M${p.x - r},${p.y + 2 * r + 1} L${p.x + r},${p.y + 2 * r + 1} L${p.x},${p.y + 1} Z`} fill={s.colour} />);
        });
        const last = placed.at(-1);
        if (last) endLabels.push({ name: s.name, colour: s.colour, y: last.y + 0.35 * u, dashed: s.dashed });
      });
      if (reference) endLabels.push({ name: reference.name, colour: '#9a9a9a', y: Y(Math.log10(reference.value)) + 0.35 * u, dashed: true });
      if (ends) {
        endLabels.forEach(e => { e.y = Math.min(bottom + 0.4 * u, Math.max(top + 0.4 * u, e.y)); });
        endLabels.sort((a, b) => a.y - b.y);
        for (let k = endLabels.length - 2; k >= 0; k--) if (endLabels[k + 1].y - endLabels[k].y < 1.3 * u) endLabels[k].y = endLabels[k + 1].y - 1.3 * u;
        endLabels.forEach((e, i) => parts.push(<Label key={`e${i}`} x={left + plotW + 0.6 * u} y={e.y} fill={e.colour}>{e.name}</Label>));
      } else {
        endLabels.forEach((e, i) => {
          const ky = bottom + 3.4 * u + i * 1.5 * u;
          parts.push(<line key={`ks${i}`} x1={left} x2={left + 2.2 * u} y1={ky + 0.5 * u} y2={ky + 0.5 * u} stroke={e.colour} strokeWidth="2" strokeDasharray={e.dashed ? '5 4' : undefined} />);
          parts.push(<Label key={`kt${i}`} x={left + 2.8 * u} y={ky + 0.85 * u} fill={e.colour}>{e.name}</Label>);
        });
      }
      return <><Markers id={id} />{parts}</>;
    }}
  </Canvas>;
}

/* ------------------------------------------------------------ a skip in every block, yet the product can vanish */

export function ResidualDepthLab() {
  const [slope, setSlope] = useState(0), [depth, setDepth] = useState(10);
  const state = scalarStack(slope, depth), magnitude = Math.abs(state.gain);
  const verdict = magnitude === 0 ? 'exact cancellation' : Math.abs(magnitude - 1) < 1e-12 ? 'unit magnitude' : magnitude < 1 ? 'contraction' : 'growth';
  return <FlowLab id="res-depth" label="A skip in every block can still cancel the signal">
    <LogPlot label={`Derivative after each of ${depth} blocks with branch slope ${fmt(slope)}: ends at ${fmt(state.gain)}.`}
      series={[{ name: '∂xₖ/∂x₀', colour: ink.grad, points: state.trace.map(row => ({ x: row.step, value: row.value })) }]}
      xMax={depth} xTicks={depth <= 10 ? Array.from({ length: depth + 1 }, (_, i) => i).filter(i => depth <= 5 || i % 2 === 0 || i === depth) : [0, 5, 10, 15, 20].filter(t => t <= depth)}
      xTitle="blocks passed, k" yMin={-10} yMax={7} yTicks={[-9, -6, -3, 0, 3, 6]} yTitle="size of ∂xₖ/∂x₀" reference={{ value: 1, name: 'gain 1' }} />
    <FlowControls>
      <FlowSlider name="Branch slope a" value={slope} onChange={setSlope} min={-2} max={1} step={0.05} format={fmt} />
      <FlowSlider name="Number of blocks" value={depth} onChange={setDepth} min={1} max={20} step={1} format={value => String(value)} />
    </FlowControls>
    <FlowReadout>Each block multiplies by 1 + a = <strong>{fmt(state.multiplier)}</strong>; after {depth} blocks the derivative is <strong>{fmt(state.gain)}</strong> ({verdict}). Filled dots are positive, hollow dots negative; a cross on the floor is exactly 0 and a triangle on the floor is below 10⁻¹⁰.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ what survives an operation after the join */

function OrderDrawing({ mode, state }) {
  const id = useId().replace(/:/g, '');
  const opText = mode === 'post-relu' ? 'ReLU' : mode === 'post-ln' ? 'LayerNorm' : 'nothing after the join';
  const draw = (width, fs) => {
    const u = fs, cwid = Math.min(width - 2, 30 * u), x0 = (width - cwid) / 2, cX = x0 + cwid / 2 - 3.5 * u, r = 0.75 * u;
    const parts = [];
    const inItems = [{ text: 'skip x =', colour: ink.input }, { rows: [l3(state.input)], colour: ink.input }];
    parts.push(<Row key="in" cx={cX} y={0.3 * u} items={inItems} fs={u} />);
    const yJ = 0.3 * u + 1.55 * u + 1.8 * u;
    parts.push(<Arrow key="a1" id={id} kind="skip" width={2.4} points={[[cX, 1.95 * u], [cX, yJ - r - 0.1 * u]]} />);
    parts.push(<Op key="j" x={cX} y={yJ} r={r} />);
    parts.push(<Label key="F" x={cX + r + 0.5 * u} y={yJ + 0.35 * u} fill={ink.computed}>F(x) = [0, 0]</Label>);
    const yOp = yJ + r + 1.3 * u, ow = boxWidth([opText], u), oh = 1.8 * u;
    parts.push(<Arrow key="a2" id={id} kind="fwd" points={[[cX, yJ + r], [cX, yOp - 0.15 * u]]} />);
    parts.push(<Box key="op" x={cX - ow / 2} y={yOp} w={ow} h={oh} lines={[opText]} fs={u} dash={mode === 'inside' ? '5 4' : undefined} stroke={mode === 'inside' ? ink.dim : ink.op} />);
    if (mode !== 'inside') parts.push(<Label key="opn" x={cX + ow / 2 + 0.5 * u} y={yOp + oh / 2 + 0.35 * u} fill={ink.muted}>on the direct path</Label>);
    const yOut = yOp + oh + 1.3 * u;
    parts.push(<Arrow key="a3" id={id} kind="fwd" points={[[cX, yOp + oh], [cX, yOut - 0.15 * u]]} />);
    parts.push(<Row key="out" cx={cX} y={yOut} items={[{ text: 'output =', colour: ink.computed }, { rows: [l3(state.output)], colour: ink.computed }]} fs={u} />);
    const yJac = yOut + 1.55 * u + 1.0 * u;
    parts.push(<Row key="jac" cx={x0 + cwid / 2} y={yJac} items={[{ text: 'Jacobian', colour: ink.grad }, { rows: state.jacobian.map(l3), colour: ink.grad }, { text: '× [1, 1] =', colour: ink.grad }, { rows: [l3(state.shiftDirection)], colour: ink.grad }]} fs={u} />);
    return { height: yJac + 3.1 * u + 0.5 * u, parts };
  };
  return <Canvas label={`Zero correction: skip value ${vec(state.input)} passes ${opText} and becomes ${vec(state.output)}.`} height={(width, fs) => draw(width, fs).height}>
    {({ width, fs }) => <><Markers id={id} />{draw(width, fs).parts}</>}
  </Canvas>;
}

export function ResidualOrderLab() {
  const [mode, setMode] = useState('post-relu'), [shift, setShift] = useState(0);
  const state = operatorPlacement(mode, shift);
  return <FlowLab id="res-order" label="Move an operation; inspect what survives">
    <OrderDrawing mode={mode} state={state} />
    <FlowControls>
      <FlowChoice label="After the join" value={mode} onChange={setMode} options={[['inside', 'Nothing'], ['post-relu', 'ReLU'], ['post-ln', 'LayerNorm']]} />
      <FlowSlider name="Common shift added to both inputs" value={shift} onChange={setShift} min={-3} max={3} step={0.25} format={fmt} />
    </FlowControls>
    <FlowReadout>Output − input = {vec(state.difference.map(r3))}; response to a common shift, Jacobian × [1, 1] = <strong>{vec(state.shiftDirection.map(r3))}</strong> (rounded to three decimals). {mode === 'post-ln' ? 'A common shift moves the input but leaves this normalized output the same.' : mode === 'post-relu' ? 'Positive coordinates pass through; negative ones become 0. At exactly zero this follows PyTorch’s zero ReLU derivative.' : 'The raw values and the whole identity derivative reach the output.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ the skip's third coordinate */

function ProjectionDrawing({ state, skip, broadcast }) {
  const id = useId().replace(/:/g, '');
  const draw = (width, fs) => {
    const u = fs, cwid = Math.min(width - 2, 30 * u), x0 = (width - cwid) / 2, mid = x0 + cwid / 2, r = 0.75 * u;
    const parts = [];
    parts.push(<Row key="in" cx={mid} y={0.3 * u} items={[{ text: 'input x', colour: ink.input }, { rows: [l3(state.input)], colour: ink.input }]} fs={u} />);
    const yCols = 0.3 * u + 1.55 * u + 2.4 * u;
    const leftItems = skip === 'projection'
      ? [{ text: 'P', colour: ink.learned }, { rows: state.projection.map(l3), colour: ink.learned, highlight: i => i === 2 }, { text: 'x =' }, { rows: col(l3(state.skip)), colour: ink.input }]
      : [{ text: 'identity:', colour: ink.input }, { rows: col(l3(state.skip)), colour: ink.input }];
    const rightItems = broadcast
      ? [{ text: 'F =', colour: ink.computed }, { rows: col(['0.5', '0.5', '0.5']), colour: ink.computed, dash: '4 3' }]
      : [{ text: 'F =', colour: ink.computed }, { rows: col(l3(state.correction)), colour: ink.computed }];
    const L = rowSize(leftItems, u), R = rowSize(rightItems, u);
    const gap = Math.max(1.5 * u, cwid - L.w - R.w - 1 * u);
    const lx = mid - (L.w + R.w + Math.min(gap, 3 * u)) / 2, rx = lx + L.w + Math.min(gap, 3 * u);
    const colH = Math.max(L.h, R.h);
    parts.push(<Row key="L" left={lx} y={yCols} items={leftItems} fs={u} />);
    parts.push(<Row key="R" left={rx} y={yCols} items={rightItems} fs={u} />);
    parts.push(<Label key="Lt" x={lx} y={yCols - 0.6 * u} fill={ink.input}>skip</Label>);
    parts.push(<Label key="Rt" x={rx} y={yCols - 0.6 * u} fill={ink.learned}>branch</Label>);
    const lc = lx + L.w / 2, rc = rx + R.w / 2;
    parts.push(<Arrow key="aL" id={id} kind="skip" points={[[mid, 1.95 * u], [mid, 2.7 * u], [lc, 2.7 * u], [lc, yCols - 1.5 * u]]} head={false} />);
    parts.push(<Arrow key="aR" id={id} kind="fwd" points={[[mid, 2.7 * u], [rc, 2.7 * u], [rc, yCols - 1.5 * u]]} head={false} />);
    const yJ = yCols + colH + 1.8 * u;
    parts.push(<Arrow key="jL" id={id} kind="skip" points={[[lc, yCols + colH + 0.2 * u], [lc, yJ], [mid - r - 0.1 * u, yJ]]} />);
    parts.push(<Arrow key="jR" id={id} kind="fwd" points={[[rc, yCols + colH + 0.2 * u], [rc, yJ], [mid + r + 0.1 * u, yJ]]} />);
    const ok = state.compatible;
    parts.push(<Op key="j" x={mid} y={yJ} r={r} stroke={ok ? ink.op : ink.dim} dash={ok ? undefined : '4 3'} />);
    if (!ok) parts.push(<Cut key="cut" x={mid} y={yJ} size={0.5 * u} colour={ink.trace} />);
    const yO = yJ + r + 1.2 * u;
    if (ok) {
      parts.push(<Arrow key="o" id={id} kind="fwd" points={[[mid, yJ + r], [mid, yO - 0.15 * u]]} />);
      parts.push(<Row key="out" cx={mid} y={yO} items={[{ text: 'y =', colour: ink.computed }, { rows: [l3(state.output)], colour: ink.computed }]} fs={u} />);
      parts.push(<Row key="g" cx={mid} y={yO + 2.4 * u} items={[{ text: 'Pᵀ[1, 2, 3] =', colour: ink.grad }, { rows: [l3(state.gradient)], colour: ink.grad }]} fs={u} />);
    } else {
      parts.push(<Label key="no1" x={mid} y={yO + 0.6 * u} anchor="middle" fill={ink.text}>2 values + 3 values:</Label>);
      parts.push(<Label key="no2" x={mid} y={yO + 1.9 * u} anchor="middle" fill={ink.text}>no output, no backward</Label>);
    }
    return { height: yO + 4.3 * u, parts };
  };
  return <Canvas label={state.compatible ? `Skip ${vec(state.skip)} plus correction gives ${vec(state.output)}.` : 'Identity skip with 2 values cannot be added to 3 correction values.'} height={(width, fs) => draw(width, fs).height}>
    {({ width, fs }) => <><Markers id={id} />{draw(width, fs).parts}</>}
  </Canvas>;
}

export function ResidualProjectionLab() {
  const [skip, setSkip] = useState('projection'), [row, setRow] = useState('sum'), [correction, setCorrection] = useState('three');
  const rows = { sum: [1, 1], zero: [0, 0], difference: [1, -1] };
  const state = projectionModel(rows[row], false, skip === 'projection', correction === 'broadcast');
  return <FlowLab id="res-projection" label="Match the coordinates and their meanings">
    <ProjectionDrawing state={state} skip={skip} broadcast={correction === 'broadcast'} />
    <FlowControls>
      <FlowChoice label="Skip" value={skip} onChange={setSkip} options={[['identity', 'Identity'], ['projection', 'Projection P']]} />
      {skip === 'projection' && <FlowChoice label="Third row of P" value={row} onChange={setRow} options={[['sum', '[1, 1]'], ['difference', '[1, −1]'], ['zero', '[0, 0]']]} />}
      <FlowChoice label="Correction" value={correction} onChange={setCorrection} options={[['three', 'Three values'], ['broadcast', 'One, broadcast']]} />
    </FlowControls>
    <FlowReadout>{state.compatible ? <>Third skip coordinate {fmt(rows[row][0])} × 2 + ({fmt(rows[row][1])}) × (−1) = {fmt(state.skip[2])}; output <strong>{vec(state.output)}</strong>; an upstream gradient [1, 2, 3] returns through the skip as Pᵀg = <strong>{vec(state.gradient)}</strong>.{correction === 'broadcast' ? ' The dashed cells are copies of one value, 0.5, broadcast to all three features.' : ''}</> :'Shape mismatch: 2 skip values cannot be added to 3 correction values, so no output or backward result exists.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ a learned gate α that starts at 0 */

export function ResidualOpeningLab() {
  const [scale, setScale] = useState(0), [kind, setKind] = useState('scalar'), [firstCorrection, setFirstCorrection] = useState(0);
  const state = gateModel(scale, kind, firstCorrection);
  const show = value => Array.isArray(value) ? vec(value) : fmt(value);
  const showDrawn = value => Array.isArray(value) ? `[${l3(value).join(', ')}]` : f3(value);
  const spec = {
    input: { items: [{ text: 'input x', colour: ink.input }, { rows: [['1', '2']], colour: ink.input }] },
    skip: { label: 'skip · identity', value: 'x = [1, 2]' },
    branch: { title: 'branch F (weights inside)', rows: [
      [{ text: 'F(x) =', colour: ink.computed }, { rows: [l3(state.branch)], colour: ink.computed }],
      [{ text: '∇W of F =', colour: ink.grad }, { rows: state.branchGradient.map(l3), colour: ink.grad, stroke: ink.learned }],
    ] },
    gate: { left: [[kind === 'channel' ? `α = ${f3(scale)} each` : `α = ${f3(scale)}`, ink.learned]], right: [['∂L/∂α =', ink.grad], [showDrawn(state.scaleGradient), ink.grad]] },
    join: 'adds αF(x)',
    output: { items: [{ text: 'y', colour: ink.computed }, { rows: [l3(state.output)], colour: ink.computed }] },
    after: [[{ text: `loss ½‖y‖² = ${drawFmt(state.loss, 3)}`, colour: ink.text }]],
  };
  return <FlowLab id="res-opening" label="A zero gate still lets the gate itself learn">
    <BlockDrawing label={`Gated block: α = ${fmt(scale)}, output ${vec(state.output)}, gate gradient ${show(state.scaleGradient)}.`} spec={spec} />
    <FlowControls>
      <FlowSlider name="Initial gate α" value={scale} onChange={setScale} min={-1} max={1} step={0.05} format={fmt} />
      <FlowChoice label="Gate shape" value={kind} onChange={setKind} options={[['scalar', 'One scalar'], ['channel', 'One per feature']]} />
      <FlowSlider name="First branch correction" value={firstCorrection} onChange={setFirstCorrection} min={-1} max={1} step={0.05} format={fmt} />
    </FlowControls>
    <FlowReadout>Gate gradient <span className="ink-backward">{show(state.scaleGradient)}</span>; gradient for the weights inside F (a 2 × 2 matrix acting on x) <span className="ink-backward">{matrix(state.branchGradient)}</span>. One gate-only step at rate 0.1 moves α to <strong>{show(state.nextScale)}</strong> and the loss from {fmt(state.loss)} to <strong>{fmt(state.nextLoss)}</strong>. {scale === 0 ? 'At α = 0 the branch weights get no gradient yet, but α does, so the next step can reach them.' : 'A nonzero gate passes a gradient to the branch weights immediately.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ measured experiment */

let measurementsPromise;
function fetchMeasurements() { if (!measurementsPromise) measurementsPromise = fetch(`${residualAssets}/browser-measurements.json`).then(response => { if (!response.ok) throw new Error('Saved measurements unavailable'); return response.json(); }).catch(error => { measurementsPromise = null; throw error; }); return measurementsPromise; }
function useMeasurements() {
  const [data, setData] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => { let active = true; setFailed(false); fetchMeasurements().then(value => { if (active) setData(value); }).catch(() => { if (active) setFailed(true); }); return () => { active = false; }; }, [attempt]);
  return { data, failed, retry: () => setAttempt(value => value + 1) };
}
const modeLabel = { stem_only: 'Stem only', plain: 'Plain', residual: 'Additive residual', scaled: 'Fixed 1/√L scale', rezero: 'Learned zero gate' };
function Pending({ id, label, failed, retry }) {
  return <FlowLab id={id} label={label}>{failed ? <p role="alert">The saved measurements could not load. <button type="button" onClick={retry}>Retry</button></p> : <p role="status">Loading the measurements…</p>}</FlowLab>;
}

// Three training images: real UCI digits drawn from their 8 × 8 pixel values.
export function ResidualDigitSpecimens() {
  const { data, failed, retry } = useMeasurements();
  if (!data) return <Pending id="res-digits" label="Three training images" failed={failed} retry={retry} />;
  return <figure data-figure="residual-digit-specimens"><div className="res-digits">{data.specimens.map(row => <div className="res-digit" key={row.source_id}><svg className="res-pixels" width="72" height="72" viewBox="0 0 80 80" role="img" aria-label={`UCI digit ${row.digit}, source row ${row.source_id}, 8 by 8 pixels`}>{row.pixels.map((value, i) => <rect key={i} x={10 * (i % 8)} y={10 * Math.floor(i / 8)} width={10} height={10} fill={`rgb(${20 + Math.round(value * 14)},${20 + Math.round(value * 11)},${20 + Math.round(value * 5)})`} />)}</svg><p className="res-digit-label">Digit {row.digit}<br />source row {row.source_id}</p></div>)}</div></figure>;
}

export const evidenceRange = [1e-4, 10];

// Saved fits: choose a seed, a depth and a connection; read the learning curves on one fixed log axis.
export function ResidualEvidenceLab() {
  const { data, failed, retry } = useMeasurements();
  const [seed, setSeed] = useState(1), [depth, setDepth] = useState(12), [mode, setMode] = useState('residual');
  if (!data) return <Pending id="res-evidence" label="Compare the fitted models" failed={failed} retry={retry} />;
  const fit = data.fits.find(row => row.seed === seed && row.depth === depth && row.mode === mode), baseline = data.fits.find(row => row.seed === seed && row.depth === 0);
  const final = fit.trace.at(-1), baselineFinal = baseline.trace.at(-1);
  return <FlowLab id="res-evidence" label="Compare the fitted models">
    <LogPlot label={`Mean cross-entropy, log scale, over Adam updates for seed ${seed}, ${depth} blocks, ${modeLabel[mode]}: training and validation, with the stem-only validation value as a reference.`}
      series={[{ name: 'training', colour: ink.learned, points: fit.trace.map(row => ({ x: row.step, value: row.training.ce })) }, { name: 'validation', colour: ink.computed, dashed: true, points: fit.trace.map(row => ({ x: row.step, value: row.validation.ce })) }]}
      xMax={250} xTicks={[0, 100, 250]} xTitle="Adam updates" yMin={-4} yMax={1} yTicks={[-4, -3, -2, -1, 0, 1]} yTitle="cross-entropy (nats)" yTitleShort="cross-entropy" reference={{ value: baselineFinal.validation.ce, name: 'stem only' }} sign={false} />
    <FlowControls>
      <FlowChoice label="Connection" value={mode} onChange={setMode} options={['plain', 'residual', 'scaled', 'rezero'].map(value => [value, modeLabel[value]])} />
      <FlowChoice label="Blocks" value={depth} onChange={setDepth} options={[2, 6, 12].map(value => [value, String(value)])} />
      <FlowChoice label="Seed" value={seed} onChange={setSeed} options={[1, 2, 3].map(value => [value, `seed ${value}`])} />
    </FlowControls>
    <FlowReadout>{modeLabel[mode]}, {depth} blocks, seed {seed}: <strong>{final.validation.correct}/120</strong> validation digits correct, validation CE {fmt(final.validation.ce)}, training CE {fmt(final.training.ce)}, {fit.trainable_count.toLocaleString('en-US')} parameters. The same seed’s stem-only model, the dotted line: {baselineFinal.validation.correct}/120, CE {fmt(baselineFinal.validation.ce)}. Points are the measurements at updates 0, 1, 25, 100 and 250; lines only connect them.</FlowReadout>
  </FlowLab>;
}

// Three diagnostics for seed 1: gradient reaching the layers at update 0, final gates, branch movement.
export function ResidualDiagnosticsFigure() {
  const { data, failed, retry } = useMeasurements();
  if (!data) return <Pending id="res-diagnostics" label="Diagnostics for seed 1" failed={failed} retry={retry} />;
  const fit = mode => data.fits.find(row => row.seed === 1 && row.depth === 12 && row.mode === mode);
  const gradients = ['plain', 'residual'].map(mode => [mode, fit(mode).trace.find(row => row.step === 0).diagnostics.layers]);
  const gated = fit('rezero');
  const moves = Object.entries(gated.parameter_displacements).filter(([name]) => /^blocks\.\d+\.(lower|upper)\.weight$/.test(name)).map(([, value]) => value);
  return <figure data-figure="residual-diagnostics">
    <div className="res-columns">
      <div><h5>Gradient reaching each layer at update 0 (RMS, 12 blocks)</h5>{gradients.map(([mode, layers]) => <p key={mode} className="res-value">{modeLabel[mode]}: stem <span className="ink-backward">{fmt(layers[0].activation_gradient_rms)}</span> … last block <span className="ink-backward">{fmt(layers.at(-1).activation_gradient_rms)}</span></p>)}</div>
      <div><h5>Learned-gate model after training</h5><p>final gates α, one per block:</p><ol className="res-chips" aria-label="Final learned gates">{gated.scales.map((value, i) => <li key={i} className="res-chip-learned"><span>block {i + 1}</span>{fmt(Number(value.toFixed(3)))}</li>)}</ol><p>branch weight matrices moved <strong>{Math.min(...moves).toFixed(2)}–{Math.max(...moves).toFixed(2)}</strong> from their initialization (Frobenius norm)</p></div>
    </div>
  </figure>;
}

/* ------------------------------------------------------------ delete one trained block */

function AblationDrawing({ rows, full, omit }) {
  const id = useId().replace(/:/g, '');
  const entries = [{ key: -1, name: 'full model', correct: full }, ...rows.map(row => ({ key: row.omitted_block, name: `omit ${row.omitted_block + 1}`, correct: row.correct }))];
  const draw = (width, fs) => {
    const u = fs, cwid = Math.min(width - 2, 32 * u), x0 = (width - cwid) / 2;
    const parts = [];
    // the trained six-block stream, with the omitted block cut out
    const slot = (cwid - 1 * u) / 6, bw = Math.min(slot - 0.6 * u, 3 * u), sy = 3.6 * u;
    parts.push(<Arrow key="stream" id={id} kind="skip" width={2.4} points={[[x0, sy], [x0 + cwid - 0.2 * u, sy]]} />);
    rows.forEach((row, i) => {
      const cx = x0 + 0.5 * u + slot * (i + 0.5), cut = row.omitted_block === omit;
      parts.push(<line key={`b${i}a`} x1={cx - bw / 4} x2={cx - bw / 4} y1={sy} y2={2.2 * u} stroke={cut ? ink.dim : ink.axis} strokeWidth="1.5" strokeDasharray={cut ? '4 3' : undefined} />);
      parts.push(<line key={`b${i}b`} x1={cx + bw / 4} x2={cx + bw / 4} y1={2.2 * u} y2={sy} stroke={cut ? ink.dim : ink.axis} strokeWidth="1.5" strokeDasharray={cut ? '4 3' : undefined} />);
      parts.push(<Box key={`b${i}`} x={cx - bw / 2} y={0.4 * u} w={bw} h={1.8 * u} lines={[[String(i + 1), cut ? ink.muted : ink.learned]]} fs={u} stroke={cut ? ink.dim : ink.learned} dash={cut ? '4 3' : undefined} />);
      if (cut) parts.push(<Cut key={`c${i}`} x={cx} y={2.9 * u} size={0.4 * u} colour={ink.trace} />);
    });
    parts.push(<Label key="sl" x={x0} y={sy + 1.4 * u} fill={ink.input}>skip stream, six trained blocks</Label>);
    // bars: correct out of 120
    const top = sy + 2.6 * u, rowH = 1.75 * u;
    const nameW = textWidth('full model', u) + 0.5 * u, valW = textWidth('120/120', u) + 0.4 * u;
    const bx = x0 + nameW, bwMax = cwid - nameW - valW;
    entries.forEach((e, i) => {
      const y = top + i * rowH, sel = e.key === omit;
      parts.push(<Label key={`n${i}`} x={bx - 0.4 * u} y={y + 0.95 * u} anchor="end" fill={sel ? ink.trace : ink.text} weight={sel ? 700 : undefined}>{e.name}</Label>);
      parts.push(<rect key={`r${i}`} x={bx} y={y + 0.2 * u} width={Math.max(1, bwMax * e.correct / 120)} height={1.1 * u} fill={e.key === -1 ? ink.computedFill : '#2a2330'} stroke={sel ? ink.trace : ink.computed} strokeWidth={sel ? 2.4 : 1.2} />);
      parts.push(<Label key={`v${i}`} x={bx + bwMax * e.correct / 120 + 0.3 * u} y={y + 0.95 * u} fill={ink.computed}>{`${e.correct}/120`}</Label>);
    });
    const yEnd = top + entries.length * rowH;
    parts.push(<line key="ax" x1={bx} x2={bx} y1={top} y2={yEnd} stroke={ink.axis} strokeWidth="1.2" />);
    parts.push(<Label key="ax0" x={bx} y={yEnd + 1.1 * u} anchor="middle" fill={ink.muted}>0</Label>);
    parts.push(<Label key="axt" x={bx + bwMax} y={yEnd + 1.1 * u} anchor="end" fill={ink.muted}>120 correct</Label>);
    return { height: yEnd + 1.6 * u, parts };
  };
  return <Canvas label={`Validation digits correct out of 120 for the full six-block model and with each block omitted: ${entries.map(e => `${e.name} ${e.correct}`).join(', ')}.`} height={(width, fs) => draw(width, fs).height}>
    {({ width, fs }) => <><Markers id={id} />{draw(width, fs).parts}</>}
  </Canvas>;
}

export function ResidualAblationLab() {
  const { data, failed, retry } = useMeasurements();
  const [seed, setSeed] = useState(1), [mode, setMode] = useState('residual'), [omit, setOmit] = useState(-1);
  if (!data) return <Pending id="res-ablation" label="Remove one trained block" failed={failed} retry={retry} />;
  const fit = data.fits.find(row => row.seed === seed && row.depth === 6 && row.mode === mode);
  const final = fit.trace.at(-1);
  const rows = fit.validation_block_ablations;
  const ablation = rows.find(row => row.omitted_block === omit);
  return <FlowLab id="res-ablation" label="Remove one trained block">
    <AblationDrawing rows={rows} full={final.validation.correct} omit={omit} />
    <div className="rd-omit" role="group" aria-label="Choose a block to omit">
      <button type="button" aria-pressed={omit === -1} onClick={() => setOmit(-1)}>Full model</button>
      {rows.map(row => <button type="button" key={row.omitted_block} aria-pressed={omit === row.omitted_block} onClick={() => setOmit(row.omitted_block)}>Omit {row.omitted_block + 1}</button>)}
    </div>
    <FlowControls>
      <FlowChoice label="Connection" value={mode} onChange={value => { setMode(value); setOmit(-1); }} options={['residual', 'scaled', 'rezero'].map(value => [value, modeLabel[value]])} />
      <FlowChoice label="Seed" value={seed} onChange={value => { setSeed(value); setOmit(-1); }} options={[1, 2, 3].map(value => [value, `seed ${value}`])} />
    </FlowControls>
    <FlowReadout>{ablation ? <>Without block {omit + 1}: <strong>{ablation.correct}/120</strong> correct, CE {fmt(ablation.ce)}. Full six-block model: {final.validation.correct}/120, CE {fmt(final.validation.ce)}.</> : <>Full six-block {modeLabel[mode].toLowerCase()} model, seed {seed}: <strong>{final.validation.correct}/120</strong> correct, CE {fmt(final.validation.ce)}. Choose a block to omit it.</>} Nothing is retrained after a block is removed.</FlowReadout>
    <p className="flow-note"><a href={`${residualAssets}/calculated-inputs.json`} download>Download every measured value</a>, including split IDs, per-layer diagnostics and parameter displacements.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ unravelled paths of two linear blocks */

export function ResidualPathsFigure() {
  const id = useId().replace(/:/g, '');
  const state = nonlinearPaths(1);
  const draw = (width, fs) => {
    const u = fs, cwid = Math.min(width - 2, 30 * u), x0 = (width - cwid) / 2, mid = x0 + cwid / 2;
    const parts = [];
    const lanes = [['x', []], ['W₀x', [0]], ['W₁x', [1]], ['W₁W₀x', [0, 1]]];
    const lw = cwid / 4, top = 0.3 * u;
    parts.push(<Row key="in" cx={mid} y={top} items={[{ text: 'input x', colour: ink.input }]} fs={u} />);
    const yFan = top + 2.3 * u, rowY = [yFan + 1.6 * u, yFan + 5.0 * u], yEnd = yFan + 8.6 * u;
    lanes.forEach(([name, uses], i) => {
      const cx = x0 + lw * (i + 0.5);
      const kind = uses.length ? 'fwd' : 'skip';
      parts.push(<Arrow key={`f${i}`} id={id} kind={kind} head={false} points={[[mid, top + 1.6 * u], [mid, yFan], [cx, yFan], [cx, rowY[0]]]} />);
      [0, 1].forEach(b => {
        const y = rowY[b];
        if (uses.includes(b)) {
          const w = Math.min(lw - 0.6 * u, 3 * u);
          parts.push(<Box key={`w${i}${b}`} x={cx - w / 2} y={y} w={w} h={1.8 * u} lines={[[`W${'₀₁'[b]}`, ink.learned]]} fs={u} stroke={ink.learned} />);
          parts.push(<line key={`l${i}${b}`} x1={cx} x2={cx} y1={y + 1.8 * u} y2={b === 0 ? rowY[1] : yEnd} stroke={ink.axis} strokeWidth="1.6" />);
        } else parts.push(<line key={`l${i}${b}`} x1={cx} x2={cx} y1={y} y2={b === 0 ? rowY[1] : yEnd} stroke={uses.length ? ink.axis : ink.input} strokeWidth={uses.length ? 1.6 : 2.4} />);
      });
      parts.push(<Label key={`n${i}`} x={cx} y={yEnd + 1.2 * u} anchor="middle" fill={i === 0 ? ink.input : ink.computed}>{name}</Label>);
    });
    const ySum = yEnd + 3.4 * u, r = 0.8 * u;
    lanes.forEach((_, i) => { const cx = x0 + lw * (i + 0.5); parts.push(<Arrow key={`s${i}`} id={id} kind={i === 0 ? 'skip' : 'fwd'} points={[[cx, yEnd + 1.7 * u], [cx, ySum - r - 0.6 * u], [mid + (cx < mid ? -r : cx > mid ? r : 0) * 0.7, ySum - r * 0.7]]} />); });
    parts.push(<Op key="sum" x={mid} y={ySum} r={r} />);
    parts.push(<Label key="sumt" x={mid + r + 0.5 * u} y={ySum + 0.35 * u} fill={ink.computed}>(I + W₁)(I + W₀)x</Label>);
    parts.push(<Label key="share" x={mid} y={ySum + 2.3 * u} anchor="middle" fill={ink.learned}>two W₀ boxes, one matrix; same for W₁</Label>);
    // nonlinear trace
    const y2 = ySum + 4.6 * u;
    parts.push(<Label key="nl" x={x0} y={y2} weight="600">Nonlinear F(x) = x², x₀ = 1:</Label>);
    parts.push(<Row key="t1" left={x0} y={y2 + 0.7 * u} items={[{ text: 'x₁ = 1 +' }, { rows: [['1']], colour: ink.computed }, { text: '=' }, { rows: [[String(state.first)]], colour: ink.computed }]} fs={u} />);
    parts.push(<Row key="t2" left={x0} y={y2 + 2.8 * u} items={[{ text: `x₂ = ${state.first} +` }, { rows: [['4']], colour: ink.computed }, { text: '=' }, { rows: [[String(state.actual)]], colour: ink.computed, highlight: () => true }]} fs={u} />);
    parts.push(<Label key="t3" x={x0} y={y2 + 5.9 * u} fill={ink.muted}>{`summing four paths: 1+1+1+1 = ${state.invalid}`}</Label>);
    parts.push(<Cut key="t3x" x={x0 + textWidth(`summing four paths: 1+1+1+1 = ${state.invalid}`, u) + 0.7 * u} y={y2 + 5.55 * u} size={0.4 * u} colour={ink.trace} />);
    return { height: y2 + 6.8 * u, parts };
  };
  return <figure data-figure="residual-paths">
    <Canvas label={`Two linear residual blocks unravelled into four paths x, W₀x, W₁x and W₁W₀x that add at the output; with F(x) = x² the true result is ${state.actual}, not ${state.invalid}.`} height={(width, fs) => draw(width, fs).height}>
      {({ width, fs }) => <><Markers id={id} />{draw(width, fs).parts}</>}
    </Canvas>
  </figure>;
}

/* ------------------------------------------------------------ forward Euler for dx/dt = −x */

export function ResidualEulerLab() {
  const [stepSize, setStepSize] = useState(0.1);
  const visibleSteps = 10;
  const state = scalarStack(-stepSize, visibleSteps);
  const verdict = stepSize === 0 ? 'Identity: time has not advanced.' : stepSize === 2 ? 'The sign alternates with constant magnitude.' : stepSize > 2 ? 'The magnitude grows despite a direct path in every update.' : stepSize === 1 ? 'The first update reaches zero exactly.' : stepSize < 1 ? 'The magnitude contracts without changing sign.' : 'The magnitude contracts while alternating sign.';
  return <FlowLab id="res-euler" label="A stable equation can have an unstable discrete update">
    <LogPlot label={`Euler state over ${visibleSteps} steps with step size ${fmt(stepSize)}: ends at ${fmt(state.gain)}.`}
      series={[{ name: 'xₖ', colour: ink.computed, points: state.trace.map(row => ({ x: row.step, value: row.value })) }, { name: 'exact e⁻ᵗ', colour: ink.input, dashed: true, points: state.trace.map(row => ({ x: row.step, value: Math.exp(-stepSize * row.step) })) }]}
      xMax={10} xTicks={[0, 2, 4, 6, 8, 10]} xTitle="Euler step k" yMin={-6} yMax={4} yTicks={[-6, -4, -2, 0, 2, 4]} yTitle="size of xₖ" />
    <FlowControls>
      <FlowSlider name="Step size Δt" value={stepSize} onChange={setStepSize} min={0} max={3} step={0.05} format={fmt} />
    </FlowControls>
    <FlowReadout>Each step multiplies by 1 − Δt = <strong>{fmt(state.multiplier)}</strong>; after {visibleSteps} steps x = <strong>{fmt(state.gain)}</strong>, while the exact solution at t = {fmt(10 * stepSize)} is {fmt(Math.exp(-10 * stepSize))}. {verdict} Hollow dots are negative values; a cross on the floor is exactly 0. This is a calculation for a differential equation, not neural training.</FlowReadout>
  </FlowLab>;
}

// Illustrative residual denoising arithmetic.
export function ResidualDenoisingFigure() {
  return <figure data-figure="residual-denoising"><div className="res-flow">
    <div className="res-input">observed <span className="ink-input">z = [0.2, 0.9, 0.4]</span></div>
    <div className="res-computed">estimated noise <span className="ink-computed">n̂(z) = [0.1, −0.1, 0.2]</span> (hypothetical)</div>
    <div className="res-arrow" aria-hidden="true">↓ z − n̂(z)</div>
    <div className="res-computed">denoised <span className="ink-computed">[0.1, 1.0, 0.2]</span></div>
  </div></figure>;
}

/* ------------------------------------------------------------ what each value must be kept for: a timeline */

export function ResidualMemoryFigure() {
  const draw = (width, fs) => {
    const u = fs, cwid = Math.min(width - 2, 30 * u), x0 = (width - cwid) / 2;
    const T = t => x0 + (t / 2) * cwid;
    const parts = [];
    parts.push(<Label key="fw" x={T(0.5)} y={1.0 * u} anchor="middle" fill={ink.muted}>forward pass</Label>);
    parts.push(<Label key="bw" x={T(1.5)} y={1.0 * u} anchor="middle" fill={ink.grad}>backward pass</Label>);
    parts.push(<line key="axis" x1={x0} x2={x0 + cwid} y1={1.6 * u} y2={1.6 * u} stroke={ink.axis} strokeWidth="1.2" />);
    parts.push(<line key="mid" x1={T(1)} x2={T(1)} y1={1.3 * u} y2={1.9 * u} stroke={ink.axis} strokeWidth="1.6" />);
    let y = 2.3 * u;
    const row = (key, text, colour, paint) => {
      parts.push(<Label key={`${key}t`} x={x0} y={y + 1.0 * u} fill={colour}>{text}</Label>);
      const by = y + 1.5 * u;
      parts.push(<line key={`${key}d`} x1={T(1)} x2={T(1)} y1={by - 0.1 * u} y2={by + 1.3 * u} stroke={ink.axis} strokeWidth="1" strokeDasharray="3 3" />);
      paint(by);
      y += 3.3 * u;
    };
    const bar = (key, by, t0, t1, colour, fill, dash) => parts.push(<rect key={key} x={T(t0)} y={by} width={Math.max(2, T(t1) - T(t0))} height={1.2 * u} rx="3" fill={fill} stroke={colour} strokeWidth="1.5" strokeDasharray={dash} />);
    row('x', 'x: kept for W₁’s gradient', ink.input, by => bar('xb', by, 0, 1.75, ink.input, ink.inputFill));
    row('h', 'h = tanh(W₁x): kept for W₂', ink.computed, by => bar('hb', by, 0.15, 1.5, ink.computed, ink.computedFill));
    row('F', 'F(x): freed after the add', ink.computed, by => bar('Fb', by, 0.3, 0.45, ink.computed, ink.computedFill));
    row('a', '⊕ add: saves nothing', ink.op, by => parts.push(<Op key="ab" x={T(0.45)} y={by + 0.6 * u} r={0.55 * u} />));
    parts.push(<line key="sep" x1={x0} x2={x0 + cwid} y1={y + 0.2 * u} y2={y + 0.2 * u} stroke="#333" strokeWidth="1" />);
    y += 0.5 * u;
    let barY = 0;
    row('c', 'with checkpointing, h is', ink.muted, by => { barY = by; bar('c1', by, 0.15, 0.4, ink.computed, ink.computedFill); bar('c2', by, 1.2, 1.5, ink.computed, 'none', '4 3'); });
    parts.push(<Label key="c1l" x={T(0.4) + 0.4 * u} y={barY + 0.95 * u} fill={ink.computed}>dropped</Label>);
    parts.push(<Label key="c2l" x={T(1.5) + 0.4 * u} y={barY + 0.95 * u} fill={ink.computed}>rebuilt</Label>);
    return { height: y, parts };
  };
  return <figure data-figure="residual-memory">
    <Canvas label="Timeline of one block y = x + W₂ tanh(W₁x): x and h are kept from the forward pass until the backward pass uses them, F(x) lives only until the addition, the addition saves nothing, and with checkpointing h is dropped and rebuilt during backward." height={(width, fs) => draw(width, fs).height}>
      {({ width, fs }) => draw(width, fs).parts}
    </Canvas>
    <figcaption>Each bar shows how long a value stays in memory for the block y = x + W₂ tanh(W₁x); the dashed bar is a value rebuilt during the backward pass.</figcaption>
  </figure>;
}

/* ------------------------------------------------------------ the complete program and its output */

const programOutput = `1 0 stem_only 0.027306 0.107264 117
1 2 plain 0.000968 0.195945 115
1 2 residual 0.001076 0.112114 115
1 2 scaled 0.001138 0.103111 115
1 2 rezero 0.00084 0.116195 117
1 6 plain 0.000702 0.254232 116
1 6 residual 0.000664 0.221809 116
1 6 scaled 0.00063 0.150869 114
1 6 rezero 0.000324 0.154258 115
1 12 plain 0.001809 0.618168 111
1 12 residual 0.000389 0.303736 111
1 12 scaled 0.000405 0.14436 113
1 12 rezero 0.000184 0.161761 116
2 0 stem_only 0.028063 0.111739 117
2 2 plain 0.001003 0.07678 116
2 2 residual 0.001039 0.14474 116
2 2 scaled 0.001207 0.160199 115
2 2 rezero 0.000693 0.153987 117
2 6 plain 0.000802 0.330301 113
2 6 residual 0.000459 0.217644 112
2 6 scaled 0.000757 0.190903 115
2 6 rezero 0.000267 0.186614 116
2 12 plain 0.000707 0.184884 115
2 12 residual 0.000482 0.331833 112
2 12 scaled 0.000372 0.171917 116
2 12 rezero 0.000152 0.194421 115
3 0 stem_only 0.031677 0.108015 118
3 2 plain 0.000828 0.111617 117
3 2 residual 0.001231 0.090088 117
3 2 scaled 0.001379 0.085811 118
3 2 rezero 0.000721 0.11377 116
3 6 plain 0.000874 0.142947 114
3 6 residual 0.000788 0.140256 114
3 6 scaled 0.00075 0.16017 114
3 6 rezero 0.000289 0.133953 116
3 12 plain 0.001062 0.389631 111
3 12 residual 0.000598 0.153143 116
3 12 scaled 0.000483 0.143976 114
3 12 rezero 0.00017 0.132237 117`;

export function ResidualProgram() {
  return <section className="mechanism-program">
    <RemoteCodeBlock source={`${residualAssets}/residual-experiments.py`} title="The complete experiment: scratch routing and ordinary PyTorch" language="Python" />
    <p className="rd-output-caption">Standard output of one CPU run of this program with Python 3.12.8, PyTorch 2.6.0, NumPy 2.4.4 and scikit-learn 1.7.2. Each line is one fitted model: seed, blocks, connection, final training cross-entropy, final validation cross-entropy, validation digits correct out of 120.</p>
    <CodeBlock language="output" filename="residual-experiments-output.txt">{programOutput}</CodeBlock>
    <p><a href={`${residualAssets}/digits-400.csv`} download>Download the required digits-400.csv</a> · <a href={`${residualAssets}/data-provenance.md`}>Data attribution and the complete experiment protocol</a></p>
  </section>;
}
