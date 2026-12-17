import { useId, useLayoutEffect, useRef, useState } from 'react';
import { flowNumber } from './LessonFlow.jsx';
import {
  toyCancellationTrace, binaryDigits, logSumExp, varianceComparison, storedSquares,
  backwardState, formatTable, limitedToyValues, limitedToy, summationGrowth, trainingFixtures,
  nonnormalTrace, kappaF, refinementErrors, consistencySeries,
} from '../../data/conditioning-reading-models.js';
import './conditioning-reading.css';

// Static drawings for Conditioning, Stability & Numerical Analysis. Colour roles follow the
// mathematics visual vocabulary: amber = selected/computed result, pale neutral = exact or
// reference object, cyan dashed = comparison/perturbed object, grey hatching = lost bits.
// Error links are told apart by dash pattern and label, never by hue alone.

export const fmt = (value, digits = 6) => flowNumber(value, digits);
export const sup = power => String(power).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
export const pow2 = power => `2${sup(power)}`;

export function Figure({ id, label, children, caption, wide = false }) {
  return <figure className={`cs-figure${wide ? ' cs-figure--wide' : ''}`} data-mechanism={id} aria-label={label}>
    <div className="cs-panels">{children}</div>
    {caption && <figcaption className="cs-caption">{caption}</figcaption>}
  </figure>;
}

function SvgDefs() {
  return <defs>
    <pattern id="cs-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" className="cs-hatch-line" /></pattern>
    <marker id="cs-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="cs-arrowhead" /></marker>
    <marker id="cs-arrow-result" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="cs-arrowhead cs-arrowhead--result" /></marker>
    <marker id="cs-arrow-cmp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="cs-arrowhead cs-arrowhead--cmp" /></marker>
  </defs>;
}

// The drawn width follows the viewBox width (360 units ≈ 26rem), so a narrow panel keeps
// the same text size as a full-width one instead of being scaled up.
export function Svg({ width = 360, height = 220, label, children, className = '' }) {
  return <svg className={`cs-svg ${className}`.trim()} style={{ width: `min(100%, ${(width / 360) * 26}rem)` }} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}><title>{label}</title>
    <SvgDefs />
    {children}
  </svg>;
}

