import { useId, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { MatrixCells, cellSize, matrixWidth, FluidSvg, StackTable, useFluid, textWidth, fmt, pow2, sup } from './ConditioningReadingDrawings.jsx';
import {
  formatSignificant, toyLattice, roundingInputs, roundingRange, roundingState, sixtyFourths, cancellationPaths,
  separations, measurementState, backwardState, summationOrders, summationState, propagationPatterns, propagationState,
} from '../../data/conditioning-reading-models.js';

// Labs for Conditioning, Stability & Numerical Analysis. Each shows its current result at
// once, keeps one or two controls directly under the drawing, and has a reset.

function Reset({ onClick, disabled }) {
  return <button type="button" className="flow-reset" onClick={onClick} disabled={disabled}>Reset</button>;
}

// ---------- L1 (CS02): which stored neighbour wins ----------

function Bits({ x, y, bits, exponent, anchor = 'middle', even }) {
  return <text className="cs-small" x={x} y={y} textAnchor={anchor}>{bits.slice(0, -1)}<tspan className={even ? 'cs-bit-even' : undefined}>{bits.slice(-1)}</tspan>{`×2${sup(exponent)}`}</text>;
}

export function RoundingLab() {
  const [n, setN] = useState(68);
  const s = roundingState(n);
  const frame = useFluid();
  const { w, L } = frame;
  const small = 0.94 * L;
  const pad = 1.2 * L;
  const x = v => pad + (v - 1) / 3 * (w - 2 * pad);
  const gapRow = 1.1 * L;
  const numRow = 2.4 * L;
  const y0 = 3.6 * L;
  const lattice = [...toyLattice(1, 4), 4];
  const winner = s.stored;
  const endHalf = textWidth('1.000×2¹', small) / 2 + 0.4 * L;
  const zl = pad + endHalf;
  const zr = w - pad - endHalf;
  const zx = v => zl + (v - s.lower) / s.gap * (zr - zl);
  const zm = zx(s.midpoint);
  const cellH = 2.6 * L;
  const Zy = y0 + 5.8 * L;
  const cellTop = Zy - cellH / 2;
  const cellBottom = Zy + cellH / 2;
  const arrowY = Zy - 0.6 * L;
  const valueRow = cellBottom + 1.3 * L;
  const bitsRow = valueRow + 1.25 * L;
  const evenRow = bitsRow + 1.25 * L;
  const height = evenRow + 0.6 * L;
  const lowerWins = winner === s.lower;
  const head = s.exact ? `x = ${s.text.value}: already stored` : s.tie ? `x = ${s.text.value}: tie → even last bit` : `x = ${s.text.value} → nearer neighbour`;
  const headHalf = textWidth(head, small) / 2;
  const headX = Math.max(zl + headHalf + 0.6 * L, Math.min(zr - headHalf - 0.6 * L, zx(s.value)));
  const evenIsLower = s.lowerBits.lastBit === '0';
  const name = v => fmt(v);
  return <FlowLab id="CS02" label="Four-bit rounding on [1, 4): the whole grid, the selected gap magnified with its two cells, and which stored neighbour wins">
    <figure className="cs-figure" data-mechanism="CS02">
      <div className="cs-panels">
        <FluidSvg frame={frame} height={height} label={`Number line from 1 to 4 with every four-bit value, and the gap from ${name(s.lower)} to ${name(s.upper)} magnified: ${s.text.value} rounds to ${name(winner)}`}>
          <text className="cs-small" x={x(1.5)} y={gapRow} textAnchor="middle">gap 1/8</text>
          <text className="cs-small" x={x(3)} y={gapRow} textAnchor="middle">gap 1/4</text>
          {[1, 2, 3, 4].map(v => <text key={v} className="cs-small" x={x(v)} y={numRow} textAnchor="middle">{v}</text>)}
          <rect className="cs-cell-band" x={x(s.lower)} y={y0 - 0.8 * L} width={x(s.upper) - x(s.lower)} height={1.6 * L} />
          <line className="cs-axis" x1={x(1)} x2={x(4)} y1={y0} y2={y0} />
          <line className="cs-guide" x1={x(2)} x2={x(2)} y1={y0 - 0.8 * L} y2={y0 + 0.8 * L} />
          {lattice.map(v => <line key={v} className={v === winner ? 'cs-tick cs-tick--result' : 'cs-tick'} x1={x(v)} x2={x(v)} y1={y0 - (v === winner ? 0.8 : 0.5) * L} y2={y0 + (v === winner ? 0.8 : 0.5) * L} />)}
          <circle className="cs-dot cs-dot--cmp" cx={x(s.value)} cy={y0} r={3.5} />
          <line className="cs-guide" x1={x(s.lower)} x2={zl} y1={y0 + 0.8 * L} y2={cellTop - 2 * L} />
          <line className="cs-guide" x1={x(s.upper)} x2={zr} y1={y0 + 0.8 * L} y2={cellTop - 2 * L} />
          <line className="cs-guide" x1={zl} x2={zl} y1={cellTop - 2 * L} y2={cellTop} />
          <line className="cs-guide" x1={zr} x2={zr} y1={cellTop - 2 * L} y2={cellTop} />

          <text className="cs-small" x={headX} y={cellTop - 0.6 * L} textAnchor="middle">{head}</text>
          <rect className={lowerWins ? 'cs-cell-win' : 'cs-cell-other'} x={zl} y={cellTop} width={zm - zl} height={cellH} />
          <rect className={lowerWins ? 'cs-cell-other' : 'cs-cell-win'} x={zm} y={cellTop} width={zr - zm} height={cellH} />
          <text className="cs-small" x={(zl + zm) / 2} y={Zy + 0.95 * L} textAnchor="middle">{`cell of ${name(s.lower)}`}</text>
          <text className="cs-small" x={(zm + zr) / 2} y={Zy + 0.95 * L} textAnchor="middle">{`cell of ${name(s.upper)}`}</text>
          <line className="cs-boundary" x1={zm} x2={zm} y1={cellTop - 0.3 * L} y2={cellBottom + 0.3 * L} />
          <line className={winner === s.lower ? 'cs-tick cs-tick--result' : 'cs-tick'} x1={zl} x2={zl} y1={cellTop - 0.3 * L} y2={cellBottom + 0.3 * L} />
          <line className={winner === s.upper ? 'cs-tick cs-tick--result' : 'cs-tick'} x1={zr} x2={zr} y1={cellTop - 0.3 * L} y2={cellBottom + 0.3 * L} />
          {!s.exact && <line className="cs-arrow-result" x1={zx(s.value)} x2={zx(winner) + (winner > s.value ? -4 : 4)} y1={arrowY} y2={arrowY} markerEnd="url(#cs-arrow-result)" />}
          <circle className="cs-dot cs-dot--cmp" cx={zx(s.value)} cy={arrowY} r={4.5} />

          <text className="cs-small" x={zl} y={valueRow} textAnchor="middle">{name(s.lower)}</text>
          <text className="cs-small" x={zm} y={valueRow} textAnchor="middle">{`midpoint ${name(s.midpoint)}`}</text>
          <text className="cs-small" x={zr} y={valueRow} textAnchor="middle">{name(s.upper)}</text>
          <Bits x={zl} y={bitsRow} bits={s.lowerBits.bits} exponent={s.lowerBits.exponent} even={evenIsLower} />
          <Bits x={zr} y={bitsRow} bits={s.upperBits.bits} exponent={s.upperBits.exponent} even={!evenIsLower} />
          <text className="cs-small" x={evenIsLower ? zl : zr} y={evenRow} textAnchor="middle">last bit 0: even</text>
        </FluidSvg>
      </div>
    </figure>
    <FlowControls>
      <FlowSlider name="input x" value={n} onChange={setN} min={roundingRange.min} max={roundingRange.max} step={1} format={v => `${sixtyFourths(v)} = ${fmt(v / 64)}`} />
      <FlowChoice label="from the text" options={roundingInputs.map(item => [item.n, item.label])} value={n} onChange={setN} />
      <Reset onClick={() => setN(68)} disabled={n === 68} />
    </FlowControls>
    <FlowReadout>{s.exact
      ? <>x = {s.text.value} = {fmt(s.value)} is itself a stored value ({s.lowerBits.bits}×2{sup(s.lowerBits.exponent)}): it is stored exactly, with no rounding error.</>
      : <>x = {s.text.value} = {fmt(s.value)} lies between the stored neighbours <strong>{fmt(s.lower)}</strong> ({s.lowerBits.bits}×2{sup(s.lowerBits.exponent)}) and <strong>{fmt(s.upper)}</strong> ({s.upperBits.bits}×2{sup(s.upperBits.exponent)}), a gap of {s.text.gap}. Their cells meet at the midpoint {fmt(s.midpoint)}. {s.tie
        ? <>x sits exactly on that boundary, so ties-to-even picks the neighbour whose last significand bit is 0: <strong>{fmt(winner)}</strong>, an error of {s.text.error}.</>
        : <>x lies inside the cell of <strong>{fmt(winner)}</strong>, the nearer neighbour, so it rounds there with an error of {s.text.error}.</>}</>}</FlowReadout>
  </FlowLab>;
}

// ---------- L2 (CS05): two evaluation paths in binary64 ----------

function GraphNode({ x, y, w, L, text, value, cls = '' }) {
  return <g className={`cs-node ${cls}`.trim()}>
    <rect x={x} y={y} width={w} height={2.9 * L} rx={4} />
    <text className="cs-small" x={x + w / 2} y={y + 1.15 * L} textAnchor="middle">{text}</text>
    <text className="cs-node-value" x={x + w / 2} y={y + 2.4 * L} textAnchor="middle">{value}</text>
  </g>;
}
const sci = v => (v === 0 ? '0' : v.toExponential(6).replace('e-', '×10⁻').replace(/⁻(\d+)/, (m, d) => `⁻${d.replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`).replace('e+0', ''));
const full = v => (v === 1 ? '1 (exactly)' : v === 2 ? '2 (exactly)' : v.toPrecision(17));

export function CancellationLab() {
  const [k, setK] = useState(54);
  const frame = useFluid();
  const { w, L } = frame;
  const p = cancellationPaths(k);
  const twoUp = (w - 1.2 * L) / 2 >= 10.8 * L;
  const colW = twoUp ? Math.min((w - 1.2 * L - 6) / 2, 15 * L) : Math.min(w - 4, 15 * L);
  const nodeH = 2.9 * L;
  const step = nodeH + 1.5 * L;
  const colH = 1.7 * L + 3 * step + 1.4 * L;
  const origin = i => (twoUp ? [2 + i * (colW + 1.2 * L), 0] : [2, i * colH]);
  const ny = (o, j) => o[1] + 1.7 * L + j * step;
  const columns = [
    { title: 'direct', nodes: [['1 + x', full(p.onePlus), p.lostAtOnePlus ? 'cs-node--lost' : ''], ['√(1 + x)', full(p.root), ''], ['√(1 + x) − 1', sci(p.direct), 'cs-node--cancel']], note: p.directError === 0 ? 'agrees exactly' : `relative error ${formatSignificant(p.directError)}` },
    { title: 'rationalized', nodes: [['√(1 + x) + 1', full(p.denominator), ''], ['x', sci(p.x), 'cs-node--ref'], ['x ÷ (√(1 + x) + 1)', sci(p.rationalized), 'cs-node--result']], note: '' },
  ];
  return <FlowLab id="CS05" label="Direct and rationalized evaluation of √(1+x) − 1 at x = 2 to the power −k, with the stored value at every node">
    <figure className="cs-figure" data-mechanism="CS05">
      <div className="cs-panels">
        <FluidSvg frame={frame} height={twoUp ? colH : 2 * colH} label="Direct and rationalized evaluation paths with the stored value at every node">
          {columns.map((c, i) => {
            const o = origin(i);
            const cx = o[0] + colW / 2;
            return <g key={c.title}>
              <text className="cs-small" x={cx} y={o[1] + 1.1 * L} textAnchor="middle">{c.title}</text>
              {c.nodes.map(([text, value, cls], j) => <g key={text}>
                <GraphNode x={o[0]} y={ny(o, j)} w={colW} L={L} text={text} value={value} cls={cls} />
                {j < 2 && <line className="cs-link cs-link--arith" x1={cx} x2={cx} y1={ny(o, j) + nodeH + 2} y2={ny(o, j + 1) - 3} markerEnd="url(#cs-arrow)" />}
              </g>)}
              {c.note && <text className="cs-small" x={cx} y={ny(o, 2) + nodeH + 1.3 * L} textAnchor="middle">{c.note}</text>}
            </g>;
          })}
        </FluidSvg>
      </div>
    </figure>
    <FlowControls>
      <FlowSlider name="k in x = 2⁻ᵏ" value={k} onChange={setK} min={1} max={60} step={1} format={v => String(v)} />
      <Reset onClick={() => setK(54)} disabled={k === 54} />
    </FlowControls>
    <FlowReadout>At x = {pow2(-k)}, the direct path returns <strong>{sci(p.direct)}</strong> and the rationalized path <strong>{sci(p.rationalized)}</strong>. {p.lostAtOnePlus
      ? <>1 + x already rounded to exactly 1, so the direct subtraction can only return 0: every digit of the answer was lost before the subtraction.</>
      : p.directError === 0 ? <>Both paths return the same stored value here.</> : <>The direct result differs from the rationalized one by a relative <strong>{formatSignificant(p.directError)}</strong>{p.directError < 0.01 ? `, about ${formatSignificant(p.directError / 2 ** -53, 2)} units of u` : ''}: the subtraction exposes the rounding of √(1 + x).</>}</FlowReadout>
  </FlowLab>;
}
// ---------- L3 (CS08): near-parallel measurements ----------

export function MeasurementLab() {
  const [eps, setEps] = useState(1 / 16);
  const [steps, setSteps] = useState(1);
  const frame = useFluid();
  const { w, L } = frame;
  const clip = `cs-plot-${useId().replace(/:/g, '')}`;
  const change = steps / 256;
  const s = measurementState(eps, change);
  // Equal scales on both axes over [0.4, 1.6]: a drawn angle is a claim.
  const lo = 0.4;
  const hi = 1.6;
  const left = 2.4 * L;
  const top = 0.6 * L;
  const side = Math.min(w - left - 0.6 * L, 34 * L);
  const unit = side / (hi - lo);
  const sx = v => left + (v - lo) * unit;
  const sy = v => top + (hi - v) * unit;
  const bottom = sy(lo);
  const right = sx(hi);
  const height = bottom + 3.2 * L;
  const line = (c, rhs) => x => (rhs - x) / c;
  const row1 = { key: 'row1', y: line(1, 2), cls: 'cs-line cs-line--ref', text: 'row 1: x₁ + x₂ = 2' };
  const row2 = { key: 'row2', y: line(1 + eps, 2 + eps), cls: 'cs-line cs-line--ref cs-line--second', text: s.singular ? 'row 2 = row 1' : 'row 2 as read' };
  const row2b = { key: 'row2b', y: line(1 + eps, 2 + eps + change), cls: 'cs-line cs-line--cmp', text: 'row 2 + Δb₂' };
  // Labels sit in the empty corners on either side of the near-parallel lines, each with a
  // leader to its own point on its line: the line on top at the right goes up-right, the
  // lower line on the left and row 1 go down-left.
  const topRight = change >= 0 ? row2b : row2;
  const lowLeft = change >= 0 ? row2 : row2b;
  const labels = [
    { line: topRight, tx: 1.08, ty: 1.42, ax: 1.3, from: 'below' },
    { line: lowLeft, tx: 0.44, ty: 0.98, ax: 0.62, from: 'above' },
    { line: row1, tx: 0.72, ty: 0.52, ax: 1.32, from: 'end' },
  ].map(l => {
    const width = textWidth(l.line.text, 0.94 * L);
    const anchor = [sx(l.ax), sy(l.line.y(l.ax))];
    let start;
    if (l.from === 'below') start = [sx(l.tx) + 0.3 * L, sy(l.ty) + 0.4 * L];
    else if (l.from === 'above') start = [sx(l.ax), sy(l.ty) - 1.1 * L];
    else start = [sx(l.tx) + width + 0.3 * L, sy(l.ty) - 0.4 * L];
    return { ...l, anchor, start };
  });
  return <FlowLab id="CS08" label="Two measurement lines in the amounts plane and their intersection, before and after a change to the second reading">
    <figure className="cs-figure" data-mechanism="CS08">
      <div className="cs-panels">
        <FluidSvg frame={frame} height={height} label="Lines x₁ + x₂ = 2 and x₁ + (1+ε)x₂ = b₂ in the (x₁, x₂) plane, drawn with equal scales">
          <clipPath id={clip}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath>
          <line className="cs-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
          <line className="cs-axis" x1={left} x2={left} y1={top} y2={bottom} />
          {[0.5, 1, 1.5].map(v => <text key={`x${v}`} className="cs-small" x={sx(v)} y={bottom + 1.3 * L} textAnchor="middle">{v}</text>)}
          {[0.5, 1, 1.5].map(v => <text key={`y${v}`} className="cs-small" x={left - 0.4 * L} y={sy(v) + 0.35 * L} textAnchor="end">{v}</text>)}
          <text className="cs-small" x={right} y={bottom + 2.6 * L} textAnchor="end">x₁</text>
          <text className="cs-small" x={left - 0.4 * L} y={top + 0.9 * L} textAnchor="end">x₂</text>
          <g clipPath={`url(#${clip})`}>
            {[row1, row2, row2b].map(l => <line key={l.key} className={l.cls} x1={sx(lo)} y1={sy(l.y(lo))} x2={sx(hi)} y2={sy(l.y(hi))} />)}
          </g>
          {labels.map(l => <g key={`label-${l.line.key}`}>
            <line className="cs-guide" x1={l.start[0]} y1={l.start[1]} x2={l.anchor[0]} y2={l.anchor[1] + (l.from === 'below' ? -3 : 3)} />
            <circle className="cs-anchor" cx={l.anchor[0]} cy={l.anchor[1]} r={2.2} />
            <text className="cs-small" x={sx(l.tx)} y={sy(l.ty)}>{l.line.text}</text>
          </g>)}
          {!s.singular && <circle className="cs-dot cs-dot--ref" cx={sx(1)} cy={sy(1)} r={4} />}
          {!s.singular && <circle className="cs-dot cs-dot--result" cx={sx(s.x[0])} cy={sy(s.x[1])} r={4.5} />}
        </FluidSvg>
      </div>
    </figure>
    <FlowControls>
      <FlowChoice label="separation ε" options={separations.map(([t, v]) => [v, t])} value={eps} onChange={setEps} />
      <FlowSlider name="Δb₂ (in 1/256)" value={steps} onChange={setSteps} min={-3} max={3} step={1} format={v => String(v).replace('-', '−')} />
      <Reset onClick={() => { setEps(1 / 16); setSteps(1); }} disabled={eps === 1 / 16 && steps === 1} />
    </FlowControls>
    <FlowReadout>{s.singular
      ? (s.consistent
        ? <>With ε = 0 both rows say x₁ + x₂ = 2: the lines coincide and every point on them is a solution. There is no unique answer to be sensitive.</>
        : <>With ε = 0 the rows say x₁ + x₂ = 2 and x₁ + x₂ = 2 + Δb₂: parallel lines, no solution at all.</>)
      : <>The second line moves by Δb₂ = {fmt(change, 8)} and the crossing (amber) moves from (1, 1) (pale) to <strong>({fmt(s.x[0], 6)}, {fmt(s.x[1], 6)})</strong>: a relative change of <strong>{fmt(s.relativeChange, 6)}</strong>, which is Δb₂/ε. The bound κ∞·|Δb₂|/‖b‖∞ is {fmt(s.bound, 6)} with κ∞ = {fmt(s.kappa, 4)}.</>}</FlowReadout>
  </FlowLab>;
}

// ---------- L4 (Deeper, scaling): change the problem's units ----------

export function ScalingLab() {
  const [scaled, setScaled] = useState(false);
  const frame = useFluid();
  const { L } = frame;
  const s = backwardState(scaled ? 1 : 1e-6);
  const second = scaled ? '1' : '10⁻⁶';
  const row2 = scaled ? 'cs-cell--cmp' : 'cs-cell--ref';
  const { cw, ch, gap } = cellSize(L);
  const rx = matrixWidth(L) + 1.2 * L;
  const top = 1.6 * L;
  return <FlowLab id="CS10b" label="Rescale the second equation by one million and compare backward errors and the condition number">
    <figure className="cs-figure" data-mechanism="CS10b">
      <div className="cs-panels">
        <FluidSvg frame={frame} height={top + 2 * ch + gap + 4} label={`System [A | b] with the residual of x̂ = (1, 0); second row ${scaled ? 'multiplied by one million' : 'as measured'}`}>
          <MatrixCells x0={2} L={L} title={scaled ? 'second row × 10⁶' : 'original rows'} cells={[[['1', 'cs-cell--ref'], ['0', 'cs-cell--ref']], [['0', 'cs-cell--ref'], [second, row2]]]} rhs={[['1', 'cs-cell--ref'], [second, row2]]} />
          <text className="cs-small" x={rx} y={1.1 * L}>residual r</text>
          <g><rect className="cs-cell cs-cell--ref" x={rx} y={top} width={cw} height={ch} /><text className="cs-cell-text" x={rx + cw / 2} y={top + ch / 2 + 0.35 * L} textAnchor="middle">0</text></g>
          <g><rect className={`cs-cell ${row2}`} x={rx} y={top + ch + gap} width={cw} height={ch} /><text className="cs-cell-text" x={rx + cw / 2} y={top + ch + gap + ch / 2 + 0.35 * L} textAnchor="middle">{second}</text></g>
        </FluidSvg>
      </div>
    </figure>
    <FlowControls>
      <FlowChoice label="second row × 10⁶" options={[[false, 'off'], [true, 'on']]} value={scaled} onChange={setScaled} />
      <Reset onClick={() => setScaled(false)} disabled={!scaled} />
    </FlowControls>
    <FlowReadout>{scaled ? <>Scaled rows: A = I, b = (1, 1), r = (0, 1).</> : <>Original rows: A = diag(1, 10⁻⁶), b = (1, 10⁻⁶), r = (0, 10⁻⁶).</>} Normwise backward error <strong>η = {fmt(s.normwise, 8)}</strong>; componentwise <strong>η<sub>c</sub> = {fmt(s.componentwise)}</strong>; κ∞ = {fmt(s.kappa)}; forward error 1 in both. The amounts are identical; only the units of the second equation, and therefore the normwise perturbation model, changed.</FlowReadout>
  </FlowLab>;
}
// ---------- L5 (CS11): summation order and methods ----------

// Compact labels for the large summation values: 10¹⁶ and 2⁵³ + j.
const compact = v => {
  const sign = v < 0 ? '−' : '';
  const a = Math.abs(v);
  if (a === 1e16) return `${sign}10¹⁶`;
  if (a >= 2 ** 53 && a <= 2 ** 53 + 8) return a === 2 ** 53 ? `${sign}2⁵³` : `${sign}2⁵³+${a - 2 ** 53}`;
  return fmt(v);
};

function TreeNodes({ node, x, y, spread, step, L, out, side = 'right' }) {
  if (node.leaf) {
    out.push(<g key={`l${x}${y}`}><circle className="cs-dot cs-dot--ref" cx={x} cy={y} r={3.5} /><text className="cs-small" x={x} y={y + 1.4 * L} textAnchor="middle">{compact(node.value)}</text></g>);
    return;
  }
  const lx = x - spread;
  const rx = x + spread;
  const cy = y + step;
  out.push(<g key={`n${x}${y}`}><line className="cs-link cs-link--arith" x1={x} y1={y} x2={lx} y2={cy} /><line className="cs-link cs-link--arith" x1={x} y1={y} x2={rx} y2={cy} /><circle className="cs-dot cs-dot--result" cx={x} cy={y} r={3.5} /><text className="cs-small" x={x + (side === 'left' ? -0.5 : 0.5) * L} y={y - 0.5 * L} textAnchor={side === 'left' ? 'end' : 'start'}>{compact(node.value)}</text></g>);
  TreeNodes({ node: node.left, x: lx, y: cy, spread: spread / 2, step, L, out, side: 'left' });
  TreeNodes({ node: node.right, x: rx, y: cy, spread: spread / 2, step, L, out, side: 'right' });
}

export function SummationLab() {
  const [key, setKey] = useState('cancel');
  const frame = useFluid();
  const { w, L } = frame;
  const s = summationState(key);
  const n = s.values.length;
  const pad = 2.4 * L;
  const chainX = i => pad + i * ((w - 2 * pad) / (n - 1));
  const chainH = 6.8 * L;
  const treeOut = [];
  const depth = node => (node.leaf ? 0 : 1 + Math.max(depth(node.left), depth(node.right)));
  const step = 2.8 * L;
  const treeTop = chainH + 1.2 * L;
  TreeNodes({ node: s.tree, x: w / 2, y: treeTop + 3.2 * L, spread: (w / 2 - pad) / 1.75, step, L, out: treeOut });
  const height = treeTop + 3.2 * L + depth(s.tree) * step + 2 * L;
  const rows = [
    ['naive left fold', s.naive], ['balanced tree', s.balanced], ['classic Kahan', s.kahan],
    ['Neumaier', s.neumaier], ['built-in sum (3.12+)', s.builtin], ['math.fsum', s.fsum],
  ];
  return <FlowLab id="CS11" label="Three input orders summed by six methods, with the running totals of the naive fold and the balanced tree">
    <figure className="cs-figure" data-mechanism="CS11">
      <div className="cs-panels">
        <FluidSvg frame={frame} height={height} label="Naive left fold with its running totals, and the balanced tree with the subtotal at every internal node">
          <text className="cs-small" x={2} y={1.15 * L}>naive left fold: input above, running total below</text>
          {s.values.map((v, i) => <g key={i}>
            {i > 0 && <line className="cs-link cs-link--arith" x1={chainX(i - 1) + 5} x2={chainX(i) - 5} y1={3.8 * L} y2={3.8 * L} markerEnd="url(#cs-arrow)" />}
            <circle className={i === n - 1 ? 'cs-dot cs-dot--result' : 'cs-dot cs-dot--ref'} cx={chainX(i)} cy={3.8 * L} r={4} />
            <text className="cs-small" x={chainX(i)} y={2.7 * L} textAnchor="middle">{i === 0 ? compact(v) : v < 0 ? compact(v) : `+${compact(v)}`}</text>
            <text className="cs-small" x={chainX(i)} y={5.4 * L} textAnchor="middle">{compact(s.naiveSteps[i])}</text>
          </g>)}
          <text className="cs-small" x={2} y={treeTop + 1.15 * L}>balanced tree: subtotal at every internal node</text>
          {treeOut}
        </FluidSvg>
      </div>
    </figure>
    <FlowControls>
      <FlowChoice label="inputs" options={summationOrders.map(o => [o.key, o.label])} value={key} onChange={setKey} />
      <Reset onClick={() => setKey('cancel')} disabled={key === 'cancel'} />
    </FlowControls>
    <StackTable label="Results of six summation methods" headers={['method', 'result', 'error']}
      rows={rows.map(([label, value]) => [[label], [compact(value)], [fmt(value - s.exact), value === s.exact ? '' : 'cs-td-lost']])} />
    <FlowReadout>Exact sum of the stored inputs: <strong>{compact(s.exact)}</strong>. Neumaier's separate correction ends at {fmt(s.neumaierSteps[n - 1].correction)}, the low part the running total could not hold.</FlowReadout>
  </FlowLab>;
}

// ---------- L6 (CS15): damping or amplification ----------

export function PropagationLab() {
  const [pattern, setPattern] = useState('constant');
  const frame = useFluid();
  const { w, L } = frame;
  const s = propagationState(pattern, 12);
  const left = 3.4 * L;
  const right = w - 0.8 * L;
  const top = 0.8 * L;
  const plotH = Math.min(13 * L, 0.5 * w);
  const lo = -0.0125;
  const hi = 0.025;
  const x = k => left + 0.6 * L + k / 12 * (right - left - 1.2 * L);
  const y = v => top + (hi - v) / (hi - lo) * plotH;
  const bottom = top + plotH;
  const height = bottom + 3.2 * L;
  return <FlowLab id="CS15" label="Signed error after each step for one disturbance pattern, with the worst-case envelope">
    <figure className="cs-figure" data-mechanism="CS15">
      <div className="cs-panels">
        <FluidSvg frame={frame} height={height} label={`Error eₖ for ${pattern} disturbances with q = 1/2 and the envelope`}>
          <line className="cs-axis" x1={left} x2={right} y1={y(0)} y2={y(0)} />
          <line className="cs-axis" x1={left} x2={left} y1={top} y2={bottom} />
          {[-0.01, 0, 0.01, 0.02].map(v => <text key={v} className="cs-small" x={left - 0.4 * L} y={y(v) + 0.35 * L} textAnchor="end">{fmt(v)}</text>)}
          <line className="cs-guide" x1={left} x2={right} y1={y(s.plateau)} y2={y(s.plateau)} />
          <text className="cs-small" x={x(1)} y={y(s.plateau) - 0.45 * L}>plateau 1/50; cyan dashed: envelope</text>
          <polyline className="cs-line cs-line--cmp" points={s.envelope.map((v, k) => `${x(k)},${y(v)}`).join(' ')} />
          {s.errors.map((v, k) => <g key={k}><line className="cs-stem cs-stem--result" x1={x(k)} x2={x(k)} y1={y(0)} y2={y(v)} /><circle className="cs-dot cs-dot--result" cx={x(k)} cy={y(v)} r={3.2} /></g>)}
          {[0, 4, 8, 12].map(k => <text key={k} className="cs-small" x={x(k)} y={bottom + 1.3 * L} textAnchor="middle">{k}</text>)}
          <text className="cs-small" x={right} y={bottom + 2.6 * L} textAnchor="end">step k</text>
        </FluidSvg>
      </div>
    </figure>
    <FlowControls>
      <FlowChoice label="disturbance dₖ" options={propagationPatterns} value={pattern} onChange={setPattern} />
      <Reset onClick={() => setPattern('constant')} disabled={pattern === 'constant'} />
    </FlowControls>
    <FlowReadout>With q = 1/2, after 12 steps the error is <strong>{fmt(s.errors[12], 8)}</strong>; the envelope, which assumes every disturbance has the worst sign, is {fmt(s.envelope[12], 8)} and tends to the plateau 1/50. {pattern === 'pulse' ? 'A single pulse halves every step and dies away.' : pattern === 'alternating' ? 'Alternating signs partly cancel, so the actual error stays well inside the envelope.' : 'Same-sign disturbances align with the envelope and attain it.'}</FlowReadout>
  </FlowLab>;
}
