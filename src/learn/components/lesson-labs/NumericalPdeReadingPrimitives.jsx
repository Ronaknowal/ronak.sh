import { Children, cloneElement, useId, useLayoutEffect, useRef, useState } from 'react';
import { MathBlock } from '../../components/content/Math.jsx';
import { useLabelClearance } from './labelClearance.js';

export const colors = {
  field: '#78cbe8',
  computed: '#e8b44a',
  defect: '#f29ab1',
  reference: '#c6b6f0',
  muted: '#969da8',
  pale: '#ded5bf',
  grid: '#2c313a',
  axis: '#5b616c',
  ink: '#e5e7ec',
  paper: '#090b0d',
};

// Identity is stable across the entire diffusion comparison chain.
export const timeMethods = {
  explicit: { label: 'Explicit Euler', color: colors.computed, dash: undefined },
  backward: { label: 'Backward Euler', color: colors.reference, dash: '9 3' },
  crank: { label: 'Crank–Nicolson', color: colors.defect, dash: '2 3' },
  semidiscrete: { label: 'Exact spatial ODE', color: colors.field, dash: '6 2 1 2' },
  continuous: { label: 'Exact continuous PDE', color: colors.muted, dash: '12 4' },
};
export const correctionStages = { initial: colors.field, smooth: colors.computed, final: colors.reference };

// Approximate advance of one 13-unit monospace glyph; used to keep labels apart.
export const GLYPH = 8;
export const textWidth = text => String(text).length * GLYPH;

export function number(value, places = 5) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') return value;
  if (!Number.isFinite(value)) return 'outside numeric range';
  if (value === 0) return '0';
  if (Math.abs(value) < 10 ** -places || Math.abs(value) >= 10000) return value.toExponential(2);
  return String(Number(value.toFixed(places)));
}

// Exactly-zero quantities computed in floating point: state the bound instead of printing noise.
export function tiny(value, places = 5) {
  if (typeof value === 'number' && Number.isFinite(value) && Math.abs(value) < 1e-12) return '0 (below 10⁻¹²)';
  return number(value, places);
}

// A short exact label when the value is a simple fraction, otherwise a rounded decimal.
export function fraction(value, places = 3) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') return value;
  if (!Number.isFinite(value)) return 'outside numeric range';
  if (Math.abs(value) < 1e-12) return '0';
  for (let q = 1; q <= 64; q += 1) {
    const p = Math.round(value * q);
    if (Math.abs(value * q - p) < 1e-9 * Math.max(1, Math.abs(p))) return q === 1 ? String(p).replace('-', '−') : `${p < 0 ? '−' : ''}${Math.abs(p)}/${q}`;
  }
  return number(value, places).replace('-', '−');
}

function niceStep(span, count) {
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const m = raw / power;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * power;
}
export function autoTicks(min, max, count = 4) {
  if (!(max > min)) return [min];
  const step = niceStep(max - min, count);
  const ticks = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-9; v += step) ticks.push(Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(10)));
  return ticks;
}
export function tickText(value) {
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude < 1e-3 || magnitude >= 1e5) return value.toExponential(0).replace('-', '−');
  return String(Number(value.toPrecision(3))).replace('-', '−');
}
const normalTicks = (ticks, low, high) => ticks.map(t => Array.isArray(t) ? t : [t, tickText(t)]).filter(([v]) => v >= low - 1e-12 && v <= high + 1e-12);

export function ReadingRegion({ label, children, kind = 'table' }) {
  const ref = useRef(null);
  const [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    const element = ref.current;
    const inspect = () => setOverflow(element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1);
    inspect();
    const observer = new ResizeObserver(inspect);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [children]);
  return <>
    <div ref={ref} className={`npde-reading-region npde-${kind}-region`} role="region" tabIndex={0} aria-label={label}>{children}</div>
    {overflow && <p className="npde-scroll-hint">Focus this {kind} and use the arrow keys to read the remaining rows and columns.</p>}
  </>;
}

export function NumericalPdeEquation({ children }) {
  return <ReadingRegion label="Complete derived equation; keyboard reading region" kind="equation"><div className="npde-equation-content"><MathBlock>{children}</MathBlock></div></ReadingRegion>;
}

