import { flowNumber } from './LessonFlow.jsx';
import {
  toyCancellationTrace, binaryDigits, logSumExp, varianceComparison, storedSquares, measurementState,
  backwardState, formatTable, limitedToyValues, limitedToy, summationGrowth, trainingFixtures,
  nonnormalTrace,
} from '../../data/conditioning-reading-models.js';
import './conditioning-reading.css';

// Static drawings for Conditioning, Stability & Numerical Analysis. Colour roles follow the
// mathematics visual vocabulary: amber = selected/computed result, pale neutral = exact or
// reference object, cyan dashed = comparison/perturbed object, grey hatching = lost bits.
// Error links are told apart by dash pattern and label, never by hue alone.

export const fmt = (value, digits = 6) => flowNumber(value, digits);
const sup = power => String(power).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
export const pow2 = power => `2${sup(power)}`;

export function Figure({ id, label, children, caption, wide = false }) {
  return <figure className={`cs-figure${wide ? ' cs-figure--wide' : ''}`} data-mechanism={id} aria-label={label}>
    <div className="cs-panels">{children}</div>
    {caption && <figcaption className="cs-caption">{caption}</figcaption>}
  </figure>;
}

// The drawn width follows the viewBox width (360 units ≈ 26rem), so a narrow panel keeps
// the same text size as a full-width one instead of being scaled up.
export function Svg({ width = 360, height = 220, label, children, className = '' }) {
  return <svg className={`cs-svg ${className}`.trim()} style={{ width: `min(100%, ${(width / 360) * 26}rem)` }} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}><title>{label}</title>
    <defs>
      <pattern id="cs-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" className="cs-hatch-line" /></pattern>
      <marker id="cs-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="cs-arrowhead" /></marker>
      <marker id="cs-arrow-result" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="cs-arrowhead cs-arrowhead--result" /></marker>
      <marker id="cs-arrow-cmp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="cs-arrowhead cs-arrowhead--cmp" /></marker>
    </defs>
    {children}
  </svg>;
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
  ['arith', 'arithmetic error', 'cs-link--arith'],
];

// Nodes run down the left; link labels (or, in the repair map, the repairs) sit beside each
// arrow; comparison arcs run down the right edge so no label crosses a node.
export function ErrorChain({ backward = false, repairs = null, label }) {
  const rowH = 56;
  const top = 14;
  const legendY = top + rowH * (chainNodes.length - 1) + 48;
  const height = repairs ? legendY - 14 : legendY + 12;
  const y = i => top + i * rowH;
  const nodeRight = 214;
  return <Svg width={360} height={height} label={label}>
    {chainLinks.map(([key, text, cls], i) => <g key={key}>
      <line className={`cs-link ${cls}`} x1={100} x2={100} y1={y(i) + 20} y2={y(i + 1) - 6} markerEnd="url(#cs-arrow)" />
      <text className={repairs ? 'cs-repair' : 'cs-link-label'} x={110} y={y(i) + rowH / 2 + 12}>{repairs ? repairs[i] : text}</text>
    </g>)}
    {chainNodes.map(([key, text], i) => <g key={key} className={key === 'computed' ? 'cs-node cs-node--result' : 'cs-node'}>
      <rect x={4} y={y(i)} width={nodeRight - 4} height={22} rx={4} />
      <text x={(4 + nodeRight) / 2} y={y(i) + 15} textAnchor="middle">{text}</text>
    </g>)}
    {!repairs && <>
      <path className="cs-arc cs-arc--forward" d={`M${nodeRight + 2},${y(4) + 11} C 280,${y(4) + 11} 280,${y(3) + 11} ${nodeRight + 4},${y(3) + 11}`} markerEnd="url(#cs-arrow-cmp)" />
      <line className="cs-arc cs-arc--forward" x1={8} x2={34} y1={legendY - 4} y2={legendY - 4} />
      <text className="cs-arc-label" x={40} y={legendY}>forward error</text>
    </>}
    {backward && <>
      <path className="cs-arc cs-arc--backward" d={`M${nodeRight + 2},${y(4) + 16} C 354,${y(4) + 16} 354,${y(2) + 11} ${nodeRight + 4},${y(2) + 11}`} markerEnd="url(#cs-arrow-result)" />
      <line className="cs-arc cs-arc--backward" x1={150} x2={176} y1={legendY - 4} y2={legendY - 4} />
      <text className="cs-arc-label cs-arc-label--result" x={182} y={legendY}>backward error</text>
    </>}
  </Svg>;
}

export function ErrorChainDrawing() {
  return <Figure id="CS01" label="Five stages from a target in the world to a computed answer, with the error each link can add"
    caption="Read from top to bottom. Each arrow is a link where an error can enter, told apart by its line pattern: long dashes for the model, dots for data and representation, a solid line for arithmetic. Solving the stored problem exactly adds nothing; that answer is the reference. The dashed cyan arc compares the computed answer with that reference: the forward error.">
    <ErrorChain label="Chain: target, intended data, stored data, exact answer of the stored problem, computed answer" />
  </Figure>;
}

