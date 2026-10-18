import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { Svg, MatrixCells, fmt, pow2 } from './ConditioningReadingDrawings.jsx';
import {
  formatSignificant, roundToy, toyLattice, roundingInputs, cancellationPaths, separations, measurementState,
  backwardState, summationOrders, summationState, propagationPatterns, propagationState,
} from '../../data/conditioning-reading-models.js';

// Labs for Conditioning, Stability & Numerical Analysis. Each shows its current result at
// once, keeps one or two controls directly under the drawing, and has a reset.

function Reset({ onClick, disabled }) {
  return <button type="button" className="flow-reset" onClick={onClick} disabled={disabled}>Reset</button>;
}

// ---------- L1 (CS02): which stored neighbour wins ----------

export function RoundingLab() {
  const [index, setIndex] = useState(0);
  const input = roundingInputs[index];
  const r = roundToy(input.value);
  const lattice = toyLattice(1, 4);
  const width = 360;
  const x = v => 16 + (v - 1) / 3 * (width - 32);
  const winner = r.stored;
  return <FlowLab id="CS02" label="Four-bit rounding cells on [1, 4): choose an input and see which stored neighbour wins">
    <figure className="cs-figure" data-mechanism="CS02">
      <div className="cs-panels">
        <Svg width={width} height={128} label={`Number line from 1 to 4 with every four-bit value; ${input.label} rounds to ${fmt(winner)}`}>
          <rect className="cs-cell-band" x={x(r.lower)} y={30} width={x(r.upper) - x(r.lower)} height={36} />
          <line className="cs-axis" x1={x(1)} x2={x(4)} y1={48} y2={48} />
          {lattice.map(v => <line key={v} className={v === winner ? 'cs-tick cs-tick--result' : 'cs-tick'} x1={x(v)} x2={x(v)} y1={v === winner ? 34 : 40} y2={v === winner ? 62 : 56} />)}
          {[1, 2, 3].map(v => <text key={v} className="cs-small" x={x(v)} y={84} textAnchor="middle">{v}</text>)}
          <line className="cs-guide" x1={x(2)} x2={x(2)} y1={24} y2={72} />
          <text className="cs-small" x={x(1.5)} y={18} textAnchor="middle">gap 1/8</text>
          <text className="cs-small" x={x(3)} y={18} textAnchor="middle">gap 1/4</text>
          <circle className="cs-dot cs-dot--cmp" cx={x(input.value)} cy={48} r={4.5} />
          <line className="cs-arc cs-arc--forward" x1={x(input.value)} x2={x(winner) + (winner > input.value ? -3 : 3)} y1={100} y2={100} markerEnd="url(#cs-arrow-cmp)" />
          <line className="cs-guide" x1={x(input.value)} x2={x(input.value)} y1={53} y2={100} />
          <text className="cs-small" x={x(winner)} y={118} textAnchor="middle">{fmt(winner)}</text>
        </Svg>
      </div>
    </figure>
    <FlowControls>
      <FlowChoice label="input" options={roundingInputs.map((item, i) => [i, item.label])} value={index} onChange={setIndex} />
      <Reset onClick={() => setIndex(0)} disabled={index === 0} />
    </FlowControls>
    <FlowReadout>{input.label} = {fmt(input.value)} lies between stored neighbours <strong>{fmt(r.lower)}</strong> and <strong>{fmt(r.upper)}</strong> (gap {r.gap === 0.125 ? '1/8' : '1/4'}). {r.tie
      ? <>It is exactly halfway, so ties-to-even picks the neighbour whose last significand bit is 0: <strong>{fmt(winner)}</strong>.</>
      : <>The nearer neighbour wins: <strong>{fmt(winner)}</strong>, an error of {fmt(Math.abs(winner - input.value), 6)}.</>}</FlowReadout>
  </FlowLab>;
}

// ---------- L2 (CS05): two evaluation paths in binary64 ----------

