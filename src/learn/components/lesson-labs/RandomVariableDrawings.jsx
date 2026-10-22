import { useId } from 'react';
import { curveSamples, cdfAt, pairedContributions, conditionalRow, covarianceMatrix, conditionalGeometry } from '../../data/random-variable-visual-models.js';
import './random-variable-flow.css';
const minus = text => text.replace(/^-/, '−').replace(/e-/, 'e−');
// Decimal display, used for axis ticks and for values the prose writes as decimals.
export function dec(value, digits = 4) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (value === 0 || Object.is(value, -0)) return '0';
  return minus(Math.abs(value) >= 1e5 || Math.abs(value) < 1e-4 ? value.toExponential(3) : Number(value.toFixed(digits)).toString());
}
// Exact display: a value that equals a fraction with denominator at most 64 is printed as that fraction
// (1/3 rather than 0.3333), so readouts use the same numbers as the prose. Other values use dec.
export function fmt(value, digits = 4) {
  if (value === null) return 'not defined';
  if (value === undefined || Number.isNaN(value)) return '—';
  if (value === 0 || Object.is(value, -0)) return '0';
  if (Math.abs(value) < 1e5) {
    for (let d = 1; d <= 64; d++) {
      const n = Math.round(value * d);
      if (n !== 0 && Math.abs(value - n / d) <= 1e-9 * Math.max(1, Math.abs(value))) return minus(d === 1 ? String(n) : `${n}/${d}`);
    }
  }
  return dec(value, digits);
}
// A subscript inside SVG text.
export function Sub({
  children
}) {
  return <tspan className="rv-sub" baselineShift="sub">{children}</tspan>;
}
export function Figure({
  job,
  children,
  caption,
  controls,
  after = null
}) {
  return <figure className="rv-figure" data-rv-job={job}>{children}{controls}{after}<figcaption>{caption}</figcaption></figure>;
}
export function Compare({
  children
}) {
  return <div className="rv-compare">{children}</div>;
}
export function Values({
  children
}) {
  return <div className="rv-values">{children}</div>;
}
// Exact-value table. At narrow widths (or large text) each row is restacked as label/value lines instead of
// scrolling sideways; the column header is repeated beside each value.
export function Table({
  label,
  headers,
  rows
}) {
  return <div className="rv-table" role="region" aria-label={label} tabIndex={0}><table role="table"><caption>{label}</caption><thead role="rowgroup"><tr role="row">{headers.map((header, i) => <th key={i} scope="col" role="columnheader">{header}</th>)}</tr></thead><tbody role="rowgroup">{rows.map((row, i) => <tr key={i} role="row">{row.map((value, j) => <td key={j} role="cell"><span className="rv-cell-label" aria-hidden="true">{headers[j]}</span><span className="rv-cell-value">{value === null || value === undefined || value === '' ? '—' : value}</span></td>)}</tr>)}</tbody></table></div>;
}
export function Scene({
  label,
  height = 300,
  children
}) {
  const id = useId();
  return <svg className="rv-scene" viewBox={`0 0 340 ${height}`} role="img" aria-labelledby={id}><title id={id}>{label}</title>{children}</svg>;
}
export function Label({
  x,
  y,
  children,
  anchor = 'middle',
  tone = '',
  halo = false
}) {
  return <text x={x} y={y} textAnchor={anchor} className={`rv-label ${tone ? `rv-${tone}` : ''} ${halo ? 'rv-halo' : ''}`}>{children}</text>;
}
export function Arrow({
  x1,
  y1,
  x2,
  y2,
  tone = 'gold',
  dashed = false
}) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 1e-8) return <circle cx={x1} cy={y1} r={3} className={`rv-dot rv-${tone}`} />;
  const ux = (x2 - x1) / length,
    uy = (y2 - y1) / length,
    a = 7;
  return <g className={`rv-arrow rv-${tone} ${dashed ? 'rv-dashed' : ''}`}><line x1={x1} y1={y1} x2={x2} y2={y2} /><path d={`M${x2 - a * ux + a * .5 * uy},${y2 - a * uy - a * .5 * ux}L${x2},${y2}L${x2 - a * ux - a * .5 * uy},${y2 - a * uy + a * .5 * ux}`} /></g>;
}
export function Plane({
  label,
  xRange = [-2, 2],
  yRange = [0, 1],
  xLabel = 'value',
  yLabel = 'probability',
  xTicks,
  yTicks,
  tickFormat = dec,
  equalScale = false,
  curves = [],
  children
}) {
  const id = useId().replaceAll(':', '');
  const left = 58, top = 48;
  const unit = Math.min(250 / (xRange[1]-xRange[0]),190 / (yRange[1]-yRange[0]));
  const right = equalScale ? left + unit * (xRange[1]-xRange[0]) : 308;
  const bottom = equalScale ? top + unit * (yRange[1]-yRange[0]) : 238;
  const X = x => left + (x - xRange[0]) / (xRange[1] - xRange[0]) * (right - left);
  const Y = y => bottom - (y - yRange[0]) / (yRange[1] - yRange[0]) * (bottom - top);
  const xt = xTicks || [xRange[0], (xRange[0] + xRange[1]) / 2, xRange[1]],
    yt = yTicks || [yRange[0], (yRange[0] + yRange[1]) / 2, yRange[1]];
  return <Scene label={label} height={bottom + 66}><defs><clipPath id={id}><rect x={left - 6} y={top - 6} width={right - left + 12} height={bottom - top + 12} /></clipPath></defs><Label x={left} y={24} anchor="start">{yLabel}</Label>{yt.map(v => <g key={v}><line x1={left} x2={right} y1={Y(v)} y2={Y(v)} className="rv-grid" /><Label x={left - 8} y={Y(v) + 5} anchor="end">{tickFormat(v, 3)}</Label></g>)}{xt.map((v, i) => <g key={v}><line x1={X(v)} x2={X(v)} y1={top} y2={bottom} className="rv-grid" /><Label x={X(v)} y={bottom + 22} anchor={i === 0 && X(v) - left < 20 ? 'start' : i === xt.length - 1 && right - X(v) < 20 ? 'end' : 'middle'}>{tickFormat(v, 3)}</Label></g>)}<path d={`M${left},${top}V${bottom}H${right}`} className="rv-axis" /><Label x={(left + right) / 2} y={bottom + 50}>{xLabel}</Label><g clipPath={`url(#${id})`}>{yRange[0] < 0 && yRange[1] > 0 && <line x1={left} x2={right} y1={Y(0)} y2={Y(0)} className="rv-reference" />}{curves.map((curve, i) => <polyline key={i} points={(curve.points || curveSamples(curve.fn, ...(curve.range || xRange), 160, curve.logarithmic)).map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} className={`rv-line rv-${curve.tone || 'gold'} ${curve.dashed ? 'rv-dashed' : ''}`} />)}{children?.({
        X,
        Y,
        left,
        right,
        top,
        bottom,
        unit
      })}</g></Scene>;
}
export function Point({
  x,
  y,
  X,
  Y,
  tone = 'gold',
  open = false,
  radius = 4,
  selected = false
}) {
  return <circle cx={X(x)} cy={Y(y)} r={radius} className={`rv-dot rv-${tone} ${open ? 'open' : ''} ${selected ? 'rv-selected' : ''}`} />;
}
// The random variable drawn as a function: outcomes in the top row, one arrow per outcome carrying its own
// probability, and one node per distinct value on the value line below. Several arrows converge on a shared
// value; the node's label adds their masses. With a threshold, the preimage of {X ≤ threshold} is outlined
// in amber and the excluded routes are dashed cyan.
export function MappingDrawing({
  rows,
  selected = null,
  threshold = null,
  label = 'Outcomes carry their probability along arrows into shared values',
  outcomeName = 'outcome ω',
  valueName = 'value line X(ω)',
  valueTicks = null,
  valueFormat = fmt
}) {
  const n = rows.length,
    gap = 300 / n,
    ox = i => 20 + gap * (i + .5),
    oy = 64,
    ly = 212;
  const values = [...new Set(rows.map(r => r.value))].sort((a, b) => a - b);
  const ticks = valueTicks ?? values;
  const lo = Math.min(...values, ...ticks),
    hi = Math.max(...values, ...ticks);
  const vx = v => hi === lo ? 170 : 62 + (v - lo) / (hi - lo) * 216;
  const inside = row => threshold === null || row.value <= threshold;
  const members = rows.map((row, i) => ({
    ...row,
    i
  })).filter(inside);
  const groups = values.map(v => {
    const parts = rows.filter(r => r.value === v);
    return {
      v,
      parts,
      mass: parts.reduce((s, r) => s + r.mass, 0)
    };
  });
  return <><Scene label={label} height={ly + 112}><Label x={8} y={22} anchor="start">{outcomeName}</Label>{threshold !== null && members.length > 0 && <><rect x={ox(members[0].i) - 32} y={oy - 30} width={ox(members[members.length - 1].i) - ox(members[0].i) + 64} height={84} rx={16} className="rv-outline rv-gold" /><Label x={332} y={22} anchor="end" tone="gold">preimage of X ≤ {threshold}</Label></>}{(() => {
      const stops = [36, ...[...new Set([...values, ...ticks])].map(vx).sort((a, b) => a - b), 304];
      return stops.slice(0, -1).map((a, i) => {
        const b = stops[i + 1],
          ra = i === 0 ? 0 : values.some(v => vx(v) === a) ? 17 : 0,
          rb = i === stops.length - 2 ? 0 : values.some(v => vx(v) === b) ? 17 : 0;
        return b - rb > a + ra ? <line key={i} x1={a + ra} x2={b - rb} y1={ly} y2={ly} className="rv-axis" /> : null;
      });
    })()}{ticks.filter(t => !values.includes(t)).map(t => <g key={t}><line x1={vx(t)} x2={vx(t)} y1={ly - 6} y2={ly + 6} className="rv-axis" /><Label x={vx(t)} y={ly + 30}>{valueFormat(t)}</Label></g>)}{rows.map((row, i) => {
        // Each outcome's own mass is printed directly under it; its arrow starts below that label, so no arrow
        // can run through a mass label even where arrows cross.
        const tone = inside(row) ? 'gold' : 'blue',
          x1 = ox(i),
          y1 = oy + 58,
          x2 = vx(row.value),
          y2 = ly - 18;
        return <g key={row.label}><Label x={x1} y={oy + 46} tone={tone}>{fmt(row.mass)}</Label><Arrow x1={x1} y1={y1} x2={x2} y2={y2} tone={tone} dashed={!inside(row) || row.mass === 0} /></g>;
      })}{rows.map((row, i) => <g key={row.label}><circle cx={ox(i)} cy={oy} r={22} className={`rv-area rv-${inside(row) ? 'gold' : 'blue'} ${row.mass === 0 ? 'rv-empty' : ''} ${selected === row.label ? 'rv-selected' : ''}`} /><Label x={ox(i)} y={oy + 5}>{row.label}</Label></g>)}{groups.map(g => {
        const tone = threshold === null || g.v <= threshold ? 'gold' : 'blue',
          parts = g.parts.map(r => fmt(r.mass)).join('+');
        const split = g.parts.length > 1 && parts.length <= 11;
        return <g key={g.v}><circle cx={vx(g.v)} cy={ly} r={17} className={`rv-node rv-${tone}`} /><Label x={vx(g.v)} y={ly + 5}>{valueFormat(g.v)}</Label>{split ? <><Label x={vx(g.v)} y={ly + 42} tone={tone}>{parts}</Label><Label x={vx(g.v)} y={ly + 68} tone={tone}>= {fmt(g.mass)}</Label></> : <Label x={vx(g.v)} y={ly + 42} tone={tone}>{g.parts.length > 1 ? '= ' : ''}{fmt(g.mass)}</Label>}</g>;
      })}<Label x={170} y={ly + 102}>{valueName}</Label></Scene></>;
}
// The pushforward as two probability strips: each outcome's own strip (top) flows into the strip of its value
// (bottom). Strip widths are drawn to scale, 224 units per unit of probability.
export function PushforwardStrips({
  rows,
  label = 'Outcome masses pool into value masses'
}) {
  const scale = 224,
    topY = 58,
    bottomY = 188,
    h = 32;
  const gapTop = (340 - 2 * 14 - scale) / Math.max(1, rows.length - 1);
  let cursor = 14;
  const tops = rows.map(row => {
    const x = cursor;
    cursor += row.mass * scale + gapTop;
    return {
      ...row,
      x,
      w: row.mass * scale
    };
  });
  const values = [...new Set(rows.map(r => r.value))].sort((a, b) => a - b);
  const groups = values.map(v => ({
    v,
    parts: tops.filter(r => r.value === v),
    mass: rows.filter(r => r.value === v).reduce((s, r) => s + r.mass, 0)
  }));
  const gapBottom = 18,
    totalBottom = scale + gapBottom * (groups.length - 1);
  let bottomCursor = (340 - totalBottom) / 2;
  const bottoms = groups.map(g => {
    const x = bottomCursor;
    bottomCursor += g.mass * scale + gapBottom;
    return {
      ...g,
      x,
      w: g.mass * scale
    };
  });
  const merged = g => g.parts.length > 1;
  return <Scene label={label} height={322}><Label x={8} y={22} anchor="start">each outcome's own probability</Label>{bottoms.map(g => {
      let inner = g.x;
      return g.parts.map(part => {
        const x = inner;
        inner += part.w;
        return <polygon key={part.label} points={`${part.x},${topY + h} ${part.x + part.w},${topY + h} ${x + part.w},${bottomY} ${x},${bottomY}`} className={`rv-band rv-${merged(g) ? 'gold' : 'pale'}`} />;
      });
    })}{tops.map(part => {
      const g = bottoms.find(b => b.v === part.value);
      return <g key={part.label}><rect x={part.x} y={topY} width={part.w} height={h} className={`rv-area rv-${merged(g) ? 'gold' : 'pale'}`} /><Label x={part.x + part.w / 2} y={topY + 22}>{part.label}</Label><Label x={part.x + part.w / 2} y={topY - 8}>{fmt(part.mass)}</Label></g>;
    })}{bottoms.map(g => <g key={g.v}><rect x={g.x} y={bottomY} width={g.w} height={h} className={`rv-area rv-${merged(g) ? 'gold' : 'pale'}`} /><Label x={g.x + g.w / 2} y={bottomY + 22}>X={fmt(g.v)}</Label>{merged(g) ? <><Label x={g.x + g.w / 2} y={bottomY + 56} tone="gold">{g.parts.map(p => fmt(p.mass)).join('+')}</Label><Label x={g.x + g.w / 2} y={bottomY + 80} tone="gold">= {fmt(g.mass)}</Label></> : <Label x={g.x + g.w / 2} y={bottomY + 56}>{fmt(g.mass)}</Label>}</g>)}<Label x={170} y={312}>probability of each value of X</Label></Scene>;
}
export function LawDrawing({
  law,
  range = [-.5, 2.5],
  threshold = null,
  tone = 'gold',
  label = 'Point masses on a common probability axis',
  xLabel = 'numerical value',
  ticks = [0, 1, 2]
}) {
  return <Plane label={label} xRange={range} yRange={[0, 1]} xTicks={ticks} xLabel={xLabel}>{({
      X,
      Y,
      top,
      bottom
    }) => <>{threshold !== null && <line x1={X(threshold)} x2={X(threshold)} y1={top} y2={bottom} className="rv-reference" />}{law.map((row, i) => <g key={i} className={`rv-${tone}`}><line x1={X(row.value)} x2={X(row.value)} y1={Y(0)} y2={Y(row.mass)} className="rv-line" /><Point x={row.value} y={row.mass} X={X} Y={Y} tone={tone} open={row.mass === 0} /></g>)}</>}</Plane>;
}
export function CdfDrawing({
  law,
  threshold = 1
}) {
  const cuts = [-.5, ...law.map(row => row.value), 2.5];
  return <Plane label={`Right-continuous cumulative probability; F(${threshold})=${fmt(cdfAt(law, threshold))}`} xRange={[-.5, 2.5]} yRange={[0, 1]} xTicks={[0, 1, 2]} xLabel="threshold t" yLabel="F(t)">{({
      X,
      Y,
      top,
      bottom
    }) => <><line x1={X(threshold)} x2={X(threshold)} y1={top} y2={bottom} className="rv-reference" />{cuts.slice(0, -1).map((a, i) => <line key={i} x1={X(a)} x2={X(cuts[i + 1])} y1={Y(cdfAt(law, a))} y2={Y(cdfAt(law, a))} className="rv-line rv-blue" />)}{law.map(row => <g key={row.value}><Point x={row.value} y={cdfAt(law, row.value, true)} X={X} Y={Y} tone="blue" open /><Point x={row.value} y={cdfAt(law, row.value)} X={X} Y={Y} tone="blue" /></g>)}<Point x={threshold} y={cdfAt(law, threshold)} X={X} Y={Y} tone="gold" /></>}</Plane>;
}
export function MassRuler({
  rows,
  label = 'A total probability of one',
  format = fmt
}) {
  let cumulative = 0;
  return <Scene label={label} height={rows.length * 56 + 52}><Label x={30} y={22} anchor="start">0</Label><Label x={310} y={22} anchor="end">1 total mass</Label>{rows.map((row, i) => {
      const start = cumulative;
      cumulative += row.mass;
      return <g key={i}><line x1={30} x2={310} y1={46 + i * 56} y2={46 + i * 56} className="rv-grid" /><rect x={30 + 280 * start} y={37 + i * 56} width={280 * row.mass} height={18} className={`rv-area rv-${i % 2 ? 'blue' : 'gold'}`} /><Label x={30} y={76 + i * 56} anchor="start">{row.label}: {format(row.mass)}</Label></g>;
    })}</Scene>;
}
export function ResidualSquares({
  pieces,
  center,
  centerName = 'c',
  label = 'Probability-weighted squared distances'
}) {
  return <><Scene label={label} height={pieces.length * 102 + 50}>{pieces.map((row, i) => {
        const side = Math.sqrt(row.mass) * Math.abs(row.value - center) * 18,
          y = 45 + i * 102;
        return <g key={i}><rect x={22} y={y} width={side} height={side} className="rv-area rv-gold" /><Label x={135} y={y + 18} anchor="start">x = {fmt(row.value)}, p = {fmt(row.mass)}</Label><Label x={135} y={y + 45} anchor="start">x − {centerName} = {fmt(row.value - center)}</Label><Label x={135} y={y + 72} anchor="start">area = {fmt(row.mass * (row.value - center) ** 2)}</Label>{side === 0 && <circle cx={22} cy={y} r={3} className="rv-dot rv-gold" />}</g>;
      })}</Scene><p>Each side is √p · |x−{centerName}| on the same drawing scale; its area is p(x−{centerName})². A dot marks a true zero area.</p></>;
}
export function JointGrid({
  state,
  selectedX = null,
  format = fmt
}) {
  const width = 76,
    top = 60,
    left = 63,
    height = 110 + state.xs.length * 65;
  const row = selectedX === null ? null : conditionalRow(state, selectedX);
  return <><Scene label="Every joint cell with actual probability; marginals are separate sums" height={height}>{state.ys.map((y, i) => <Label key={i} x={left + (i + .5) * width} y={28}>Y {fmt(y)}</Label>)}{state.xs.map((x, i) => <g key={x}><Label x={left - 10} y={top + i * 65 + 37} anchor="end">X {fmt(x)}</Label>{state.ys.map((y, j) => {
          const cell = state.cells.find(c => c.x === x && c.y === y);
          return <g key={y}><rect x={left + j * width} y={top + i * 65} width={width} height={65} className={`rv-area rv-${selectedX === x ? 'gold' : 'blue'}`} style={{
              fillOpacity: .08 + .65 * cell.mass
            }} /><Label x={left + (j + .5) * width} y={top + i * 65 + 37}>{format(cell.mass)}</Label></g>;
        })}</g>)}</Scene><Table label="Joint row and column sums" headers={['Coordinate', 'Marginal probability']} rows={[...state.xs.map(x => [`X=${fmt(x)}`, format(state.rows.filter(r => r.x === x).reduce((s, r) => s + r.mass, 0))]), ...state.ys.map(y => [`Y=${fmt(y)}`, format(state.rows.filter(r => r.y === y).reduce((s, r) => s + r.mass, 0))])]} />{row && <p>Row X={fmt(selectedX)}, mass {format(row.mass)}: conditional Y probabilities {row.cells.map(cell => `${fmt(cell.y)}: ${format(cell.conditional)}`).join('; ')}.</p>}</>;
}
export function CovarianceDrawing({
  state,
  selected = 0
}) {
  const rows = pairedContributions(state),
    chosen = rows[selected],
    unit = 48;
  return <Compare><div><Plane label="Raw paired coordinates and their mean crosshair" xRange={[-1.5, 1.5]} yRange={[-5.5, 5.5]} xTicks={[-1, 0, 1]} yTicks={[-5, 0, 5]} xLabel="X (raw units)" yLabel="Y (raw units)">{({
          X,
          Y,
          left,
          right,
          top,
          bottom
        }) => <><line x1={X(state.x.mean)} x2={X(state.x.mean)} y1={top} y2={bottom} className="rv-reference" /><line x1={left} x2={right} y1={Y(state.y.mean)} y2={Y(state.y.mean)} className="rv-reference" />{rows.map((r, i) => <Point key={i} x={r.x} y={r.y} X={X} Y={Y} radius={4 + 4 * Math.sqrt(r.mass)} selected={i === selected} />)}</>}</Plane></div><div><Scene label="Equal-scale centered plane; selected rectangle area is the weighted centered product" height={350}><Label x={25} y={25} anchor="start">√p (Y−μ<Sub>Y</Sub>)</Label><line x1={50} x2={290} y1={160} y2={160} className="rv-axis" /><line x1={170} x2={170} y1={40} y2={280} className="rv-axis" />{[-2, -1, 0, 1, 2].map(v => <g key={v}><Label x={170 + v * unit} y={304}>{fmt(v)}</Label><Label x={38} y={165 - v * unit} anchor="end">{fmt(v)}</Label></g>)}{chosen && <><rect x={Math.min(170, 170 + Math.sqrt(chosen.mass) * chosen.dx * unit)} y={Math.min(160, 160 - Math.sqrt(chosen.mass) * chosen.dy * unit)} width={Math.abs(Math.sqrt(chosen.mass) * chosen.dx * unit)} height={Math.abs(Math.sqrt(chosen.mass) * chosen.dy * unit)} className={`rv-area rv-${chosen.contribution < 0 ? 'rose' : 'gold'} ${chosen.contribution < 0 ? 'rv-dashed' : ''}`} /><Arrow x1={170} y1={160} x2={170 + Math.sqrt(chosen.mass) * chosen.dx * unit} y2={160 - Math.sqrt(chosen.mass) * chosen.dy * unit} tone={chosen.contribution < 0 ? 'rose' : 'gold'} /></>}<Label x={205} y={334}>√p (X−μ<Sub>X</Sub>)</Label></Scene><p>The centered plane uses equal scales. The selected signed area is {fmt(chosen?.contribution ?? 0)}; the raw plot uses different axis scales.</p></div></Compare>;
}
// Covariance as signed rectangles: each paired point spans a rectangle to the mean point. Amber filled
// rectangles are positive products, rose dashed ones negative; each is labelled with its weighted product.
export function ProductRectangles({
  label,
  points,
  mean = [0, 0],
  xRange,
  yRange,
  ticks,
  xLabel,
  yLabel,
  labelOffset = [0, 0],
  labelAbove = false
}) {
  return <Plane equalScale label={label} xRange={xRange} yRange={yRange} xTicks={ticks[0]} yTicks={ticks[1]} tickFormat={fmt} xLabel={xLabel} yLabel={yLabel}>{({
      X,
      Y,
      left,
      right,
      top,
      bottom
    }) => {
    // A zero-product point gets its label in a screen quadrant that no rectangle occupies.
    const occupied = points.filter(q => (q.x - mean[0]) * (q.y - mean[1]) !== 0).map(q => [Math.sign(q.x - mean[0]), Math.sign(q.y - mean[1])]);
    const free = () => [[1, 1], [-1, 1], [-1, -1], [1, -1]].find(([a, b]) => !occupied.some(([c, d]) => c === a && d === b)) || [1, 1];
    return <><line x1={X(mean[0])} x2={X(mean[0])} y1={top} y2={bottom} className="rv-reference" /><line x1={left} x2={right} y1={Y(mean[1])} y2={Y(mean[1])} className="rv-reference" />{points.map((p, i) => {
        const product = p.mass * (p.x - mean[0]) * (p.y - mean[1]),
          tone = product < 0 ? 'rose' : 'gold';
        const x0 = Math.min(X(p.x), X(mean[0])),
          y0 = Math.min(Y(p.y), Y(mean[1]));
        const w = Math.abs(X(p.x) - X(mean[0])),
          h = Math.abs(Y(p.y) - Y(mean[1]));
        return <g key={i}>{product !== 0 && <rect x={x0} y={y0} width={w} height={h} className={`rv-area rv-${tone} ${product < 0 ? 'rv-dashed' : ''}`} />}<Point x={p.x} y={p.y} X={X} Y={Y} tone={tone} radius={5} /><Label x={product !== 0 ? x0 + w / 2 + labelOffset[0] : X(p.x) + 16 * free(p)[0]} y={product !== 0 ? labelAbove ? y0 - 9 : y0 + h / 2 + 6 + labelOffset[1] : Y(p.y) - 20 * free(p)[1] + 6} anchor={product !== 0 ? 'middle' : free(p)[0] > 0 ? 'start' : 'end'} tone={product !== 0 ? tone : ''} halo>{product > 0 ? '+' : ''}{p.text ?? fmt(product)}</Label></g>;
      })}</>;
  }}</Plane>;
}
// A running sum drawn tip to tail: each term is an arrow that starts where the previous one ended, so the
// last arrow's tip is the total.
export function SignedChain({
  label,
  terms,
  range,
  total,
  totalLabel
}) {
  const X = x => 30 + (x - range[0]) / (range[1] - range[0]) * 280;
  let cumulative = 0;
  const rows = terms.map(term => {
    const start = cumulative;
    cumulative += term.value;
    return {
      ...term,
      start,
      end: cumulative
    };
  });
  const axisY = 58 + rows.length * 52;
  return <Scene label={label} height={axisY + 60}><line x1={X(0)} x2={X(0)} y1={30} y2={40} className="rv-reference" /><line x1={X(0)} x2={X(0)} y1={axisY - 10} y2={axisY + 8} className="rv-reference" /><Label x={X(0)} y={22}>0</Label>{rows.map((row, i) => {
      const y = 58 + i * 52,
        tone = row.value < 0 ? 'rose' : 'gold';
      // Estimated label width at the largest label size; prefer the side with room, else centre above the arrow.
      const width = String(row.label).length * 9.5,
        hi = X(Math.max(row.start, row.end)),
        lo = X(Math.min(row.start, row.end));
      const place = 330 - hi - 12 >= width ? ['start', hi + 12, y + 5] : lo - 12 - 10 >= width ? ['end', lo - 12, y + 5] : ['middle', (hi + lo) / 2, y - 12];
      return <g key={i}>{i > 0 && <line x1={X(row.start)} x2={X(row.start)} y1={y - 52} y2={y} className="rv-connector" />}<Arrow x1={X(row.start)} y1={y} x2={X(row.end)} y2={y} tone={tone} dashed={row.value < 0} /><Label x={place[1]} y={place[2]} anchor={place[0]} tone={row.value === 0 ? '' : tone} halo>{row.label}</Label></g>;
    })}<line x1={30} x2={310} y1={axisY} y2={axisY} className="rv-axis" /><line x1={X(total)} x2={X(total)} y1={axisY - 52} y2={axisY} className="rv-connector" /><circle cx={X(total)} cy={axisY} r={6} className="rv-dot rv-gold" /><Label x={X(total)} y={axisY + 28}>{totalLabel}</Label></Scene>;
}
// A matrix drawn as a grid of cells with row and column names.
export function CellGrid({
  label,
  cells,
  rowNames,
  colNames,
  tone = () => 'gold',
  cell = 62
}) {
  const n = cells.length,
    m = cells[0].length,
    left = (340 - m * cell) / 2 + 18,
    top = 40;
  return <Scene label={label} height={top + n * cell + 16}>{colNames.map((name, j) => <Label key={j} x={left + (j + .5) * cell} y={28}>{name}</Label>)}{cells.map((row, i) => <g key={i}><Label x={left - 10} y={top + (i + .5) * cell + 6} anchor="end">{rowNames[i]}</Label>{row.map((value, j) => <g key={j}><rect x={left + j * cell} y={top + i * cell} width={cell} height={cell} className={`rv-area rv-${tone(i, j, value)}`} /><Label x={left + (j + .5) * cell} y={top + (i + .5) * cell + 6}>{value}</Label></g>)}</g>)}</Scene>;
}
export function GroupDrawing({
  state,
  decomposition = false
}) {
  return <><Plane label="All four group outcomes, group means and pooled mean" xRange={[-3, 3]} yRange={[-3.5, 3.5]} xTicks={[-2, 2]} yTicks={[-3, 0, 3]} xLabel="group G" yLabel="Y = G−U">{({
        X,
        Y,
        left,
        right
      }) => <><line x1={left} x2={right} y1={Y(state.y.mean)} y2={Y(state.y.mean)} className="rv-reference" />{state.rows.map((r, i) => <Point key={i} x={r.g + (r.u < 0 ? -.18 : .18)} y={r.y} X={X} Y={Y} open={r.mass === 0} radius={4 + 5 * Math.sqrt(r.mass)} tone={r.g < 0 ? 'gold' : 'blue'} />)}{state.groups.filter(g => g.moments).map(g => <g key={g.g}><line x1={X(g.g - .6)} x2={X(g.g + .6)} y1={Y(g.moments.y.mean)} y2={Y(g.moments.y.mean)} className={`rv-line rv-${g.g < 0 ? 'gold' : 'blue'}`} /></g>)}</>}</Plane><Table label="Actual grouped outcomes and their probability" headers={['G', 'U', 'X=G+U', 'Y=G−U', 'Mass']} rows={state.rows.map(r => [fmt(r.g), fmt(r.u), fmt(r.x), fmt(r.y), fmt(r.mass)])} /><p>{state.groups.map(g => `Group ${fmt(g.g)}: mass ${fmt(g.mass)}, mean ${g.moments ? fmt(g.moments.y.mean) : 'not defined (zero-probability group)'}`).join('; ')}. Pooled mean {fmt(state.y.mean)}.</p>{decomposition && <><Table label="Variance and signed covariance decomposition" headers={['Target', 'Within groups', 'Between groups', 'Total']} rows={[["Var(Y)", fmt(state.withinVariance), fmt(state.betweenVariance), fmt(state.y.variance)], ["Cov(X,Y)", fmt(state.withinCovariance), fmt(state.betweenCovariance), fmt(state.covariance)]]} /><p>Within covariance can be negative; the two variance contributions are nonnegative.</p></>}</>;
}
// The eight shared-noise outcomes as an A–B scatter. The averaging direction (1/2, 1/2) and the difference
// direction (−1, 1) pass through the mean point; each outcome is projected onto the selected direction.
export function NoiseScatter({
  state,
  combination
}) {
  const direction = combination === 'average' ? [1, 1] : [-1, 1];
  const norm = Math.hypot(...direction),
    u = direction.map(v => v / norm);
  const multiplicity = new Map();
  state.rows.forEach(r => multiplicity.set(`${r.x},${r.y}`, (multiplicity.get(`${r.x},${r.y}`) || 0) + 1));
  return <Plane equalScale label="Eight equally likely paired readings with the averaging and difference directions" xRange={[4, 16]} yRange={[14, 26]} xTicks={[5, 10, 15]} yTicks={[15, 20, 25]} tickFormat={fmt} xLabel="reading A (mV)" yLabel="reading B (mV)">{({
      X,
      Y
    }) => {
    const line = (d, tone, dashed) => <line x1={X(10 - 7 * d[0])} y1={Y(20 - 7 * d[1])} x2={X(10 + 7 * d[0])} y2={Y(20 + 7 * d[1])} className={`rv-line rv-${tone} ${dashed ? 'rv-dashed' : ''}`} />;
    return <>{line([.7071, .7071], 'gold', false)}{line([-.7071, .7071], 'blue', true)}{state.rows.map((r, i) => {
        const t = (r.x - 10) * u[0] + (r.y - 20) * u[1],
          fx = 10 + t * u[0],
          fy = 20 + t * u[1];
        return <g key={i}><line x1={X(r.x)} y1={Y(r.y)} x2={X(fx)} y2={Y(fy)} className="rv-connector" /><circle cx={X(fx)} cy={Y(fy)} r={3} className={`rv-dot rv-${combination === 'average' ? 'gold' : 'blue'}`} /></g>;
      })}{[...multiplicity.entries()].map(([key, count]) => {
        const [x, y] = key.split(',').map(Number);
        return <circle key={key} cx={X(x)} cy={Y(y)} r={4 + 3 * Math.sqrt(count)} className="rv-dot rv-pale" />;
      })}<circle cx={X(10)} cy={Y(20)} r={5} className="rv-dot rv-selected-mean" /></>;
  }}</Plane>;
}
export function SquaredUniformDrawing({
  state
}) {
  return <><Plane label="Both inverse intervals under the actual square map" xRange={[-1, 1]} yRange={[0, 1]} xTicks={[-1, 0, 1]} xLabel="U (uniform on −1..1)" yLabel="Y = U²" curves={[{
      fn: u => u * u
    }]}>{({
        X,
        Y,
        left,
        right,
        bottom
      }) => <><rect x={left} y={Y(state.upper)} width={right - left} height={Y(state.lower) - Y(state.upper)} className="rv-area rv-blue" />{state.preimages.map(([a, b], i) => <g key={i}><rect x={X(a)} y={Y(state.upper)} width={X(b) - X(a)} height={bottom - Y(state.upper)} className="rv-area rv-gold" /><Point x={a} y={a * a} X={X} Y={Y} /><Point x={b} y={b * b} X={X} Y={Y} /></g>)}</>}</Plane><p>Inverse intervals {state.preimages.map(([a, b]) => `[${dec(a)}, ${dec(b)}]`).join(' ∪ ')}. Each has length {dec(state.rootUpper - state.rootLower)}, multiplied by density 1/2; total probability {dec(state.mass)}.</p><Plane label="The square CDF is the square root, with no jump at zero" xRange={[0, 1]} yRange={[0, 1]} xLabel="square threshold y" yLabel="F(y) = √y" curves={[{
      fn: Math.sqrt,
      tone: 'blue'
    }]}>{({
        X,
        Y
      }) => <><Point x={state.lower} y={state.rootLower} X={X} Y={Y} /><Point x={state.upper} y={state.rootUpper} X={X} Y={Y} /></>}</Plane></>;
}
export function MatrixDrawing({
  rows
}) {
  const state = covarianceMatrix(rows);
  return <><Table label="Every centered outer product, weighted by probability" headers={['A', 'B', 'p', 'A−10', 'B−20', 'p(A−10)²', 'p(A−10)(B−20)', 'p(B−20)²']} rows={state.centered.map(r => [fmt(r.x), fmt(r.y), fmt(r.mass), fmt(r.dx), fmt(r.dy), fmt(r.mass * r.dx * r.dx), fmt(r.mass * r.dx * r.dy), fmt(r.mass * r.dy * r.dy)])} /><CellGrid label="Covariance matrix: the sum of the eight weighted outer products" cells={state.matrix.map(row => row.map(v => fmt(v)))} rowNames={['A', 'B']} colNames={['A', 'B']} tone={(i, j) => i === j ? 'gold' : 'blue'} /></>;
}
export function ConditionalRectangles({
  state
}) {
  const rows = conditionalGeometry(state),
    unit = 42;
  return <Compare>{['within', 'between'].map(kind => <div key={kind}><Scene label={`${kind} paired residual rectangles, actual signed probability-weighted areas`} height={rows.length * 110 + 50}>{rows.map((row, i) => {
          const y = 68 + i * 110,
            pair = row[kind];
          if (!pair) return <Label key={i} x={25} y={y} anchor="start">G={fmt(row.g)}: zero-probability group</Label>;
          const dx = Math.sqrt(row.mass) * pair[0] * unit,
            dy = Math.sqrt(row.mass) * pair[1] * unit;
          return <g key={i}><Label x={20} y={y - 28} anchor="start">G={fmt(row.g)}, U={fmt(row.u)}; p={fmt(row.mass)}</Label><line x1={180} x2={320} y1={y} y2={y} className="rv-axis" /><line x1={250} x2={250} y1={y - 24} y2={y + 24} className="rv-axis" /><rect x={Math.min(250, 250 + dx)} y={Math.min(y, y - dy)} width={Math.abs(dx)} height={Math.abs(dy)} className={`rv-area rv-${pair[0] * pair[1] < 0 ? 'rose' : 'blue'}`} /><Label x={20} y={y + 37} anchor="start">signed area {fmt(row.mass * pair[0] * pair[1])}</Label></g>;
        })}</Scene><p>{kind} covariance: sum of the actual signed areas. Each side is a centered coordinate multiplied by √p.</p></div>)}</Compare>;
}
