import { useState } from 'react';
import { Math as TeX } from '../content/Math.jsx';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Arrow, Canvas, Choice, Controls, Figure, Hatch, Key, Label, Readout, Slider, Table, clampX, fixed,
  fixedEven, ink, methodInk, niceTicks, textWidth, tickStep,
} from './TimeSeriesShared.jsx';
import {
  METHOD_LABELS, arrivalGeometry, errorSummary, fixtures, horizonBoundaryTable, issueTimeGeometry,
  mislabelledTrace, recursiveTrace, seasonalNaiveCoincidence, shortDay, staircaseGeometry, updatedTrace,
} from '../../data/timeseries-models.js';
import { timeSeriesData } from '../../data/timeseries-data.js';

/* Inline figures for the forecasting lesson. Every figure reads its numbers
   from timeseries-models.js or the recorded data, never from a literal copied
   out of the prose, and lays itself out at the measured column width. */

const diamond = (cx, cy, r) => `M${cx},${cy - r} L${cx + r},${cy} L${cx},${cy + r} L${cx - r},${cy} Z`;

/* ======================================== §1 · one target, two issue dates */

export function IssueTimeFigure() {
  const geometry = issueTimeGeometry();
  const days = geometry.days;
  const n = days.length;
  const lanes = geometry.lanes;
  const describe = lanes.map(lane => `Lane issued ${lane.originDate} (${lane.originWeekday}) with horizon ${lane.horizon}: `
    + `${lane.known.toIndex + 1} of ${n} days observed, the rest hatched as not yet observed; the target ${geometry.targetDate} is outlined in both lanes.`).join(' ');
  const laneHeight = (fs, ch, letters) => fs + 8 + ch + (letters ? fs + 8 : 4) + 20 + 0.8 * fs;
  return <><Figure caption={<><strong>Figure 1.</strong> One target day, two issue dates. Both lanes end on the same
    Saturday, {geometry.targetDate}, and the target square is identical in each. Only the observed region differs: it is
    everything the forecaster had seen when that lane&apos;s forecast was issued. The arrow&apos;s length is the
    horizon.</>}>
    <Key items={[
      { name: 'observed by the issue time', colour: ink.historyEdge, mark: 'cell', fill: ink.historyFill },
      { name: 'not yet observed', colour: ink.hatch, mark: 'hatch' },
      { name: 'issue day and cutoff', colour: ink.light, mark: 'cell', fill: ink.historyFill },
      { name: 'target day', colour: ink.target, mark: 'cell' },
    ]} />
    <Canvas label={describe} height={(W, fs) => {
      const cw = (W - 4) / n;
      const ch = Math.max(1.4 * fs, 22);
      const letters = cw >= textWidth('W', fs) + 2;
      return lanes.length * laneHeight(fs, ch, letters) + fs + 10;
    }}>{({ width: W, fs }) => {
      const cw = (W - 4) / n;
      const ch = Math.max(1.4 * fs, 22);
      const letters = cw >= textWidth('W', fs) + 2;
      const block = laneHeight(fs, ch, letters);
      const x = index => 2 + index * cw;
      return <>
        {lanes.map((lane, order) => {
          const top = order * block;
          const cy = top + fs + 8;
          const ay = cy + ch + (letters ? fs + 8 : 4) + 10;
          const cut = x(lane.originIndex + 1) - 1;
          return <g key={lane.id}>
            <Label x={2} y={top + fs}>issued {shortDay(lane.originDate)}, h = {lane.horizon}</Label>
            {days.map(day => {
              const known = day.index <= lane.originIndex;
              const isOrigin = day.index === lane.originIndex;
              return <g key={day.index}>
                <rect x={x(day.index)} y={cy} width={cw - 2} height={ch}
                  fill={known ? ink.historyFill : ink.cell}
                  stroke={day.isTarget ? ink.target : isOrigin ? ink.light : known ? ink.historyEdge : ink.cellEdge}
                  strokeWidth={day.isTarget || isOrigin ? 2.4 : 1} />
                {!known && <Hatch x={x(day.index) + 1.5} y={cy + 1.5} width={cw - 5} height={ch - 3}
                  colour={day.isTarget ? ink.target : ink.hatch} />}
                {letters && <Label x={x(day.index) + (cw - 2) / 2} y={cy + ch + fs + 3} anchor="middle"
                  fill={day.isTarget ? ink.target : ink.muted}>{day.weekday.slice(0, 1)}</Label>}
              </g>;
            })}
            <line x1={cut} x2={cut} y1={cy - 5} y2={cy + ch + 5} stroke={ink.light} strokeWidth="2.4" />
            <Arrow x1={x(lane.originIndex) + (cw - 2) / 2} y1={ay} x2={x(geometry.targetIndex) + (cw - 2) / 2} y2={ay}
              colour={ink.target} width={2.2} head={7} />
          </g>;
        })}
        <Label x={2} y={lanes.length * block + fs + 4} fill={ink.neutral}>{shortDay(days[0].date)}</Label>
        <Label x={W - 2} y={lanes.length * block + fs + 4} anchor="end" fill={ink.neutral}>{shortDay(days[n - 1].date)}</Label>
      </>;
    }}</Canvas>
  </Figure>
    <Table caption={`The same request written out. Both lanes target ${geometry.targetDate}, a ${geometry.targetWeekday}.`}
      headings={['Lane', 'Issued', 'Horizon', 'Notation', 'Days observed']}
      rows={lanes.map(lane => [
        lane.label,
        `${lane.originDate} ${lane.originWeekday.slice(0, 3)}`,
        String(lane.horizon),
        <TeX key="n">{lane.notation}</TeX>,
        `${lane.known.toIndex + 1} of ${n}`,
      ])} />
  </>;
}

/* ======================================== §3 · a row has a past window and a future label */

