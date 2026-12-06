import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './transformer-block-labs.css';

/* Drawing and table primitives for the Transformer block lesson.
 *
 * Every drawing is laid out for its measured width. Coordinates are tenths of the label
 * size, so a label is always 10 units tall and one character is about 6 units wide. A
 * phone column is 260 units wide and a desktop column up to about 585; the drawings
 * rearrange their panels between the two, and labels never fall below 13 CSS px.
 *
 * Colour roles follow the deep-learning visual vocabulary:
 *   inputs cyan · learned parameters amber · computed values violet · operations white
 *   outline · forward flow grey · derivatives orange.
 * Inside a cell, a warm fill marks a positive number and a blue fill a negative one. */

export const ink = {
  input: '#77cddb', param: '#e4b752', computed: '#be9cf5', op: '#e8e6df', edge: '#99978f',
  backward: '#eda064', text: '#e8e6df', muted: '#b9b5ab', axis: '#77736a',
  positive: '#33290f', negative: '#132c40', ground: '#0a0a0a',
};

/** A number with a true minus sign and at most `digits` decimals; ≈0 when rounding would hide it. */
export const num = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (Math.abs(value) < 1e-9) return '0';
  const text = Number(value.toFixed(digits)).toString();
  return text === '0' || text === '-0' ? '≈0' : text.replace(/-/g, '−');
};
export const row = (values, digits = 3) => `[${values.map(value => num(value, digits)).join(', ')}]`;
const fit = (value, chars, digits) => {
  if (typeof value !== 'number') return value;
  for (let d = digits; d > 0; d--) if (num(value, d).length <= chars) return num(value, d);
  return num(value, 0);
};

/* ------------------------------------------------------------ canvas */

/** `draw(U)` receives the width in units and returns { height, el }. */
export function Canvas({ label, draw }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(200, ref.current.clientWidth);
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    update();
    return () => observer.disconnect();
  }, []);
  const label10 = Math.max(13, Math.min(0.8 * size.rem, size.width / 26));
  const U = 10 * size.width / label10;
  const { height, el } = draw(U);
  return <div ref={ref} className="tb-canvas">
    <svg width={size.width} height={height * label10 / 10} viewBox={`0 0 ${U} ${height}`} role="img" aria-label={label}>{el}</svg>
  </div>;
}

/** A drawing in the reading flow. */
export function Figure({ children }) { return <figure className="tb-figure">{children}</figure>; }

/* ------------------------------------------------------------ marks */