function GraphNode({ x, y, text, value, cls = '' }) {
  return <g className={`cs-node ${cls}`.trim()}>
    <rect x={x} y={y} width={148} height={34} rx={4} />
    <text x={x + 74} y={y + 14} textAnchor="middle">{text}</text>
    <text className="cs-node-value" x={x + 74} y={y + 28} textAnchor="middle">{value}</text>
  </g>;
}

const sci = v => (v === 0 ? '0' : v.toExponential(6).replace('e-', '×10⁻').replace(/⁻(\d+)/, (m, d) => `⁻${d.replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`).replace('e+0', ''));
const full = v => (v === 1 ? '1 (exactly)' : v === 2 ? '2 (exactly)' : v.toPrecision(17));

export function CancellationLab() {
  const [k, setK] = useState(54);
  const p = cancellationPaths(k);
  return <FlowLab id="CS05" label="Direct and rationalized evaluation of √(1+x) − 1 at x = 2 to the power −k, with the stored value at every node">
    <figure className="cs-figure" data-mechanism="CS05">
      <div className="cs-panels">
        <Svg width={180} height={196} label="Direct path">
          <text className="cs-small" x={90} y={12} textAnchor="middle">direct</text>
          <GraphNode x={16} y={20} text="1 + x" value={full(p.onePlus)} cls={p.lostAtOnePlus ? 'cs-node--lost' : ''} />
          <line className="cs-link cs-link--arith" x1={90} x2={90} y1={54} y2={70} markerEnd="url(#cs-arrow)" />
          <GraphNode x={16} y={72} text="√(1 + x)" value={full(p.root)} />
          <line className="cs-link cs-link--arith" x1={90} x2={90} y1={106} y2={122} markerEnd="url(#cs-arrow)" />
          <GraphNode x={16} y={124} text="√(1 + x) − 1" value={sci(p.direct)} cls="cs-node--cancel" />
          <text className="cs-small" x={90} y={186} textAnchor="middle">{p.directError === 0 ? 'agrees exactly' : `relative error ${formatSignificant(p.directError)}`}</text>
        </Svg>
        <Svg width={180} height={196} label="Rationalized path">
          <text className="cs-small" x={90} y={12} textAnchor="middle">rationalized</text>
          <GraphNode x={16} y={20} text="√(1 + x) + 1" value={full(p.denominator)} />
          <line className="cs-link cs-link--arith" x1={90} x2={90} y1={54} y2={70} markerEnd="url(#cs-arrow)" />
          <GraphNode x={16} y={72} text="x" value={sci(p.x)} cls="cs-node--ref" />
          <line className="cs-link cs-link--arith" x1={90} x2={90} y1={106} y2={122} markerEnd="url(#cs-arrow)" />
          <GraphNode x={16} y={124} text="x ÷ (√(1 + x) + 1)" value={sci(p.rationalized)} cls="cs-node--result" />
        </Svg>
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
  const change = steps / 256;
  const s = measurementState(eps, change);
  // Equal scales on both axes (150 px per unit over [0.4, 1.6]): a drawn angle is a claim.
  const lo = 0.4;
  const hi = 1.6;
  const unit = 150;
  const left = 44;
  const top = 16;
  const sx = v => left + (v - lo) * unit;
  const sy = v => top + (hi - v) * unit;
  const bottom = sy(lo);
  const right = sx(hi);
  const width = 390;
  const height = bottom + 30;
  // Each line x₁ + c·x₂ = rhs, drawn across the box; its right-hand end is where the label's
  // leader starts (the point at x₁ = hi, or where it leaves the bottom edge).
  const lines = [
    { key: 'row1', c: 1, rhs: 2, cls: 'cs-line cs-line--ref', text: 'row 1: x₁ + x₂ = 2' },
    { key: 'row2', c: 1 + eps, rhs: 2 + eps, cls: 'cs-line cs-line--ref cs-line--second', text: s.singular ? 'row 2 as read (= row 1)' : 'row 2 as read' },
    { key: 'row2b', c: 1 + eps, rhs: 2 + eps + change, cls: 'cs-line cs-line--cmp', text: 'row 2 + Δb₂' },
  ].map(line => {
    const y = x => (line.rhs - x) / line.c;
    let endX = hi;
    if (y(hi) < lo) endX = line.rhs - line.c * lo;
    return { ...line, y, end: [sx(endX), sy(Math.max(y(endX), lo))] };
  });
  // Stack the labels outside the box in the order of their line ends, at least 14 px apart.
  const placed = [...lines].sort((a, b) => a.end[1] - b.end[1]);
  placed.forEach((line, i) => { line.labelY = Math.max(line.end[1] + 4, i === 0 ? 0 : placed[i - 1].labelY + 14); });
  const overflow = placed[placed.length - 1].labelY - (bottom + 4);
  if (overflow > 0) placed.forEach(line => { line.labelY -= overflow; });
  return <FlowLab id="CS08" label="Two measurement lines in the amounts plane and their intersection, before and after a change to the second reading">
    <figure className="cs-figure" data-mechanism="CS08">
      <div className="cs-panels">
        <Svg width={width} height={height} label="Lines x₁ + x₂ = 2 and x₁ + (1+ε)x₂ = b₂ in the (x₁, x₂) plane, drawn with equal scales">
          <clipPath id="cs-plot-clip"><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath>
          <line className="cs-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
          <line className="cs-axis" x1={left} x2={left} y1={top} y2={bottom} />
          {[0.5, 1].map(v => <text key={`x${v}`} className="cs-small" x={sx(v)} y={bottom + 16} textAnchor="middle">{v}</text>)}
          {[0.5, 1].map(v => <text key={`y${v}`} className="cs-small" x={left - 6} y={sy(v) + 4} textAnchor="end">{v}</text>)}
          <text className="cs-small" x={right} y={bottom + 16} textAnchor="end">x₁</text>
          <text className="cs-small" x={left - 6} y={top + 10} textAnchor="end">x₂</text>
          <g clipPath="url(#cs-plot-clip)">
            {lines.map(line => <line key={line.key} className={line.cls} x1={sx(lo)} y1={sy(line.y(lo))} x2={sx(hi)} y2={sy(line.y(hi))} />)}
          </g>
          {placed.map(line => <g key={`label-${line.key}`}>
            <line className="cs-guide" x1={line.end[0] + 2} y1={line.end[1]} x2={right + 10} y2={line.labelY - 4} />
            <text className="cs-small" x={right + 12} y={line.labelY}>{line.text}</text>
          </g>)}
          {!s.singular && <circle className="cs-dot cs-dot--ref" cx={sx(1)} cy={sy(1)} r={4} />}
          {!s.singular && <circle className="cs-dot cs-dot--result" cx={sx(s.x[0])} cy={sy(s.x[1])} r={4.5} />}
        </Svg>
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
      : <>The second line moves by Δb₂ = {fmt(change, 8)} and the crossing moves from (1, 1) to <strong>({fmt(s.x[0], 6)}, {fmt(s.x[1], 6)})</strong>: a relative change of <strong>{fmt(s.relativeChange, 6)}</strong>, which is Δb₂/ε. The bound κ∞·|Δb₂|/‖b‖∞ is {fmt(s.bound, 6)} with κ∞ = {fmt(s.kappa, 4)}.</>}</FlowReadout>
  </FlowLab>;
}

