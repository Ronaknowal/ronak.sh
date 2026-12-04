import { useId, useLayoutEffect, useRef, useState } from 'react';

/* Drawing vocabulary for the range-query lesson (Algorithms section conventions):
   array cell = charcoal box with a sand outline and its value in bold; a boundary axis of ticks
   0…n sits under the cells because the lesson reasons about half-open boundaries;
   segment-tree node = a box spanning exactly the cells it summarizes, so each child sits under its
   parent's half; its storage index p is a small corner tag when the storage layout matters.
   Active step = amber outline and tint. Path, pending work, candidates and deferred tags = blue.
   Taken pieces and emitted output = light neutral fill with dark text. Padding = dashed and dimmed.
   A moved tag is a dashed amber arrow. Brackets under the axis name a queried region. No green.
   Every drawing is laid out in CSS pixels from its measured column width and the reader's text
   size; label sizes never fall below 12 px, so narrow columns get narrower cells, not smaller text. */

export const GLYPH = 0.62; // advance of one character, in em, for the named code fonts (upper bound)
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const textWidth = (text, size) => String(text).length * GLYPH * size;
export const minus = value => (typeof value === 'number' && value < 0 ? `−${-value}` : String(value));

export function useMeasure() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, base: 16 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => setSize({ width: element.clientWidth, base: parseFloat(getComputedStyle(element).fontSize) || 16 });
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

/** Small-label and value sizes for a drawing whose narrowest text slot is `slot` px wide. */
export function labelSizes(base, slot, chars = 3) {
  const fit = (slot - 6) / (Math.max(chars, 1) * GLYPH);
  const s = clamp(Math.min(base * 0.7, fit + 2), 12, 19);
  const v = clamp(Math.min(base * 0.85, fit), 12, 24);
  return { s, v };
}

