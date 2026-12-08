import { useState } from 'react';
import {
  Canvas, Key, KindTag, Label, ReliabilityPlot, SelectField, Table, XAxis, YAxis, clampX, clusterLabels, fixed, ink,
  linear, round, short, textWidth,
} from './CalibrationShared.jsx';
import {
  classSets, conditioningFork, conformalThreshold, cqrInterval, fitPav, fixtures, mosaicMarginal,
  orderStatisticCoverageMean, reliabilityFromRecord, resolutionComparison,
} from '../../data/calibration-models.js';
import { calibrationData } from '../../data/calibration-data.js';
import { PavDrawing } from './CalibrationLabs.jsx';

/* Inline figures for the Calibration & Conformal Prediction lesson.
 *
 * Each figure draws from `calibration-models.js` or from the generated
 * `calibration-data.js`, never from a literal copied out of the prose.
 * Colour roles are declared in CalibrationShared.jsx. */

/** 1st, 2nd, 3rd, 4th, 11th, 21st, 73rd ... */
const ordinal = n => {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  return `${n}${!teen && { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'}`;
};
const classification = calibrationData.classification;
const regression = calibrationData.regression;

/* ------------------------------------- one forecast, two questions (§1) */

export function ConditioningForkFigure() {
  const fork = conditioningFork(fixtures.forecastGroups);
  const names = ['A', 'B'];
  const classOne = fork.classOnePoints.map((point, index) => ({ ...point, text: `${names[index]} ${short(point.y - point.x, 3).replace(/^\./, '+.')}` }));
  const confidence = fork.confidencePoints.map(point => ({ ...point, text: point.names.length > 1 ? 'A and B pooled' : point.names[0] }));
  return <figure className="cal-figure" data-calibration-figure="conditioning-fork">
    <div className="cal-pair">
      <div>
        <p className="cal-panel-title">Read as class 1</p>
        <ReliabilityPlot points={classOne} xTitle="forecast for class 1" yTitle="class-1 rate"
          label={`Class-1 reading: group A at forecast ${short(classOne[0].x)} with class-1 rate ${short(classOne[0].y)}, group B at ${short(classOne[1].x)} with ${short(classOne[1].y)}. Both points sit .1 above the dashed diagonal.`} />
      </div>
      <div>
        <p className="cal-panel-title">Read as top-class confidence</p>
        <ReliabilityPlot points={confidence} xTitle="confidence in the chosen class" yTitle="rate it was right"
          label={`Confidence reading: both groups have confidence ${short(confidence[0].x)}; group A is right ${short(fork.rows[0].correctness)} of the time and group B ${short(fork.rows[1].correctness)}, so the pooled point is ${short(confidence[0].y)}, exactly on the diagonal.`} />
      </div>
    </div>
    <figcaption>The same two equally common groups. Group A receives {short(fork.rows[0].forecast)} and group B{' '}
      {short(fork.rows[1].forecast)}; their class-1 rates are {short(fork.rows[0].positiveRate)} and{' '}
      {short(fork.rows[1].positiveRate)}. In the class-1 reading both points lie .1 above the diagonal. In the
      confidence reading A chooses class 0 and is right {short(fork.rows[0].correctness)} of the time, B chooses
      class 1 and is right {short(fork.rows[1].correctness)} of the time; both have confidence{' '}
      {short(fork.rows[0].confidence)}, so they pool into one point at {short(fork.meanCorrectness)}, on the
      diagonal.</figcaption>
  </figure>;
}

/* --------------------------- calibration can discard information (§1) */