export function ArrivalFigure() {
  const g = arrivalGeometry();
  const last = g.days - 1;
  const describe = `A day axis from 0 to ${last}. The row is issued at day ${g.issueDay} with a ${g.delay}-day reporting delay, so its features are the counts of days ${g.features[0].index} to ${g.latestFeatureDay}, which had arrived by day ${g.issueDay}. It predicts day ${g.targetDay}, whose count arrives on day ${g.labelArrival}. The cutoff is the end of day ${g.cutoff}: the features had arrived but the label had not.`;
  return <><Figure caption={<><strong>Figure 2.</strong> One training row under a {g.delay}-day reporting delay.
    Issued at day {g.issueDay}, it can use only the counts of days {g.features[0].index}–{g.latestFeatureDay}; it
    predicts day {g.targetDay}, whose count arrives on day {g.labelArrival}. At a fit performed at the end of
    day {g.cutoff} the features are available and the label is not, so the row is ineligible even though a
    spreadsheet downloaded later shows it complete.</>}>
    <Key items={[
      { name: 'feature days', colour: ink.history, line: false, mark: 'square' },
      { name: 'issue day', colour: ink.light, line: false, mark: 'diamond' },
      { name: 'target day', colour: ink.target, line: false, mark: 'ring' },
      { name: 'label in transit to its arrival day', colour: ink.late, dash: '4 3', mark: 'ring' },
    ]} />
    <Canvas label={describe} height={(W, fs) => 6 * fs + 3 * Math.max(1.8 * fs, 28) + 34}>{({ width: W, fs }) => {
      const rowH = Math.max(1.8 * fs, 28);
      const left = 10;
      const right = W - 10;
      const x = day => left + (right - left) * day / last;
      const cutX = x(g.cutoff + 0.5);
      const rowA = 3 * fs + 14;
      const rowB = rowA + rowH + fs + 4;
      const axisY = rowB + rowH;
      const r = Math.max(4.5, 0.32 * fs);
      const step = tickStep(x(1) - x(0), textWidth('20', fs), [1, 2, 4, 5]);
      const ticks = Array.from({ length: last + 1 }, (_unused, day) => day).filter(day => day % step === 0);
      return <>
        <Label x={clampX(cutX, textWidth(`cutoff, end of day ${g.cutoff}`, fs), W)} y={fs} anchor="middle" fill={ink.light}>cutoff, end of day {g.cutoff}</Label>
        <line x1={cutX} x2={cutX} y1={fs + 6} y2={axisY} stroke={ink.light} strokeWidth="2" />
        <Label x={x(g.features[0].index) - r} y={rowA - 0.9 * fs}>features</Label>
        {g.features.map(feature => <rect key={feature.index} x={x(feature.index) - r} y={rowA - r} width={2 * r} height={2 * r} fill={ink.history} />)}
        <path d={diamond(x(g.issueDay), rowA, r + 2)} fill={ink.light} />
        <Label x={x(g.issueDay)} y={rowA - 0.9 * fs} anchor="middle" fill={ink.light}>issue</Label>
        <Arrow x1={x(g.targetDay) + r + 2} y1={rowB} x2={x(g.labelArrival) - r - 2} y2={rowB} colour={ink.late} dash="4 3" width={2} head={7} />
        <circle cx={x(g.targetDay)} cy={rowB} r={r + 1} fill={ink.targetFill} stroke={ink.target} strokeWidth="2.2" />
        <circle cx={x(g.labelArrival)} cy={rowB} r={r + 1} fill={ink.ground} stroke={ink.late} strokeWidth="2.2" />
        <Label x={x(g.targetDay) - r - 8} y={rowB + 0.36 * fs} anchor="end" fill={ink.target}>target</Label>
        <Label x={x(g.labelArrival) + r + 8} y={rowB + 0.36 * fs} fill={ink.late}>arrives</Label>
        <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={ink.axis} strokeWidth="1.2" />
        {ticks.map(day => <g key={day}>
          <line x1={x(day)} x2={x(day)} y1={axisY} y2={axisY + 5} stroke={ink.axis} />
          <Label x={clampX(x(day), textWidth(String(day), fs), W)} y={axisY + 6 + fs} anchor="middle" fill={ink.neutral}>{day}</Label>
        </g>)}
        <Label x={right} y={axisY + 2 * fs + 12} anchor="end" fill={ink.muted}>day</Label>
      </>;
    }}</Canvas>
  </Figure>
    <Table caption="Two decisions, taken separately"
      headings={['Question', 'Arithmetic', 'At this cutoff']}
      rows={[
        ['Have the row’s features arrived?',
          `latest feature day ${g.latestFeatureDay} + delay ${g.delay} = ${g.latestFeatureDay + g.delay} ${g.featuresLegitimate ? '≤' : '>'} ${g.cutoff}`,
          g.featuresLegitimate ? 'Yes' : 'No'],
        ['Has the row’s label arrived?',
          `target ${g.targetDay} + delay ${g.delay} = ${g.labelArrival} ${g.labelAvailable ? '≤' : '>'} ${g.cutoff}`,
          g.labelAvailable ? 'Yes' : 'No'],
      ]} />
  </>;
}

/* ======================================== §3 · which seven days does a rolling mean read? */

const ROLL_DAYS = Array.from({ length: 11 }, (_unused, index) => index - 7);