// Fluid drawings are laid out in CSS pixels at the width of the reading column, so they use
// the whole column at every size and their labels stay at a fixed, legible size: L is the
// label size in px (about 0.85 of the root text, but never wider than the drawing allows).
export function useFluid(max = 780) {
  const ref = useRef(null);
  const [box, setBox] = useState({ w: 640, f: 16 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const w = Math.round(element.clientWidth) || 640;
      const f = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setBox(old => (old.w === w && old.f === f ? old : { w, f }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);
  const w = Math.max(260, Math.min(box.w, max));
  const L = Math.max(12, Math.min(0.85 * box.f, w / 26));
  return { ref, w, L };
}

// Approximate rendered width of a label at size `size` (px).
export const textWidth = (text, size) => String(text).length * 0.56 * size;

export function FluidSvg({ frame, height, label, children }) {
  return <div ref={frame.ref} className="cs-fluid-holder">
    <svg className="cs-svg cs-fluid" width={frame.w} height={height} viewBox={`0 0 ${frame.w} ${height}`}
      style={{ width: `${frame.w}px`, '--cs-l': `${frame.L}px` }} role="img" aria-label={label}><title>{label}</title>
      <SvgDefs />
      {children}
    </svg>
  </div>;
}

// ---------- CS01 / CS13: from the world to the computed answer ----------

const chainNodes = [
  ['world', 'target in the world'],
  ['intended', 'intended data'],
  ['stored', 'stored data'],
  ['exact', 'exact answer of stored problem'],
  ['computed', 'computed answer'],
];
const chainLinks = [
  ['model', 'model error', 'cs-link--model'],
  ['data', 'data error', 'cs-link--data'],
  ['solve', 'exact solve, no error', 'cs-link--exact'],
  ['arith', 'arithmetic error', 'cs-link--arith-chain'],
];

// Nodes run down the left; link labels (or, in the repair map, the repairs) sit beside each
// arrow; comparison arcs run down the right edge so no label crosses a node.
export function ErrorChain({ backward = false, repairs = null, label }) {
  const frame = useFluid();
  const { w, L } = frame;
  const nodeH = 1.8 * L;
  const rowH = 4.4 * L;
  const top = 0.3 * L;
  const y = i => top + i * rowH;
  const nodeW = Math.min(18 * L, 0.68 * w);
  const nodeRight = 4 + nodeW;
  const ax = 4 + 0.42 * nodeW;
  const legendY = y(4) + nodeH + 1.9 * L;
  const height = repairs ? y(4) + nodeH + 6 : legendY + 0.8 * L;
  const mid = i => y(i) + nodeH / 2;
  const fwdCtrl = nodeRight + Math.min(5 * L, 0.45 * (w - nodeRight)) / 0.75;
  const backCtrl = nodeRight + (w - 6 - nodeRight) / 0.75;
  const backLegendX = 3 * L + textWidth('forward error', 0.94 * L) + 1.4 * L;
  return <FluidSvg frame={frame} height={height} label={label}>
    {chainLinks.map(([key, text, cls], i) => <g key={key}>
      <line className={`cs-link ${cls}`} x1={ax} x2={ax} y1={y(i) + nodeH + 2} y2={y(i + 1) - 3} markerEnd="url(#cs-arrow)" />
      <text className={repairs ? 'cs-small cs-repair' : 'cs-small cs-link-label'} x={ax + 0.7 * L} y={y(i) + nodeH + (rowH - nodeH) / 2 + 0.35 * L}>{repairs ? repairs[i] : text}</text>
    </g>)}
    {chainNodes.map(([key, text], i) => <g key={key} className={key === 'computed' ? 'cs-node cs-node--result' : 'cs-node'}>
      <rect x={4} y={y(i)} width={nodeW} height={nodeH} rx={4} />
      <text className="cs-small" x={4 + nodeW / 2} y={y(i) + nodeH / 2 + 0.33 * L} textAnchor="middle">{text}</text>
    </g>)}
    {!repairs && <>
      <path className="cs-arc cs-arc--forward" d={`M${nodeRight + 2},${mid(4)} C ${fwdCtrl},${mid(4)} ${fwdCtrl},${mid(3)} ${nodeRight + 4},${mid(3)}`} markerEnd="url(#cs-arrow-cmp)" />
      <line className="cs-arc cs-arc--forward" x1={6} x2={6 + 2 * L} y1={legendY - 0.3 * L} y2={legendY - 0.3 * L} />
      <text className="cs-small cs-arc-label" x={2.6 * L + 6} y={legendY}>forward error</text>
    </>}
    {backward && <>
      <path className="cs-arc cs-arc--backward" d={`M${nodeRight + 2},${mid(4) + 0.3 * L} C ${backCtrl},${mid(4) + 0.3 * L} ${backCtrl},${mid(2)} ${nodeRight + 4},${mid(2)}`} markerEnd="url(#cs-arrow-result)" />
      <line className="cs-arc cs-arc--backward" x1={backLegendX} x2={backLegendX + 2 * L} y1={legendY - 0.3 * L} y2={legendY - 0.3 * L} />
      <text className="cs-small cs-arc-label cs-arc-label--result" x={backLegendX + 2.6 * L} y={legendY}>backward error</text>
    </>}
  </FluidSvg>;
}
export function ErrorChainDrawing() {
  return <Figure id="CS01" label="Five stages from a target in the world to a computed answer, with the error each link can add"
    caption="Read from top to bottom. Each arrow is a link where an error can enter, told apart by its line pattern: long dashes for the model, dots for data and representation, a heavy solid line for arithmetic. Solving the stored problem exactly adds nothing (the faint thin line); that answer is the reference. The dashed cyan arc compares the computed answer with that reference: the forward error.">
    <ErrorChain label="Chain: target, intended data, stored data, exact answer of the stored problem, computed answer" />
  </Figure>;
}

export function BackwardChainDrawing() {
  return <Figure id="CS01b" label="The same chain with the backward-error arc added"
    caption="The same chain and line patterns as in section 1, with a new amber arc. It runs from the computed answer back up to the data: it asks how far the stored data would have to move for x̂ to be an exact answer. Forward error compares answers; backward error compares data.">
    <ErrorChain backward label="Error chain with forward-error and backward-error arcs" />
  </Figure>;
}

export function RepairMapDrawing() {
  return <Figure id="CS13" label="Each repair attached to the link of the error chain it acts on"
    caption="A repair can only reduce the error on its own link. Better arithmetic cannot recover an input bit that was already lost, and a perfect solver cannot add a missing measurement. Regularization is different: it replaces the exact answer by the answer to another problem.">
    <ErrorChain repairs={['better model', 'better measurement', 'regularizing = new problem', 'reformulate, accumulate, refine']} label="Error chain with a repair written beside each link" />
  </Figure>;
}

// ---------- CS03: range in a toy format ----------

export function RangeDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const values = limitedToyValues();
  const left = 1.4 * L;
  const right = 1.8 * L;
  const x = v => left + (Math.log2(v) + 5) / (Math.log2(limitedToy.max) + 5.15) * (w - left - right);
  const half = v => {
    const exponent = Math.max(Math.floor(Math.log2(v)), limitedToy.minExponent);
    return 2 ** (exponent - 3) / 2 / v;
  };
  const axisY = 3.2 * L;
  const B = 14 * L;
  const barMax = 6 * L;
  // Logarithmic heights from 1/64 (baseline) to 1/2, so normal binades and subnormals both fit.
  const logHeight = h => (Math.log2(h) + 6) / 5 * barMax;
  const barY = v => B - logHeight(half(v));
  const uY = B - logHeight(1 / 16);
  const wallX = x(15 / 4) + 0.5 * L;
  return <Figure id="CS03" label="A toy format with four significant bits and exponents −2 to 1: stored values, the subnormal range and the relative half-gap"
    caption={`Top: every stored value of a four-bit format whose exponents run from −2 to 1, on a logarithmic axis. Below ${'1/4'} the gap stops shrinking (subnormal values, hatched region); above 15/4 there is nothing left (overflow wall). Bottom: the largest relative rounding error at each stored value, half a gap divided by the value, with bar heights on a logarithmic scale from 1/64 to 1/2. Inside each normal binade it wobbles between u/2 and u, with u = 1/16 here; among subnormals it grows, reaching 1/2 at the smallest subnormal, 1/32.`}>
    <FluidSvg frame={frame} height={B + 2 * L} label="Stored values on a log axis and their relative half-gaps">
      <rect className="cs-lost-fill" x={x(1 / 32) - 4} y={axisY - 1.3 * L} width={x(1 / 4) - x(1 / 32) + 2} height={2.6 * L} />
      <line className="cs-axis" x1={left} x2={w - right} y1={axisY} y2={axisY} />
      {values.map(v => <line key={v} className={v < 1 / 4 ? 'cs-tick cs-tick--sub' : 'cs-tick'} x1={x(v)} x2={x(v)} y1={axisY - 0.6 * L} y2={axisY + 0.6 * L} />)}
      <line className="cs-wall" x1={wallX} x2={wallX} y1={axisY - 1.5 * L} y2={axisY + 1.2 * L} />
      <text className="cs-small" x={wallX} y={1.1 * L} textAnchor="end">overflow wall</text>
      <text className="cs-small" x={x(1 / 32)} y={1.1 * L}>subnormal</text>
      {[[1 / 32, '1/32'], [1 / 4, '1/4'], [1, '1'], [2, '2'], [15 / 4, '15/4']].map(([v, t]) => <text key={t} className="cs-small" x={x(v)} y={axisY + 2.4 * L} textAnchor="middle">{t}</text>)}
      <line className="cs-axis" x1={left} x2={w - right} y1={B} y2={B} />
      <line className="cs-guide" x1={left} x2={w - right} y1={uY} y2={uY} />
      <text className="cs-small" x={w - right} y={uY - 0.4 * L} textAnchor="end">u = 1/16</text>
      {values.map(v => <line key={`h${v}`} className={v < 1 / 4 ? 'cs-stem cs-stem--sub' : 'cs-stem'} x1={x(v)} x2={x(v)} y1={B} y2={barY(v)} />)}
      <text className="cs-small" x={left} y={B + 1.4 * L}>relative half-gap at each stored value (log scale)</text>
    </FluidSvg>
  </Figure>;
}
// ---------- Tables that stack into labelled rows in a narrow column ----------

// headers: column titles; rows: arrays of [text, className?]. Below about 40rem of column
// width each row becomes a block whose cells carry their column title, so nothing scrolls.
export function StackTable({ label, headers, rows }) {
  return <div className="cs-table-wrap" role="region" aria-label={label}>
    <table className="cs-table cs-table--stack">
      <thead><tr>{headers.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row[0][0]}>{row.map(([text, cls = ''], j) => <td key={j} data-label={headers[j]} className={cls || undefined}>{text}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

// ---------- CS04: bit fields of the formats an ML run uses ----------

// Largest finite value with two significant digits once it needs an exponent.
const compactMax = max => (max >= 1e6 ? `${max.toExponential(1).split('e+')[0]}×10${sup(max.toExponential(1).split('e+')[1])}` : fmt(max));

export function FormatAnatomyDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const rows = formatTable;
  const small = 0.94 * L;
  const nameW = Math.max(...rows.map(r => textWidth(r.name, small))) + 0.6 * L;
  const countW = textWidth('11+52', small) + 0.8 * L;
  const unit = (w - nameW - countW - 4) / 64;
  const rowH = 2.3 * L;
  return <Figure id="CS04" wide label="Sign, exponent and fraction bits of float64, float32, bfloat16, float16 and the two float8 formats"
    caption="Each bar is one stored number, its segments drawn in proportion to their bit counts, on one scale for all six formats: sign (pale), exponent (cyan, sets the range), fraction (amber, sets the precision); the numbers give exponent + fraction bits, and the significand has one more bit than the fraction because its leading 1 is implied. bfloat16 keeps float32's eight exponent bits and gives up fraction bits; float16 does the opposite. The table gives the consequences. Out of range, float8 E5M2 overflows to infinity like the IEEE formats, while E4M3 has no infinity and gives NaN.">
    <FluidSvg frame={frame} height={rows.length * rowH + 0.4 * L} label="Bit-field bars for six formats">
      {rows.map((row, i) => {
        const y = 0.4 * L + i * rowH;
        let cursor = nameW;
        const block = (count, cls) => { const start = cursor; cursor += count * unit; return <rect className={cls} x={start} y={y} width={count * unit} height={1.2 * L} />; };
        return <g key={row.name}>
          <text className="cs-small" x={nameW - 0.5 * L} y={y + 0.95 * L} textAnchor="end">{row.name}</text>
          {block(row.sign, 'cs-bits cs-bits--sign')}
          {block(row.exponent, 'cs-bits cs-bits--exponent')}
          {block(row.fraction, 'cs-bits cs-bits--fraction')}
          <text className="cs-small" x={cursor + 0.4 * L} y={y + 0.95 * L}>{`${row.exponent}+${row.fraction}`}</text>
        </g>;
      })}
    </FluidSvg>
    <StackTable label="Format constants" headers={['format', 'gap(1) = finfo.eps', 'largest', 'smallest normal', 'eᶻ overflows above']}
      rows={rows.map(row => [[row.name], [pow2(Math.log2(row.gap))], [compactMax(row.max)], [pow2(Math.log2(row.minNormal))], [fmt(row.expOverflow, 2)]])} />
  </Figure>;
}
// ---------- CS05a: cancellation, bit by bit ----------

const asCells = (digits, kinds) => digits.replace('.', '').split('').map((bit, i) => ({ bit, kind: kinds[i] || 'kept' }));

export function BitCancellationDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const t = toyCancellationTrace(3 / 32);
  const exact = binaryDigits(t.exactOnePlus, 5); // 1.00011
  const stored = binaryDigits(t.storedOnePlus, 3); // 1.001
  const root = binaryDigits(t.storedRoot, 3); // 1.000
  const rows = [
    { label: '1 + x exact', value: `= ${fmt(t.exactOnePlus)}`, cells: asCells(exact, []) },
    { label: 'stored 1 + x', value: `= ${fmt(t.storedOnePlus)}`, cells: [...asCells(stored, ['kept', 'kept', 'kept', 'changed']), { bit: '', kind: 'lost' }, { bit: '', kind: 'lost' }] },
    { label: 'stored √(1 + x)', value: `= ${fmt(t.storedRoot)} (√${fmt(t.storedOnePlus)} = ${fmt(t.exactRoot, 4)})`, cells: [...asCells(root, []), { bit: '', kind: 'lost' }, { bit: '', kind: 'lost' }] },
    { label: '√(1 + x) − 1', value: '= 0, every bit cancelled', cells: asCells('0.000', ['result', 'result', 'result', 'result']) },
  ];
  const small = 0.94 * L;
  const labelW = Math.max(...rows.map(r => textWidth(r.label, small))) + 0.8 * L;
  const valueW = Math.max(...rows.map(r => textWidth(r.value, small)));
  const cellFull = 2.4 * L;
  const pitch = c => c + 0.22 * L;
  const cellsWidth = c => 6 * pitch(c) + 0.4 * L;
  const wide = w >= labelW + cellsWidth(cellFull) + 0.8 * L + valueW + 4;
  const c = wide ? cellFull : Math.min(cellFull, (w - 0.4 * L - 4) / 6.3);
  const x0 = wide ? labelW : 2;
  const cx = i => x0 + i * pitch(c) + (i > 0 ? 0.4 * L : 0);
  const rowStep = wide ? c + 0.8 * L : 1.5 * L + c + 0.9 * L;
  const cellTop = i => 4 + i * rowStep + (wide ? 0 : 1.5 * L);
  const height = 4 + rows.length * rowStep;
  return <Figure id="CS05a" label="Cancellation traced bit by bit in the four-bit toy format for x = 3/32"
    caption={`The four-bit format from section 2 (no exponent limits), one box per bit. Row 1: 1 + x = 1 + 3/32 needs six bits. Row 2: only four are kept; the hatched positions are dropped and rounding to nearest carries into the last kept bit (amber outline), so the stored value is ${fmt(t.storedOnePlus)}. Row 3: √${fmt(t.storedOnePlus)} = ${fmt(t.exactRoot, 4)} rounds again, to ${fmt(t.storedRoot)}. Row 4: subtracting 1 cancels every bit and returns 0. The subtraction itself was exact; the information was lost in rows 2 and 3. The exact f(3/32) is ${fmt(t.exact, 6)}; the rationalized path keeps x and returns ${fmt(t.rationalized, 6)} = 3/64.`}>
    <FluidSvg frame={frame} height={height} label="Four rows of aligned binary digits">
      {rows.map((row, r) => {
        const y = cellTop(r);
        return <g key={row.label}>
          {wide
            ? <>
              <text className="cs-small" x={labelW - 0.6 * L} y={y + c / 2 + 0.35 * L} textAnchor="end">{row.label}</text>
              <text className="cs-small" x={cx(5) + c + 0.8 * L} y={y + c / 2 + 0.35 * L}>{row.value}</text>
            </>
            : <text className="cs-small" x={2} y={y - 0.45 * L}>{`${row.label} ${row.value}`}</text>}
          {row.cells.map(({ bit, kind }, i) => <g key={i}>
            <rect className={`cs-bit cs-bit--${kind}`} x={cx(i)} y={y} width={c} height={c * 0.9} />
            {bit !== '' && <text className="cs-bit-text" x={cx(i) + c / 2} y={y + c * 0.45 + 0.38 * L} textAnchor="middle">{bit}</text>}
          </g>)}
          <circle className="cs-point" cx={(cx(0) + c + cx(1)) / 2} cy={y + c * 0.8} r={2} />
        </g>;
      })}
    </FluidSvg>
  </Figure>;
}

// ---------- CS05b: the condition number of the function itself ----------

export function KappaDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const left = 2.2 * L;
  const right = w - 0.8 * L;
  const top = 0.8 * L;
  const plotH = Math.min(15 * L, 0.5 * w);
  const bottom = top + plotH;
  const height = bottom + 3.2 * L;
  const xLo = -1;
  const xHi = 3;
  const yHi = 4;
  const sx = v => left + (v - xLo) / (xHi - xLo) * (right - left);
  const sy = v => bottom - v / yHi * plotH;
  const clip = `cs-kappa-${useId().replace(/:/g, '')}`;
  // Sample densely near −1, where κ grows without bound.
  const xs = [];
  for (let i = 0; i <= 160; i += 1) xs.push(-1 + 4 * (i / 160) ** 2);
  const points = xs.filter(v => v > -1 && kappaF(v) <= yHi + 1).map(v => `${sx(v)},${sy(kappaF(v))}`).join(' ');
  return <Figure id="CS05b" label="The relative condition number of f(x) = √(1 + x) − 1 on −1 < x ≤ 3"
    caption={<>κ<sub>f</sub>(x) = (√(1 + x) + 1)/(2√(1 + x)), the amber curve, against the dashed reference level 1. Near x = 0 it is almost exactly 1 (amber dot, the limit at 0): a one-percent change in x changes f(x) by about one percent. It falls to 3/4 at x = 3 and grows without bound as x approaches −1, where the derivative of √(1 + x) does. The inputs x = 2⁻ᵏ of the investigation above all lie just to the right of 0, where κ<sub>f</sub> is essentially 1.</>}>
    <FluidSvg frame={frame} height={height} label="Curve of the condition number, near 1 around zero and unbounded as x approaches minus one">
      <clipPath id={clip}><rect x={left} y={top} width={right - left} height={plotH} /></clipPath>
      <line className="cs-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
      <line className="cs-axis" x1={left} x2={left} y1={top} y2={bottom} />
      {[0, 1, 2, 3, 4].map(v => <text key={`y${v}`} className="cs-small" x={left - 0.4 * L} y={sy(v) + 0.35 * L} textAnchor="end">{v}</text>)}
      {[-1, 0, 1, 2, 3].map(v => <text key={`x${v}`} className="cs-small" x={sx(v)} y={bottom + 1.3 * L} textAnchor="middle">{String(v).replace('-', '−')}</text>)}
      <text className="cs-small" x={right} y={bottom + 2.6 * L} textAnchor="end">x</text>
      <line className="cs-mean" x1={left} x2={right} y1={sy(1)} y2={sy(1)} />
      <line className="cs-wall" x1={sx(-1)} x2={sx(-1)} y1={top} y2={bottom} />
      <g clipPath={`url(#${clip})`}><polyline className="cs-line cs-line--result" points={points} /></g>
      <circle className="cs-dot cs-dot--result" cx={sx(0)} cy={sy(1)} r={4.5} />
      <text className="cs-small" x={sx(0) + 0.6 * L} y={sy(1) - 0.7 * L}>κ → 1 at x = 0</text>
      <text className="cs-small" x={sx(-1) + 0.6 * L} y={top + 1.1 * L}>unbounded as x → −1</text>
      <circle className="cs-dot cs-dot--ref" cx={sx(3)} cy={sy(kappaF(3))} r={3.5} />
      <text className="cs-small" x={right} y={sy(kappaF(3)) + 1.4 * L} textAnchor="end">κ<tspan baselineShift="sub" style={{ fontSize: 'max(12.2px, 0.75em)' }}>f</tspan>(3) = 3/4</text>
      <text className="cs-small" x={sx(-0.55)} y={sy(1) + 1.3 * L} textAnchor="middle">level 1</text>
    </FluidSvg>
  </Figure>;
}

// ---------- CS06: shift by the maximum ----------

export function ShiftDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const state = logSumExp([1000, 999, 998]);
  // Top axis is broken: the wall at 709.78 is drawn at the left, the logits on a zoomed scale.
  const wallX = 0.18 * w;
  const breakX = 0.27 * w;
  const x1 = v => 0.36 * w + (v - 994) / 8 * 0.58 * w;
  const x2 = v => 0.08 * w + (v + 4) / 16 * 0.84 * w;
  const a1 = 3.2 * L;
  const a2 = 8.6 * L;
  return <Figure id="CS06" label="Logits before and after subtracting their maximum, with the exponential overflow walls"
    caption={`Top: z = (1000, 999, 998). In binary64, eᶻ overflows for z above ${fmt(709.7827, 2)}, so every unshifted exponential is infinite and the naive softmax is NaN. Bottom: subtracting m = 1000 moves every exponent to 0 or below, under every wall (float16's is at ${fmt(11.0899, 2)}). Nothing about the answer changes: log-sum-exp = m + log s = ${fmt(state.value, 10)}, with s = ${fmt(state.s, 6)}.`}>
    <FluidSvg frame={frame} height={11.8 * L} label="Two number lines: unshifted logits past the overflow wall, shifted logits at or below zero">
      <rect className="cs-lost-fill" x={wallX} y={a1 - 0.8 * L} width={w - 4 - wallX} height={1.6 * L} />
      <line className="cs-axis" x1={0.04 * w} x2={breakX - 4} y1={a1} y2={a1} />
      <line className="cs-axis" x1={breakX + 8} x2={w - 4} y1={a1} y2={a1} />
      <path className="cs-break" d={`M${breakX - 4},${a1 - 0.5 * L} l4,${L} M${breakX + 4},${a1 - 0.5 * L} l4,${L}`} />
      <line className="cs-wall" x1={wallX} x2={wallX} y1={a1 - 1.6 * L} y2={a1 + 1.2 * L} />
      <text className="cs-small" x={wallX + 0.4 * L} y={1.1 * L}>float64 wall 709.78: beyond it eᶻ = inf</text>
      {[998, 999, 1000].map(v => <circle key={v} className="cs-dot cs-dot--cmp" cx={x1(v)} cy={a1} r={4.5} />)}
      <text className="cs-small" x={x1(999)} y={a1 + 2.2 * L} textAnchor="middle">z = 998, 999, 1000</text>
      <line className="cs-axis" x1={0.04 * w} x2={w - 4} y1={a2} y2={a2} />
      <line className="cs-wall" x1={x2(11.09)} x2={x2(11.09)} y1={a2 - 1.2 * L} y2={a2 + 1.2 * L} />
      <text className="cs-small" x={x2(11.09) - 0.4 * L} y={a2 + 2.4 * L} textAnchor="end">float16 wall 11.09</text>
      {[-2, -1, 0].map(v => <circle key={v} className="cs-dot cs-dot--result" cx={x2(v)} cy={a2} r={4} />)}
      <line className="cs-guide" x1={x2(0)} x2={x2(0)} y1={a2 - 0.7 * L} y2={a2 + 0.7 * L} />
      <text className="cs-small" x={x2(-1)} y={a2 + 2.4 * L} textAnchor="middle">z − m = −2, −1, 0</text>
    </FluidSvg>
  </Figure>;
}
// ---------- CS07: one-pass variance ----------

export function VarianceDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const small = 0.94 * L;
  const state = varianceComparison();
  const squares = storedSquares();
  const deviations = [4, 7, 13, 16];
  const k = 0.5 * L;
  const B1 = 1.6 * L + 16 * k;
  const y = v => B1 - v * k;
  const barW = Math.min(3.5 * L, w / 8);
  const bx = i => 0.12 * w + i * 0.22 * w;
  const top2 = B1 + 3.4 * L;
  const lw = textWidth('(10⁹ + 16)²', small) + 0.6 * L;
  const rw = textWidth('off by −49', small) + 0.8 * L;
  const gx = offset => lw + 0.8 * L + (offset + 160) / 320 * (w - rw - lw - 0.8 * L);
  const rowY = i => top2 + 2.2 * L + i * 2.2 * L;
  const height = rowY(squares.length - 1) + 1.2 * L;
  return <Figure id="CS07" label="Four values just above one billion: a shared offset and small deviations, and each square rounded to the binary64 grid"
    caption={`Top: each value is 10⁹ plus a small part (4, 7, 13, 16); the hatched block is the shared 10⁹, drawn broken because it is 10⁸ times taller. The variance only depends on the small parts around their mean 10 (dashed). Bottom: the one-pass formula squares the whole value first. Near 10¹⁸ the float64 gap is ${state.squareGap}, so each exact square (pale ring) is stored at the nearest grid point (amber dot, grid ticks ${state.squareGap} apart), off by ${squares.map(s => fmt(s.offset)).join(', ')}: the low bits that carried the deviations are already gone before any summing. The large sums then round again, and the left-to-right loop returns ${fmt(state.onePass, 6)}. Centring first (two-pass) or Welford's running update returns ${fmt(state.twoPass)}, the exact sample variance.`}>
    <FluidSvg frame={frame} height={height} label="Bars with a hatched shared offset and pale deviations, then each exact square and its stored binary64 value on a grid with gap 128">
      {deviations.map((d, i) => <g key={d}>
        <rect className="cs-lost-fill" x={bx(i)} y={B1} width={barW} height={1.3 * L} />
        <path className="cs-break" d={`M${bx(i) - 3},${B1 + 0.5 * L} l${barW + 6},-6 M${bx(i) - 3},${B1 + 1.0 * L} l${barW + 6},-6`} />
        <rect className="cs-bar cs-bar--ref" x={bx(i)} y={y(d)} width={barW} height={B1 - y(d)} />
        <text className="cs-small" x={bx(i) + barW / 2} y={y(d) - 0.4 * L} textAnchor="middle">{`10⁹ + ${d}`}</text>
      </g>)}
      <line className="cs-mean" x1={0.02 * w} x2={w - 4} y1={y(10)} y2={y(10)} />
      <text className="cs-small" x={0.02 * w} y={y(10) - 0.4 * L}>mean 10⁹ + 10</text>
      <text className="cs-small" x={gx(-128)} y={top2 + 0.6 * L} textAnchor="middle">−128</text>
      <text className="cs-small" x={gx(0)} y={top2 + 0.6 * L} textAnchor="middle">stored</text>
      <text className="cs-small" x={gx(128)} y={top2 + 0.6 * L} textAnchor="middle">+128</text>
      {squares.map((s, i) => <g key={s.deviation}>
        <text className="cs-small" x={lw} y={rowY(i) + 0.35 * L} textAnchor="end">{`(10⁹ + ${s.deviation})²`}</text>
        <line className="cs-axis" x1={gx(-160)} x2={gx(160)} y1={rowY(i)} y2={rowY(i)} />
        {[-128, 0, 128].map(t => <line key={t} className="cs-tick" x1={gx(t)} x2={gx(t)} y1={rowY(i) - 0.5 * L} y2={rowY(i) + 0.5 * L} />)}
        <circle className="cs-dot cs-dot--ring" cx={gx(-s.offset)} cy={rowY(i)} r={5} />
        <circle className="cs-dot cs-dot--result" cx={gx(0)} cy={rowY(i)} r={3.2} />
        <text className="cs-small" x={gx(160) + 0.6 * L} y={rowY(i) + 0.35 * L}>{s.offset === 0 ? 'exact' : `off by ${fmt(s.offset)}`}</text>
      </g>)}
    </FluidSvg>
    <StackTable label="Welford running update" headers={['Welford step k', 'running mean − 10⁹', 'M₂']}
      rows={state.welford.map(row => [[String(row.step)], [fmt(row.mean - 1e9)], [fmt(row.m2)]])} />
  </Figure>;
}
// ---------- CS09: what κ bounds ----------

