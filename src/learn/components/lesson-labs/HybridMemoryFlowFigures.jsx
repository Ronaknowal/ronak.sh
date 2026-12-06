import { useLayoutEffect, useId, useRef, useState } from 'react';
import { hybridFlowMemory, hybridTinySelectiveStep, hybridFlowCompose, hybridFlowDeltaContrast } from '../../data/hybrid-memory-flow-models.js';
import './hybrid-memory-flow.css';

/* Drawings for the hybrid-memory lesson.
 *
 * Every drawing is at most 440 units wide and its labels are 16 units tall, so it fits the
 * reading column at every width without scrolling and its labels stay at 12 CSS px or more
 * in a 350 px column. Wide structures are drawn as stacked rows or as successive small figures.
 *
 * Colour roles (Deep Learning visual vocabulary): inputs cyan, learned weights amber,
 * computed values violet, operations light grey, forward arrows grey. */

export const hybridFlowRoles = {
  input: '#79c8e8', parameter: '#e6bb60', computed: '#c5a5e8',
  operation: '#e2e2e2', forward: '#858585', derivative: '#f09a68',
};

/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0", "—" when missing. */
export const number = (value, digits = 6) => {
  if (value === null || value === undefined || typeof value !== 'number' || !Number.isFinite(value)) return '—';
  if (Math.abs(value) < 0.5 * 10 ** -digits) return '0';
  return Number(value.toFixed(digits)).toString().replace(/-/g, '−');
};
const subs = '₀₁₂₃₄₅₆₇₈₉';
/** Digits as subscripts, for names such as gate₀. */
export const sub = value => String(value).replace(/\d/g, digit => subs[digit]);
const sum = values => values.reduce((total, value) => total + value, 0);
/** Large positive masses print with fewer decimals so they fit their circle. */
const compact = value => number(value, Math.abs(value) >= 1000 ? 0 : Math.abs(value) >= 100 ? 1 : 2);

export function HybridFlowDrawing({ id, label, width = 440, height, children, caption }) {
  return <figure data-figure={`hybrid-${id}`} className="hybrid-flow-drawing">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{ maxWidth: `${width / 16}rem` }}>{children}</svg>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