export function ResolutionFigure() {
  const model = resolutionComparison(fixtures.resolution);
  const describe = `A probability axis from 0 to .4 with the quarantine threshold at ${short(model.decideThreshold)}. Line 1 has fault rate ${short(model.rows[0].rate)} and line 2 ${short(model.rows[1].rate)}; the coarse score gives both ${short(model.coarseForecast)}. Expected cost: coarse ${round(model.coarseCost)}, two rates ${round(model.fullCost)}. Expected Brier loss: coarse ${short(model.coarseBrier, 4)}, two rates ${short(model.fullBrier, 4)}.`;
  const lanes = [
    { value: model.rows[0].rate, text: `line 1, true rate ${short(model.rows[0].rate)}`, colour: ink.blue },
    { value: model.rows[1].rate, text: `line 2, true rate ${short(model.rows[1].rate)}`, colour: ink.rose },
    { value: model.coarseForecast, text: `one score for both, ${short(model.coarseForecast)}`, colour: ink.light },
  ];
  const laneH = fs => 2.9 * fs + 10;
  const groupH = fs => 2 * (1.9 * fs) + 1.6 * fs + 8;
  return <figure className="cal-figure">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => 1.6 * fs + 6 + lanes.length * laneH(fs) + 2.6 * fs + 16 + 2 * groupH(fs) + 8}>{({ width: W, fs }) => {
      const left = 10; const right = W - 12;
      const x = linear([0, 0.4], [left, right]);
      const thresholdX = x(model.decideThreshold);
      const laneTop = index => 1.6 * fs + 6 + index * laneH(fs);
      const axisY = laneTop(lanes.length) + 2;
      const barsTop = axisY + 2.6 * fs + 16;
      const groups = [
        { title: 'expected cost per item', values: [model.coarseCost, model.fullCost], format: value => round(value, 4) },
        { title: 'expected Brier loss', values: [model.coarseBrier, model.fullBrier], format: value => short(value, 4) },
      ];
      const barNames = ['one score', 'two rates'];
      const nameW = textWidth('two rates', fs) + 10;
      return <>
        <Label x={left} y={fs} fill={ink.focus}>amber tick: quarantine above {short(model.decideThreshold)}</Label>
        {lanes.map((lane, index) => {
          const top = laneTop(index);
          const laneY = top + 1.9 * fs + 4;
          return <g key={lane.text}>
            <Label x={left} y={top + fs} fill={lane.colour}>{lane.text}</Label>
            <line className="cal-guide" x1={left} x2={right} y1={laneY} y2={laneY} />
            <line stroke={ink.focus} strokeWidth="2" strokeDasharray="3 2" x1={thresholdX} x2={thresholdX} y1={laneY - 9} y2={laneY + 9} />
            <circle cx={x(lane.value)} cy={laneY} r="6" fill={lane.colour} stroke={ink.ground} strokeWidth="1.5" />
          </g>;
        })}
        <XAxis x={x} y={axisY} ticks={[0, 0.1, 0.2, 0.3, 0.4]} fs={fs} width={W} from={left} to={right} />
        <Label x={right} y={axisY + 2.3 * fs + 10} anchor="end">probability of a fault</Label>
        {groups.map((group, g) => {
          const top = barsTop + g * groupH(fs);
          const max = Math.max(...group.values);
          const scale = (right - left - nameW - textWidth('.1600', fs) - 8) / max;
          return <g key={group.title}>
            <Label x={left} y={top + fs}>{group.title}</Label>
            {group.values.map((value, index) => {
              const yRow = top + 1.6 * fs + 4 + index * 1.9 * fs;
              return <g key={index}>
                <Label x={left} y={yRow + 0.95 * fs}>{barNames[index]}</Label>
                <rect x={left + nameW} y={yRow + 0.2 * fs} width={value * scale} height={fs} fill={index === 0 ? ink.neutral : ink.blue} />
                <Label x={left + nameW + value * scale + 6} y={yRow + 0.95 * fs} fill={ink.light}>{group.format(value)}</Label>
              </g>;
            })}
          </g>;
        })}
      </>;
    }}</Canvas>
    <figcaption>The one score for both lines sits left of the amber tick, so it releases both; the two true rates
      fall on either side of it, so line 2 is quarantined. Each pair of bars has its own scale starting at zero,
      because a cost in units and a squared probability share no axis.</figcaption>
  </figure>;
}

/* ---------------------- a sigmoid and a pooled staircase on the same scores (§3) */

export function MapComparisonFigure() {
  const fit = fitPav(fixtures.pavScores, fixtures.pavLabels);
  const record = calibrationData.constructedRecord.sigmoid;
  const sigmoid = score => 1 / (1 + Math.exp(-(record.a * score + record.b)));
  const describe = `Eight scores from −3 to 4 with labels ${fixtures.pavLabels.join(', ')}: label-1 observations on a lane above the plot, label-0 observations on a lane below it. Pooled blocks: ${fit.blocks.map(block => `scores ${round(fit.knots[block.start])} to ${round(fit.knots[block.end])} at ${round(block.mean, 3)}`).join('; ')}. The dashed fitted sigmoid rises from ${round(record.probabilities[0], 3)} at −3 to ${round(record.probabilities[7], 3)} at 4.`;
  return <figure className="cal-figure" data-calibration-figure="map-comparison">
    <Key items={[
      { name: 'label 1 (top lane)', colour: ink.blue, line: false, mark: 'dot' },
      { name: 'label 0 (bottom lane)', colour: ink.rose, line: false, mark: 'ring' },
      { name: 'monotone block', colour: ink.light },
      { name: 'fitted sigmoid', colour: ink.violet, dash: '7 4' },
    ]} />
    <PavDrawing scores={fixtures.pavScores} labels={fixtures.pavLabels} knots={fit.knots} blocks={fit.blocks} curve={sigmoid} label={describe} />
    <figcaption>The light bars are the pooled blocks, each at its fitted probability and as wide as the scores it
      covers. The dashed violet curve is the fitted sigmoid: with two parameters it cannot bend to a local
      contradiction, so it spreads the evidence across the whole range.</figcaption>
  </figure>;
}

/* ------------------------------- who is allowed to see each label (§4, §7) */

/** Rows of a dataset as one shared axis; each role is drawn as its own lane at
 * the row range it owns, with what it hands on written underneath. */