export function AmplificationDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const epsilon = 1 / 16;
  const beta = 1 / 256;
  const inverse = ([u, v]) => [((1 + epsilon) * u - v) / epsilon, (-u + v) / epsilon];
  const corners = [[beta, beta], [-beta, beta], [-beta, -beta], [beta, -beta]];
  const image = corners.map(inverse);
  const actual = inverse([0, beta]);
  const worst = inverse([-beta, beta]);
  const twoUp = w >= 30 * L;
  const side = twoUp ? Math.min((w - 2 * L) / 2, 24 * L) : Math.min(w, 18 * L);
  const titleH = 1.8 * L;
  const panelH = titleH + side;
  const origin = i => (twoUp ? [i * (side + 2 * L), 0] : [0, i * (panelH + 1.2 * L)]);
  const height = twoUp ? panelH + 4 : 2 * panelH + 1.2 * L + 4;
  const r = 0.4 * side;
  const panels = [
    { key: 'in', title: 'Δb: reading changes', unit: beta, poly: corners, ours: [0, beta], worst: [-beta, beta], axes: ['Δb₁', 'Δb₂'], inside: true },
    { key: 'out', title: 'Δx = A⁻¹Δb, drawn 33× smaller', unit: 33 * beta, poly: image, ours: actual, worst, axes: ['Δx₁', 'Δx₂'], inside: false },
  ];
  return <Figure id="CS09" label="A square of reading changes mapped by the inverse matrix to a long parallelogram of amount changes"
    caption={`Left (or top): every reading change with |Δb₁|, |Δb₂| ≤ 1/256 (pale square). Right (or below): the amount changes Δx = A⁻¹Δb they cause for ε = 1/16, drawn to a scale 33 times smaller. The square becomes a thin parallelogram whose corners reach 33/256 from the centre in the infinity norm. The amber point is our change (0, 1/256) → (${fmt(actual[0], 4)}, ${fmt(actual[1], 4)}), relative change 1/16. The cyan corner (−1/256, 1/256), the worst case, is where the bound κ∞·‖Δb‖∞/‖b‖∞ = 33/256 is attained.`}>
    <FluidSvg frame={frame} height={height} label="Square of reading changes and the parallelogram of amount changes it maps to">
      {panels.map((p, i) => {
        const [ox, oy] = origin(i);
        const cx = ox + side / 2;
        const cy = oy + titleH + side / 2;
        const px = v => cx + v / p.unit * r;
        const py = v => cy - v / p.unit * r;
        const ext = side / 2 - 0.3 * L;
        const ours = [px(p.ours[0]), py(p.ours[1])];
        const worstPt = [px(p.worst[0]), py(p.worst[1])];
        return <g key={p.key}>
          <text className="cs-small" x={ox + 2} y={oy + 1.3 * L}>{p.title}</text>
          <line className="cs-axis" x1={cx - ext} x2={cx + ext} y1={cy} y2={cy} />
          <line className="cs-axis" x1={cx} x2={cx} y1={cy - ext} y2={cy + ext} />
          <text className="cs-small" x={cx + ext} y={cy - 0.5 * L} textAnchor="end">{p.axes[0]}</text>
          <text className="cs-small" x={cx + 0.4 * L} y={cy + ext - 0.2 * L}>{p.axes[1]}</text>
          <polygon className="cs-region cs-region--ref" points={p.poly.map(([u, v]) => `${px(u)},${py(v)}`).join(' ')} />
          <circle className="cs-dot cs-dot--result" cx={ours[0]} cy={ours[1]} r={4} />
          <circle className="cs-dot cs-dot--cmp" cx={worstPt[0]} cy={worstPt[1]} r={4} />
          {p.inside
            ? <>
              <text className="cs-small" x={cx + 0.4 * L} y={ours[1] + 1.3 * L}>our change</text>
              <text className="cs-small" x={worstPt[0] + 0.4 * L} y={worstPt[1] + 1.3 * L}>worst case</text>
            </>
            : <>
              <line className="cs-guide" x1={ours[0] + 5} y1={ours[1]} x2={cx + 0.3 * L} y2={ours[1]} />
              <text className="cs-small" x={cx + 0.5 * L} y={ours[1] + 0.35 * L}>our change</text>
              <line className="cs-guide" x1={worstPt[0] + 5} y1={worstPt[1]} x2={cx + 0.3 * L} y2={worstPt[1]} />
              <text className="cs-small" x={cx + 0.5 * L} y={worstPt[1] + 0.35 * L}>worst case</text>
            </>}
        </g>;
      })}
    </FluidSvg>
  </Figure>;
}

