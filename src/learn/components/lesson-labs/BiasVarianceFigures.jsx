import { useState } from 'react';
import {
  averageVariance, brierDecomposition, doubleDescentBranch, doubleDescentNoise, doubleDescentRisk,
  doubleDescentSignalNorm, firstCrossing, fixedDesignOptimism, fixtures, hiddenSettingVariance, learningCurveSeries,
  newLocationRisk, optimismDesign, projectionSmoother, restrictionEffect, smootherOptimism,
  thresholdedError, thresholdedErrorAt, trajectorySeries, validationCurveSeries,
} from '../../data/bias-variance-models';
import {
  boostingTrajectory, printedRounds, procedures, provenance, trainSizes, validationCurveRecord,
} from '../../data/bias-variance-data';
import {
  Axes, Canvas, FHatD, Key, Label, Table, clampX, fixed, ink, niceTicks, points, round, scales, signed, termInk,
  textWidth, useGeometry, Bar, SvgBar,
} from './BiasVarianceShared.jsx';
import './bias-variance-labs.css';

/** Spread labels along one row: each keeps its x when it can and is pushed
 * sideways (never into another row) when it would overlap a neighbour. */
function spreadRow(items, width, gap = 8) {
  const sorted = items.map((item, index) => ({ ...item, index })).sort((a, b) => a.x - b.x);
  sorted.forEach((item, i) => {
    item.cx = Math.max(item.x, item.w / 2 + 1);
    if (i > 0) item.cx = Math.max(item.cx, sorted[i - 1].cx + sorted[i - 1].w / 2 + gap + item.w / 2);
  });
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const limit = i === sorted.length - 1 ? width - sorted[i].w / 2 - 1 : sorted[i + 1].cx - sorted[i + 1].w / 2 - gap - sorted[i].w / 2;
    sorted[i].cx = Math.min(sorted[i].cx, limit);
  }
  return sorted.sort((a, b) => a.index - b.index);
}

/** A horizontal arrow from a to b with its head drawn as a filled path. */
function HArrow({ x1, x2, y, colour, width = 2.2 }) {
  if (Math.abs(x2 - x1) < 1) return <circle cx={x1} cy={y} r="3.5" fill={colour} />;
  const dir = Math.sign(x2 - x1);
  const tip = x2;
  const base = x2 - dir * 9;
  return <g>
    <line x1={x1} x2={base} y1={y} y2={y} stroke={colour} strokeWidth={width} />
    <path d={`M${tip},${y} L${base},${y - 5} L${base},${y + 5} Z`} fill={colour} />
  </g>;
}

/* ------------------------------------------------------- §2 · F1 */

const draws = [
  { prediction: 9, outcome: 11 },
  { prediction: 11, outcome: 9 },
  { prediction: 13, outcome: 11 },
];
const deviationTruth = 10;
const deviationAverage = 11;

function DrawRuler({ fs, W, y0, draw, index }) {
  const rowH = 1.75 * fs;
  const gutter = textWidth('f̄ − f̂D', fs) + 14;
  const left = gutter;
  const right = W - 14;
  const x = value => left + (right - left) * (value - 8) / 6;
  const f = deviationTruth;
  const m = deviationAverage;
  const p = draw.prediction;
  const yv = draw.outcome;
  const rows = [
    { from: p, to: m, colour: termInk.variance, name: <><SvgBar /> − <FHatD fs={fs} /></> },
    { from: m, to: f, colour: termInk.bias, name: <>f − <SvgBar /></> },
    { from: f, to: yv, colour: termInk.noise, name: <>Y − f</> },
    { from: p, to: yv, colour: ink.truth, name: <>Y − <FHatD fs={fs} /></> },
  ];
  const rowY = r => y0 + 1.5 * fs + 6 + (r + 0.5) * rowH;
  const axisY = rowY(3) + 0.5 * rowH + 10;
  const labelY = axisY + 1.6 * fs + 8;
  const groups = [];
  [[p, 'p'], [m, 'm'], [f, 'f'], [yv, 'y']].forEach(([value, key]) => {
    const existing = groups.find(group => group.value === value);
    if (existing) existing.keys.push(key); else groups.push({ value, keys: [key] });
  });
  const symbol = { p: [<FHatD key="p" fs={fs} />, termInk.variance], m: [<SvgBar key="m" />, termInk.bias], f: ['f', ink.truth], y: ['Y', termInk.noise] };
  const placed = spreadRow(groups.map(group => ({
    ...group, x: x(group.value), w: textWidth(`${group.keys.map(k => (k === 'p' ? 'f̂D' : 'f̄')).join(' ')} ${group.value}`, fs),
  })), W);
  return <g>
    <Label x={2} y={y0 + fs} fill={ink.truth}>training draw {index + 1}: <FHatD fs={fs} /> = {p}; fresh Y = {yv}</Label>
    {rows.map((row, r) => {
      const value = row.to - row.from;
      const text = signed(value, 2);
      const end = Math.max(x(row.from), x(row.to));
      const start = Math.min(x(row.from), x(row.to));
      const after = end + 8 + textWidth(text, fs) < W;
      return <g key={r}>
        <Label x={2} y={rowY(r) + 0.35 * fs} fill={row.colour}>{row.name}</Label>
        <HArrow x1={x(row.from)} x2={x(row.to)} y={rowY(r)} colour={row.colour} />
        <Label x={after ? end + 8 : start - 8} y={rowY(r) + 0.35 * fs} anchor={after ? 'start' : 'end'} fill={row.colour}>{text}</Label>
      </g>;
    })}
    <line className="bv-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
    {[8, 9, 10, 11, 12, 13, 14].map(value => <line key={value} className="bv-axis" x1={x(value)} x2={x(value)} y1={axisY} y2={axisY + 5} />)}
    {groups.map(group => <g key={`mark${group.value}`}>
      {group.keys.includes('m') && <rect x={x(group.value) - 6} y={axisY - 6} width="12" height="12" fill={termInk.bias} />}
      {group.keys.includes('f') && <line stroke={ink.truth} strokeWidth="3" x1={x(group.value)} x2={x(group.value)} y1={axisY - 8} y2={axisY + 8} />}
      {group.keys.includes('p') && <circle cx={x(group.value)} cy={axisY} r="5" fill={termInk.variance} />}
      {group.keys.includes('y') && <circle cx={x(group.value)} cy={axisY} r={group.keys.includes('p') ? 2.5 : 5} fill={termInk.noise} />}
    </g>)}
    {placed.map(group => <g key={`label${group.value}`}>
      <line className="bv-leader" x1={x(group.value)} y1={axisY + 9} x2={group.cx} y2={labelY - fs - 1} />
      <text className="bv-label" x={group.cx} y={labelY} textAnchor="middle">
        {group.keys.map((key, k) => <tspan key={key} style={{ fill: symbol[key][1] }}>{k ? ' ' : ''}{symbol[key][0]}</tspan>)}
        <tspan style={{ fill: ink.neutral }}> {group.value}</tspan>
      </text>
    </g>)}
  </g>;
}

