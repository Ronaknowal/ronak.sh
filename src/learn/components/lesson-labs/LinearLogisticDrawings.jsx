import { Children, Fragment, cloneElement, isValidElement, useEffect, useId, useRef, useState } from 'react';
import { flowNumber } from './LessonFlow.jsx';
import './linear-logistic-flow.css';
const colors = {
  input: '#67cbd9',
  parameter: '#efbb53',
  computed: '#bb9aec',
  target: '#eeeae3',
  operation: '#eeeae3',
  wire: '#969b9f',
  gradient: '#e99a61',
  missed: '#ec9fb4'
};
const number = (value, digits = 3) => flowNumber(value, digits);
export function RegressionLabel({
  x,
  y,
  children,
  role = 'operation',
  anchor = 'middle'
}) {
  return <text x={x} y={y} textAnchor={anchor} fill={colors[role]} stroke="#050505" strokeWidth={4} paintOrder="stroke fill" style={{
    filter: 'var(--regression-label-filter, none)'
  }}>{children}</text>;
}
const Label = RegressionLabel;
// The box's name sits above it by default. When a connection enters the box
// from directly above, labelPosition "right" or "left" moves the name beside
// that connection; "below" puts it under a box that nothing leaves downward.
export function RegressionValue({
  x,
  y,
  label,
  value,
  role = 'computed',
  width = 84,
  labelPosition = 'above'
}) {
  const name = {
    above: [x, y - 34, 'middle'],
    right: [x + 8, y - 34, 'start'],
    left: [x - 8, y - 34, 'end'],
    below: [x, y + 45, 'middle']
  }[labelPosition];
  return <g>
    <rect x={x - width / 2} y={y - 23} width={width} height={46} rx={3} fill="#090909" stroke={colors[role]} />
    <Label x={x} y={y + 6} role={role}>{value}</Label>
    <Label x={name[0]} y={name[1]} anchor={name[2]} role={role}>{label}</Label>
  </g>;
}
const Value = RegressionValue;
export function RegressionOperation({
  x,
  y,
  label,
  radius = 24
}) {
  return <g>
    <circle cx={x} cy={y} r={radius} fill="#090909" stroke={colors.operation} />
    <Label x={x} y={y + 6}>{label}</Label>
  </g>;
}
const Operation = RegressionOperation;
export function RegressionWire({
  points,
  backward = false
}) {
  const last = points.at(-1);
  const prior = points.at(-2);
  const angle = Math.atan2(last[1] - prior[1], last[0] - prior[0]);
  const side = [-1, 1].map(sign => [last[0] - 8 * Math.cos(angle) + sign * 4 * Math.sin(angle), last[1] - 8 * Math.sin(angle) - sign * 4 * Math.cos(angle)]);
  const color = backward ? colors.gradient : colors.wire;
  return <g fill="none" stroke={color} strokeWidth={1.5}>
    <polyline points={points.map(point => point.join(',')).join(' ')} strokeDasharray={backward ? '5 4' : undefined} />
    <polyline points={[side[0], last, side[1]].map(point => point.join(',')).join(' ')} />
  </g>;
}
const Wire = RegressionWire;

// Connections sit behind their operands and captions, including grouped rows.
// A small opaque text background reserves a readable lane across a connection.
function paintConnectionsFirst(children) {
  const nodes = Children.toArray(children).map(node => {
    if (isValidElement(node) && (node.type === Fragment || node.type === 'g')) {
      return cloneElement(node, undefined, paintConnectionsFirst(node.props.children));
    }
    return node;
  });
  return [...nodes.filter(node => isValidElement(node) && node.type === RegressionWire), ...nodes.filter(node => !isValidElement(node) || node.type !== RegressionWire)];
}

// Every drawing fits the reading column. The viewBox keeps its proportions, so
// a 320-unit drawing keeps 16-unit labels at 17 CSS px or more in an 11em column
// with a 32 px default font; the widest 400-unit drawings keep them at 14 px.
export function RegressionDrawing({
  name,
  description,
  width = 320,
  height,
  children,
  caption
}) {
  const titleId = useId();
  const labelFilterId = useId();
  return <figure className="regression-flow-drawing" data-figure={name}>
    <div className="regression-flow-surface">
      <svg viewBox={`0 0 ${width} ${height}`} style={{
        maxWidth: `${width / 16}rem`,
        '--regression-label-filter': `url(#${labelFilterId})`
      }} role="img" aria-labelledby={titleId}>
        <title id={titleId}>{description}</title>
        <defs>
          <filter id={labelFilterId} x="-4%" y="-15%" width="108%" height="130%" colorInterpolationFilters="sRGB">
            <feFlood floodColor="#050505" result="background" />
            <feComposite in="SourceGraphic" in2="background" operator="over" />
          </filter>
        </defs>
        {paintConnectionsFirst(children)}
      </svg>
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}
const Drawing = RegressionDrawing;