// ---------- CS10: two backward-error witnesses side by side ----------

// A [A | b] cell grid at (x0, y0) in a fluid drawing; returns its width with matrixWidth(L).
export const cellSize = L => ({ cw: 4.6 * L, ch: 2.2 * L, gap: 0.3 * L });
export const matrixWidth = L => { const { cw, gap } = cellSize(L); return 3 * cw + 2 * gap + 0.8 * L; };
export function MatrixCells({ x0, y0 = 0, L, title, cells, rhs }) {
  const { cw, ch, gap } = cellSize(L);
  const cell = (value, cls, x, y, key) => <g key={key}><rect className={`cs-cell ${cls}`} x={x} y={y} width={cw} height={ch} /><text className="cs-cell-text" x={x + cw / 2} y={y + ch / 2 + 0.35 * L} textAnchor="middle">{value}</text></g>;
  const top = y0 + 1.6 * L;
  const barX = x0 + 2 * cw + gap + 0.4 * L;
  return <g>
    <text className="cs-small" x={x0 + 2} y={y0 + 1.1 * L}>{title}</text>
    {cells.map((row, i) => row.map(([value, cls], j) => cell(value, cls, x0 + j * (cw + gap), top + i * (ch + gap), `a${i}${j}`)))}
    <line className="cs-axis" x1={barX} x2={barX} y1={top} y2={top + 2 * ch + gap} />
    {rhs.map(([value, cls], i) => cell(value, cls, barX + 0.4 * L, top + i * (ch + gap), `b${i}`))}
  </g>;
}
export function WitnessDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const state = backwardState(1e-6);
  const mw = matrixWidth(L);
  const panelH = 1.6 * L + 2 * 2.2 * L + 0.3 * L + 4;
  const twoUp = w >= 2 * mw + 2 * L;
  const second = twoUp ? [mw + 2 * L, 0] : [0, panelH + L];
  return <Figure id="CS10" wide label="The same answer x̂ = (1, 0) explained by two different nearby problems"
    caption={<>Both panels show [A | b] after the smallest change that makes x̂ = (1, 0) an exact solution. Left (or top), normwise (any entry may change by up to η·‖A‖∞): the zero entry A₂₁ becomes 5×10⁻⁷ and b₂ drops by 5×10⁻⁷, so η = {state.normwise === 5e-7 ? '5×10⁻⁷' : String(state.normwise)}. Right (or below), componentwise (each entry by at most η times its own size, so zeros are locked, shown hatched): the only way is to change b₂ from 10⁻⁶ to 0, a 100% change, so η<sub>c</sub> = {fmt(state.componentwise)}. Changed entries are amber.</>}>
    <FluidSvg frame={frame} height={twoUp ? panelH : 2 * panelH + L} label="Normwise and componentwise witnesses">
      <MatrixCells x0={2} L={L} title="normwise witness" cells={[[['1', 'cs-cell--ref'], ['0', 'cs-cell--ref']], [['5×10⁻⁷', 'cs-cell--result'], ['10⁻⁶', 'cs-cell--ref']]]} rhs={[['1', 'cs-cell--ref'], ['5×10⁻⁷', 'cs-cell--result']]} />
      <MatrixCells x0={second[0] + 2} y0={second[1]} L={L} title="componentwise witness" cells={[[['1', 'cs-cell--ref'], ['0', 'cs-cell--locked']], [['0', 'cs-cell--locked'], ['10⁻⁶', 'cs-cell--ref']]]} rhs={[['1', 'cs-cell--ref'], ['0', 'cs-cell--result']]} />
    </FluidSvg>
  </Figure>;
}
// ---------- CS12: worst case, probabilistic bound and what happened ----------