export function RollingWindowFigure() {
  const rows = [
    { title: 'row s, target s+1', index: 0, window: [-6, 0] },
    { title: 'row s+1, shift(1).rolling(7)', index: 1, window: [-6, 0] },
    { title: 'centred: window reaches s+3', index: 0, window: [-3, 3] },
  ];
  const describe = 'A strip of days from s−7 to s+3, with the origin s at the end of its day. First row, indexed by its origin s: the seven-day mean reads days s−6 to s and predicts s+1. Second row, the same task indexed by its target s+1: shift(1).rolling(7) reads the same seven days s−6 to s. Third row, a centred seven-day window around s reads s−3 to s+3; days s+1 to s+3 had not been observed at the origin, including the target itself.';
  return <Figure caption={<><strong>Figure 3.</strong> The first two rows are one forecast written two ways: indexed
    by its origin <TeX>{'s'}</TeX> or by its target <TeX>{'s+1'}</TeX>. The diamond marks the index the row is
    stored under; both read the same seven observed days. The centred window in the third row reads three days that
    had not happened at the origin, the target among them.</>}>
    <Key items={[
      { name: 'days the window reads, observed', colour: ink.historyEdge, mark: 'cell', fill: ink.historyFill },
      { name: 'read but not yet observed', colour: ink.late, mark: 'hatch' },
      { name: 'the index the row is stored under', colour: ink.light, line: false, mark: 'diamond' },
      { name: 'target day', colour: ink.target, mark: 'cell' },
    ]} />
    <Canvas label={describe} height={(W, fs) => fs + 8 + rows.length * (fs + 10 + Math.max(1.4 * fs, 22) + 8) + fs + 10}>{({ width: W, fs }) => {
      const n = ROLL_DAYS.length;
      const cw = (W - 4) / n;
      const ch = Math.max(1.4 * fs, 22);
      const x = offset => 2 + (offset - ROLL_DAYS[0]) * cw;
      const block = fs + 10 + ch + 8;
      const top = fs + 8;
      const cut = x(1) - 1;
      const lastY = top + rows.length * block;
      const labelEvery = cw >= textWidth('−7', fs) + 4 ? 1 : 2;
      return <>
        <Label x={clampX(cut, textWidth('origin s', fs), W)} y={fs} anchor="middle" fill={ink.light}>origin s</Label>
        {rows.map((row, order) => {
          const y0 = top + order * block;
          const cy = y0 + fs + 6;
          return <g key={order}>
            <Label x={2} y={y0 + fs}>{row.title}</Label>
            {ROLL_DAYS.map(offset => {
              const read = offset >= row.window[0] && offset <= row.window[1];
              const future = offset > 0;
              const isTarget = offset === 1;
              return <g key={offset}>
                <rect x={x(offset)} y={cy} width={cw - 2} height={ch}
                  fill={read && !future ? ink.historyFill : read ? ink.lateFill : ink.cell}
                  stroke={isTarget ? ink.target : read ? (future ? ink.late : ink.historyEdge) : ink.cellEdge}
                  strokeWidth={isTarget ? 2.4 : 1.1} />
                {read && future && <Hatch x={x(offset) + 1.5} y={cy + 1.5} width={cw - 5} height={ch - 3} colour={ink.late} />}
              </g>;
            })}
            <path d={diamond(x(row.index) + (cw - 2) / 2, cy + ch / 2, Math.min(ch, cw) * 0.28)} fill={ink.light} />
            <line x1={cut} x2={cut} y1={cy - 5} y2={cy + ch + 5} stroke={ink.light} strokeWidth="2.2" />
          </g>;
        })}
        {ROLL_DAYS.filter((offset, index) => index % labelEvery === 0 || offset === 0 || offset === 1).map(offset => <Label key={offset}
          x={x(offset) + (cw - 2) / 2} y={lastY + fs + 2} anchor="middle" fill={ink.neutral}>
          {offset === 0 ? 's' : offset > 0 ? `+${offset}` : `−${-offset}`}</Label>)}
      </>;
    }}</Canvas>
  </Figure>;
}

/* ======================================== §3 · freeze the origin, or advance it */

const CONTINUATIONS = {
  original: fixtures.recursion.outcomes,
  changed: fixtures.recursionChanged.outcomes,
};

function ChainDrawing({ last, lanes, outcomes }) {
  const describe = lanes.map(lane => `${lane.title}: ${lane.trace.predictions.join(', ')}`).join('. ')
    + `. The outcomes are ${outcomes.join(', ')}. In the second and third lanes each later step adds 2 to the outcome just observed; the third lane claims all four were issued at the first origin, so its last three inputs are dated after that origin.`;
  return <Canvas label={describe} height={(W, fs) => {
    const r = Math.max(0.95 * fs, 13);
    const sq = Math.max(1.3 * fs, textWidth('22', fs) + 10);
    return lanes.reduce((sum, lane) => sum + fs + 8 + (lane.fed ? sq + 0.9 * fs + 6 : 0) + 2 * r + fs + 8 + 0.9 * fs, 0);
  }}>{({ width: W, fs }) => {
    const r = Math.max(0.95 * fs, 13);
    const sq = Math.max(1.3 * fs, textWidth('22', fs) + 10);
    const c0 = r + 4;
    const step = (W - 2 * r - 8) / 4;
    const cx = k => c0 + k * step;
    let top = 0;
    return lanes.map(lane => {
      const y0 = top;
      const ySq = y0 + fs + 8;
      const yNode = ySq + (lane.fed ? sq + 0.9 * fs + 6 : 0) + r;
      top += fs + 8 + (lane.fed ? sq + 0.9 * fs + 6 : 0) + 2 * r + fs + 8 + 0.9 * fs;
      return <g key={lane.key}>
        <Label x={2} y={y0 + fs}>{lane.title}</Label>
        {lane.claimLine && <line x1={cx(0) + r + 6} x2={cx(0) + r + 6} y1={ySq - 4} y2={yNode + r + 4}
          stroke={ink.light} strokeWidth="2" strokeDasharray="5 3" />}
        <circle cx={cx(0)} cy={yNode} r={r} fill={ink.historyFill} stroke={ink.history} strokeWidth="2" />
        <Label x={cx(0)} y={yNode + 0.36 * fs} anchor="middle" fill={ink.light}>{last}</Label>
        {lane.trace.rows.map((row, index) => {
          const k = index + 1;
          const invalid = lane.marksInvalid && row.illegalInput;
          const colour = row.inputKind === 'observation' ? ink.light
            : invalid ? ink.late : row.inputKind === 'prediction' ? ink.prediction : ink.observed;
          const fromSquare = lane.fed && index > 0;
          return <g key={row.lead}>
            {fromSquare
              ? <Arrow x1={cx(k - 1) + sq / 2 - 2} y1={ySq + sq - 2} x2={cx(k) - r * 0.75} y2={yNode - r * 0.7}
                colour={colour} dash={invalid ? '4 3' : undefined} width={2} head={7} />
              : <Arrow x1={cx(k - 1) + r + 2} y1={yNode} x2={cx(k) - r - 2} y2={yNode} colour={colour} width={2} head={7} />}
            <circle cx={cx(k)} cy={yNode} r={r} fill={ink.cell} stroke={invalid ? ink.late : ink.prediction} strokeWidth="2" />
            <Label x={cx(k)} y={yNode + 0.36 * fs} anchor="middle" fill={invalid ? ink.late : ink.light}>{row.predicted}</Label>
            <Label x={cx(k)} y={yNode + r + fs + 4} anchor="middle" fill={ink.muted}>h{row.lead}</Label>
            {lane.fed && k <= outcomes.length - 1 && <g>
              <rect x={cx(k) - sq / 2} y={ySq} width={sq} height={sq} fill={ink.cell} stroke={ink.observed} strokeWidth="2" />
              <Label x={cx(k)} y={ySq + sq / 2 + 0.36 * fs} anchor="middle" fill={ink.observed}>{outcomes[k - 1]}</Label>
            </g>}
          </g>;
        })}
      </g>;
    });
  }}</Canvas>;
}