export function Ledger({ label, headers, rows }) {
  return <div className="npde-ledger"><p>{label}</p><ReadingRegion label={`${label}; complete values`}>
    <table><thead><tr>{headers.map((header, index) => <th key={index}>{header}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) => column === 0 ? <th key={column} scope="row">{Array.isArray(cell) ? cell.map(value => number(value)).join(', ') : number(cell)}</th> : <td key={column}>{Array.isArray(cell) ? cell.map(value => number(value)).join(', ') : number(cell)}</td>)}</tr>)}</tbody>
    </table>
  </ReadingRegion></div>;
}

export function Scene({ label, height = 180, children }) {
  const ref = useRef(null);
  useLabelClearance(ref, 'text[data-clear],text.npde-mark-label');
  const [width, setWidth] = useState(280);
  useLayoutEffect(() => {
    const inspect = () => {
      const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      setWidth(Math.max(110, ref.current.clientWidth / scale));
    };
    inspect();
    const observer = new ResizeObserver(inspect);
    observer.observe(ref.current);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);
  return <div className="npde-scene" ref={ref}><svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} style={{ height: `${height / 16}rem` }}>
    <title>{label}</title>{typeof children === 'function' ? children(width, height) : children}
  </svg></div>;
}

export function Legend({ series }) {
  return <ul className="npde-legend">{series.map(item => <li key={item.label}><svg aria-hidden="true" viewBox="0 0 32 8"><line x1="0" x2="32" y1="4" y2="4" stroke={item.color} strokeWidth="2" strokeDasharray={item.dash ?? (item.dashed ? '5 4' : undefined)} /></svg>{item.label}</li>)}</ul>;
}

// Keep a text label inside the drawing horizontally.
export function clampLabel(x, text, width, anchor = 'middle') {
  const w = textWidth(text);
  if (anchor === 'middle') {
    if (x - w / 2 < 2) return { x: 2, anchor: 'start' };
    if (x + w / 2 > width - 2) return { x: width - 2, anchor: 'end' };
  }
  return { x, anchor };
}

/* A quantitative plot with tick values on both axes. Markers are amber points (or objects
   {x, y, text, color, place}); series with marks:true draw a point at every datum. underlay and
   overlay receive the coordinate maps for regions, reference triangles and on-drawing labels. */