export function GrowthDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const g = summationGrowth;
  const rows = [
    ['deterministic bound (n−1)u', g.deterministic, 'cs-bar--ref'],
    ['probabilistic bound, 99%', g.probabilistic99, 'cs-bar--cmp'],
    ['observed, naive float32 loop', g.observedNaive, 'cs-bar--result'],
    ['observed, NumPy pairwise sum', g.observedPairwise, 'cs-bar--result'],
  ];
  // Bars start at 10⁻⁹ on a log axis; each label sits above its bar.
  const x0 = 2;
  const x = v => x0 + (Math.log10(v) + 9) / 8 * (w - x0 - 1.4 * L);
  const rowH = 2.9 * L;
  const rowY = i => 0.2 * L + i * rowH;
  const axisY = rowY(rows.length) + 0.2 * L;
  return <Figure id="CS12" label="Relative error of a million-term float32 sum: two bounds and two observed values on a log scale"
    caption="A million uniform random numbers (seed 20261018) summed in float32, relative error against an exact sum. The deterministic bound covers every possible input and order. The probabilistic bound of Higham and Mary holds with probability at least 99% under their model, in which the rounding errors are independent random variables of mean zero. The naive loop's actual error is about 21 units of u, far below both; pairwise summation is smaller again. Logarithmic axis: each grid line is a factor of 100.">
    <FluidSvg frame={frame} height={axisY + 1.6 * L} label="Four bars on a logarithmic axis">
      {[-8, -6, -4, -2].map(p => <g key={p}>{rows.map((r, i) => <line key={r[0]} className="cs-guide" x1={x(10 ** p)} x2={x(10 ** p)} y1={rowY(i) + 1.3 * L} y2={rowY(i) + 2.6 * L} />)}<text className="cs-small" x={x(10 ** p)} y={axisY + 1.2 * L} textAnchor="middle">{`10${sup(p)}`}</text></g>)}
      <line className="cs-axis" x1={x0} x2={w - 1.4 * L} y1={axisY} y2={axisY} />
      {rows.map(([text, value, cls], i) => <g key={text}>
        <text className="cs-small" x={x0} y={rowY(i) + 1.0 * L}>{text}</text>
        <rect className={`cs-bar ${cls}`} x={x0} y={rowY(i) + 1.4 * L} width={Math.max(2, x(value) - x0)} height={1.1 * L} />
      </g>)}
    </FluidSvg>
  </Figure>;
}
// ---------- CS13a: what each refinement step does to the error ----------