export function T({ x, y, a = 'middle', c = ink.text, bold, children }) {
  return <text className="tb-label" x={x} y={y} textAnchor={a} style={{ fill: c, fontWeight: bold ? 700 : undefined }}>{children}</text>;
}
/** Lines of text, vertically centred on `mid`. */
export function Lines({ x, mid, lines, a = 'start', c = ink.muted }) {
  const list = Array.isArray(lines) ? lines : [lines];
  return <g>{list.map((line, i) => <T key={i} x={x} y={mid + 3.5 + (i - (list.length - 1) / 2) * 12} a={a} c={c}>{line}</T>)}</g>;
}
/** A polyline that ends in a filled arrowhead. `points` is a list of [x, y]. */
export function Wire({ points, c = ink.edge, dash, head = true }) {
  const [x2, y2] = points.at(-1), [x1, y1] = points.at(-2);
  const angle = Math.atan2(y2 - y1, x2 - x1), back = head ? 4.5 : 0;
  const end = [x2 - back * Math.cos(angle), y2 - back * Math.sin(angle)];
  const corner = side => [x2 - 5.5 * Math.cos(angle) - side * 3 * Math.sin(angle), y2 - 5.5 * Math.sin(angle) + side * 3 * Math.cos(angle)];
  return <g>
    <polyline points={[...points.slice(0, -1), end].map(p => p.join(',')).join(' ')} fill="none" stroke={c} strokeWidth="1.2" strokeDasharray={dash} />
    {head && <polygon points={[[x2, y2], corner(1), corner(-1)].map(p => p.join(',')).join(' ')} fill={c} />}
  </g>;
}
export function Op({ x, y, w, h = 18, lines, c = ink.op, dash }) {
  return <g><rect x={x - w / 2} y={y} width={w} height={h} rx="5" fill={ink.ground} stroke={c} strokeWidth="1.2" strokeDasharray={dash} />
    <Lines x={x} mid={y + h / 2} lines={lines} a="middle" c={c} /></g>;
}
export function Plus({ x, y, r = 7 }) {
  return <g stroke={ink.op} strokeWidth="1.2"><circle cx={x} cy={y} r={r} fill={ink.ground} />
    <line x1={x - r * .55} x2={x + r * .55} y1={y} y2={y} /><line x1={x} x2={x} y1={y - r * .55} y2={y + r * .55} /></g>;
}
/** A grid of value cells. `rows` is a matrix of numbers or short strings. */
export function Cells({ x, y, cw, ch = 17, rows, role = 'computed', digits = 3, dash }) {
  const matrix = Array.isArray(rows[0]) ? rows : [rows];
  return <g>{matrix.map((cells, i) => cells.map((value, j) => <g key={`${i}-${j}`}>
    <rect x={x + j * cw} y={y + i * ch} width={cw} height={ch} stroke={ink[role]} strokeWidth="1" strokeDasharray={dash}
      fill={typeof value === 'number' && value > 1e-9 ? ink.positive : typeof value === 'number' && value < -1e-9 ? ink.negative : 'none'} />
    <T x={x + (j + .5) * cw} y={y + i * ch + ch / 2 + 3.5}>{fit(value, Math.floor((cw - 2) / 6), digits)}</T>
  </g>))}</g>;
}

/* ------------------------------------------------------------ a top-to-bottom computation */

/* Items, drawn one under another with arrows between them:
 *   { row: [values], name, role }   four (or n) value cells
 *   { strip: 4, name, role }        the same row drawn as empty cells, with a short name
 *   { op: 'text' | ['two', 'lines'] }
 *   { split: ['Attention', 'FFN'] } two operations that read the same thing
 *   { add: index, name, scale }     ⊕ that also receives the row saved at `index`
 * Names sit in a column on one side, saved rows travel down a rail on the other. */