export function Plot({ series, label, xLabel = 'Position x', yLabel = 'Field value', markers = [], zero = true, xDomain, yDomain, equal = false, ledgerOnly = false, xTicks, yTicks, underlay, overlay, height, legend = true, xGrid = true }) {
  const clip = useId().replace(/:/g, '');
  if (ledgerOnly) return null;
  const markerObjects = markers.map(m => Array.isArray(m) ? { x: m[0], y: m[1], text: m[2] } : m);
  const points = series.flatMap(item => item.points).concat(markerObjects.map(m => [m.x, m.y]));
  const xMin = xDomain?.[0] ?? Math.min(...points.map(point => point[0]));
  const xMax = xDomain?.[1] ?? Math.max(...points.map(point => point[0]));
  const low = Math.min(...points.map(point => point[1]), ...(zero ? [0] : []));
  const high = Math.max(...points.map(point => point[1]), ...(zero ? [0] : []));
  const pad = Math.max((high - low) * .08, high === low ? .1 : 0);
  const yMin = yDomain?.[0] ?? low - pad;
  const yMax = yDomain?.[1] ?? high + pad;
  const sceneHeight = height ?? (equal ? 230 : 200);
  const yList = normalTicks(yTicks ?? autoTicks(yMin, yMax, 4), yMin, yMax);
  const leftMargin = 10 + Math.max(2, ...yList.map(([, text]) => textWidth(text)));
  return <figure className="npde-reading-object"><p>{label}</p><Scene label={label} height={sceneHeight}>{width => {
    const spanX = xMax - xMin || 1;
    const spanY = yMax - yMin || 1;
    const top = 14;
    const bottom = 26;
    const available = Math.max(60, width - leftMargin - 14);
    const verticalRoom = sceneHeight - top - bottom;
    const scale = equal ? Math.min(available / spanX, verticalRoom / spanY) : null;
    const plotWidth = equal ? spanX * scale : available;
    const plotHeight = equal ? spanY * scale : verticalRoom;
    const left = equal ? leftMargin + (available - plotWidth) / 2 : leftMargin;
    const x = value => left + (value - xMin) / spanX * plotWidth;
    const y = value => top + plotHeight - (value - yMin) / spanY * plotHeight;
    const xCount = Math.max(2, Math.min(6, Math.floor(plotWidth / 70)));
    const xList = normalTicks(xTicks ?? autoTicks(xMin, xMax, xCount), xMin, xMax);
    const frame = { x, y, left, top, plotWidth, plotHeight, width, height: sceneHeight };
    return <>
      <defs><clipPath id={clip}><rect x={left} y={top} width={plotWidth} height={plotHeight} /></clipPath></defs>
      {yList.map(([value]) => <line key={`gy${value}`} x1={left} x2={left + plotWidth} y1={y(value)} y2={y(value)} stroke={colors.grid} data-clear-ignore="" />)}
      {(xGrid === true || (xGrid === 'wide' && plotWidth >= 360)) && xList.map(([value]) => <line key={`gx${value}`} x1={x(value)} x2={x(value)} y1={top} y2={top + plotHeight} stroke={colors.grid} data-clear-ignore="" />)}
      {underlay && <g clipPath={`url(#${clip})`}>{underlay(frame)}</g>}
      {xMin <= 0 && xMax >= 0 && <line x1={x(0)} x2={x(0)} y1={top} y2={top + plotHeight} stroke={colors.muted} />}
      {yMin <= 0 && yMax >= 0 && <line x1={left} x2={left + plotWidth} y1={y(0)} y2={y(0)} stroke={colors.muted} />}
      <path d={`M${left},${top} V${top + plotHeight} H${left + plotWidth}`} fill="none" stroke={colors.axis} />
      {yList.map(([value, text]) => <text key={`ty${value}`} className="npde-tick" x={left - 6} y={y(value) + 4} textAnchor="end">{text}</text>)}
      {xList.map(([value, text], index) => {
        const place = clampLabel(x(value), text, width);
        return <text key={`tx${value}`} className="npde-tick" x={index === 0 && place.anchor === 'middle' && x(value) - textWidth(text) / 2 < left - 4 ? x(value) : place.x} y={top + plotHeight + 18} textAnchor={place.anchor}>{text}</text>;
      })}
      <g clipPath={`url(#${clip})`}>
        {series.map(item => <polyline key={item.label} fill="none" stroke={item.color} strokeWidth={item.width ?? 2} strokeDasharray={item.dash ?? (item.dashed ? '5 4' : undefined)} points={item.points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} />)}
        {series.filter(item => item.marks).flatMap(item => item.points.map(([a, b], index) => <circle key={`${item.label}${index}`} cx={x(a)} cy={y(b)} r="3.4" fill={item.color} stroke={colors.paper} strokeWidth="1" />))}
      </g>
      {markerObjects.map((m, index) => <circle key={`m${index}`} cx={x(m.x)} cy={y(m.y)} r="3.8" fill={m.color ?? colors.computed} stroke={colors.paper} strokeWidth="1" />)}
      {markerObjects.filter(m => m.text).map((m, index) => {
        const below = m.place === 'below';
        const side = m.place === 'left' || m.place === 'right';
        const corner = ['upright', 'upleft', 'downright', 'downleft'].includes(m.place);
        if (corner) {
          const rightward = m.place.endsWith('right');
          // A corner label with its own vertical offset is hand-placed; it keeps the label styling but stays out of the clearance pass.
          if (m.dy !== undefined) return <text key={`mt${index}`} className="npde-value-label" x={x(m.x) + (rightward ? 7 : -7)} y={y(m.y) + m.dy} textAnchor={rightward ? 'start' : 'end'} fill={m.labelColor}>{m.text}</text>;
          return <text key={`mt${index}`} data-clear="" data-ax={x(m.x)} data-ay={y(m.y)} className="npde-mark-label" x={x(m.x) + (rightward ? 7 : -7)} y={m.place.startsWith('up') ? y(m.y) - 8 : y(m.y) + 17} textAnchor={rightward ? 'start' : 'end'} fill={m.labelColor}>{m.text}</text>;
        }
        const raw = side ? x(m.x) + (m.place === 'left' ? -8 : 8) : x(m.x);
        const place = side ? { x: raw, anchor: m.place === 'left' ? 'end' : 'start' } : clampLabel(raw, m.text, width);
        return <text key={`mt${index}`} data-clear="" data-ax={x(m.x)} data-ay={y(m.y)} className="npde-mark-label" x={place.x} y={side ? y(m.y) + 4 : below ? y(m.y) + 17 : y(m.y) - 8} textAnchor={place.anchor} fill={m.labelColor}>{m.text}</text>;
      })}
      {overlay && overlay(frame)}
    </>;
  }}</Scene><div className="npde-axis-keys"><p>Horizontal: {xLabel}</p><p>Vertical: {yLabel}</p></div>{legend && <Legend series={series} />}</figure>;
}