export function RefinementDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const steps = refinementErrors; // [{ step, error, label }], from the refinement programme's output
  const left = 3.6 * L;
  const right = w - 4.2 * L;
  const top = 0.9 * L;
  const plotH = Math.min(14 * L, 0.55 * w);
  const bottom = top + plotH;
  const zeroY = bottom + 2.2 * L;
  const height = zeroY + 3.6 * L;
  const lo = -12;
  const hi = 0;
  const sx = i => left + i / (steps.length - 1) * (right - left);
  const sy = e => (e === 0 ? zeroY : bottom - (Math.log10(e) - lo) / (hi - lo) * plotH);
  const pts = steps.map((s, i) => [sx(i), sy(s.error)]);
  return <Figure id="CS13a" label="Forward error of the refinement programme at separation 2⁻²⁰ after the first solve and after each correction"
    caption={<>The programme's exact forward error at separation 2⁻²⁰, on a logarithmic axis (each grid line a factor of 1000). The first float32 solve is off by {steps[0].text}. One correction, solved with the reused float32 factor against a float64 residual, cuts that by a factor of about 3×10⁷, to {steps[1].text} (step 1, solid). The second removes what remains, so the iterate equals the exact solution of the stored problem: an error of exactly 0, which has no place on a logarithmic axis, so step 2 is drawn as a dashed arrow off the axis to the separate row below it. Each step contracts the error; it does not change the problem being solved.</>}>
    <FluidSvg frame={frame} height={height} label="Error falling from about 4 times ten to the minus 2 to about 1.4 times ten to the minus 9 and then to zero">
      <line className="cs-axis" x1={left} x2={left} y1={top} y2={bottom} />
      {[0, -3, -6, -9, -12].map(p => <g key={p}>
        <line className="cs-guide" x1={left} x2={right} y1={sy(10 ** p)} y2={sy(10 ** p)} />
        <text className="cs-small" x={left - 0.4 * L} y={sy(10 ** p) + 0.35 * L} textAnchor="end">{p === 0 ? '1' : `10${sup(p)}`}</text>
      </g>)}
      <line className="cs-axis" x1={left} x2={right} y1={zeroY} y2={zeroY} />
      <text className="cs-small" x={left - 0.4 * L} y={zeroY + 0.35 * L} textAnchor="end">0</text>
      <line className="cs-line cs-line--result" x1={pts[0][0]} y1={pts[0][1]} x2={pts[1][0]} y2={pts[1][1]} />
      <line className="cs-line cs-line--result cs-line--offaxis" x1={pts[1][0]} y1={pts[1][1]} x2={pts[2][0] - 5} y2={pts[2][1] - 4} markerEnd="url(#cs-arrow-result)" />
      {pts.map(([x, y], i) => <g key={steps[i].step}>
        <circle className="cs-dot cs-dot--result" cx={x} cy={y} r={4.5} />
        <text className="cs-small" x={x + 0.7 * L} y={y - 0.5 * L}>{steps[i].text}</text>
        <text className="cs-small" x={x} y={zeroY + 1.5 * L} textAnchor={i === 0 ? 'start' : i === steps.length - 1 ? 'end' : 'middle'}>{steps[i].label}</text>
      </g>)}
      {[0, 1].map(i => <text key={`step${i}`} className="cs-small" x={(pts[i][0] + pts[i + 1][0]) / 2 + 0.6 * L} y={(pts[i][1] + pts[i + 1][1]) / 2 - 0.3 * L}>{`step ${i + 1}`}</text>)}
      <text className="cs-small" x={2} y={zeroY + 3 * L}>each step: float32 solve, float64 residual</text>
    </FluidSvg>
  </Figure>;
}

// ---------- CS14 / CS14a: precision roles in a training step ----------

function FlowNode({ x, y, w = 150, text, cls = '' }) {
  return <g className={`cs-node ${cls}`.trim()}><rect x={x} y={y} width={w} height={24} rx={4} /><text x={x + w / 2} y={y + 16} textAnchor="middle">{text}</text></g>;
}

export function TrainingStepDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const nodes = [
    ['master weights', 'float32'],
    ['forward pass', 'float16'],
    ['loss × 2ᵏ', 'float32'],
    ['backward pass', 'float16'],
    ['gradients ÷ 2ᵏ', 'float32'],
    ['optimizer, ε kept', 'float32'],
  ];
  const nodeW = Math.min(12 * L, 0.5 * w);
  const nodeH = 1.9 * L;
  const rowH = 3.1 * L;
  const ny = i => 0.3 * L + i * rowH;
  const dtypeX = 4 + nodeW + 0.8 * L;
  const arcX = dtypeX + textWidth('float32', 0.94 * L) + 0.8 * L;
  const ctrl = arcX + (w - 4 - arcX) / 0.75;
  const first = ny(0) + nodeH / 2;
  const last = ny(nodes.length - 1) + nodeH / 2;
  return <Figure id="CS14" label="One mixed-precision training step with the dtype that stores each quantity"
    caption="The recipe of Micikevicius et al. (2018): a float32 master copy of the weights receives every update, and a float16 copy of it (cyan dashed boxes) is used for the expensive forward and backward computations, whose dot products and large sums still accumulate in float32. PyTorch's mixed-precision tools follow the same division and also keep the optimizer state in float32. The loss is multiplied by a power of two before the backward pass so that small gradients stay inside float16's normal range, and divided by it again in float32. The curved arrow returns the update to the float32 weights.">
    <FluidSvg frame={frame} height={ny(nodes.length - 1) + nodeH + 0.4 * L} label="Dataflow of a training step">
      {nodes.map(([text, dtype], i) => <g key={text}>
        <g className={`cs-node ${dtype === 'float16' ? 'cs-node--half' : ''}`.trim()}><rect x={4} y={ny(i)} width={nodeW} height={nodeH} rx={4} /><text className="cs-small" x={4 + nodeW / 2} y={ny(i) + nodeH / 2 + 0.33 * L} textAnchor="middle">{text}</text></g>
        <text className="cs-small" x={dtypeX} y={ny(i) + nodeH / 2 + 0.33 * L}>{dtype}</text>
        {i < nodes.length - 1 && <line className="cs-link cs-link--arith" x1={4 + nodeW / 2} x2={4 + nodeW / 2} y1={ny(i) + nodeH + 2} y2={ny(i + 1) - 3} markerEnd="url(#cs-arrow)" />}
      </g>)}
      <path className="cs-link cs-link--arith" d={`M${arcX},${last} C ${ctrl},${last} ${ctrl},${first} ${arcX},${first}`} markerEnd="url(#cs-arrow)" />
      <text className="cs-small" x={w - 4 - 0.6 * L} y={(first + last) / 2 + 0.35 * L} textAnchor="end">update</text>
    </FluidSvg>
  </Figure>;
}
export function HalfAdamDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const f = trainingFixtures;
  // First Adam step for gradient g = 10⁻⁴ with the default decay rates 0.9 and 0.999.
  const rows = [
    ['gradient g', '10⁻⁴', '10⁻⁴'],
    ['v = (1 − 0.999)·g²', '10⁻¹¹', '0 (underflow)'],
    ['v̂ = v / (1 − 0.999)', '10⁻⁸', '0'],
    ['stabilizer ε', '10⁻⁸', '0 (underflow)'],
    ['√v̂ + ε', '≈ 10⁻⁴', '0'],
    ['m̂ / (√v̂ + ε)', '≈ 1', '÷ 0: weight −inf'],
  ];
  const quantities = [
    ['gradient g', 1e-4],
    ['v = (1 − 0.999)·g²', f.secondMoment],
    ['v̂ = v / (1 − 0.999)', 1e-8],
    ['stabilizer ε', f.adamEpsilon],
  ];
  const nameW = Math.max(...quantities.map(q => textWidth(q[0], 0.94 * L))) + 0.6 * L;
  // Log axis from 10⁻¹² to 10⁻²: float16 stores 0 left of 2⁻²⁵, subnormals up to 2⁻¹⁴.
  const a0 = nameW + 0.4 * L;
  const a1 = w - 1.2 * L;
  const axisX = v => a0 + (Math.log10(v) + 12) / 10 * (a1 - a0);
  const zeroEdge = axisX(2 ** -25);
  const normalEdge = axisX(2 ** -14);
  const rowY = i => 2.8 * L + i * 2.2 * L;
  const bottom = rowY(quantities.length - 1) + 1.2 * L;
  return <Figure id="CS14a" label="One Adam step when parameters and optimizer state are float16"
    caption={`What goes wrong if the optimizer itself runs in float16 (for example after model.half()). Each row places one quantity of the first Adam step on a logarithmic axis. Everything left of 2⁻²⁵ ≈ 2.98×10⁻⁸, half of float16's smallest subnormal, is stored as 0 (hatched); between there and 2⁻¹⁴ only subnormal values with fewer bits exist. The gradient 10⁻⁴ survives (amber), but the second-moment estimate v = 10⁻¹¹, its bias-corrected v̂ = 10⁻⁸ and the stabilizer ε = 10⁻⁸ all fall in the hatched region (grey rings) and become 0. The step m̂/(√v̂ + ε) then divides by zero: in PyTorch 2.6 one step makes the weight −inf for a gradient of 10⁻⁴ and NaN (0/0) for a zero gradient. In float32 the ratio is about 1, and with learning rate 10⁻³ the weight moves from 1 to 0.999000072.`}>
    <FluidSvg frame={frame} height={bottom + 1.6 * L} label="Four Adam quantities on a log axis with float16's zero and subnormal regions">
      <rect className="cs-lost-fill" x={axisX(1e-12)} y={1.6 * L} width={zeroEdge - axisX(1e-12)} height={bottom - 1.6 * L} />
      <line className="cs-wall" x1={zeroEdge} x2={zeroEdge} y1={1.5 * L} y2={bottom} />
      <line className="cs-guide" x1={normalEdge} x2={normalEdge} y1={1.5 * L} y2={bottom} />
      <text className="cs-small" x={zeroEdge - 0.3 * L} y={1.1 * L} textAnchor="end">stored as 0</text>
      <text className="cs-small" x={zeroEdge + 0.3 * L} y={1.1 * L}>subnormal</text>
      {quantities.map(([text, value], i) => {
        const lost = value < 2 ** -25;
        return <g key={text}>
          <text className="cs-small" x={nameW} y={rowY(i) + 0.35 * L} textAnchor="end">{text}</text>
          <line className="cs-axis" x1={a0} x2={a1} y1={rowY(i)} y2={rowY(i)} />
          <circle className={lost ? 'cs-dot cs-dot--lost' : 'cs-dot cs-dot--result'} cx={axisX(value)} cy={rowY(i)} r={4.5} />
        </g>;
      })}
      {[[1e-12, '10⁻¹²'], [1e-8, '10⁻⁸'], [1e-4, '10⁻⁴']].map(([v, t]) => <text key={t} className="cs-small" x={axisX(v)} y={bottom + 1.2 * L} textAnchor="middle">{t}</text>)}
    </FluidSvg>
    <StackTable label="Stored values in float32 and float16" headers={['quantity', 'float32', 'float16']}
      rows={rows.map(row => [[row[0]], [row[1]], [row[2], row[2] === row[1] ? '' : 'cs-td-lost']])} />
  </Figure>;
}
// ---------- CS15c: a consistent formula whose errors grow ----------