// Label placement for plots whose marks move with a control. Each candidate
// position is tested against every drawn line segment, mark and earlier label;
// the first clear candidate wins, otherwise the least obstructed one.
const textWidth = text => [...String(text)].length * 9.6 + 4;
function textBox(x, y, text, anchor) {
  const width = textWidth(text);
  const left = anchor === 'start' ? x - 2 : anchor === 'end' ? x - width + 2 : x - width / 2;
  return { left, right: left + width, top: y - 15, bottom: y + 5 };
}
function segmentHitsBox([x1, y1, x2, y2], box) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - box.left, box.right - x1, y1 - box.top, box.bottom - y1];
  for (let index = 0; index < 4; index += 1) {
    if (p[index] === 0) {
      if (q[index] < 0) return false;
    } else {
      const ratio = q[index] / p[index];
      if (p[index] < 0) {
        if (ratio > t1) return false;
        if (ratio > t0) t0 = ratio;
      } else {
        if (ratio < t0) return false;
        if (ratio < t1) t1 = ratio;
      }
    }
  }
  return true;
}
const boxesOverlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
export function labelLayout(bounds) {
  const segments = [];
  const boxes = [];
  const layout = {
    line(points) {
      for (let index = 1; index < points.length; index += 1) segments.push([...points[index - 1], ...points[index]]);
      return layout;
    },
    dot(x, y, radius = 6) {
      boxes.push({ left: x - radius, right: x + radius, top: y - radius, bottom: y + radius });
      return layout;
    },
    // Candidate positions around one mark, in order of preference.
    near(x, y, gap = 10, order = ['above', 'below', 'right', 'left', 'aboveRight', 'aboveLeft', 'belowRight', 'belowLeft']) {
      const options = step => {
        const g = gap + step;
        return {
          above: [x, y - g - 4, 'middle'],
          below: [x, y + g + 15, 'middle'],
          right: [x + g + 2, y + 6, 'start'],
          left: [x - g - 2, y + 6, 'end'],
          aboveRight: [x + g - 2, y - g, 'start'],
          aboveLeft: [x - g + 2, y - g, 'end'],
          belowRight: [x + g - 2, y + g + 13, 'start'],
          belowLeft: [x - g + 2, y + g + 13, 'end']
        };
      };
      return [0, 8, 16].flatMap(step => order.map(key => options(step)[key]));
    },
    // Candidate positions beside a polyline, on both sides, at evenly spread points.
    along(points, count = 9, gap = 9) {
      const candidates = [];
      for (let step = 1; step <= count; step += 1) {
        const fraction = step / (count + 1);
        const index = Math.min(points.length - 2, Math.floor(fraction * (points.length - 1)));
        const local = fraction * (points.length - 1) - index;
        const [x1, y1] = points[index];
        const [x2, y2] = points[index + 1];
        const x = x1 + (x2 - x1) * local;
        const y = y1 + (y2 - y1) * local;
        candidates.push([x, y - gap - 5, 'middle'], [x, y + gap + 15, 'middle'], [x + gap, y - gap, 'start'], [x - gap, y + gap + 13, 'end'], [x - gap, y - gap, 'end'], [x + gap, y + gap + 13, 'start']);
      }
      return candidates;
    },
    place(text, candidates, radius = 90) {
      const score = (x, y, anchor) => {
        const box = textBox(x, y, text, anchor);
        const outside = box.left < bounds.left || box.right > bounds.right || box.top < bounds.top || box.bottom > bounds.bottom;
        const hits = segments.filter(segment => segmentHitsBox(segment, box)).length + boxes.filter(other => boxesOverlap(other, box)).length;
        return { x, y, anchor, box, score: hits + (outside ? 100 : 0) };
      };
      let best = null;
      for (const [x, y, anchor] of candidates) {
        const option = score(x, y, anchor);
        if (!best || option.score < best.score) best = option;
        if (option.score === 0) break;
      }
      if (best.score > 0 && candidates.length) {
        // No listed position is clear: take the nearest clear position around the first one.
        const [cx, cy, anchor] = candidates[0];
        const offsets = [];
        for (let dx = -radius; dx <= radius; dx += 6) for (let dy = -radius; dy <= radius; dy += 6) offsets.push([dx, dy]);
        offsets.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
        for (const [dx, dy] of offsets) {
          const option = score(cx + dx, cy + dy, anchor);
          if (option.score === 0) {
            best = option;
            break;
          }
        }
      }
      boxes.push(best.box);
      return best;
    }
  };
  return layout;
}
export function PlotText({
  at,
  children,
  color = colors.target
}) {
  return <text x={at.x} y={at.y} textAnchor={at.anchor} fill={color} stroke="#090909" strokeWidth={4} paintOrder="stroke fill">{children}</text>;
}
export function plotLayout({
  left,
  width,
  bottom
}) {
  return labelLayout({ left: left + 2, right: width - 3, top: 3, bottom: bottom - 3 });
}
export function RegressionAnatomyDrawing({
  binary = false,
  feature = 2,
  weight = 1,
  intercept = binary ? -1 : 0
}) {
  const product = weight * feature;
  const score = intercept + product;
  const probability = score >= 0 ? 1 / (1 + Math.exp(-score)) : Math.exp(score) / (1 + Math.exp(score));
  return <Drawing name={binary ? 'regression-binary-anatomy' : 'regression-line-anatomy'} height={binary ? 548 : 438} description={binary ? 'Centered distance is multiplied by a weight, added to an intercept, then converted to probability by sigmoid' : 'Distance and the learned slope are distinct inputs to multiplication; the intercept joins the product to produce estimated hours'} caption={binary ? `The score is computed before sigmoid. Centered x=${number(feature)} corresponds to ${number((feature + 2) * 100)} km in this binary fixture.` : 'Follow the solid arrows downward. Cyan is supplied distance; amber values are coefficients; violet values are calculated.'}>
    <Wire points={[[75, 83], [75, 126], [136, 126]]} />
    <Wire points={[[245, 83], [245, 126], [184, 126]]} />
    <Wire points={[[160, 150], [100, 150], [100, 221], [118, 221]]} />
    <Wire points={[[160, 244], [160, 298]]} />
    <Wire points={[[265, 264], [265, 322], [184, 322]]} />
    <Wire points={[[160, 346], [80, 346], [80, 408], [104, 408]]} />
    {binary && <>
      <Wire points={[[160, 431], [160, 457]]} />
      <Wire points={[[160, 505], [160, 521]]} />
    </>}
    <Value x={75} y={60} label="supplied x" value={number(feature)} role="input" />
    <Value x={245} y={60} label="slope w" value={number(weight)} role="parameter" />
    <Operation x={160} y={126} label="×" />
    <Value x={160} y={221} label="product wx" value={number(product)} />
    <Value x={265} y={241} label="intercept b" value={number(intercept)} role="parameter" />
    <Operation x={160} y={322} label="+" />
    <Value x={160} y={408} label={binary ? 'score z' : 'estimate ŷ'} value={binary ? number(score) : `${number(score)} hours`} width={112} />
    {binary && <>
      <Operation x={160} y={481} label="σ" />
      <Label x={160} y={541} role="computed">p(label 1) = {number(probability, 6)}</Label>
    </>}
  </Drawing>;
}
export function PredictionBoundaryDrawing() {
  return <Drawing name="regression-information-boundary" height={607} description="A shipment's known dispatch measurements feed a stored rule; its eventual arrival supplies a separate evaluation target" caption="The solid routes show information use. The later outcome reaches comparison, never the earlier estimate.">
    <Wire points={[[90, 118], [90, 157], [137, 157]]} />
    <Wire points={[[160, 181], [70, 181], [70, 255], [97, 255]]} />
    <Wire points={[[160, 278], [160, 318], [85, 318], [85, 458], [137, 458]]} />
    <Wire points={[[235, 393], [235, 458], [183, 458]]} />
    <Wire points={[[160, 482], [160, 542]]} />
    <Label x={160} y={28}>At dispatch: one shipment</Label>
    <rect x={35} y={50} width={250} height={68} fill="none" stroke={colors.input} />
    <line x1={35} x2={285} y1={84} y2={84} stroke={colors.input} />
    <Label x={160} y={74} role="input">distance: 200 km</Label>
    <Label x={160} y={108} role="input">service: express</Label>
    <Operation x={160} y={157} label="rule" />
    <Value x={160} y={255} label="estimated outcome" value="hours" width={126} />
    <line x1={30} x2={290} y1={315} y2={315} stroke={colors.wire} strokeDasharray="3 6" />
    <Label x={235} y={338}>After arrival</Label>
    <Value x={235} y={370} label="" value="actual hours" role="target" width={138} />
    <Operation x={160} y={458} label="−" />
    <Label x={160} y={563} role="computed">actual − estimated</Label>
    <Label x={160} y={586}>Compare only when observed</Label>
  </Drawing>;
}