export function stack(items, { x = 0, y = 0, w, nameW = 90, railW = 18, gap = 11, opW }) {
  const trunk = w - nameW - railW, cx = x + nameW + trunk / 2, rail = x + w - railW / 2;
  const heights = items.map(item => item.row ? 17 : item.strip ? 13 : item.add !== undefined ? 14
    : item.split ? 18 : Array.isArray(item.op) ? 6 + 12 * item.op.length : 18);
  const tops = []; let at = y;
  heights.forEach((h, i) => { tops[i] = at; at += h + gap; });
  const height = at - gap - y;
  const halfWidth = item => item.row ? (item.cw ?? trunk / item.row.length) * item.row.length / 2 : item.strip ? 6.5 * item.strip : 0;
  const splitX = trunk / 4 + 1;
  const el = <g>
    {items.map((item, i) => {
      const top = tops[i], mid = top + heights[i] / 2, next = items[i + 1];
      const from = item.split ? [cx - splitX, cx + splitX] : [cx], to = next?.split ? [cx - splitX, cx + splitX] : [cx];
      const bottom = top + heights[i], nextTop = tops[i + 1];
      return <g key={i}>
        {next && (from.length === 1 && to.length === 1
          ? <Wire points={[[cx, bottom], [cx, nextTop]]} />
          : to.length === 2 ? to.map(tx => <Wire key={tx} points={[[cx, bottom], [cx, bottom + 4], [tx, bottom + 4], [tx, nextTop]]} />)
            : from.map(fx => <Wire key={fx} points={[[fx, bottom], [fx, bottom + 5], [cx, bottom + 5], [cx, nextTop]]} />))}
        {item.row && <Cells x={cx - halfWidth(item)} y={top} cw={item.cw ?? trunk / item.row.length} rows={item.row} role={item.role} digits={item.digits ?? 3} />}
        {item.strip && <g>{Array.from({ length: item.strip }, (_, j) => <rect key={j} x={cx - 6.5 * item.strip + 13 * j} y={top} width="13" height="13" fill="none" stroke={ink[item.role ?? 'computed']} strokeWidth="1.2" />)}</g>}
        {item.op && <Op x={cx} y={top} w={item.w ?? opW ?? trunk * .72} h={heights[i]} lines={item.op} c={item.c} />}
        {item.split && item.split.map((text, j) => <Op key={text} x={cx + (j ? 1 : -1) * splitX} y={top} w={2 * splitX - 5} h={18} lines={text} />)}
        {item.add !== undefined && <Plus x={cx} y={mid} />}
        {item.name && <Lines x={item.strip && nameW < 40 ? cx - 6.5 * item.strip - 5 : x} a={item.strip && nameW < 40 ? 'end' : 'start'} mid={mid} lines={item.name} c={item.role ? ink[item.role] : ink.muted} />}
        {item.add !== undefined && (() => {
          const source = items[item.add], sy = tops[item.add] + heights[item.add] / 2, boxY = (sy + mid) / 2;
          return <g>{item.scale ? <><Wire points={[[cx + halfWidth(source), sy], [rail, sy], [rail, boxY - 8]]} head={false} /><Wire points={[[rail, boxY + 8], [rail, mid], [cx + 7, mid]]} /></>
            : <Wire points={[[cx + halfWidth(source), sy], [rail, sy], [rail, mid], [cx + 7, mid]]} />}
            {item.scale && <Op x={rail} y={boxY - 8} w={14} h={16} lines={item.scale} />}</g>;
        })()}
      </g>;
    })}
  </g>;
  return { el, height, tops, cx };
}

/* ------------------------------------------------------------ panels */

/** Lay panels out side by side when each gets at least `min` units, otherwise in rows. */
function panels(U, count, min, gap = 16) {
  const columns = Math.max(1, Math.min(count, Math.floor((U + gap) / (min + gap))));
  const w = (U - gap * (columns - 1)) / columns;
  return { w, columns, at: i => ({ x: (i % columns) * (w + gap), line: Math.floor(i / columns) }) };
}
/** Place drawn panels ({ el, height } from draw(w)) in that layout, each under its title. */
export function panelDrawing(full, titles, min, draw, { gap = 16, title = 18, most = Infinity } = {}) {
  const U = Math.min(full, most);
  const grid = panels(U, titles.length, min, gap), made = titles.map((_, i) => draw(i, grid.w));
  const lines = []; made.forEach((m, i) => { const l = grid.at(i).line; lines[l] = Math.max(lines[l] ?? 0, m.height); });
  const tops = []; let at = 0; lines.forEach((h, l) => { tops[l] = at; at += h + title + 18; });
  return { height: at - 10, el: <g transform={`translate(${(full - U) / 2} 0)`}>{made.map((m, i) => <g key={i} transform={`translate(${grid.at(i).x} ${tops[grid.at(i).line]})`}>
    <T x={0} y={10} a="start" bold>{titles[i]}</T><g transform={`translate(0 ${title})`}>{m.el}</g></g>)}</g> };
}

/* ------------------------------------------------------------ plots */

/** Spread label positions at least `step` apart inside [lo, hi], keeping their order. */
export function spread(values, step, lo, hi) {
  const order = values.map((v, i) => [Math.min(hi, Math.max(lo, v)), i]).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < order.length; i++) order[i][0] = Math.max(order[i][0], order[i - 1][0] + step);
  if (order.length && order.at(-1)[0] > hi) { order.at(-1)[0] = hi; for (let i = order.length - 2; i >= 0; i--) order[i][0] = Math.min(order[i][0], order[i + 1][0] - step); }
  const out = []; order.forEach(([v, i]) => { out[i] = v; }); return out;
}