function ProductGrid() {
  const { ref, width, rem } = useGeometry();
  const asGrid = width >= 24 * rem;
  const head = [
    { key: 'y', text: <>Y − f</>, colour: termInk.noise },
    { key: 'm', text: <>f − <Bar /></>, colour: termInk.bias },
    { key: 'p', text: <><Bar /> − f̂<sub>D</sub></>, colour: termInk.variance },
  ];
  const kept = {
    y: ['target noise σ²', '1'],
    m: ['squared bias', '1'],
    p: ['prediction variance', '8/3'],
  };
  const reason = {
    'y-m': 'a mean-zero deviation times a constant',
    'y-p': 'independent factors, each with mean zero',
    'm-p': 'a constant times a mean-zero deviation',
  };
  const pairKey = (a, b) => (reason[`${a}-${b}`] ? `${a}-${b}` : `${b}-${a}`);
  const Crossed = () => <svg className="bv-crossed" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <circle cx="8" cy="8" r="6.5" fill="none" stroke={ink.muted} strokeWidth="1.5" /><line x1="3.5" y1="12.5" x2="12.5" y2="3.5" stroke={ink.muted} strokeWidth="1.5" />
  </svg>;
  return <div ref={ref} className="bv-products">
    {asGrid
      ? <div className="bv-product-grid" role="table" aria-label="The nine products in the square of the three deviations">
        <div role="row" className="bv-product-row">
          <span role="columnheader" className="bv-product-corner">×</span>
          {head.map(cell => <span key={cell.key} role="columnheader" style={{ color: cell.colour }}>{cell.text}</span>)}
        </div>
        {head.map(row => <div key={row.key} role="row" className="bv-product-row">
          <span role="rowheader" style={{ color: row.colour }}>{row.text}</span>
          {head.map(column => (row.key === column.key
            ? <span key={column.key} role="cell" className="bv-product-kept" style={{ borderColor: row.colour }}>
              <strong style={{ color: row.colour }}>{kept[row.key][0]}</strong> {kept[row.key][1]}
            </span>
            : <span key={column.key} role="cell" className="bv-product-zero"><Crossed /> averages to 0: {reason[pairKey(row.key, column.key)]}</span>))}
        </div>)}
      </div>
      : <div className="bv-product-list">
        <p>Kept, on the diagonal:</p>
        <ul>{head.map(row => <li key={row.key}><span style={{ color: row.colour }}>({row.text})²</span> averages to <strong style={{ color: row.colour }}>{kept[row.key][0]} {kept[row.key][1]}</strong></li>)}</ul>
        <p>Crossed out, each appearing twice off the diagonal:</p>
        <ul>{[['y', 'm'], ['y', 'p'], ['m', 'p']].map(([a, b]) => {
          const ra = head.find(cell => cell.key === a);
          const rb = head.find(cell => cell.key === b);
          return <li key={`${a}${b}`}><Crossed /> <span style={{ color: ra.colour }}>({ra.text})</span>·<span style={{ color: rb.colour }}>({rb.text})</span> averages to 0: {reason[`${a}-${b}`]}</li>;
        })}</ul>
      </div>}
  </div>;
}

/** The error splits into centred deviations. */
export function DeviationFigure() {
  return <figure className="bv-figure">
    <Canvas maxWidth={760}
      label="Three training draws of one constructed example with true mean f = 10 and average prediction f-bar = 11. Draw 1 predicts 9 and meets a fresh outcome Y = 11; draw 2 predicts 11 with Y = 9; draw 3 predicts 13 with Y = 11. On each ruler three arrows chain tip to tail: f̄ minus the draw's prediction, f minus f̄, which is −1 in every draw, and Y minus f. Their sum is the whole error Y minus the prediction, drawn as a fourth arrow."
      height={(W, fs) => 3 * (1.5 * fs + 6 + 7 * fs + 10 + 1.6 * fs + 8 + 1.4 * fs)}>
      {({ width: W, fs }) => {
        const block = 1.5 * fs + 6 + 7 * fs + 10 + 1.6 * fs + 8 + 1.4 * fs;
        return draws.map((draw, index) => <DrawRuler key={index} fs={fs} W={W} y0={index * block} draw={draw} index={index} />);
      }}
    </Canvas>
    <Key items={[
      { name: 'one draw’s prediction', colour: termInk.variance, line: false, mark: 'dot' },
      { name: <>average prediction <Bar /></>, colour: termInk.bias, line: false, mark: 'square' },
      { name: 'true mean f', colour: ink.truth },
      { name: 'fresh outcome Y', colour: termInk.noise, line: false, mark: 'dot' },
    ]} />
    <ProductGrid />
    <figcaption>
      <strong>Figure 1.</strong> A constructed example: f = 10, three equally likely training draws predicting 9, 11
      and 13 (so <Bar /> = 11), and fresh outcomes 9 or 11. Each ruler pairs one draw with one fresh outcome; the averages
      in the grid run over all six pairs. The middle arrow, f − <Bar /> = −1, is the same in every draw; the other two change
      from draw to draw and average to zero.
    </figcaption>
  </figure>;
}

/* ------------------------------------------------------- §2 · hidden setting */

// Nine evenly spaced normal quantiles, Φ⁻¹((i − 0.5)/9), rescaled so that the nine
// drawn values have population variance exactly 0.25, the stated noise variance.
const rawQuantiles = [-1.5932, -0.9674, -0.5895, -0.2822, 0, 0.2822, 0.5895, 0.9674, 1.5932];
const quantileScale = 0.5 / Math.sqrt(rawQuantiles.reduce((sum, z) => sum + z * z, 0) / rawQuantiles.length);
const noiseQuantiles = rawQuantiles.map(z => z * quantileScale);

export function HiddenSettingFigure() {
  const hidden = hiddenSettingVariance();
  const rows = [
    { name: 'given X', centre: 0, spread: Math.sqrt(hidden.givenInputOnly), variance: hidden.givenInputOnly, groups: [-1, 1] },
    { name: 'X, Z = −1', centre: -1, spread: Math.sqrt(hidden.givenInputAndSetting), variance: hidden.givenInputAndSetting, groups: [-1] },
    { name: 'X, Z = +1', centre: 1, spread: Math.sqrt(hidden.givenInputAndSetting), variance: hidden.givenInputAndSetting, groups: [1] },
  ];
  const zInk = { '-1': ink.cyan, 1: ink.peach };
  return <figure className="bv-figure">
    <Canvas maxWidth={760}
      label={`Outcomes at one input X, drawn as their distance Y − X. Nine outcomes have Z = −1 and nine have Z = +1, each with noise of variance ${hidden.noiseVariance}. Given X alone, all eighteen share one mean, 0, and their variance is ${hidden.givenInputOnly}. Given X and Z, each group has its own mean, −1 or +1, and the variance left inside each group is ${hidden.givenInputAndSetting}.`}
      height={(W, fs) => 3 * 3.6 * fs + 4.2 * fs + 24}>
      {({ width: W, fs }) => {
        const left = textWidth('X, Z = +1', fs) + 14;
        const right = W - 12;
        const x = value => left + (right - left) * (value + 2.6) / 5.2;
        const rowY = r => 1.2 * fs + r * 3.6 * fs;
        const axisY = rowY(2) + 3.1 * fs;
        return <>
          {rows.map((row, r) => {
            const y = rowY(r);
            const text = `variance ${round(row.variance, 4)}`;
            return <g key={row.name}>
              <Label x={2} y={y + 0.35 * fs}>{row.name}</Label>
              {row.groups.flatMap(z => noiseQuantiles.map((e, i) => {
                const cx = x(z + e);
                const cy = y + (row.groups.length > 1 ? (z < 0 ? -4 : 4) : 0);
                return z < 0
                  ? <circle key={`${z}${i}`} cx={cx} cy={cy} r="4.5" fill={zInk[z]} fillOpacity="0.9" />
                  : <path key={`${z}${i}`} d={`M${cx},${cy - 5} L${cx + 5},${cy + 4} L${cx - 5},${cy + 4} Z`} fill={zInk[z]} fillOpacity="0.9" />;
              }))}
              <line stroke={ink.average} strokeWidth="2.4" strokeDasharray="5 3" x1={x(row.centre)} x2={x(row.centre)} y1={y - 0.8 * fs} y2={y + 0.8 * fs} />
              <line className="bv-bracket" x1={x(row.centre - row.spread)} x2={x(row.centre + row.spread)} y1={y + fs + 2} y2={y + fs + 2} />
              <line className="bv-bracket" x1={x(row.centre - row.spread)} x2={x(row.centre - row.spread)} y1={y + fs - 3} y2={y + fs + 7} />
              <line className="bv-bracket" x1={x(row.centre + row.spread)} x2={x(row.centre + row.spread)} y1={y + fs - 3} y2={y + fs + 7} />
              <Label x={clampX(x(row.centre), textWidth(text, fs), W)} y={y + 2 * fs + 8} anchor="middle">{text}</Label>
            </g>;
          })}
          <Axes box={{ left, right, top: axisY, bottom: axisY }} sx={x} sy={() => axisY} xTicks={[-2, -1, 0, 1, 2]} yTicks={[]} fs={fs} width={W} xTitle="Y − X" />
        </>;
      }}
    </Canvas>
    <Key items={[
      { name: 'Z = −1', colour: ink.cyan, line: false, mark: 'dot' },
      { name: 'Z = +1', colour: ink.peach, line: false, mark: 'triangle' },
      { name: 'best mean for that information', colour: ink.average, dash: '5 3' },
      { name: 'bracket: ±1 standard deviation', colour: ink.neutral },
    ]} />
    <figcaption>
      <strong>Figure 2.</strong> The same eighteen constructed outcomes, read with two amounts of information. Given X
      alone they share one mean and spread with variance {round(hidden.givenInputOnly, 4)}. Measuring Z splits them into
      two groups with their own means; the spread left inside each group is {round(hidden.givenInputAndSetting, 4)}.
    </figcaption>
  </figure>;
}