export function ContinuationFigure() {
  const [which, setWhich] = useState('original');
  const outcomes = CONTINUATIONS[which];
  const last = fixtures.recursion.lastObserved;
  const step = fixtures.recursion.step;
  const recursive = recursiveTrace({ lastObserved: last, step, horizon: outcomes.length });
  const updated = updatedTrace({ lastObserved: last, step, outcomes });
  const mislabelled = mislabelledTrace({ lastObserved: last, step, outcomes });
  const scores = {
    recursive: errorSummary(outcomes, recursive.predictions),
    updated: errorSummary(outcomes, updated.predictions),
  };
  const lateInputs = mislabelled.rows.filter(row => row.illegalInput).length;
  const lanes = [
    { key: 'recursive', title: 'fixed origin, recursive', trace: recursive, fed: false, claimLine: true },
    { key: 'updated', title: 'advancing origin, updated', trace: updated, fed: true },
    { key: 'mislabelled', title: 'same numbers, first origin claimed', trace: mislabelled, fed: true, marksInvalid: true, claimLine: true },
  ];
  return <Investigation id="recursive-or-updated" kicker="Investigation" title="Which forecast did this procedure actually issue?">
    <Key items={[
      { name: 'last observed count at the origin', colour: ink.history, line: false, mark: 'ring' },
      { name: 'input: the origin’s own count', colour: ink.light },
      { name: 'input: this chain’s own prediction', colour: ink.prediction },
      { name: 'input: an outcome observed later', colour: ink.observed, mark: 'cell' },
      { name: 'input dated after the claimed issue time', colour: ink.late, dash: '4 3' },
      { name: 'the issue time the lane claims', colour: ink.light, dash: '5 3' },
    ]} />
    <ChainDrawing last={last} lanes={lanes} outcomes={outcomes} />
    <Controls>
      <Choice label="Outcomes that arrive" value={which}
        options={[['original', CONTINUATIONS.original.join(', ')], ['changed', CONTINUATIONS.changed.join(', ')]]}
        onChange={setWhich} />
    </Controls>
    <Readout>
      Recursive MAE {fixed(scores.recursive.mae, 2)}; updated MAE {fixed(scores.updated.mae, 2)}.{' '}
      {which === 'original'
        ? 'The scores are equal, and the third lane is still a false claim: a protocol error does not need to improve a score to be an error.'
        : 'Now the updated chain scores better, and that better number belongs to the updated task, not to a four-day forecast issued once.'}
      {' '}In the third lane {lateInputs} of {mislabelled.rows.length} inputs are dated after the claimed origin; the first, the origin’s own count, is not.
    </Readout>
    <Table caption={`Both chains scored against the same outcomes, ${outcomes.join(', ')}`}
      headings={['Chain', 'Forecasts', 'MAE', 'Is the claim legitimate?']}
      rowClass={index => (index === 2 ? 'is-out' : undefined)}
      rows={[
        ['Fixed origin, recursive', recursive.predictions.join(', '), fixed(scores.recursive.mae, 2), 'Yes: it reads only the origin’s count'],
        ['Advancing origin, updated', updated.predictions.join(', '), fixed(scores.updated.mae, 2), 'Yes, as a one-day forecast reissued after each outcome'],
        ['Same numbers, first origin claimed', mislabelled.predictions.join(', '), fixed(scores.updated.mae, 2), `No: ${lateInputs} inputs postdate the claimed origin`],
      ]} />
  </Investigation>;
}

/* ======================================== §4 · a staircase of genuine rehearsals */