export function BackwardChainDrawing() {
  return <Figure id="CS01b" label="The same chain with the backward-error arc added"
    caption="The new amber arc runs from the computed answer back up to the data: it asks how far the stored data would have to move for x̂ to be an exact answer. Forward error compares answers; backward error compares data.">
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
  const values = limitedToyValues();
  const width = 360;
  const left = 20;
  const right = 22;
  const x = v => left + (Math.log2(v) + 5) / (Math.log2(limitedToy.max) + 5.15) * (width - left - right);
  const half = v => {
    const exponent = Math.max(Math.floor(Math.log2(v)), limitedToy.minExponent);
    return 2 ** (exponent - 3) / 2 / v;
  };
  // Logarithmic heights from 1/64 (baseline) to 1/2, so normal binades and subnormals both fit.
  const logHeight = h => (Math.log2(h) + 6) / 5 * 72;
  const barY = v => 170 - logHeight(half(v));
  const uY = 170 - logHeight(1 / 16);
  return <Figure id="CS03" label="A toy format with four significant bits and exponents −2 to 1: stored values, the subnormal range and the relative half-gap"
    caption={`Top: every stored value of a four-bit format whose exponents run from −2 to 1, on a logarithmic axis. Below ${'1/4'} the gap stops shrinking (subnormal values, hatched region); above 15/4 there is nothing left (overflow wall). Bottom: the largest relative rounding error at each stored value, half a gap divided by the value, with bar heights on a logarithmic scale from 1/64 to 1/2. Inside each normal binade it wobbles between u/2 and u, with u = 1/16 here; among subnormals it grows, reaching 1/2 at the smallest subnormal, 1/32.`}>
    <Svg width={width} height={200} label="Stored values on a log axis and their relative half-gaps">
      <rect className="cs-lost-fill" x={x(1 / 32) - 4} y={24} width={x(1 / 4) - x(1 / 32) + 2} height={40} />
      <line className="cs-axis" x1={left} x2={width - right} y1={50} y2={50} />
      {values.map(v => <line key={v} className={v < 1 / 4 ? 'cs-tick cs-tick--sub' : 'cs-tick'} x1={x(v)} x2={x(v)} y1={42} y2={58} />)}
      <line className="cs-wall" x1={x(15 / 4) + 6} x2={x(15 / 4) + 6} y1={20} y2={70} />
      <text className="cs-small" x={x(15 / 4) + 3} y={16} textAnchor="end">overflow wall</text>
      <text className="cs-small" x={x(1 / 32)} y={16}>subnormal</text>
      {[[1 / 32, '1/32'], [1 / 4, '1/4'], [1, '1'], [2, '2'], [15 / 4, '15/4']].map(([v, t]) => <text key={t} className="cs-small" x={x(v)} y={78} textAnchor="middle">{t}</text>)}
      <line className="cs-axis" x1={left} x2={width - right} y1={170} y2={170} />
      <line className="cs-guide" x1={left} x2={width - right} y1={uY} y2={uY} />
      <text className="cs-small" x={width - right} y={uY - 4} textAnchor="end">u = 1/16</text>
      {values.map(v => <line key={`h${v}`} className={v < 1 / 4 ? 'cs-stem cs-stem--sub' : 'cs-stem'} x1={x(v)} x2={x(v)} y1={170} y2={barY(v)} />)}
      <text className="cs-small" x={left} y={192}>relative half-gap at each stored value (log scale)</text>
    </Svg>
  </Figure>;
}

// ---------- CS04: bit fields of the formats an ML run uses ----------

// Largest finite value with two significant digits once it needs an exponent.
const compactMax = max => (max >= 1e6 ? `${max.toExponential(1).split('e+')[0]}×10${sup(max.toExponential(1).split('e+')[1])}` : fmt(max));