export function HybridFlowWire({ points, backward = false, role = 'forward', plain = false, dash }) {
  const color = hybridFlowRoles[backward ? 'derivative' : role];
  const line = points.map(point => point.join(',')).join(' ');
  if (plain || points.length < 2) return <polyline points={line} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray={dash} />;
  const [x1, y1] = points[points.length - 2], [x2, y2] = points[points.length - 1];
  const t = Math.atan2(y2 - y1, x2 - x1), n = 7, back = [x2 - n * Math.cos(t), y2 - n * Math.sin(t)];
  const head = [[x2, y2], [back[0] - 3.6 * Math.sin(t), back[1] + 3.6 * Math.cos(t)], [back[0] + 3.6 * Math.sin(t), back[1] - 3.6 * Math.cos(t)]];
  return <g>
    <polyline points={[...points.slice(0, -1), back].map(point => point.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray={backward ? '5 4' : dash} strokeLinejoin="round" />
    <polygon points={head.map(point => point.join(',')).join(' ')} fill={color} />
  </g>;
}

export function HybridFlowLabel({ x, y, children, role = 'operation', anchor = 'start', color }) {
  return <text x={x} y={y} fill={color ?? hybridFlowRoles[role]} textAnchor={anchor}>{children}</text>;
}

export function HybridFlowValue({ x, y, value, name, role = 'computed', radius = 29, digits = 4, nameAt = 'above' }) {
  const place = { above: [x, y - radius - 10, 'middle'], below: [x, y + radius + 20, 'middle'], right: [x + radius + 8, y + 6, 'start'], left: [x - radius - 8, y + 6, 'end'] }[nameAt];
  return <g>
    <circle cx={x} cy={y} r={radius} fill="#080808" stroke={hybridFlowRoles[role]} strokeWidth="1.5" />
    <HybridFlowLabel x={x} y={y + 6} role={role} anchor="middle">{typeof value === 'number' ? number(value, digits) : value}</HybridFlowLabel>
    {name && <HybridFlowLabel x={place[0]} y={place[1]} role={role} anchor={place[2]}>{name}</HybridFlowLabel>}
  </g>;
}

export function HybridFlowOperation({ x, y, name, width = 56, dashed = false }) {
  return <g><rect x={x - width / 2} y={y - 22} width={width} height={44} rx="8" fill="#080808" stroke={dashed ? '#777' : hybridFlowRoles.operation} strokeDasharray={dashed ? '5 4' : undefined} />
    <HybridFlowLabel x={x} y={y + 6} anchor="middle">{name}</HybridFlowLabel></g>;
}

/** A column or grid of printed cells. */
export function HybridCells({ x, y, rows, w = 50, h = 34, role = 'computed', fill = '#0d0d0d', dash, digits = 3 }) {
  return <g>{rows.flatMap((row, i) => row.map((value, j) => <g key={`${i}:${j}`}>
    <rect x={x + j * w} y={y + i * h} width={w - 4} height={h - 4} fill={fill} stroke={hybridFlowRoles[role]} strokeDasharray={dash} />
    {value !== '' && <HybridFlowLabel x={x + j * w + (w - 4) / 2} y={y + i * h + (h - 4) / 2 + 6} role={role} anchor="middle">{typeof value === 'number' ? number(value, digits) : value}</HybridFlowLabel>}
  </g>))}</g>;
}

/** A row of labelled values as circles in HTML; wraps at any width. */
export function HybridFlowArray({ values, names, label, role = 'computed', roles, digits = 5 }) {
  return <div className="hybrid-flow-array" role="group" aria-label={label}>
    {values.map((value, index) => <div className="hybrid-flow-array-cell" key={index} style={{ '--hybrid-role': hybridFlowRoles[roles?.[index] ?? role] }}>
      <span>{names?.[index] ?? `coordinate ${index}`}</span>
      <strong>{number(value, digits)}</strong>
    </div>)}
  </div>;
}

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card.
 *  Tables longer than `limit` rows show an excerpt with a show-all button. */
export function HybridFlowTable({ caption, headings, rows, limit = 12, selectedRow = null }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false), [width, setWidth] = useState(0), [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, shown = long && !open ? rows.slice(0, limit) : rows;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setCards(false); }, [width, open, rows.length, headings.length]);
  useLayoutEffect(() => {
    const table = ref.current.querySelector('table');
    if (!cards && table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  });
  return <div ref={ref} className="hybrid-flow-table">
    {cards ? <><p className="hybrid-flow-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i} data-selected={selectedRow === i || undefined}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="hybrid-flow-caption">{caption}</caption><thead><tr>{headings.map((heading, j) => <th key={j} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i} data-selected={selectedRow === i || undefined}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="hybrid-flow-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}

/** A labelled numeric matrix as a wrapping table. */
export function HybridFlowMatrix({ matrix, label, rowNames, columnNames, selectedRow = null, digits = 5 }) {
  return <HybridFlowTable caption={label} headings={['', ...columnNames]} selectedRow={selectedRow}
    rows={matrix.map((row, index) => [<>{rowNames[index]}{selectedRow === index ? ' (traced)' : ''}</>, ...row.map(value => number(value, digits))])} />;
}

/* ---------------------------------------------------------------- §1 records and reads */

export function HybridRecordsDrawing({ records, selected = null, weights = null }) {
  return <figure data-figure="hybrid-records" aria-label="Individual keyed values in arrival order">
    <div className="hybrid-flow-records">{records.map((row, index) => <div className="hybrid-flow-record" key={index} data-selected={selected === index || undefined}>
      <span>arrival {index + 1}{selected === index ? ' · selected' : ''}</span>
      <div className="hybrid-flow-record-fields"><span>key<strong>{row.key}</strong></span><span>value<strong>{number(row.value)}</strong></span></div>
      {weights && <span className="hybrid-flow-record-weight">recency weight {number(weights[index], 4)}</span>}
    </div>)}</div>
    <figcaption>Cyan fields are the stored records. A key identifies an address; the value is the quantity stored at that address.{weights ? ' The recency weight is the factor the summary gives that arrival.' : ''}</figcaption>
  </figure>;
}

export function HybridSummaryStepDrawing({ records = [{ key: 'A', value: 2 }, { key: 'B', value: 7 }, { key: 'C', value: 4 }], decay = .5, position = 1 }) {
  const result = hybridFlowMemory(records, 'A', decay, Math.log(9));
  const index = Math.min(position, records.length - 1);
  const before = index ? result.states[index - 1] : [0, 0];
  const after = result.states[index];
  return <HybridFlowDrawing id="summary-step" label="The old numerator and normalizer each decay, then receive the current value and one" height={530}
    caption="s is the weighted numerator and n is its normalizer. Each register is multiplied by λ, then receives one cyan input: the arriving value for s, the constant 1 for n.">
    {[{ x: 120, old: before[0], added: records[index].value, next: after[0], name: 's' }, { x: 330, old: before[1], added: 1, next: after[1], name: 'n' }].map(({ x, old, added, next, name }) => <g key={name}>
      <HybridFlowValue x={x} y={70} value={old} name={`old ${name}`} nameAt="right" />
      <HybridFlowWire points={[[x, 99], [x, 137]]} />
      <HybridFlowOperation x={x} y={160} name="× λ" width={72} />
      <HybridFlowValue x={x - 80} y={160} value={decay} role="input" radius={24} />
      <HybridFlowWire points={[[x - 56, 160], [x - 37, 160]]} />
      <HybridFlowWire points={[[x, 182], [x, 233]]} />
      <HybridFlowOperation x={x} y={256} name="+" />
      <HybridFlowValue x={x - 80} y={256} value={added} role="input" radius={24} />
      <HybridFlowWire points={[[x - 56, 256], [x - 29, 256]]} />
      <HybridFlowWire points={[[x, 278], [x, 325]]} />
      <HybridFlowValue x={x} y={355} value={next} name={`new ${name}`} nameAt="right" />
    </g>)}
    <HybridFlowWire points={[[120, 384], [120, 420], [205, 420], [205, 447]]} />
    <HybridFlowWire points={[[330, 384], [330, 420], [255, 420], [255, 447]]} />
    <HybridFlowOperation x={230} y={470} name="s ÷ n" width={104} />
    <HybridFlowLabel x={230} y={516} role="computed" anchor="middle">current summary {number(after[2], 6)}</HybridFlowLabel>
  </HybridFlowDrawing>;
}

/** Score → exp → mass for every item; all masses meet at one Σ; that shared sum divides every mass. */
export function HybridSoftmaxCircuit({ scores, labels, inputRole = 'computed', selected = null }) {
  const masses = scores.map(Math.exp), denominator = sum(masses);
  const rowY = index => 70 + index * 88;
  const last = rowY(scores.length - 1), sigma = last + 82, sumY = sigma + 90, line = sigma + 136;
  const item = index => ({ ox: (index % 2) * 220, oy: sigma + 152 + Math.floor(index / 2) * 262 });
  const height = item(scores.length - 1).oy + 272;
  return <HybridFlowDrawing id="normalization-circuit" label="Every score produces an exponential mass; every mass contributes to one shared sum used by every division" height={height}
    caption={selected ? 'Rounded values; the weights use full precision. A white ring marks each selected expert.' : 'Rounded values; the weights use full precision.'}>
    <HybridFlowLabel x={240} y={32} anchor="middle">mass</HybridFlowLabel>
    {scores.map((score, index) => {
      const y = rowY(index);
      return <g key={`top-${index}`}>
        <HybridFlowLabel x={8} y={y - 38} role={inputRole}>{labels[index]}</HybridFlowLabel>
        <HybridFlowValue x={70} y={y} value={score} role={inputRole} radius={28} digits={2} />
        <HybridFlowWire points={[[98, y], [117, y]]} />
        <HybridFlowOperation x={152} y={y} name="exp" width={66} />
        <HybridFlowWire points={[[185, y], [208, y]]} />
        <HybridFlowValue x={240} y={y} value={compact(masses[index])} radius={30} />
        <HybridFlowWire points={[[270, y], [405, y], [405, sigma - 22]]} />
      </g>;
    })}
    <HybridFlowOperation x={405} y={sigma} name="Σ" />
    <HybridFlowWire points={[[405, sigma + 22], [405, sumY - 31]]} />
    <HybridFlowValue x={405} y={sumY} value={compact(denominator)} radius={30} name="shared sum" nameAt="left" />
    {scores.map((_, index) => {
      const { ox, oy } = item(index), divide = oy + 125;
      return <g key={`bottom-${index}`}>
        <HybridFlowWire points={[[405, sumY + 30], [405, line], [ox + 14, line], [ox + 14, divide], [ox + 81, divide]]} />
        <HybridFlowValue x={ox + 110} y={oy + 40} value={compact(masses[index])} radius={28} name={`mass ${index}`} nameAt="right" />
        <HybridFlowWire points={[[ox + 110, oy + 68], [ox + 110, oy + 102]]} />
        <HybridFlowOperation x={ox + 110} y={divide} name="÷" />
        <HybridFlowWire points={[[ox + 110, oy + 147], [ox + 110, oy + 179]]} />
        {selected?.includes(index) && <circle cx={ox + 110} cy={oy + 208} r={34} fill="none" stroke="#eee" strokeWidth="2" />}
        <HybridFlowValue x={ox + 110} y={oy + 208} value={masses[index] / denominator} radius={28} digits={3} name={selected ? `weight ${index}${selected.includes(index) ? ', selected' : ''}` : `weight ${index}`} nameAt="below" />
      </g>;
    })}
  </HybridFlowDrawing>;
}

/** Key/value → score → mass → weight → contribution, one row per record. */
export function HybridAddressDrawing({ records, query, scoreGap = Math.log(9), part = 'both' }) {
  const result = hybridFlowMemory(records, query, .5, scoreGap);
  return <>
    {part !== 'table' && <HybridSoftmaxCircuit scores={result.scores} labels={records.map((row, index) => `${row.key}, arrival ${index + 1}`)} />}
    {part !== 'circuit' && <HybridFlowTable caption={`Query ${query}: every record's score, mass, weight and signed contribution`} headings={['record', 'score', 'exp mass', 'weight', 'weight × value']}
      rows={[...records.map((row, index) => [`${row.key}:${number(row.value)} (arrival ${index + 1})`, number(result.scores[index], 4), number(result.masses[index], 4), number(result.weights[index], 6), number(result.addressedTerms[index], 6)]),
        ['sum', '', number(sum(result.masses), 4), number(sum(result.weights), 6), number(result.attention, 6)]]} />}
  </>;
}

export function HybridCollisionDrawing() {
  const left = hybridFlowMemory([{ key: 'A', value: 2 }, { key: 'B', value: 7 }, { key: 'C', value: 4 }], 'A', .5, Math.log(9));
  const right = hybridFlowMemory([{ key: 'A', value: 6 }, { key: 'B', value: 5 }, { key: 'C', value: 4 }], 'A', .5, Math.log(9));
  return <HybridFlowDrawing id="collision" label="Two different streams end in the same two registers but keep different individually addressed values" height={380}
    caption="Cyan circles are the values of keys A, B and C in arrival order. Both streams leave s = 8 and n = 1.75, so both summaries are equal; their query-A reads differ.">
    {[[left, [2, 7, 4], 110, 'stream 1', '29/11'], [right, [6, 5, 4], 330, 'stream 2', '63/11']].map(([result, values, x, name, fraction]) => <g key={x}>
      <HybridFlowLabel x={x} y={18} anchor="middle">{name}</HybridFlowLabel>
      {values.map((value, index) => <HybridFlowValue key={index} x={x - 60 + index * 60} y={56} value={value} role="input" radius={22} />)}
      <HybridFlowWire points={[[x, 78], [x, 121]]} />
      <rect x={x - 60} y={126} width={120} height={70} fill="none" stroke={hybridFlowRoles.computed} />
      <HybridFlowLabel x={x} y={153} role="computed" anchor="middle">s = 8</HybridFlowLabel>
      <HybridFlowLabel x={x} y={181} role="computed" anchor="middle">n = 1.75</HybridFlowLabel>
      <HybridFlowWire points={[[x, 197], [x, 236]]} />
      <HybridFlowValue x={x} y={268} value={result.summary} radius={31} />
      <HybridFlowLabel x={x} y={334} anchor="middle">query A read</HybridFlowLabel>
      <HybridFlowLabel x={x} y={364} role="computed" anchor="middle">{fraction} = {number(result.attention, 5)}</HybridFlowLabel>
    </g>)}
    <HybridFlowLabel x={220} y={274} role="computed" anchor="middle">same summary</HybridFlowLabel>
  </HybridFlowDrawing>;
}

/* ---------------------------------------------------------------- §2 composition */

export function HybridDepthDrawing() {
  const patterns = ['M', 'A', 'M'];
  return <HybridFlowDrawing id="depth-position" label="Columns are input positions; rows are different layers, each with its own memory" height={388}
    caption="Horizontal arrows carry one layer's memory from position to position. Vertical arrows carry the current position's activations up to the next layer.">
    <HybridFlowLabel x={140} y={22}>input position →</HybridFlowLabel>
    {['A:2', 'B:7', 'C:4'].map((value, index) => <HybridFlowValue key={value} x={140 + index * 120} y={70} value={value} role="input" radius={28} />)}
    {patterns.map((kind, layer) => <g key={layer}>
      <HybridFlowLabel x={8} y={166 + layer * 80}>layer {layer}</HybridFlowLabel>
      {[0, 1, 2].map(position => <g key={position}>
        <HybridFlowOperation x={140 + position * 120} y={160 + layer * 80} name={kind === 'M' ? 'state' : 'K/V read'} width={96} />
        <HybridFlowWire points={[[140 + position * 120, layer ? 182 + (layer - 1) * 80 : 98], [140 + position * 120, 138 + layer * 80]]} />
        {position < 2 && <HybridFlowWire points={[[188 + position * 120, 160 + layer * 80], [212 + position * 120, 160 + layer * 80]]} />}
      </g>)}
    </g>)}
    <HybridFlowLabel x={8} y={378}>M: state update; A: attention</HybridFlowLabel>
  </HybridFlowDrawing>;
}

/** Both residual additions. `values` may carry real numbers from the saved model. */
export function HybridResidualDrawing({ input = 2, mixer = 3, feedForward = 4, normalized = null, normalizedU = null, digits = 4, id = 'two-residuals' }) {
  const intermediate = input + mixer, output = intermediate + feedForward;
  const f = value => number(value, digits);
  return <HybridFlowDrawing id={id} label="Two direct residual paths enter two addition junctions; the second keeps the first intermediate" height={630}
    caption="The first bypass carries x into the first addition. The second bypass starts at u, the result of that addition, not at x.">
    <HybridFlowValue x={240} y={60} value={input} name="input x" nameAt="right" role="input" radius={normalized === null ? 29 : 36} digits={digits} />
    <HybridFlowWire points={[[240, normalized === null ? 89 : 96], [240, 113]]} /><HybridFlowOperation x={240} y={136} name="Norm" width={70} />
    {normalized !== null && <HybridFlowLabel x={283} y={142} role="computed">→ {f(normalized)}</HybridFlowLabel>}
    <HybridFlowWire points={[[240, 158], [240, 195]]} /><HybridFlowOperation x={240} y={218} name="Mixer" width={106} />
    <HybridFlowWire points={[[240, 240], [240, 285]]} />
    <HybridFlowLabel x={256} y={268} role="computed">mixer = {f(mixer)}</HybridFlowLabel>
    <HybridFlowOperation x={240} y={307} name="+" />
    <HybridFlowWire points={[[204, 60], [75, 60], [75, 307], [211, 307]]} />
    <HybridFlowLabel x={85} y={183} role="input">carry x</HybridFlowLabel>
    <HybridFlowWire points={[[240, 329], [240, 365]]} />
    <HybridFlowLabel x={256} y={352} role="computed">u = {f(intermediate)}</HybridFlowLabel>
    <HybridFlowOperation x={240} y={389} name="Norm" width={70} />
    {normalizedU !== null && <HybridFlowLabel x={283} y={395} role="computed">→ {f(normalizedU)}</HybridFlowLabel>}
    <HybridFlowWire points={[[240, 411], [240, 447]]} /><HybridFlowOperation x={240} y={470} name="FFN" width={70} />
    <HybridFlowWire points={[[240, 492], [240, 529]]} /><HybridFlowOperation x={240} y={551} name="+" />
    <HybridFlowWire points={[[240, 347], [125, 347], [125, 551], [211, 551]]} />
    <HybridFlowLabel x={16} y={451} role="computed">carry u</HybridFlowLabel>
    <HybridFlowLabel x={256} y={516} role="computed">FFN = {f(feedForward)}</HybridFlowLabel>
    <HybridFlowLabel x={240} y={611} role="computed" anchor="middle">output = u + FFN = {f(output)}</HybridFlowLabel>
  </HybridFlowDrawing>;
}

export function HybridOriginalCycleDrawing() {
  return <HybridFlowDrawing id="original-cycle" width={410} label="The Jamba-v0.1 eight-layer depth cycle contains seven selective mixers, one attention mixer and alternating dense and expert FFNs" height={682}>
    {Array.from({ length: 8 }, (_, index) => <g key={index}>
      <HybridFlowLabel x={10} y={45 + index * 72}>depth {index}</HybridFlowLabel>
      <HybridFlowOperation x={165} y={38 + index * 72} name={index === 4 ? 'attention' : 'selective'} width={120} />
      <HybridFlowWire points={[[226, 38 + index * 72], [256, 38 + index * 72]]} />
      <HybridFlowOperation x={320} y={38 + index * 72} name={index % 2 ? '16 experts' : 'dense FFN'} width={125} />
      {index < 7 && <HybridFlowWire points={[[320, 60 + index * 72], [320, 76 + index * 72], [165, 76 + index * 72], [165, 88 + index * 72]]} />}
    </g>)}
    <HybridFlowLabel x={12} y={640}>Repeat four cycles across depth.</HybridFlowLabel>
    <HybridFlowLabel x={12} y={675}>Attention depths: 4, 12, 20, 28.</HybridFlowLabel>
  </HybridFlowDrawing>;
}

/* ---------------------------------------------------------------- §3 selective state circuits */

/** One weighted sum: every input meets its coefficient at ×; every product, plus a bias, enters Σ. */
export function HybridDotCircuit({ id, label, inputs, weights, bias = 0, output, inputRole = 'input', weightRole = 'parameter', biasRole = 'parameter', biasName = 'additive bias', additionLabel = 'b', inputNames, outputName = 'row output', digits = 2, explain = false }) {
  const wide = digits > 2, r = wide ? 32 : 28, rc = wide ? 30 : 24;
  const rowY = index => 70 + index * (wide ? 152 : 146), last = rowY(inputs.length - 1);
  const sigma = last + 140, bus = last + 95, sumWidth = additionLabel === 'b' ? 80 : 104;
  return <HybridFlowDrawing id={id} label={label} height={sigma + 136}
    caption={explain && `Each input meets its own coefficient at ×. Every product joins one Σ, which also adds the ${additionLabel === 'b' ? 'bias' : 'direct skip'}. Circles round to ${digits} decimal places; the calculation uses full precision.`}>
    {inputs.map((value, index) => {
      const y = rowY(index);
      return <g key={index}>
        <HybridFlowValue x={45} y={y} value={value} name={inputNames?.[index] ?? `input ${sub(index)}`} role={inputRole} radius={r} digits={digits} />
        <HybridFlowWire points={[[45 + r, y], [127, y]]} />
        <HybridFlowOperation x={150} y={y} name="×" width={44} />
        <HybridFlowValue x={150} y={y + 68} value={weights[index]} role={weightRole} radius={rc} digits={digits} />
        <HybridFlowWire role={weightRole} points={[[150, y + 68 - rc], [150, y + 23]]} />
        <HybridFlowLabel x={186} y={y + 74} role={weightRole}>coefficient {sub(index)}</HybridFlowLabel>
        <HybridFlowWire points={[[172, y], [239 - r, y]]} />
        <HybridFlowValue x={240} y={y} value={value * weights[index]} name={`product ${sub(index)}`} radius={r} digits={digits} />
        <HybridFlowWire points={[[240 + r, y], [318, y], [318, bus], [240, bus], [240, sigma - 23]]} />
      </g>;
    })}
    <HybridFlowOperation x={240} y={sigma} name={`Σ + ${additionLabel}`} width={sumWidth} />
    <HybridFlowValue x={398} y={sigma} value={bias} role={biasRole} radius={wide ? 32 : 26} digits={digits} />
    <HybridFlowWire role={biasRole} points={[[wide ? 366 : 372, sigma], [241 + sumWidth / 2, sigma]]} />
    <HybridFlowLabel x={436} y={sigma + 48} role={biasRole} anchor="end">{biasName}</HybridFlowLabel>
    <HybridFlowWire points={[[240, sigma + 22], [240, sigma + 91 - r]]} />
    <HybridFlowValue x={240} y={sigma + 92} value={output} name={outputName} nameAt="left" radius={r} digits={digits} />
  </HybridFlowDrawing>;
}

function HybridRmsCircuit({ pre, norm, gains, name }) {
  const divisor = 1 / norm.scale, part = 580;
  return <HybridFlowDrawing id="write-rms-circuit" label={`The ${name} RMS divisor and coordinate scaling`} height={part + 330}
    caption="Upper part: the two squared coordinates jointly determine one divisor. Lower part: that same divisor acts on both precursor coordinates (not their squares) before the learned gains. ε is a fixed numerical safeguard, not a learned gain.">
    {pre.map((value, index) => {
      const y = 60 + index * 100;
      return <g key={index}>
        <HybridFlowLabel x={8} y={y - 38} role="computed">precursor {sub(index)}</HybridFlowLabel>
        <HybridFlowValue x={45} y={y} value={value} radius={28} digits={2} />
        <HybridFlowWire points={[[73, y], [111, y]]} />
        <HybridFlowOperation x={150} y={y} name="square" width={76} />
        <HybridFlowWire points={[[188, y], [211, y]]} />
        <HybridFlowValue x={240} y={y} value={value * value} radius={28} digits={2} />
        <HybridFlowWire points={[[268, y], [330, y], [330, 227]]} />
      </g>;
    })}
    <HybridFlowOperation x={330} y={250} name="Σ / 2" width={80} />
    <HybridFlowWire points={[[330, 272], [330, 307]]} />
    <HybridFlowOperation x={330} y={330} name="+ ε" width={64} />
    <HybridFlowLabel x={288} y={336} anchor="end">ε = 0.000001</HybridFlowLabel>
    <HybridFlowWire points={[[330, 352], [330, 387]]} />
    <HybridFlowOperation x={330} y={410} name="√" />
    <HybridFlowWire points={[[330, 432], [330, 469]]} />
    <HybridFlowValue x={330} y={500} value={divisor} radius={30} digits={2} name="RMS divisor" nameAt="left" />
    <HybridFlowWire points={[[330, 530], [330, 560], [220, 560], [220, part + 67]]} />
    {pre.map((value, index) => <g key={`again-${index}`}>
      <HybridFlowLabel x={index ? 432 : 8} y={part + 52} anchor={index ? 'end' : 'start'} role="computed">precursor {sub(index)}</HybridFlowLabel>
      <HybridFlowValue x={index ? 370 : 70} y={part + 90} value={value} radius={28} digits={2} />
      <HybridFlowWire points={index ? [[342, part + 90], [296, part + 90]] : [[98, part + 90], [144, part + 90]]} />
    </g>)}
    <HybridFlowOperation x={220} y={part + 90} name="vector ÷ RMS" width={150} />
    <HybridFlowWire points={[[220, part + 112], [220, part + 147]]} />
    <HybridFlowOperation x={220} y={part + 170} name="× gains" width={120} />
    {gains.map((value, index) => <g key={`gain-${index}`}>
      <HybridFlowValue x={index ? 380 : 60} y={part + 170} value={value} role="parameter" radius={24} digits={2} name={`gain ${sub(index)}`} />
      <HybridFlowWire role="parameter" points={index ? [[356, part + 170], [281, part + 170]] : [[84, part + 170], [159, part + 170]]} />
    </g>)}
    {norm.values.map((value, index) => <g key={`normalized-${index}`}>
      <HybridFlowWire points={[[220, part + 192], [220, part + 215], [130 + index * 180, part + 215], [130 + index * 180, part + 239]]} />
      <HybridFlowValue x={130 + index * 180} y={part + 268} value={value} radius={28} digits={2} name={`${name}${sub(index)}`} nameAt="below" />
    </g>)}
  </HybridFlowDrawing>;
}

/** One state cell: the old value decays by exp(ΔA), then the current write is added. */
export function HybridStateCellCircuit({ old, delta, rate, decay, retained, u, write, written, next, id = 'state-cell-circuit', cell = '0,0', channel = '₀', digits = 2, explain = true }) {
  const r = digits > 2 ? 32 : 29;
  return <HybridFlowDrawing id={id} label="One channel and state coordinate keeps a decayed old value and adds the separately computed current write" height={1015}
    caption={explain && "Upper part: Δ and the learned rate A meet at ×, exp turns their product into a retention factor, and the old cell is multiplied by it. Lower part: Δ, u and B multiply into the current write. Only the final + joins the two terms."}>
    <HybridFlowValue x={90} y={70} value={delta} name={`current Δ${channel}`} digits={digits} radius={r} />
    <HybridFlowValue x={300} y={70} value={rate} name={`learned A[${cell}]`} role="parameter" digits={digits} radius={r} />
    <HybridFlowWire points={[[90, 70 + r], [90, 150], [172, 150]]} />
    <HybridFlowWire role="parameter" points={[[300, 70 + r], [300, 150], [218, 150]]} />
    <HybridFlowOperation x={195} y={150} name="×" width={44} />
    <HybridFlowWire points={[[195, 172], [195, 207]]} />
    <HybridFlowOperation x={195} y={230} name="exp" width={60} />
    <HybridFlowWire points={[[195, 252], [195, 319 - r]]} />
    <HybridFlowValue x={195} y={320} value={decay} digits={digits} radius={r} name="retention" nameAt="right" />
    <HybridFlowValue x={60} y={410} value={old} name={`old H[${cell}]`} digits={digits} radius={r} />
    <HybridFlowWire points={[[60 + r, 410], [172, 410]]} />
    <HybridFlowWire points={[[195, 320 + r], [195, 387]]} />
    <HybridFlowOperation x={195} y={410} name="×" width={44} />
    <HybridFlowWire points={[[195, 432], [195, 499 - r]]} />
    <HybridFlowValue x={195} y={500} value={retained} digits={digits} radius={r} name="retained old cell" nameAt="right" />
    {[[90, delta, `same Δ${channel}`], [220, u, `current u${channel}`], [350, write, `current B${sub(cell.split(',')[1])}`]].map(([x, value, name]) => <HybridFlowValue key={name} x={x} y={610} value={value} name={name} digits={digits} radius={r} />)}
    <HybridFlowWire points={[[90, 610 + r], [90, 700], [168, 700]]} />
    <HybridFlowWire points={[[220, 610 + r], [220, 677]]} />
    <HybridFlowWire points={[[350, 610 + r], [350, 700], [272, 700]]} />
    <HybridFlowOperation x={220} y={700} name="product" width={100} />
    <HybridFlowWire points={[[220, 722], [220, 787 - r]]} />
    <HybridFlowValue x={220} y={788} value={written} digits={digits} radius={r} name="current write" nameAt="right" />
    <HybridFlowWire points={[[195, 500 + r], [195, 548], [420, 548], [420, 890], [244, 890]]} />
    <HybridFlowWire points={[[220, 788 + r], [220, 867]]} />
    <HybridFlowOperation x={220} y={890} name="+" width={44} />
    <HybridFlowWire points={[[220, 912], [220, 977 - r]]} />
    <HybridFlowValue x={220} y={978} value={next} digits={digits} radius={r} name={`new H[${cell}]`} nameAt="right" />
  </HybridFlowDrawing>;
}

function HybridUnaryCircuit({ id, label, input, output, operation }) {
  return <HybridFlowDrawing id={id} label={label} height={135}>
    <HybridFlowValue x={70} y={60} value={input} name="current input" nameAt="below" digits={2} />
    <HybridFlowWire points={[[99, 60], [159, 60]]} />
    <HybridFlowOperation x={220} y={60} name={operation} width={120} />
    <HybridFlowWire points={[[280, 60], [340, 60]]} />
    <HybridFlowValue x={370} y={60} value={output} name="current result" nameAt="below" digits={2} />
  </HybridFlowDrawing>;
}

function HybridDirectSkipCircuit({ trace }) {
  return <HybridFlowDrawing id="direct-skip-circuit" label="The current transformed input and learned direct coefficient multiply independently of the stored-state read" height={260}>
    <HybridFlowValue x={60} y={70} value={trace.transformed[0]} name="current u₀" digits={2} />
    <HybridFlowValue x={60} y={200} value={trace.parameters.skip[0]} name="learned D₀" nameAt="below" role="parameter" digits={2} />
    <HybridFlowWire points={[[89, 70], [190, 70], [190, 117]]} />
    <HybridFlowWire role="parameter" points={[[89, 200], [190, 200], [190, 163]]} />
    <HybridFlowOperation x={190} y={140} name="×" width={44} />
    <HybridFlowWire points={[[212, 140], [300, 140]]} />
    <HybridFlowValue x={330} y={140} value={trace.parameters.skip[0] * trace.transformed[0]} name="direct skip D₀ × u₀" digits={2} />
  </HybridFlowDrawing>;
}

function HybridMatrixGlyph({ x, y, matrix, name, w = 52, h = 38 }) {
  return <g>
    <HybridFlowLabel x={x} y={y - 12} role="parameter">{name}</HybridFlowLabel>
    <HybridCells x={x} y={y} rows={matrix} w={w} h={h} role="parameter" fill="#1d1709" />
  </g>;
}

export function HybridGateOutputCircuitFor({ trace }) {
  return <HybridFlowDrawing id="read-gate-output-circuit" label="The complete read plus skip is multiplied by the separately activated gate before the learned output projection" height={730}
    caption="read₀ and read₁ are the read contraction plus the direct skip. This Wout is the identity; both output biases are 0.">
    {[115, 325].map((cx, index) => <g key={cx}>
      <HybridFlowValue x={cx - 55} y={70} value={trace.value[index]} name={`read${sub(index)}`} digits={2} radius={28} />
      <HybridFlowValue x={cx + 50} y={70} value={trace.gate[index]} name={`gate in${sub(index)}`} digits={2} radius={28} />
      <HybridFlowWire points={[[cx + 50, 98], [cx + 50, 137]]} />
      <HybridFlowOperation x={cx + 50} y={160} name="SiLU" width={64} />
      <HybridFlowWire points={[[cx + 50, 182], [cx + 50, 223]]} />
      <HybridFlowValue x={cx + 50} y={250} value={trace.gateActivated[index]} digits={2} radius={26} />
      <HybridFlowWire points={[[cx - 55, 98], [cx - 55, 330], [cx - 23, 330]]} />
      <HybridFlowWire points={[[cx + 50, 276], [cx + 50, 330], [cx + 23, 330]]} />
      <HybridFlowOperation x={cx} y={330} name="×" width={44} />
      <HybridFlowWire points={[[cx, 352], [cx, 391]]} />
      <HybridFlowValue x={cx} y={420} value={trace.gated[index]} digits={2} radius={28} name={`gated${sub(index)}`} nameAt="right" />
      <HybridFlowWire points={[[cx, 448], [cx, 500], [index ? 240 : 200, 500], [index ? 240 : 200, 537]]} />
    </g>)}
    <HybridMatrixGlyph x={12} y={545} matrix={trace.parameters.outputWeight} name="learned Wout" />
    <HybridFlowWire role="parameter" points={[[116, 562], [144, 562]]} />
    <HybridFlowOperation x={220} y={560} name="Wout × vector" width={150} />
    {trace.output.map((value, index) => <g key={`output-${index}`}>
      <HybridFlowWire points={[[220, 582], [220, 610], [130 + index * 180, 610], [130 + index * 180, 639]]} />
      <HybridFlowValue x={130 + index * 180} y={668} value={value} digits={2} radius={28} name={`output ${sub(index)}`} nameAt="below" />
    </g>)}
  </HybridFlowDrawing>;
}

export function HybridSelectiveObjectsDrawing({ trace = hybridTinySelectiveStep() }) {
  return <figure data-figure="hybrid-selective-objects" aria-label="Two-channel mixer input, projected history window, learned weights and projected gate">
    <HybridDotCircuit id="input-projection-circuit" label="One input projection row produces channel zero" explain inputs={trace.input} weights={trace.parameters.inputWeight[0]} output={trace.projected[0]} outputName="projected₀" />
    <HybridDotCircuit id="gate-projection-circuit" label="A separate row of the same input projection produces output gate zero" inputs={trace.input} weights={trace.parameters.inputWeight[2]} output={trace.gate[0]} outputName="gate₀" />
    <HybridDotCircuit id="convolution-circuit" label="The three projected-history operands form channel zero's causal convolution" inputs={trace.window[0]} weights={trace.parameters.convolutionWeight[0]} output={trace.convolution[0]} inputRole="computed" inputNames={['t−2', 't−1', 'current']} outputName="conv₀" />
    <HybridUnaryCircuit id="convolution-silu-circuit" label="Channel zero's convolution output passes through SiLU" input={trace.convolution[0]} output={trace.transformed[0]} operation="SiLU" />
    <HybridFlowMatrix matrix={trace.parameters.inputWeight} rowNames={['projected₀', 'projected₁', 'gate₀', 'gate₁']} columnNames={['input₀', 'input₁']} label="Learned input projection W: four outputs by two input coordinates; all four biases 0" />
    <HybridFlowMatrix matrix={[[...trace.window[0], trace.parameters.convolutionWeight[0][0], trace.parameters.convolutionWeight[0][1], trace.parameters.convolutionWeight[0][2], trace.convolution[0], trace.transformed[0]], [...trace.window[1], ...trace.parameters.convolutionWeight[1], trace.convolution[1], trace.transformed[1]]]}
      rowNames={['channel 0', 'channel 1']} columnNames={['t−2', 't−1', 'current', 'kernel₀', 'kernel₁', 'kernel₂', 'weighted sum', 'u = SiLU(sum)']} label="Each channel's causal window, its own three learned kernel coefficients (biases 0), the weighted sum and the transformed input u" />
  </figure>;
}

export function HybridSelectiveCoefficientsDrawing({ trace = hybridTinySelectiveStep() }) {
  return <figure data-figure="hybrid-selective-coefficients" aria-label="Projections and RMS gains create the current positive timesteps and write and read coordinates">
    <HybridDotCircuit id="timestep-projection-circuit" label="Current transformed inputs form timestep precursor zero before softplus" inputs={trace.transformed} weights={trace.parameters.deltaWeight[0]} bias={trace.parameters.deltaBias[0]} output={trace.deltaPre[0]} inputRole="computed" inputNames={['u₀', 'u₁']} biasName="learned bias" outputName="Δ precursor₀" />
    <HybridUnaryCircuit id="positive-timestep-circuit" label="Softplus converts the current precursor into a positive timestep" input={trace.deltaPre[0]} output={trace.delta[0]} operation="softplus" />
    <HybridDotCircuit id="write-projection-circuit" label="Current transformed inputs form write precursor zero before RMS normalization" inputs={trace.transformed} weights={trace.parameters.writeWeight[0]} output={trace.writePre[0]} inputRole="computed" inputNames={['u₀', 'u₁']} outputName="B precursor₀" />
    <HybridRmsCircuit pre={trace.writePre} norm={trace.writeNorm} gains={trace.parameters.writeGain} name="B" />
    <HybridFlowTable caption="Timestep, write and read coefficients for both channels or state coordinates (all RMS gains 1, ε = 0.000001)"
      headings={['quantity', 'learned matrix row', 'bias', 'precursor', 'after softplus or RMS']}
      rows={[
        ...[0, 1].map(index => [`Δ${sub(index)}`, `[${trace.parameters.deltaWeight[index].map(value => number(value)).join(', ')}]`, number(trace.parameters.deltaBias[index]), number(trace.deltaPre[index], 6), number(trace.delta[index], 6)]),
        ...[0, 1].map(index => [`B${sub(index)}`, `[${trace.parameters.writeWeight[index].map(value => number(value)).join(', ')}]`, '0', number(trace.writePre[index], 6), number(trace.writeNorm.values[index], 6)]),
        ...[0, 1].map(index => [`C${sub(index)}`, `[${trace.parameters.readWeight[index].map(value => number(value)).join(', ')}]`, '0', number(trace.readPre[index], 6), number(trace.readNorm.values[index], 6)]),
      ]} />
  </figure>;
}

export function HybridSelectiveStateDrawing({ trace = hybridTinySelectiveStep() }) {
  const rows = ['channel 0', 'channel 1'], columns = ['state coordinate 0', 'state coordinate 1'];
  return <figure data-figure="hybrid-selective-state" aria-label="Elementwise retention plus current outer write produces the new state; read contraction, direct skip and output gate follow">
    <HybridStateCellCircuit old={1} delta={trace.delta[0]} rate={-1} decay={trace.decay[0][0]} retained={trace.retained[0][0]} u={trace.transformed[0]} write={trace.writeNorm.values[0]} written={trace.written[0][0]} next={trace.state[0][0]} />
    <HybridFlowTable caption="Every state cell: H has a channel row and a state-coordinate column"
      headings={['cell', 'learned A', 'old H', 'decay exp(ΔA)', 'retained', 'write Δ·u·B', 'new H']}
      rows={[0, 1].flatMap(channel => [0, 1].map(state => [`H[${channel},${state}]`, number([[-1, -2], [-1, -2]][channel][state]), number([[1, 2], [-1, .5]][channel][state]), number(trace.decay[channel][state], 6), number(trace.retained[channel][state], 6), number(trace.written[channel][state], 6), number(trace.state[channel][state], 6)]))} />
    <HybridDirectSkipCircuit trace={trace} />
    <HybridDotCircuit id="state-read-circuit" label="Both cells of the new channel zero state meet their read coefficients before the direct skip is added" inputs={trace.state[0]} weights={trace.readNorm.values} bias={trace.parameters.skip[0] * trace.transformed[0]} output={trace.value[0]} inputRole="computed" weightRole="computed" biasRole="computed" biasName="skip D₀u₀" additionLabel="skip" inputNames={['H[0,0]', 'H[0,1]']} outputName="read₀" />
    <HybridGateOutputCircuitFor trace={trace} />
    <HybridFlowMatrix matrix={[trace.contraction, trace.parameters.skip, trace.transformed, trace.value, trace.gate, trace.gateActivated, trace.gated, trace.output]} rowNames={['sum over C × H', 'learned direct skip D', 'current transformed u', 'read = sum + D × u', 'gate precursor', 'SiLU(gate precursor)', 'read × activated gate', 'output (identity Wout)']} columnNames={['channel 0', 'channel 1']} label="The read contraction, direct path and gate for both channels" />
  </figure>;
}

/* ---------------------------------------------------------------- §3 deeper */

export function HybridAffineScanDrawing() {
  const maps = [{ a: .5, b: 2 }, { a: .25, b: -1 }, { a: .8, b: .2 }];
  const pair = hybridFlowCompose(maps[0], maps[1]), all = hybridFlowCompose(pair, maps[2]);
  return <HybridFlowDrawing id="affine-scan" label="A tree composes the same ordered affine maps before applying them to the starting state" height={410}
    caption="Each box is one update h ↦ ah + b in arrival order. Each ∘ node runs its left map first, then its right map.">
    {maps.map((map, index) => <g key={index}>
      <HybridFlowLabel x={72 + index * 145} y={26} anchor="middle">map {index + 1}</HybridFlowLabel>
      <rect x={10 + index * 145} y={40} width={125} height={75} fill="none" stroke={hybridFlowRoles.computed} />
      <HybridFlowLabel x={72 + index * 145} y={67} role="computed" anchor="middle">a = {number(map.a)}</HybridFlowLabel>
      <HybridFlowLabel x={72 + index * 145} y={98} role="computed" anchor="middle">b = {number(map.b)}</HybridFlowLabel>
    </g>)}
    <HybridFlowWire points={[[72, 116], [72, 151], [130, 151], [130, 184]]} />
    <HybridFlowWire points={[[217, 116], [217, 151], [170, 151], [170, 184]]} />
    <HybridFlowOperation x={150} y={207} name="right ∘ left" width={140} />
    <HybridFlowLabel x={150} y={258} role="computed" anchor="middle">pair ({number(pair.a)}, {number(pair.b)})</HybridFlowLabel>
    <HybridFlowWire points={[[150, 268], [150, 300], [270, 300], [270, 322]]} />
    <HybridFlowWire points={[[362, 116], [362, 300], [310, 300], [310, 322]]} />
    <HybridFlowOperation x={290} y={345} name="right ∘ left" width={140} />
    <HybridFlowLabel x={290} y={396} role="computed" anchor="middle">all ({number(all.a)}, {number(all.b)})</HybridFlowLabel>
  </HybridFlowDrawing>;
}

export function HybridDiagonalOrderDrawing() {
  const result = hybridFlowDeltaContrast();
  return <figure data-figure="hybrid-diagonal-order" aria-label="Unequal forgetting coefficients and the key correction can produce different old-state transitions in different orders">
    <HybridFlowMatrix matrix={result.matrix} rowNames={['key feature 0', 'key feature 1']} columnNames={['value coordinate 0', 'value coordinate 1']} label="Carried associative state S, key feature by value coordinate" />
    <HybridFlowTable caption="Current key, message and diagonal forgetting gate; correction strength β = 0.5" headings={['vector', 'coordinate 0', 'coordinate 1']}
      rows={[['unit key k', number(result.key[0]), number(result.key[1])], ['message v', number(result.message[0]), number(result.message[1])], ['forget gate α', number(result.gate[0]), number(result.gate[1])]]} />
    <HybridFlowMatrix matrix={result.forgetThenCorrect} rowNames={['feature 0', 'feature 1']} columnNames={['value 0', 'value 1']} label="Forget the old state, then correct its read: (I − βkkᵀ)diag(α)S + βkvᵀ" />
    <HybridFlowMatrix matrix={result.correctThenForget} rowNames={['feature 0', 'feature 1']} columnNames={['value 0', 'value 1']} label="Swap only the order of the two old-state operators, keeping the same write: diag(α)(I − βkkᵀ)S + βkvᵀ" />
    <figcaption>Maximum absolute cell change {number(result.difference)}. The outer write is identical on both paths; the mismatch isolates the order of the two old-state transformations.</figcaption>
  </figure>;
}

/* ---------------------------------------------------------------- §4 attention */

export function HybridAttentionAnatomyDrawing() {
  const keys = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], query = [Math.sqrt(3) * Math.log(9), 0, 0];
  const masses = [9, 1, 1], weights = masses.map(value => value / 11), values = [2, 7, 4];
  return <figure data-figure="hybrid-attention-anatomy" aria-label="A query, three separately stored keys and values, scaled scores, probabilities and read contributions">
    <HybridFlowArray values={query} names={['query feature A', 'query feature B', 'query feature C']} label="Constructed current three-coordinate query" role="input" />
    <HybridFlowMatrix matrix={keys} rowNames={['record A', 'record B', 'record C']} columnNames={['key feature A', 'key feature B', 'key feature C']} label="Three stored keys in the same coordinate basis" />
    <HybridFlowMatrix matrix={values.map((value, index) => [value, index === 0 ? Math.log(9) : 0, masses[index], weights[index], weights[index] * value])} rowNames={['A', 'B', 'C']} columnNames={['stored value', 'q·k / √3', 'exp mass', 'mass / 11', 'weight × value']} label="One complete current attention row, including the current record C" />
    <HybridFlowArray values={[29 / 11]} names={['sum of value contributions']} label="Attention read" />
    <figcaption>The vectors are constructed teaching inputs whose scaled dot products reproduce the scores of §1 exactly; they are not trained Jamba parameters. No future key is stored in this row.</figcaption>
  </figure>;
}

export function HybridGroupedHeadsDrawing() {
  const rowY = head => 210 + head * 190;
  return <HybridFlowDrawing id="grouped-heads" label="Four separately computed query heads address the same stored key and value head through four distinct reads" height={890}
    caption="The K bus on the left and the V bus on the right reach every read. Each query arrow enters only its own read; query arrows never merge. Each read computes its own scores, weights and output.">
    {['K', 'V'].map((name, index) => <g key={name}>
      <HybridFlowLabel x={60 + index * 320} y={26} anchor="middle" role="computed">shared {name}</HybridFlowLabel>
      <rect x={10 + index * 320} y={40} width={100} height={80} fill="none" stroke={hybridFlowRoles.computed} />
      {[1, 2, 3].map(row => <line key={row} x1={10 + index * 320} x2={110 + index * 320} y1={40 + row * 20} y2={40 + row * 20} stroke={hybridFlowRoles.computed} />)}
    </g>)}
    {[0, 1, 2, 3].map(head => {
      const y = rowY(head);
      return <g key={head}>
        <HybridFlowValue x={220} y={y - 66} value={`q${sub(head)}`} radius={24} name={`query ${head}`} nameAt="left" />
        <HybridFlowWire points={[[220, y - 42], [220, y - 23]]} />
        <HybridFlowOperation x={220} y={y} name="read" width={100} />
        <HybridFlowWire role="computed" points={[[40, 121], [40, y], [169, y]]} />
        <HybridFlowWire role="computed" points={[[400, 121], [400, y], [271, y]]} />
        <HybridFlowWire points={[[220, y + 22], [220, y + 37]]} />
        <HybridFlowValue x={220} y={y + 62} value={`o${sub(head)}`} radius={24} name={`output ${head}`} nameAt="right" />
      </g>;
    })}
  </HybridFlowDrawing>;
}

export function HybridCausalPairsDrawing({ length = 5 }) {
  return <HybridFlowDrawing id="causal-pairs" label="The permitted query-key pairs form a lower triangle and one appended decoding row" height={398}>
    <HybridFlowLabel x={115} y={26}>stored key position →</HybridFlowLabel>
    {Array.from({ length: length + 1 }, (_, key) => <HybridFlowLabel key={key} x={146 + key * 50} y={60} anchor="middle">{key}</HybridFlowLabel>)}
    {Array.from({ length: length + 1 }, (_, query) => <g key={query}>
      <HybridFlowLabel x={91} y={98 + query * 43} anchor="end">q{sub(query)}</HybridFlowLabel>
      {Array.from({ length: length + 1 }, (_, key) => <rect key={key} x={127 + key * 50} y={74 + query * 43} width={38} height={32} fill={key <= query ? '#171020' : '#151515'} stroke={key <= query ? (query === length ? '#fff' : hybridFlowRoles.computed) : '#444'} strokeWidth={query === length && key <= query ? 2 : 1} />)}
    </g>)}
    <HybridFlowLabel x={12} y={361}>Violet: {length * (length + 1) / 2} permitted prompt pairs.</HybridFlowLabel>
    <HybridFlowLabel x={12} y={386}>White outline: {length + 1} pairs for the new query.</HybridFlowLabel>
  </HybridFlowDrawing>;
}

/* ---------------------------------------------------------------- §5 storage */

export function HybridCacheAnatomyDrawing() {
  return <HybridFlowDrawing id="storage-anatomy" label="Recurrent state has channel and state-coordinate axes; short history has recent-position slots; K and V append full position rows" height={470}
    caption="Representative cutaway axes show storage shapes, not activation values. Each depth layer and each request owns a separate bundle; model weights are shared, and temporary work has a separate lifetime.">
    <HybridFlowLabel x={10} y={24} role="computed">selective state H</HybridFlowLabel>
    <HybridFlowLabel x={10} y={50}>channels ↓ states →</HybridFlowLabel>
    {Array.from({ length: 4 }, (_, channel) => Array.from({ length: 3 }, (_, state) => <rect key={`h${channel}-${state}`} x={12 + state * 46} y={66 + channel * 36} width={40} height={30} fill="#171020" stroke={hybridFlowRoles.computed} />))}
    <HybridFlowLabel x={240} y={24} role="computed">short history</HybridFlowLabel>
    <HybridFlowLabel x={240} y={50}>channels ↓ slots →</HybridFlowLabel>
    {Array.from({ length: 4 }, (_, channel) => Array.from({ length: 2 }, (_, slot) => <rect key={`c${channel}-${slot}`} x={242 + slot * 52} y={66 + channel * 36} width={46} height={30} fill="#171020" stroke={hybridFlowRoles.computed} />))}
    {['K', 'V'].map((name, bank) => <g key={name}>
      <HybridFlowLabel x={12 + bank * 230} y={238} role="computed">{name} bank</HybridFlowLabel>
      {Array.from({ length: 4 }, (_, position) => <g key={position}><rect x={12 + bank * 230} y={252 + position * 36} width={150} height={30} fill="#171020" stroke={hybridFlowRoles.computed} /><HybridFlowLabel x={87 + bank * 230} y={273 + position * 36} anchor="middle">row {position}</HybridFlowLabel></g>)}
      <HybridFlowWire points={[[87 + bank * 230, 397], [87 + bank * 230, 425]]} />
      <rect x={12 + bank * 230} y={429} width={150} height={30} fill="#152a3a" stroke={hybridFlowRoles.input} />
      <HybridFlowLabel x={87 + bank * 230} y={450} role="input" anchor="middle">append</HybridFlowLabel>
    </g>)}
  </HybridFlowDrawing>;
}

/* ---------------------------------------------------------------- §7 feed-forward and experts */

export function HybridSwiGluDrawing() {
  const input = [1, 2], gateWeights = [[1, 0], [0, -1]], upWeights = [[1, 1], [-1, 1]], downWeights = [[1, .5], [.25, -1]];
  const gate = [1, -2], up = [3, 1], activated = gate.map(value => value / (1 + Math.exp(-value))), hidden = activated.map((value, index) => value * up[index]);
  const output = downWeights.map(row => sum(row.map((value, index) => value * hidden[index])));
  return <figure data-figure="hybrid-swiglu" aria-label="One constructed two-coordinate gated feed-forward operator">
    <HybridFlowDrawing id="swiglu-projections" label="One vector takes parallel learned gate and up projections" height={300}
      caption="Both branches read the same input x. Matrix rows are outputs and columns are inputs.">
      <HybridFlowLabel x={10} y={124} role="input">input x</HybridFlowLabel>
      <HybridCells x={10} y={136} rows={input.map(value => [value])} role="input" fill="#0d1a22" />
      <HybridFlowWire points={[[56, 168], [86, 168], [86, 98], [116, 98]]} />
      <HybridFlowWire points={[[86, 168], [86, 238], [116, 238]]} />
      <HybridMatrixGlyph x={120} y={64} matrix={gateWeights} name="learned Wg" />
      <HybridMatrixGlyph x={120} y={204} matrix={upWeights} name="learned Wu" />
      <HybridFlowWire points={[[224, 98], [286, 98]]} />
      <HybridFlowWire points={[[224, 238], [286, 238]]} />
      <HybridFlowLabel x={290} y={52} role="computed">gate</HybridFlowLabel>
      <HybridCells x={290} y={64} rows={gate.map(value => [value])} />
      <HybridFlowLabel x={290} y={192} role="computed">up</HybridFlowLabel>
      <HybridCells x={290} y={204} rows={up.map(value => [value])} />
    </HybridFlowDrawing>
    <HybridFlowDrawing id="swiglu-products" label="Only the gate branch passes through SiLU; each activated gate meets the matching up coordinate" height={330}
      caption="Coordinate by coordinate: SiLU(gateᵢ) × upᵢ is hiddenᵢ. Gate and up values meet only at their own coordinate's ×.">
      {[0, 1].map(index => {
        const y = 60 + index * 150;
        return <g key={index}>
          <HybridFlowValue x={45} y={y} value={gate[index]} name={`gate${sub(index)}`} radius={28} digits={2} />
          <HybridFlowWire points={[[73, y], [97, y]]} />
          <HybridFlowOperation x={130} y={y} name="SiLU" width={64} />
          <HybridFlowWire points={[[162, y], [189, y]]} />
          <HybridFlowValue x={218} y={y} value={activated[index]} name={`SiLU(gate${sub(index)})`} radius={28} digits={2} />
          <HybridFlowWire points={[[246, y], [277, y]]} />
          <HybridFlowOperation x={300} y={y} name="×" width={44} />
          <HybridFlowValue x={300} y={y + 72} value={up[index]} name={`up${sub(index)}`} nameAt="right" radius={26} digits={2} />
          <HybridFlowWire points={[[300, y + 46], [300, y + 23]]} />
          <HybridFlowWire points={[[322, y], [353, y]]} />
          <HybridFlowValue x={382} y={y} value={hidden[index]} name={`hidden${sub(index)}`} radius={28} digits={2} />
        </g>;
      })}
    </HybridFlowDrawing>
    <HybridFlowDrawing id="swiglu-down" label="The learned down matrix combines both hidden coordinates into each output coordinate" height={170}>
      <HybridFlowLabel x={10} y={52} role="computed">hidden</HybridFlowLabel>
      <HybridCells x={10} y={64} rows={hidden.map(value => [value])} digits={2} w={64} />
      <HybridFlowWire points={[[70, 98], [116, 98]]} />
      <HybridMatrixGlyph x={120} y={64} matrix={downWeights} name="learned Wd" />
      <HybridFlowWire points={[[224, 98], [286, 98]]} />
      <HybridFlowLabel x={290} y={52} role="computed">output</HybridFlowLabel>
      <HybridCells x={290} y={64} rows={output.map(value => [value])} digits={2} w={64} />
    </HybridFlowDrawing>
    <HybridFlowMatrix matrix={[gate, up, activated, hidden, output]} rowNames={['gate precursor', 'up value', 'SiLU(gate)', 'hidden = SiLU(gate) × up', 'output = Wd × hidden']} columnNames={['coordinate 0', 'coordinate 1']} label="The same values with more decimal places" />
    <figcaption>All coefficients are constructed for this example and all biases are 0. Gate, up and down matrices belong to the current position's FFN; they do not store an input history.</figcaption>
  </figure>;
}

export function HybridExpertBankDrawing({ selected = [0, 1] }) {
  return <HybridFlowDrawing id="expert-bank" label="All four expert matrix triples are stored; only the selected triples execute for the current token" height={300}
    caption="Solid amber triples run for this token; dashed grey triples stay stored and can run for other tokens. Active for one token and stored in memory are different counts.">
    {[0, 1, 2, 3].map(expert => {
      const ox = 10 + (expert % 2) * 222, oy = 30 + Math.floor(expert / 2) * 140, on = selected.includes(expert);
      return <g key={expert}>
        <HybridFlowLabel x={ox} y={oy} color={on ? hybridFlowRoles.parameter : '#aaa'}>expert E{sub(expert)}</HybridFlowLabel>
        {['gate', 'up', 'down'].map((name, index) => <g key={name}>
          <rect x={ox + index * 68} y={oy + 14} width={62} height={56} fill={on ? '#2a2010' : '#0d0d0d'} stroke={on ? hybridFlowRoles.parameter : '#777'} strokeDasharray={on ? undefined : '5 4'} />
          <HybridFlowLabel x={ox + 31 + index * 68} y={oy + 48} anchor="middle" color={on ? hybridFlowRoles.parameter : '#aaa'}>{name}</HybridFlowLabel>
        </g>)}
        <HybridFlowLabel x={ox} y={oy + 98} color={on ? '#eee' : '#aaa'}>{on ? 'runs now' : 'stored only'}</HybridFlowLabel>
      </g>;
    })}
  </HybridFlowDrawing>;
}

/* ---------------------------------------------------------------- §8 precision */

export function HybridPrecisionDrawing() {
  return <HybridFlowDrawing id="weight-precision" label="Selected int8 weight tiles are dequantized to the compute dtype before their matrix product; activation range is a separate issue" height={290}
    caption="Upper route: stored integer weights of the selected experts are scaled back inside the kernel and multiplied in BF16. Lower route: the activation range is independent of stored weight bytes. FP16's largest finite magnitude is 65504; BF16 has a wider exponent range but fewer fraction bits, so a wider range does not mean finer precision.">
    <HybridFlowLabel x={8} y={24}>weight storage (selected experts)</HybridFlowLabel>
    {[[8, 'INT8 tile', 'parameter'], [156, '× scale', 'computed'], [304, 'BF16 product', 'computed']].map(([x, name, role], index) => <g key={name}>
      <rect x={x} y={44} width={128} height={70} fill="none" stroke={hybridFlowRoles[role]} />
      <HybridFlowLabel x={x + 64} y={85} anchor="middle">{name}</HybridFlowLabel>
      {index < 2 && <HybridFlowWire points={[[x + 129, 79], [x + 147, 79]]} />}
    </g>)}
    <HybridFlowLabel x={8} y={170}>FP16 finite activation range</HybridFlowLabel>
    <line x1={40} x2={400} y1={222} y2={222} stroke={hybridFlowRoles.forward} />
    {[[40, '−65504'], [220, '0'], [400, '65504']].map(([x, label]) => <g key={label}>
      <line x1={x} x2={x} y1={212} y2={232} stroke={hybridFlowRoles.operation} />
      <HybridFlowLabel x={x} y={262} anchor="middle">{label}</HybridFlowLabel>
    </g>)}
  </HybridFlowDrawing>;
}

/* ---------------------------------------------------------------- §10 request state */

export function HybridRequestForkDrawing() {
  return <HybridFlowDrawing id="request-fork" label="A request prefix produces two independent continuation bundles; a separate request cannot share mutable state" height={320}
    caption="Request R has processed three points under one model identity and input basis. Each branch is a deep clone with its own tensor storage, appended suffix and offset. A different request S has its own prefix bundle: compatible shapes do not establish the same input identity. Rewind appended K/V by truncating rows; rewind recurrent H by restoring a snapshot or recomputing the prefix. Clone before mutation and reject a wrong model, basis, batch or offset first.">
    <HybridFlowLabel x={220} y={26} anchor="middle" role="input">request R, offset 3</HybridFlowLabel>
    <rect x={70} y={40} width={300} height={110} fill="none" stroke={hybridFlowRoles.computed} />
    <HybridFlowLabel x={220} y={72} anchor="middle">R prefix bundle</HybridFlowLabel>
    <HybridFlowLabel x={220} y={102} anchor="middle" role="computed">H, history, K/V</HybridFlowLabel>
    <HybridFlowLabel x={220} y={132} anchor="middle">per-layer tensors</HybridFlowLabel>
    {[110, 330].map((x, index) => <g key={x}>
      <HybridFlowWire points={[[220, 151], [220, 175], [x, 175], [x, 206]]} />
      <rect x={x - 100} y={210} width={200} height={100} fill="none" stroke={hybridFlowRoles.computed} />
      <HybridFlowLabel x={x} y={240} anchor="middle">R branch {index + 1}</HybridFlowLabel>
      <HybridFlowLabel x={x} y={270} anchor="middle" role="computed">own tensors</HybridFlowLabel>
      <HybridFlowLabel x={x} y={298} anchor="middle">own suffix</HybridFlowLabel>
    </g>)}
  </HybridFlowDrawing>;
}

/* ---------------------------------------------------------------- §11 other hybrids */

function Strip({ x, y, name, role = 'computed', cells = 4, w = 28 }) {
  return <g>
    <HybridFlowLabel x={x} y={y - 10} role={role}>{name}</HybridFlowLabel>
    {Array.from({ length: cells }, (_, cell) => <rect key={cell} x={x + cell * w} y={y} width={w - 4} height={26} fill="none" stroke={hybridFlowRoles[role]} />)}
  </g>;
}

export function HybridAlternativeRoutesDrawing({ part = 'serial' }) {
  if (part === 'serial') return <HybridFlowDrawing id="route-serial" label="Serial composition: the later operation receives the earlier operation's output" height={175}
    caption="Serial: the attention read receives the vector that the state update produced, not the raw layer input.">
    <Strip x={10} y={44} name="layer input" role="input" />
    <HybridFlowWire points={[[122, 57], [168, 57]]} />
    <HybridFlowOperation x={230} y={57} name="state update" width={120} />
    <HybridFlowWire points={[[290, 57], [306, 57]]} />
    <Strip x={310} y={44} name="transformed" />
    <HybridFlowWire points={[[364, 71], [364, 140], [303, 140]]} />
    <HybridFlowOperation x={230} y={140} name="attention read" width={140} />
    <HybridFlowWire points={[[160, 140], [126, 140]]} />
    <Strip x={10} y={127} name="later output" />
  </HybridFlowDrawing>;
  if (part === 'shared') return <HybridFlowDrawing id="route-shared" label="Shared weights: two invocations of one module receive two different current inputs" height={370}
    caption="One amber weight block is reused at two depths. Each invocation concatenates its own current representation with the input embedding and computes new activations and keys. The weight arrows reuse coefficients, not an earlier key bank.">
    <rect x={210} y={20} width={90} height={60} fill="none" stroke={hybridFlowRoles.parameter} />
    {[1, 2].map(row => <line key={row} x1={210} x2={300} y1={20 + row * 20} y2={20 + row * 20} stroke={hybridFlowRoles.parameter} />)}
    <HybridFlowLabel x={200} y={56} role="parameter" anchor="end">shared W</HybridFlowLabel>
    {[110, 250].map((y0, index) => <g key={y0}>
      <Strip x={10} y={y0 + 20} name={`depth input x${index ? '²' : '¹'}`} cells={3} w={26} />
      <Strip x={10} y={y0 + 82} name="embedding" role="input" cells={3} w={26} />
      <HybridFlowWire points={[[84, y0 + 33], [140, y0 + 33], [140, y0 + 47]]} />
      <HybridFlowWire points={[[84, y0 + 95], [140, y0 + 95], [140, y0 + 81]]} />
      <HybridFlowOperation x={140} y={y0 + 64} name="concat" width={70} />
      <HybridFlowWire points={[[175, y0 + 64], [196, y0 + 64]]} />
      <HybridFlowOperation x={255} y={y0 + 64} name="same module" width={116} />
      <HybridFlowWire points={[[313, y0 + 64], [338, y0 + 64]]} />
      <Strip x={342} y={y0 + 51} name={`output ${index + 1}`} cells={3} w={26} />
      {index === 0 ? <HybridFlowWire role="parameter" points={[[255, 81], [255, y0 + 41]]} />
        : <HybridFlowWire role="parameter" points={[[301, 50], [430, 50], [430, y0 + 20], [255, y0 + 20], [255, y0 + 41]]} />}
    </g>)}
  </HybridFlowDrawing>;
  if (part === 'window') return <HybridFlowDrawing id="route-window" label="Windowed read: query 5 can address only rows 3 to 5" height={250}
    caption="With a window of three positions, query 5 has direct read arrows from rows 3–5 only. Rows 0–2 have no direct arrow; earlier information can still arrive through carried state.">
    {[0, 1, 2, 3, 4, 5].map(position => {
      const x = 10 + (position % 3) * 140, y = position < 3 ? 20 : 90, on = position >= 3;
      return <g key={position}>
        <rect x={x} y={y} width={120} height={40} fill={on ? '#171020' : '#151515'} stroke={on ? hybridFlowRoles.computed : '#555'} strokeDasharray={on ? undefined : '5 4'} />
        <HybridFlowLabel x={x + 60} y={y + 26} anchor="middle" color={on ? hybridFlowRoles.computed : '#999'}>row {position}</HybridFlowLabel>
        {on && <HybridFlowWire points={[[x + 60, 131], [x + 60, 165], [220, 165], [220, 196]]} />}
      </g>;
    })}
    <HybridFlowOperation x={220} y={219} name="query 5 read" width={150} />
  </HybridFlowDrawing>;
  return <><HybridFlowDrawing id="route-parallel" label="Parallel fusion: the same layer input feeds both branches before their scaled outputs are added" height={350}
    caption="Parallel: both branches receive the same layer input. Each output is normalized and rescaled before one addition combines them.">
    <Strip x={164} y={30} name="same layer input" role="input" />
    <HybridFlowWire points={[[220, 57], [220, 76], [110, 76], [110, 98]]} />
    <HybridFlowWire points={[[220, 76], [330, 76], [330, 98]]} />
    <HybridFlowOperation x={110} y={121} name="state update" width={130} />
    <HybridFlowOperation x={330} y={121} name="attention read" width={150} />
    {[110, 330].map(x => <g key={x}>
      <HybridFlowWire points={[[x, 144], [x, 181]]} />
      <HybridFlowOperation x={x} y={204} name="normalize × scale" width={190} />
      <HybridFlowWire points={[[x, 227], [x, 262], [x < 220 ? 200 : 240, 262], [x < 220 ? 200 : 240, 285]]} />
    </g>)}
    <HybridFlowOperation x={220} y={308} name="add" width={70} />
  </HybridFlowDrawing>
  <HybridFlowDrawing id="learned-prefix" label="Learned starting tokens precede the input sequence; their weights are not new external records" height={160}
    caption="The learned starting tokens are parameters placed before the input sequence; the whole prefixed sequence then passes through the defined branches.">
    <HybridFlowLabel x={10} y={24} role="parameter">learned starting tokens</HybridFlowLabel>
    <HybridFlowLabel x={226} y={52} role="input">input sequence</HybridFlowLabel>
    {[0, 1, 2, 3, 4, 5].map(index => <g key={index}><rect x={10 + index * 72} y={66} width={66} height={39} fill="none" stroke={hybridFlowRoles[index < 3 ? 'parameter' : 'input']} /><HybridFlowLabel x={43 + index * 72} y={92} role={index < 3 ? 'parameter' : 'input'} anchor="middle">{index < 3 ? `meta${sub(index)}` : `x${sub(index - 3)}`}</HybridFlowLabel></g>)}
    <HybridFlowWire points={[[20, 135], [420, 135]]} />
  </HybridFlowDrawing></>;
}

export function HybridSharedWeightsDrawing() {
  return <figure data-figure="hybrid-shared-weight-counterexample" aria-label="The same learned identity projection gives different keys for two different depth inputs">
    <HybridFlowDrawing id="shared-keys" label="Both inputs pass through the same projection but give different keys" height={215}
      caption="One constructed shared projection W, the 2 × 2 identity with zero bias, receives two different current representations. Identical parameters alone do not imply identical key values.">
      {[[110, '[1, 0]', 'key¹ = [1, 0]', 'invocation 1'], [330, '[0, 1]', 'key² = [0, 1]', 'invocation 2']].map(([x, input, key, name]) => <g key={key}>
        <HybridFlowLabel x={x} y={22} anchor="middle">{name}</HybridFlowLabel>
        <HybridFlowLabel x={x} y={52} role="input" anchor="middle">input {input}</HybridFlowLabel>
        <HybridFlowWire points={[[x, 64], [x, 96]]} />
        <HybridFlowOperation x={x} y={119} name="shared W" width={110} />
        <HybridFlowWire points={[[x, 142], [x, 174]]} />
        <HybridFlowLabel x={x} y={200} role="computed" anchor="middle">{key}</HybridFlowLabel>
      </g>)}
    </HybridFlowDrawing>
  </figure>;
}

export function HybridApplicationInterventionsDrawing() {
  const record = (x, y, key, value) => <g>
    <rect x={x} y={y} width={190} height={66} fill="none" stroke={hybridFlowRoles.input} />
    <HybridFlowLabel x={x + 12} y={y + 26} role="input">{key}</HybridFlowLabel>
    <HybridFlowLabel x={x + 12} y={y + 54} role="input">{value}</HybridFlowLabel>
  </g>;
  return <>
    <HybridFlowDrawing id="intervention-address" label="Address-sensitive test: the same report with one changed identifier" height={120}
      caption="Address test: one identifier changes and nothing else. For “which part does this report identify?”, the expected answer changes from P17 to P71, citing that record.">
      <HybridFlowLabel x={220} y={24} anchor="middle">edit key</HybridFlowLabel>
      {record(10, 40, 'part P17', 'bearing fault')}
      {record(240, 40, 'part P71', 'bearing fault')}
      <HybridFlowWire points={[[201, 73], [239, 73]]} />
    </HybridFlowDrawing>
    <HybridFlowDrawing id="intervention-order" label="Order-sensitive test: the same two records in reversed arrival order" height={236}
      caption="Order test: the same two records arrive in opposite orders. Under a stated latest-record rule the left stream answers 0.01 and the right stream 0.1; the rule and evidence must be explicit. Neither drawing is a measured language-model result.">
      <HybridFlowLabel x={10} y={22}>arrival order ↓</HybridFlowLabel>
      {record(10, 40, 'setting', 'rate = 0.1')}
      {record(10, 160, 'correction', 'rate = 0.01')}
      {record(240, 40, 'correction', 'rate = 0.01')}
      {record(240, 160, 'setting', 'rate = 0.1')}
      <HybridFlowWire points={[[105, 107], [105, 159]]} />
      <HybridFlowWire points={[[335, 107], [335, 159]]} />
    </HybridFlowDrawing>
  </>;
}