function RoleStrip({ label, total, roles, slices }) {
  const rowH = fs => 3.4 * fs + 14;
  const slicesH = fs => (slices ? 1.5 * fs + 8 + slices.items.length * (2.9 * fs + 10) : 0);
  return <Canvas label={label} maxWidth={720} height={(W, fs) => roles.length * rowH(fs) + 2.6 * fs + 12 + slicesH(fs)}>{({ width: W, fs }) => {
    const left = 4; const right = W - 8;
    const x = linear([0, total], [left, right]);
    const axisY = roles.length * rowH(fs) + 2;
    let start = 0;
    const lanes = roles.map(role => { const lane = { ...role, from: start, to: start + role.rows }; start += role.rows; return lane; });
    const ticks = [0, ...lanes.map(lane => lane.to)];
    const sliceTop = axisY + 2.6 * fs + 12;
    return <>
      {lanes.map((lane, index) => {
        const top = index * rowH(fs);
        return <g key={lane.name}>
          <Label x={left} y={top + fs} fill={lane.colour} weight="600">{lane.name} · {lane.rows} rows</Label>
          <rect x={left} y={top + 1.4 * fs} width={right - left} height={0.9 * fs} fill="#121417" />
          <rect x={x(lane.from)} y={top + 1.4 * fs} width={x(lane.to) - x(lane.from)} height={0.9 * fs} fill={lane.colour} />
          <Label x={left} y={top + 3.2 * fs + 4}>{lane.hands}</Label>
        </g>;
      })}
      <line className="cal-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
      {ticks.map((tick, index) => {
        const text = String(tick);
        const tx = index === ticks.length - 1 ? clampX(x(tick), textWidth(text, fs), W, 'end') : clampX(x(tick), textWidth(text, fs), W);
        return <g key={tick}>
          <line className="cal-axis" x1={x(tick)} x2={x(tick)} y1={axisY} y2={axisY + 5} />
          <text className="cal-tick" x={tx} y={axisY + 8 + fs} textAnchor={index === ticks.length - 1 ? 'end' : 'middle'}>{text}</text>
        </g>;
      })}
      <Label x={right} y={axisY + 2.3 * fs + 8} anchor="end">row position</Label>
      {slices && <>
        <Label x={left} y={sliceTop + fs} fill={ink.peach} weight="600">{slices.title}</Label>
        {slices.items.map((item, index) => {
          const top = sliceTop + 1.5 * fs + 8 + index * (2.9 * fs + 10);
          const w = right - left;
          const covered = (item.covered / item.n) * w * (item.n / slices.total);
          const full = w * (item.n / slices.total);
          return <g key={item.name}>
            <Label x={left} y={top + fs}>{item.name}: {item.covered} of {item.n} covered</Label>
            <rect x={left} y={top + 1.4 * fs} width={full} height={0.9 * fs} fill="none" stroke={ink.rose} strokeWidth="1.5" strokeDasharray="4 3" />
            <rect x={left} y={top + 1.4 * fs} width={covered} height={0.9 * fs} fill={ink.blue} />
          </g>;
        })}
      </>}
    </>;
  }}</Canvas>;
}

const classificationRoles = [
  { key: 'train', name: '1 base fit', colour: ink.blue, hands: 'hands on: fitted scaler + SVC' },
  { key: 'probability_calibration', name: '2 probability calibration', colour: ink.violet, hands: 'hands on: fitted probability map' },
  { key: 'conformal', name: '3 conformal calibration', colour: ink.cyan, hands: 'hands on: the threshold q' },
  { key: 'test', name: '4 assessment', colour: ink.peach, hands: 'hands on nothing; only measures' },
];

export function LabelRolesFigure() {
  const total = Object.values(classification.roleSizes).reduce((sum, value) => sum + value, 0);
  const roles = classificationRoles.map(role => ({ ...role, rows: classification.roleSizes[role.key] }));
  return <figure className="cal-figure" data-calibration-figure="label-roles">
    <RoleStrip total={total} roles={roles}
      label={`The ${total} banknote rows on one axis, split by position into four lanes: ${roles.map(role => `${role.name}, ${role.rows} rows`).join('; ')}. Each lane hands a frozen fitted object to the next.`} />
    <figcaption>Each lane owns a block of rows and passes on a fitted object that can no longer change, never
      its labels. Lane 3 measures how unusual a fresh example's score is against scores the frozen procedure
      never trained on; lane 4 is read once, after everything above it is fixed.</figcaption>
  </figure>;
}

export function RegressionRolesFigure() {
  const total = Object.values(regression.roleSizes).reduce((sum, value) => sum + value, 0);
  const ridge = regression.methods.ridge_absolute;
  const roles = [
    { name: '1 fit', rows: regression.roleSizes.train, colour: ink.blue, hands: 'hands on: fitted models' },
    { name: '2 conformal calibration', rows: regression.roleSizes.conformal, colour: ink.cyan, hands: 'hands on: one q per method' },
    { name: '3 assessment', rows: regression.roleSizes.test, colour: ink.peach, hands: 'hands on nothing; only measures' },
  ];
  const below = ridge.frequencyGroups.below_2000_hz;
  const above = ridge.frequencyGroups.at_least_2000_hz;
  const slices = {
    title: 'ridge intervals, assessment rows', total: regression.roleSizes.test,
    items: [
      { name: `below ${regression.frequencySplitHz} Hz`, covered: below.covered, n: below.n },
      { name: `from ${regression.frequencySplitHz} Hz`, covered: above.covered, n: above.n },
    ],
  };
  return <figure className="cal-figure" data-calibration-figure="regression-roles">
    <RoleStrip total={total} roles={roles} slices={slices}
      label={`The ${total} airfoil rows in three lanes: fit ${roles[0].rows}, conformal calibration ${roles[1].rows}, assessment ${roles[2].rows}. Under the assessment lane, the ridge intervals cover ${below.covered} of ${below.n} rows below ${regression.frequencySplitHz} Hz and ${above.covered} of ${above.n} from ${regression.frequencySplitHz} Hz.`} />
    <figcaption>The lower two bars split the {regression.roleSizes.test} assessment rows into the two declared
      frequency slices, each bar as long as its share of rows. Blue is covered by the ridge interval and the
      dashed rose remainder is missed: {below.covered} of {below.n} below {regression.frequencySplitHz} Hz, every
      one of the {above.n} from {regression.frequencySplitHz} Hz, {ridge.covered} of {ridge.n} overall.</figcaption>
  </figure>;
}

/* ------------------------------ scores, the threshold, and three sets (§5) */