/** A line plot whose series are labelled at their right ends.
 * series: [{ name, c, points: [[x, y]] }]. Ticks are [value, text]. */
export function linePlot({ x: left, y: top, w, h, xDomain, yDomain, xTicks, yTicks, xLabel, yLabel, series, tickW = 30, nameW = 48, xScale = v => v, yScale = v => v, children }) {
  const px = left + tickW, pw = w - tickW - nameW, py = top + 17;
  const [x0, x1] = xDomain.map(xScale), [y0, y1] = yDomain.map(yScale);
  const X = v => px + pw * (xScale(v) - x0) / (x1 - x0), Y = v => py + h * (1 - (yScale(v) - y0) / (y1 - y0));
  const ends = spread(series.map(s => Y(s.points.at(-1)[1])), 12, py + 2, py + h - 2);
  const el = <g>
    <T x={left} y={top + 10} a="start" c={ink.muted}>{yLabel}</T>
    <line x1={px} x2={px + pw} y1={py + h} y2={py + h} stroke={ink.axis} strokeWidth="1" /><line x1={px} x2={px} y1={py} y2={py + h} stroke={ink.axis} strokeWidth="1" />
    {xTicks.map(([v, text]) => <g key={v}><line x1={X(v)} x2={X(v)} y1={py + h} y2={py + h + 3} stroke={ink.axis} strokeWidth="1" /><T x={X(v)} y={py + h + 14} c={ink.muted}>{text ?? num(v)}</T></g>)}
    {yTicks.map(([v, text]) => <g key={v}><line x1={px - 3} x2={px} y1={Y(v)} y2={Y(v)} stroke={ink.axis} strokeWidth="1" /><T x={px - 7} y={Y(v) + 3.5} a="end" c={ink.muted}>{text ?? num(v)}</T></g>)}
    <T x={px + pw / 2} y={py + h + 27} c={ink.muted}>{xLabel}</T>
    {series.map(s => <polyline key={s.name} points={s.points.map(([a, b]) => `${X(a).toFixed(2)},${Y(b).toFixed(2)}`).join(' ')} fill="none" stroke={s.c} strokeWidth="1.8" />)}
    {series.map((s, i) => s.name && <g key={s.name}><line x1={px + pw} x2={px + pw + 7} y1={Y(s.points.at(-1)[1])} y2={ends[i]} stroke={s.c} strokeWidth="1" /><T x={px + pw + 10} y={ends[i] + 3.5} a="start" c={s.c}>{s.name}</T></g>)}
    {children?.({ X, Y, px, pw, py, h })}
  </g>;
  return { el, height: 17 + h + 32, X, Y };
}

/* ------------------------------------------------------------ tables */

/** Cells wrap first; a table that still does not fit becomes one labelled card per row. */
export function Table({ caption, headers, rows, limit = 12 }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, shown = long && !open ? rows.slice(0, limit) : rows;
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width, shown.length]);
  useLayoutEffect(() => {
    const table = mode === 'table' && ref.current?.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  });
  return <div ref={ref} className="tb-table-wrap">
    {mode === 'table'
      ? <table className="tb-table"><caption>{caption}</caption>
        <thead><tr>{headers.map((header, j) => <th key={j} scope="col">{header}</th>)}</tr></thead>
        <tbody>{shown.map((cells, i) => <tr key={i}>{cells.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}</tr>)}</tbody></table>
      : <div className="tb-cards"><p>{caption}</p><ul>{shown.map((cells, i) => <li key={i}><dl>
        {cells.map((cell, j) => <div key={j}><dt>{headers[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></div>}
    {long && <p className="tb-excerpt"><span>{open ? `All ${rows.length} rows shown.` : `Showing ${shown.length} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : `Show all ${rows.length}`}</button></p>}
  </div>;
}