/* ------------------------------------------------------- §§4–5 · F3 split */

export function SplitFigure() {
  return <figure className="bv-figure">
    <Canvas maxWidth={760}
      label={`A proportional bar of ${provenance.rows} rows splits into ${provenance.developmentRows} development rows and ${provenance.reservedRows} reserved rows. The development rows divide into ${provenance.folds} folds of ${provenance.foldValidationRows} rows. Inside fold 1, ${provenance.foldTrainRows} rows are available for fitting; nested subsets of ${trainSizes.join(', ')} rows each fit one model, and all five models are scored on the same ${provenance.foldValidationRows} held-out rows.`}
      height={(W, fs) => 3 * (2.9 * fs) + 1.4 * fs + 6 * 1.6 * fs + 2.6 * fs + 2.2 * fs + 0.6 * fs + 20}>
      {({ width: W, fs }) => {
        const barH = 1.4 * fs;
        const x0 = 2;
        const full = W - 4;
        const devW = full * provenance.developmentRows / provenance.rows;
        const resW = full - devW;
        const y1 = 1.6 * fs + 6;
        const y2 = y1 + 2.9 * fs;
        const y3 = y2 + 2.9 * fs;
        const foldW = devW / provenance.folds;
        const nestedTop = y3 + barH + 2.4 * fs;
        const gutter = textWidth('900', fs) + 10;
        const avail = W - gutter - 4;
        const subsetScale = avail / provenance.foldTrainRows;
        const rowY = i => nestedTop + i * 1.6 * fs;
        const heldY = rowY(6) + 2.2 * fs;
        return <>
          <Label x={x0} y={y1 - 0.4 * fs}>all {provenance.rows.toLocaleString('en-US')} rows</Label>
          <rect className="bv-lane" x={x0} y={y1} width={full} height={barH} />
          <Label x={x0} y={y2 - 0.4 * fs}>{provenance.developmentRows.toLocaleString('en-US')} development</Label>
          <Label x={W - 2} y={y2 - 0.4 * fs} anchor="end" fill={ink.peach}>{provenance.reservedRows} reserved</Label>
          <rect className="bv-lane" x={x0} y={y2} width={devW - 3} height={barH} />
          <rect className="bv-lane is-reserved" x={x0 + devW} y={y2} width={resW} height={barH} />
          <Label x={x0} y={y3 - 0.4 * fs}>{provenance.folds} folds of {provenance.foldValidationRows}</Label>
          <Label x={W - 2} y={y3 - 0.4 * fs} anchor="end" fill={ink.peach}>never fitted or scored</Label>
          {Array.from({ length: provenance.folds }, (_, index) => <g key={index}>
            <rect className={index === 0 ? 'bv-lane is-focus' : 'bv-lane'} x={x0 + index * foldW} y={y3} width={foldW - 3} height={barH} />
            <Label x={x0 + index * foldW + foldW / 2 - 1.5} y={y3 + 0.5 * barH + 0.35 * fs} anchor="middle">{`f${index + 1}`}</Label>
          </g>)}
          <rect className="bv-lane is-reserved" x={x0 + devW} y={y3} width={resW} height={barH} />
          <Label x={x0} y={nestedTop - 0.8 * fs} fill={ink.focus}>fold f1: {provenance.foldTrainRows} rows to fit</Label>
          <rect className="bv-lane is-focus" x={gutter} y={rowY(0)} width={avail} height={fs} />
          {trainSizes.map((size, index) => <g key={size}>
            <Label x={gutter - 6} y={rowY(index + 1) + 0.8 * fs} anchor="end">{size}</Label>
            <rect x={gutter} y={rowY(index + 1)} width={size * subsetScale} height={fs} fill={ink.worldFaint} />
          </g>)}
          <Label x={2} y={heldY - 0.6 * fs}>scored on f1&rsquo;s {provenance.foldValidationRows} held-out rows</Label>
          <rect className="bv-lane is-held" x={gutter} y={heldY} width={avail * provenance.foldValidationRows / provenance.foldTrainRows} height={fs} />
        </>;
      }}
    </Canvas>
    <figcaption>
      <strong>Figure 3.</strong> Bars are proportional to row counts. Requesting 900 means 900 fitted rows in
      {' '}<em>each</em> fold, a prefix of one shuffled order of that fold&rsquo;s {provenance.foldTrainRows} rows, so
      every larger subset contains the smaller ones. The held-out rows do not change with size, and the {provenance.reservedRows}
      {' '}reserved rows receive no fit, prediction or score.
    </figcaption>
    <Table caption="Exact counts"
      headings={['quantity', 'rows']}
      rows={[
        ['rows in the data file', provenance.rows.toLocaleString('en-US')],
        ['development pool', provenance.developmentRows.toLocaleString('en-US')],
        ['reserved, never used here', String(provenance.reservedRows)],
        ['validation rows in each fold', String(provenance.foldValidationRows)],
        ['available training rows in each fold', String(provenance.foldTrainRows)],
        ['requested fitted sizes', trainSizes.join(', ')],
        ['fits performed', `4 × ${trainSizes.length} × ${provenance.folds} = ${4 * trainSizes.length * provenance.folds}`],
      ]} />
  </figure>;
}

/* ------------------------------------------------------- §5 · F4 learning curves */

const series = Object.fromEntries(procedures.map(record => [record.model, learningCurveSeries(record)]));
const order = ['mean', 'ridge', 'tree_leaf1', 'tree_leaf20'];
const procedureInk = { mean: ink.neutral, ridge: ink.average, tree_leaf1: ink.outcome, tree_leaf20: ink.world };
const procedureDash = { mean: '2 4', ridge: '9 3 2 3', tree_leaf1: '', tree_leaf20: '6 3' };
const sizeDomain = [30, 930];
const maximumFoldError = Math.max(...Object.values(series).flatMap(record =>
  [...record.training, ...record.validation].flatMap(entry => entry.folds)));
const errorRange = [0, Math.max(50, Math.ceil(maximumFoldError * 1.03 / 10) * 10)];
const errorTicks = niceTicks(errorRange[0], errorRange[1], 4);

function CurvesOverview() {
  const crossing = firstCrossing(series.tree_leaf1, series.ridge);
  return <Canvas maxWidth={820}
    label={`Mean validation MSE in squared decibels against fitted rows per fold, for four procedures. ${order.map(key => `${series[key].label}: ${series[key].validationMeans.map((value, index) => `${value.toFixed(4)} at ${trainSizes[index]}`).join(', ')}`).join('. ')}. The unrestricted tree starts worst and ends best, first lower than Ridge at ${crossing} fitted rows.`}
    height={(W, fs) => Math.max(220, Math.min(340, W * 0.55)) + 4 * fs + 30}>
    {({ width: W, height: H, fs }) => {
      const padL = textWidth(String(errorRange[1]), fs) + 14;
      const box = { left: padL, right: W - 14, top: 2.2 * fs + 8, bottom: H - 2.7 * fs - 22 };
      const { x, y } = scales({ ...box, domain: sizeDomain, range: errorRange });
      const note = `tree first lower at ${crossing}`;
      return <>
        <Label x={clampX(x(crossing), textWidth(note, fs), W)} y={fs + 4} anchor="middle" fill={ink.focus}>{note}</Label>
        <line stroke={ink.focus} strokeWidth="1.6" strokeDasharray="3 3" x1={x(crossing)} x2={x(crossing)} y1={box.top - 0.6 * fs} y2={box.bottom} />
        {order.map(key => <g key={key}>
          <polyline fill="none" stroke={procedureInk[key]} strokeWidth="2.4" strokeDasharray={procedureDash[key] || undefined}
            points={points(trainSizes.map((size, index) => [size, series[key].validationMeans[index]]), x, y)} />
          {trainSizes.map((size, index) => <circle key={size} cx={x(size)} cy={y(series[key].validationMeans[index])} r="3.4" fill={procedureInk[key]} />)}
        </g>)}
        <Axes box={box} sx={x} sy={y} xTicks={[60, 240, 480, 900]} yTicks={errorTicks} fs={fs} width={W}
          formatX={value => String(value)} formatY={value => String(value)} xTitle="fitted rows per fold" />
      </>;
    }}
  </Canvas>;
}