export function FormatAnatomyDrawing() {
  const rows = formatTable;
  const unit = 4.6;
  return <Figure id="CS04" wide label="Sign, exponent and fraction bits of float64, float32, bfloat16, float16 and the two float8 formats"
    caption="Each bar is one stored number, its segments drawn in proportion to their bit counts: sign (pale), exponent (cyan, sets the range), fraction (amber, sets the precision); the numbers give exponent + fraction bits, and the significand has one more bit than the fraction because its leading 1 is implied. bfloat16 keeps float32's eight exponent bits and gives up fraction bits; float16 does the opposite. The table gives the consequences. Out of range, float8 E5M2 overflows to infinity like the IEEE formats, while E4M3 has no infinity and gives NaN.">
    <Svg width={360} height={22 + rows.length * 34} label="Bit-field bars for six formats">
      {rows.map((row, i) => {
        const y = 14 + i * 34;
        const total = row.sign + row.exponent + row.fraction;
        const scale = Math.min(unit, 200 / total);
        let cursor = 96;
        const block = (count, cls) => { const start = cursor; cursor += count * scale; return <rect className={cls} x={start} y={y} width={count * scale} height={14} />; };
        return <g key={row.name}>
          <text className="cs-small" x={90} y={y + 11} textAnchor="end">{row.name}</text>
          {block(row.sign, 'cs-bits cs-bits--sign')}
          {block(row.exponent, 'cs-bits cs-bits--exponent')}
          {block(row.fraction, 'cs-bits cs-bits--fraction')}
          <text className="cs-small" x={cursor + 4} y={y + 11}>{`${row.exponent}+${row.fraction}`}</text>
        </g>;
      })}
    </Svg>
    <div className="cs-table-scroll" tabIndex={0} role="region" aria-label="Format constants">
      <table className="cs-table">
        <thead><tr><th>format</th><th>gap(1) = finfo.eps</th><th>largest</th><th>smallest normal</th><th>eᶻ overflows above</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.name}><td>{row.name}</td><td>{pow2(Math.log2(row.gap))}</td><td>{compactMax(row.max)}</td><td>{pow2(Math.log2(row.minNormal))}</td><td>{fmt(row.expOverflow, 2)}</td></tr>)}</tbody>
      </table>
    </div>
  </Figure>;
}

// ---------- CS05a: cancellation, bit by bit ----------

// cells: [{ bit, kind }], kind ∈ kept | lost | changed | result. Position 0 is the units bit;
// a dot is drawn after it.
function BitRow({ y, label, cells }) {
  const cx = i => 126 + i * 26 + (i > 0 ? 8 : 0);
  return <g>
    <text className="cs-small" x={118} y={y + 14} textAnchor="end">{label}</text>
    {cells.map(({ bit, kind }, i) => <g key={i}>
      <rect className={`cs-bit cs-bit--${kind}`} x={cx(i)} y={y} width={22} height={20} />
      {bit !== '' && <text className="cs-bit-text" x={cx(i) + 11} y={y + 14} textAnchor="middle">{bit}</text>}
    </g>)}
    <circle className="cs-point" cx={cx(1) - 5} cy={y + 17} r={1.8} />
  </g>;
}

const asCells = (digits, kinds) => digits.replace('.', '').split('').map((bit, i) => ({ bit, kind: kinds[i] || 'kept' }));

export function BitCancellationDrawing() {
  const t = toyCancellationTrace(3 / 32);
  const exact = binaryDigits(t.exactOnePlus, 5); // 1.00011
  const stored = binaryDigits(t.storedOnePlus, 3); // 1.001
  const root = binaryDigits(t.storedRoot, 3); // 1.000
  return <Figure id="CS05a" label="Cancellation traced bit by bit in the four-bit toy format for x = 3/32"
    caption={`The four-bit format from section 2 (no exponent limits), one box per bit. Row 1: 1 + x = 1 + 3/32 needs six bits. Row 2: only four are kept; the hatched positions are dropped and rounding to nearest carries into the last kept bit (amber outline), so the stored value is ${fmt(t.storedOnePlus)}. Row 3: √${fmt(t.storedOnePlus)} = ${fmt(t.exactRoot, 4)} rounds again, to ${fmt(t.storedRoot)}. Row 4: subtracting 1 cancels every bit and returns 0. The subtraction itself was exact; the information was lost in rows 2 and 3. The exact f(3/32) is ${fmt(t.exact, 6)}; the rationalized path keeps x and returns ${fmt(t.rationalized, 6)} = 3/64.`}>
    <Svg width={360} height={128} label="Four rows of aligned binary digits">
      <BitRow y={4} label="1 + x exact" cells={asCells(exact, [])} />
      <BitRow y={36} label="stored 1 + x" cells={[...asCells(stored, ['kept', 'kept', 'kept', 'changed']), { bit: '', kind: 'lost' }, { bit: '', kind: 'lost' }]} />
      <BitRow y={68} label="stored √(1 + x)" cells={[...asCells(root, []), { bit: '', kind: 'lost' }, { bit: '', kind: 'lost' }]} />
      <BitRow y={100} label="√(1 + x) − 1" cells={asCells('0.000', ['result', 'result', 'result', 'result'])} />
    </Svg>
  </Figure>;
}

// ---------- CS06: shift by the maximum ----------

