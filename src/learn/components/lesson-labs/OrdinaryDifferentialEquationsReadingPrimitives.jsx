import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './ordinary-differential-equations-reading-flow.css';
import { MathBlock as SharedMathBlock } from '../content/Math.jsx';

// Identity hues: amber is the selected/primary state; cyan an input, forcing or rate;
// rose a comparison or reference history, an excluded branch or a boundary mark; violet a
// second coordinate, column or method. Every caption names the mapping it uses.
export const odeColours = {
  state: '#e7b54a',
  input: '#70bdcc',
  comparison: '#d89ca9',
  second: '#b2a0d7',
  axis: '#888',
};

// A figure recomposes, rather than scrolls, when its column is narrower than 36 root-em
// (phones, and tablets with enlarged text). Every drawing inside it reads the same decision.
const OdeCompact = createContext(false);
export const useOdeCompact = () => useContext(OdeCompact);

function useCompactColumn(ref) {
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const measure = () => {
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const next = node.clientWidth > 0 && node.clientWidth / root < 36;
      setCompact(previous => (previous === next ? previous : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return compact;
}

export function odeFormat(value, digits = 6) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value < 0 ? '−∞' : '∞';
  if (value === 0) return '0';
  const formatted = Math.abs(value) < 1e-5 || Math.abs(value) >= 1e6
    ? value.toExponential(digits - 1)
    : String(Number(value.toFixed(digits)));
  return formatted.replaceAll('-', '−');
}

function ReadingRegion({ label, children, table = false, tall = false, kind = table ? 'table' : 'drawing' }) {
  const ref = useRef(null);
  const hintId = useId();
  const [overflow, setOverflow] = useState({ horizontal: true, vertical: tall });
  useEffect(() => {
    const element = ref.current;
    const measure = () => setOverflow({
      horizontal: element.scrollWidth > element.clientWidth + 2,
      vertical: element.scrollHeight > element.clientHeight + 2,
    });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [children]);
  const needsScroll = overflow.horizontal || overflow.vertical;
  const directions = overflow.horizontal && overflow.vertical
    ? 'sideways and down'
    : overflow.horizontal ? 'sideways' : 'down';
  return <div className="ode-reading-region">
    {needsScroll && <p id={hintId} className="ode-scroll-hint">
      Scroll {directions} to read the complete {kind}. Focus it and use the arrow keys.
    </p>}
    <div ref={ref} className={`ode-scroll-region${tall ? ' ode-scroll-region--tall' : ''}`}
      role="region" aria-label={label} aria-describedby={needsScroll ? hintId : undefined}
      tabIndex={needsScroll ? 0 : undefined}>
      {children}
    </div>
  </div>;
}

// The shared MathBlock measures its own width and becomes a labelled sideways scroller only
// when the equation is wider than the column, so no second scroll region wraps it here.
export function OdeMathBlock({ children, caption }) {
  return <SharedMathBlock caption={caption}>{children}</SharedMathBlock>;
}

export function OdeFigure({ id, children, caption }) {
  const ref = useRef(null);
  const compact = useCompactColumn(ref);
  return <figure ref={ref} className="ode-reading-figure" data-mechanism={id} aria-label={id}
    data-compact={compact ? '' : undefined}>
    <OdeCompact.Provider value={compact}>{children}</OdeCompact.Provider>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// Panels sit side by side when the column is wide and stack when it is narrow.
export function OdePanels({ children, columns = 2 }) {
  const compact = useOdeCompact();
  return <div className="ode-panels" style={{ '--ode-panel-columns': compact ? 1 : columns }}>{children}</div>;
}

// Labels are 15 drawing units. When a scene is scaled down so far that 15 units would render
// below 12.2 CSS px (a narrow column with enlarged text), the label size grows in drawing units
// just enough to keep that rendered size. `scale` (size / 15) lets label placement
// (odePlaceLabels) reserve room for the grown labels. The size is measured again whenever the
// drawing mounts, is replaced, changes size, its column changes size, or it nears the viewport.
const LABEL_UNITS = 15, LABEL_MIN_PX = 12.2;
export function useOdeLabelSize(viewWidth) {
  const [node, setNode] = useState(null);
  const [units, setUnits] = useState(LABEL_UNITS);
  useLayoutEffect(() => {
    if (!node) return undefined;
    const measure = () => {
      const rendered = node.getBoundingClientRect().width;
      if (!(rendered > 1)) return;
      const next = Math.ceil(Math.max(LABEL_UNITS, LABEL_MIN_PX * viewWidth / rendered) * 10) / 10;
      setUnits(previous => (previous === next ? previous : next));
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(node);
    if (node.parentElement) resize.observe(node.parentElement);
    const near = typeof IntersectionObserver === 'undefined' ? null
      : new IntersectionObserver(measure, { rootMargin: '150% 0px' });
    near?.observe(node);
    window.addEventListener('resize', measure);
    return () => { resize.disconnect(); near?.disconnect(); window.removeEventListener('resize', measure); };
  }, [node, viewWidth]);
  return { ref: setNode, size: `${units}px`, scale: units / LABEL_UNITS };
}

// One drawing. It scales to the reading column and never scrolls. A scene may supply a
// second, narrower geometry (compactWidth/compactHeight); `children` may then be a function
// of { compact, width, height, labelScale }. OdePlot passes its own `labelSize`.
export function OdeScene({ label, width = 640, height = 320, compactWidth, compactHeight, maxWidth, labelSize, children }) {
  const titleId = useId();
  const compact = useOdeCompact();
  const viewWidth = compact && compactWidth ? compactWidth : width;
  const viewHeight = compact && compactHeight ? compactHeight : height;
  const own = useOdeLabelSize(labelSize ? 0 : viewWidth);
  const sizing = labelSize ?? own;
  return <svg ref={sizing.ref} className="ode-reading-scene" viewBox={`0 0 ${viewWidth} ${viewHeight}`}
    style={{ maxWidth: maxWidth ?? `${Math.round(viewWidth * 1.2)}px`, '--ode-label-size': sizing.size }} role="img" aria-labelledby={titleId}>
    <title id={titleId}>{label}</title>
    {typeof children === 'function' ? children({ compact, width: viewWidth, height: viewHeight, labelScale: sizing.scale }) : children}
  </svg>;
}

// The rendered width of a label in drawing units, measured with the label font (the stack in
// .ode-reading-label) so placement reserves the real width; undefined where no canvas exists.
let odeMeasure;
export function odeTextWidth(text, size) {
  if (typeof document === 'undefined') return undefined;
  odeMeasure ??= document.createElement('canvas').getContext('2d');
  if (!odeMeasure) return undefined;
  odeMeasure.font = `${size}px ui-monospace, SFMono-Regular, Consolas, monospace`;
  return odeMeasure.measureText(String(text)).width + 2;
}

// Places short point labels beside their points, keeping them inside `bounds`, apart from each
// other and clear of drawn strokes. Each item has point [x, y] in drawing units, an optional `from`
// point giving the direction the label should continue (for example an arrow's tail), text and
// colour. `obstacles` are segments [x1, y1, x2, y2] (axes, edges, arrows, curves) that no label box
// may cross; if no candidate is free, the one crossing the fewest samples is used.
export function odePlaceLabels(items, bounds, { obstacles = [], scale = 1, charWidth = 9.2 * scale, lineHeight = 16 * scale } = {}) {
  const placed = [];
  const box = (x, y, anchor, width) => {
    const left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    return { left, right: left + width, top: y - lineHeight + 3, bottom: y + 4 };
  };
  const clash = (a, b) => a.left < b.right + 4 && b.left < a.right + 4 && a.top < b.bottom + 2 && b.top < a.bottom + 2;
  const inside = b => b.left >= bounds.left && b.right <= bounds.right && b.top >= bounds.top && b.bottom <= bounds.bottom;
  const samples = obstacles.flatMap(([x1, y1, x2, y2]) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2));
    return Array.from({ length: n + 1 }, (_, k) => [x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n]);
  });
  const within = (b, x, y) => x > b.left - 3 && x < b.right + 3 && y > b.top - 1 && y < b.bottom + 1;
  const crossings = b => samples.reduce((count, [x, y]) => count + (within(b, x, y) ? 1 : 0), 0);
  // A label far from its point gets a leader (see OdePlacedLabels); the leader must not cross an
  // already placed label, and once placed it becomes an obstacle for the labels that follow.
  const leaderPoints = (b, px, py) => {
    const nearX = Math.max(b.left, Math.min(px, b.right)), nearY = Math.max(b.top, Math.min(py, b.bottom));
    const distance = Math.hypot(nearX - px, nearY - py);
    if (distance <= 22) return [];
    const n = Math.ceil(distance / 2);
    return Array.from({ length: n + 1 }, (_, k) => [px + (nearX - px) * k / n, py + (nearY - py) * k / n]);
  };
  return items.map(item => {
    const width = odeTextWidth(item.text, 15 * scale) ?? charWidth * [...item.text].length;
    const [px, py] = item.point;
    const [fx, fy] = item.from ?? [px - 1, py + 1];
    let dx = px - fx, dy = py - fy;
    const length = Math.hypot(dx, dy);
    if (length < 3) { dx = .7; dy = -.7; } else { dx /= length; dy /= length; }
    const along = dx > .3 ? 'start' : dx < -.3 ? 'end' : 'middle';
    const candidates = [[px + dx * 12, py + dy * 12 + (dy > .3 ? 12 : dy < -.3 ? -2 : 5), along],
      [px - 10, py + 5, 'end'], [px + 10, py + 5, 'start']];
    for (const gap of [0, 1, 2, 3, 4, 5, 6, 8]) {
      const up = py - 10 - 18 * gap, down = py + 22 + 18 * gap;
      candidates.push([px + 10, up, 'start'], [px + 10, down, 'start'], [px - 10, up, 'end'], [px - 10, down, 'end'],
        [px, up, 'middle'], [px, down, 'middle']);
      if (gap) candidates.push([px + 10 + 30 * gap, py + 5, 'start'], [px - 10 - 30 * gap, py + 5, 'end']);
    }
    // A label too wide to sit beside its point may still fit flush with either side of the bounds.
    for (const gap of [0, 1, 2, 3, 4, 5, 6, 8]) {
      const up = py - 10 - 18 * gap, down = py + 22 + 18 * gap;
      candidates.push([bounds.left, up, 'start'], [bounds.left, down, 'start'], [bounds.right, up, 'end'], [bounds.right, down, 'end']);
    }
    // Last resort: a ring of positions at growing distances in every direction.
    for (const radius of [24, 40, 60, 85, 115]) {
      for (let k = 0; k < 16; k += 1) {
        const angle = k * Math.PI / 8, cx = Math.cos(angle), cy = Math.sin(angle);
        candidates.push([px + radius * cx, py + radius * cy + 5, cx > .3 ? 'start' : cx < -.3 ? 'end' : 'middle']);
      }
    }
    let best = null;
    for (const [x, y, anchor] of candidates) {
      const b = box(x, y, anchor, width);
      if (!inside(b) || placed.some(other => clash(b, other))) continue;
      const leader = leaderPoints(b, px, py);
      const count = crossings(b) + 3 * leader.reduce((total, [x, y]) => total + placed.filter(other => within(other, x, y)).length, 0);
      if (!best || count < best.count) best = { x, y, anchor, count };
      if (count === 0) break;
    }
    const choice = best ?? { x: candidates[0][0], y: candidates[0][1], anchor: candidates[0][2] };
    const chosen = box(choice.x, choice.y, choice.anchor, width);
    placed.push(chosen);
    samples.push(...leaderPoints(chosen, px, py));
    return { ...item, x: choice.x, y: choice.y, anchor: choice.anchor, box: chosen };
  });
}

// Renders placed labels. A label that had to move away from its point gets a short leader in its
// own colour from the point to the nearest edge of the label, so it still reads as that point's label.
export function OdePlacedLabels({ labels }) {
  return labels.map(label => {
    const [px, py] = label.point;
    const b = label.box;
    const nearX = Math.max(b.left, Math.min(px, b.right)), nearY = Math.max(b.top, Math.min(py, b.bottom));
    const distance = Math.hypot(nearX - px, nearY - py);
    return <g key={label.text}>
      {distance > 22 && <line x1={px + 6 * (nearX - px) / distance} y1={py + 6 * (nearY - py) / distance}
        x2={nearX - 6 * (nearX - px) / distance} y2={nearY - 6 * (nearY - py) / distance} stroke={label.colour} strokeWidth={1.2} />}
      <OdeLabel x={label.x} y={label.y} anchor={label.anchor} colour={label.colour}>{label.text}</OdeLabel>
    </g>;
  });
}

// The parts of a polyline inside a rectangle, as separate runs (Liang-Barsky on each segment). A
// plot draws only these, so no stroke exists outside the plotted area, even where a clip path
// would hide it, and labels beside the plot are never crossed by hidden geometry.
export function odeClipRuns(points, { left, right, top, bottom }) {
  const runs = [];
  let current = null;
  for (let k = 1; k < points.length; k += 1) {
    const [x0, y0] = points[k - 1], [x1, y1] = points[k];
    if (![x0, y0, x1, y1].every(Number.isFinite)) { current = null; continue; }
    const dx = x1 - x0, dy = y1 - y0;
    let t0 = 0, t1 = 1, visible = true;
    for (const [p, q] of [[-dx, x0 - left], [dx, right - x0], [-dy, y0 - top], [dy, bottom - y0]]) {
      if (p === 0) { if (q < 0) { visible = false; break; } continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) { visible = false; break; } if (r > t0) t0 = r; }
      else { if (r < t0) { visible = false; break; } if (r < t1) t1 = r; }
    }
    if (!visible) { current = null; continue; }
    const start = [x0 + t0 * dx, y0 + t0 * dy], end = [x0 + t1 * dx, y0 + t1 * dy];
    if (!current || t0 > 0) { current = [start]; runs.push(current); }
    current.push(end);
    if (t1 < 1) current = null;
  }
  return runs;
}

// Straight segments of a polyline, for use as label obstacles.
export const odeSegments = points => points.slice(1).map((point, index) => [...points[index], ...point]);

export function OdeLabel({ x, y, anchor = 'start', colour = '#ddd', children }) {
  return <text x={x} y={y} textAnchor={anchor} fill={colour} className="ode-reading-label">{children}</text>;
}

export function OdeArrow({ x1, y1, x2, y2, colour = '#ddd', dashed = false, width = 2 }) {
  if (x1 === x2 && y1 === y2) return null;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = Math.min(8, .35 * Math.hypot(x2 - x1, y2 - y1));
  const points = [
    [x2, y2],
    [x2 - head * Math.cos(angle - .45), y2 - head * Math.sin(angle - .45)],
    [x2 - head * Math.cos(angle + .45), y2 - head * Math.sin(angle + .45)],
  ];
  return <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colour} strokeWidth={width}
      strokeDasharray={dashed ? '5 4' : undefined} />
    <polygon points={points.map(point => point.join(',')).join(' ')} fill={colour} />
  </g>;
}