export function ConsistencyDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const { finals, inset } = consistencySeries; // exact values; see the models file
  const twoUp = w >= 40 * L;
  const panelW = twoUp ? (w - 2 * L) / 2 : w;
  const plotH = Math.min(13 * L, 0.62 * panelW);
  const titleH = 1.6 * L;
  const panelH = titleH + plotH + 3.4 * L;
  const origin = i => (twoUp ? [i * (panelW + 2 * L), 0] : [0, i * (panelH + 1.2 * L)]);
  const height = twoUp ? panelH : 2 * panelH + 1.2 * L;
  // Panel 1: final error at T = 1 against N on log axes.
  const [ax, ay] = origin(0);
  const aLeft = ax + 3.2 * L;
  const aRight = ax + panelW - 0.8 * L;
  const aTop = ay + titleH + 0.4 * L;
  const aBottom = aTop + plotH;
  const nx = n => aLeft + 0.6 * L + (Math.log2(n) - 1) / 3 * (aRight - aLeft - 1.2 * L);
  const ly = v => aBottom - (Math.log10(v) + 3) / 6 * plotH;
  // Panel 2: the eight-step error sequence and its two modes, linear axis 0..4.
  const [bx, by] = origin(1);
  const bLeft = bx + 2.2 * L;
  const bRight = bx + panelW - 0.8 * L;
  const bTop = by + titleH + 0.4 * L;
  const bBottom = bTop + plotH;
  const ex = n => bLeft + 0.6 * L + n / 8 * (bRight - bLeft - 1.2 * L);
  const ey = v => bBottom - (v + 0.4) / 4.4 * plotH;
  return <Figure id="CS15c" label="Final error of the consistent two-step formula rising with N, beside forward Euler falling, and the eight-step error split into its two modes"
    caption={<>Left (or top): the error at the fixed final time T = 1, on logarithmic axes. The two-step formula (amber, solid) started from y₁ = 1 + h² ends with (2ᴺ − 1)/N²: 3/4, 15/16, 255/64 and 65535/256 for N = 2, 4, 8, 16, rising although the starting error h² shrinks. Forward Euler (cyan, dashed), started from the same y₁, just carries the error h² forward unchanged and ends at 1/N², falling. Right (or below): the eight-step run, h = 1/8. Each amber stem is eₙ = (2ⁿ − 1)/64; it is the sum of a growing mode 2ⁿ/64 (pale dotted line, doubling every step: the root-2 case, |q| &gt; 1) and a constant mode −1/64 (grey dashed line, root 1) that barely leaves the axis. Cyan dashed is used only for Euler, the comparison method.</>}>
    <FluidSvg frame={frame} height={height} label="Two panels: final error against number of steps, and the error sequence of the eight-step run">
      <text className="cs-small" x={ax} y={ay + 1.15 * L}>final error at T = 1 against N</text>
      <line className="cs-axis" x1={aLeft} x2={aRight} y1={aBottom} y2={aBottom} />
      <line className="cs-axis" x1={aLeft} x2={aLeft} y1={aTop} y2={aBottom} />
      {[-3, -1, 1, 3].map(p => <g key={p}>
        {Math.abs(p) === 1 && <line className="cs-guide" x1={aLeft} x2={aRight} y1={ly(10 ** p)} y2={ly(10 ** p)} />}
        <text className="cs-small" x={aLeft - 0.4 * L} y={ly(10 ** p) + 0.35 * L} textAnchor="end">{`10${sup(p)}`}</text>
      </g>)}
      {finals.map(d => <text key={`n${d.n}`} className="cs-small" x={nx(d.n)} y={aBottom + 1.3 * L} textAnchor="middle">{d.n}</text>)}
      <text className="cs-small" x={aRight} y={aBottom + 2.6 * L} textAnchor="end">N steps</text>
      <polyline className="cs-line cs-line--cmp" points={finals.map(d => `${nx(d.n)},${ly(d.euler)}`).join(' ')} />
      <polyline className="cs-line cs-line--result" points={finals.map(d => `${nx(d.n)},${ly(d.unstable)}`).join(' ')} />
      {finals.map(d => <g key={`p${d.n}`}>
        <rect className="cs-mark cs-mark--cmp" x={nx(d.n) - 3.5} y={ly(d.euler) - 3.5} width={7} height={7} />
        <circle className="cs-dot cs-dot--result" cx={nx(d.n)} cy={ly(d.unstable)} r={4} />
      </g>)}
      <text className="cs-small" x={nx(2) - 0.4 * L} y={ly(finals[1].unstable) - 1.0 * L}>two-step: (2ᴺ − 1)/N²</text>
      <text className="cs-small" x={(nx(4) + nx(8)) / 2} y={ly(Math.sqrt(finals[1].euler * finals[2].euler)) + 1.7 * L} textAnchor="middle">Euler: 1/N²</text>

      <text className="cs-small" x={bx} y={by + 1.15 * L}>errors eₙ of the run with N = 8</text>
      <line className="cs-axis" x1={bLeft} x2={bRight} y1={ey(0)} y2={ey(0)} />
      <line className="cs-axis" x1={bLeft} x2={bLeft} y1={bTop} y2={bBottom} />
      {[0, 2, 4].map(v => <text key={`v${v}`} className="cs-small" x={bLeft - 0.4 * L} y={ey(v) + 0.35 * L} textAnchor="end">{v}</text>)}
      {[0, 4, 8].map(n => <text key={`k${n}`} className="cs-small" x={ex(n)} y={bBottom + 1.3 * L} textAnchor="middle">{n}</text>)}
      <text className="cs-small" x={bRight} y={bBottom + 2.6 * L} textAnchor="end">step n</text>
      <polyline className="cs-line cs-line--mode" points={inset.map(d => `${ex(d.n)},${ey(d.growing)}`).join(' ')} />
      <line className="cs-mean cs-mean--lost" x1={ex(0)} x2={ex(8)} y1={ey(-1 / 64)} y2={ey(-1 / 64)} />
      {inset.map(d => <g key={`e${d.n}`}>
        <line className="cs-stem cs-stem--result" x1={ex(d.n)} x2={ex(d.n)} y1={ey(0)} y2={ey(d.error)} />
        <circle className="cs-dot cs-dot--result" cx={ex(d.n)} cy={ey(d.error)} r={3} />
      </g>)}
      <text className="cs-small" x={ex(8) - 0.6 * L} y={ey(inset[8].error) + 0.35 * L} textAnchor="end">e₈ = 255/64</text>
      <text className="cs-small" x={ex(0) + 0.2 * L} y={ey(3)}>growing mode 2ⁿ/64</text>
      <text className="cs-small" x={ex(0) + 0.2 * L} y={ey(3) + 1.2 * L}>(pale dotted, ×2 per step)</text>
      <text className="cs-small" x={ex(0) + 0.2 * L} y={ey(-1 / 64) + 1.25 * L}>constant mode −1/64 (grey dashed)</text>
    </FluidSvg>
  </Figure>;
}