function CurvePanels({ showFolds }) {
  const baselineMean = series.mean.validationMeans.at(-1);
  return <Canvas maxWidth={900}
    label={`Four panels on shared axes, one per procedure, each with mean training MSE dashed and mean validation MSE solid${showFolds ? ', and the five individual fold values as small marks' : ''}. ${order.map(key => `${series[key].label}: training ${series[key].trainingMeans.map(value => value.toFixed(4)).join(', ')}; validation ${series[key].validationMeans.map(value => value.toFixed(4)).join(', ')}`).join('. ')}.`}
    height={(W, fs) => {
      const columns = (W - 20) / 2 >= Math.max(300, textWidth('regression tree, 20 items per leaf', fs) + 10) ? 2 : 1;
      const panelW = columns === 2 ? (W - 20) / 2 : W;
      const plotH = Math.max(150, Math.min(210, panelW * 0.55));
      return (4 / columns) * (2 * fs + 6 + plotH + 2 * fs + 30);
    }}>
    {({ width: W, fs }) => {
      const columns = (W - 20) / 2 >= Math.max(300, textWidth('regression tree, 20 items per leaf', fs) + 10) ? 2 : 1;
      const panelW = columns === 2 ? (W - 20) / 2 : W;
      const plotH = Math.max(150, Math.min(210, panelW * 0.55));
      const panelH = 2 * fs + 6 + plotH + 2 * fs + 30;
      const padL = textWidth(String(errorRange[1]), fs) + 14;
      return order.map((key, index) => {
        const record = series[key];
        const ox = columns === 2 ? (index % 2) * (panelW + 20) : 0;
        const oy = (columns === 2 ? Math.floor(index / 2) : index) * panelH;
        const box = { left: ox + padL, right: ox + panelW - 12, top: oy + 2 * fs + 6, bottom: oy + 2 * fs + 6 + plotH };
        const { x, y } = scales({ ...box, domain: sizeDomain, range: errorRange });
        const colour = procedureInk[key];
        return <g key={key}>
          <Label x={ox + 2} y={oy + fs} fill={colour}>{record.label}</Label>
          <line stroke={ink.muted} strokeWidth="1.4" strokeDasharray="2 4" x1={box.left} x2={box.right} y1={y(baselineMean)} y2={y(baselineMean)} />
          {showFolds && record.validation.flatMap(entry => entry.folds.map((value, f) => (
            <circle key={`v${entry.size}-${f}`} cx={x(entry.size) + (f - 2) * 2.2} cy={y(value)} r="2" fill={colour} fillOpacity="0.55" />)))}
          {showFolds && record.training.flatMap(entry => entry.folds.map((value, f) => (
            <rect key={`t${entry.size}-${f}`} x={x(entry.size) + (f - 2) * 2.2 - 1.6} y={y(value) - 1.6} width="3.2" height="3.2" fill={colour} fillOpacity="0.55" />)))}
          <polyline fill="none" stroke={colour} strokeWidth="2" strokeDasharray="5 4"
            points={points(record.sizes.map((size, i) => [size, record.trainingMeans[i]]), x, y)} />
          <polyline fill="none" stroke={colour} strokeWidth="2.4"
            points={points(record.sizes.map((size, i) => [size, record.validationMeans[i]]), x, y)} />
          {record.sizes.map((size, i) => <g key={size}>
            <rect x={x(size) - 3.5} y={y(record.trainingMeans[i]) - 3.5} width="7" height="7" fill={colour} />
            <circle cx={x(size)} cy={y(record.validationMeans[i])} r="3.8" fill={colour} />
          </g>)}
          <Axes box={box} sx={x} sy={y} xTicks={[60, 480, 900]} yTicks={errorTicks} fs={fs} width={W}
            formatX={value => String(value)} formatY={value => String(value)} />
        </g>;
      });
    }}
  </Canvas>;
}

/** Measured learning curves, and a crossover. */
export function LearningCurveFigure() {
  const [showFolds, setShowFolds] = useState(true);
  const baselineMean = series.mean.validationMeans.at(-1);
  const crossing = firstCrossing(series.tree_leaf1, series.ridge);
  const restriction = restrictionEffect(series.tree_leaf20, series.tree_leaf1);
  return <><figure className="bv-figure">
    <CurvesOverview />
    <Key items={order.map(key => ({ name: series[key].label, colour: procedureInk[key], dash: procedureDash[key] }))} />
    <p className="bv-figure-note">
      At {trainSizes[0]} fitted rows the unrestricted tree is worse than Ridge
      ({series.tree_leaf1.validationMeans[0].toFixed(2)} against {series.ridge.validationMeans[0].toFixed(2)}); at
      {' '}{trainSizes.at(-1)} it is much better ({series.tree_leaf1.validationMeans.at(-1).toFixed(2)} against
      {' '}{series.ridge.validationMeans.at(-1).toFixed(2)}). The segments between fitted sizes are joins, not
      measurements: {crossing} is the first <em>inspected</em> size at which the tree&rsquo;s mean is lower; at
      {' '}{trainSizes[1]} Ridge was still ahead.
    </p>
  </figure><figure className="bv-figure">
    <CurvePanels showFolds={showFolds} />
    <Key items={[
      { name: 'validation mean (round marks)', colour: ink.neutral },
      { name: 'training mean (square marks)', colour: ink.neutral, dash: '5 4' },
      { name: `baseline level ${baselineMean.toFixed(2)}`, colour: ink.muted, dash: '2 4' },
    ]} />
    <div className="bv-controls">
      <button type="button" aria-pressed={showFolds} onClick={() => setShowFolds(value => !value)}>
        {showFolds ? 'Hide the five fold values' : 'Show the five fold values'}
      </button>
    </div>
    <figcaption>
      <strong>Figure 4.</strong> Measured learning curves on the airfoil development pool: five fitted sizes, five
      folds and four prespecified procedures, sharing one vertical scale. The leaf-1 tree&rsquo;s training error is
      exactly zero at every size, so its dashed line lies on the axis. Requiring twenty items per leaf helps only at
      {' '}{restriction.helps.join(' and ')} fitted rows. The fold spread is descriptive, not a confidence band: the
      folds share training rows.
    </figcaption>
    <Table caption="Mean training MSE in squared decibels, the dashed line in each panel"
      headings={['fitted rows per fold', ...order.map(key => series[key].label)]}
      rows={trainSizes.map((size, index) => [String(size), ...order.map(key => series[key].trainingMeans[index].toFixed(4))])} />
    <Table caption="Every fold value, in squared decibels"
      headings={['procedure', 'fitted rows', 'training folds', 'training mean', 'validation folds', 'validation mean']}
      rows={order.flatMap(key => series[key].sizes.map((size, index) => [
        series[key].label, String(size),
        series[key].training[index].folds.map(value => value.toFixed(3)).join(', '),
        series[key].trainingMeans[index].toFixed(4),
        series[key].validation[index].folds.map(value => value.toFixed(3)).join(', '),
        series[key].validationMeans[index].toFixed(4),
      ]))} />
  </figure></>;
}

