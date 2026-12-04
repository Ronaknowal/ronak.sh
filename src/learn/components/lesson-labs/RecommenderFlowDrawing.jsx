import { useId } from 'react';
import { formatRec as n, itemHue } from './RecommenderFlowControls.jsx';
import './recommender-flow-drawing.css';

// Every drawing here uses a 360-unit-wide viewBox and 14-unit labels. The SVG fills the
// column up to 30em, so at a 350 px column the smallest label renders at about 13.6 px and
// grows with the reader's text size. Titles, axis names and legends live in HTML beside
// the drawing, where they wrap instead of colliding with marks.
export const DRAWING_WIDTH = 360;

export const RecWire = ({ down = false }) => <span className="rec-flow-wire" aria-hidden="true">{down ? '↓' : '→'}</span>;
export const RecPort = ({ hue = 0, children }) => <span className="rec-flow-token" style={{ '--rec-hue': itemHue(hue) }}>{children}</span>;
const axisNumber = value => value !== 0 && (Math.abs(value) >= 1e5 || Math.abs(value) < 1e-4) ? value.toExponential(2) : n(Number(value.toPrecision(4)));

export function RecDrawingTitle({ children }) {
  return <p className="rec-flow-drawing-title">{children}</p>;
}

export function RecKey({ items }) {
  return <ul className="rec-flow-key">{items.map(item => <li key={item.label}>
    <svg viewBox="0 0 28 14" aria-hidden="true" className="rec-flow-key-mark">
      {item.shape === 'ring' ? <circle cx="14" cy="7" r="5" fill="none" stroke={item.hue} strokeWidth="2.5" />
        : item.shape === 'dot' ? <circle cx="14" cy="7" r="5" fill={item.hue} />
          : item.shape === 'square' ? <rect x="8" y="1" width="12" height="12" fill={item.hue} />
            : <line x1="2" y1="7" x2="26" y2="7" stroke={item.hue} strokeWidth="3" strokeDasharray={item.dashed ? '5 3' : undefined} />}
    </svg>{item.label}</li>)}</ul>;
}

// Horizontal bars on one shared scale. Each row prints its ID and value on a line of its own
// above its bar, so no value label can sit on a bar, a gridline or another label.
export function RecBars({ label, rows }) {
  const extent = Math.max(1e-12, ...rows.map(row => Math.abs(row.value)));
  const negative = rows.some(row => row.value < 0);
  const left = 16, right = DRAWING_WIDTH - 16;
  const zero = negative ? (left + right) / 2 : left;
  const span = negative ? (right - left) / 2 : right - left;
  const x = value => zero + value / extent * span;
  const rowHeight = 46, top = 8, height = top + rows.length * rowHeight + 30;
  return <div className="rec-flow-plot">
    <RecDrawingTitle>{label}; one shared scale</RecDrawingTitle>
    <svg className="rec-flow-drawing" viewBox={`0 0 ${DRAWING_WIDTH} ${height}`} role="img"
      aria-label={`${label}: ${rows.map(row => `${row.id} ${n(row.value)}`).join('; ') || 'no rows'}`}>
      {rows.map((row, index) => {
        const y = top + index * rowHeight;
        return <g key={row.id}>
          <text x={left} y={y + 15}>{row.id}<tspan fill="#bdbdbd">{' · '}{n(row.value)}</tspan></text>
          <line x1={zero} y1={y + 20} x2={zero} y2={y + 38} stroke="#8a8a8a" />
          <rect x={Math.min(zero, x(row.value))} y={y + 23} width={Math.max(1, Math.abs(x(row.value) - zero))} height="12" fill={itemHue(row.hue ?? index)} />
        </g>;
      })}
      <line x1={left} y1={height - 24} x2={right} y2={height - 24} stroke="#8a8a8a" />
      {(negative ? [-extent, 0, extent] : [0, extent]).map(value => <g key={value}>
        <line x1={x(value)} y1={height - 28} x2={x(value)} y2={height - 20} stroke="#8a8a8a" />
        <text x={x(value)} y={height - 4} textAnchor={value === 0 && negative ? 'middle' : value <= 0 ? 'start' : 'end'}>{axisNumber(value)}</text>
      </g>)}
    </svg>
  </div>;
}

