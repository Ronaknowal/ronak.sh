import { useId, useLayoutEffect, useRef, useState } from 'react';
import { convexHull } from '../../data/hopfield-memory-models.js';
import './neural-lesson-elements.css';
import './hopfield-memory-labs.css';

/* Drawing parts for the Hopfield lesson. Every drawing is 320 units wide and grows with the
 * reader's font size, so its labels stay readable at every width.
 *
 * Colours (Deep Learning visual vocabulary): inputs and stored rows cyan, learned numbers amber,
 * computed numbers violet, gradients orange. In grids of +1 and −1, amber is +1 and blue is −1. */
export const memoryColors = { input: '#7dd5e9', parameter: '#e6b854', computed: '#c7a5ee', gradient: '#eba36f', neutral: '#ddd', negative: '#8ea8ff', other: '#f0a0bd' };

const raised = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Printed numbers: a real minus sign, no trailing zeros, tiny values as a power of ten. */
export const f = (value, digits = 6) => {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) < 1e-12) return '0';
  if (Math.abs(value) < 10 ** -digits) {
    const [head, power] = value.toExponential(1).split('e-');
    return `${Number(head)}×10⁻${[...power].map(d => raised[d]).join('')}`.replace(/^-/, '−');
  }
  return Number(value.toFixed(digits)).toString().replace('-', '−');
};
export const vec = (values, digits = 5) => `[${values.map(v => f(v, digits)).join(', ')}]`;
export const whole = value => value.toLocaleString('en-US');

export function MemoryFigure({ title, width = 320, height, children, description }) {
  return <figure className="hm-figure"><svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', maxWidth: `${width / 16}rem` }} role="img" aria-label={title}>{children}</svg>{description && <figcaption>{description}</figcaption>}</figure>;
}
export function Arrow({ x1, y1, x2, y2, color = '#888', dashed = false }) {
  const a = Math.atan2(y2 - y1, x2 - x1), size = 6;
  return <g stroke={color} fill="none"><line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? '5 4' : undefined} /><path d={`M${x2 - size * Math.cos(a - .45)},${y2 - size * Math.sin(a - .45)}L${x2},${y2}L${x2 - size * Math.cos(a + .45)},${y2 - size * Math.sin(a + .45)}`} /></g>;
}
export function Node({ x, y, width = 70, height = 36, lines, color = '#ddd' }) {
  return <g><rect x={x} y={y} width={width} height={height} rx="5" fill="#0b0b0b" stroke={color} />{lines.map((line, i) => <text key={i} x={x + width / 2} y={y + height / 2 + (i - (lines.length - 1) / 2) * 16 + 5} textAnchor="middle">{line}</text>)}</g>;
}

/** Marks in a plane have no printed names; the key below the drawing names them. */
export function Mark({ x, y, shape = 'circle', color, size = 6 }) {
  if (shape === 'cross') return <path d={`M${x - size} ${y - size}l${2 * size} ${2 * size}M${x - size} ${y + size}l${2 * size} ${-2 * size}`} stroke={color} strokeWidth="2.4" fill="none" />;
  if (shape === 'circle') return <circle cx={x} cy={y} r={size} fill={color} />;
  const points = { square: [[-1, -1], [1, -1], [1, 1], [-1, 1]], triangle: [[0, -1.25], [1.15, .95], [-1.15, .95]], diamond: [[0, -1.35], [1.35, 0], [0, 1.35], [-1.35, 0]] }[shape];
  return <polygon points={points.map(([a, b]) => `${x + a * size},${y + b * size}`).join(' ')} fill={color} />;
}
export function Key({ items }) {
  return <ul className="hm-key">{items.map(({ name, shape, color, dashed }) => <li key={name}><svg viewBox="0 0 26 16" aria-hidden="true">{shape ? <Mark x={13} y={8} size={5} shape={shape} color={color} /> : <line x1="1" x2="25" y1="8" y2="8" stroke={color} strokeWidth="2.6" strokeDasharray={dashed ? '5 4' : undefined} />}</svg><span>{name}</span></li>)}</ul>;
}

/** Lines over two named axes. A series with `at: [x, y, anchor]` prints its name at that point. */
export function MemoryPlot({ title, xLabel, yLabel, series, xTicks, yTicks, xDomain = [xTicks[0], xTicks.at(-1)], yDomain = [yTicks[0], yTicks.at(-1)] }) {
  const id = useId().replaceAll(':', ''), [x0, x1] = xDomain, [y0, y1] = yDomain, x = v => 52 + (v - x0) / (x1 - x0) * 250, y = v => 210 - (v - y0) / (y1 - y0) * 175;
  return <MemoryFigure title={title} height={264}><defs><clipPath id={id}><rect x="51" y="33" width="253" height="179" /></clipPath></defs>
    <path d="M52 35V210H302" stroke="#777" fill="none" /><text x="4" y="17">{yLabel} ↑</text><text x="177" y="256" textAnchor="middle">{xLabel} →</text>
    {xTicks.map(v => <text key={v} x={x(v)} y="234" textAnchor="middle">{f(v, 2)}</text>)}{yTicks.map(v => <text key={v} x="46" y={y(v) + 5} textAnchor="end">{f(v, 2)}</text>)}
    <g clipPath={`url(#${id})`}>{series.map((s, i) => <polyline key={i} points={s.points.map(v => `${x(v[0])},${y(v[1])}`).join(' ')} fill="none" stroke={s.color || memoryColors.computed} strokeWidth="2" strokeDasharray={s.dashed ? '5 4' : undefined} />)}</g>
    {series.filter(s => s.at).map(s => <text key={s.label} x={x(s.at[0])} y={y(s.at[1])} textAnchor={s.at[2] || 'start'} fill={s.color}>{s.label}</text>)}
  </MemoryFigure>;
}