export function Drawing({ label, height, width, children, className = '' }) {
  return <svg className={`rq-svg ${className}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>{children}</svg>;
}

/** A measured block: children(width, base) renders the SVG once the column width is known. */
export function Measured({ children, className = '' }) {
  const [ref, { width, base }] = useMeasure();
  return <div ref={ref} className={`rq-measure ${className}`}>{width > 0 ? children(width, base) : null}</div>;
}

export function ArrowDefs({ id }) {
  return <defs>
    <marker id={`${id}-amber`} markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" className="rq-head is-amber" /></marker>
    <marker id={`${id}-blue`} markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" className="rq-head is-blue" /></marker>
    <marker id={`${id}-plain`} markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" className="rq-head" /></marker>
  </defs>;
}

/** Cells in one row. `cls(i)` adds state classes; `sub(i)` an optional second text line. */
export function CellRow({ x0, y, colW, h, values, s, v, cls = () => '', sub = null, offset = 0 }) {
  return <g>{values.map((value, i) => {
    const x = x0 + (i + offset) * colW;
    const second = sub ? sub(i) : null;
    const vy = second === null || second === undefined ? y + h / 2 + v * 0.36 : y + 4 + v * 0.95;
    return <g key={i} className={`rq-cell ${cls(i)}`}>
      <rect x={x + 1.5} y={y} width={colW - 3} height={h} rx="2" />
      <text className="rq-v" x={x + colW / 2} y={vy} textAnchor="middle" style={{ fontSize: v }}>{minus(value)}</text>
      {second !== null && second !== undefined && <text className="rq-s" x={x + colW / 2} y={y + h - 5} textAnchor="middle" style={{ fontSize: s }}>{second}</text>}
    </g>;
  })}</g>;
}

/** Boundary ticks 0…count under a row of cells, numbered. */
export function BoundaryAxis({ x0, y, colW, count, s, strong = [] }) {
  return <g className="rq-axis">
    <line x1={x0} x2={x0 + count * colW} y1={y} y2={y} />
    {Array.from({ length: count + 1 }, (_, i) => <g key={i}>
      <line x1={x0 + i * colW} x2={x0 + i * colW} y1={y} y2={y + 5} className={strong.includes(i) ? 'is-strong' : ''} />
      <text className={`rq-s${strong.includes(i) ? ' is-strong' : ''}`} x={x0 + i * colW} y={y + 7 + s * 0.9} textAnchor="middle" style={{ fontSize: s }}>{i}</text>
    </g>)}
  </g>;
}

/** A bracket under positions [left,right) with a centred label, kept inside [minX,maxX]. */
export function Bracket({ x0, colW, left, right, y, s, text, minX, maxX, className = '' }) {
  const a = x0 + left * colW + (left === right ? -6 : 3);
  const b = x0 + right * colW + (left === right ? 6 : -3);
  const w = textWidth(text, s);
  const cx = clamp((a + b) / 2, minX + w / 2, maxX - w / 2);
  return <g className={`rq-bracket ${className}`}>
    <path d={`M${a} ${y} V${y + 6} H${b} V${y}`} />
    <text className="rq-s" x={cx} y={y + 8 + s} textAnchor="middle" style={{ fontSize: s }}>{text}</text>
  </g>;
}

/* ---------- Segment tree drawn as nested interval boxes ---------- */

export function treeLayout({ size, width, base, valueChars = 3, interval = true, tagLine = false, gap = false }) {
  const depthCount = Math.round(Math.log2(size)) + 1;
  const s0 = clamp(base * 0.7, 12, 19);
  const margin = Math.ceil(s0 * GLYPH + 8);
  const leafW = (width - 2 * margin) / size;
  const { s, v } = labelSizes(base, leafW, valueChars);
  const topLine = interval ? s * 1.25 + 2 : 0;
  const nodeH = Math.round(6 + topLine + v * 1.2 + (tagLine ? s * 1.25 : 0) + 4);
  const rowGap = Math.round(gap ? s * 1.3 + 10 : 8);
  const rowY = depth => rowGap + depth * (nodeH + rowGap);
  const nodes = [];
  for (let depth = 0; depth < depthCount; depth++) {
    const count = 2 ** depth;
    const w = (width - 2 * margin) / count;
    for (let k = 0; k < count; k++) {
      const id = count + k;
      const span = size / count;
      nodes.push({ id, depth, left: k * span, right: (k + 1) * span, x: margin + k * w, y: rowY(depth), w });
    }
  }
  const leafBottom = rowY(depthCount - 1) + nodeH;
  return { nodes, margin, leafW, s, v, nodeH, rowGap, rowY, depthCount, leafBottom, topLine, tagLine, width };
}

/** Render tree nodes. marks: { current, taken, pending, stale, padding:(id)=>bool, order:{id:n} }. */
export function TreeNodes({ layout, labels, marks = {}, storage = false, interval = true, tags = {} }) {
  const { nodes, s, v, nodeH, topLine } = layout;
  const has = (set, id) => Boolean(set && (set.has ? set.has(id) : set.includes(id)));
  return <g>{nodes.map(node => {
    const classes = ['rq-node'];
    if (marks.padding && marks.padding(node)) classes.push('is-padding');
    if (has(marks.pending, node.id)) classes.push('is-pending');
    if (has(marks.taken, node.id)) classes.push('is-taken');
    if (has(marks.stale, node.id)) classes.push('is-stale');
    if (marks.current === node.id) classes.push('is-current');
    const cx = node.x + node.w / 2;
    const interior = node.w - 3;
    const storageText = storage ? String(node.id) : '';
    const orderText = marks.order && marks.order[node.id] ? `#${marks.order[node.id]}` : '';
    const intervalText = `[${node.left},${node.right})`;
    const sideRoom = Math.max(textWidth(storageText, s), textWidth(orderText, s));
    const showInterval = interval && node.right - node.left > 1 && textWidth(intervalText, s) + 2 * (sideRoom + (sideRoom ? 6 : 0)) + 8 <= interior;
    const value = labels[node.id];
    const valueY = node.y + 4 + topLine + v * 0.95;
    const tag = tags[node.id];
    return <g key={node.id} className={classes.join(' ')}>
      <rect x={node.x + 1.5} y={node.y} width={interior} height={nodeH} rx="2" />
      {storage && <text className="rq-s rq-index" x={node.x + 6} y={node.y + 3 + s} style={{ fontSize: s }}>{storageText}</text>}
      {orderText && <text className="rq-s rq-order" x={node.x + node.w - 6} y={node.y + 3 + s} textAnchor="end" style={{ fontSize: s }}>{orderText}</text>}
      {showInterval && <text className="rq-s rq-interval" x={cx} y={node.y + 3 + s} textAnchor="middle" style={{ fontSize: s }}>{intervalText}</text>}
      <text className="rq-v" x={cx} y={valueY} textAnchor="middle" style={{ fontSize: v }}>{value}</text>
      {tag && <text className="rq-s rq-tag" x={cx} y={valueY + s * 1.3} textAnchor="middle" style={{ fontSize: s }}>{tag}</text>}
    </g>;
  })}</g>;
}