// An equal-aspect plane. Vector tips carry a short ID offset to the side of the vector, alternating
// sides so that collinear vectors do not label each other's shafts; coordinates and the meaning
// of colours and dashes are listed in the HTML key below the plane.
export function RecPlane({ label, vectors, points = [], paths = [], xName = 'coordinate 0', yName = 'coordinate 1' }) {
  const arrow = useId().replaceAll(':', '');
  const values = [...vectors.flatMap(vector => vector.xy), ...points.flatMap(point => point.xy), ...paths.flatMap(path => path.points.flat())];
  const largest = Math.max(0, ...values.filter(Number.isFinite).map(Math.abs));
  const extent = (largest > 0 ? largest : 1) * 1.2;
  const size = DRAWING_WIDTH, centre = size / 2, scale = (centre - 34) / extent;
  const x = value => centre + value * scale;
  const y = value => centre - value * scale;
  // Try label spots on both sides of the tip and a little beyond it; keep the first whose
  // approximate text box no other vector shaft passes through.
  const shafts = [[x(-extent), y(0), x(extent), y(0)], [x(0), y(extent), x(0), y(-extent)],
    ...vectors.filter(vector => vector.xy.some(value => value !== 0)).map(vector => [x(0), y(0), x(vector.xy[0]), y(vector.xy[1] ?? 0)])];
  const tipLabel = (vector, index, text) => {
    const [vx, vy = 0] = vector.xy;
    const length = Math.hypot(vx, vy) || 1;
    const width = text.length * 8 + 4;
    const candidates = [];
    for (const side of index % 2 ? [-1, 1] : [1, -1]) for (const along of [6, 22, -18, 40]) {
      const nx = -vy / length * side, ny = vx / length * side;
      const px = Math.min(size - 6, Math.max(6, x(vx) + nx * 16 + vx / length * along));
      const py = Math.min(size - 6, Math.max(16, y(vy) - ny * 16 - vy / length * along + 5));
      const anchor = px > size - 40 ? 'end' : px < 40 ? 'start' : 'middle';
      const left = anchor === 'end' ? px - width : anchor === 'start' ? px : px - width / 2;
      const hit = shafts.some(([x1, y1, x2, y2]) => Array.from({ length: 161 }, (_, k) => [x1 + (x2 - x1) * k / 160, y1 + (y2 - y1) * k / 160])
        .some(([sx, sy]) => sx > left - 2 && sx < left + width + 2 && sy > py - 15 && sy < py + 4));
      candidates.push({ px, py, anchor, hit });
    }
    return candidates.find(candidate => !candidate.hit) ?? candidates[0];
  };
  const key = [
    ...vectors.map((vector, index) => ({ label: `${vector.id} = (${vector.xy.map(n).join(', ')})${vector.dashed ? ', dashed' : ''}`, hue: itemHue(vector.hue ?? index), dashed: vector.dashed })),
    ...points.map((point, index) => ({ label: `${point.id} = (${point.xy.map(n).join(', ')})`, hue: itemHue(point.hue ?? index), shape: 'dot' })),
    ...paths.filter(path => path.level !== undefined).map((path, index) => ({ label: `minimum + ${n(path.level)}`, hue: itemHue(path.hue ?? index), dashed: true })),
  ];
  return <div className="rec-flow-plot">
    <RecDrawingTitle>{label}</RecDrawingTitle>
    <svg className="rec-flow-drawing rec-flow-drawing--square" viewBox={`0 0 ${size} ${size}`} role="img"
      aria-label={`${label}; horizontal ${xName}, vertical ${yName}; both axes from −${n(Number(extent.toPrecision(3)))} to ${n(Number(extent.toPrecision(3)))}`}>
      <defs>{vectors.map((vector, index) => <marker key={index} id={`${arrow}-${index}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10" fill={itemHue(vector.hue ?? index)} /></marker>)}</defs>
      <line x1={x(-extent)} y1={y(0)} x2={x(extent)} y2={y(0)} stroke="#8a8a8a" />
      <line x1={x(0)} y1={y(extent)} x2={x(0)} y2={y(-extent)} stroke="#8a8a8a" />
      {paths.map((path, index) => <polyline key={index} points={path.points.map(pair => `${x(pair[0])},${y(pair[1])}`).join(' ')}
        fill="none" stroke={itemHue(path.hue ?? index)} strokeWidth="2" strokeDasharray="5 4" />)}
      {vectors.map((vector, index) => {
        const nonzero = vector.xy.some(value => value !== 0);
        const same = vectors.map((other, k) => [other, k]).filter(([other]) => other.xy.every((value, k) => Math.abs(value - (vector.xy[k] ?? 0)) < 1e-9));
        const first = same[0][1] === index;
        const text = same.map(([other]) => other.short ?? other.id).join(', ');
        const tip = tipLabel(same[0][0], same[0][1], text);
        return <g key={vector.id}>
          {nonzero && <line x1={x(0)} y1={y(0)} x2={x(vector.xy[0])} y2={y(vector.xy[1] ?? 0)} stroke={itemHue(vector.hue ?? index)} strokeWidth="3"
            strokeDasharray={vector.dashed ? '7 5' : undefined} markerEnd={`url(#${arrow}-${index})`} />}
          {nonzero ? first && <text x={tip.px} y={tip.py} textAnchor={tip.anchor} fill={itemHue(vector.hue ?? index)}>{text}</text>
            : <circle cx={x(0)} cy={y(0)} r="4" fill="none" stroke={itemHue(vector.hue ?? index)} strokeWidth="2" />}
        </g>;
      })}
      {points.map((point, index) => <circle key={point.id} cx={x(point.xy[0])} cy={y(point.xy[1])} r="5" fill={itemHue(point.hue ?? index)} />)}
    </svg>
    <p className="rec-flow-drawing-note">Across: {xName}; up: {yName}; both ±{axisNumber(Number(extent.toPrecision(3)))}.</p>
    <RecKey items={key} />
  </div>;
}

// A curve on labelled axes. Three ticks per axis (integer ticks when every x is an integer); the
// selected state and any reference minimum are marks on the curve, explained in the HTML key.
export function RecCurve({ label, points, xLabel, yLabel, selected, extra = [] }) {
  const all = [...points, ...extra, ...(selected ? [selected] : [])].filter(point => point.every(Number.isFinite));
  const xMin = Math.min(...all.map(point => point[0]));
  const xMax = Math.max(xMin + 1, ...all.map(point => point[0]));
  const yMin = Math.min(0, ...all.map(point => point[1]));
  const yMax = Math.max(yMin + 1e-9, ...all.map(point => point[1]));
  const integerX = all.every(point => Number.isInteger(point[0]));
  const left = 62, right = DRAWING_WIDTH - 14, top = 14, bottom = 196;
  const x = value => left + (value - xMin) / (xMax - xMin) * (right - left);
  const y = value => bottom - (value - yMin) / (yMax - yMin) * (bottom - top);
  const middle = integerX ? Math.round((xMin + xMax) / 2) : (xMin + xMax) / 2;
  const xTicks = middle > xMin && middle < xMax ? [xMin, middle, xMax] : [xMin, xMax];
  const yTicks = [yMin, (yMin + yMax) / 2, yMax];
  const key = [{ label: `${yLabel} against ${xLabel}`, hue: itemHue(0) },
    ...(selected ? [{ label: `selected state (${axisNumber(selected[0])}, ${axisNumber(selected[1])})`, hue: itemHue(2), shape: 'ring' }] : []),
    ...extra.map(point => ({ label: `minimum (${axisNumber(point[0])}, ${axisNumber(point[1])})`, hue: itemHue(1), shape: 'dot' }))];
  return <div className="rec-flow-plot">
    <RecDrawingTitle>{label}</RecDrawingTitle>
    <svg className="rec-flow-drawing" viewBox={`0 0 ${DRAWING_WIDTH} 246`} role="img"
      aria-label={`${label}; horizontal ${xLabel} from ${axisNumber(xMin)} to ${axisNumber(xMax)}; vertical ${yLabel} from ${axisNumber(yMin)} to ${axisNumber(yMax)}`}>
      <line x1={left} y1={bottom} x2={right} y2={bottom} stroke="#8a8a8a" /><line x1={left} y1={top} x2={left} y2={bottom} stroke="#8a8a8a" />
      {xTicks.map((value, index) => <g key={`x${index}`}><line x1={x(value)} y1={bottom} x2={x(value)} y2={bottom + 5} stroke="#8a8a8a" />
        <text x={x(value)} y={bottom + 20} textAnchor={index === 0 ? 'start' : index === xTicks.length - 1 ? 'end' : 'middle'}>{axisNumber(value)}</text></g>)}
      {yTicks.map((value, index) => <g key={`y${index}`}><line x1={left - 5} y1={y(value)} x2={left} y2={y(value)} stroke="#8a8a8a" />
        <text x={left - 8} y={y(value) + (index === 2 ? 10 : index === 0 ? 0 : 5)} textAnchor="end">{axisNumber(value)}</text></g>)}
      <text x={(left + right) / 2} y="240" textAnchor="middle">{xLabel}</text>
      <polyline points={points.filter(point => point.every(Number.isFinite)).map(point => `${x(point[0])},${y(point[1])}`).join(' ')} fill="none" stroke={itemHue(0)} strokeWidth="3" />
      {points.length <= 16 && points.filter(point => point.every(Number.isFinite)).map((point, index) => <circle key={index} cx={x(point[0])} cy={y(point[1])} r="3.5" fill={itemHue(0)} />)}
      {extra.map((point, index) => <circle key={index} cx={x(point[0])} cy={y(point[1])} r="6" fill={itemHue(1)} />)}
      {selected && selected.every(Number.isFinite) && <circle cx={x(selected[0])} cy={y(selected[1])} r="8" fill="none" stroke={itemHue(2)} strokeWidth="3" />}
    </svg>
    <p className="rec-flow-drawing-note">Vertical axis: {yLabel}.</p>
    <RecKey items={key} />
  </div>;
}

RecBars.recDrawing = true;
RecPlane.recDrawing = true;
RecCurve.recDrawing = true;