// A data table. When its natural width does not fit the column (phones, enlarged text), the same
// rows are shown as labelled cards instead of a sideways-scrolling table. A hidden copy of the table
// keeps measuring its natural width so the layout can switch back when the column grows.
export function OdeTable({ label, columns, rows, tall = false }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const measure = () => {
      const table = node.querySelector('table');
      if (!table) return;
      const next = table.getBoundingClientRect().width > node.clientWidth + 2;
      setCards(previous => (previous === next ? previous : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [columns, rows]);
  const table = <table aria-hidden={cards ? 'true' : undefined}><thead><tr>{columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, column) => column === 0
      ? <th key={column} scope="row">{value}</th>
      : <td key={column}>{value}</td>)}</tr>)}</tbody>
  </table>;
  return <div ref={ref} className="ode-reading-table">
    <p className="ode-table-label">{label}</p>
    {cards
      ? <>
        <div className="ode-table-measure">{table}</div>
        <div className={`ode-row-cards${tall ? ' ode-scroll-region--tall' : ''}`} role="list" aria-label={label}
          tabIndex={tall ? 0 : undefined}>
          {rows.map((row, index) => <div key={index} role="listitem" className="ode-row-card">
            <p className="ode-row-card-title">{columns[0]}: {row[0]}</p>
            <dl>{columns.slice(1).map((column, cell) => <div key={cell}><dt>{column}</dt><dd>{row[cell + 1]}</dd></div>)}</dl>
          </div>)}
        </div>
      </>
      : <ReadingRegion label={label} table tall={tall}>{table}</ReadingRegion>}
  </div>;
}

