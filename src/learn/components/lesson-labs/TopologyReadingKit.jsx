// Drawing vocabulary for the Topology & TDA reading-flow lesson.
// Colour contract (docs/teaching/math-foundations-reading-flow/topology-topological-data-analysis-tda/design-r1.md §6,
// amended by design-r2 m6 and reading-flow-revision.md):
//   pale neutral  = the complex itself (vertices, edges, faces at low fill)
//   amber         = the selected chain, cycle, bar, pixel or traced observation
//   muted cyan    = a comparison object, always dashed or hollow as well
//   Mapper cover intervals are identities with their own labelled hues.
// Homology dimension is shown by row group, label and marker shape (H0 circle, H1 triangle), never by hue.

export const NEUTRAL = '#ded5bf';
export const AMBER = '#edc267';
export const CYAN = '#97bfca';
export const MUTED = '#8f8a80';
export const INK = '#e9e4d8';
export const PAPER = '#141414';
export const DARK_INK = '#1b1a17';
export const FACE_FILL = 'rgba(222, 213, 191, 0.18)';
export const AMBER_FILL = 'rgba(237, 194, 103, 0.28)';
export const CYAN_FILL = 'rgba(151, 191, 202, 0.16)';
// Cover-interval identities I1..I5. Pairwise CIE76 distance >= 25, and >= 25 from amber, neutral and cyan.
export const INTERVAL_HUES = ['#8fa3e8', '#a78bfa', '#c48fc4', '#e79584', '#b58f5a'];

export const SQRT8 = Math.sqrt(8);
export const fmt = (value, digits = 6) => value === Infinity ? '∞'
  : Number(value.toFixed(digits)).toString().replace(/-/g, '−');

// A drawing in the reading flow: no frame, a stable marker for page checks, then its caption.
export function Fig({ id, label, children, caption, wide = false }) {
  return <figure className={`tr-figure${wide ? ' tr-figure--wide' : ''}`} data-mechanism={id} aria-label={label}>
    <div className="tr-panels">{children}</div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// One SVG panel. Width is set in rem so geometry and labels scale together with text size.
export function Panel({ viewBox = '0 0 352 260', label, children, title, size = 'normal' }) {
  return <div className={`tr-panel tr-panel--${size}`}>
    {title && <p className="tr-panel-title">{title}</p>}
    <svg viewBox={viewBox} role="img" aria-label={label}>{children}</svg>
  </div>;
}

// Map planar coordinates into a panel box, keeping equal x/y scale.
export function frame(points, { x0 = 30, y0 = 30, width = 292, height = 200, pad = 0.15 } = {}) {
  const xs = points.map(p => p[0]);
  const ys = points.map(p => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const spanX = Math.max(maxX - minX, 1e-9);
  const spanY = Math.max(maxY - minY, 1e-9);
  const scale = Math.min(width / (spanX * (1 + 2 * pad)), height / (spanY * (1 + 2 * pad)));
  const cx = x0 + width / 2;
  const cy = y0 + height / 2;
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  return {
    x: value => cx + (value - midX) * scale,
    y: value => cy - (value - midY) * scale,
    scale
  };
}

export function Dot({ x, y, r = 4.5, fill = NEUTRAL, stroke = 'none', dashed = false, strokeWidth = 2 }) {
  return <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dashed ? '3 2' : undefined} />;
}

export function Label({ x, y, children, anchor = 'middle', tone = INK, size = 13, weight = 400, italic = false }) {
  // A thin page-coloured halo keeps labels legible where they cross lines or fills.
  // Labels never go below 12.3 user units, so they stay at 12 px or more when a 352-unit panel shrinks
  // to a 349 px column (390 px wide with a 32 px default text size).
  return <text x={x} y={y} textAnchor={anchor} fill={tone} fontSize={Math.max(size, 12.3)} fontWeight={weight} fontStyle={italic ? 'italic' : undefined}
    stroke={tone === DARK_INK ? "none" : PAPER} strokeWidth={3} strokeLinejoin="round" paintOrder="stroke" pointerEvents="none">{children}</text>;
}

export function Arrow({ x1, y1, x2, y2, tone = MUTED, width = 1.6, dashed = false, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const left = [x2 - head * Math.cos(angle - 0.42), y2 - head * Math.sin(angle - 0.42)];
  const right = [x2 - head * Math.cos(angle + 0.42), y2 - head * Math.sin(angle + 0.42)];
  return <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tone} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} />
    <polygon points={`${x2},${y2} ${left.join(',')} ${right.join(',')}`} fill={tone} />
  </g>;
}

