import wine from '../../../data/visualization-wine-summary.json';
import { Arrow, Canvas, Figure, Label, Table, clampX, ink, round, textWidth } from './VizShared.jsx';

/* Static drawings for the Visualization lesson, in reading order:
 *   §1 ObservationToMarkFigure  one wine row becomes one count in one bin and one rectangle
 *   §3 PixelScaleFigure         value 25 on [0, 100] becomes pixel 140 on [40, 440]
 *   §3 TruncatedBarsFigure      the same two amounts drawn from baseline 0 and from 99
 *   §4 IntervalsFigure          one sample: spread, interval for the mean, interval for a new value
 * Colour roles are declared in VizShared.jsx. */

/* ------------------------------------------------------------ shared alcohol axis */

/** The first eight rows of wine.csv (row_id, alcohol); all are cultivar 0. */
export const firstRows = [[0, 14.23], [1, 13.2], [2, 13.16], [3, 14.37], [4, 13.24], [5, 14.2], [6, 14.39], [7, 14.06]];
const followed = 1;
const followedBin = 5; // [13, 13.5)

/** Alcohol tick values: every bin edge when the labels fit, otherwise whole units. */
export function alcoholTicks(pxPerHalfUnit, fs) {
  return pxPerHalfUnit >= textWidth('10.5', fs) + 0.5 * fs ? wine.edges : [11, 12, 13, 14, 15];
}

/** Dots stacked upward where they would touch; the listed `last` key is placed on top. */
export function stackDots(items, x, r) {
  const placed = [];
  return items.map(item => {
    const cx = x(item.value);
    const level = placed.filter(other => Math.abs(other - cx) < 2 * r + 1).length;
    placed.push(cx);
    return { ...item, cx, level };
  });
}

/* ------------------------------------------------------------ §1 observation → statistic → mark */