export function ShiftDrawing() {
  const state = logSumExp([1000, 999, 998]);
  const width = 360;
  // Top axis is broken: the wall at 709.78 is drawn at the left, the logits on a zoomed scale.
  const wallX = 64;
  const x1 = v => 130 + (v - 994) / 8 * 200;
  const x2 = v => 30 + (v + 4) / 16 * 300;
  return <Figure id="CS06" label="Logits before and after subtracting their maximum, with the exponential overflow walls"
    caption={`Top: z = (1000, 999, 998). In binary64, eᶻ overflows for z above ${fmt(709.7827, 2)}, so every unshifted exponential is infinite and the naive softmax is NaN. Bottom: subtracting m = 1000 moves every exponent to 0 or below, under every wall (float16's is at ${fmt(11.0899, 2)}). Nothing about the answer changes: log-sum-exp = m + log s = ${fmt(state.value, 10)}, with s = ${fmt(state.s, 6)}.`}>
    <Svg width={width} height={150} label="Two number lines: unshifted logits past the overflow wall, shifted logits at or below zero">
      <rect className="cs-lost-fill" x={wallX} y={36} width={340 - wallX} height={20} />
      <line className="cs-axis" x1={20} x2={96} y1={46} y2={46} />
      <line className="cs-axis" x1={108} x2={340} y1={46} y2={46} />
      <path className="cs-break" d="M96,40 l4,12 M104,40 l4,12" />
      <line className="cs-wall" x1={wallX} x2={wallX} y1={20} y2={62} />
      <text className="cs-small" x={wallX + 6} y={22}>float64 wall 709.78</text>
      <text className="cs-small" x={340} y={22} textAnchor="end">beyond it eᶻ = inf</text>
      {[998, 999, 1000].map(v => <circle key={v} className="cs-dot cs-dot--cmp" cx={x1(v)} cy={46} r={4.5} />)}
      <text className="cs-small" x={x1(999)} y={74} textAnchor="middle">z = 998, 999, 1000</text>
      <line className="cs-axis" x1={30} x2={330} y1={112} y2={112} />
      <line className="cs-wall" x1={x2(11.09)} x2={x2(11.09)} y1={88} y2={126} />
      <text className="cs-small" x={x2(11.09) - 4} y={140} textAnchor="end">float16 wall 11.09</text>
      {[-2, -1, 0].map(v => <circle key={v} className="cs-dot cs-dot--result" cx={x2(v)} cy={112} r={4} />)}
      <line className="cs-guide" x1={x2(0)} x2={x2(0)} y1={104} y2={120} />
      <text className="cs-small" x={x2(-1)} y={138} textAnchor="middle">z − m = −2, −1, 0</text>
    </Svg>
  </Figure>;
}

// ---------- CS07: one-pass variance ----------

export function VarianceDrawing() {
  const state = varianceComparison();
  const squares = storedSquares();
  const deviations = [4, 7, 13, 16];
  const y = v => 150 - v * 6.5;
  // Second strip: each square on the binary64 grid near 10¹⁸ (gap 128), centred on the stored value.
  const gridX = offset => 196 + offset * 0.4;
  const rowY = i => 30 + i * 30;
  return <Figure id="CS07" label="Four values just above one billion: a shared offset and small deviations, and each square rounded to the binary64 grid"
    caption={`Top: each value is 10⁹ plus a small part (4, 7, 13, 16); the hatched block is the shared 10⁹, drawn broken because it is 10⁸ times taller. The variance only depends on the small parts around their mean 10 (dashed). Bottom: the one-pass formula squares the whole value first. Near 10¹⁸ the float64 gap is ${state.squareGap}, so each exact square (pale ring) is stored at the nearest grid point (amber dot, grid ticks ${state.squareGap} apart), off by ${squares.map(s => fmt(s.offset)).join(', ')}: the low bits that carried the deviations are already gone before any summing. The large sums then round again, and the left-to-right loop returns ${fmt(state.onePass, 6)}. Centring first (two-pass) or Welford's running update returns ${fmt(state.twoPass)}, the exact sample variance.`}>
    <Svg width={360} height={176} label="Bars with a hatched shared offset and pale deviations">
      {deviations.map((d, i) => {
        const x = 40 + i * 74;
        return <g key={d}>
          <rect className="cs-lost-fill" x={x} y={150} width={44} height={18} />
          <path className="cs-break" d={`M${x - 3},156 l50,-6 M${x - 3},162 l50,-6`} />
          <rect className="cs-bar cs-bar--ref" x={x} y={y(d)} width={44} height={150 - y(d)} />
          <text className="cs-small" x={x + 22} y={y(d) - 5} textAnchor="middle">{`10⁹ + ${d}`}</text>
        </g>;
      })}
      <line className="cs-mean" x1={30} x2={340} y1={y(10)} y2={y(10)} />
      <text className="cs-small" x={34} y={y(10) - 5}>mean 10⁹ + 10</text>
    </Svg>
    <Svg width={360} height={30 + squares.length * 30} label="Each exact square and its stored binary64 value on a grid with gap 128">
      <text className="cs-small" x={gridX(-128)} y={12} textAnchor="middle">−128</text>
      <text className="cs-small" x={gridX(0)} y={12} textAnchor="middle">stored</text>
      <text className="cs-small" x={gridX(128)} y={12} textAnchor="middle">+128</text>
      {squares.map((s, i) => <g key={s.deviation}>
        <text className="cs-small" x={118} y={rowY(i) + 4} textAnchor="end">{`(10⁹ + ${s.deviation})²`}</text>
        <line className="cs-axis" x1={gridX(-160)} x2={gridX(160)} y1={rowY(i)} y2={rowY(i)} />
        {[-128, 0, 128].map(t => <line key={t} className="cs-tick" x1={gridX(t)} x2={gridX(t)} y1={rowY(i) - 6} y2={rowY(i) + 6} />)}
        <circle className="cs-dot cs-dot--ring" cx={gridX(-s.offset)} cy={rowY(i)} r={5} />
        <circle className="cs-dot cs-dot--result" cx={gridX(0)} cy={rowY(i)} r={3.2} />
        <text className="cs-small" x={gridX(160) + 8} y={rowY(i) + 4}>{s.offset === 0 ? 'exact' : `off by ${fmt(s.offset)}`}</text>
      </g>)}
    </Svg>
    <div className="cs-table-scroll" tabIndex={0} role="region" aria-label="Welford running update">
      <table className="cs-table">
        <thead><tr><th>Welford step k</th><th>running mean − 10⁹</th><th>M₂</th></tr></thead>
        <tbody>{state.welford.map(row => <tr key={row.step}><td>{row.step}</td><td>{fmt(row.mean - 1e9)}</td><td>{fmt(row.m2)}</td></tr>)}</tbody>
      </table>
    </div>
  </Figure>;
}

