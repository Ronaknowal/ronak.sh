import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Arrow, Canvas, Choice, Figure, Key, Label, NumberSlider, Table, clampX, ink, round, textWidth } from './visualization-reading-flow/VizShared.jsx';
import { alcoholTicks, stackDots } from './visualization-reading-flow/VizFigures.jsx';
import { histogramView, scalePositions } from '../../data/visualization-models.js';
import wine from '../../data/visualization-wine-summary.json';

export { ObservationToMarkFigure, PixelScaleFigure, TruncatedBarsFigure, IntervalsFigure } from './visualization-reading-flow/VizFigures.jsx';

/* The Visualization lesson's two investigations and the Wine view. Each lab reads:
 * drawing, controls, live readout, then any table. Colour roles are declared in
 * visualization-reading-flow/VizShared.jsx. */

/* ============================================================ §2 histogram lab */

const binHues = [ink.blue, ink.peach, ink.violet, ink.rose];
const intervalText = (bin, last) => `[${bin.lo}, ${bin.hi}${last ? ']' : ')'}`;
/** Fraction count/8 written without reducing, so it reads as "count out of n". */
const outOfEight = count => (count === 0 ? '0' : `${count}/8`);

function binIndex(value, edges) {
  for (let i = 0; i < edges.length - 1; i += 1) {
    if (value >= edges[i] && (value < edges[i + 1] || (i === edges.length - 2 && value === edges[i + 1]))) return i;
  }
  return -1;
}