export function ObservationToMarkFigure() {
  const n = wine.rows;
  const count = wine.counts[followedBin];
  const height = count / (n * 0.5);
  const densities = wine.counts.map((c, i) => c / (n * (wine.edges[i + 1] - wine.edges[i])));
  const describe = `Eight Wine rows with their alcohol values: ${firstRows.map(([id, a]) => `row ${id} ${a}`).join(', ')}. Row 1, alcohol 13.2, drops onto an alcohol axis from 10.5 to 15.5 with bin edges every 0.5 and lands in the bin from 13 to 13.5. That bin holds ${count} of the ${n} rows, so its rectangle is 0.5 wide and ${round(height, 3)} high: ${count} divided by ${n} times 0.5. The other bars are drawn in grey for context.`;
  return <Figure id="observation-to-mark" caption={<>One row, one count, one rectangle. Row 1 (alcohol 13.2) is one of the {count} rows that land in [13, 13.5). Its bar has width 0.5 and density height {count} / ({n} × 0.5) ≈ {round(height, 3)}; the grey bars are the other nine bins of the same {n} rows.</>}>
    <Canvas label={describe} maxWidth={760} layout={(W, fs) => {
      const cell0 = textWidth('14.23', fs) + 0.9 * fs;
      const perRow = W >= 8 * cell0 ? 8 : 4;
      const cellW = Math.min(W / perRow, 1.7 * cell0);
      const cellH = 2 * 1.3 * fs + 0.7 * fs;
      const yHead = 1.0 * fs;
      const yStrip = yHead + 0.7 * fs;
      const stripRows = 8 / perRow;
      const stripBottom = yStrip + stripRows * cellH;
      const gutter = textWidth('0.4', fs) + 0.8 * fs;
      const right = W - textWidth('15.5', fs) / 2 - 2;
      const x = v => gutter + ((v - 10.5) / 5) * (right - gutter);
      const r = 0.32 * fs;
      // column-major cells when the strip has two rows, so row 1 sits at the bottom of its column
      const cellAt = index => (perRow === 8
        ? { cx: index * cellW, cy: yStrip }
        : { cx: Math.floor(index / 2) * cellW, cy: yStrip + (index % 2) * cellH });
      const order = [...firstRows.filter(([id]) => id !== followed).sort((a, b) => a[1] - b[1]), firstRows[followed]];
      const dots = stackDots(order.map(([id, value]) => ({ id, value })), x, r);
      const maxLevel = Math.max(...dots.map(d => d.level));
      const yDotAxis = stripBottom + 3.2 * fs + (maxLevel + 1) * (2 * r + 1);
      const ticks = alcoholTicks((right - gutter) / 10, fs);
      const yBinLabel = yDotAxis + 2.7 * fs;
      const yNoteTop = yBinLabel + 1.6 * fs;
      const plotTop = yNoteTop + 2.9 * fs;
      const plotH = Math.min(11 * fs, Math.max(7 * fs, 0.3 * W));
      const plotBottom = plotTop + plotH;
      const ymax = 0.45;
      const y = v => plotBottom - (v / ymax) * plotH;
      return { cellW, cellH, yHead, cellAt, x, r, dots, yDotAxis, ticks, yBinLabel, yNoteTop, plotTop, plotBottom, y, gutter, right, height: plotBottom + 5.4 * fs };
    }}>{({ width, fs, cellW, cellH, yHead, cellAt, x, r, dots, yDotAxis, ticks, yBinLabel, yNoteTop, plotBottom, y, gutter, right }) => {
      const cell1 = cellAt(followed);
      const dot1 = dots.find(d => d.id === followed);
      const dotY = d => yDotAxis - r - 2 - d.level * (2 * r + 1);
      const barX = (x(13) + x(13.5)) / 2;
      const note1 = `count ${count} of n = ${n}`;
      const note2 = `${count} / (${n} × 0.5) = ${round(height, 3)}`;
      const noteW = textWidth(note2, fs);
      const noteX = clampX(barX, noteW, width);
      return <>
        <Label x={0} y={yHead}>{`first 8 of n = ${n} rows · alcohol`}</Label>
        {firstRows.map(([id, value], index) => {
          const { cx, cy } = cellAt(index);
          const on = id === followed;
          return <g key={id}>
            <rect x={cx + 1} y={cy + 1} width={cellW - 2} height={cellH - 2} rx="3" fill={ink.fill} stroke={on ? ink.focus : ink.box} strokeWidth={on ? 2.2 : 1.2} />
            <Label x={cx + cellW / 2} y={cy + 0.45 * fs + 1.0 * fs} anchor="middle" fill={on ? ink.focus : ink.muted}>{`row ${id}`}</Label>
            <Label x={cx + cellW / 2} y={cy + 0.45 * fs + 2.3 * fs} anchor="middle" fill={on ? ink.focus : ink.data}>{value}</Label>
          </g>;
        })}
        <Arrow x1={cell1.cx + cellW / 2} y1={cell1.cy + cellH + 0.2 * fs} x2={dot1.cx} y2={dotY(dot1) - r - 0.25 * fs} colour={ink.focus} />
        <rect x={x(13)} y={yDotAxis - 0.35 * fs} width={x(13.5) - x(13)} height={0.7 * fs} fill={ink.focus} opacity="0.22" />
        <line className="vz-axis" x1={x(10.5)} x2={x(15.5)} y1={yDotAxis} y2={yDotAxis} />
        {wine.edges.map(edge => <line key={edge} className="vz-axis" x1={x(edge)} x2={x(edge)} y1={yDotAxis} y2={yDotAxis + 0.35 * fs} />)}
        {ticks.map(tick => <Label key={tick} x={x(tick)} y={yDotAxis + 1.4 * fs} anchor="middle" fill={ink.muted}>{tick}</Label>)}
        {dots.map(d => <circle key={d.id} cx={d.cx} cy={dotY(d)} r={r} fill={d.id === followed ? ink.focus : ink.data} stroke={ink.ground} strokeWidth="1" />)}
        <Label x={clampX(barX, textWidth('[13, 13.5)', fs), width)} y={yBinLabel} anchor="middle" fill={ink.focus}>[13, 13.5)</Label>

        <Label x={0} y={yNoteTop + 1.0 * fs} fill={ink.muted}>density</Label>
        <Label x={noteX} y={yNoteTop + 1.0 * fs} anchor="middle" fill={ink.focus}>{note1}</Label>
        <Label x={noteX} y={yNoteTop + 2.3 * fs} anchor="middle" fill={ink.focus}>{note2}</Label>
        <line x1={barX} x2={barX} y1={yNoteTop + 2.75 * fs} y2={y(height) - 2} stroke={ink.focus} strokeWidth="1.3" />
        {[0, 0.2, 0.4].map(tick => <g key={tick}>
          <line className="vz-guide" x1={gutter} x2={right} y1={y(tick)} y2={y(tick)} />
          <Label x={gutter - 0.4 * fs} y={y(tick) + 0.35 * fs} anchor="end" fill={ink.muted}>{tick}</Label>
        </g>)}
        {densities.map((d, i) => {
          const on = i === followedBin;
          return <rect key={i} x={x(wine.edges[i])} y={y(d)} width={x(wine.edges[i + 1]) - x(wine.edges[i])} height={plotBottom - y(d)}
            fill={on ? ink.focus : '#2e3236'} fillOpacity={on ? 0.85 : 1} stroke={on ? ink.focus : ink.box} strokeWidth="1.2" />;
        })}
        <line className="vz-axis" x1={x(10.5)} x2={x(15.5)} y1={plotBottom} y2={plotBottom} />
        {ticks.map(tick => <Label key={tick} x={x(tick)} y={plotBottom + 1.4 * fs} anchor="middle" fill={ink.muted}>{tick}</Label>)}
        <line x1={x(13)} x2={x(13.5)} y1={plotBottom + 2.2 * fs} y2={plotBottom + 2.2 * fs} stroke={ink.focus} strokeWidth="1.4" />
        <line x1={x(13)} x2={x(13)} y1={plotBottom + 1.9 * fs} y2={plotBottom + 2.5 * fs} stroke={ink.focus} strokeWidth="1.4" />
        <line x1={x(13.5)} x2={x(13.5)} y1={plotBottom + 1.9 * fs} y2={plotBottom + 2.5 * fs} stroke={ink.focus} strokeWidth="1.4" />
        <Label x={clampX(barX, textWidth('width 0.5', fs), width)} y={plotBottom + 3.5 * fs} anchor="middle" fill={ink.focus}>width 0.5</Label>
        <Label x={clampX((gutter + right) / 2, textWidth('alcohol (recorded units)', fs), width)} y={plotBottom + 4.9 * fs} anchor="middle" fill={ink.muted}>alcohol (recorded units)</Label>
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §3 a scale maps a value to a pixel */

export function PixelScaleFigure() {
  const describe = 'A value axis from 0 to 100 sits above a pixel ruler from 40 to 440. The value 25 is marked on the value axis; a dashed line drops to pixel 140 on the ruler. A bracket on the ruler from 40 to 140 is labelled 100 pixels, one quarter of the 400-pixel width.';
  return <Figure id="pixel-scale" caption="Value 25 on the data range [0, 100] lands at pixel 140 on the drawing range [40, 440]: start at 40, then travel one quarter of the 400-pixel width.">
    <Canvas label={describe} maxWidth={720} layout={(W, fs) => {
      const gutter = textWidth('pixel', fs) + 0.9 * fs;
      const right = W - textWidth('440', fs) / 2 - 2;
      const x = v => gutter + (v / 100) * (right - gutter);
      const y1 = 2.6 * fs;
      const y2 = y1 + 4.6 * fs;
      return { x, y1, y2, gutter, height: y2 + 4.4 * fs };
    }}>{({ fs, x, y1, y2 }) => {
      const x25 = x(25);
      return <>
        <Label x={0} y={y1 + 0.35 * fs} fill={ink.muted}>value</Label>
        <line className="vz-axis" x1={x(0)} x2={x(100)} y1={y1} y2={y1} />
        {[0, 25, 50, 75, 100].map(v => <line key={v} className="vz-axis" x1={x(v)} x2={x(v)} y1={y1} y2={y1 + 0.4 * fs} />)}
        {[0, 50, 75, 100].map(v => <Label key={v} x={x(v)} y={y1 + 1.5 * fs} anchor="middle" fill={ink.muted}>{v}</Label>)}
        <Label x={x25} y={y1 - 0.9 * fs} anchor="middle" fill={ink.focus}>25</Label>
        <line x1={x25} x2={x25} y1={y1 + 0.5 * fs} y2={y2 - 0.9 * fs} stroke={ink.focus} strokeWidth="1.4" strokeDasharray="5 4" />
        <Arrow x1={x25} y1={y2 - 1.0 * fs} x2={x25} y2={y2 - 0.15 * fs} colour={ink.focus} />
        <circle cx={x25} cy={y1} r={0.38 * fs} fill={ink.focus} stroke={ink.ground} strokeWidth="1" />
        <Label x={x25 + 0.6 * fs} y={(y1 + y2) / 2 + 0.7 * fs} fill={ink.focus}>25 → pixel 140</Label>

        <Label x={0} y={y2 + 0.35 * fs} fill={ink.muted}>pixel</Label>
        <line className="vz-axis" x1={x(0)} x2={x(100)} y1={y2} y2={y2} />
        {[0, 25, 50, 75, 100].map(v => <line key={v} className="vz-axis" x1={x(v)} x2={x(v)} y1={y2} y2={y2 + 0.4 * fs} />)}
        {[40, 140, 240, 340, 440].map((p, i) => <Label key={p} x={x(25 * i)} y={y2 + 1.5 * fs} anchor="middle" fill={i === 1 ? ink.focus : ink.muted}>{p}</Label>)}
        <line x1={x(0)} x2={x25} y1={y2 + 2.4 * fs} y2={y2 + 2.4 * fs} stroke={ink.data} strokeWidth="1.3" />
        <line x1={x(0)} x2={x(0)} y1={y2 + 2.1 * fs} y2={y2 + 2.7 * fs} stroke={ink.data} strokeWidth="1.3" />
        <line x1={x25} x2={x25} y1={y2 + 2.1 * fs} y2={y2 + 2.7 * fs} stroke={ink.data} strokeWidth="1.3" />
        <Label x={x(0)} y={y2 + 3.8 * fs} fill={ink.data}>100 px = ¼ of 400 px</Label>
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §3 a truncated baseline */

export function TruncatedBarsFigure() {
  const panels = [
    { title: 'from 0: lengths 100 and 110', lo: 0, hi: 110, ticks: [0, 50, 100] },
    { title: 'from 99: lengths 1 and 11', lo: 99, hi: 110, ticks: [99, 105, 110] },
  ];
  const describe = 'Two horizontal bar charts of the amounts 100 and 110. In the first, bars start at 0, so their lengths are 100 and 110 and look almost equal. In the second, bars start at 99, so their lengths are 1 and 11 and the second bar looks eleven times longer.';
  return <Figure id="truncated-bars" caption="The same two amounts, 100 and 110, drawn as bars from two baselines. A bar's length is the distance from its baseline, so moving the baseline to 99 turns a 10% difference into an elevenfold length contrast.">
    <Canvas label={describe} maxWidth={720} layout={(W, fs) => {
      const gutter = textWidth('110', fs) + 0.8 * fs;
      const right = W - textWidth('110', fs) / 2 - 2;
      const barH = 1.4 * fs;
      const panelH = 1.4 * fs + 2 * barH + 0.6 * fs + 0.8 * fs + 1.6 * fs + 1.2 * fs;
      return { gutter, right, barH, panelH, height: 2 * panelH };
    }}>{({ fs, gutter, right, barH, panelH }) => panels.map((panel, p) => {
      const top = p * panelH;
      const x = v => gutter + ((v - panel.lo) / (panel.hi - panel.lo)) * (right - gutter);
      const yTitle = top + 1.0 * fs;
      const yBars = top + 1.6 * fs;
      const yAxis = yBars + 2 * barH + 0.6 * fs;
      return <g key={panel.title}>
        <Label x={0} y={yTitle} fill={ink.data}>{panel.title}</Label>
        {[100, 110].map((amount, i) => <g key={amount}>
          <rect x={x(panel.lo)} y={yBars + i * (barH + 0.3 * fs)} width={x(amount) - x(panel.lo)} height={barH} fill="#3a3e43" stroke={ink.data} strokeWidth="1.2" />
          <Label x={gutter - 0.4 * fs} y={yBars + i * (barH + 0.3 * fs) + barH / 2 + 0.35 * fs} anchor="end" fill={ink.data}>{amount}</Label>
        </g>)}
        <line className="vz-axis" x1={x(panel.lo)} x2={x(panel.hi)} y1={yAxis} y2={yAxis} />
        {panel.ticks.map(t => <g key={t}>
          <line className="vz-axis" x1={x(t)} x2={x(t)} y1={yAxis} y2={yAxis + 0.35 * fs} />
          <Label x={x(t)} y={yAxis + 1.4 * fs} anchor="middle" fill={ink.muted}>{t}</Label>
        </g>)}
      </g>;
    })}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §4 spread versus uncertainty */

export const intervalSample = [2, 4, 5, 5, 6, 6, 7, 7, 8, 10];
/** Student t quantile t(0.975, 9 degrees of freedom), from scipy.stats.t.ppf(0.975, 9). */
const t975df9 = 2.2621571628540993;

export function intervalSummary(values = intervalSample) {
  const n = values.length;
  const mean = values.reduce((s, v) => s + v, 0) / n;
  const sd = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1));
  const se = sd / Math.sqrt(n);
  return {
    n, mean, sd, se,
    spread: [mean - sd, mean + sd],
    meanInterval: [mean - t975df9 * se, mean + t975df9 * se],
    newValue: [mean - t975df9 * sd * Math.sqrt(1 + 1 / n), mean + t975df9 * sd * Math.sqrt(1 + 1 / n)],
  };
}

export function IntervalsFigure() {
  const s = intervalSummary();
  const rows = [
    { key: 'spread', label: '± 1 SD: spread of the 10 values', colour: ink.peach, range: s.spread },
    { key: 'mean', label: '95% CI: uncertainty in the mean', colour: ink.blue, range: s.meanInterval },
    { key: 'new', label: '95% PI: one new value', colour: ink.violet, range: s.newValue },
  ];
  const describe = `Ten measurements ${intervalSample.join(', ')} drawn as dots on an axis from 0 to 12, mean ${round(s.mean)}. Below them three brackets around the mean: plus or minus one sample standard deviation from ${round(s.spread[0], 2)} to ${round(s.spread[1], 2)}; a 95% confidence interval for the mean from ${round(s.meanInterval[0], 2)} to ${round(s.meanInterval[1], 2)}; a 95% prediction interval for one new value from ${round(s.newValue[0], 2)} to ${round(s.newValue[1], 2)}.`;
  return <><Figure id="spread-intervals" caption={<>Ten measurements, mean {round(s.mean)}, sample SD {round(s.sd, 3)}. The three brackets share a centre and differ in what they describe: the observed spread, the estimated mean, and a single future measurement.</>}>
    <Canvas label={describe} maxWidth={720} layout={(W, fs) => {
      const pad = textWidth('12', fs) / 2 + 2;
      const x = v => pad + (v / 12) * (W - 2 * pad);
      const r = 0.36 * fs;
      const dots = stackDots(intervalSample.map((value, i) => ({ id: i, value })), x, r);
      const maxLevel = Math.max(...dots.map(d => d.level));
      const yMean = 1.0 * fs;
      const yAxis = yMean + 0.8 * fs + (maxLevel + 1) * (2 * r + 1) + 2;
      const yRows = yAxis + 2.9 * fs;
      const rowH = 2.9 * fs;
      return { x, r, dots, yMean, yAxis, yRows, rowH, height: yRows + 3 * rowH };
    }}>{({ width, fs, x, r, dots, yMean, yAxis, yRows, rowH }) => <>
      <Label x={clampX(x(s.mean), textWidth(`mean ${round(s.mean)}`, fs), width)} y={yMean} anchor="middle" fill={ink.focus}>{`mean ${round(s.mean)}`}</Label>
      {dots.map(d => <circle key={d.id} cx={d.cx} cy={yAxis - r - 2 - d.level * (2 * r + 1)} r={r} fill={ink.data} stroke={ink.ground} strokeWidth="1" />)}
      <line className="vz-axis" x1={x(0)} x2={x(12)} y1={yAxis} y2={yAxis} />
      {[0, 2, 4, 6, 8, 10, 12].map(t => <g key={t}>
        <line className="vz-axis" x1={x(t)} x2={x(t)} y1={yAxis} y2={yAxis + 0.35 * fs} />
        <Label x={x(t)} y={yAxis + 1.4 * fs} anchor="middle" fill={ink.muted}>{t}</Label>
      </g>)}
      {rows.map((row, i) => {
        const yl = yRows + i * rowH;
        const yb = yl + 1.0 * fs;
        return <g key={row.key}>
          <Label x={0} y={yl} fill={row.colour}>{row.label}</Label>
          <line x1={x(row.range[0])} x2={x(row.range[1])} y1={yb} y2={yb} stroke={row.colour} strokeWidth="2.2" />
          <line x1={x(row.range[0])} x2={x(row.range[0])} y1={yb - 0.4 * fs} y2={yb + 0.4 * fs} stroke={row.colour} strokeWidth="2.2" />
          <line x1={x(row.range[1])} x2={x(row.range[1])} y1={yb - 0.4 * fs} y2={yb + 0.4 * fs} stroke={row.colour} strokeWidth="2.2" />
          <circle cx={x(s.mean)} cy={yb} r={0.3 * fs} fill={ink.focus} stroke={ink.ground} strokeWidth="1" />
        </g>;
      })}
    </>}</Canvas>
  </Figure>
  <Table caption="The three intervals for these ten measurements"
    headings={['Display', 'From', 'To']}
    rows={[
      ['Mean ± 1 SD', round(s.spread[0], 2), round(s.spread[1], 2)],
      ['95% CI for the mean', round(s.meanInterval[0], 2), round(s.meanInterval[1], 2)],
      ['95% prediction interval', round(s.newValue[0], 2), round(s.newValue[1], 2)],
    ]} /></>;
}