/* ------------------------------------------------------- §5 · F5 axes */

const leafSeries = validationCurveSeries(validationCurveRecord);
const trace = trajectorySeries(boostingTrajectory);

function LeafCurve() {
  return <Canvas maxWidth={760}
    label={`Mean squared error against minimum leaf size on an evenly spaced categorical axis with the settings ${leafSeries.settings.join(', ')}. Validation means are ${leafSeries.validationMeans.map(value => value.toFixed(4)).join(', ')} and training means are ${leafSeries.trainingMeans.map(value => value.toFixed(4)).join(', ')}. Both rise as the restriction tightens; the lowest validation value is at ${leafSeries.bestSetting}.`}
    height={(W, fs) => Math.max(190, Math.min(280, W * 0.45)) + 5 * fs + 20}>
    {({ width: W, height: H, fs }) => {
      const padL = textWidth('25', fs) + 14;
      const box = { left: padL, right: W - 14, top: 1.2 * fs, bottom: H - 2.7 * fs - 22 };
      const { x, y } = scales({ ...box, domain: [-0.4, leafSeries.settings.length - 0.6], range: [0, 25] });
      return <>
        <polyline fill="none" stroke={ink.outcome} strokeWidth="2" strokeDasharray="5 4"
          points={points(leafSeries.trainingMeans.map((value, index) => [index, value]), x, y)} />
        <polyline fill="none" stroke={ink.outcome} strokeWidth="2.4"
          points={points(leafSeries.validationMeans.map((value, index) => [index, value]), x, y)} />
        {leafSeries.settings.map((setting, index) => <g key={setting}>
          <rect x={x(index) - 3.5} y={y(leafSeries.trainingMeans[index]) - 3.5} width="7" height="7" fill={ink.outcome} />
          <circle cx={x(index)} cy={y(leafSeries.validationMeans[index])} r="3.8" fill={ink.outcome} />
        </g>)}
        <Axes box={box} sx={x} sy={y} xTicks={leafSeries.settings.map((_, index) => index)} yTicks={[0, 10, 20]} fs={fs} width={W}
          formatX={value => String(leafSeries.settings[Math.round(value)])} formatY={value => String(value)} xTitle="minimum leaf size" />
      </>;
    }}
  </Canvas>;
}

function TrajectoryCurve({ inspected }) {
  return <Canvas maxWidth={760}
    label={`Mean squared error against boosting round from 1 to ${trace.lastRound}, for the fitted rows and for the separate monitoring rows. Round 1 gives ${trace.train[0].toFixed(4)} and ${trace.monitor[0].toFixed(4)}; round ${trace.lastRound} gives ${trace.train.at(-1).toFixed(4)} and ${trace.monitor.at(-1).toFixed(4)}. The lowest monitoring value over all ${trace.lastRound} rounds is ${trace.bestMonitor.toFixed(4)} at round ${trace.bestRound}. Round ${inspected} is marked.`}
    height={(W, fs) => Math.max(190, Math.min(280, W * 0.45)) + 6 * fs + 20}>
    {({ width: W, height: H, fs }) => {
      const padL = textWidth('50', fs) + 14;
      const box = { left: padL, right: W - 14, top: 2.4 * fs, bottom: H - 2.7 * fs - 22 };
      const { x, y } = scales({ ...box, domain: [1, trace.lastRound], range: [0, 50] });
      const note = `lowest observed: round ${trace.bestRound}`;
      return <>
        <Label x={clampX(x(trace.bestRound), textWidth(note, fs), W, 'end')} y={1.2 * fs} anchor="end" fill={ink.cyan}>{note}</Label>
        <line stroke={ink.focus} strokeWidth="1.6" strokeDasharray="3 3" x1={x(inspected)} x2={x(inspected)} y1={box.top} y2={box.bottom} />
        <polyline fill="none" stroke={ink.cyan} strokeWidth="2" strokeDasharray="5 4"
          points={points(trace.rounds.map((number, index) => [number, trace.train[index]]), x, y)} />
        <polyline fill="none" stroke={ink.cyan} strokeWidth="2.4"
          points={points(trace.rounds.map((number, index) => [number, trace.monitor[index]]), x, y)} />
        <circle cx={x(trace.bestRound)} cy={y(trace.bestMonitor)} r="7" fill="none" stroke={ink.cyan} strokeWidth="1.6" />
        <circle cx={x(inspected)} cy={y(trace.monitor[inspected - 1])} r="4.5" fill={ink.focus} />
        <rect x={x(inspected) - 4} y={y(trace.train[inspected - 1]) - 4} width="8" height="8" fill={ink.focus} />
        <Axes box={box} sx={x} sy={y} xTicks={[1, 30, 60, 90, 120]} yTicks={[0, 25, 50]} fs={fs} width={W}
          formatX={value => String(value)} formatY={value => String(value)} xTitle="boosting round" />
      </>;
    }}
  </Canvas>;
}

/** Restriction and training time have different axes. */
export function AxesFigure() {
  const [inspected, setInspected] = useState(trace.bestRound);
  const rising = trace.risingRounds[6];
  return <><figure className="bv-figure">
    <p className="bv-panel-title">Validation curve: minimum leaf size, {validationCurveRecord.fitRowsPerFold} fitted rows per fold</p>
    <LeafCurve />
    <Key items={[
      { name: 'validation mean', colour: ink.outcome },
      { name: 'training mean', colour: ink.outcome, dash: '5 4' },
    ]} />
    <p className="bv-figure-note">
      {leafSeries.restrictionImproves
        ? 'Some restricted setting improves on the unrestricted one here.'
        : `No inspected restriction improves the score: the best of the six is the least restricted, ${leafSeries.bestSetting}.`}
      {' '}The six settings are a chosen grid, so they are spaced evenly rather than on a measured scale.
    </p>
  </figure><figure className="bv-figure">
    <p className="bv-panel-title">Training trajectory: one boosting fit on a {boostingTrajectory.fitRows}/{boostingTrajectory.monitorRows} split</p>
    <TrajectoryCurve inspected={inspected} />
    <Key items={[
      { name: 'monitoring MSE', colour: ink.cyan },
      { name: 'training MSE', colour: ink.cyan, dash: '5 4' },
      { name: 'inspected round', colour: ink.focus, dash: '3 3' },
    ]} />
    <div className="bv-controls">
      <label className="bv-field">
        <span>Inspect one round</span>
        <select value={inspected} onChange={event => setInspected(Number(event.target.value))}>
          {trace.rounds.map(number => <option key={number} value={number}>round {number}</option>)}
        </select>
      </label>
    </div>
    <p className="bv-readout" aria-live="polite">
      Round {inspected}: training MSE {trace.train[inspected - 1].toFixed(4)}, monitoring MSE
      {' '}{trace.monitor[inspected - 1].toFixed(4)}, a gap of
      {' '}{(trace.monitor[inspected - 1] - trace.train[inspected - 1]).toFixed(4)}.
      {inspected === trace.bestRound && ' This is the lowest monitoring value over all rounds, and it is the last one.'}
    </p>
    <figcaption>
      <strong>Figure 5.</strong> Two different horizontal axes, each with its own split: the validation curve reuses
      the five development folds; the trajectory uses a separate {boostingTrajectory.fitRows}/{boostingTrajectory.monitorRows}
      {' '}split of the same pool. Neither is a learning curve, and their numbers are not a ranking against each other.
      The monitoring trace rises at {trace.risingRounds.length} single rounds, by at most {trace.largestRise.toFixed(4)},
      far too little to see at this scale; rounds {rising - 1} and {rising} show one ({trace.monitor[rising - 2].toFixed(4)} then
      {' '}{trace.monitor[rising - 1].toFixed(4)}). That is not a sustained climb.
    </figcaption>
    <Table caption={`Validation curve: mean squared error by minimum leaf size, five folds of ${validationCurveRecord.fitRowsPerFold} fitted rows`}
      headings={['minimum leaf size', 'training mean', 'validation mean']}
      rows={leafSeries.settings.map((setting, index) => [
        String(setting), leafSeries.trainingMeans[index].toFixed(4), leafSeries.validationMeans[index].toFixed(4),
      ])} />
    <Table caption={`Boosting trajectory: the rounds the program prints, out of ${trace.lastRound}`}
      headings={['round', 'training MSE', 'monitoring MSE']}
      rows={printedRounds.map(number => [
        String(number), trace.train[number - 1].toFixed(4), trace.monitor[number - 1].toFixed(4),
      ])} />
  </figure></>;
}