/* A matrix drawn as a cell grid with its row and column addresses. The optional active row is
   outlined in amber. Large patterns fall back to a sign heat map with a complete ledger. */
export function Matrix({ label, values, rowNames, columnNames, active = null, cells = [] }) {
  const rows = values.length, columns = values[0].length;
  if (columns > 7) return <div className="npde-matrix-object"><p>{label}</p><Scene label={`${label}; every row and column, including zeros`} height={200}>{width => {
    const side = Math.min(width - 28, 170);
    const cellX = side / columns, cellY = side / rows;
    return <>{values.flatMap((row, j) => row.map((value, k) => <rect key={`${j},${k}`} x={14 + k * cellX} y={12 + j * cellY} width={cellX} height={cellY} fill={value === 0 ? '#111418' : value > 0 ? colors.computed : colors.defect} stroke="#555963" strokeWidth=".5" />))}</>;
  }}</Scene><p>Amber cells are positive, pink negative and dark cells exactly zero.</p><Ledger label={label} headers={['Row / column', ...(columnNames ?? values[0].map((_, j) => j))]} rows={values.map((row, j) => [rowNames?.[j] ?? j, ...row])} /></div>;
  const rowHeight = 30;
  const top = 22;
  const height = top + rows * rowHeight + 8;
  const rowLabels = values.map((_, i) => String(rowNames?.[i] ?? i));
  const leftMargin = 10 + Math.max(...rowLabels.map(textWidth));
  return <div className="npde-matrix-object"><p>{label}</p><Scene label={`${label}: ${values.map(row => row.map(v => fraction(v)).join(', ')).join('; ')}`} height={height}>{width => {
    const cell = Math.min(64, (width - leftMargin - 8) / columns);
    const left = leftMargin;
    const text = value => {
      const exact = fraction(value);
      return textWidth(exact) <= cell - 4 ? exact : number(value, 2);
    };
    return <>
      {values[0].map((_, k) => <text key={`c${k}`} className="npde-tick" x={left + (k + .5) * cell} y={top - 7} textAnchor="middle">{columnNames?.[k] ?? k}</text>)}
      {rowLabels.map((name, i) => <text key={`r${i}`} className="npde-tick" x={left - 6} y={top + (i + .5) * rowHeight + 4} textAnchor="end">{name}</text>)}
      {values.flatMap((row, i) => row.map((value, k) => <g key={`${i},${k}`}>
        <rect x={left + k * cell} y={top + i * rowHeight} width={cell} height={rowHeight} fill={value === 0 ? '#111418' : value > 0 ? 'rgba(232,180,74,.17)' : 'rgba(242,154,177,.17)'} stroke="#3a3f48" />
        <text className="npde-cell" x={left + (k + .5) * cell} y={top + (i + .5) * rowHeight + 5} textAnchor="middle" fill={value === 0 ? colors.muted : colors.ink}>{text(value)}</text>
      </g>))}
      {cells.map(([i, k]) => <rect key={`h${i},${k}`} x={left + k * cell + 1.5} y={top + i * rowHeight + 1.5} width={cell - 3} height={rowHeight - 3} fill="none" stroke={colors.computed} strokeWidth="2" />)}
      {active !== null && <rect x={left - 1} y={top + active * rowHeight - 1} width={columns * cell + 2} height={rowHeight + 2} fill="none" stroke={colors.computed} strokeWidth="2.5" />}
    </>;
  }}</Scene></div>;
}

function nodeMark({ x, y, role, key }) {
  if (role === 'end') return <rect key={key} x={x - 4.5} y={y - 4.5} width="9" height="9" fill={colors.reference} stroke={colors.paper} strokeWidth="1" />;
  if (role === 'selected') return <circle key={key} cx={x} cy={y} r="5.5" fill={colors.computed} stroke={colors.ink} strokeWidth="1.2" />;
  return <circle key={key} cx={x} cy={y} r="4" fill={colors.field} stroke={colors.paper} strokeWidth="1" />;
}

