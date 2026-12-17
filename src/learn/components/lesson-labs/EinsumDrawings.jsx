import { useId, useLayoutEffect, useRef, useState } from 'react';
import { einsumNumber } from '../../data/einsum-models.js';
import './einsum-flow.css';
export const f = einsumNumber;
export const sum = values => values.reduce((a, b) => a + b, 0);
export const dot = (a, b) => sum(a.map((x, i) => x * b[i]));
export const transpose = A => A[0].map((_, j) => A.map(row => row[j]));
export const mm = (A, B) => A.map(row => transpose(B).map(col => dot(row, col)));
export const mv = (A, v) => A.map(row => dot(row, v));
export const pair = v => '[' + v.map(f).join(', ') + ']';
export const X = Array.from({
  length: 2
}, (_, b) => Array.from({
  length: 3
}, (_, n) => Array.from({
  length: 4
}, (_, d) => 12 * b + 4 * n + d)));
export const W = [[1, 0], [0, 1], [1, -1], [2, 0]];
export const transformX = X.map(slab => slab.map(row => transpose(W).map(col => dot(row, col))));
export function Figure({
  name,
  caption,
  children
}) {
  return <figure className="ef-figure" data-ef-figure={name}>{children}<figcaption>{caption}</figcaption></figure>;
}
export function Panels({
  children
}) {
  return <div className="ef-panels">{children}</div>;
}
export function Panel({
  title,
  children
}) {
  return <div className="ef-panel"><p className="ef-panel-label">{title}</p>{children}</div>;
}
export function Scene({
  label,
  description,
  width = 360,
  height = 280,
  children
}) {
  const id = useId();
  const svg = useRef(null);
  // The drawing scales through its viewBox down to the reading width; wide content
  // is recomposed into stacked panels instead of scrolling sideways. --ef-min-text is the
  // user-unit size that renders at 12 CSS px at the current scale, so no label shrinks below it.
  useLayoutEffect(() => {
    const element = svg.current;
    if (!element) return undefined;
    const update = () => {
      const rendered = element.getBoundingClientRect().width;
      if (rendered > 0) element.style.setProperty('--ef-min-text', `${(12 * width / rendered).toFixed(2)}px`);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);
  return <div className="ef-scene-wrap">
    <svg ref={svg} className="ef-scene" style={{
      '--ef-scene-width': width
    }} viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={id}>
      <title id={id}>{label}</title>{description && <desc>{description}</desc>}{children}
    </svg>
  </div>;
}
export function Arrow({
  from,
  to,
  kind = 'left',
  dashed = false
}) {
  const [x, y] = to,
    dx = x - from[0],
    dy = y - from[1],
    length = Math.hypot(dx, dy),
    ux = length ? dx / length : 0,
    uy = length ? dy / length : 0;
  return <g className={'ef-arrow ' + kind + (dashed ? ' dashed' : '')}><line x1={from[0]} y1={from[1]} x2={x} y2={y} />{length > 1 && <path d={`M${x - 8 * ux + 4 * uy},${y - 8 * uy - 4 * ux} L${x},${y} L${x - 8 * ux - 4 * uy},${y - 8 * uy + 4 * ux}`} />}</g>;
}
export function Matrix({
  values,
  label,
  rowLabels,
  columnLabels,
  selected = [],
  kind = 'left',
  cellWidth = 65
}) {
  const rows = Array.isArray(values[0]) ? values : [values],
    cols = rows[0].length;
  const valueWidth = Math.max(...rows.flat().map(value => String(typeof value === 'number' ? f(value) : value).length * 9 + 16));
  cellWidth = Math.max(cellWidth, valueWidth);
  const margin = rowLabels ? Math.max(50, ...rowLabels.map(x => String(x).length * 8 + 20)) : 50;
  const width = Math.max(230, cols * cellWidth + margin + 20),
    height = rows.length * 48 + 68;
  return <Panel title={label}><Scene label={`${label}; ${rows.length} rows, ${cols} columns`} width={width} height={height}>
    {Array.from({
        length: cols
      }, (_, j) => <text key={j} x={margin + (j + .5) * cellWidth} y={20} textAnchor="middle">{columnLabels?.[j] ?? j}</text>)}
    {rows.map((row, i) => <g key={i}><text x={margin - 14} y={57 + 48 * i} textAnchor="end">{rowLabels?.[i] ?? i}</text>{row.map((value, j) => {
          const active = selected.some(([r, c]) => r === i && c === j);
          return <g key={j} className={'ef-cell ' + kind + (active ? ' selected' : '')} data-address={`${i},${j}`}><rect x={margin + j * cellWidth} y={29 + 48 * i} width={cellWidth - 3} height={44} /><text x={margin + (j + .5) * cellWidth - 2} y={57 + 48 * i} textAnchor="middle">{typeof value === 'number' ? f(value) : value}</text></g>;
        })}</g>)}
  </Scene></Panel>;
}
export function TensorSlabs({
  values = X,
  label = 'X[b,n,d]',
  selected = [1, 0, 2],
  axes = ['b', 'n', 'd']
}) {
  return <div className="ef-slabs"><p className="ef-panel-label">{label}; successive {axes[0]} slices</p><Panels>{values.map((slab, b) => <Matrix key={b} values={slab} label={`${axes[0]}=${b}; rows ${axes[1]}, columns ${axes[2]}`} kind={b ? 'right' : 'left'} selected={selected[0] === b ? [[selected[1], selected[2]]] : []} />)}</Panels></div>;
}
// Tables never scroll sideways: cells wrap first; when the wrapped table is still wider than the
// column, every row becomes a labelled card. In that card layout, tables longer than twelve rows show their first
// eight rows, the row count and a button that reveals every row.
export function NumericTable({
  label,
  headers,
  rows,
  tall = false
}) {
  const box = useRef(null), table = useRef(null);
  const [stacked, setStacked] = useState(false), [all, setAll] = useState(false);
  // Extra rows are hidden by CSS only in the card layout, so measuring the full table is unaffected.
  const long = tall || rows.length > 12, excerpt = long && stacked && !all;
  useLayoutEffect(() => {
    const wrap = box.current, element = table.current;
    if (!wrap || !element) return undefined;
    const update = () => {
      const was = element.classList.contains('ef-table-stacked');
      if (was) element.classList.remove('ef-table-stacked');
      const next = element.scrollWidth > wrap.clientWidth + 1;
      if (was) element.classList.add('ef-table-stacked');
      setStacked(prior => prior === next ? prior : next);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [rows, headers, all]);
  return <div className="ef-table-owner"><p>{label}{long && stacked && <span className="ef-table-count"> · {excerpt ? `first 8 of ${rows.length} rows` : `all ${rows.length} rows`}</span>}</p><div ref={box} className="ef-table-scroll" role="region" aria-label={label}><table ref={table} className={stacked ? 'ef-table-stacked' : undefined}><thead><tr>{headers.map((x, i) => <th scope="col" key={i}>{x}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i} className={long && !all && i >= 8 ? 'ef-row-extra' : undefined}>{row.map((x, j) => <td key={j}><span className="ef-cell-label" aria-hidden="true">{headers[j]}: </span>{typeof x === 'number' ? f(x) : x}</td>)}</tr>)}</tbody></table></div>{long && stacked && <button type="button" className="ef-row-toggle" aria-expanded={all} onClick={() => setAll(value => !value)}>{all ? 'Show only the first 8 rows' : `Show all ${rows.length} rows`}</button>}</div>;
}
export function ProductJoin({
  terms,
  label,
  result = sum(terms.map(t => t.product)),
  sumLabel = 'sum',
  names
}) {
  // Keep each complete displayed token inside its node, then reserve clear edges.
  // Nine user units per character bounds the topic's 14px numeric SVG font.
  const radius = (values, minimum) => Math.max(minimum, ...values.map(value => f(value).length * 4.5 + 8));
  const ra = radius(terms.map(t => t.a), 22), rb = radius(terms.map(t => t.b), 22);
  const rp = radius(terms.map(t => t.product), 24), rs = radius([result], 29);
  const largest = Math.max(ra, rb, rp);
  const rowHeight = largest > 24 ? Math.max(80, 2 * largest + 36) : 80;
  const cy = largest > 24 ? largest + 27 : 45;
  const xa = 38 + ra, xb = xa + ra + 48 + rb;
  const xp = xb + rb + 85 + rp, xs = xp + rp + 16 + rs;
  const height = terms.length * rowHeight + 84 + 2 * Math.max(0, rs - 29);
  const sumY = height - Math.max(40, rs + 11), width = xs + rs + 19;
  return <div><Scene label={label} width={width} height={height}>{terms.map((term, i) => <g key={i}>
    <text x={12} y={19 + i * rowHeight}>{names?.[i] ?? term.name ?? `choice ${i}`}</text>
    <circle className="ef-node left" cx={xa} cy={cy + i * rowHeight} r={ra} /><text x={xa} y={cy + 5 + i * rowHeight} textAnchor="middle">{f(term.a)}</text>
    <text x={(xa + ra + xb - rb) / 2 - 1} y={cy + 5 + i * rowHeight}>×</text><circle className="ef-node right" cx={xb} cy={cy + i * rowHeight} r={rb} /><text x={xb} y={cy + 5 + i * rowHeight} textAnchor="middle">{f(term.b)}</text>
    <Arrow from={[xb + rb + 4, cy + i * rowHeight]} to={[xp - rp - 4, cy + i * rowHeight]} kind="right" /><circle className="ef-node result" cx={xp} cy={cy + i * rowHeight} r={rp} /><text x={xp} y={cy + 5 + i * rowHeight} textAnchor="middle">{f(term.product)}</text>
    <line className="ef-reference" x1={xp + rp + 3} y1={cy + i * rowHeight} x2={xs} y2={sumY - 10} />
  </g>)}<circle className="ef-node result" cx={xs} cy={sumY} r={rs} /><text x={xs} y={sumY + 5} textAnchor="middle">{f(result)}</text><text x={xp - 23} y={height - 15}>Σ products</text></Scene><p className="ef-readout">{sumLabel}: {f(result)}</p></div>;
}
export function ContractionDrawing({
  state,
  operands,
  cellIndex = 0,
  label = 'Addressed products'
}) {
  const cell = state.cells[Math.min(cellIndex, state.cells.length - 1)];
  return <div><Panels>{operands.map((operand, i) => {
        const shape = state.shapes[i],
          selected = cell.terms.map(term => term.sources[i].coordinates);
        if (shape.length <= 2) return <Matrix key={i} label={`Operand ${i}: axes ${state.inputs[i]}, shape ${pair(shape)}`} values={operand} kind={i ? 'right' : 'left'} selected={shape.length === 1 ? selected.map(c => [0, c[0]]) : selected} />;
        return <NumericTable key={i} label={`Operand ${i}: selected source addresses`} headers={['Address', 'Value']} rows={cell.terms.map(t => [pair(t.sources[i].coordinates), t.sources[i].value])} />;
      })}</Panels><ProductJoin label={label + '; output ' + pair(cell.coordinates)} terms={cell.terms.map(t => ({
      a: t.sources[0].value,
      b: t.sources[1]?.value ?? 1,
      product: t.product,
      name: Object.entries(t.indices).map(([k, v]) => k + '=' + v).join(', ')
    }))} result={cell.value} sumLabel={`output ${pair(cell.coordinates)}`} />
    <NumericTable label={`Complete output: axes ${state.output || 'none (scalar)'}, shape ${pair(state.outputShape)}`} headers={['Output address', 'Value']} rows={state.cells.map(c => [pair(c.coordinates), c.value])} />
  </div>;
}
// Greedy label placement: each label takes its first candidate offset that stays inside
// the drawing and clears every label and reserved box already placed.
export function placeTags(items, px, py, bounds) {
  // Reserved marks cost 1 per touch (HARD for axes, hulls, arrows and named levels); another label costs 1000.
  const boxes = (bounds.reserved || []).map(box => box.length > 4 ? box : [...box, 1]);
  // Sized for the largest label text (about 16 user units when the drawing is scaled down).
  const widthOf = text => [...text].length * 9.4;
  const boxOf = (x, y, anchor, w) => {
    const left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return [left - 2, y - 14, left + w + 2, y + 5];
  };
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  return items.map(item => {
    const w = widthOf(item.text), X = px(item.at[0]), Y = py(item.at[1]);
    // The first clear designed slot wins. Otherwise every slot is scored by its collisions plus,
    // for fallback slots, one point per 25 units of distance, so a label moves away from a faint
    // mark only a little but always clears axes, hulls, arrows and other labels when it can.
    let best = null;
    // bounds.reach keeps every slot within that many units of the label's own anchor (labels of
    // component arrows must stay beside their arrow, even over a faint hatch).
    const slots = [...item.candidates, ...far].filter(([dx, dy]) => !bounds.reach || Math.hypot(dx, dy) <= bounds.reach);
    for (const [k, [dx, dy, anchor]] of slots.entries()) {
      const box = boxOf(X + dx, Y + dy, anchor, w);
      if (box[0] < 2 || box[2] > bounds.width - 2 || box[1] < 2 || box[3] > bounds.height) continue;
      const hits = boxes.filter(other => hit(other, box)).reduce((total, other) => total + other[4], 0);
      const score = hits + (k < item.candidates.length ? 0 : Math.hypot(dx, dy) / 25);
      if (!best || score < best.score) best = { x: X + dx, y: Y + dy, anchor, box, hits, score };
      if (!hits && k < item.candidates.length) break;
    }
    if (!best) {
      const [dx, dy, anchor] = item.candidates[0];
      best = { x: X + dx, y: Y + dy, anchor, box: boxOf(X + dx, Y + dy, anchor, w) };
    }
    boxes.push([...best.box, 1000]);
    return { ...item, ...best };
  });
}
const far = [0, 1, 2, 3, 4, 5, 6, 7].flatMap(k => [28, 42, 58, 76].map(r => {
  const angle = k * Math.PI / 4, x = Math.round(r * Math.cos(angle)), y = Math.round(r * Math.sin(angle)) + 5;
  return [x, y, x < -4 ? 'end' : x > 4 ? 'start' : 'middle'];
}));
// A finer ring of fallback slots, nearest first, for crowded drawings where the slots above all touch a stroke.
const grid = [];
for (let dx = -84; dx <= 84; dx += 6) for (let dy = -36; dy <= 42; dy += 6) for (const anchor of ['start', 'middle', 'end']) grid.push([dx, dy, anchor]);
grid.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
far.push(...grid);
// cost: what a label pays per touched box (1 for faint marks; HARD for axes, hulls and named levels).
export const HARD = 40;
export function segmentBoxes(from, to, px, py, pad = 3, cost = 1) {
  const [x0, y0, x1, y1] = [px(from[0]), py(from[1]), px(to[0]), py(to[1])], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    return [x - pad, y - pad, x + pad, y + pad, cost];
  });
}
export const around = [[10, -8, 'start'], [-10, -8, 'end'], [10, 18, 'start'], [-10, 18, 'end'], [0, -12, 'middle'], [0, 24, 'middle'], [14, 5, 'start'], [-14, 5, 'end'], [22, -20, 'start'], [-22, -20, 'end'], [22, 30, 'start'], [-22, 30, 'end']];
export function Plane({
  label,
  domain = [-4.5, 4.5],
  vectors = [],
  points = [],
  curves = [],
  lines = [],
  xLabel = 'physical x',
  yLabel = 'physical y',
  overlay,
  legend = true
}) {
  const low = typeof domain[0] === 'number' ? domain : domain[0],
    high = typeof domain[0] === 'number' ? domain : domain[1];
  const xDomain = typeof domain[0] === 'number' ? domain : low,
    yDomain = typeof domain[0] === 'number' ? domain : high;
  const scale = 260 / Math.max(xDomain[1] - xDomain[0], yDomain[1] - yDomain[0]);
  const plotWidth = scale * (xDomain[1] - xDomain[0]),
    plotHeight = scale * (yDomain[1] - yDomain[0]),
    base = 30 + plotHeight;
  const px = x => 60 + scale * (x - xDomain[0]),
    py = y => base - scale * (y - yDomain[0]);
  const path = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${px(x)},${py(y)}`).join(' ');
  return <div><Scene label={label} width={390} height={base + 62}><text x={60} y={17}>{yLabel}</text>
    {[0, .5, 1].map(t => {
        const x = xDomain[0] + t * (xDomain[1] - xDomain[0]),
          y = yDomain[0] + t * (yDomain[1] - yDomain[0]);
        return <g key={t} className="ef-grid"><line x1={px(x)} x2={px(x)} y1={30} y2={base} /><line x1={60} x2={60 + plotWidth} y1={py(y)} y2={py(y)} /><text x={px(x)} y={base + 23} textAnchor="middle">{f(x)}</text><text x={50} y={py(y) + 5} textAnchor="end">{f(y)}</text></g>;
      })}
    {xDomain[0] <= 0 && xDomain[1] >= 0 && <line className="ef-axis" x1={px(0)} x2={px(0)} y1={30} y2={base} />}{yDomain[0] <= 0 && yDomain[1] >= 0 && <line className="ef-axis" x1={60} x2={60 + plotWidth} y1={py(0)} y2={py(0)} />}
    {lines.map((line, i) => <g key={i} className={'ef-level' + (line.kind ? ' ' + line.kind : '')}><path d={path(line.points) + (line.closed ? ' Z' : '')} />{line.label && <text x={line.slot?.[0] ?? 325} y={line.slot?.[1] ?? 45 + i * 25}>{line.label}</text>}</g>)}
    {curves.map((curve, i) => <path key={i} className={'ef-curve ' + (curve.kind || 'left')} d={path(curve.points)} />)}
    {vectors.map((v, i) => <g key={i}><Arrow from={(v.from || [0, 0]).map((x, j) => j ? py(x) : px(x))} to={v.to.map((x, j) => j ? py(x) : px(x))} kind={v.kind || 'left'} dashed={v.dashed} /><title>{v.label || 'vector ' + i}</title></g>)}
    {points.map((p, i) => <g key={i} className={p.kind || 'left'}><circle className={'ef-point' + (p.selected ? ' selected' : '') + (p.hollow ? ' hollow' : '') + (p.reference ? ' reference' : '')} cx={px(p.value[0])} cy={py(p.value[1])} r={p.selected || p.hollow || p.reference ? 5 : 2.7} />{p.label && <text className="ef-geometry-label" x={p.slot?.[0] ?? px(p.value[0]) + 8} y={p.slot?.[1] ?? py(p.value[1]) - 10} textAnchor={p.anchor || 'start'}>{p.label}</text>}</g>)}
    {vectors.filter(v => v.tag).map((v, i) => {
        // An on-drawing name: placed at a data-coordinate anchor plus a pixel offset.
        const at = v.tagAt || v.to, [dx, dy] = v.tagOffset || [6, -8];
        return <text key={'tag' + i} className={'ef-tag ' + (v.kind || 'left')} x={px(at[0]) + dx} y={py(at[1]) + dy} textAnchor={v.tagAnchor || 'start'}>{v.tag}</text>;
      })}
    {overlay && overlay(px, py, { width: 390, height: base + 6, reserved: [[56, 2, 60 + [...yLabel].length * 7.6, 22, 1000], ...[0, .5, 1].map(t => yDomain[0] + t * (yDomain[1] - yDomain[0])).map(y => [50 - f(y).length * 7.5, py(y) - 8, 54, py(y) + 7, 1000]),
      // grid lines: a label may sit on one only when every other place is worse
      ...[0, .5, 1].flatMap(t => [[px(xDomain[0] + t * (xDomain[1] - xDomain[0])) - 1.5, 30, px(xDomain[0] + t * (xDomain[1] - xDomain[0])) + 1.5, base, 1], [60, py(yDomain[0] + t * (yDomain[1] - yDomain[0])) - 1.5, 60 + plotWidth, py(yDomain[0] + t * (yDomain[1] - yDomain[0])) + 1.5, 1]])] })}<text x={60 + plotWidth / 2} y={base + 44} textAnchor="middle">{xLabel}</text>
  </Scene>{legend && vectors.some(v => v.label) && <div className="ef-vector-legend">{vectors.filter(v => v.label).map((v, i) => <p key={i} className={'ef-vector-key ' + (v.kind || 'left') + (v.dashed ? ' dashed' : '')}>{v.label}</p>)}</div>}</div>;
}
export function SignedAreas({
  terms,
  divisor = 1,
  label,
  axisLabels = ['offset i', 'offset j']
}) {
  return <Panels>{terms.map(([a, b], i) => <Panel key={i} title={`row ${i}: ${f(a)}×${f(b)}=${f(a * b)}`}><Scene label={`${label}; row ${i} signed offset product`} width={240} height={230}>
    <path className="ef-axis" d="M30,185 H205 M45,200 V20" />
    <rect className={'ef-area ' + (a * b < 0 ? 'negative' : 'left')} x={45} y={185 - Math.abs(b) * 35} width={Math.abs(a) * 35} height={Math.abs(b) * 35} />
    <text x={55} y={220}>{axisLabels[0]}: {f(a)}</text><text x={55} y={15}>{axisLabels[1]}: {f(b)}</text>
    <text x={55} y={52}>{a * b < 0 ? '− area' : '+ area'} {f(Math.abs(a * b))}</text>
  </Scene></Panel>)}</Panels>;
}
export function OrderTree({
  dimensions,
  first = 'left',
  counts
}) {
  const [a, b, c, d] = dimensions,
    leftFirst = first === 'left',
    temp = leftFirst ? [a, c] : [b, d];
  return <Panel title={leftFirst ? '(AB)C' : 'A(BC)'}><Scene label={`${leftFirst ? 'Left' : 'Right'} first contraction tree`} width={400} height={300}>
    {['A', 'B', 'C'].map((name, i) => <g key={name}><rect className={'ef-tree-matrix ' + (i === 1 ? 'right' : 'left')} x={15 + 132 * i} y={22} width={102} height={60} /><text x={66 + 132 * i} y={45} textAnchor="middle">{name}</text><text x={66 + 132 * i} y={66} textAnchor="middle">{[[a, b], [b, c], [c, d]][i].join('×')}</text></g>)}
    <Arrow from={[leftFirst ? 66 : 198, 84]} to={[200, 138]} /><Arrow from={[leftFirst ? 198 : 330, 84]} to={[200, 138]} kind="right" />
    <rect className="ef-tree-matrix result" x={143} y={140} width={114} height={64} /><text x={200} y={164} textAnchor="middle">{leftFirst ? 'AB' : 'BC'}</text><text x={200} y={187} textAnchor="middle">{temp.join('×')}</text>
    <Arrow from={[leftFirst ? 330 : 66, 84]} to={[200, 237]} kind="right" /><Arrow from={[200, 206]} to={[200, 237]} /><circle className="ef-node result" cx={200} cy={263} r={27} /><text x={200} y={269} textAnchor="middle">{a}×{d}</text>
  </Scene><NumericTable label="Dense multiplication count and first temporary" headers={['First work', 'Last work', 'Total', 'Temporary entries']} rows={[[counts.firstCost, counts.lastCost, counts.total, counts.firstSize]]} /></Panel>;
}
export function SplitMatrix({
  values,
  label,
  groups,
  selected = [],
  kind = 'left',
  cellWidth = 44
}) {
  // Wide containers show one grid; narrow containers stack its column blocks.
  return <div className="ef-split-matrix"><div className="ef-wide-only"><Matrix values={values} label={label} selected={selected} kind={kind} cellWidth={cellWidth} /></div><div className="ef-narrow-only"><p className="ef-panel-label">{label}; stacked in column blocks</p>{groups.map(([start, end, title]) => <Matrix key={start} values={values.map(row => row.slice(start, end))} label={title} kind={kind} cellWidth={cellWidth} columnLabels={Array.from({
        length: end - start
      }, (_, j) => start + j)} selected={selected.filter(([, c]) => c >= start && c < end).map(([r, c]) => [r, c - start])} />)}</div></div>;
}
export function TensorBlock() {
  // Oblique drawing of X with shape (2,3,4): d to the right, n downward, b into the page.
  const cw = 50, ch = 34, dx = 34, dy = -26, ox = 104, oy = 104;
  const P = (b, d) => [ox + d * cw + b * dx, oy + b * dy];
  const Q = (b, n) => [ox + 4 * cw + b * dx, oy + n * ch + b * dy];
  const poly = pts => pts.map(p => p.join(',')).join(' ');
  const centre = pts => [sum(pts.map(p => p[0])) / 4, sum(pts.map(p => p[1])) / 4];
  const top = (b, d) => [P(b, d), P(b, d + 1), P(b + 1, d + 1), P(b + 1, d)];
  const side = (b, n) => [Q(b, n), Q(b + 1, n), Q(b + 1, n + 1), Q(b, n + 1)];
  const rodStart = centre(top(1, 0)), rodEnd = centre(top(1, 3));
  return <><Scene label="Order-three array X of shape (2,3,4) drawn as a block, with slice b = 1 shaded and fiber X[1,0,:] marked" width={420} height={258}>
    {[0, 1, 2].map(n => [0, 1, 2, 3].map(d => <g key={`f${n}${d}`}><rect className="ef-iso-face" x={ox + d * cw} y={oy + n * ch} width={cw} height={ch} /><text x={ox + (d + .5) * cw} y={oy + n * ch + 22} textAnchor="middle">{4 * n + d}</text></g>))}
    {[0, 1].map(b => [0, 1, 2, 3].map(d => <polygon key={`t${b}${d}`} className={'ef-iso-face top' + (b === 1 ? ' slab' : '')} points={poly(top(b, d))} />))}
    {[0, 1].map(b => [0, 1, 2].map(n => <polygon key={`s${b}${n}`} className={'ef-iso-face side' + (b === 1 ? ' slab' : '')} points={poly(side(b, n))} />))}
    <path className="ef-iso-hidden" d={`M${ox + dx},${oy + dy} V${oy + dy + 3 * ch} H${ox + dx + 4 * cw}`} />
    <line className="ef-iso-rod" x1={rodStart[0] - 14} y1={rodStart[1]} x2={rodEnd[0] + 14} y2={rodEnd[1]} />
    {[0, 1, 2, 3].map(d => {
        const [x, y] = centre(top(1, d));
        return <text key={`v${d}`} x={x} y={y + 5} textAnchor="middle">{12 + d}</text>;
      })}
    <polygon className="ef-iso-cell" points={poly(top(1, 2))} />
    <text className="ef-tag left" x={ox - 30} y={oy + 2 * dy - 14}>fiber X[1,0,:] = [12, 13, 14, 15]</text>
    <text className="ef-tag left" x={ox + 4 * cw + 2 * dx + 6} y={oy + 30}>slice</text><text className="ef-tag left" x={ox + 4 * cw + 2 * dx + 6} y={oy + 48}>b = 1</text>
    <Arrow from={[ox, oy + 3 * ch + 16]} to={[ox + 4 * cw, oy + 3 * ch + 16]} kind="result" /><text x={ox + 2 * cw} y={oy + 3 * ch + 38} textAnchor="middle">d: 4 features</text>
    <Arrow from={[ox - 16, oy]} to={[ox - 16, oy + 3 * ch]} kind="result" /><text x={ox - 24} y={oy + 1.5 * ch - 4} textAnchor="end">n: 3</text><text x={ox - 24} y={oy + 1.5 * ch + 14} textAnchor="end">obs.</text>
    <Arrow from={[ox - 8, oy - 6]} to={[ox + 2 * dx - 8, oy + 2 * dy - 6]} kind="result" /><text x={ox + dx - 22} y={oy + dy - 12} textAnchor="end">b: 2</text>
  </Scene><ul className="ef-scene-notes">
    <li>Front face: slice b = 0 (values 0–11).</li>
    <li>Shaded, with dashed hidden edges: back slab b = 1 (values 12–23).</li>
    <li>White outline: the cell X[1,0,2] = 14.</li>
  </ul></>;
}
export function ScaleOrder({
  dimensions,
  counts
}) {
  // Every rectangle uses one cell size, so drawn area is proportional to entry count.
  const [a, b, c, d] = dimensions, gap = 16, n = x => x.toLocaleString('en-US');
  const row1 = [['A', a, b, 'left'], ['B', b, c, 'right'], ['C', c, d, 'left']];
  const row2 = [['(AB)C makes AB', a, c, 'result', counts.left.firstCost, 'abc'], ['A(BC) makes BC', b, d, 'result', counts.right.firstCost, 'bcd']];
  const fits = cell => {
    const w1 = sum(row1.map(([, , cols]) => Math.max(92, cols * cell))) + 2 * gap;
    const w2 = sum(row2.map(([, , cols]) => Math.max(188, cols * cell))) + gap;
    return w1 <= 396 && w2 <= 396 && Math.max(a, b, c) * cell <= 190 && Math.max(a, b) * cell <= 210;
  };
  let cell = 14;
  while (cell > .3 && !fits(cell)) cell = Math.round((cell - .05) * 100) / 100;
  const layout = (row, slot) => {
    let x = 12;
    return row.map(item => {
      const w = Math.max(item[2] * cell, 1), h = Math.max(item[1] * cell, 1), at = x;
      x += Math.max(slot, w) + gap;
      return { item, x: at, w, h };
    });
  };
  const top = layout(row1, 92), bottom = layout(row2, 188);
  const h1 = Math.max(...top.map(r => r.h)), y2 = 14 + h1 + 58, h2 = Math.max(...bottom.map(r => r.h));
  const height = y2 + h2 + 70;
  return <Scene label={`Operands and first temporaries drawn with one cell size for lengths ${dimensions.join(', ')}`} width={420} height={height}>
    {top.map(({ item: [name, rows, cols, kind], x, w, h }) => <g key={name}><rect className={'ef-scale-rect ' + kind} x={x} y={14} width={w} height={h} /><text x={x} y={14 + h1 + 20}>{name}: {rows}×{cols}</text><text className="ef-muted" x={x} y={14 + h1 + 38}>{n(rows * cols)} entries</text></g>)}
    {bottom.map(({ item: [name, rows, cols, kind, cost, rule], x, w, h }) => <g key={name}><rect className={'ef-scale-rect ' + kind} x={x} y={y2} width={w} height={h} /><text x={x} y={y2 + h2 + 20}>{name}</text><text className="ef-muted" x={x} y={y2 + h2 + 38}>{rows}×{cols} = {n(rows * cols)} entries</text><text className="ef-muted" x={x} y={y2 + h2 + 56}>first step {rule} = {n(cost)} mult.</text></g>)}
  </Scene>;
}
export function VisitGrid({
  values,
  selected,
  note
}) {
  // A 2×2 output grid visited in row-major order, with the traced cell outlined.
  const cells = values.flatMap((row, i) => row.map((value, j) => ({ i, j, value })));
  const x = j => 70 + j * 140, y = i => 40 + i * 82;
  return <Scene label="Output cells visited in order; the traced cell is outlined" width={400} height={226}>
    {[0, 1].map(j => <text key={'c' + j} x={x(j) + 60} y={26} textAnchor="middle">j = {j}</text>)}{[0, 1].map(i => <text key={'r' + i} x={56} y={y(i) + 40} textAnchor="end">i = {i}</text>)}
    {cells.map(({ i, j, value }, t) => <g key={t} className={'ef-visit' + (i === selected[0] && j === selected[1] ? ' selected' : '')}><rect x={x(j)} y={y(i)} width={120} height={64} /><text className="ef-visit-order" x={x(j) + 10} y={y(i) + 22}>visit {t + 1}</text><text x={x(j) + 60} y={y(i) + 50} textAnchor="middle">C = {f(value)}</text></g>)}
    <Arrow from={[x(0) + 122, y(0) + 32]} to={[x(1) - 2, y(0) + 32]} kind="result" /><Arrow from={[x(1) + 10, y(0) + 66]} to={[x(0) + 110, y(1) - 2]} kind="result" dashed /><Arrow from={[x(0) + 122, y(1) + 32]} to={[x(1) - 2, y(1) + 32]} kind="result" />
    <text className="ef-muted" x={20} y={218}>{note}</text>
  </Scene>;
}
const subscript = k => '₀₁₂₃₄₅₆₇₈₉'[k];
const weightText = w => w === .5 ? '½' : Number(w.toPrecision(3)) + '·';
export function ValueSpace({
  rows,
  context
}) {
  // Value vectors as points, allowed contributions head to tail, context as the endpoint.
  const allowed = rows.filter(r => r.allowed), corners = rows.map(r => r.value);
  const hull = allowed.length === 2 ? [{
    points: allowed.map(r => r.value),
    kind: 'segment'
  }] : [];
  let tail = [0, 0];
  const vectors = rows.filter(r => r.allowed && r.weight > 0).map((r, i) => {
    const from = tail, to = from.map((x, d) => x + r.weight * r.value[d]);
    tail = to;
    return { from, to, kind: i % 2 ? 'right' : 'left', tag: `${weightText(r.weight)}v${subscript(r.key)}` };
  });
  return <Plane label="Value vectors, their weighted head-to-tail contributions and the resulting context in value space" domain={[-.5, 4.5]} lines={[{
    points: corners,
    kind: 'hull',
    closed: true
  }, ...hull]} vectors={vectors.map(({ from, to, kind }) => ({ from, to, kind }))} legend={false} overlay={(px, py, bounds) => {
    const dots = [...rows.map(r => r.value), context].map(([x, y]) => [px(x) - 7, py(y) - 7, px(x) + 7, py(y) + 7]);
    const lines = [...vectors.flatMap(v => segmentBoxes(v.from, v.to, px, py, 3, HARD)), ...segmentBoxes([-.5, 0], [4.5, 0], px, py, 2, HARD), ...segmentBoxes([0, -.5], [0, 4.5], px, py, 2, HARD), ...corners.flatMap((c, i) => segmentBoxes(c, corners[(i + 1) % 3], px, py, 2, HARD))];
    const items = [{ text: 'context', at: context, className: 'result', candidates: [[-12, -10, 'end'], [-12, 20, 'end'], [12, -10, 'start'], [12, 20, 'start'], ...around] },
      ...rows.map(r => ({ text: r.allowed ? `v${subscript(r.key)} = ${pair(r.value)}` : `v${subscript(r.key)} blocked, weight 0`, at: r.value, className: 'reference', candidates: [[12, 5, 'start'], [-12, 5, 'end'], ...around] })),
      ...vectors.map(v => ({ text: v.tag, at: v.from.map((x, d) => (x + v.to[d]) / 2), className: v.kind, candidates: [[0, 20, 'middle'], [10, -6, 'start'], [-10, -6, 'end'], [10, 16, 'start'], [-10, 16, 'end'], [0, -10, 'middle'], ...around] }))];
    const placed = placeTags(items, px, py, { ...bounds, reserved: [...bounds.reserved, ...dots, ...lines] });
    return <g>
      {rows.map((r, i) => <circle key={i} className={'ef-point ' + (r.allowed ? 'reference' : 'hollow')} cx={px(r.value[0])} cy={py(r.value[1])} r={5} />)}
      <circle className="ef-point selected" cx={px(context[0])} cy={py(context[1])} r={6} />
      {placed.map((t, i) => <text key={i} className={'ef-tag ' + t.className} x={t.x} y={t.y} textAnchor={t.anchor}>{t.text}</text>)}
    </g>;
  }} xLabel="value feature 0" yLabel="value feature 1" />;
}