/** One bar per row on a fixed scale. Its number is printed at the end of the bar. */
export function Bars({ title, labels, values, reference = null, maximum = 1, digits = 4, colors = [], color = memoryColors.computed, children }) {
  const x = v => 4 + v / maximum * 220;
  return <MemoryFigure title={title} height={values.length * 48 + 4}>{labels.map((label, i) => {
    const y = 17 + i * 48, end = Math.max(x(values[i]), reference ? x(reference[i]) : 0);
    return <g key={label}><text x="4" y={y}>{label}</text><line x1="4" y1={y + 6} x2="4" y2={y + 26} stroke="#888" /><rect x="4" y={y + 8} width={x(values[i]) - 4} height="16" fill={colors[i] || color} />{reference && <line x1={x(reference[i])} x2={x(reference[i])} y1={y + 5} y2={y + 27} stroke="#fff" strokeWidth="2" />}<text x={end + 7} y={y + 21}>{f(values[i], digits)}</text></g>;
  })}{children}</MemoryFigure>;
}
export const planeShapes = ['circle', 'triangle', 'square'];

/** Stored rows, the cue and its read in one plane, with the same scale on both axes. */
export function MemoryPlane({ title, memories, names = memories.map((_, i) => `memory ${i + 1}`), colors = [], q, read, readName = 'read', path = [], contours = [], selected = -1 }) {
  const id = useId().replaceAll(':', ''), limit = 2.2, x = v => 180 + v / limit * 125, y = v => 137 - v / limit * 125, point = p => `${x(p[0])},${y(p[1])}`, hull = convexHull(memories), ticks = [-2, -1, 0, 1, 2];
  return <><MemoryFigure title={title} height={306}><defs><clipPath id={id}><rect x="55" y="12" width="250" height="250" /></clipPath></defs>
    <g stroke="#2d2a26">{ticks.map(v => <path key={v} d={`M${x(v)} 12V262M55 ${y(v)}H305`} stroke={v ? undefined : '#666'} />)}</g>
    {ticks.map(v => <g key={v}><text x={x(v)} y="280" textAnchor="middle">{f(v)}</text><text x="48" y={y(v) + 5} textAnchor="end">{f(v)}</text></g>)}
    <text x="180" y="300" textAnchor="middle">first coordinate →</text><text transform="translate(18 137) rotate(-90)" textAnchor="middle">second coordinate →</text>
    <g clipPath={`url(#${id})`}>{contours.map((c, i) => <path key={i} d={c.segments.map(s => `M${point(s[0])}L${point(s[1])}`).join('')} fill="none" stroke="#5d5852" />)}
      {hull.length > 1 && <polygon points={hull.map(point).join(' ')} fill="none" stroke="#aaa" strokeWidth="1.5" />}
      {path.length > 1 && <polyline points={path.map(point).join(' ')} fill="none" stroke={memoryColors.computed} strokeWidth="2" />}{path.slice(1, -1).map((p, i) => <circle key={i} cx={x(p[0])} cy={y(p[1])} r="3" fill={memoryColors.computed} />)}
      {memories.map((p, i) => <g key={i}>{i === selected && <circle cx={x(p[0])} cy={y(p[1])} r="11" fill="none" stroke="#fff" strokeWidth="2" />}<Mark x={x(p[0])} y={y(p[1])} shape={planeShapes[i]} color={colors[i] || memoryColors.input} /></g>)}
      <Mark x={x(read[0])} y={y(read[1])} shape="diamond" color={memoryColors.computed} size={5} /><Mark x={x(q[0])} y={y(q[1])} shape="cross" color="#fff" size={5} /></g>
  </MemoryFigure><Key items={[...memories.map((p, i) => ({ name: `${names[i]}: ${vec(p, 2)}`, shape: planeShapes[i], color: colors[i] || memoryColors.input })), { name: `cue: ${vec(q, 2)}`, shape: 'cross', color: '#fff' }, { name: `${readName}: ${vec(read, 4)}`, shape: 'diamond', color: memoryColors.computed }]} /></>;
}

const grey = v => { const c = Math.round(255 * Math.max(0, Math.min(1, v))); return `rgb(${c},${c},${c})`; };
/** An 8 by 8 image. `pixels` run from 0 to 1. */
export function PixelImage({ title, pixels, caption }) {
  return <div className="hm-image"><svg viewBox="0 0 80 80" role="img" aria-label={title}>{pixels.map((v, i) => <rect key={i} x={i % 8 * 10} y={Math.floor(i / 8) * 10} width="10.2" height="10.2" fill={grey(v)} />)}</svg><p>{title}{caption && <><br />{caption}</>}</p></div>;
}

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function Table({ caption, headers, rows, limit = 12 }) {
  const ref = useRef(null), [cards, setCards] = useState(false), [width, setWidth] = useState(0), [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, shown = long && !open ? rows.slice(0, limit) : rows;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setCards(false); }, [width, open]);
  useLayoutEffect(() => {
    const table = ref.current.querySelector('table');
    if (!cards && table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  }, [cards, width, open]);
  return <div ref={ref} className="hm-table">
    {cards ? <><p className="hm-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headers[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="hm-caption">{caption}</caption><thead><tr>{headers.map((h, j) => <th key={j} scope="col">{h}</th>)}</tr></thead><tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="hm-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}