/** Left/right query boundaries at one level: amber L to the left of its edge, blue R to the right of its edge. */
export function BoundaryTags({ layout, level, low, high, current = true }) {
  const count = 2 ** level;
  const w = (layout.width - 2 * layout.margin) / count;
  const y = layout.rowY(level);
  const xl = layout.margin + (low - count) * w;
  const xr = layout.margin + (high - count) * w;
  const s = layout.s;
  return <g className={`rq-bounds${current ? '' : ' is-past'}`}>
    <line className="rq-bound is-left" x1={xl} x2={xl} y1={y - layout.rowGap + 4} y2={y + layout.nodeH} />
    <line className="rq-bound is-right" x1={xr} x2={xr} y1={y - layout.rowGap + 4} y2={y + layout.nodeH} />
    <text className="rq-s rq-bound-label is-left" x={xl - 4} y={y - 5} textAnchor="end" style={{ fontSize: s }}>L</text>
    <text className="rq-s rq-bound-label is-right" x={xr + 4} y={y - 5} style={{ fontSize: s }}>R</text>
  </g>;
}

/** Dashed amber arrows between rows, from the bottom centre of a parent to the top centre of a child. */
export function TreeArrows({ layout, pairs, markerId }) {
  const byId = Object.fromEntries(layout.nodes.map(node => [node.id, node]));
  return <g>{pairs.map(([from, to]) => {
    const a = byId[from], b = byId[to];
    if (!a || !b) return null;
    const x1 = a.x + a.w / 2 + (b.x < a.x + a.w / 2 - 1 ? -10 : 10);
    return <line key={`${from}-${to}`} className="rq-move" x1={x1} y1={a.y + layout.nodeH + 2} x2={b.x + b.w / 2} y2={b.y - 3} markerEnd={`url(#${markerId}-amber)`} />;
  })}</g>;
}

/**
 * A complete segment-tree drawing: nested node boxes, the boundary axis under the leaves,
 * an optional query bracket and an optional logical-values row.
 */
export function IntervalTree({ size, labels, label, marks, storage = false, interval = true, tags = {}, valueChars = 3, bounds = [], arrows = [], bracket = null, logical = null, logicalActive = [], cellAxis = false, roomy = false }) {
  const uid = useId().replace(/:/g, '');
  return <Measured>{(width, base) => {
    const hasTags = Object.keys(tags).length > 0 || Boolean(marks?.tagRoom);
    const layout = treeLayout({ size, width, base, valueChars, interval: interval || storage, tagLine: hasTags, gap: roomy || bounds.length > 0 || arrows.length > 0 });
    const { s, v, margin, leafW, leafBottom } = layout;
    const axisY = leafBottom + 6;
    let y = axisY + s * 1.3 + 10;
    let bracketY = null;
    if (bracket) { bracketY = y; y += s * 1.4 + 14; }
    let logicalY = null;
    const cellH = Math.round(v * 1.6 + 8);
    if (logical) { logicalY = y + 4; y = logicalY + cellH + 6; }
    const height = Math.ceil(y + 2);
    return <Drawing label={label} width={width} height={height}>
      <ArrowDefs id={uid} />
      <TreeNodes layout={layout} labels={labels} marks={marks} storage={storage} interval={interval} tags={tags} />
      {bounds.map(b => <BoundaryTags key={b.level} layout={layout} {...b} />)}
      {arrows.length > 0 && <TreeArrows layout={layout} pairs={arrows} markerId={uid} />}
      {cellAxis
        ? <g className="rq-axis">{Array.from({ length: size }, (_, i) => <text key={i} className="rq-s" x={margin + (i + 0.5) * leafW} y={axisY + s * 0.9 + 2} textAnchor="middle" style={{ fontSize: s }}>{i}</text>)}</g>
        : <BoundaryAxis x0={margin} y={axisY} colW={leafW} count={size} s={s} strong={bracket ? [bracket.left, bracket.right] : []} />}
      {bracket && <Bracket x0={margin} colW={leafW} left={bracket.left} right={bracket.right} y={bracketY} s={s} text={bracket.text} minX={2} maxX={width - 2} className={bracket.className || ''} />}
      {logical && <CellRow x0={margin} y={logicalY} colW={leafW} h={cellH} values={logical} s={s} v={v} cls={i => logicalActive.includes(i) ? 'is-pending' : ''} />}
    </Drawing>;
  }}</Measured>;
}

/* ---------- Fenwick lanes ---------- */