// ---------- CS15b: transient growth ----------

export function NonnormalDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const points = nonnormalTrace(8);
  const left = 2.2 * L;
  const right = w - 0.8 * L;
  const top = 0.8 * L;
  const plotH = Math.min(14 * L, 0.5 * w);
  const bottom = top + plotH;
  const height = bottom + 3.2 * L;
  const x = n => left + 0.8 * L + n / 8 * (right - left - 1.6 * L);
  const y = v => bottom - v / 10.5 * plotH;
  const off = Math.min(0.35 * L, (x(1) - x(0)) / 5);
  const legendX = right - textWidth('cyan: second component (1/2)ⁿ', 0.94 * L);
  return <Figure id="CS15b" label="Both eigenvalues are one half, yet the first error component grows to 10 before decaying"
    caption="B has rows (1/2, 10) and (0, 1/2), so both eigenvalues are 1/2. Starting from the error (0, 1), the amber stems show the first component of Bⁿe₀: 10 after one step and again after two, then 7.5, 5, … and 0.625 after eight. The cyan stems and rings are the second component, (1/2)ⁿ, never more than 1 and so barely above the axis at this scale. Eventual decay does not rule out large early growth.">
    <FluidSvg frame={frame} height={height} label="Stem plot of the two components of the error over eight steps">
      <line className="cs-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
      <line className="cs-axis" x1={left} x2={left} y1={top} y2={bottom} />
      {[0, 5, 10].map(v => <text key={v} className="cs-small" x={left - 0.4 * L} y={y(v) + 0.35 * L} textAnchor="end">{v}</text>)}
      {points.map(p => <g key={p.n}>
        <line className="cs-stem cs-stem--result" x1={x(p.n) - off} x2={x(p.n) - off} y1={bottom} y2={y(p.first)} /><circle className="cs-dot cs-dot--result" cx={x(p.n) - off} cy={y(p.first)} r={3.2} />
        <line className="cs-stem cs-stem--cmp" x1={x(p.n) + off} x2={x(p.n) + off} y1={bottom} y2={y(p.second)} /><circle className="cs-dot cs-dot--cmp" cx={x(p.n) + off} cy={y(p.second)} r={2.6} />
        <text className="cs-small" x={x(p.n)} y={bottom + 1.3 * L} textAnchor="middle">{p.n}</text>
      </g>)}
      <text className="cs-small" x={right} y={bottom + 2.6 * L} textAnchor="end">step n</text>
      <text className="cs-small" x={legendX} y={y(10) + 0.35 * L}>amber: first component</text>
      <text className="cs-small" x={legendX} y={y(10) + 1.6 * L}>cyan: second component (1/2)ⁿ</text>
    </FluidSvg>
  </Figure>;
}

// ---------- CS16: defect and residual ----------

export function DefectResidualDrawing() {
  const frame = useFluid();
  const { w, L } = frame;
  const X = f => f * w;
  const Y = f => f * L;
  const u = [X(0.08), Y(2.6)];
  const xh = [X(0.08), Y(8.2)];
  const au = [X(0.66), Y(3.8)];
  const ax = [X(0.66), Y(7)];
  const b = [X(0.9), Y(5.4)];
  const height = Y(10.4);
  return <Figure id="CS16" label="Two discrete equations: the exact solution misses the discrete equation by τ, the computed one by r"
    caption="The discrete operator Aₕ sends each vector to a right-hand side. The sampled exact solution uₕ misses bₕ by its consistency defect τₕ; the computed x̂ₕ misses it by its residual rₕ. Their difference satisfies Aₕ(x̂ₕ − uₕ) = τₕ − rₕ, so a bound on Aₕ⁻¹ turns the two small misses into a bound on the error.">
    <FluidSvg frame={frame} height={height} label="Two vectors mapped to two right-hand sides near b">
      <circle className="cs-dot cs-dot--ref" cx={u[0]} cy={u[1]} r={5} /><text className="cs-small" x={u[0] - 4} y={u[1] - 1.1 * L}>uₕ (sampled exact)</text>
      <circle className="cs-dot cs-dot--result" cx={xh[0]} cy={xh[1]} r={5} /><text className="cs-small" x={xh[0] - 4} y={xh[1] + 1.6 * L}>x̂ₕ (computed)</text>
      <line className="cs-link cs-link--arith" x1={u[0] + 7} x2={au[0] - 6} y1={u[1]} y2={au[1]} markerEnd="url(#cs-arrow)" />
      <line className="cs-link cs-link--arith" x1={xh[0] + 7} x2={ax[0] - 6} y1={xh[1]} y2={ax[1]} markerEnd="url(#cs-arrow)" />
      <text className="cs-small" x={(u[0] + au[0]) / 2} y={(u[1] + xh[1]) / 2 + 0.35 * L} textAnchor="middle">Aₕ</text>
      <circle className="cs-dot cs-dot--ref" cx={b[0]} cy={b[1]} r={5} /><text className="cs-small" x={b[0]} y={b[1] + 1.7 * L} textAnchor="middle">bₕ</text>
      <circle className="cs-dot cs-dot--ref" cx={au[0]} cy={au[1]} r={3.2} /><text className="cs-small" x={au[0]} y={au[1] - 0.9 * L} textAnchor="middle">Aₕuₕ</text>
      <circle className="cs-dot cs-dot--result" cx={ax[0]} cy={ax[1]} r={3.2} /><text className="cs-small" x={ax[0]} y={ax[1] + 1.6 * L} textAnchor="middle">Aₕx̂ₕ</text>
      <line className="cs-residual" x1={au[0] + 5} x2={b[0] - 6} y1={au[1]} y2={b[1] - 2} /><text className="cs-small" x={(au[0] + b[0]) / 2} y={(au[1] + b[1]) / 2 - 0.8 * L} textAnchor="middle">τₕ</text>
      <line className="cs-residual" x1={ax[0] + 5} x2={b[0] - 6} y1={ax[1]} y2={b[1] + 2} /><text className="cs-small" x={(ax[0] + b[0]) / 2} y={(ax[1] + b[1]) / 2 + 1.5 * L} textAnchor="middle">rₕ</text>
    </FluidSvg>
  </Figure>;
}