// ---------- CS09: what κ bounds ----------

export function AmplificationDrawing() {
  const epsilon = 1 / 16;
  const beta = 1 / 256;
  const inverse = ([u, v]) => [((1 + epsilon) * u - v) / epsilon, (-u + v) / epsilon];
  const corners = [[beta, beta], [-beta, beta], [-beta, -beta], [beta, -beta]];
  const image = corners.map(inverse);
  const sIn = v => 90 + v / beta * 60;
  const sOut = v => 90 + v / (33 / 256) * 60;
  const actual = inverse([0, beta]);
  const worst = inverse([-beta, beta]);
  return <Figure id="CS09" label="A square of reading changes mapped by the inverse matrix to a long parallelogram of amount changes" wide
    caption={`Left: every reading change with |Δb₁|, |Δb₂| ≤ 1/256 (pale square). Right: the amount changes Δx = A⁻¹Δb they cause for ε = 1/16, drawn to a scale 33 times smaller. The square becomes a thin parallelogram whose corners reach 33/256 from the centre in the infinity norm. The amber point is our change (0, 1/256) → (${fmt(actual[0], 4)}, ${fmt(actual[1], 4)}), relative change 1/16. The cyan corner (−1/256, 1/256) is where the bound κ∞·‖Δb‖∞/‖b‖∞ = 33/256 is attained.`}>
    <Svg width={180} height={180} label="Square of reading changes">
      <line className="cs-axis" x1={20} x2={160} y1={90} y2={90} /><line className="cs-axis" x1={90} x2={90} y1={20} y2={160} />
      <polygon className="cs-region cs-region--ref" points={corners.map(([u, v]) => `${sIn(u)},${180 - sIn(v)}`).join(' ')} />
      <circle className="cs-dot cs-dot--result" cx={sIn(0)} cy={180 - sIn(beta)} r={4} />
      <circle className="cs-dot cs-dot--cmp" cx={sIn(-beta)} cy={180 - sIn(beta)} r={4} />
      <text className="cs-small" x={162} y={86} textAnchor="end">Δb₁</text><text className="cs-small" x={95} y={26}>Δb₂</text>
    </Svg>
    <Svg width={180} height={180} label="Parallelogram of amount changes">
      <line className="cs-axis" x1={14} x2={166} y1={90} y2={90} /><line className="cs-axis" x1={90} x2={90} y1={14} y2={166} />
      <polygon className="cs-region cs-region--ref" points={image.map(([u, v]) => `${sOut(u)},${180 - sOut(v)}`).join(' ')} />
      <circle className="cs-dot cs-dot--result" cx={sOut(actual[0])} cy={180 - sOut(actual[1])} r={4} />
      <circle className="cs-dot cs-dot--cmp" cx={sOut(worst[0])} cy={180 - sOut(worst[1])} r={4} />
      <text className="cs-small" x={164} y={86} textAnchor="end">Δx₁</text><text className="cs-small" x={95} y={22}>Δx₂</text>
    </Svg>
  </Figure>;
}

// ---------- CS10: two backward-error witnesses side by side ----------