export function ScoreSetFigure() {
  const threshold = conformalThreshold(fixtures.calibrationScores, fixtures.defaultAlpha);
  const candidates = fixtures.candidateVectors.map(vector => {
    const sets = classSets(vector.probabilities, threshold.q);
    const members = sets.included.map((keep, index) => (keep ? fixtures.classNames[index] : null)).filter(Boolean);
    return { ...vector, sets, setText: members.length ? `{${members.join(', ')}}` : 'empty' };
  });
  const describe = `Nine calibration scores ${threshold.sorted.map(value => short(value, 2)).join(', ')} on an axis from 0 to 1, numbered by rank, with the threshold at the ${threshold.k}th, q = ${short(threshold.q, 2)}. Below, three candidates' class scores: ${candidates.map(c => `${c.name}: ${c.sets.scores.map((s, i) => `${fixtures.classNames[i]} ${short(s, 2)}`).join(', ')}, set ${c.setText}`).join('; ')}.`;
  return <figure className="cal-figure" data-calibration-figure="score-sets">
    <Canvas label={describe} maxWidth={680} height={(W, fs) => 5.8 * fs + 22 + candidates.length * (4 * fs + 12) + 2.9 * fs + 16}>{({ width: W, fs }) => {
      const left = 10; const right = W - 14;
      const x = linear([0, 1], [left, right]);
      const qx = x(threshold.q);
      const railY = 3.4 * fs + 10;
      const rowTop = index => 5.8 * fs + 22 + index * (4 * fs + 12);
      const axisY = rowTop(candidates.length) + 4;
      const rankLabels = clusterLabels(threshold.sorted.map((score, index) => ({ x: x(score), text: String(index + 1) })), fs, 3);
      return <>
        <Label x={left} y={fs} fill={ink.violet}>calibration scores, rank 1 to {threshold.n}</Label>
        <Label x={clampX(qx, textWidth(`q = ${short(threshold.q, 2)} (rank ${threshold.k})`, fs), W)} y={railY - 1.5 * fs} anchor="middle" fill={ink.light}>q = {short(threshold.q, 2)} (rank {threshold.k})</Label>
        <line className="cal-guide" x1={left} x2={right} y1={railY} y2={railY} />
        {rankLabels.map(cluster => <Label key={cluster.text + cluster.x} x={clampX(cluster.x, textWidth(cluster.text, fs), W)} y={railY + fs + 8} anchor="middle" fill={ink.violet}>{cluster.text}</Label>)}
        <line stroke={ink.light} strokeWidth="2" x1={qx} x2={qx} y1={railY - 1.1 * fs} y2={railY + 9} />
        {threshold.sorted.map((score, index) => <circle key={index} cx={x(score)} cy={railY} r={index + 1 === threshold.k ? 6.5 : 5} fill={ink.violet} stroke={ink.ground} strokeWidth="1.5" />)}
        {candidates.map((candidate, index) => {
          const top = rowTop(index);
          const laneY = top + 1.9 * fs + 4;
          const letters = clusterLabels(candidate.sets.scores.map((score, i) => ({ x: x(score), text: fixtures.classNames[i] })), fs, 4);
          return <g key={candidate.name}>
            <Label x={left} y={top + fs}>{candidate.name}: set {candidate.setText}</Label>
            <line className="cal-guide" x1={left} x2={right} y1={laneY} y2={laneY} />
            <line stroke={ink.light} strokeWidth="2" x1={qx} x2={qx} y1={laneY - 9} y2={laneY + 9} />
            {candidate.sets.scores.map((score, i) => <circle key={i} cx={x(score)} cy={laneY} r="5.5"
              fill={candidate.sets.included[i] ? ink.blue : 'none'} stroke={candidate.sets.included[i] ? ink.ground : ink.rose} strokeWidth="2" />)}
            {letters.map(cluster => <Label key={cluster.text} x={clampX(cluster.x, textWidth(cluster.text, fs), W)} y={laneY + fs + 8} anchor="middle"
              fill={candidate.sets.included[fixtures.classNames.indexOf(cluster.items[0].text)] ? ink.blue : ink.rose}>{cluster.text}</Label>)}
          </g>;
        })}
        <XAxis x={x} y={axisY} ticks={[0, 0.25, 0.5, 0.75, 1]} fs={fs} width={W} from={left} to={right} />
        <Label x={right} y={axisY + 2.3 * fs + 10} anchor="end">score 1 − p</Label>
      </>;
    }}</Canvas>
    <figcaption>Violet dots are the nine calibration scores; the light tick on every lane is the same threshold.
      A candidate class is kept (filled blue) when its score is at or left of the tick and dropped (hollow rose)
      otherwise. Class B of the middle candidate scores exactly {short(threshold.q, 2)} and is kept, because the
      comparison includes equality.</figcaption>
  </figure>;
}

/* ------------------------------ the CQR score as two constraints (§6) */