export function fenwickLayout({ n, width, base, headLines }) {
  const s0 = clamp(base * 0.7, 12, 19);
  const headChars = Math.max(...headLines.map(line => line.length), 4);
  const margin = Math.ceil(s0 * 0.4) + 6;
  let headW = Math.ceil(headChars * GLYPH * s0 + 10);
  let colW = (width - 2 * margin - headW) / Math.max(n, 1);
  let { s, v } = labelSizes(base, colW, 3);
  s = Math.min(s, s0);
  headW = Math.ceil(headChars * GLYPH * s + 10);
  colW = (width - 2 * margin - headW) / Math.max(n, 1);
  ({ v } = labelSizes(base, colW, 3));
  const x0 = margin + headW;
  const cellH = Math.round(v * 1.6 + 8);
  const laneH = Math.round(Math.max(s * 2.6 + 10, v * 1.3 + s * 1.3 + 12));
  return { s, v, x0, colW, cellH, laneH, margin, headW };
}

/**
 * Fenwick cells as lanes. lanes: [{ internal, left, right, value, head:[line1,line2], cls }]
 * values: the external array drawn above the lanes. marks: classes for value cells.
 */
export function FenwickLanes({ values, lanes, label, valueCls = () => '', tick = null }) {
  return <Measured>{(width, base) => {
    const headLines = lanes.flatMap(lane => lane.head);
    const L = fenwickLayout({ n: values.length, width, base, headLines: [...headLines, 'array'] });
    const { s, v, x0, colW, cellH, laneH, margin } = L;
    const top = 4;
    const axisY = top + cellH + 6;
    const lanesY = axisY + s * 1.3 + 14;
    const height = Math.ceil(lanesY + lanes.length * (laneH + 4) + 4);
    return <Drawing label={label} width={width} height={height}>
      <text className="rq-s rq-head-text" x={margin} y={top + cellH / 2 + s * 0.36} style={{ fontSize: s }}>array</text>
      <CellRow x0={x0} y={top} colW={colW} h={cellH} values={values} s={s} v={v} cls={valueCls} />
      <BoundaryAxis x0={x0} y={axisY} colW={colW} count={values.length} s={s} strong={tick === null ? [] : [tick]} />
      {lanes.map((lane, k) => {
        const y = lanesY + k * (laneH + 4);
        const bx = x0 + lane.left * colW + 1.5;
        const bw = (lane.right - lane.left) * colW - 3;
        const intervalText = `[${lane.left},${lane.right})`;
        const showInterval = textWidth(intervalText, s) + 8 <= bw;
        const valueY = showInterval ? y + 4 + v * 0.95 : y + laneH / 2 + v * 0.36;
        return <g key={lane.internal}>
          <text className="rq-s rq-head-text is-strong" x={margin} y={y + s * 1.05} style={{ fontSize: s }}>{lane.head[0]}</text>
          {lane.head[1] && <text className="rq-s rq-head-text" x={margin} y={y + s * 2.3} style={{ fontSize: s }}>{lane.head[1]}</text>}
          <g className={`rq-lane ${lane.cls || ''}`}><rect x={bx} y={y} width={bw} height={laneH} rx="2" />
          <text className="rq-v" x={bx + bw / 2} y={valueY} textAnchor="middle" style={{ fontSize: v }}>{minus(lane.value)}</text>
          {showInterval && <text className="rq-s" x={bx + bw / 2} y={y + laneH - 6} textAnchor="middle" style={{ fontSize: s }}>{intervalText}</text>}</g>
        </g>;
      })}
    </Drawing>;
  }}</Measured>;
}

/** Visually hidden heading that keeps a lab's accessible name. */
export function Lab({ name, title, children }) {
  const uid = useId();
  return <section className="rq-lab" data-live-exploration="" data-lab={name} aria-labelledby={uid}><h3 id={uid} className="rq-sr-only">{title}</h3>{children}</section>;
}

export function Steps({ step, count, setStep }) {
  return <div className="rq-steps">
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
    <span className="rq-step-count" aria-live="polite">Step {step + 1} of {count}</span>
    <button type="button" disabled={step === count - 1} onClick={() => setStep(step + 1)}>Next step</button>
    <button type="button" disabled={step === count - 1} onClick={() => setStep(count - 1)}>Finish</button>
  </div>;
}

export function Field({ label, value, onChange, wide = false, children }) {
  const id = useId();
  return <div className={`rq-field${wide ? ' is-wide' : ''}`}><label htmlFor={id}>{label}</label>{children
    ? <select id={id} value={value} onChange={event => onChange(event.target.value)}>{children}</select>
    : <input id={id} type="text" inputMode={wide ? 'text' : 'numeric'} size={wide ? undefined : 5} value={value} onChange={event => onChange(event.target.value)} />}</div>;
}