export function MatrixCells({ x0, title, cells, rhs }) {
  const cell = (value, cls, x, y, key) => <g key={key}><rect className={`cs-cell ${cls}`} x={x} y={y} width={58} height={30} /><text className="cs-cell-text" x={x + 29} y={y + 19} textAnchor="middle">{value}</text></g>;
  return <g>
    <text className="cs-small" x={x0} y={14}>{title}</text>
    {cells.map((row, i) => row.map(([value, cls], j) => cell(value, cls, x0 + j * 62, 24 + i * 34, `a${i}${j}`)))}
    <line className="cs-axis" x1={x0 + 126} x2={x0 + 126} y1={24} y2={88} />
    {rhs.map(([value, cls], i) => cell(value, cls, x0 + 132, 24 + i * 34, `b${i}`))}
  </g>;
}

export function WitnessDrawing() {
  const state = backwardState(1e-6);
  return <Figure id="CS10" wide label="The same answer x̂ = (1, 0) explained by two different nearby problems"
    caption={<>Both panels show [A | b] after the smallest change that makes x̂ = (1, 0) an exact solution. Left, normwise (any entry may change by up to η·‖A‖∞): the zero entry A₂₁ becomes 5×10⁻⁷ and b₂ drops by 5×10⁻⁷, so η = {state.normwise === 5e-7 ? '5×10⁻⁷' : String(state.normwise)}. Right, componentwise (each entry by at most η times its own size, so zeros are locked, shown hatched): the only way is to change b₂ from 10⁻⁶ to 0, a 100% change, so η<sub>c</sub> = {fmt(state.componentwise)}. Changed entries are amber.</>}>
    <Svg width={220} height={100} label="Normwise witness">
      <MatrixCells x0={6} title="normwise witness" cells={[[['1', 'cs-cell--ref'], ['0', 'cs-cell--ref']], [['5×10⁻⁷', 'cs-cell--result'], ['10⁻⁶', 'cs-cell--ref']]]} rhs={[['1', 'cs-cell--ref'], ['5×10⁻⁷', 'cs-cell--result']]} />
    </Svg>
    <Svg width={220} height={100} label="Componentwise witness">
      <MatrixCells x0={6} title="componentwise witness" cells={[[['1', 'cs-cell--ref'], ['0', 'cs-cell--locked']], [['0', 'cs-cell--locked'], ['10⁻⁶', 'cs-cell--ref']]]} rhs={[['1', 'cs-cell--ref'], ['0', 'cs-cell--result']]} />
    </Svg>
  </Figure>;
}

// ---------- CS12: worst case, probabilistic bound and what happened ----------

export function GrowthDrawing() {
  const g = summationGrowth;
  const rows = [
    ['deterministic bound (n−1)u', g.deterministic, 'cs-bar--ref'],
    ['probabilistic bound, 99%', g.probabilistic99, 'cs-bar--cmp'],
    ['observed, naive float32 loop', g.observedNaive, 'cs-bar--result'],
    ['observed, NumPy pairwise sum', g.observedPairwise, 'cs-bar--result'],
  ];
  // Bars start at 10⁻⁹ on a log axis; each label sits above its bar.
  const x = v => 16 + (Math.log10(v) + 9) / 8 * 320;
  const rowY = i => 14 + i * 38;
  return <Figure id="CS12" label="Relative error of a million-term float32 sum: two bounds and two observed values on a log scale"
    caption="A million uniform random numbers (seed 20261018) summed in float32, relative error against an exact sum. The deterministic bound covers every possible input and order. The probabilistic bound of Higham and Mary holds with probability at least 99% under their model, in which the rounding errors are independent random variables of mean zero. The naive loop's actual error is about 21 units of u, far below both; pairwise summation is smaller again. Logarithmic axis: each grid line is a factor of 100.">
    <Svg width={360} height={186} label="Four bars on a logarithmic axis">
      {[-8, -6, -4, -2].map(p => <g key={p}><line className="cs-guide" x1={x(10 ** p)} x2={x(10 ** p)} y1={4} y2={160} /><text className="cs-small" x={x(10 ** p)} y={176} textAnchor="middle">{`10${sup(p)}`}</text></g>)}
      {rows.map(([text, value, cls], i) => <g key={text}>
        <text className="cs-small" x={16} y={rowY(i) + 8}>{text}</text>
        <rect className={`cs-bar ${cls}`} x={16} y={rowY(i) + 13} width={Math.max(2, x(value) - 16)} height={14} />
      </g>)}
    </Svg>
  </Figure>;
}

// ---------- CS14 / CS14a: precision roles in a training step ----------

function FlowNode({ x, y, w = 150, text, cls = '' }) {
  return <g className={`cs-node ${cls}`.trim()}><rect x={x} y={y} width={w} height={24} rx={4} /><text x={x + w / 2} y={y + 16} textAnchor="middle">{text}</text></g>;
}