/* A list of nodal values drawn at their physical positions: each value is a stem from the zero
   line to a point at its height, labelled with its value above the drawing and its address below.
   Violet squares are the two ends of the pictured list, cyan circles interior entries and the
   amber circle the selected entry. */
export function Mesh({ nodes, values, selected = null, label = 'Actual mesh nodes', addresses, coreOnly = false, ledgerOnly = false, ends = true }) {
  const count = nodes.length;
  const a = nodes[0];
  const b = nodes.at(-1);
  const valueText = values.map(v => fraction(v));
  const addressText = nodes.map((_, j) => String(addresses?.[j] ?? j));
  const roles = nodes.map((_, j) => j === selected ? 'selected' : ends && (j === 0 || j === count - 1) && count > 1 ? 'end' : 'interior');
  const ledger = <Ledger label={`${label}: positions and values`} headers={['Entry / address', 'Coordinate', 'Value']} rows={nodes.map((value, j) => [addresses?.[j] ?? j, value, values[j]])} />;
  // Labels must fit: alternate two rows when neighbours are close, and fall back to the ledger.
  const layout = width => {
    const inner = width - 2 * 22;
    const xs = nodes.map(value => count === 1 ? width / 2 : 22 + inner * (value - a) / (b - a || 1));
    const gaps = xs.slice(1).map((value, j) => value - xs[j]);
    const widest = Math.max(...valueText.map(textWidth));
    const minimum = gaps.length ? Math.min(...gaps) : Infinity;
    const twoApart = gaps.length > 1 ? Math.min(...gaps.slice(1).map((g, j) => g + gaps[j])) : Infinity;
    const mode = minimum >= widest + 6 ? 'one' : twoApart >= widest + 6 ? 'two' : 'few';
    return { xs, mode };
  };
  if (ledgerOnly) return null;
  const low = Math.min(0, ...values), high = Math.max(0, ...values);
  const span = high - low || 1;
  const height = 152;
  return <div className="npde-reading-object"><p>{label}</p><Scene label={`${label}. Values: ${nodes.map((x, j) => `${addressText[j]} at ${fraction(x)}: ${valueText[j]}`).join('; ')}`} height={height}>{width => {
    const { xs, mode } = layout(width);
    const plotTop = mode === 'two' ? 46 : mode === 'few' ? 60 : 32;
    const plotBottom = 124;
    const y = value => plotBottom - (value - low) / span * (plotBottom - plotTop);
    return <>
      <line x1="10" x2={width - 10} y1={y(0)} y2={y(0)} stroke={colors.axis} />
      {xs.map((cx, j) => <line key={`s${j}`} x1={cx} x2={cx} y1={y(0)} y2={y(values[j])} stroke={roles[j] === 'selected' ? colors.computed : roles[j] === 'end' ? colors.reference : colors.field} strokeWidth="2" />)}
      {xs.map((cx, j) => nodeMark({ x: cx, y: y(values[j]), role: roles[j], key: `n${j}` }))}
      {xs.map((cx, j) => {
        if (mode === 'few') return <text key={`v${j}`} className="npde-value-label" transform={`translate(${cx - 3},50) rotate(-55)`} textAnchor="start" fill={roles[j] === 'selected' ? colors.computed : colors.ink}>{valueText[j]}</text>;
        const place = clampLabel(cx, valueText[j], width);
        return <text key={`v${j}`} className="npde-mark-label" x={place.x} y={mode === 'two' && j % 2 ? 33 : 17} textAnchor={place.anchor} fill={roles[j] === 'selected' ? colors.computed : colors.ink}>{valueText[j]}</text>;
      })}
      {xs.map((cx, j) => {
        const gap = Math.min(j > 0 ? cx - xs[j - 1] : Infinity, j < count - 1 ? xs[j + 1] - cx : Infinity);
        if (gap < textWidth(addressText[j]) + 4 && roles[j] === 'interior') return null;
        const place = clampLabel(cx, addressText[j], width);
        return <text key={`a${j}`} className="npde-tick" x={place.x} y={height - 12} textAnchor={place.anchor}>{addressText[j]}</text>;
      })}
    </>;
  }}</Scene>
    {!coreOnly && count > 9 && ledger}
  </div>;
}