/* ------------------------------------------------------- §7 · F6 */

const optimism = fixedDesignOptimism(6, 2, fixtures.optimismNoiseVariance);
const design = optimismDesign();
const hat = projectionSmoother(design);
const correctMean = fixtures.optimismInputs.map(value => 1 + 2 * value);
const curvedMean = fixtures.optimismInputs.map(value => 1 + 2 * value + value * value);
const correctAccount = smootherOptimism(hat.matrix, correctMean, fixtures.optimismNoiseVariance);
const curvedAccount = smootherOptimism(hat.matrix, curvedMean, fixtures.optimismNoiseVariance);

function Lanes() {
  const lanes = [
    { heading: 'same outcomes', noise: 'noise ε in y', error: 'error (I − H)ε', value: optimism.trainingMse, colour: ink.cyan },
    { heading: 'fresh outcomes', noise: 'noise ε′ in y′', error: 'error ε′ − Hε', value: optimism.newOutcomeMse, colour: ink.outcome },
  ];
  const boxText = ['X: fixed, shared', 'noise ε′ in y′', 'error ε′ − Hε'];
  return <Canvas maxWidth={640}
    label={`Two lanes with the same fixed design X. In the first, the training noise ε enters the outcomes, the fit produces Hy and the residual is (I − H)ε, giving expected training MSE ${optimism.trainingMse.toFixed(4)}. In the second, independent noise ε′ enters fresh outcomes at the same inputs while the prediction still depends on ε, so the error is ε′ − Hε and the expected MSE is ${optimism.newOutcomeMse.toFixed(4)}.`}
    height={(W, fs) => {
      const boxW = Math.max(...boxText.map(text => textWidth(text, fs))) + 20;
      const columns = W >= 2 * boxW + 24 ? 2 : 1;
      return (columns === 2 ? 1 : 2) * (1.4 * fs + 6 + 3 * (1.8 * fs + 22) + 1.4 * fs + 14);
    }}>
    {({ width: W, fs }) => {
      const boxW = Math.max(...boxText.map(text => textWidth(text, fs))) + 20;
      const columns = W >= 2 * boxW + 24 ? 2 : 1;
      const colW = columns === 2 ? (W - 24) / 2 : W;
      const laneH = 1.4 * fs + 6 + 3 * (1.8 * fs + 22) + 1.4 * fs + 14;
      return lanes.map((lane, index) => {
        const ox = columns === 2 ? index * (colW + 24) : 0;
        const oy = columns === 2 ? 0 : index * laneH;
        const bw = Math.min(colW - 2, boxW + 40);
        const boxes = ['X: fixed, shared', lane.noise, lane.error];
        const boxY = k => oy + 1.4 * fs + 6 + k * (1.8 * fs + 22);
        return <g key={lane.heading}>
          <Label x={ox + 2} y={oy + fs} fill={lane.colour}>{lane.heading}</Label>
          {boxes.map((text, k) => <g key={k}>
            <rect className={k === 0 ? 'bv-lane is-focus' : 'bv-lane'} x={ox + 1} y={boxY(k)} width={bw} height={1.8 * fs} />
            <Label x={ox + 10} y={boxY(k) + 0.9 * fs + 0.35 * fs}>{text}</Label>
            {k < 2 && <g>
              <line stroke={ink.neutral} strokeWidth="1.6" x1={ox + 24} x2={ox + 24} y1={boxY(k) + 1.8 * fs} y2={boxY(k + 1) - 6} />
              <path d={`M${ox + 24},${boxY(k + 1)} L${ox + 19},${boxY(k + 1) - 7} L${ox + 29},${boxY(k + 1) - 7} Z`} fill={ink.neutral} />
            </g>}
          </g>)}
          <Label x={ox + 2} y={boxY(2) + 1.8 * fs + 1.2 * fs + 4} fill={lane.colour}>MSE {lane.value.toFixed(4)}</Label>
        </g>;
      });
    }}
  </Canvas>;
}

function OptimismBars() {
  const bars = [
    { name: 'training MSE', value: optimism.trainingMse, colour: ink.cyan },
    { name: 'fresh-outcome MSE', value: optimism.newOutcomeMse, colour: ink.outcome },
    { name: 'prediction variance', value: optimism.predictionVariance, colour: termInk.variance },
  ];
  return <Canvas maxWidth={640}
    label={`Three bars on one shared scale: expected training MSE ${optimism.trainingMse.toFixed(4)}, expected fresh-outcome MSE at the same inputs ${optimism.newOutcomeMse.toFixed(4)}, and average fitted-prediction variance ${optimism.predictionVariance.toFixed(4)}. The gap between the first two is ${optimism.gap.toFixed(4)}, exactly twice the third.`}
    height={(W, fs) => 3 * (2.6 * fs + 6) + 3.4 * fs + 10}>
    {({ width: W, fs }) => {
      const valueW = textWidth('5.3333', fs) + 12;
      const scale = (W - valueW - 6) / optimism.newOutcomeMse;
      const rowY = i => fs + i * (2.6 * fs + 6);
      const gapY = rowY(3) + 0.4 * fs;
      const gapText = `gap ${optimism.gap.toFixed(4)} = 2 × variance`;
      return <>
        {bars.map((bar, i) => <g key={bar.name}>
          <Label x={2} y={rowY(i)} fill={bar.colour}>{bar.name}</Label>
          <rect x={2} y={rowY(i) + 0.5 * fs} width={bar.value * scale} height={1.1 * fs} fill={bar.colour} />
          <Label x={bar.value * scale + 10} y={rowY(i) + 1.4 * fs}>{bar.value.toFixed(4)}</Label>
        </g>)}
        <line className="bv-bracket" x1={2 + optimism.trainingMse * scale} x2={2 + optimism.newOutcomeMse * scale} y1={gapY} y2={gapY} />
        <line className="bv-bracket" x1={2 + optimism.trainingMse * scale} x2={2 + optimism.trainingMse * scale} y1={gapY - 5} y2={gapY + 5} />
        <line className="bv-bracket" x1={2 + optimism.newOutcomeMse * scale} x2={2 + optimism.newOutcomeMse * scale} y1={gapY - 5} y2={gapY + 5} />
        <Label x={clampX(W - 2, textWidth(gapText, fs), W, 'end')} y={gapY + 1.6 * fs} anchor="end">{gapText}</Label>
      </>;
    }}
  </Canvas>;
}

function Projection() {
  return <Canvas maxWidth={520}
    label="A qualitative sketch. A horizontal line represents the column space of X. The observed outcome vector y rises above it; the fitted vector Hy is its foot on the line, and the residual (I − H)y joins them at a right angle, marked with a small square."
    height={(W, fs) => 8 * fs + 40}>
    {({ width: W, height: H, fs }) => {
      const baseY = H - 2 * fs - 10;
      const footX = Math.min(W - textWidth('(I − H)y', fs) - 24, 0.6 * W);
      const topY = 1.4 * fs;
      const originX = 0.1 * W;
      return <>
        <line className="bv-axis" x1={4} x2={W - 4} y1={baseY} y2={baseY} />
        <Label x={4} y={baseY + 1.4 * fs}>column space of X, p = {optimism.p}</Label>
        <line stroke={ink.neutral} strokeWidth="1.8" x1={originX} y1={baseY} x2={footX} y2={topY} />
        <line stroke={ink.outcome} strokeWidth="2" strokeDasharray="5 3" x1={footX} y1={topY} x2={footX} y2={baseY} />
        <rect x={footX - 10} y={baseY - 10} width="10" height="10" fill="none" stroke={ink.axis} strokeWidth="1.2" />
        <circle cx={footX} cy={topY} r="5" fill={ink.truth} />
        <circle cx={footX} cy={baseY} r="5" fill={ink.average} />
        <Label x={footX + 10} y={topY + 0.35 * fs} fill={ink.truth}>y</Label>
        <Label x={footX + 10} y={baseY - 8} fill={ink.average}>ŷ = Hy</Label>
        <Label x={footX + 10} y={(topY + baseY) / 2 + 0.35 * fs} fill={ink.outcome}>(I − H)y</Label>
      </>;
    }}
  </Canvas>;
}