export function CqrFigure() {
  const base = { lower: 10, upper: 20 };
  const q = -2;
  const adjusted = cqrInterval(base.lower, base.upper, q);
  const candidates = [
    { y: 11, score: Math.max(base.lower - 11, 11 - base.upper) },
    { y: 12, score: Math.max(base.lower - 12, 12 - base.upper) },
    { y: 22, score: Math.max(base.lower - 22, 22 - base.upper) },
  ];
  const describe = `A response axis from 8 to 23. The initial interval runs from ${base.lower} to ${base.upper}. With q = ${round(q)} the conformalised interval runs from ${round(adjusted.lower)} to ${round(adjusted.upper)}. Candidates ${candidates.map(c => `y = ${c.y} with score ${round(c.score)} ${c.score <= q ? 'kept' : 'dropped'}`).join('; ')}.`;
  return <figure className="cal-figure" data-calibration-figure="cqr-constraints">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => 6.6 * fs + 28 + 2.3 * fs + 4 + 2 * fs + 16 + 2.9 * fs + 12}>{({ width: W, fs }) => {
      const left = 10; const right = W - 12;
      const x = linear([8, 23], [left, right]);
      const rows = [fs, 3.8 * fs + 14, 6.6 * fs + 28];
      const cy = rows[2] + 2.3 * fs + 4;
      const axisY = cy + 2 * fs + 16;
      const bar = (from, to, yRow, colour, dashed) => <g>
        <line stroke={colour} strokeWidth="5" strokeDasharray={dashed ? '6 4' : undefined} x1={x(from)} x2={x(to)} y1={yRow} y2={yRow} />
        <line stroke={colour} strokeWidth="2" x1={x(from)} x2={x(from)} y1={yRow - 8} y2={yRow + 8} />
        <line stroke={colour} strokeWidth="2" x1={x(to)} x2={x(to)} y1={yRow - 8} y2={yRow + 8} />
      </g>;
      return <>
        <Label x={left} y={rows[0]}>initial [L, U] = [{base.lower}, {base.upper}]</Label>
        {bar(base.lower, base.upper, rows[0] + 0.9 * fs + 6, ink.neutral, true)}
        <Label x={left} y={rows[1]}>q = {round(q)}: [{round(adjusted.lower)}, {round(adjusted.upper)}]</Label>
        {bar(adjusted.lower, adjusted.upper, rows[1] + 0.9 * fs + 6, ink.blue, false)}
        <Label x={left} y={rows[2]}>candidates y and their scores</Label>
        <line className="cal-guide" x1={left} x2={right} y1={cy} y2={cy} />
        {candidates.map((candidate, index) => {
          const kept = candidate.score <= q;
          const text = `${round(candidate.score)} ${kept ? 'kept' : 'out'}`;
          const above = index === 0;
          const labelY = above ? cy - 10 : cy + fs + 8;
          const anchor = above ? 'end' : 'middle';
          const lx = above ? x(candidate.y) - 2 : clampX(x(candidate.y), textWidth(text, fs), W);
          return <g key={candidate.y}>
            <circle cx={x(candidate.y)} cy={cy} r="5.5" fill={kept ? ink.blue : 'none'} stroke={kept ? ink.ground : ink.rose} strokeWidth="2" />
            <Label x={lx} y={labelY} anchor={anchor} fill={kept ? ink.blue : ink.rose}>{text}</Label>
          </g>;
        })}
        <XAxis x={x} y={axisY} ticks={[10, 12, 14, 16, 18, 20, 22]} fs={fs} width={W} format={value => round(value)} from={left} to={right} />
        <Label x={right} y={axisY + 2.3 * fs + 10} anchor="end">response y</Label>
      </>;
    }}</Canvas>
    <figcaption>The dashed grey bar is the initial quantile interval and the blue bar its conformalised version at
      q = {round(q)}. On the lowest lane, y = 12 scores max(−2, −8) = −2 and is kept on the boundary; y = 11
      scores −1 and y = 22 scores +2, so both fall outside.</figcaption>
  </figure>;
}

/* --------------------- the measured banknote comparison (§7) */

const classificationOptions = classification.methodOrder.map(key => [key, classification.methods[key].shortLabel]);

/** The banknote experiment: reliability on the assessment rows, then the
 * conformal calibration scores with the selected rank marked. */
export function MeasuredClassificationFigure() {
  const [method, setMethod] = useState(classification.primaryPredeclaredMethod);
  const row = classification.methods[method];
  const report = reliabilityFromRecord(row.reliability, classification.binEdges);
  const points = report.bins.filter(bin => bin.count).map(bin => ({ x: bin.meanP, y: bin.fractionPositive }));
  const scores = [...row.calibrationScores].sort((a, b) => a - b);
  const sizes = row.sizeCounts;
  return <div className="cal-figure" data-calibration-figure="measured-classification">
    <ReliabilityPlot points={points} pointLabels={false} counts={report.bins.map(bin => ({ lower: bin.lower, upper: bin.upper, count: bin.count }))}
      xTitle="mean predicted P(class 1)" yTitle="observed class-1 fraction"
      label={`${row.label}: reliability on the ${report.count} assessment rows. ${report.bins.map(bin => (bin.count ? `bin ${short(bin.lower, 1)} to ${short(bin.upper, 1)}: ${bin.count} rows, mean forecast ${short(bin.meanP, 3)}, observed ${short(bin.fractionPositive, 3)}` : `bin ${short(bin.lower, 1)} to ${short(bin.upper, 1)}: empty`)).join('; ')}.`} />
    <ScoreRail scores={scores} k={row.rank} q={row.q}
      label={`${scores.length} conformal calibration scores from ${round(scores[0], 4)} to ${round(scores[scores.length - 1], 4)}, with the threshold at rank ${row.rank}, q = ${round(row.q, 6)}.`} />
    <div className="cal-controls">
      <SelectField label="Probability procedure" value={method} onChange={setMethod} options={classificationOptions} />
    </div>
    <p className="cal-readout" aria-live="polite">{row.label}: binned ECE {round(report.ece, 4)} on the{' '}
      {report.count} assessment rows. The conformal threshold is the {ordinal(row.rank)} of {scores.length} calibration
      scores, q = {round(row.q, 4)}. Of the 80 assessment sets, {sizes['0']} are empty, {sizes['1']} hold one
      class and {sizes['2']} hold both; {row.covered} of 80 contain the true class
      ({Object.entries(row.classCoverage).map(([label, entry]) => `class ${label}: ${entry.covered} of ${entry.n}`).join(', ')}).</p>
    <Table caption="All five declared procedures on the same fixed split (counts out of 80 assessment rows)"
      headings={['procedure', 'correct', 'Brier', 'log loss', 'AUC', 'covered', 'mean size', 'empty', 'one', 'both']}
      rows={classification.methodOrder.map(key => {
        const entry = classification.methods[key];
        return [entry.shortLabel, String(entry.correct), round(entry.brier, 4), round(entry.logLoss, 4), round(entry.auc, 4),
          String(entry.covered), fixed(entry.meanSetSize, 3), String(entry.sizeCounts['0']), String(entry.sizeCounts['1']), String(entry.sizeCounts['2'])];
      })}
      rowClass={index => (classification.methodOrder[index] === classification.primaryPredeclaredMethod ? 'is-primary' : undefined)}
      kind="assessment" />
  </div>;
}

