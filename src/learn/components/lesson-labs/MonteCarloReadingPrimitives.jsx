import { useId, useLayoutEffect, useRef, useState } from 'react';
import './lessons.css';
import './monte-carlo-reading-flow.css';
import { useTableFit } from './useTableFit.js';

export const mcNumber = (value, precision = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return 'undefined';
  if (!Number.isFinite(value)) return value < 0 ? '−∞' : '∞';
  if (value === 0) return '0';
  if (Math.abs(value) < 1e-4 || Math.abs(value) >= 1e6) {
    const [mantissa, exponent] = value.toExponential(precision - 1).split('e');
    const power = String(Number(exponent)).split('').map(character => '⁰¹²³⁴⁵⁶⁷⁸⁹'[character] || '⁻').join('');
    return `${String(Number(mantissa)).replace(/-/g, '−')}×10${power}`;
  }
  // Small values keep significant digits instead of rounding to zero.
  const text = Math.abs(value) < 1 ? String(Number(value.toPrecision(precision))) : String(Number(value.toFixed(precision)));
  return text.replace(/-/g, '−');
};
// Identity hues (module vocabulary): amber, cyan, pale neutral, violet. Rose is
// reserved for rejected, discarded or outside-pool status and never names a chain.
export const mcColours = ['#edc267', '#97bfca', '#ded5bf', '#baa4e8'];
export const mcRose = '#dc99ad';
// Chains also differ by line style so identity survives without hue.
export const mcDashes = [undefined, '8 4', '2 4', '12 4 3 4'];
export const mcChainNames = ['chain 1: amber solid', 'chain 2: cyan dashed', 'chain 3: pale dotted', 'chain 4: violet dash-dot'];

export function McFigure({ id, children, caption }) {
  return <figure className="mc-figure" data-mechanism={id} aria-label={id}>{children}{caption && <figcaption>{caption}</figcaption>}</figure>;
}

// A drawing recomposes, rather than scrolls, when its column is narrower than
// 36 root-em (phones, and tablets with enlarged text).
function useCompact(ref) {
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const measure = () => {
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const next = node.clientWidth > 0 && node.clientWidth / root < 36;
      setCompact(previous => previous === next ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return compact;
}

export function McScene({ label, width = 640, height = 300, compactWidth, compactHeight, maxWidth, children }) {
  const titleId = useId();
  const ref = useRef(null);
  const compact = useCompact(ref);
  const viewWidth = compact && compactWidth ? compactWidth : width;
  const viewHeight = compact && compactHeight ? compactHeight : height;
  return <div ref={ref} className="mc-scene-region" style={maxWidth ? { maxWidth } : undefined} data-compact={compact ? '' : undefined}>
    <svg className="mc-scene" viewBox={`0 0 ${viewWidth} ${viewHeight}`} role="img" aria-labelledby={titleId}>
      <title id={titleId}>{label}</title>{typeof children === 'function' ? children({ compact, width: viewWidth, height: viewHeight }) : children}
    </svg>
  </div>;
}

// Plain text of a header: the label each value carries when a table stacks.
export const mcText = node => node == null || typeof node === 'boolean' ? '' : typeof node === 'string' || typeof node === 'number' ? String(node) : Array.isArray(node) ? node.map(mcText).join('') : mcText(node.props?.children);

// Exact values are the drawing's text equivalent, kept in a closed disclosure. The table uses the
// shared reflow (lessons.css, useTableFit): where it does not fit its column it shows one labelled
// block per row instead of scrolling sideways.
export function McTable({ label, columns, rows }) {
  const wrap = useRef(null);
  const labels = columns.map(column => mcText(column));
  useTableFit(wrap, columns.length, rows);
  return <details className="mc-table"><summary>{label}</summary><div ref={wrap} className="mc-table-region lesson-table-wrap lesson-table-wrap--reflow" data-stack="" data-long={rows.length > 12 ? '' : undefined} role="region" aria-label={label} tabIndex={0}>
    <table><thead><tr>{columns.map((column, index) => <th scope="col" key={index}>{column}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, column) => column === 0 ? <th scope="row" data-label={labels[column]} key={column}>{value}</th> : <td data-label={labels[column]} key={column}>{value}</td>)}</tr>)}</tbody>
    </table>
  </div></details>;
}
// plate: a label placed among plotted lines sits on a plate in the page colour, so the lines stop at
// the label instead of running through it (width from the monospace advance, 0.6 em at 16 px or size).
export function McLabel({ x, y, anchor = 'start', colour = '#ddd', size, plate = false, children }) {
  const style = { ...(size ? { fontSize: `${size}px` } : {}), ...(colour === '#111' ? { stroke: 'none' } : {}) };
  const text = <text x={x} y={y} textAnchor={anchor} fill={colour} className="mc-label" style={style}>{children}</text>;
  if (!plate) return text;
  const em = size || 16, width = mcText(children).length * 0.6 * em + 6;
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width + 3 : x - 3;
  return <g><rect x={left} y={y - em * 0.95} width={width} height={em * 1.3} fill="#050505" />{text}</g>;
}
export function McArrow({ x1, y1, x2, y2, colour = '#ddd', dashed = false, width = 2 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 7;
  const points = [[x2, y2], [x2 - size * Math.cos(angle - .5), y2 - size * Math.sin(angle - .5)], [x2 - size * Math.cos(angle + .5), y2 - size * Math.sin(angle + .5)]];
  return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colour} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} /><polygon points={points.map(point => point.join(',')).join(' ')} fill={colour} /></g>;
}
export function McCross({ x, y, size = 5, colour = mcRose }) {
  return <g><line x1={x - size} y1={y - size} x2={x + size} y2={y + size} stroke={colour} strokeWidth={2} /><line x1={x - size} y1={y + size} x2={x + size} y2={y - size} stroke={colour} strokeWidth={2} /></g>;
}