/** Same inputs, new outcomes. */
export function SameInputsFigure() {
  const locations = [0, 1.5, 2.5, 4].map(value => ({
    value, ...newLocationRisk(design, [1, value], fixtures.optimismNoiseVariance),
    inDesign: fixtures.optimismInputs.includes(value),
  }));
  return <figure className="bv-figure">
    <Lanes />
    <OptimismBars />
    <figcaption>
      <strong>Figure 6.</strong> The design X is the same in both lanes; only the outcomes differ. Scored against the
      noise it was fitted to, the fit looks better than it is: σ²(1 − p/n) against σ²(1 + p/n). Every number is exact
      for n = {optimism.n}, p = {optimism.p} and σ² = {optimism.noiseVariance}.
    </figcaption>
    <Projection />
    <p className="bv-figure-note">
      A qualitative sketch, not a plotted dataset. H projects the outcomes onto the space the fit can reach, so the
      residual is what is left at a right angle to it. That projection has rank {hat.rank}, which is why the expected
      training error loses exactly p/n of the noise.
    </p>
    <Table caption="For a fixed linear smoother ŷ = Sy the fresh-minus-training difference is 2σ²tr(S)/n. Least squares is S = H, where tr(H) = p; the approximation term is zero because this mean lies in the column space."
      headings={['quantity', 'value']}
      rows={[
        ['trace of S = H', round(correctAccount.trace, 6)],
        ['trace of SᵀS', round(correctAccount.traceSquared, 6)],
        ['approximation ‖(I − S)f‖²/n', fixed(correctAccount.approximation, 6)],
        ['training error', round(correctAccount.training, 6)],
        ['fresh-outcome error', round(correctAccount.fresh, 6)],
        ['their difference', round(correctAccount.difference, 6)],
        ['2σ²tr(S)/n', round(correctAccount.expectedDifference, 6)],
      ]} />
    <p className="bv-figure-note">
      If the truth instead carries a curvature term this design cannot represent, the approximation term becomes
      {' '}{curvedAccount.approximation.toFixed(4)} and <em>both</em> errors gain it ({curvedAccount.training.toFixed(4)} and
      {' '}{curvedAccount.fresh.toFixed(4)}) while the gap stays {curvedAccount.difference.toFixed(4)}.
    </p>
    <Table caption={`An input outside the training rows has its own variance. The training inputs are ${fixtures.optimismInputs.map(value => round(value, 2)).join(', ')} with an intercept; averaged over them, prediction variance is pσ²/n = ${optimism.predictionVariance.toFixed(4)}.`}
      headings={['input x⋆', 'a training input?', 'leverage x⋆ᵀ(XᵀX)⁻¹x⋆', 'prediction variance', 'expected squared error']}
      rows={locations.map(entry => [
        round(entry.value, 2), entry.inDesign ? 'yes' : 'no',
        round(entry.leverage, 4), round(entry.predictionVariance, 4), round(entry.expectedSquaredError, 4),
      ])} />
  </figure>;
}

/* ------------------------------------------------------- §8 · F7 */

const lossEta = 0.8;
const lossRates = [0, 0.25, 0.75, 1];

function ZeroOnePlot() {
  return <Canvas maxWidth={640}
    label={`Expected zero-one error against the probability q that a procedure predicts class 1, at η = ${lossEta}. It falls in a straight line through ${lossRates.map(rate => `${thresholdedErrorAt(lossEta, rate).toFixed(2)} at q = ${rate}`).join(', ')}.`}
    height={(W, fs) => Math.max(200, Math.min(300, W * 0.55)) + 4 * fs + 20}>
    {({ width: W, height: H, fs }) => {
      const padL = textWidth('0.5', fs) + 14;
      const box = { left: padL, right: W - 16, top: 2.6 * fs, bottom: H - 2.7 * fs - 22 };
      const { x, y } = scales({ ...box, domain: [0, 1], range: [0, 1] });
      return <>
        <line stroke={ink.outcome} strokeWidth="2.4" x1={x(0)} y1={y(thresholdedErrorAt(lossEta, 0))} x2={x(1)} y2={y(thresholdedErrorAt(lossEta, 1))} />
        {lossRates.map(rate => {
          const value = thresholdedErrorAt(lossEta, rate);
          const last = rate === 1;
          return <g key={rate}>
            <circle cx={x(rate)} cy={y(value)} r="4.5" fill={ink.outcome} />
            <Label x={last ? x(rate) - 10 : x(rate) + 10} y={last ? y(value) + fs + 8 : y(value) - 10} anchor={last ? 'end' : 'start'}>{value.toFixed(2)}</Label>
          </g>;
        })}
        <Axes box={box} sx={x} sy={y} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.5, 1]} fs={fs} width={W}
          xTitle="q, the class-1 rate" yTitle="zero-one error" />
      </>;
    }}
  </Canvas>;
}

/** Loss-specific behaviour: an exact identity beside a direct decision count. */
export function LossFigure() {
  const brierA = brierDecomposition(fixtures.brierA.eta, fixtures.brierA.probabilities);
  const brierB = brierDecomposition(fixtures.brierB.eta, fixtures.brierB.probabilities);
  const zeroOneA = thresholdedError(fixtures.brierA.eta, fixtures.brierA.probabilities).error;
  const zeroOneB = thresholdedError(fixtures.brierB.eta, fixtures.brierB.probabilities).error;
  const averaging = averageVariance(fixtures.averaging.v, fixtures.averaging.rho, fixtures.averaging.B);
  return <figure className="bv-figure">
    <Table caption={`At one input with P(Y = 1) = ${fixtures.brierA.eta}: procedure A always outputs ${fixtures.brierA.probabilities[0]}; B outputs ${fixtures.brierB.probabilities.join(' or ')} with equal chance across training datasets. Threshold 0.5.`}
      headings={['procedure', 'mean p̂', 'squared bias', 'variance', 'noise η(1 − η)', 'Brier loss', 'zero-one error']}
      rows={[
        [`A: always ${fixtures.brierA.probabilities[0]}`, round(brierA.averageProbability, 4), round(brierA.squaredBias, 4),
          round(brierA.variance, 4), round(brierA.noise, 4), round(brierA.total, 4), round(zeroOneA, 4)],
        [`B: ${fixtures.brierB.probabilities.join(' or ')}`, round(brierB.averageProbability, 4), round(brierB.squaredBias, 4),
          round(brierB.variance, 4), round(brierB.noise, 4), round(brierB.total, 4), round(zeroOneB, 4)],
      ]} />
    <ZeroOnePlot />
    <figcaption>
      <strong>Figure 7.</strong> At η = {lossEta} the expected zero-one error is {lossEta} − {(2 * lossEta - 1).toFixed(1)}q, a
      straight line. Moving q from 0 to 0.25 lowers it from {thresholdedErrorAt(lossEta, 0).toFixed(2)} to
      {' '}{thresholdedErrorAt(lossEta, 0.25).toFixed(2)}; moving from 1 to 0.75 raises it from
      {' '}{thresholdedErrorAt(lossEta, 1).toFixed(2)} to {thresholdedErrorAt(lossEta, 0.75).toFixed(2)}. The same added
      variation helps or hurts depending on which decisions it replaces.
    </figcaption>
    <Table caption={`Averaging B predictors with equal variance v = ${averaging.v} and pairwise correlation ρ = ${averaging.rho}: the average has variance v(ρ + (1 − ρ)/B)`}
      headings={['quantity', 'value']}
      rows={[
        ['B individual variances', round(averaging.individualTerms, 4)],
        ['B(B − 1) pair covariances', round(averaging.pairTerms, 4)],
        [`variance of the average, B = ${averaging.B}`, round(averaging.variance, 4)],
        ['if they were independent, v/B', round(averaging.independentVariance, 4)],
        ['if they were perfectly correlated', round(averaging.perfectlyCorrelated, 4)],
      ]} />
  </figure>;
}