/* One stencil row drawn as an operation: each operand is a node with its value; its coefficient is
   written under it, and an arrow carries coefficient × value into the single output cell. */
export function Stencil({ operands, coefficients, result, label, positions, addresses, coefficientLabels, outputLabel = 'row', curve, coreOnly = false, ledgerOnly = false }) {
  if (ledgerOnly) return null;
  void coreOnly;
  const nodes = positions ?? operands.map((_, j) => j);
  const total = result ?? operands.reduce((sum, value, j) => sum + coefficients[j] * value, 0);
  const coefText = coefficients.map((value, j) => coefficientLabels?.[j] ?? `×(${fraction(value)})`);
  const valueText = operands.map(v => fraction(v));
  const addressText = nodes.map((_, j) => addresses ? `j=${addresses[j]}` : `${j}`);
  const outText = `${outputLabel} = ${fraction(total)}`;
  const middle = Math.floor(nodes.length / 2);
  const aria = `${label}. ${operands.map((v, j) => `${coefText[j]} times ${valueText[j]}`).join(' plus ')} equals ${fraction(total)}`;
  const low = Math.min(0, ...operands), high = Math.max(0, ...operands);
  const span = high - low || 1;
  const coefLines = coefText.map(text => text.includes(' = ') ? [text.split(' = ')[0], `= ${text.split(' = ')[1]}`] : [text]);
  const twoLines = coefLines.some(lines => lines.length > 1);
  const shift = twoLines ? 16 : 0;
  return <div className="npde-reading-object"><p>{label}</p><Scene label={aria} height={214 + shift}>{width => {
    const pad = Math.max(...coefLines.flat().map(textWidth), ...valueText.map(textWidth), ...addressText.map(textWidth)) / 2 + 10;
    const first = nodes[0], last = nodes.at(-1);
    const x = value => nodes.length === 1 ? width / 2 : pad + (width - 2 * pad) * (value - first) / (last - first || 1);
    const y = value => 82 - (value - low) / span * 52;
    const cx = nodes.length % 2 ? x(nodes[middle]) : (x(nodes[middle - 1]) + x(nodes[middle])) / 2;
    const boxWidth = textWidth(outText) + 18;
    const boxLeft = Math.min(Math.max(4, cx - boxWidth / 2), width - boxWidth - 4);
    const samples = curve ? Array.from({ length: 49 }, (_, k) => first + (last - first) * k / 48) : [];
    return <>
      <line x1="8" x2={width - 8} y1={y(0)} y2={y(0)} stroke={colors.axis} />
      {curve && <polyline fill="none" stroke={colors.pale} strokeWidth="1.5" strokeDasharray="4 3" points={samples.map(s => `${x(s)},${y(curve(s))}`).join(' ')} />}
      {nodes.map((value, j) => <line key={`s${j}`} x1={x(value)} x2={x(value)} y1={y(0)} y2={y(operands[j])} stroke={j === middle ? colors.computed : colors.field} strokeWidth="2" />)}
      {nodes.map((value, j) => nodeMark({ x: x(value), y: y(operands[j]), role: j === middle && nodes.length % 2 ? 'selected' : 'interior', key: `n${j}` }))}
      {nodes.map((value, j) => <text key={`v${j}`} className="npde-mark-label" x={x(value)} y="18" textAnchor="middle">{valueText[j]}</text>)}
      {nodes.map((value, j) => <text key={`a${j}`} className="npde-tick" x={x(value)} y="104" textAnchor="middle">{addressText[j]}</text>)}
      {nodes.flatMap((value, j) => coefLines[j].map((line, k) => <text key={`c${j}-${k}`} className="npde-coef" x={x(value)} y={126 + 16 * k} textAnchor="middle" fill={coefficients[j] >= 0 ? colors.computed : colors.defect}>{line}</text>))}
      {nodes.map((value, j) => {
        const x1 = x(value), y1 = 134 + shift, x2 = Math.min(Math.max(cx + (x1 - cx) * .25, boxLeft + 8), boxLeft + boxWidth - 8), y2 = 170 + shift;
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const stroke = coefficients[j] >= 0 ? colors.computed : colors.defect;
        return <g key={`r${j}`} stroke={stroke} strokeWidth="1.6" fill="none"><line x1={x1} y1={y1} x2={x2} y2={y2 - 2} /><path d={`M${x2 - 7 * Math.cos(angle - .45)},${y2 - 2 - 7 * Math.sin(angle - .45)} L${x2},${y2 - 2} L${x2 - 7 * Math.cos(angle + .45)},${y2 - 2 - 7 * Math.sin(angle + .45)}`} /></g>;
      })}
      <rect x={boxLeft} y={170 + shift} width={boxWidth} height="30" fill="rgba(232,180,74,.12)" stroke={colors.computed} />
      <text className="npde-mark-label" x={boxLeft + boxWidth / 2} y={190 + shift} textAnchor="middle" fill={colors.computed}>{outText}</text>
    </>;
  }}</Scene></div>;
}