/** Calibration scores on one axis with the k-th smallest marked as q. */
function ScoreRail({ scores, k, q, label }) {
  const top = Math.max(1, ...scores);
  return <Canvas label={label} maxWidth={620} height={(W, fs) => 6.4 * fs + 30}>{({ width: W, fs }) => {
    const left = 10; const right = W - 14;
    const x = linear([0, top], [left, right]);
    const railY = 3.2 * fs + 6;
    const qText = `q = ${round(q, 4)} (rank ${k} of ${scores.length})`;
    return <>
      <Label x={left} y={fs} fill={ink.cyan}>conformal calibration scores</Label>
      <Label x={clampX(x(q), textWidth(qText, fs), W)} y={2.3 * fs + 2} anchor="middle" fill={ink.light}>{qText}</Label>
      <line className="cal-guide" x1={left} x2={right} y1={railY} y2={railY} />
      {scores.map((score, index) => <circle key={index} cx={x(score)} cy={railY} r="3.5" fill={index + 1 <= k ? ink.cyan : 'none'} stroke={ink.cyan} strokeWidth="1.4" />)}
      <line stroke={ink.light} strokeWidth="2" x1={x(q)} x2={x(q)} y1={railY - 0.6 * fs} y2={railY + 9} />
      <XAxis x={x} y={railY + 14} ticks={[0, 0.25, 0.5, 0.75, 1].map(v => v * top)} fs={fs} width={W} from={left} to={right} />
    </>;
  }}</Canvas>;
}

/* ----------------------- the measured acoustic intervals (§7) */

/** Endpoints for one interval procedure, rebuilt from the stored predictions
 *  and thresholds. */
function intervalsFor(method) {
  if (method === 'constant') {
    return {
      lower: regression.testY.map(() => regression.trainingMean - regression.qConstant),
      upper: regression.testY.map(() => regression.trainingMean + regression.qConstant),
    };
  }
  if (method === 'ridge_absolute') {
    return {
      lower: regression.pointPredictions.map(value => value - regression.qAbsolute),
      upper: regression.pointPredictions.map(value => value + regression.qAbsolute),
    };
  }
  if (method === 'raw_quantiles') return { lower: regression.rawLower.slice(), upper: regression.rawUpper.slice() };
  return {
    lower: regression.rawLower.map(value => value - regression.qCqr),
    upper: regression.rawUpper.map(value => value + regression.qCqr),
  };
}

const regressionNames = { constant: 'constant', ridge_absolute: 'ridge', raw_quantiles: 'raw quantiles', cqr: 'CQR' };
const regressionOptions = regression.methodOrder.map(key => [key, regressionNames[key] ?? regression.methods[key].shortLabel]);
const allBounds = regression.methodOrder.map(intervalsFor);
const lowestDb = Math.floor(Math.min(...allBounds.flatMap(bounds => bounds.lower), ...regression.testY) - 1);
const highestDb = Math.ceil(Math.max(...allBounds.flatMap(bounds => bounds.upper), ...regression.testY) + 1);