/* ------------------------------------------------------- §9 · F8 */

const ddBreak = [0.99, 1.01];
const ddBelow = doubleDescentBranch(0.1, ddBreak[0], 160);
const ddAbove = doubleDescentBranch(ddBreak[1], 3, 160);
const ddRange = [0.03, 6];

function RiskLog() {
  return <Canvas maxWidth={760}
    label={`Expected fresh-target MSE against γ = n/p from 0.1 to 3 on a logarithmic vertical axis from 0.03 to 6, drawn as two separate branches. Below γ = 1 it falls from ${doubleDescentRisk(0.1).riskApprox.toFixed(2)} to about ${doubleDescentRisk(0.8).riskApprox.toFixed(2)} near γ = 0.8, then climbs steeply. Above γ = 1 it falls back to ${doubleDescentRisk(3).riskApprox.toFixed(2)} at γ = 3. γ = 1 is a singular boundary where the approximation is undefined. A dotted line marks the noise floor ${doubleDescentNoise}.`}
    height={(W, fs) => Math.max(220, Math.min(320, W * 0.55)) + 5 * fs + 20}>
    {({ width: W, height: H, fs }) => {
      const padL = textWidth('0.04', fs) + 14;
      const box = { left: padL, right: W - 16, top: 2.4 * fs, bottom: H - 2.7 * fs - 22 };
      const { x, y } = scales({ ...box, domain: [0.1, 3], range: ddRange, logY: true });
      const line = branch => points(branch.map(point => [point.ratio, Math.min(point.riskApprox, ddRange[1])]), x, y);
      const boundary = 'γ = 1: undefined';
      return <>
        <line stroke={ink.muted} strokeWidth="1.6" strokeDasharray="2 4" x1={box.left} x2={box.right} y1={y(doubleDescentNoise)} y2={y(doubleDescentNoise)} />
        <polyline fill="none" stroke={ink.outcome} strokeWidth="2.4" points={line(ddBelow)} />
        <polyline fill="none" stroke={ink.outcome} strokeWidth="2.4" points={line(ddAbove)} />
        <line stroke={ink.focus} strokeWidth="1.6" strokeDasharray="3 3" x1={x(1)} x2={x(1)} y1={box.top + 10} y2={box.bottom} />
        <path d={`M${x(1)},${box.top} L${x(1) - 5},${box.top + 10} L${x(1) + 5},${box.top + 10} Z`} fill={ink.focus} />
        <Label x={clampX(x(1), textWidth(boundary, fs), W)} y={fs + 4} anchor="middle" fill={ink.focus}>{boundary}</Label>
        {fixtures.doubleDescentRatios.filter(ratio => ratio !== 0.99 && ratio !== 1.01).map(ratio => (
          <circle key={ratio} cx={x(ratio)} cy={y(doubleDescentRisk(ratio).riskApprox)} r="3.8" fill={ink.outcome} />))}
        <Axes box={box} sx={x} sy={y} xTicks={[0.1, 0.5, 1, 1.5, 2, 2.5, 3]} yTicks={[0.04, 0.1, 0.4, 1, 4]} fs={fs} width={W}
          formatX={value => String(Number(value.toFixed(2)))} formatY={value => String(value)} xTitle="γ = n/p" />
      </>;
    }}
  </Canvas>;
}

function RiskInset() {
  const inset = doubleDescentBranch(0.1, 0.95, 120);
  const marked = [[0.1, 'down'], [0.5, 'down'], [0.8, 'min'], [0.9, 'up']];
  return <Canvas maxWidth={640}
    label={`The lower branch on a linear vertical axis from 0 to 1, over γ from 0.1 to 0.95. It falls from ${doubleDescentRisk(0.1).riskApprox.toFixed(2)} to about ${doubleDescentRisk(0.8).riskApprox.toFixed(2)} near γ = 0.8, then rises to ${doubleDescentRisk(0.9).riskApprox.toFixed(2)} at γ = 0.9.`}
    height={(W, fs) => Math.max(190, Math.min(280, W * 0.5)) + 4 * fs + 20}>
    {({ width: W, height: H, fs }) => {
      const padL = textWidth('0.5', fs) + 14;
      const box = { left: padL, right: W - 16, top: 1.6 * fs, bottom: H - 2.7 * fs - 22 };
      const { x, y } = scales({ ...box, domain: [0.1, 0.95], range: [0, 1] });
      return <>
        <line stroke={ink.muted} strokeWidth="1.6" strokeDasharray="2 4" x1={box.left} x2={box.right} y1={y(doubleDescentNoise)} y2={y(doubleDescentNoise)} />
        <polyline fill="none" stroke={ink.outcome} strokeWidth="2.4" points={points(inset.map(point => [point.ratio, Math.min(point.riskApprox, 1)]), x, y)} />
        {marked.map(([ratio, shape]) => {
          const value = doubleDescentRisk(ratio).riskApprox;
          const anchor = shape === 'down' ? 'start' : shape === 'up' ? 'end' : 'middle';
          const dx = shape === 'down' ? 9 : shape === 'up' ? -9 : 0;
          const dy = shape === 'min' ? fs + 12 : -12;
          return <g key={ratio}>
            <circle cx={x(ratio)} cy={y(value)} r="4" fill={ink.outcome} />
            <Label x={x(ratio) + dx} y={y(value) + dy} anchor={anchor}>{value.toFixed(2)}</Label>
          </g>;
        })}
        <Axes box={box} sx={x} sy={y} xTicks={[0.1, 0.3, 0.5, 0.7, 0.9]} yTicks={[0, 0.5, 1]} fs={fs} width={W}
          formatX={value => String(Number(value.toFixed(2)))} formatY={value => String(value)} xTitle="γ = n/p" />
      </>;
    }}
  </Canvas>;
}

/** Theoretical double descent. */
export function DoubleDescentFigure() {
  const table = fixtures.doubleDescentRatios.map(ratio => ({ ratio, ...doubleDescentRisk(ratio) }));
  return <figure className="bv-figure">
    <RiskLog />
    <Key items={[
      { name: 'expected fresh-target MSE', colour: ink.outcome },
      { name: `noise floor ${doubleDescentNoise}`, colour: ink.muted, dash: '2 4' },
      { name: 'γ = 1, where the formula is undefined', colour: ink.focus, dash: '3 3' },
    ]} />
    <p className="bv-figure-note">
      The vertical axis is logarithmic, which keeps the peak and both low branches readable together. Each branch is
      drawn out to the last ratio the table gives on its side, γ = {ddBreak[0]} and {ddBreak[1]}, and stops there,
      still climbing. Exactly one point is missing, γ = 1, where the approximation grows without bound from either side:
      it is {doubleDescentRisk(0.999).riskApprox.toFixed(2)} at γ = 0.999 and {doubleDescentRisk(1.001).riskApprox.toFixed(2)} at γ = 1.001.
    </p>
    <RiskInset />
    <figcaption>
      <strong>Figure 8.</strong> Asymptotic values for the minimum-norm ridgeless fit with isotropic Gaussian inputs,
      signal norm {doubleDescentSignalNorm} and target-noise variance {doubleDescentNoise}; the lower panel repeats the
      branch below the boundary on a linear axis. Adding rows helps down to about γ = 0.8, then hurts as the boundary
      approaches. These are not measurements or finite simulations, and no neural network appears in them.
    </figcaption>
    <Table caption="The stated ratios, from the piecewise expression plus the target noise"
      headings={['γ = n/p', 'squared bias', 'variance term', 'excess risk', 'fresh-target MSE']}
      rows={table.map(entry => [
        fixed(entry.ratio, 2), round(entry.biasSquared, 4), round(entry.varianceApprox, 4),
        round(entry.excess, 4), fixed(entry.riskApprox, 4),
      ])} />
  </figure>;
}