export function Triangle({ vertices, gradients, label, coreOnly = false, ledgerOnly = false }) {
  const ledger = <Ledger label="Actual vertices and basis gradients" headers={['Vertex / basis', 'Coordinates', 'Gradient']} rows={vertices.map((point, j) => [j, point, gradients?.[j] ?? '—'])} />;
  if (ledgerOnly) return ledger;
  const lowX = Math.min(...vertices.map(p => p[0]));
  const lowY = Math.min(...vertices.map(p => p[1]));
  const spanX = Math.max(...vertices.map(p => p[0])) - lowX;
  const spanY = Math.max(...vertices.map(p => p[1])) - lowY;
  return <div className="npde-reading-object"><p>{label}</p><Scene label={label} height={220}>{width => {
    const scale = Math.min((width - 28) / spanX, 140 / spanY);
    const x = a => 14 + (a - lowX) * scale;
    const y = b => 170 - (b - lowY) * scale;
    const centroid = [vertices.reduce((s, p) => s + p[0], 0) / 3, vertices.reduce((s, p) => s + p[1], 0) / 3];
    const largest = gradients ? Math.max(...gradients.map(g => Math.hypot(...g))) : 1;
    return <><polygon points={vertices.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} fill="rgba(232,180,74,.06)" stroke={colors.computed} strokeWidth="2" />
      {vertices.map(([a, b], j) => <g key={j}><circle cx={x(a)} cy={y(b)} r="4" fill={colors.field} /><text x={x(a)} y={y(b) + (j === 2 ? -10 : 22)} textAnchor={j === 1 ? 'end' : 'start'}>{j}</text></g>)}
      {gradients?.map(([a, b], j) => <g key={j} stroke={[colors.field, colors.defect, colors.reference][j]}><line x1={x(centroid[0])} y1={y(centroid[1])} x2={x(centroid[0]) + a / largest * 32} y2={y(centroid[1]) - b / largest * 32} strokeWidth="2" /><circle cx={x(centroid[0]) + a / largest * 32} cy={y(centroid[1]) - b / largest * 32} r="2" /></g>)}
    </>;
  }}</Scene><p>Horizontal and vertical coordinate units use the same scale. {gradients && <>Cyan: ∇φ₀; pink: ∇φ₁; violet: ∇φ₂. All arrows share one scale: the largest gradient norm, {number(Math.max(...gradients.map(g => Math.hypot(...g))))}, is drawn 32 units long.</>}</p>{!coreOnly && ledger}</div>;
}

export function Investigation({ title, prompt, reset, children }) {
  const sequence = Children.toArray(children);
  const controls = sequence.filter(child => child?.type?.npdeRole === 'control' || child?.props?.className === 'npde-controls');
  const rest = sequence.filter(child => !controls.includes(child));
  const visuals = rest.filter(child => child?.type?.npdeRole === 'core');
  const outputs = rest.filter(child => ['npde-result', 'npde-budget'].includes(child?.props?.className));
  return <div className="npde-investigation" data-live-exploration aria-label={title}>
    <p>{prompt}</p><div className="npde-live-core">{visuals.map(child => cloneElement(child, { coreOnly: true }))}{outputs}</div>
    <div className="npde-visible-controls">{controls}<button type="button" onClick={reset}>Reset</button></div>
    {visuals.map(child => cloneElement(child, { ledgerOnly: true }))}
    {rest.filter(child => !visuals.includes(child) && !outputs.includes(child))}
  </div>;
}

// These explicit roles survive production minification; function names do not.
for (const component of [Plot, Triangle, Mesh, Stencil]) component.npdeRole = 'core';