// A plot keeps its data domains at every width; only the canvas recomposes.
// `square` keeps equal physical x/y scales. `yTicks` may supply labelled ticks.
export function McPlot({ label, xDomain, yDomain, xLabel, yLabel, series = [], references = [], width = 640, height = 320, square = false, yTicks: suppliedYTicks, yTransform, maxWidth, children }) {
  const clip = useId();
  const transform = yTransform || (value => value);
  const geometry = (compact) => {
    const sceneWidth = compact ? 420 : width;
    const left = 75, right = sceneWidth - 30, top = 40;
    const plotHeight = square ? (right - left) * (yDomain[1] - yDomain[0]) / (xDomain[1] - xDomain[0]) : (compact ? Math.max(height, 340) : height) - 106;
    return { sceneWidth, sceneHeight: plotHeight + 106, left, right, top, bottom: top + plotHeight };
  };
  const wide = geometry(false), narrow = geometry(true);
  return <McScene label={label} width={wide.sceneWidth} height={wide.sceneHeight} compactWidth={narrow.sceneWidth} compactHeight={narrow.sceneHeight} maxWidth={maxWidth || (square ? '30rem' : undefined)}>{({ compact }) => {
    const { sceneHeight, left, right, top, bottom } = compact ? narrow : wide;
    const low = transform(yDomain[0]), high = transform(yDomain[1]);
    const x = value => left + (value - xDomain[0]) / (xDomain[1] - xDomain[0]) * (right - left);
    const y = value => bottom - (transform(value) - low) / (high - low) * (bottom - top);
    const xTicks = [...new Set([xDomain[0], ...(xDomain[0] < 0 && xDomain[1] > 0 ? [0] : []), xDomain[1]])];
    const yTicks = suppliedYTicks || [...new Set([yDomain[0], ...(yDomain[0] < 0 && yDomain[1] > 0 ? [0] : []), yDomain[1]])].map(value => ({ value, label: mcNumber(value, 3) }));
    return <>
      <defs><clipPath id={clip}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath></defs>
      <line x1={left} y1={bottom} x2={right} y2={bottom} stroke="#999" /><line x1={left} y1={top} x2={left} y2={bottom} stroke="#999" />
      {xTicks.map(value => <g key={value}><line x1={x(value)} x2={x(value)} y1={bottom} y2={bottom + 6} stroke="#999" /><McLabel x={x(value)} y={bottom + 25} anchor="middle">{mcNumber(value, 3)}</McLabel></g>)}
      {yTicks.map(tick => <g key={tick.value}><line x1={left - 6} x2={left} y1={y(tick.value)} y2={y(tick.value)} stroke="#999" /><McLabel x={left - 10} y={y(tick.value) + 5} anchor="end">{tick.label}</McLabel></g>)}
      <McLabel x={(left + right) / 2} y={sceneHeight - 12} anchor="middle">{xLabel}</McLabel><McLabel x={left - 60} y={22}>{yLabel}</McLabel>
      <g clipPath={`url(#${clip})`}>
        {references.map((reference, index) => reference.axis === 'x' ? <line key={index} x1={x(reference.value)} x2={x(reference.value)} y1={top} y2={bottom} stroke={reference.colour || '#aaa'} strokeDasharray="5 4" /> : <line key={index} x1={left} x2={right} y1={y(reference.value)} y2={y(reference.value)} stroke={reference.colour || '#aaa'} strokeDasharray="5 4" />)}
        {series.map((line, index) => <g key={index}>{line.connect !== false && <polyline points={line.points.filter(point => point.every(Number.isFinite)).map(point => `${x(point[0])},${y(point[1])}`).join(' ')} fill="none" stroke={line.colour || mcColours[index % 4]} strokeWidth={line.width || 2} strokeDasharray={line.dash} strokeOpacity={line.opacity} />}{line.dots && line.points.filter(point => point.every(Number.isFinite)).map((point, item) => <circle key={item} cx={x(point[0])} cy={y(point[1])} r={3} fill={line.colour || mcColours[index % 4]} />)}</g>)}
        {typeof children === 'function' ? children({ x, y, left, right, top, bottom, compact }) : children}
      </g>
    </>;
  }}</McScene>;
}