export function odeSamples(start, end, fn, intervals = 80) {
  return Array.from({ length: intervals + 1 }, (_, index) => {
    const time = start + (end - start) * index / intervals;
    return [time, fn(time)];
  });
}

// A plot keeps its data domains at every width; only the canvas recomposes. Plots whose
// height is at least 0.8 of their width are treated as equal-scale planes and keep that ratio.
// `margin` widens a side; `yTickFormat` relabels y ticks (for example powers of ten).
export function OdePlot({ label, xDomain, yDomain, xLabel, yLabel,
  series = [], references = [], width = 640, height = 350, margin = {}, yTicks, yTickFormat, children }) {
  const clipId = useId();
  const compact = useOdeCompact();
  const square = height >= .8 * width;
  const wideLeft = margin.left ?? 80, wideRight = margin.right ?? 35;
  const narrowLeft = margin.left ?? 64, narrowRight = margin.right ?? 20;
  const sceneWidth = compact ? 420 : width;
  const labelSize = useOdeLabelSize(sceneWidth);
  const left = compact ? narrowLeft : wideLeft, right = sceneWidth - (compact ? narrowRight : wideRight);
  const top = margin.top ?? 45, bottomMargin = margin.bottom ?? 70;
  const widePlotHeight = height - top - bottomMargin;
  const plotHeight = compact && square
    ? Math.round(widePlotHeight * (right - left) / (width - wideLeft - wideRight)) : widePlotHeight;
  const sceneHeight = plotHeight + top + bottomMargin;
  const bottom = top + plotHeight;
  const x = value => left + (value - xDomain[0]) / (xDomain[1] - xDomain[0]) * (right - left);
  const y = value => bottom - (value - yDomain[0]) / (yDomain[1] - yDomain[0]) * (bottom - top);
  const ticks = domain => [...new Set([domain[0], ...(domain[0] < 0 && domain[1] > 0 ? [0] : []), domain[1]])];
  const yFormat = yTickFormat ?? (value => odeFormat(value, 3));
  // A zero label keeps priority: an end label that would crowd it keeps its tick but no text.
  const xLabelWidth = value => 9 * odeFormat(value, 3).length;
  const xShown = value => value === 0 || !(xDomain[0] < 0 && xDomain[1] > 0)
    || Math.abs(x(value) - x(0)) > (xLabelWidth(value) + xLabelWidth(0)) / 2 + 8;
  const yValues = yTicks ?? ticks(yDomain);
  const yShown = value => value === 0 || !yValues.includes(0) || Math.abs(y(value) - y(0)) > 22;
  return <OdeScene label={label} width={sceneWidth} height={sceneHeight} labelSize={labelSize}>
    <defs><clipPath id={clipId}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath></defs>
    <line x1={left} y1={bottom} x2={right} y2={bottom} stroke={odeColours.axis} />
    <line x1={left} y1={top} x2={left} y2={bottom} stroke={odeColours.axis} />
    {ticks(xDomain).map(value => <g key={value}>
      <line x1={x(value)} x2={x(value)} y1={bottom} y2={bottom + 6} stroke={odeColours.axis} />
      {xShown(value) && <OdeLabel x={x(value)} y={bottom + 27} anchor="middle">{odeFormat(value, 3)}</OdeLabel>}
    </g>)}
    {yValues.map(value => <g key={value}>
      <line x1={left - 6} x2={left} y1={y(value)} y2={y(value)} stroke={odeColours.axis} />
      {yShown(value) && <OdeLabel x={left - 10} y={y(value) + 5} anchor="end">{yFormat(value)}</OdeLabel>}
    </g>)}
    <OdeLabel x={(left + right) / 2} y={sceneHeight - 15} anchor="middle">{xLabel}</OdeLabel>
    <OdeLabel x={Math.min(left, 14)} y={24}>{yLabel}</OdeLabel>
    <g clipPath={`url(#${clipId})`}>
      {references.map((reference, index) => reference.axis === 'x'
        ? <line key={index} x1={x(reference.value)} x2={x(reference.value)} y1={top} y2={bottom}
          stroke={reference.colour ?? odeColours.axis} strokeDasharray="5 4" />
        : <line key={index} x1={left} x2={right} y1={y(reference.value)} y2={y(reference.value)}
          stroke={reference.colour ?? odeColours.axis} strokeDasharray="5 4" />)}
      {series.map((line, index) => <g key={index}>
        {line.connect !== false && odeClipRuns(line.points.map(point => [x(point[0]), y(point[1])]),
          { left, right, top, bottom }).map((run, part) => <polyline key={part}
          points={run.map(point => point.join(',')).join(' ')}
          fill="none" stroke={line.colour ?? odeColours.state} strokeWidth={line.width ?? 2}
          strokeDasharray={line.dashed ? (line.dash ?? '6 4') : undefined} />)}
        {line.dots && line.points.map((point, dot) => <circle key={dot} cx={x(point[0])} cy={y(point[1])}
          r={4} fill={line.colour ?? odeColours.state} />)}
      </g>)}
    </g>
    {typeof children === 'function' ? children({ x, y, left, right, top, bottom, compact, width: sceneWidth, height: sceneHeight, labelScale: labelSize.scale }) : children}
  </OdeScene>;
}