export function TrainingStepDrawing() {
  const nodes = [
    ['master weights', 'float32'],
    ['forward pass', 'float16'],
    ['loss × 2ᵏ', 'float32'],
    ['backward pass', 'float16'],
    ['gradients ÷ 2ᵏ', 'float32'],
    ['optimizer, ε kept', 'float32'],
  ];
  return <Figure id="CS14" label="One mixed-precision training step with the dtype that stores each quantity"
    caption="The recipe of Micikevicius et al. (2018): a float32 master copy of the weights receives every update, and a float16 copy of it is used for the expensive forward and backward computations, whose dot products and large sums still accumulate in float32. PyTorch's mixed-precision tools follow the same division and also keep the optimizer state in float32. The loss is multiplied by a power of two before the backward pass so that small gradients stay inside float16's normal range, and divided by it again in float32. The curved arrow returns the update to the float32 weights.">
    <Svg width={360} height={nodes.length * 40 + 14} label="Dataflow of a training step">
      {nodes.map(([text, dtype], i) => <g key={text}>
        <FlowNode x={20} y={8 + i * 40} text={text} cls={dtype === 'float16' ? 'cs-node--half' : ''} />
        <text className="cs-small" x={180} y={24 + i * 40}>{dtype}</text>
        {i < nodes.length - 1 && <line className="cs-link cs-link--arith" x1={95} x2={95} y1={32 + i * 40} y2={46 + i * 40} markerEnd="url(#cs-arrow)" />}
      </g>)}
      <path className="cs-link cs-link--arith" d={`M232,${8 + 5 * 40 + 12} C 330,${8 + 5 * 40 + 12} 330,20 232,20`} markerEnd="url(#cs-arrow)" />
      <text className="cs-small" x={312} y={124}>update</text>
    </Svg>
  </Figure>;
}

export function HalfAdamDrawing() {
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
  // Log axis from 10⁻¹² to 10⁻²: float16 stores 0 left of 2⁻²⁵, subnormals up to 2⁻¹⁴.
  const axisX = v => 158 + (Math.log10(v) + 12) / 10 * 190;
  const quantities = [
    ['gradient g', 1e-4],
    ['v = (1 − 0.999)·g²', f.secondMoment],
    ['v̂ = v / (1 − 0.999)', 1e-8],
    ['stabilizer ε', f.adamEpsilon],
  ];
  const zeroEdge = axisX(2 ** -25);
  const normalEdge = axisX(2 ** -14);
  const rowY = i => 40 + i * 28;
  return <Figure id="CS14a" label="One Adam step when parameters and optimizer state are float16"
    caption={`What goes wrong if the optimizer itself runs in float16 (for example after model.half()). Each row places one quantity of the first Adam step on a logarithmic axis. Everything left of 2⁻²⁵ ≈ 2.98×10⁻⁸, half of float16's smallest subnormal, is stored as 0 (hatched); between there and 2⁻¹⁴ only subnormal values with fewer bits exist. The gradient 10⁻⁴ survives (amber), but the second-moment estimate v = 10⁻¹¹, its bias-corrected v̂ = 10⁻⁸ and the stabilizer ε = 10⁻⁸ all fall in the hatched region (grey rings) and become 0. The step m̂/(√v̂ + ε) then divides by zero: in PyTorch 2.6 one step makes the weight −inf for a gradient of 10⁻⁴ and NaN (0/0) for a zero gradient. In float32 the ratio is about 1, and with learning rate 10⁻³ the weight moves from 1 to 0.999000072.`}>
    <Svg width={360} height={172} label="Four Adam quantities on a log axis with float16's zero and subnormal regions">
      <rect className="cs-lost-fill" x={axisX(1e-12)} y={26} width={zeroEdge - axisX(1e-12)} height={112} />
      <line className="cs-wall" x1={zeroEdge} x2={zeroEdge} y1={20} y2={140} />
      <line className="cs-guide" x1={normalEdge} x2={normalEdge} y1={20} y2={140} />
      <text className="cs-small" x={zeroEdge - 4} y={14} textAnchor="end">stored as 0</text>
      <text className="cs-small" x={zeroEdge + 4} y={14}>subnormal</text>
      {quantities.map(([text, value], i) => {
        const lost = value < 2 ** -25;
        return <g key={text}>
          <text className="cs-small" x={150} y={rowY(i) + 4} textAnchor="end">{text}</text>
          <line className="cs-axis" x1={axisX(1e-12)} x2={axisX(1e-2)} y1={rowY(i)} y2={rowY(i)} />
          <circle className={lost ? 'cs-dot cs-dot--lost' : 'cs-dot cs-dot--result'} cx={axisX(value)} cy={rowY(i)} r={4.5} />
        </g>;
      })}
      {[[1e-12, '10⁻¹²'], [1e-8, '10⁻⁸'], [1e-4, '10⁻⁴']].map(([v, t]) => <text key={t} className="cs-small" x={axisX(v)} y={160} textAnchor="middle">{t}</text>)}
    </Svg>
    <div className="cs-table-scroll" tabIndex={0} role="region" aria-label="Stored values in float32 and float16">
      <table className="cs-table">
        <thead><tr><th>quantity</th><th>float32</th><th>float16</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row[0]}><td>{row[0]}</td><td>{row[1]}</td><td className={row[2] === row[1] ? '' : 'cs-td-lost'}>{row[2]}</td></tr>)}</tbody>
      </table>
    </div>
  </Figure>;
}