function HistogramDrawing({ last, equal }) {
  const counts = histogramView(last, equal, false);
  const density = histogramView(last, equal, true);
  const edges = [...counts.bins.map(b => b.lo), counts.bins[counts.bins.length - 1].hi];
  const values = counts.values;
  const describe = `Eight observations ${values.join(', ')} on an axis from 0 to 8 with bin edges ${edges.join(', ')}. Count histogram: ${counts.bins.map((b, i) => `${intervalText(b, i === counts.bins.length - 1)} count ${b.count}`).join('; ')}. Density histogram on the same x axis: ${density.bins.map((b, i) => `${intervalText(b, i === density.bins.length - 1)} height ${round(b.height, 5)}, area ${outOfEight(b.count)}`).join('; ')}. A value on an interior edge belongs to the bin on its right; 8 belongs to the last bin.`;
  return <Canvas label={describe} maxWidth={720} layout={(W, fs) => {
    const gutter = Math.max(textWidth('width', fs), textWidth('0.2', fs)) + 0.8 * fs;
    const right = W - 0.9 * fs;
    const x = v => gutter + (v / 8) * (right - gutter);
    const r = 0.34 * fs;
    // the seven fixed values first, the movable eighth on top of any stack it joins
    const dots = stackDots(values.map((value, i) => ({ id: i, value })), x, r);
    const yOwn = 1.0 * fs;
    const yDots = yOwn + 0.7 * fs + 3 * (2 * r + 1) + 2;
    const yCountTitle = yDots + 2.3 * fs;
    const countTop = yCountTitle + 1.2 * fs;
    const countH = Math.min(5 * fs, Math.max(4 * fs, 0.16 * W));
    const countBottom = countTop + countH;
    const yDensTitle = countBottom + 1.9 * fs;
    const densTop = yDensTitle + 1.2 * fs;
    const densBottom = densTop + countH;
    return { gutter, right, x, r, dots, yOwn, yDots, yCountTitle, countTop, countBottom, yDensTitle, densTop, densBottom, height: densBottom + 5.2 * fs };
  }}>{({ width, fs, gutter, right, x, r, dots, yOwn, yDots, yCountTitle, countTop, countBottom, yDensTitle, densTop, densBottom }) => {
    const yc = v => countBottom - (v / 5) * (countBottom - countTop);
    const yd = v => densBottom - (v / 0.3) * (densBottom - densTop);
    const lastIndex = counts.bins.length - 1;
    const owners = [...new Set(values)].filter(v => edges.includes(v));
    const label2 = '2 → [2, 4)';
    const finalLabel = `8 → [${edges[edges.length - 2]}, 8]`;
    return <>
      <Label x={x(2)} y={yOwn} fill={binHues[1]}>{label2}</Label>
      {values.includes(8) && <Label x={x(8)} y={yOwn} anchor="end" fill={binHues[lastIndex]}>{finalLabel}</Label>}
      <line className="vz-axis" x1={x(0)} x2={x(8)} y1={yDots} y2={yDots} />
      {edges.map(edge => <line key={edge} className="vz-axis" x1={x(edge)} x2={x(edge)} y1={yDots - 0.3 * fs} y2={yDots + 0.3 * fs} />)}
      {dots.map(d => {
        const movable = d.id === values.length - 1;
        return <circle key={d.id} cx={d.cx} cy={yDots - r - 2 - d.level * (2 * r + 1)} r={r}
          fill={binHues[binIndex(d.value, edges)]} stroke={movable ? ink.focus : ink.ground} strokeWidth={movable ? 2.4 : 1} />;
      })}
      {owners.map(value => {
        const i = binIndex(value, edges);
        const toRight = value < 8;
        const x0 = x(value);
        return <Arrow key={value} x1={x0} y1={yDots + 0.9 * fs} x2={x0 + (toRight ? 1.1 : -1.1) * fs} y2={yDots + 0.9 * fs} colour={binHues[i]} head={0.45 * fs} width={1.6} />;
      })}

      <Label x={0} y={yCountTitle} fill={ink.muted}>count</Label>
      {[0, 2, 4].map(t => <g key={t}>
        <line className="vz-axis" x1={gutter - 0.3 * fs} x2={gutter} y1={yc(t)} y2={yc(t)} />
        <Label x={gutter - 0.4 * fs} y={yc(t) + 0.35 * fs} anchor="end" fill={ink.muted}>{t}</Label>
      </g>)}
      {counts.bins.map((b, i) => <g key={b.lo}>
        <rect x={x(b.lo)} y={yc(b.count)} width={x(b.hi) - x(b.lo)} height={countBottom - yc(b.count)} fill={binHues[i]} fillOpacity="0.32" stroke={binHues[i]} strokeWidth="1.6" />
        <Label x={(x(b.lo) + x(b.hi)) / 2} y={yc(b.count) - 0.4 * fs} anchor="middle" fill={binHues[i]}>{b.count}</Label>
      </g>)}
      <line className="vz-axis" x1={x(0)} x2={x(8)} y1={countBottom} y2={countBottom} />
      <line className="vz-axis" x1={gutter} x2={gutter} y1={countTop} y2={countBottom} />

      <Label x={0} y={yDensTitle} fill={ink.muted}>density = count / (8 × width)</Label>
      {[0, 0.1, 0.2].map(t => <g key={t}>
        <line className="vz-axis" x1={gutter - 0.3 * fs} x2={gutter} y1={yd(t)} y2={yd(t)} />
        <Label x={gutter - 0.4 * fs} y={yd(t) + 0.35 * fs} anchor="end" fill={ink.muted}>{t}</Label>
      </g>)}
      {density.bins.map((b, i) => <g key={b.lo}>
        <rect x={x(b.lo)} y={yd(b.height)} width={x(b.hi) - x(b.lo)} height={densBottom - yd(b.height)} fill={binHues[i]} fillOpacity="0.32" stroke={binHues[i]} strokeWidth="1.6" />
        <Label x={(x(b.lo) + x(b.hi)) / 2} y={yd(b.height) - 0.4 * fs} anchor="middle" fill={binHues[i]}>{round(b.height, 5)}</Label>
      </g>)}
      <line className="vz-axis" x1={x(0)} x2={x(8)} y1={densBottom} y2={densBottom} />
      <line className="vz-axis" x1={gutter} x2={gutter} y1={densTop} y2={densBottom} />
      {[0, 2, 4, 6, 8].map(t => <Label key={t} x={clampX(x(t), textWidth(t, fs), width)} y={densBottom + 1.4 * fs} anchor="middle" fill={ink.muted}>{t}</Label>)}
      <Label x={0} y={densBottom + 3.0 * fs} fill={ink.muted}>width</Label>
      <Label x={0} y={densBottom + 4.6 * fs} fill={ink.muted}>area</Label>
      {density.bins.map((b, i) => {
        const yb = densBottom + 2.0 * fs;
        const x1 = x(b.lo) + 3;
        const x2 = x(b.hi) - 3;
        return <g key={b.lo}>
          <line x1={x1} x2={x2} y1={yb} y2={yb} stroke={binHues[i]} strokeWidth="1.4" />
          <line x1={x1} x2={x1} y1={yb - 0.3 * fs} y2={yb + 0.3 * fs} stroke={binHues[i]} strokeWidth="1.4" />
          <line x1={x2} x2={x2} y1={yb - 0.3 * fs} y2={yb + 0.3 * fs} stroke={binHues[i]} strokeWidth="1.4" />
          <Label x={(x(b.lo) + x(b.hi)) / 2} y={densBottom + 3.0 * fs} anchor="middle" fill={binHues[i]}>{b.width}</Label>
          <Label x={(x(b.lo) + x(b.hi)) / 2} y={densBottom + 4.6 * fs} anchor="middle" fill={binHues[i]}>{outOfEight(b.count)}</Label>
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function HistogramMeaningLab() {
  const [last, setLast] = useState(8);
  const [widths, setWidths] = useState('unequal');
  const equal = widths === 'equal';
  const counts = histogramView(last, equal, false);
  const density = histogramView(last, equal, true);
  const n = counts.bins.length;
  const list = values => values.join(', ');
  const countAreas = counts.bins.map(b => b.count * b.width);
  const note = equal
    ? 'With equal widths, the count bars and the density bars have the same shape: density only rescales the axis.'
    : countAreas.some((a, i) => countAreas.some((c, j) => counts.bins[i].count === counts.bins[j].count && a !== c))
      ? 'Two bins hold the same count but the count bars differ in area, because the wider bin draws a bigger rectangle. The density bars give them equal areas.'
      : 'Compare each count bar with its density bar: the wide last bin is drawn half as high in density, because its count is spread over twice the width.';
  return <Investigation id="visual-histogram" kicker="Investigation" title="The same observations, different rectangles">
    <Key items={[
      { name: 'one observation, in its bin’s colour', colour: ink.data, mark: 'dot' },
      { name: 'amber ring: the eighth', colour: ink.focus, mark: 'box' },
    ]} />
    <HistogramDrawing last={last} equal={equal} />
    <div className="vz-controls vz-controls--pair">
      <NumberSlider label="Eighth observation" value={last} onChange={setLast} min={0} max={8} step={0.25} decimals={2} />
      <Choice label="Bin widths" value={widths} onChange={setWidths} options={[['unequal', '2, 2, 4'], ['equal', '2, 2, 2, 2']]} />
    </div>
    <p className="vz-readout" aria-live="polite">
      Observations {list(counts.values)}. Counts {list(counts.bins.map(b => b.count))} over widths {list(counts.bins.map(b => b.width))}.
      {' '}Count bars cover {countAreas.join(' + ')} = {countAreas.reduce((s, a) => s + a, 0)} square units; density bars cover {density.bins.map(b => round(b.area, 5)).join(' + ')} = {round(density.area, 5)}. {note}
    </p>
    <Table caption="Each bin at the current settings"
      headings={['Bin', 'Count', 'Width', 'Density']}
      rows={counts.bins.map((b, i) => [intervalText(b, i === n - 1), b.count, b.width, round(density.bins[i].height, 5)])} />
  </Investigation>;
}

/* ============================================================ §3 linear and logarithmic axes */

const linearTicks = [1, 25, 50, 75, 100];
const logTicks = [1, 2, 5, 10, 20, 50, 100];

function ScaleDrawing({ value }) {
  const p = scalePositions(value);
  const describe = `Two axes from 1 to 100. Linear axis with ticks ${linearTicks.join(', ')}: the value ${round(value, 1)} sits ${round(100 * p.linear, 2)}% of the way along. Logarithmic axis with ticks ${logTicks.join(', ')}: the same value sits ${round(100 * p.logarithmic, 2)}% of the way along.`;
  return <Canvas label={describe} maxWidth={720} layout={(W, fs) => {
    const pad = textWidth('100', fs) / 2 + 2;
    const at = fraction => pad + fraction * (W - 2 * pad);
    const block = 5.8 * fs;
    return { at, block, height: 2 * block + 0.4 * fs };
  }}>{({ width, fs, at, block }) => [
    { name: 'linear: equal differences', ticks: linearTicks, map: v => (v - 1) / 99, fraction: p.linear },
    { name: 'logarithmic: equal ratios', ticks: logTicks, map: v => Math.log10(v) / 2, fraction: p.logarithmic },
  ].map((axis, k) => {
    const top = k * block;
    const yTitle = top + 1.0 * fs;
    const yValue = top + 2.4 * fs;
    const yAxis = top + 3.4 * fs;
    const mx = at(axis.fraction);
    const text = round(value, 1);
    return <g key={axis.name}>
      <Label x={0} y={yTitle} fill={ink.data}>{axis.name}</Label>
      <line className="vz-axis" x1={at(0)} x2={at(1)} y1={yAxis} y2={yAxis} />
      {axis.ticks.map(t => <g key={t}>
        <line className="vz-axis" x1={at(axis.map(t))} x2={at(axis.map(t))} y1={yAxis} y2={yAxis + 0.4 * fs} />
        <Label x={at(axis.map(t))} y={yAxis + 1.6 * fs} anchor="middle" fill={ink.muted}>{t}</Label>
      </g>)}
      <circle cx={mx} cy={yAxis} r={0.42 * fs} fill={ink.focus} stroke={ink.ground} strokeWidth="1" />
      <Label x={clampX(mx, textWidth(text, fs), width)} y={yValue} anchor="middle" fill={ink.focus}>{text}</Label>
    </g>;
  })}</Canvas>;
}

export function ScaleMeaningLab() {
  const [value, setValue] = useState(10);
  const p = scalePositions(value);
  const v = round(value, 1);
  const note = value === 1 || value === 100
    ? 'At an endpoint both positions coincide; the spacing inside the axis still differs.'
    : value === 10
      ? 'Ten is halfway in ratios (×10, then ×10 again) but only 9/99 of the way in differences.'
      : p.logarithmic > p.linear
        ? 'The logarithmic axis places this value further along: small values get more room there.'
        : 'Both axes place this value at the same fraction only at the endpoints.';
  return <Investigation id="visual-scales" kicker="Investigation" title="Equal differences or equal ratios?">
    <ScaleDrawing value={value} />
    <div className="vz-controls">
      <NumberSlider label="Value on both axes" value={value} onChange={setValue} min={1} max={100} step={0.5} decimals={1} />
      <button type="button" className="vz-reset" onClick={() => setValue(10)}>Reset to 10</button>
    </div>
    <p className="vz-readout" aria-live="polite">
      Linear position (<span className="vz-nowrap">{v} − 1</span>) / 99 = {round(100 * p.linear, 2)}% of the axis. Logarithmic position <span className="vz-nowrap">log₁₀({v}) / 2</span> = {round(100 * p.logarithmic, 2)}%. {note}
    </p>
  </Investigation>;
}

/* ============================================================ §6 Wine distributions */

const cultivarStyle = [
  { colour: ink.blue, dash: undefined },
  { colour: ink.peach, dash: '9 5' },
  { colour: ink.violet, dash: '2.5 4' },
];
const binName = i => `${wine.edges[i]}–${wine.edges[i + 1]}`;

export function WineDistributionFigure() {
  const groups = wine.groups;
  const describe = `Alcohol density for the three cultivars on one shared axis from 10.5 to 15.5 with half-unit bins, each cultivar normalized to area 1. ${groups.map(g => `Cultivar ${g.cultivar}, ${g.n} wines: densities ${g.density.map(d => round(d, 3)).join(', ')}; mean ${round(g.mean, 3)}, sample SD ${round(g.sample_sd, 3)}`).join('. ')}.`;
  return <><Figure id="wine-distributions" caption={<>Alcohol in the 178 Wine rows, one outline per cultivar on shared half-unit bins. Each outline has area 1 over its own cultivar, so the heights compare shapes, not group sizes. Below, each cultivar's mean with a bar of ± 1 sample SD: spread, not a confidence interval.</>}>
    <Key items={groups.map((g, i) => ({ name: `cultivar ${g.cultivar} · n = ${g.n}`, colour: cultivarStyle[i].colour, mark: 'line', dash: cultivarStyle[i].dash }))} />
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const gutter = textWidth('0.5', fs) + 0.8 * fs;
      const right = W - textWidth('15.5', fs) / 2 - 2;
      const x = v => gutter + ((v - 10.5) / 5) * (right - gutter);
      const yTitle = 1.0 * fs;
      const plotTop = yTitle + 1.0 * fs;
      const plotH = Math.min(12 * fs, Math.max(8 * fs, 0.34 * W));
      const plotBottom = plotTop + plotH;
      const yXTitle = plotBottom + 2.8 * fs;
      const ySd = yXTitle + 1.6 * fs;
      const rowH = 2.8 * fs;
      return { gutter, right, x, plotTop, plotBottom, yTitle, yXTitle, ySd, rowH, ticks: alcoholTicks((right - gutter) / 10, fs), height: ySd + 3 * rowH + 0.4 * fs };
    }}>{({ width, fs, gutter, right, x, plotBottom, plotTop, yTitle, yXTitle, ySd, rowH, ticks }) => {
      const y = v => plotBottom - v * (plotBottom - plotTop);
      const steps = g => {
        let d = `M${x(wine.edges[0])},${y(0)}`;
        g.density.forEach((h, i) => { d += ` L${x(wine.edges[i])},${y(h)} L${x(wine.edges[i + 1])},${y(h)}`; });
        return `${d} L${x(wine.edges[wine.edges.length - 1])},${y(0)}`;
      };
      return <>
        <Label x={0} y={yTitle} fill={ink.muted}>density per alcohol unit</Label>
        {[0, 0.5, 1].map(t => <g key={t}>
          <line className="vz-guide" x1={gutter} x2={right} y1={y(t)} y2={y(t)} />
          <Label x={gutter - 0.4 * fs} y={y(t) + 0.35 * fs} anchor="end" fill={ink.muted}>{t}</Label>
        </g>)}
        {groups.map((g, i) => <path key={g.cultivar} d={steps(g)} fill="none" stroke={cultivarStyle[i].colour} strokeWidth="2.4" strokeDasharray={cultivarStyle[i].dash} strokeLinejoin="round" />)}
        <line className="vz-axis" x1={x(10.5)} x2={x(15.5)} y1={plotBottom} y2={plotBottom} />
        {wine.edges.map(e => <line key={e} className="vz-axis" x1={x(e)} x2={x(e)} y1={plotBottom} y2={plotBottom + 0.35 * fs} />)}
        {ticks.map(t => <Label key={t} x={x(t)} y={plotBottom + 1.4 * fs} anchor="middle" fill={ink.muted}>{t}</Label>)}
        <Label x={clampX((gutter + right) / 2, textWidth('alcohol (recorded units)', fs), width)} y={yXTitle} anchor="middle" fill={ink.muted}>alcohol (recorded units)</Label>
        {groups.map((g, i) => {
          const yl = ySd + i * rowH;
          const yb = yl + 1.0 * fs;
          const lo = g.mean - g.sample_sd;
          const hi = g.mean + g.sample_sd;
          const { colour } = cultivarStyle[i];
          return <g key={g.cultivar}>
            <Label x={0} y={yl} fill={colour}>{`cultivar ${g.cultivar}: ${g.mean.toFixed(3)} ± ${g.sample_sd.toFixed(3)}`}</Label>
            <line x1={x(lo)} x2={x(hi)} y1={yb} y2={yb} stroke={colour} strokeWidth="2.2" />
            <line x1={x(lo)} x2={x(lo)} y1={yb - 0.35 * fs} y2={yb + 0.35 * fs} stroke={colour} strokeWidth="2.2" />
            <line x1={x(hi)} x2={x(hi)} y1={yb - 0.35 * fs} y2={yb + 0.35 * fs} stroke={colour} strokeWidth="2.2" />
            <circle cx={x(g.mean)} cy={yb} r={0.3 * fs} fill={colour} stroke={ink.ground} strokeWidth="1" />
          </g>;
        })}
      </>;
    }}</Canvas>
  </Figure>
  <Table caption={`Counts behind the outlines, by cultivar 0, 1 and 2 and for all ${wine.rows} rows. Each bin includes its left edge; the last also includes 15.5.`}
    headings={['Alcohol', '0', '1', '2', 'All']}
    rows={wine.edges.slice(0, -1).map((_, i) => [binName(i), ...groups.map(g => g.counts[i]), wine.counts[i]])} /></>;
}