export function MeasuredIntervalsFigure() {
  const [method, setMethod] = useState('ridge_absolute');
  const entry = regression.methods[method];
  const bounds = intervalsFor(method);
  const order = regression.testY.map((_value, index) => index).sort((a, b) => regression.testY[a] - regression.testY[b]);
  const covered = index => bounds.lower[index] <= regression.testY[index] && regression.testY[index] <= bounds.upper[index];
  const missed = order.filter(index => !covered(index)).length;
  const widths = order.map(index => bounds.upper[index] - bounds.lower[index]);
  const widthTop = Math.ceil(Math.max(...regression.methodOrder.flatMap((key, m) => allBounds[m].upper.map((u, i) => u - allBounds[m].lower[i]))) + 1);
  const freqs = regression.testFrequencyHz;
  const fLow = Math.min(...freqs); const fHigh = Math.max(...freqs);
  return <div className="cal-figure" data-calibration-figure="measured-intervals">
    <Canvas maxWidth={680} label={`${order.length} intervals in dB for ${entry.label}, one per assessment row, sorted by observed sound pressure. ${entry.covered} of ${entry.n} observed values fall inside; ${missed} fall outside. Mean width ${round(entry.meanWidth, 4)} dB.`}
      height={(W, fs) => 1.6 * fs + 8 + order.length * 3 + 2.6 * fs + 18}>{({ width: W, fs }) => {
        const left = 10; const right = W - 12;
        const x = linear([lowestDb, highestDb], [left, right]);
        const top = 1.6 * fs + 8;
        const axisY = top + order.length * 3 + 6;
        const ticks = [105, 110, 115, 120, 125, 130, 135, 140].filter(value => value >= lowestDb && value <= highestDb);
        return <>
          <Label x={left} y={fs}>assessment rows, sorted by observed dB</Label>
          {order.map((index, position) => {
            const yRow = top + position * 3 + 1;
            const ok = covered(index);
            return <g key={regression.testIds[index]}>
              <line stroke={ok ? ink.blue : ink.rose} strokeWidth="1.6" x1={x(bounds.lower[index])} x2={x(bounds.upper[index])} y1={yRow} y2={yRow} />
              {!ok && <circle cx={x(regression.testY[index])} cy={yRow} r="2.6" fill={ink.rose} />}
            </g>;
          })}
          <XAxis x={x} y={axisY} ticks={ticks} fs={fs} width={W} format={value => round(value)} from={left} to={right} />
          <Label x={right} y={axisY + 2.3 * fs + 10} anchor="end">sound pressure, dB</Label>
        </>;
      }}</Canvas>
    <Canvas maxWidth={680} label={`Interval width against frequency on a logarithmic axis for ${entry.label}; widths from ${round(Math.min(...widths), 3)} to ${round(Math.max(...widths), 3)} dB. A dashed line marks ${regression.frequencySplitHz} Hz.`}
      height={(W, fs) => 2.6 * fs + 10 + 170 + 2.6 * fs + 18}>{({ width: W, fs }) => {
        const left = textWidth('20', fs) + 14; const right = W - 12;
        const top = 2.6 * fs + 10; const bottom = top + 170;
        const lx = value => left + (right - left) * (Math.log10(value) - Math.log10(fLow)) / (Math.log10(fHigh) - Math.log10(fLow));
        const y = linear([0, widthTop], [bottom, top]);
        const ticks = [200, 500, 1000, 2000, 5000, 10000, 20000].filter(value => value >= fLow && value <= fHigh);
        const yTicks = [5, 10, 15, 20].filter(value => value <= widthTop);
        const splitX = lx(regression.frequencySplitHz);
        return <>
          <Label x={2} y={fs}>interval width, dB</Label>
          <Label x={clampX(splitX, textWidth(`${regression.frequencySplitHz} Hz`, fs), W)} y={2.2 * fs + 4} anchor="middle" fill={ink.focus}>{regression.frequencySplitHz} Hz</Label>
          <line stroke={ink.focus} strokeWidth="1.4" strokeDasharray="4 3" x1={splitX} x2={splitX} y1={top - 4} y2={bottom} />
          {order.map(index => <circle key={index} cx={lx(freqs[index])} cy={y(bounds.upper[index] - bounds.lower[index])} r={covered(index) ? 2.6 : 3.4}
            fill={covered(index) ? ink.blue : ink.rose} />)}
          <XAxis x={lx} y={bottom} ticks={ticks} fs={fs} width={W} format={value => (value >= 1000 ? `${value / 1000}k` : String(value))} from={left} to={right} />
          <line className="cal-axis" x1={left} x2={left} y1={bottom} y2={top} />
          <YAxis x={left} y={y} ticks={yTicks} fs={fs} format={value => String(value)} />
          <Label x={right} y={bottom + 2.3 * fs + 12} anchor="end">frequency, Hz (log scale)</Label>
        </>;
      }}</Canvas>
    <div className="cal-controls">
      <SelectField label="Interval procedure" value={method} onChange={setMethod} options={regressionOptions} />
    </div>
    <p className="cal-readout" aria-live="polite">{entry.label}: {entry.covered} of {entry.n} assessment rows are
      covered and {missed} are missed (rose); mean width {round(entry.meanWidth, 3)} dB. Below{' '}
      {regression.frequencySplitHz} Hz: {entry.frequencyGroups.below_2000_hz.covered} of {entry.frequencyGroups.below_2000_hz.n};
      from {regression.frequencySplitHz} Hz: {entry.frequencyGroups.at_least_2000_hz.covered} of {entry.frequencyGroups.at_least_2000_hz.n}.</p>
    <Table caption="All four declared interval procedures on the same fixed split (counts out of 120 assessment rows)"
      headings={['procedure', 'covered', 'mean width dB', 'min dB', 'max dB', `below ${regression.frequencySplitHz / 1000} kHz`, `from ${regression.frequencySplitHz / 1000} kHz`]}
      rows={regression.methodOrder.map(key => {
        const m = regression.methods[key];
        return [m.shortLabel, String(m.covered), round(m.meanWidth, 3), round(m.widthQuantiles[0], 3), round(m.widthQuantiles[4], 3),
          `${m.frequencyGroups.below_2000_hz.covered} of ${m.frequencyGroups.below_2000_hz.n}`,
          `${m.frequencyGroups.at_least_2000_hz.covered} of ${m.frequencyGroups.at_least_2000_hz.n}`];
      })}
      kind="assessment" />
  </div>;
}

/* ------------------------------ three probabilities, kept apart (§8) */

export function ProbabilityLayersFigure() {
  const beta = orderStatisticCoverageMean(classification.rank, 80);
  return <div className="cal-figure">
    <Table caption="Three quantities that one percentage sign can hide"
      headings={['quantity', 'what is averaged or held fixed', 'what it establishes']}
      rows={[
        ['marginal conformal coverage', 'the calibration sample and the next example, together', 'the stated lower bound, under the score and sampling assumptions'],
        ['coverage given one calibration sample', 'fresh examples, with this threshold held fixed', 'a random quantity that varies from one calibration sample to the next'],
        ['observed assessment coverage', 'nothing: a finite count of recorded outcomes', 'an estimate, with its denominator'],
      ]} />
    <KindTag kind="population" extra={`With iid continuous scores, no ties and a model fitted independently of the calibration sample, the coverage a fixed rank-${beta.alpha} threshold achieves on 80 scores follows a Beta(${beta.alpha}, ${beta.beta}) distribution with mean ${round(beta.mean, 4)}.`} />
  </div>;
}