// H1 classes are triangles, H0 classes circles (shape carries dimension).
export function Marker({ dimension, x, y, size = 6, fill = NEUTRAL, stroke = 'none', dashed = false }) {
  if (dimension === 1) {
    const h = size * 1.15;
    return <polygon points={`${x},${y - h} ${x - h},${y + h * 0.75} ${x + h},${y + h * 0.75}`} fill={fill}
      stroke={stroke} strokeWidth={2} strokeDasharray={dashed ? '3 2' : undefined} />;
  }
  return <Dot x={x} y={y} r={size} fill={fill} stroke={stroke} dashed={dashed} />;
}

// A complex drawn from vertex coordinates: faces, then edges, then labelled vertices.
export function Complex({ points, map, edges = [], faces = [], selectedEdges = [], boundaryVertices = [],
  selectedFaces = [], labels = true, vertexR = 4.5, labelOffset = 14, highlightVertices = [], edgeWidth = 2 }) {
  const has = (list, edge) => list.some(([a, b]) => (a === edge[0] && b === edge[1]) || (a === edge[1] && b === edge[0]));
  return <g>
    {faces.map(face => <polygon key={face.join('-')}
      points={face.map(v => `${map.x(points[v][0])},${map.y(points[v][1])}`).join(' ')}
      fill={selectedFaces.some(f => f.join() === face.join()) ? AMBER_FILL : FACE_FILL} stroke="none" />)}
    {edges.map(edge => {
      const [a, b] = edge.map(v => points[v]);
      const chosen = has(selectedEdges, edge);
      return <line key={edge.join('-')} x1={map.x(a[0])} y1={map.y(a[1])} x2={map.x(b[0])} y2={map.y(b[1])}
        stroke={chosen ? AMBER : NEUTRAL} strokeWidth={chosen ? edgeWidth + 2 : edgeWidth} strokeOpacity={chosen ? 1 : 0.85} />;
    })}
    {points.map((point, index) => {
      const boundary = boundaryVertices.includes(index);
      const lit = highlightVertices.includes(index);
      const cx = map.x(point[0]);
      const cy = map.y(point[1]);
      const centre = map.x(points.reduce((sum, p) => sum + p[0], 0) / points.length);
      const centreY = map.y(points.reduce((sum, p) => sum + p[1], 0) / points.length);
      const dx = cx - centre;
      const dy = cy - centreY;
      const norm = Math.hypot(dx, dy) || 1;
      return <g key={index}>
        {boundary
          ? <Dot x={cx} y={cy} r={vertexR + 3} fill={PAPER} stroke={CYAN} dashed />
          : <Dot x={cx} y={cy} r={vertexR} fill={lit ? AMBER : NEUTRAL} />}
        {labels && <Label x={cx + dx / norm * labelOffset} y={cy + dy / norm * labelOffset + 4.5}>{index}</Label>}
      </g>;
    })}
  </g>;
}

// A horizontal ε axis with ticks.
export function Axis({ x0, x1, y, ticks, scale, label = 'ε', tickLabels = null }) {
  return <g>
    <line x1={x0} y1={y} x2={x1} y2={y} stroke={MUTED} strokeWidth={1.2} />
    {ticks.map((tick, index) => <g key={tick}>
      <line x1={scale(tick)} y1={y} x2={scale(tick)} y2={y + 5} stroke={MUTED} />
      <Label x={scale(tick)} y={y + 19} size={12}>{tickLabels ? tickLabels[index] : fmt(tick, 2)}</Label>
    </g>)}
    {label && <Label x={x1} y={y - 7} anchor="end" size={12} tone={MUTED} italic>{label}</Label>}
  </g>;
}