// ---------- CS15b: transient growth ----------

export function NonnormalDrawing() {
  const points = nonnormalTrace(8);
  const x = n => 40 + n * 36;
  const y = v => 130 - v * 10;
  return <Figure id="CS15b" label="Both eigenvalues are one half, yet the first error component grows to 10 before decaying"
    caption="B has rows (1/2, 10) and (0, 1/2), so both eigenvalues are 1/2. Starting from the error (0, 1), the amber stems show the first component of Bⁿe₀: 10 after one step and again after two, then 7.5, 5, … and 0.625 after eight. The cyan stems and rings are the second component, (1/2)ⁿ, never more than 1 and so barely above the axis at this scale. Eventual decay does not rule out large early growth.">
    <Svg width={360} height={150} label="Stem plot of the two components of the error over eight steps">
      <line className="cs-axis" x1={30} x2={340} y1={130} y2={130} />
      <line className="cs-axis" x1={30} x2={30} y1={20} y2={130} />
      {[0, 5, 10].map(v => <text key={v} className="cs-small" x={24} y={y(v) + 4} textAnchor="end">{v}</text>)}
      {points.map(p => <g key={p.n}>
        <line className="cs-stem cs-stem--result" x1={x(p.n) - 4} x2={x(p.n) - 4} y1={130} y2={y(p.first)} /><circle className="cs-dot cs-dot--result" cx={x(p.n) - 4} cy={y(p.first)} r={3} />
        <line className="cs-stem cs-stem--cmp" x1={x(p.n) + 4} x2={x(p.n) + 4} y1={130} y2={y(p.second)} /><circle className="cs-dot cs-dot--cmp" cx={x(p.n) + 4} cy={y(p.second)} r={2.5} />
        <text className="cs-small" x={x(p.n)} y={146} textAnchor="middle">{p.n}</text>
      </g>)}
    </Svg>
  </Figure>;
}

// ---------- CS16: defect and residual ----------

export function DefectResidualDrawing() {
  return <Figure id="CS16" label="Two discrete equations: the exact solution misses the discrete equation by τ, the computed one by r"
    caption="The discrete operator Aₕ sends each vector to a right-hand side. The sampled exact solution uₕ misses bₕ by its consistency defect τₕ; the computed x̂ₕ misses it by its residual rₕ. Their difference satisfies Aₕ(x̂ₕ − uₕ) = τₕ − rₕ, so a bound on Aₕ⁻¹ turns the two small misses into a bound on the error.">
    <Svg width={360} height={150} label="Two vectors mapped to two right-hand sides near b">
      <circle className="cs-dot cs-dot--ref" cx={60} cy={44} r={5} /><text className="cs-small" x={72} y={40}>uₕ (sampled exact)</text>
      <circle className="cs-dot cs-dot--result" cx={60} cy={110} r={5} /><text className="cs-small" x={72} y={126}>x̂ₕ (computed)</text>
      <line className="cs-link cs-link--arith" x1={66} x2={232} y1={44} y2={60} markerEnd="url(#cs-arrow)" />
      <line className="cs-link cs-link--arith" x1={66} x2={232} y1={110} y2={92} markerEnd="url(#cs-arrow)" />
      <text className="cs-small" x={150} y={78} textAnchor="middle">Aₕ</text>
      <circle className="cs-dot cs-dot--ref" cx={300} cy={76} r={5} /><text className="cs-small" x={300} y={100} textAnchor="middle">bₕ</text>
      <circle className="cs-dot cs-dot--ref" cx={236} cy={60} r={3} /><text className="cs-small" x={232} y={44} textAnchor="end">Aₕuₕ</text>
      <circle className="cs-dot cs-dot--result" cx={236} cy={92} r={3} /><text className="cs-small" x={232} y={116} textAnchor="end">Aₕx̂ₕ</text>
      <line className="cs-residual" x1={240} x2={294} y1={60} y2={74} /><text className="cs-small" x={268} y={56}>τₕ</text>
      <line className="cs-residual" x1={240} x2={294} y1={92} y2={78} /><text className="cs-small" x={268} y={104}>rₕ</text>
    </Svg>
  </Figure>;
}