// ---------- L4 (Deeper, scaling): change the problem's units ----------

export function ScalingLab() {
  const [scaled, setScaled] = useState(false);
  const s = backwardState(scaled ? 1 : 1e-6);
  const second = scaled ? '1' : '10⁻⁶';
  const row2 = scaled ? 'cs-cell--cmp' : 'cs-cell--ref';
  return <FlowLab id="CS10b" label="Rescale the second equation by one million and compare backward errors and the condition number">
    <figure className="cs-figure" data-mechanism="CS10b">
      <div className="cs-panels">
        <Svg width={300} height={100} label={`System [A | b] with the residual of x̂ = (1, 0); second row ${scaled ? 'multiplied by one million' : 'as measured'}`}>
          <MatrixCells x0={6} title={scaled ? 'second row × 10⁶' : 'original rows'} cells={[[['1', 'cs-cell--ref'], ['0', 'cs-cell--ref']], [['0', 'cs-cell--ref'], [second, row2]]]} rhs={[['1', 'cs-cell--ref'], [second, row2]]} />
          <text className="cs-small" x={232} y={14}>residual r</text>
          <g><rect className="cs-cell cs-cell--ref" x={232} y={24} width={58} height={30} /><text className="cs-cell-text" x={261} y={43} textAnchor="middle">0</text></g>
          <g><rect className={`cs-cell ${row2}`} x={232} y={58} width={58} height={30} /><text className="cs-cell-text" x={261} y={77} textAnchor="middle">{second}</text></g>
        </Svg>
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

function TreeNodes({ node, x, y, spread, depth = 0, out }) {
  if (node.leaf) {
    out.push(<g key={`l${x}${y}`}><circle className="cs-dot cs-dot--ref" cx={x} cy={y} r={3.5} /><text className="cs-small" x={x} y={y + 16} textAnchor="middle">{compact(node.value)}</text></g>);
    return;
  }
  const lx = x - spread;
  const rx = x + spread;
  const cy = y + 34;
  out.push(<g key={`n${x}${y}`}><line className="cs-link cs-link--arith" x1={x} y1={y} x2={lx} y2={cy} /><line className="cs-link cs-link--arith" x1={x} y1={y} x2={rx} y2={cy} /><circle className="cs-dot cs-dot--result" cx={x} cy={y} r={3.5} /><text className="cs-small" x={x + 6} y={y - 6}>{compact(node.value)}</text></g>);
  TreeNodes({ node: node.left, x: lx, y: cy, spread: spread / 2, depth: depth + 1, out });
  TreeNodes({ node: node.right, x: rx, y: cy, spread: spread / 2, depth: depth + 1, out });
}

export function SummationLab() {
  const [key, setKey] = useState('cancel');
  const s = summationState(key);
  const n = s.values.length;
  const chainX = i => 40 + i * (280 / (n - 1));
  const treeOut = [];
  TreeNodes({ node: s.tree, x: 180, y: 24, spread: 80, out: treeOut });
  const depth = node => (node.leaf ? 0 : 1 + Math.max(depth(node.left), depth(node.right)));
  const treeHeight = 24 + depth(s.tree) * 34 + 24;
  const rows = [
    ['naive left fold', s.naive], ['balanced tree', s.balanced], ['classic Kahan', s.kahan],
    ['Neumaier', s.neumaier], ['built-in sum (3.12+)', s.builtin], ['math.fsum', s.fsum],
  ];
  return <FlowLab id="CS11" label="Three input orders summed by six methods, with the running totals of the naive fold and the balanced tree">
    <figure className="cs-figure" data-mechanism="CS11">
      <div className="cs-panels">
        <Svg width={360} height={90} label="Naive left fold: running total after each addition">
          <text className="cs-small" x={6} y={14}>naive left fold</text>
          {s.values.map((v, i) => <g key={i}>
            {i > 0 && <line className="cs-link cs-link--arith" x1={chainX(i - 1)} x2={chainX(i)} y1={46} y2={46} markerEnd="url(#cs-arrow)" />}
            <circle className={i === n - 1 ? 'cs-dot cs-dot--result' : 'cs-dot cs-dot--ref'} cx={chainX(i)} cy={46} r={4} />
            <text className="cs-small" x={chainX(i)} y={32} textAnchor="middle">{i === 0 ? compact(v) : v < 0 ? compact(v) : `+${compact(v)}`}</text>
            <text className="cs-small" x={chainX(i)} y={66} textAnchor="middle">{compact(s.naiveSteps[i])}</text>
          </g>)}
          <text className="cs-small" x={6} y={84}>running total after each addition</text>
        </Svg>
        <Svg width={360} height={treeHeight} label="Balanced tree: subtotal at every internal node">
          <text className="cs-small" x={6} y={14}>balanced tree</text>
          {treeOut}
        </Svg>
      </div>
    </figure>
    <FlowControls>
      <FlowChoice label="inputs" options={summationOrders.map(o => [o.key, o.label])} value={key} onChange={setKey} />
      <Reset onClick={() => setKey('cancel')} disabled={key === 'cancel'} />
    </FlowControls>
    <div className="cs-table-scroll" tabIndex={0} role="region" aria-label="Results of six summation methods">
      <table className="cs-table">
        <thead><tr><th>method</th><th>result</th><th>error</th></tr></thead>
        <tbody>{rows.map(([name, value]) => <tr key={name}><td>{name}</td><td>{compact(value)}</td><td className={value === s.exact ? '' : 'cs-td-lost'}>{fmt(value - s.exact)}</td></tr>)}</tbody>
      </table>
    </div>
    <FlowReadout>Exact sum of the stored inputs: <strong>{compact(s.exact)}</strong>. Neumaier's separate correction ends at {fmt(s.neumaierSteps[n - 1].correction)}, the low part the running total could not hold.</FlowReadout>
  </FlowLab>;
}

// ---------- L6 (CS15): damping or amplification ----------

export function PropagationLab() {
  const [pattern, setPattern] = useState('constant');
  const s = propagationState(pattern, 12);
  const x = k => 56 + k * 24;
  const y = v => 120 - v / 0.025 * 90;
  return <FlowLab id="CS15" label="Signed error after each step for one disturbance pattern, with the worst-case envelope">
    <figure className="cs-figure" data-mechanism="CS15">
      <div className="cs-panels">
        <Svg width={360} height={170} label={`Error eₖ for ${pattern} disturbances with q = 1/2 and the envelope`}>
          <line className="cs-axis" x1={50} x2={350} y1={y(0)} y2={y(0)} />
          <line className="cs-axis" x1={50} x2={50} y1={16} y2={160} />
          {[-0.01, 0, 0.01, 0.02].map(v => <text key={v} className="cs-small" x={46} y={y(v) + 4} textAnchor="end">{fmt(v)}</text>)}
          <line className="cs-guide" x1={50} x2={350} y1={y(s.plateau)} y2={y(s.plateau)} />
          <text className="cs-small" x={62} y={y(s.plateau) - 5}>plateau 1/50</text>
          <polyline className="cs-line cs-line--cmp" points={s.envelope.map((v, k) => `${x(k)},${y(v)}`).join(' ')} />
          {s.errors.map((v, k) => <g key={k}><line className="cs-stem cs-stem--result" x1={x(k)} x2={x(k)} y1={y(0)} y2={y(v)} /><circle className="cs-dot cs-dot--result" cx={x(k)} cy={y(v)} r={3} /></g>)}
          {[4, 8, 12].map(k => <text key={k} className="cs-small" x={x(k)} y={166} textAnchor="middle">{k}</text>)}
        </Svg>
      </div>
    </figure>
    <FlowControls>
      <FlowChoice label="disturbance dₖ" options={propagationPatterns} value={pattern} onChange={setPattern} />
      <Reset onClick={() => setPattern('constant')} disabled={pattern === 'constant'} />
    </FlowControls>
    <FlowReadout>With q = 1/2, after 12 steps the error is <strong>{fmt(s.errors[12], 8)}</strong>; the envelope, which assumes every disturbance has the worst sign, is {fmt(s.envelope[12], 8)} and tends to the plateau 1/50. {pattern === 'pulse' ? 'A single pulse halves every step and dies away.' : pattern === 'alternating' ? 'Alternating signs partly cancel, so the actual error stays well inside the envelope.' : 'Same-sign disturbances align with the envelope and attain it.'}</FlowReadout>
  </FlowLab>;
}