/* ------------------------- marginal coverage and a group it fails (§8) */

export function GroupMosaicFigure() {
  const model = mosaicMarginal(fixtures.mosaic);
  const describe = `Two columns whose widths are the group shares: ${model.groups.map(group => `${group.name} ${round(100 * group.share)}% wide, filled to ${round(100 * group.coverage)}% of its height`).join('; ')}. The filled area is ${short(model.marginal, 3)} of the whole.`;
  return <figure className="cal-figure" data-calibration-figure="group-mosaic">
    <Canvas label={describe} maxWidth={560} height={(W, fs) => 1.6 * fs + 8 + 150 + 3.2 * fs + 14}>{({ width: W, fs }) => {
      const left = 4; const right = W - 6;
      const top = 1.6 * fs + 8; const bottom = top + 150;
      let cursor = left;
      return <>
        <Label x={left} y={fs} fill={ink.light}>filled area = marginal coverage {short(model.marginal, 3)}</Label>
        {model.groups.map(group => {
          const w = (right - left) * group.share;
          const x0 = cursor; cursor += w;
          const filled = 150 * group.coverage;
          const letter = group.name.replace('group ', '');
          const line1 = `${letter} ${round(100 * group.share)}%`;
          const line2 = `covered ${short(group.coverage, 2)}`;
          return <g key={group.name}>
            <rect x={x0 + 1} y={top} width={w - 2} height={150} fill="none" stroke={ink.rose} strokeWidth="1.5" strokeDasharray="4 3" />
            <rect x={x0 + 1} y={bottom - filled} width={w - 2} height={filled} fill={ink.blueFill} stroke={ink.blue} strokeWidth="1.5" />
            <Label x={clampX(x0 + w / 2, textWidth(line1, fs), W)} y={bottom + fs + 6} anchor="middle" fill={ink.light}>{line1}</Label>
            <Label x={clampX(x0 + w / 2, textWidth(line2, fs), W)} y={bottom + 2.3 * fs + 10} anchor="middle">{line2}</Label>
          </g>;
        })}
      </>;
    }}</Canvas>
    <figcaption>Column width is each group's share and the blue fill is the share of its true answers covered;
      the dashed rose space is missed. The blue area is {short(model.groups[0].contribution, 2)}{' '}
      from group A plus {short(model.groups[1].contribution, 2)} from group B, which is {short(model.marginal, 2)}.</figcaption>
  </figure>;
}

/* ----------------------- each candidate class against its own threshold (§8) */

export function ClassThresholdFigure() {
  const rows = [
    { name: 'A', probability: 0.6, threshold: 0.3 },
    { name: 'B', probability: 0.3, threshold: 0.8 },
    { name: 'C', probability: 0.1, threshold: 0.95 },
  ].map(row => ({ ...row, score: Number((1 - row.probability).toFixed(12)) })).map(row => ({ ...row, kept: row.score <= row.threshold }));
  const describe = `One score axis from 0 to 1 with three lanes. ${rows.map(row => `Class ${row.name}: probability ${short(row.probability)}, score ${short(row.score)}, its own threshold ${short(row.threshold, 2)}, ${row.kept ? 'kept' : 'dropped'}`).join('. ')}. The set is {B, C}.`;
  return <figure className="cal-figure" data-calibration-figure="class-thresholds">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => rows.length * (4.6 * fs + 14) + 2.6 * fs + 14}>{({ width: W, fs }) => {
      const left = 10; const right = W - 14;
      const x = linear([0, 1], [left, right]);
      const rowTop = index => index * (4.6 * fs + 14);
      const axisY = rowTop(rows.length) + 2;
      return <>
        {rows.map((row, index) => {
          const top = rowTop(index);
          const laneY = top + 3.3 * fs + 8;
          const tx = x(row.threshold);
          const sx = x(row.score);
          const qText = `q${row.name} ${short(row.threshold, 2)}`;
          return <g key={row.name}>
            <Label x={left} y={top + fs} fill={row.kept ? ink.blue : ink.rose}>class {row.name}: {short(row.score)} {row.kept ? '≤' : '>'} {short(row.threshold, 2)}, {row.kept ? 'kept' : 'dropped'}</Label>
            <line className="cal-guide" x1={left} x2={right} y1={laneY} y2={laneY} />
            <line stroke={ink.light} strokeWidth="2.2" x1={tx} x2={tx} y1={laneY - 10} y2={laneY + 10} />
            <Label x={clampX(tx, textWidth(qText, fs), W)} y={laneY - 14 - 0.3 * fs} anchor="middle" fill={ink.light}>q<tspan baselineShift="sub" fontSize={Math.max(12, 0.8 * fs)}>{row.name}</tspan> {short(row.threshold, 2)}</Label>
            <circle cx={sx} cy={laneY} r="6" fill={row.kept ? ink.blue : 'none'} stroke={row.kept ? ink.ground : ink.rose} strokeWidth="2" />
          </g>;
        })}
        <XAxis x={x} y={axisY} ticks={[0, 0.25, 0.5, 0.75, 1]} fs={fs} width={W} from={left} to={right} />
        <Label x={right} y={axisY + 2.3 * fs + 10} anchor="end">score 1 − p</Label>
      </>;
    }}</Canvas>
    <figcaption>One input, three candidate classes. Each lane carries that class's own threshold, learned only from
      calibration examples whose true class it is. A has the largest probability, .6, but its score .4 lies beyond
      its threshold .3; B and C clear theirs. The set is {'{B, C}'}.</figcaption>
  </figure>;
}