function OverviewDrawing({ overview, step, mode }) {
  const lanes = overview.lanes;
  const low = Math.min(...lanes.map(lane => lane.trainStart));
  const high = Math.max(...lanes.map(lane => lane.issueOrigin)) + 7;
  const ticks = niceTicks(0, high, 4).filter(value => value >= low && value <= high);
  const describe = `Whole history in day numbers, ${mode} window. `
    + lanes.map(lane => `Rehearsal issued at day ${lane.issueOrigin} trains on origins ${lane.trainStart} to ${lane.trainEnd}, ${lane.trainCount} rows`).join('. ');
  return <Canvas label={describe} height={(W, fs) => fs + 8 + lanes.length * Math.max(1.6 * fs, 24) + 2 * fs + 16}>{({ width: W, fs }) => {
    const rowH = Math.max(1.6 * fs, 24);
    const gutter = textWidth('378', fs) + 10;
    const right = W - 10;
    const x = day => gutter + (right - gutter) * (day - low) / (high - low);
    const top = fs + 8;
    const axisY = top + lanes.length * rowH + 2;
    return <>
      <Label x={gutter} y={fs}>whole history, day numbers</Label>
      {lanes.map((lane, order) => {
        const issued = order < step;
        const y = top + (order + 0.5) * rowH;
        return <g key={lane.issueOrigin}>
          <Label x={gutter - 8} y={y + 0.36 * fs} anchor="end" fill={issued ? ink.light : ink.muted}>{lane.issueOrigin}</Label>
          <rect x={x(lane.trainStart)} y={y - 0.35 * fs} width={Math.max(1, x(lane.trainEnd) - x(lane.trainStart))} height={0.7 * fs}
            fill={issued ? ink.historyFill : 'none'} stroke={issued ? ink.history : ink.cellEdge} strokeWidth="1.4"
            strokeDasharray={issued ? undefined : '4 3'} />
          {issued && <path d={diamond(x(lane.issueOrigin), y, 0.42 * fs)} fill={ink.light} />}
        </g>;
      })}
      <line x1={gutter} x2={right} y1={axisY} y2={axisY} stroke={ink.axis} strokeWidth="1.2" />
      {ticks.map(value => <g key={value}>
        <line x1={x(value)} x2={x(value)} y1={axisY} y2={axisY + 5} stroke={ink.axis} />
        <Label x={clampX(x(value), textWidth(String(value), fs), W)} y={axisY + 6 + fs} anchor="middle" fill={ink.neutral}>{value}</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

function DetailDrawing({ detail, step, horizon }) {
  const lanes = detail.lanes;
  const before = detail.daysBefore;
  const after = detail.daysAfter;
  const describe = `The last ${before} days and the next ${after} of each rehearsal, measured from its own issue day. `
    + lanes.map(lane => `Issued at day ${lane.issueOrigin}: horizon-${horizon} training rows end at ${lane.boundary.day}, ${horizon} day${horizon === 1 ? '' : 's'} before the issue day; targets ${lane.targets[0].index} to ${lane.targets.at(-1).index}`).join('. ');
  return <Canvas label={describe} height={(W, fs) => fs + 8 + lanes.length * Math.max(1.9 * fs, 30) + 3 * fs + 20}>{({ width: W, fs }) => {
    const rowH = Math.max(1.9 * fs, 30);
    const gutter = textWidth('378', fs) + 10;
    const right = W - 10;
    const x = offset => gutter + (right - gutter) * (offset + before) / (before + after);
    const top = fs + 8;
    const axisY = top + lanes.length * rowH + 2;
    const half = Math.max(4, 0.32 * fs);
    const ticks = [-before, -7, 0, after].filter((value, index, list) => list.indexOf(value) === index);
    return <>
      <Label x={gutter} y={fs}>days from each issue day</Label>
      {lanes.map((lane, order) => {
        const issued = order < step;
        const y = top + (order + 0.5) * rowH;
        return <g key={lane.issueOrigin}>
          <Label x={gutter - 8} y={y + 0.36 * fs} anchor="end" fill={issued ? ink.light : ink.muted}>{lane.issueOrigin}</Label>
          <rect x={x(-before)} y={y - 0.35 * fs} width={Math.max(1, x(-horizon) - x(-before))} height={0.7 * fs}
            fill={issued ? ink.historyFill : 'none'} stroke={issued ? ink.history : ink.cellEdge} strokeWidth="1.4"
            strokeDasharray={issued ? undefined : '4 3'} />
          <line x1={x(-horizon)} x2={x(-horizon)} y1={y - 0.6 * fs} y2={y + 0.6 * fs} stroke={ink.peach} strokeWidth="2.4" strokeDasharray="3 2" />
          {issued && <path d={diamond(x(0), y, 0.42 * fs)} fill={ink.light} />}
          {lane.targets.map(target => <rect key={target.offset} x={x(target.offset) - half / 2} y={y - half}
            width={half} height={2 * half}
            fill={issued && target.isInspected ? ink.target : 'none'} stroke={issued ? ink.target : ink.cellEdge} strokeWidth="1.4" />)}
        </g>;
      })}
      <line x1={gutter} x2={right} y1={axisY} y2={axisY} stroke={ink.axis} strokeWidth="1.2" />
      {ticks.map(value => <g key={value}>
        <line x1={x(value)} x2={x(value)} y1={axisY} y2={axisY + 5} stroke={ink.axis} />
        <Label x={clampX(x(value), textWidth('−14', fs), W)} y={axisY + 6 + fs} anchor="middle" fill={ink.neutral}>
          {value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0'}</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

export function StaircaseFigure() {
  const [mode, setMode] = useState('expanding');
  const [horizon, setHorizon] = useState(1);
  const [step, setStep] = useState(1);
  const geometry = staircaseGeometry({ mode, horizon });
  const overview = geometry.overview;
  const detail = geometry.detail;
  const current = fixtures.staircase.issueOrigins[step - 1];
  const boundaries = horizonBoundaryTable({
    issueOrigin: current,
    firstTrainOrigin: fixtures.staircase.firstTrainOrigin,
    window: mode === 'sliding' ? fixtures.staircase.window : null,
  });
  const issued = overview.lanes.slice(0, step);
  return <Investigation id="rolling-origin" kicker="Investigation" title="Where does each rehearsal's training end?">
    <Key items={[
      { name: `${mode} training rows`, colour: ink.history, mark: 'cell', fill: ink.historyFill },
      { name: 'rehearsal not yet issued', colour: ink.cellEdge, dash: '4 3', mark: 'cell', fill: ink.ground },
      { name: 'issue day', colour: ink.light, line: false, mark: 'diamond' },
      { name: 'last eligible training origin, t − h', colour: ink.peach, dash: '3 2' },
      { name: 'the seven target days; inspected one filled', colour: ink.target, mark: 'cell' },
    ]} />
    <OverviewDrawing overview={overview} step={step} mode={mode} />
    <DetailDrawing detail={detail} step={step} horizon={horizon} />
    <Controls onReset={() => { setMode('expanding'); setHorizon(1); setStep(1); }}>
      <Choice label="Training window" value={mode}
        options={[['expanding', 'expanding'], ['sliding', `sliding, ${fixtures.staircase.window} rows`]]} onChange={setMode} />
      <Slider label="Horizon h" value={horizon} min={1} max={7} onChange={setHorizon} />
      <Slider label="Rehearsals issued" value={step} min={1} max={overview.lanes.length} onChange={setStep} />
    </Controls>
    <Readout>
      Rows used at horizon {horizon}: {issued.map(lane => `${lane.trainCount} at day ${lane.issueOrigin}`).join(', ')}.
      {' '}{mode === 'expanding'
        ? 'The expanding window keeps one left edge, so the count grows with every rehearsal.'
        : `The sliding window keeps the last ${fixtures.staircase.window} rows, so the count stops growing while the eligible pool (${issued.map(lane => lane.eligibleCount).join(', ')}) still does.`}
      {' '}Forecasts already issued at {issued.map(lane => lane.issueOrigin).join(', ')} are not revised by later outcomes.
    </Readout>
    <Table caption={`Every horizon's own boundary at issue day ${current}, ${mode} window`}
      headings={['Horizon', 'Last training row', 'Rows used', 'Eligible', 'Target', 'Latest read']}
      rowClass={index => (index + 1 === horizon ? 'is-focus' : undefined)}
      rows={boundaries.map(row => [
        `h = ${row.horizon}`, String(row.lastTrainOrigin), String(row.trainCount), String(row.eligibleCount),
        String(row.targetIndex), String(row.maxObservationIndex),
      ])} />
  </Investigation>;
}

/* ======================================== §5 · the measured comparison */

export function DevelopmentFigure() {
  const rows = timeSeriesData.development.map(row => ({ ...row, label: METHOD_LABELS[row.key] }));
  const best = Math.min(...rows.map(row => row.mae));
  const highest = Math.max(...rows.map(row => row.mae));
  const describe = `Development MAE, pooled over ${rows[0].forecasts} forecasts: ` + rows.map(row => `${row.label} ${fixed(row.mae, 2)}`).join('; ') + '. Bars start at zero.';
  return <><Figure caption={<><strong>Figure 4.</strong> Development results over {rows[0].origins} Saturday origins
    and {rows[0].forecasts} forecasts, in rentals per day. Bars start at zero, so twice the bar is twice the error.
    The declared rule selects the lowest development MAE, {METHOD_LABELS[timeSeriesData.selectedMethod].toLowerCase()};
    the final period plays no part in that choice.</>}>
    <Canvas label={describe} height={(W, fs) => rows.length * (1.45 * fs + 6 + 0.9 * fs + 12) + 4}>{({ width: W, fs }) => {
      const valueW = textWidth(fixed(highest, 2), fs) + 10;
      const scale = (W - 4 - valueW) / highest;
      const block = 1.45 * fs + 6 + 0.9 * fs + 12;
      return rows.map((row, index) => {
        const y = index * block;
        const selected = row.mae === best;
        return <g key={row.key}>
          <Label x={2} y={y + fs} fill={selected ? ink.target : ink.neutral}>{row.label}</Label>
          <rect x={2} y={y + 1.45 * fs + 6} width={row.mae * scale} height={0.9 * fs} fill={selected ? ink.target : '#4d5258'} />
          <Label x={2 + row.mae * scale + 6} y={y + 1.45 * fs + 6 + 0.75 * fs} fill={selected ? ink.target : ink.light}>{fixed(row.mae, 2)}</Label>
        </g>;
      });
    }}</Canvas>
  </Figure>
    <Table caption="Development results, pooled across every origin and horizon"
      headings={['Candidate', 'MAE, rentals/day', 'RMSE, rentals/day']}
      rowClass={index => (rows[index].mae === best ? 'is-focus' : undefined)}
      rows={rows.map(row => [row.label, fixed(row.mae, 2), fixed(row.rmse, 2)])} />
  </>;
}

const FINAL_MARKS = { ridge_expanding: 'dot', naive: 'square', seasonal: 'triangle' };
const FINAL_DASH = { ridge_expanding: undefined, naive: '7 4', seasonal: '2 4' };

export function FinalFigure() {
  const series = timeSeriesData.final.map(entry => ({ key: entry.key, label: METHOD_LABELS[entry.key], values: entry.maeByHorizon }));
  const weekdays = timeSeriesData.protocol.targetWeekdays;
  const highest = Math.max(...series.flatMap(entry => entry.values));
  const top = highest * 1.08;
  const yTicks = niceTicks(0, top, 4).filter(value => value <= top);
  const coincidence = seasonalNaiveCoincidence({ historyLength: timeSeriesData.protocol.finalOriginIndices[0] + 1, period: 7, horizon: 7 });
  const describe = 'Final MAE by horizon, rentals per day. ' + series.map(entry => `${entry.label}: ${entry.values.map(value => fixedEven(value, 2)).join(', ')}`).join('. ')
    + '. At horizon 7 the naive and seven-day seasonal values are identical and share one ringed point.';
  return <><Figure caption={<><strong>Figure 5.</strong> Final MAE by horizon for the selected procedure and the two
    predeclared baselines, over {timeSeriesData.final[0].origins} later Saturday origins. Horizon 1
    is {weekdays[0]} and horizon 7 is {weekdays[6]}, so horizon and weekday are tied together: this is not a clean
    picture of difficulty against distance. The ring at horizon 7 marks the point naive and seasonal naive share.</>}>
    <Key items={series.map(entry => ({ name: entry.label, colour: methodInk[entry.key], dash: FINAL_DASH[entry.key], mark: FINAL_MARKS[entry.key] }))
      .concat([{ name: 'a point two rules share', colour: ink.light, line: false, mark: 'ring' }])} />
    <Canvas label={describe} height={(W, fs) => 1.6 * fs + 8 + Math.max(170, Math.min(280, 0.5 * W)) + 2.4 * fs + 16}>{({ width: W, fs }) => {
      const left = Math.max(...yTicks.map(value => textWidth(value.toLocaleString('en-US'), fs))) + 12;
      const right = W - 12;
      const plotTop = 1.6 * fs + 8;
      const bottom = plotTop + Math.max(170, Math.min(280, 0.5 * W));
      const x = h => left + 8 + (right - left - 16) * (h - 1) / 6;
      const y = value => bottom - (bottom - plotTop) * value / top;
      const r = Math.max(3.8, 0.26 * fs);
      return <>
        <Label x={2} y={fs} fill={ink.muted}>MAE, rentals per day</Label>
        {yTicks.map(value => <g key={value}>
          <line x1={left} x2={right} y1={y(value)} y2={y(value)} stroke={ink.grid} />
          <Label x={left - 6} y={y(value) + 0.35 * fs} anchor="end" fill={ink.neutral}>{value.toLocaleString('en-US')}</Label>
        </g>)}
        <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
        <line x1={left} x2={left} y1={plotTop} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
        {series.map(entry => <g key={entry.key}>
          <polyline fill="none" stroke={methodInk[entry.key]} strokeWidth="2" strokeDasharray={FINAL_DASH[entry.key]}
            points={entry.values.map((value, index) => `${x(index + 1).toFixed(1)},${y(value).toFixed(1)}`).join(' ')} />
          {entry.values.map((value, index) => {
            const cx = x(index + 1);
            const cy = y(value);
            const mark = FINAL_MARKS[entry.key];
            return mark === 'square' ? <rect key={index} x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill={methodInk[entry.key]} />
              : mark === 'triangle' ? <path key={index} d={`M${cx},${cy - r - 1.5} L${cx + r + 1},${cy + r} L${cx - r - 1},${cy + r} Z`} fill={methodInk[entry.key]} />
                : <circle key={index} cx={cx} cy={cy} r={r} fill={methodInk[entry.key]} />;
          })}
        </g>)}
        <circle cx={x(7)} cy={y(series.find(entry => entry.key === 'naive').values[6])} r={r + 6} fill="none" stroke={ink.light} strokeWidth="1.8" />
        {[1, 2, 3, 4, 5, 6, 7].map(h => <g key={h}>
          <line x1={x(h)} x2={x(h)} y1={bottom} y2={bottom + 5} stroke={ink.axis} />
          <Label x={x(h)} y={bottom + 6 + fs} anchor="middle" fill={ink.neutral}>{h}</Label>
        </g>)}
        <Label x={right} y={bottom + 2 * fs + 12} anchor="end" fill={ink.muted}>horizon, days ahead</Label>
      </>;
    }}</Canvas>
  </Figure>
    <Table caption="Final MAE by horizon, rentals per day, with the lowest at each horizon"
      headings={['Horizon', 'Weekday', ...series.map(entry => entry.label), 'Lowest']}
      rows={[0, 1, 2, 3, 4, 5, 6].map(index => {
        const values = series.map(entry => entry.values[index]);
        const low = Math.min(...values);
        return [`h = ${index + 1}`, weekdays[index].slice(0, 3),
          ...values.map(value => (value === low ? <strong key="b">{fixedEven(value, 2)}</strong> : fixedEven(value, 2))),
          series.filter(entry => entry.values[index] === low).map(entry => entry.label).join(' and ')];
      })} />
    <p className="ts-figure-note">At horizon 7 a seven-day season copies history position {coincidence.donor + 1}
      {' '}of {coincidence.lastIndex + 1} at the first final origin, which is the origin&apos;s own count, exactly what the
      naive rule repeats.</p>
    <Table caption="Final results pooled across all origins and horizons"
      headings={['Method', 'MAE, rentals/day', 'RMSE, rentals/day', 'Forecasts']}
      rows={timeSeriesData.final.map(entry => [METHOD_LABELS[entry.key], fixed(entry.mae, 2), fixed(entry.rmse, 2), String(entry.forecasts)])} />
  </>;
}

/* ======================================== §7 · overlapping labels and joint vectors */

const OVERLAP_DAYS = [13, 21];
const OVERLAP_CUTOFF = 20;
const OVERLAP_ROWS = [
  { title: 'one-day target, s = 19', origin: 19, from: 20, to: 20 },
  { title: 'three-day sum, s = 17', origin: 17, from: 18, to: 20 },
  { title: 'three-day sum, s = 18', origin: 18, from: 19, to: 21 },
  { title: 'seven-day vector, s = 13', origin: 13, from: 14, to: 20 },
  { title: 'seven-day vector, s = 14', origin: 14, from: 15, to: 21 },
];

export function OverlapFigure() {
  const describe = `Days ${OVERLAP_DAYS[0]} to ${OVERLAP_DAYS[1]}, a fit at the end of day ${OVERLAP_CUTOFF} with immediate reporting. `
    + OVERLAP_ROWS.map(row => `${row.title}: label days ${row.from} to ${row.to}, ${row.to <= OVERLAP_CUTOFF ? 'complete by the cutoff' : `day ${row.to} not yet observed`}`).join('. ')
    + '. The two three-day sums share days 19 and 20.';
  return <Figure caption={<><strong>Figure 6.</strong> Which training rows a fit at the end of day {OVERLAP_CUTOFF} may
    use, by output. The diamond is the row&apos;s origin; the cells are the days its label needs. A row is eligible only
    when its last needed day is complete. The two three-day sums share days 19 and 20, and the second seven-day vector
    has six of its seven outcomes but not the seventh.</>}>
    <Key items={[
      { name: 'label day observed by the cutoff', colour: ink.historyEdge, mark: 'cell', fill: ink.historyFill },
      { name: 'label day not yet observed', colour: ink.late, mark: 'hatch' },
      { name: 'row origin s', colour: ink.light, line: false, mark: 'diamond' },
    ]} />
    <Canvas label={describe} height={(W, fs) => fs + 8 + OVERLAP_ROWS.length * (fs + 8 + Math.max(1.3 * fs, 20) + 8) + fs + 8}>{({ width: W, fs }) => {
      const n = OVERLAP_DAYS[1] - OVERLAP_DAYS[0] + 1;
      const cw = (W - 4) / n;
      const ch = Math.max(1.3 * fs, 20);
      const x = day => 2 + (day - OVERLAP_DAYS[0]) * cw;
      const top = fs + 8;
      const block = fs + 8 + ch + 8;
      const cut = x(OVERLAP_CUTOFF + 1) - 1;
      const lastY = top + OVERLAP_ROWS.length * block;
      const text = `cutoff, end of day ${OVERLAP_CUTOFF}`;
      return <>
        <Label x={clampX(cut, textWidth(text, fs), W)} y={fs} anchor="middle" fill={ink.light}>{text}</Label>
        {OVERLAP_ROWS.map((row, order) => {
          const y0 = top + order * block;
          const cy = y0 + fs + 6;
          return <g key={row.title}>
            <Label x={2} y={y0 + fs}>{row.title}</Label>
            {Array.from({ length: n }, (_unused, index) => OVERLAP_DAYS[0] + index).map(day => {
              const needed = day >= row.from && day <= row.to;
              const late = needed && day > OVERLAP_CUTOFF;
              return <g key={day}>
                <rect x={x(day)} y={cy} width={cw - 2} height={ch}
                  fill={late ? ink.lateFill : needed ? ink.historyFill : ink.cell}
                  stroke={late ? ink.late : needed ? ink.historyEdge : ink.cellEdge} strokeWidth={needed ? 1.6 : 1} />
                {late && <Hatch x={x(day) + 1.5} y={cy + 1.5} width={cw - 5} height={ch - 3} colour={ink.late} />}
              </g>;
            })}
            <path d={diamond(x(row.origin) + (cw - 2) / 2, cy + ch / 2, Math.min(ch, cw) * 0.3)} fill={ink.light} />
            <line x1={cut} x2={cut} y1={cy - 5} y2={cy + ch + 5} stroke={ink.light} strokeWidth="2.2" />
          </g>;
        })}
        {Array.from({ length: n }, (_unused, index) => OVERLAP_DAYS[0] + index).map(day => <Label key={day}
          x={x(day) + (cw - 2) / 2} y={lastY + fs + 2} anchor="middle" fill={ink.neutral}>{day}</Label>)}
      </>;
    }}</Canvas>
  </Figure>;
}

/* ======================================== §7 · the scaled-error denominator */

const SCALE_HISTORY = [6, 9, 7, 12, 10];

export function ScaleFigure() {
  const diffs = SCALE_HISTORY.slice(1).map((value, index) => ({ from: SCALE_HISTORY[index], to: value, size: Math.abs(value - SCALE_HISTORY[index]) }));
  const q = diffs.reduce((sum, item) => sum + item.size, 0) / diffs.length;
  const highest = Math.max(...diffs.map(item => item.size));
  const describe = `Training history ${SCALE_HISTORY.join(', ')}. The one-step naive errors inside it are ${diffs.map(item => `|${item.to} − ${item.from}| = ${item.size}`).join(', ')}. Their mean, the scale q, is ${q}, drawn as a dashed line across the bars.`;
  return <Figure caption={<><strong>Figure 7.</strong> The scale of a mean absolute scaled error, computed from training
    history only. Each bar is the miss the naive rule would have made one step before, inside the
    history {SCALE_HISTORY.join(', ')}; their mean is <TeX>{`q=${q}`}</TeX>. A later forecast error of 4.5 rentals on
    this scale is 4.5/{q} = {fixed(4.5 / q, 1)}.</>}>
    <Canvas label={describe} height={(W, fs) => fs + 10 + Math.max(140, 9 * fs) + 2.6 * fs + 20}>{({ width: W, fs }) => {
      const gutter = textWidth(`q = ${q}`, fs) + 12;
      const plotTop = fs + 10;
      const plotH = Math.max(140, 9 * fs);
      const bottom = plotTop + plotH;
      const slot = (W - gutter - 4) / diffs.length;
      const y = value => bottom - plotH * value / (highest + 1);
      return <>
        {diffs.map((item, index) => {
          const cx = gutter + (index + 0.5) * slot;
          const bw = Math.min(slot * 0.5, 4 * fs);
          return <g key={index}>
            <rect x={cx - bw / 2} y={y(item.size)} width={bw} height={bottom - y(item.size)} fill={ink.historyFill} stroke={ink.history} strokeWidth="1.6" />
            <Label x={cx} y={y(item.size) - 6} anchor="middle" fill={ink.light}>{item.size}</Label>
            <Label x={cx} y={bottom + fs + 6} anchor="middle" fill={ink.neutral}>|{item.to}−{item.from}|</Label>
          </g>;
        })}
        <line x1={gutter - 4} x2={W - 2} y1={y(q)} y2={y(q)} stroke={ink.target} strokeWidth="2.2" strokeDasharray="6 4" />
        <Label x={gutter - 8} y={y(q) + 0.35 * fs} anchor="end" fill={ink.target}>q = {q}</Label>
        <line x1={gutter - 4} x2={W - 2} y1={bottom} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
        <Label x={W - 2} y={bottom + 2.4 * fs + 14} anchor="end" fill={ink.muted}>naive misses in training</Label>
      </>;
    }}</Canvas>
  </Figure>;
}

/** Kept so an older import of the combined figure still resolves. */
export function ComparisonFigure() {
  return <><DevelopmentFigure /><FinalFigure /></>;
}