// A plot that fills the reading column. Its viewBox width follows the rendered
// width at the root text size, never below 280 units, so 16-unit labels stay at
// least 16 CSS px × (column ÷ 280 units) — 20 px in an 11em column at 32 px.
export function RegressionPlot({
  name,
  description,
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  children,
  caption,
  clipMarks = false,
  yTickDigits = 2,
  xTicks,
  yTicks
}) {
  const surface = useRef(null);
  const [width, setWidth] = useState(320);
  const id = useId();
  useEffect(() => {
    const element = surface.current;
    const update = () => {
      const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const physical = element.querySelector('svg').getBoundingClientRect().width;
      setWidth(Math.max(280, physical / (rootSize / 16)));
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => observer.disconnect();
  }, []);
  const verticalTicks = yTicks || [0, .5, 1].map(fraction => yDomain[0] + fraction * (yDomain[1] - yDomain[0]));
  const horizontalTicks = xTicks || [0, .5, 1].map(fraction => xDomain[0] + fraction * (xDomain[1] - xDomain[0]));
  const longestVerticalTick = Math.max(...verticalTicks.map(value => number(value, yTickDigits).length));
  const left = Math.max(yTickDigits > 3 ? 91 : 46, longestVerticalTick * 9 + 18);
  const right = width - 24;
  const top = 30;
  const bottom = 250;
  const xScale = value => left + (value - xDomain[0]) / (xDomain[1] - xDomain[0]) * (right - left);
  const yScale = value => bottom - (value - yDomain[0]) / (yDomain[1] - yDomain[0]) * (bottom - top);
  return <figure className="regression-flow-drawing" data-figure={name}>
    <p className="regression-flow-axis-label">{yLabel}</p>
    <div ref={surface} className="regression-flow-plot-surface">
      <svg viewBox={`0 0 ${width} 286`} role="img" aria-labelledby={id}>
        <title id={id}>{description}</title>
        <defs><clipPath id={`${id}-bounds`}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath></defs>
        {verticalTicks.map(value => {
          const y = yScale(value);
          return <g key={'y' + value}>
            <line x1={left} x2={right} y1={y} y2={y} className="regression-flow-grid" />
            <Label x={left - 10} y={y + 5} anchor="end">{number(value, yTickDigits)}</Label>
          </g>;
        })}
        {horizontalTicks.map(value => {
          const x = xScale(value);
          const anchor = Math.abs(x - left) < 1 ? 'start' : Math.abs(x - right) < 1 ? 'end' : 'middle';
          return <Label key={'x' + value} x={x} y={bottom + 26} anchor={anchor}>{number(value, 2)}</Label>;
        })}
        <line x1={left} x2={right} y1={bottom} y2={bottom} className="regression-flow-axis" />
        <line x1={left} x2={left} y1={top} y2={bottom} className="regression-flow-axis" />
        <g clipPath={clipMarks ? `url(#${id}-bounds)` : undefined}>{children({
            xScale,
            yScale,
            width,
            left,
            right,
            top,
            bottom
          })}</g>
      </svg>
    </div>
    <p className="regression-flow-axis-label regression-flow-axis-label--horizontal">{xLabel}</p>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}
export function RegressionPath({
  points,
  xScale,
  yScale,
  color = colors.computed,
  dashed = false
}) {
  return <polyline points={points.map(([x, y]) => `${xScale(x)},${yScale(y)}`).join(' ')} fill="none" stroke={color} strokeWidth={2} strokeDasharray={dashed ? '4 4' : undefined} />;
}
// A curve's name, placed beside the curve itself (no leader line) so it moves
// with the curve and avoids the other marks registered in the layout.
export function RegressionSeriesLabel({
  layout,
  along,
  candidates,
  children,
  color = colors.computed
}) {
  const at = layout.place(String(children), candidates || layout.along(along));
  return <PlotText at={at} color={color}>{children}</PlotText>;
}
export const plural = (value, unit, digits = 3) => `${number(value, digits)} ${unit}${Math.abs(value) === 1 ? '' : 's'}`;
export function ShipmentResidualDrawing({
  report,
  maxResidual
}) {
  const areaScale = 117 / maxResidual;
  return <>
    <RegressionPlot name="regression-residual-geometry" description="Four fixed shipment distances and observed hours; a shared fitted line gives estimates, with vertical observed-minus-estimated residuals" xDomain={[-.25, 3.25]} xTicks={[0, 1, 2, 3]} yDomain={[-3, 10]} yTicks={[0, 5, 10]} xLabel="Distance x (100 km)" yLabel="Elapsed hours" caption="White circles are actual hours; the violet line and its diamonds are the estimates. A–D keep their original distances. Each orange vertical segment is a signed error, not a perpendicular distance to the line; each letter sits on the side of its point away from that segment.">
      {scales => {
        const { xScale, yScale } = scales;
        const layout = plotLayout(scales);
        const line = [[xScale(0), yScale(report.rows[0].predicted)], [xScale(3), yScale(report.rows[3].predicted)]];
        layout.line(line);
        const marks = report.rows.map(row => ({
          row,
          x: xScale(row.distance),
          y: yScale(row.hours),
          prediction: yScale(row.predicted)
        }));
        marks.forEach(({ x, y, prediction }) => layout.line([[x, y], [x, prediction]]).dot(x, y).dot(x, prediction));
        const labels = marks.map(({ row, x, y }) => layout.place(row.id, layout.near(x, y, 10, row.residual >= 0 ? ['above', 'aboveLeft', 'aboveRight', 'left', 'right', 'below'] : ['below', 'belowLeft', 'belowRight', 'left', 'right', 'above'])));
        return <>
          <polyline points={line.map(point => point.join(',')).join(' ')} fill="none" stroke={colors.computed} strokeWidth={2} />
          {marks.map(({ row, x, y, prediction }, index) => <g key={row.id}>
            <line x1={x} x2={x} y1={y} y2={prediction} stroke={colors.gradient} strokeWidth={3} />
            <polygon points={`${x},${prediction - 5} ${x + 5},${prediction} ${x},${prediction + 5} ${x - 5},${prediction}`} fill="#090909" stroke={colors.computed} />
            <circle cx={x} cy={y} r={5} fill={colors.target} />
            <PlotText at={labels[index]}>{row.id}</PlotText>
          </g>)}
        </>;
      }}
    </RegressionPlot>
    <div className="regression-flow-error-areas" aria-label="Squared residual areas, using the same area scale for all four shipments">
      {report.rows.map(row => {
        const side = areaScale * Math.abs(row.residual);
        return <div key={row.id}>
          <span>{row.id}: residual {plural(row.residual, 'hour')}</span>
          <svg viewBox="0 0 126 126" role="img" aria-label={`${row.id} squared error ${number(row.squared)} squared hours`}>
            <rect x={9} y={117 - side} width={side} height={side} fill={colors.computed} fillOpacity={.5} />
            {side === 0 && <line x1={9} x2={22} y1={117} y2={117} stroke={colors.computed} />}
          </svg>
          <span>area {number(row.squared)} {Math.abs(row.squared) === 1 ? 'hour²' : 'hours²'}</span>
        </div>;
      })}
    </div>
  </>;
}
export function DesignMatrixDrawing() {
  const xValues = [0, 1, 2, 3];
  return <Drawing name="regression-design-product" height={602} description="Four design rows contain a leading one and distance; each row dots the same intercept/slope vector to produce its corresponding estimate" caption="Every output uses the same two coefficients. The leading 1 makes the intercept part of each row's dot product.">
    <Wire points={[[80, 261], [80, 318], [136, 318]]} />
    <Wire points={[[242, 173], [242, 318], [184, 318]]} />
    <Wire points={[[160, 342], [160, 365], [50, 365], [50, 414], [130, 414]]} />
    <Label x={80} y={28} role="input">X: four rows</Label>
    <Label x={242} y={28} role="parameter">shared β</Label>
    <Label x={54} y={65} role="input">1</Label>
    <Label x={102} y={65} role="input">x</Label>
    {xValues.map((x, index) => {
      const y = 106 + index * 44;
      return <g key={x}>
        <rect x={30} y={y - 21} width={96} height={44} fill="none" stroke={colors.input} />
        <line x1={78} x2={78} y1={y - 21} y2={y + 23} stroke={colors.input} />
        <Label x={54} y={y + 6} role="input">1</Label>
        <Label x={102} y={y + 6} role="input">{x}</Label>
        <Label x={16} y={y + 6} role="input">{'ABCD'[index]}</Label>
      </g>;
    })}
    {[['b', .9], ['w', .9]].map(([label, value], index) => <g key={label}>
      <rect x={210} y={85 + index * 44} width={64} height={44} fill="none" stroke={colors.parameter} />
      <Label x={242} y={113 + index * 44} role="parameter">{value}</Label>
      <Label x={287} y={113 + index * 44} role="parameter">{label}</Label>
    </g>)}
    <Operation x={160} y={318} label="×" />
    <Label x={160} y={385}>ŷ: one entry per row</Label>
    {xValues.map((x, index) => <g key={`output-${x}`}>
      <rect x={130} y={393 + index * 44} width={60} height={44} fill="none" stroke={colors.computed} />
      <Label x={160} y={421 + index * 44} role="computed">{number(.9 + .9 * x)}</Label>
      <Label x={210} y={421 + index * 44}>{'ABCD'[index]}</Label>
    </g>)}
    <Label x={160} y={593}>B: 1 × 0.9 + 1 × 0.9 = 1.8</Label>
  </Drawing>;
}
export function BinaryLikelihoodDrawing({
  score = 1,
  label = 1
}) {
  const p = score >= 0 ? 1 / (1 + Math.exp(-score)) : Math.exp(score) / (1 + Math.exp(score));
  const chosen = label ? p : 1 - p;
  return <Drawing name="regression-bernoulli-likelihood" height={485} description="The supplied binary label selects its probability mass; negative log converts the selected mass into loss" caption="This is one label's probability mass, not a density. All current values are calculated from the displayed score and observed label.">
    <Wire points={[[75, 83], [75, 247], [136, 247]]} />
    <Wire points={[[245, 83], [245, 247], [184, 247]]} />
    <Wire points={[[160, 191], [160, 223]]} />
    <Wire points={[[160, 271], [85, 271], [85, 337], [104, 337]]} />
    <Wire points={[[160, 360], [160, 385]]} />
    <Wire points={[[160, 433], [160, 446]]} />
    <Value x={75} y={60} label="mass: label 1" value={number(p)} width={94} />
    <Value x={245} y={60} label="mass: label 0" value={number(1 - p)} width={94} />
    <Value x={160} y={168} label="observed label y" value={label} role="target" width={70} />
    <Operation x={160} y={247} label="pick" />
    <Value x={160} y={337} label="chosen mass" value={number(chosen)} width={112} />
    <Operation x={160} y={409} label="−log" />
    <Label x={160} y={466} role="computed">loss = {number(Math.log1p(Math.exp(-Math.abs(score))) + Math.max((1 - 2 * label) * score, 0), 6)}</Label>
  </Drawing>;
}

// Two supplied features drawn at equal scale. Observed classes keep their shapes:
// white open circles for label 0 and rose diamonds for label 1. The violet lines
// (or circles) are where the score takes the labelled value; probability is
// constant along each one.
const planeFrame = { left: 40, top: 58, size: 260, low: -2.2, high: 2.2 };
const planeX = value => planeFrame.left + (value - planeFrame.low) / (planeFrame.high - planeFrame.low) * planeFrame.size;
const planeY = value => planeFrame.top + planeFrame.size - (value - planeFrame.low) / (planeFrame.high - planeFrame.low) * planeFrame.size;
const planeUnit = planeFrame.size / (planeFrame.high - planeFrame.low);
function clippedLine(weights, offset) {
  // Points of weights·x = offset on the square frame.
  const [a, b] = weights;
  const { low, high } = planeFrame;
  const hits = [];
  for (const x of [low, high]) {
    const y = (offset - a * x) / b;
    if (y >= low - 1e-9 && y <= high + 1e-9) hits.push([x, y]);
  }
  for (const y of [low, high]) {
    const x = (offset - b * y) / a;
    if (x >= low - 1e-9 && x <= high + 1e-9) hits.push([x, y]);
  }
  return hits.slice(0, 2).map(([x, y]) => [planeX(x), planeY(y)]);
}
const planeCases = {
  linear: {
    name: 'regression-logistic-plane',
    description: 'Two supplied features at equal scale; nine observed shipments in two class shapes; the score-zero line is the probability-one-half boundary and two parallel lines mark scores minus one and plus one; the weight vector points across the lines toward increasing score',
    keys: ['met, y=0', 'missed, y=1'],
    xName: 'x₁: centered distance',
    yName: 'x₂: depot backlog',
    zero: [[-1.7, -.9], [-1.1, .9], [-.6, -1.5], [.6, -1.8], [1.7, -.5]],
    one: [[1.4, 1.6], [-.3, 1.9], [1.9, 1], [.1, -1]]
  },
  circle: {
    name: 'regression-logistic-circle',
    description: 'Two sensor readings at equal scale; normal readings inside and fault readings outside; with squared features the score-zero boundary is the unit circle and the score-plus-one level is a larger circle',
    keys: ['normal, y=0', 'fault, y=1'],
    xName: 'x₁: sensor 1',
    yName: 'x₂: sensor 2',
    zero: [[.3, -.15], [-.3, -.05], [.1, -.5], [-.35, -.5]],
    one: [[1.6, .4], [-1.3, 1.2], [.5, -1.7], [-1.7, -.6]]
  }
};
export function LogisticPlaneDrawing({
  circle = false
}) {
  const item = planeCases[circle ? 'circle' : 'linear'];
  const { left, top, size } = planeFrame;
  const layout = labelLayout({ left: left + 3, right: left + size - 3, top: top + 3, bottom: top + size - 3 });
  const frame = [[left, top], [left + size, top], [left + size, top + size], [left, top + size], [left, top]];
  layout.line(frame);
  const weights = [.6, .45];
  const intercept = -.3;
  const levels = circle ? [[0, 'p=0.5'], [1, 'p=0.73']] : [[-1, 'p=0.27'], [0, 'p=0.5'], [1, 'p=0.73']];
  const curves = levels.map(([level, text]) => {
    if (circle) {
      const radius = Math.sqrt(1 + level);
      const points = Array.from({ length: 73 }, (_, index) => {
        const angle = index / 72 * 2 * Math.PI;
        return [planeX(radius * Math.cos(angle)), planeY(radius * Math.sin(angle))];
      });
      return { level, text, points };
    }
    return { level, text, points: clippedLine(weights, level - intercept) };
  });
  curves.forEach(curve => layout.line(curve.points));
  const norm = Math.hypot(...weights);
  const foot = weights.map(value => -intercept * value / norm ** 2);
  const tip = foot.map((value, index) => value + weights[index] / norm ** 2);
  const arrow = [[planeX(foot[0]), planeY(foot[1])], [planeX(tip[0]), planeY(tip[1])]];
  if (!circle) layout.line(arrow);
  const marks = [...item.zero.map(point => [point, 0]), ...item.one.map(point => [point, 1])].map(([[a, b], label]) => [planeX(a), planeY(b), label]);
  marks.forEach(([x, y]) => layout.dot(x, y, 7));
  const placed = curves.map(curve => {
    if (!circle) {
      // Only positions hugging this line (a few units off it) are allowed, so each
      // name is read against its own line; no far fallback.
      const [[x1, y1], [x2, y2]] = curve.points;
      const options = [];
      for (let step = 1; step < 20; step += 1) {
        const x = x1 + (x2 - x1) * step / 20;
        const y = y1 + (y2 - y1) * step / 20;
        for (const gap of [5, 8, 12]) options.push([x + gap, y + 4, 'start'], [x - gap, y + 17, 'end']);
      }
      return layout.place(curve.text, options, 0);
    }
    const radius = Math.sqrt(1 + curve.level) * planeUnit;
    const cx = planeX(0);
    const cy = planeY(0);
    const options = [Math.PI / 4, 3 * Math.PI / 4, -Math.PI / 4, -3 * Math.PI / 4, Math.PI / 2, -Math.PI / 2].flatMap(angle => {
      const x = cx + Math.cos(angle) * radius;
      const y = cy - Math.sin(angle) * radius;
      // The p=0.5 name sits just inside its circle; the outer level's name just outside.
      const inward = curve.level === 0;
      const order = Math.cos(angle) >= 0 === Math.sin(angle) >= 0 ? (Math.sin(angle) >= 0 ? ['belowLeft', 'aboveRight'] : ['aboveRight', 'belowLeft']) : (Math.sin(angle) >= 0 ? ['belowRight', 'aboveLeft'] : ['aboveLeft', 'belowRight']);
      return layout.near(x, y, 9, inward ? order : order.toReversed());
    });
    return layout.place(curve.text, options);
  });
  const weightLabel = circle ? null : layout.place('w', layout.along(arrow, 5, 8));
  // The band −1 ≤ score ≤ 1: the square frame clipped by both half-planes.
  const band = circle ? null : (() => {
    const score = ([a, b]) => intercept + weights[0] * a + weights[1] * b;
    const clip = (polygon, keep) => polygon.flatMap((point, index) => {
      const next = polygon[(index + 1) % polygon.length];
      const [s0, s1] = [keep(point), keep(next)];
      const result = s0 >= 0 ? [point] : [];
      if ((s0 >= 0) !== (s1 >= 0)) {
        const t = s0 / (s0 - s1);
        result.push([point[0] + t * (next[0] - point[0]), point[1] + t * (next[1] - point[1])]);
      }
      return result;
    });
    const { low, high } = planeFrame;
    const square = [[low, low], [high, low], [high, high], [low, high]];
    return clip(clip(square, point => 1 - score(point)), point => score(point) + 1).map(([a, b]) => [planeX(a), planeY(b)]);
  })();
  const ticks = [-2, 0, 2];
  const diamond = (x, y, r = 7) => `${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}`;
  const clipId = useId();
  return <Drawing name={item.name} height={410} description={item.description} caption={circle ? 'Illustrative readings with supplied squared features and score x₁²+x₂²−1. The solid p=0.5 boundary is the unit circle, and the shaded disc inside it has probability below 0.5; the dashed p=0.73 level (score +1) is the circle of radius √2. Both axes use one scale, so the circles are round. The score is still linear in its coefficients; the curved boundary comes from the supplied squares.' : 'Illustrative coefficients, not a fit: b=−0.3 and w=(0.6, 0.45). The solid violet line is score 0 (probability 0.5); the dashed lines are scores −1 and +1 (probabilities 0.27 and 0.73), and the shaded band lies between them. Both axes use one scale, so the amber w arrow meets the lines at a right angle.'}>
    <defs><clipPath id={clipId}><rect x={left} y={top} width={size} height={size} /></clipPath></defs>
    <circle cx={14} cy={18} r={6} fill="#090909" stroke={colors.target} strokeWidth={2} />
    <Label x={26} y={24} anchor="start" role="target">{item.keys[0]}</Label>
    <polygon points={diamond(176, 18)} fill={colors.missed} />
    <Label x={188} y={24} anchor="start" role="target">{item.keys[1]}</Label>
    <Label x={4} y={50} anchor="start" role="input">{item.yName}</Label>
    <rect x={left} y={top} width={size} height={size} fill="none" stroke="#676b70" />
    {ticks.map(value => <g key={value}>
      <line x1={planeX(value)} x2={planeX(value)} y1={top + size} y2={top + size + 5} stroke="#93989d" />
      <line x1={left - 5} x2={left} y1={planeY(value)} y2={planeY(value)} stroke="#93989d" />
      <Label x={planeX(value)} y={top + size + 24}>{number(value)}</Label>
      <Label x={left - 9} y={planeY(value) + 6} anchor="end">{number(value)}</Label>
    </g>)}
    <Label x={left + size / 2} y={top + size + 50} role="input">{item.xName}</Label>
    <g clipPath={`url(#${clipId})`}>
      {band && <polygon points={band.map(point => point.join(',')).join(' ')} fill={colors.computed} fillOpacity={.1} />}
      {circle && <circle cx={planeX(0)} cy={planeY(0)} r={planeUnit} fill={colors.computed} fillOpacity={.1} />}
      {curves.map(curve => <polyline key={curve.level} points={curve.points.map(point => point.join(',')).join(' ')} fill="none" stroke={colors.computed} strokeWidth={curve.level === 0 ? 2.5 : 1.5} strokeDasharray={curve.level === 0 ? undefined : '6 5'} />)}
    </g>
    {!circle && <g fill="none" stroke={colors.parameter} strokeWidth={2.5}>
      <line x1={arrow[0][0]} y1={arrow[0][1]} x2={arrow[1][0]} y2={arrow[1][1]} />
      <polyline points={(() => {
        const angle = Math.atan2(arrow[1][1] - arrow[0][1], arrow[1][0] - arrow[0][0]);
        const [x, y] = arrow[1];
        return [-1, 1].map(sign => [x - 10 * Math.cos(angle) + sign * 5 * Math.sin(angle), y - 10 * Math.sin(angle) - sign * 5 * Math.cos(angle)]).flatMap((point, index) => index ? [[x, y], point] : [point]).map(point => point.join(',')).join(' ');
      })()} />
    </g>}
    {marks.map(([x, y, label], index) => label ? <polygon key={index} points={diamond(x, y)} fill={colors.missed} stroke="#090909" /> : <circle key={index} cx={x} cy={y} r={6} fill="#090909" stroke={colors.target} strokeWidth={2} />)}
    {placed.map((at, index) => <PlotText key={curves[index].level} at={at} color={colors.computed}>{curves[index].text}</PlotText>)}
    {weightLabel && <PlotText at={weightLabel} color={colors.parameter}>w</PlotText>}
  </Drawing>;
}
