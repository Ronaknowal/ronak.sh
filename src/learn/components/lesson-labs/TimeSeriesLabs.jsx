import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Arrow, Canvas, Choice, Controls, Key, Label, Readout, Slider, Table, asInput, clampX, fixed, ink,
  methodInk, niceTicks, rentals, textWidth, tickStep,
} from './TimeSeriesShared.jsx';
import {
  BASELINE_DESCRIPTIONS, BASELINE_RULES, RULE_LABELS, baselineForecasts, compareScores, eligibilityRows,
  errorSummary, fixtures, forecastRequest, shortDay, weekdayName,
} from '../../data/timeseries-models.js';
import { timeSeriesData } from '../../data/timeseries-data.js';

const SOURCE_COUNTS = timeSeriesData.series.counts;
const SOURCE_DATES = timeSeriesData.series.dates;

/* ============================================ §2 · which observation feeds this forecast? */

const DONOR_START = { fifth: fixtures.toy.history[4], period: 2, horizon: 3 };
const DONOR_HORIZONS = 8;

function DonorDrawing({ history, rules, period, horizon }) {
  const donor = rules.seasonalDonors[horizon - 1];
  const T = history.length;
  const describe = `History ${history.join(', ')} at positions 1 to ${T}, then the origin. The seasonal rule with season length ${period} copies the last ${period} observed values in order. Its forecasts for horizons 1 to ${DONOR_HORIZONS} are ${rules.seasonal.join(', ')}. Horizon ${horizon} copies position ${donor + 1}, value ${history[donor]}.`;
  return <Canvas label={describe} height={(W, fs) => {
    const ch = Math.max(1.5 * fs, 24);
    return 2.3 * fs + 14 + ch + Math.max(3 * fs, 44) + ch + 2.4 * fs + 18;
  }}>{({ width: W, fs }) => {
    const ch = Math.max(1.5 * fs, 24);
    const cw = (W - 4) / DONOR_HORIZONS;
    const cell = index => 2 + index * cw;
    const yPos = 2.3 * fs + 6;
    const y1 = 2.3 * fs + 14;
    const y2 = y1 + ch + Math.max(3 * fs, 44);
    const divider = cell(T) - 2;
    const copiedFrom = T - period;
    return <>
      <Label x={2} y={fs}>history, positions 1–{T}</Label>
      {history.map((value, index) => {
        const isDonor = index === donor;
        return <g key={`h${index}`}>
          <Label x={cell(index) + (cw - 4) / 2} y={yPos} anchor="middle" fill={ink.muted}>{index + 1}</Label>
          <rect x={cell(index)} y={y1} width={cw - 4} height={ch} fill={ink.historyFill}
            stroke={isDonor ? ink.target : ink.historyEdge} strokeWidth={isDonor ? 3 : 1.2} />
          <Label x={cell(index) + (cw - 4) / 2} y={y1 + ch / 2 + 0.36 * fs} anchor="middle"
            fill={isDonor ? ink.target : ink.light} weight={isDonor ? 600 : undefined}>{asInput(value)}</Label>
        </g>;
      })}
      {/* the copied block: the last m observed values */}
      <rect x={cell(copiedFrom)} y={y1 + ch + 3} width={cell(T) - cell(copiedFrom) - 4} height={4} fill={ink.prediction} />
      <line x1={divider} x2={divider} y1={y1 - 4} y2={y1 + ch + 4} stroke={ink.light} strokeWidth="2.2" />
      <Label x={divider + 6} y={y1 + ch / 2 + 0.36 * fs} fill={ink.light}>origin</Label>
      <Arrow x1={cell(donor) + (cw - 4) / 2} y1={y1 + ch + 10}
        x2={cell(horizon - 1) + (cw - 4) / 2} y2={y2 - 3} colour={ink.target} width={2.2} />
      {rules.seasonal.map((value, index) => {
        const inspected = index === horizon - 1;
        return <g key={`f${index}`}>
          <rect x={cell(index)} y={y2} width={cw - 4} height={ch} fill={ink.cell}
            stroke={inspected ? ink.target : ink.prediction} strokeWidth={inspected ? 3 : 1.2} />
          <Label x={cell(index) + (cw - 4) / 2} y={y2 + ch / 2 + 0.36 * fs} anchor="middle"
            fill={inspected ? ink.target : ink.prediction} weight={inspected ? 600 : undefined}>{asInput(value)}</Label>
          <Label x={cell(index) + (cw - 4) / 2} y={y2 + ch + fs + 2} anchor="middle" fill={ink.muted}>h{index + 1}</Label>
        </g>;
      })}
      <Label x={2} y={y2 + ch + 2.4 * fs + 12}>seasonal forecast, horizons 1–{DONOR_HORIZONS}</Label>
    </>;
  }}</Canvas>;
}

export function SeasonalDonorLab() {
  const [state, setState] = useState(DONOR_START);
  const history = fixtures.toy.history.map((value, index) => (index === 4 ? state.fifth : value));
  const future = fixtures.toy.future;
  const rules = baselineForecasts({ history, horizon: DONOR_HORIZONS, period: state.period });
  const donor = rules.seasonalDonors[state.horizon - 1];
  const T = history.length;
  const scored = Object.fromEntries(BASELINE_RULES.map(rule =>
    [rule, errorSummary(future, rules[rule].slice(0, future.length))]));
  const set = patch => setState(current => ({ ...current, ...patch }));
  return <Investigation id="seasonal-donor" kicker="Investigation" title="Which observation feeds this forecast?">
    <Key items={[
      { name: 'observed history', colour: ink.historyEdge, mark: 'cell', fill: ink.historyFill },
      { name: 'copied block, the last m values', colour: ink.prediction },
      { name: 'seasonal forecast', colour: ink.prediction, mark: 'cell' },
      { name: 'inspected horizon and the value it copies', colour: ink.target, mark: 'cell' },
    ]} />
    <DonorDrawing history={history} rules={rules} period={state.period} horizon={state.horizon} />
    <Controls onReset={() => setState(DONOR_START)}>
      <Slider label="Horizon h" value={state.horizon} min={1} max={DONOR_HORIZONS} onChange={horizon => set({ horizon })} />
      <Slider label="Season length m" value={state.period} min={1} max={T} onChange={period => set({ period })} />
      <Slider label="Value at position 5" value={state.fifth} min={0} max={40} onChange={fifth => set({ fifth })} />
    </Controls>
    <Readout>
      Horizon {state.horizon} copies position {donor + 1}, value {asInput(history[donor])}: counting from zero,
      {' '}{T} − {state.period} + (({state.horizon} − 1) mod {state.period}) = {donor}.
      {state.period === 1 ? ' With m = 1 the seasonal rule repeats the last value, which is the naive rule.' : ''}
      {' '}Against the four outcomes {future.join(', ')}, seasonal naive scores MAE {fixed(scored.seasonal.mae, 2)}
      {' '}and naive {fixed(scored.naive.mae, 2)}.
    </Readout>
    <Table caption={`The four rules on the history ${history.join(', ')}, scored on horizons 1–4 against ${future.join(', ')}`}
      headings={['Rule', 'Forecasts, h1–h4', 'Carries forward', 'MAE']}
      rowClass={index => (BASELINE_RULES[index] === 'seasonal' ? 'is-focus' : undefined)}
      rows={BASELINE_RULES.map(rule => [
        rule === 'seasonal' ? `${RULE_LABELS[rule]}, m = ${state.period}` : RULE_LABELS[rule],
        rules[rule].slice(0, 4).map(value => asInput(Number(value.toFixed(3)))).join(', '),
        BASELINE_DESCRIPTIONS[rule],
        fixed(scored[rule].mae, 2),
      ])} />
  </Investigation>;
}

/* ============================================ §3 · which rows may this fit contain? */

const OFFERED = fixtures.eligibility.origins;
const ELIGIBILITY_HORIZON = fixtures.eligibility.horizon;
const ELIGIBILITY_START = { cutoff: fixtures.eligibility.cutoff, delay: fixtures.eligibility.delay };
const CUTOFF_RANGE = [10, 16];
const DELAY_RANGE = [0, 3];
const AXIS_DAYS = [0, 19];

function EligibilityDrawing({ rows, cutoff, delay }) {
  const describe = `Offered training origins ${OFFERED[0]} to ${OFFERED.at(-1)}, horizon ${ELIGIBILITY_HORIZON}, reporting delay ${delay}, cutoff at the end of day ${cutoff}. `
    + rows.map(row => `Origin ${row.origin}: features days ${row.features[0]}–${row.latestFeatureDay}, target day ${row.targetDay}, label arrives day ${row.labelArrival}, ${row.eligible ? 'eligible' : 'not eligible'}`).join('. ');
  return <Canvas label={describe} height={(W, fs) => 1.4 * fs + 8 + rows.length * Math.max(1.7 * fs, 26) + 2.6 * fs + 14}>{({ width: W, fs }) => {
    const rowH = Math.max(1.7 * fs, 26);
    const gutter = textWidth('s = 12', fs) + 10;
    const right = W - 10;
    const x = day => gutter + (right - gutter) * (day - AXIS_DAYS[0]) / (AXIS_DAYS[1] - AXIS_DAYS[0]);
    const top = 1.4 * fs + 8;
    const rowY = index => top + (index + 0.5) * rowH;
    const axisY = top + rows.length * rowH + 4;
    const cutX = x(cutoff + 0.5);
    const cutText = `cutoff, end of day ${cutoff}`;
    const step = tickStep(x(1) - x(0), textWidth('18', fs), [1, 2, 3, 5]);
    const ticks = [];
    for (let day = 0; day <= AXIS_DAYS[1]; day += step) ticks.push(day);
    const r = Math.max(5.5, 0.38 * fs);
    return <>
      <Label x={clampX(cutX, textWidth(cutText, fs), W)} y={fs} anchor="middle" fill={ink.light}>{cutText}</Label>
      {rows.map((row, index) => {
        const y = rowY(index);
        const arrived = row.eligible;
        return <g key={row.origin}>
          <Label x={gutter - 8} y={y + 0.36 * fs} anchor="end" fill={arrived ? ink.light : ink.muted}>s = {row.origin}</Label>
          <rect x={x(row.features[0] - 0.4)} y={y - 0.3 * fs} width={x(row.latestFeatureDay + 0.4) - x(row.features[0] - 0.4)}
            height={0.6 * fs} fill={ink.historyFill} stroke={ink.history} strokeWidth="1.4" />
          <path d={`M${x(row.origin)},${y - r - 1} L${x(row.origin) + r + 1},${y} L${x(row.origin)},${y + r + 1} L${x(row.origin) - r - 1},${y} Z`}
            fill={ink.light} />
          {row.labelArrival > row.targetDay
            && <Arrow x1={x(row.targetDay) + r} y1={y} x2={x(row.labelArrival) - r - 1} y2={y}
              colour={arrived ? ink.history : ink.late} dash={arrived ? undefined : '4 3'} width={1.8} head={6} />}
          <circle cx={x(row.targetDay)} cy={y} r={r} fill={ink.targetFill} stroke={ink.target} strokeWidth="2" />
          {row.labelArrival > row.targetDay && <circle cx={x(row.labelArrival)} cy={y} r={r}
            fill={arrived ? ink.history : ink.ground} stroke={arrived ? ink.history : ink.late} strokeWidth="2" />}
        </g>;
      })}
      <line x1={cutX} x2={cutX} y1={1.4 * fs} y2={axisY} stroke={ink.light} strokeWidth="2" />
      <line x1={gutter} x2={right} y1={axisY} y2={axisY} stroke={ink.axis} strokeWidth="1.2" />
      {ticks.map(day => <g key={day}>
        <line x1={x(day)} x2={x(day)} y1={axisY} y2={axisY + 5} stroke={ink.axis} />
        <Label x={clampX(x(day), textWidth(String(day), fs), W)} y={axisY + 6 + fs} anchor="middle" fill={ink.neutral}>{day}</Label>
      </g>)}
      <Label x={right} y={axisY + 2.2 * fs + 10} anchor="end" fill={ink.muted}>day</Label>
    </>;
  }}</Canvas>;
}

export function EligibilityLab() {
  const [state, setState] = useState(ELIGIBILITY_START);
  const rows = eligibilityRows({ origins: OFFERED, cutoff: state.cutoff, horizon: ELIGIBILITY_HORIZON, delay: state.delay });
  const eligible = rows.filter(row => row.eligible).map(row => row.origin);
  const latest = state.cutoff - ELIGIBILITY_HORIZON - state.delay;
  const set = patch => setState(current => ({ ...current, ...patch }));
  return <Investigation id="eligible-rows" kicker="Investigation" title="Which training rows may this fit contain?">
    <Key items={[
      { name: 'feature window (latest three counts that had arrived)', colour: ink.history, mark: 'cell', fill: ink.historyFill },
      { name: 'row origin s', colour: ink.light, line: false, mark: 'diamond' },
      { name: 'target day', colour: ink.target, line: false, mark: 'ring' },
      { name: 'label arrived by the cutoff', colour: ink.history, line: false, mark: 'dot' },
      { name: 'label still in transit', colour: ink.late, dash: '4 3', mark: 'ring' },
    ]} />
    <EligibilityDrawing rows={rows} cutoff={state.cutoff} delay={state.delay} />
    <Controls onReset={() => setState(ELIGIBILITY_START)}>
      <Slider label="Cutoff day" value={state.cutoff} min={CUTOFF_RANGE[0]} max={CUTOFF_RANGE[1]} onChange={cutoff => set({ cutoff })} />
      <Slider label="Reporting delay d, days" value={state.delay} min={DELAY_RANGE[0]} max={DELAY_RANGE[1]} onChange={delay => set({ delay })} />
    </Controls>
    <Readout>
      A row needs s + {ELIGIBILITY_HORIZON} + {state.delay} ≤ {state.cutoff}, so s ≤ {latest}.
      {' '}{eligible.length
        ? `Eligible origins: ${eligible.join(', ')} (${eligible.length} of ${rows.length}).`
        : `No offered origin qualifies; the earliest, ${OFFERED[0]}, would need a cutoff of ${OFFERED[0] + ELIGIBILITY_HORIZON + state.delay}.`}
      {' '}Each feature window ends at s − {state.delay}{state.delay ? ', because the delay holds back the features as well as the label' : ''}.
    </Readout>
    <Table caption={`Every offered row at cutoff ${state.cutoff}, horizon ${ELIGIBILITY_HORIZON}, delay ${state.delay}`}
      headings={['Origin s', 'Feature days', 'Target day', 'Label arrives', `s + ${ELIGIBILITY_HORIZON} + ${state.delay} ≤ ${state.cutoff}?`]}
      rowClass={index => (rows[index].eligible ? undefined : 'is-out')}
      rows={rows.map(row => [
        String(row.origin),
        `${row.features[0]}–${row.latestFeatureDay}`,
        String(row.targetDay),
        String(row.labelArrival),
        `${row.labelArrival} ${row.eligible ? '≤' : '>'} ${state.cutoff}: ${row.eligible ? 'eligible' : 'not yet'}`,
      ])} />
  </Investigation>;
}

/* ============================================ §5 · a real week, forecast and scored */

const DEVELOPMENT_ORIGINS = timeSeriesData.protocol.developmentOriginIndices;
const SHOWN_DAYS = 14;
const REQUEST_START = { origin: fixtures.request.origin, period: fixtures.request.period };
const PERIOD_OPTIONS = [['1', '1 day (naive)'], ['7', '7 days'], ['14', '14 days']];

function RequestDrawing({ request, origin, period }) {
  const start = origin - SHOWN_DAYS + 1;
  const end = origin + 7;
  const historyIndices = Array.from({ length: SHOWN_DAYS }, (_unused, index) => start + index);
  const donors = new Set(request.rules.seasonalDonors.filter(index => index >= start));
  const values = [...historyIndices.map(index => SOURCE_COUNTS[index]), ...request.actual, ...request.forecasts.seasonal, ...request.forecasts.naive];
  const top = Math.max(...values) * 1.08;
  const yTicks = niceTicks(0, top, 4).filter(value => value <= top);
  const describe = `Recorded daily rentals for the ${SHOWN_DAYS} days ending at the origin ${request.originDate} (${request.originWeekday}), then the next seven days. `
    + `The seasonal rule with season length ${period} copies ${[...donors].length} of the drawn days and forecasts ${request.forecasts.seasonal.map(rentals).join(', ')}; `
    + `naive repeats ${rentals(request.forecasts.naive[0])}. The recorded outcomes were ${request.actual.map(rentals).join(', ')}.`;
  return <Canvas label={describe} height={(W, fs) => 1.6 * fs + 10 + Math.max(150, Math.min(260, W * 0.45)) + 2.6 * fs + 22}>{({ width: W, fs }) => {
    const left = Math.max(...yTicks.map(value => textWidth(value.toLocaleString('en-US'), fs))) + 12;
    const right = W - 8;
    const plotTop = 1.6 * fs + 10;
    const bottom = plotTop + Math.max(150, Math.min(260, W * 0.45));
    const r = Math.max(3.5, 0.24 * fs);
    const inner = r + 8;
    const x = index => left + inner + (right - left - 2 * inner) * (index - start) / (end - start);
    const y = value => bottom - (bottom - plotTop) * value / top;
    const line = list => list.map(([a, b]) => `${x(a).toFixed(1)},${y(b).toFixed(1)}`).join(' ');
    const cutX = (x(origin) + x(origin + 1)) / 2;
    const originText = `origin ${shortDay(request.originDate).slice(4)}`;
    const futureIdx = request.targetIndices;
    return <>
      {yTicks.map(value => <g key={value}>
        <line x1={left} x2={right} y1={y(value)} y2={y(value)} stroke={ink.grid} />
        <Label x={left - 6} y={y(value) + 0.35 * fs} anchor="end" fill={ink.neutral}>{value.toLocaleString('en-US')}</Label>
      </g>)}
      <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
      <line x1={left} x2={left} y1={plotTop} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
      <polyline fill="none" stroke={ink.history} strokeWidth="2" points={line(historyIndices.map(index => [index, SOURCE_COUNTS[index]]))} />
      <polyline fill="none" stroke={ink.light} strokeWidth="1.4" strokeDasharray="2 4" points={line(futureIdx.map((index, k) => [index, request.actual[k]]))} />
      <polyline fill="none" stroke={methodInk.naive} strokeWidth="2" strokeDasharray="7 4" points={line(futureIdx.map((index, k) => [index, request.forecasts.naive[k]]))} />
      <polyline fill="none" stroke={methodInk.seasonal} strokeWidth="2" points={line(futureIdx.map((index, k) => [index, request.forecasts.seasonal[k]]))} />
      {historyIndices.map(index => <g key={index}>
        <circle cx={x(index)} cy={y(SOURCE_COUNTS[index])} r={r} fill={ink.history} />
        {donors.has(index) && <circle cx={x(index)} cy={y(SOURCE_COUNTS[index])} r={r + 4} fill="none" stroke={ink.target} strokeWidth="2" />}
      </g>)}
      {futureIdx.map((index, k) => <g key={index}>
        <circle cx={x(index)} cy={y(request.actual[k])} r={r} fill={ink.light} />
        <rect x={x(index) - r} y={y(request.forecasts.naive[k]) - r} width={2 * r} height={2 * r} fill={methodInk.naive} />
        <path d={`M${x(index)},${y(request.forecasts.seasonal[k]) - r - 1.5} L${x(index) + r + 1},${y(request.forecasts.seasonal[k]) + r} L${x(index) - r - 1},${y(request.forecasts.seasonal[k]) + r} Z`} fill={methodInk.seasonal} />
      </g>)}
      <line x1={cutX} x2={cutX} y1={plotTop - 4} y2={bottom} stroke={ink.light} strokeWidth="2" />
      <Label x={clampX(cutX, textWidth(originText, fs), W)} y={fs} anchor="middle" fill={ink.light}>{originText}</Label>
      <Label x={left} y={bottom + fs + 8} fill={ink.neutral}>{shortDay(SOURCE_DATES[start]).slice(4)}</Label>
      <Label x={right} y={bottom + fs + 8} anchor="end" fill={ink.neutral}>{shortDay(SOURCE_DATES[end]).slice(4)}</Label>
      <Label x={right} y={bottom + 2.4 * fs + 16} anchor="end" fill={ink.muted}>rentals per day</Label>
    </>;
  }}</Canvas>;
}

export function ForecastRequestLab() {
  const [state, setState] = useState(REQUEST_START);
  const request = forecastRequest({ counts: SOURCE_COUNTS, dates: SOURCE_DATES, origin: state.origin, period: state.period, horizon: 7 });
  const seasonal = request.summaries.seasonal;
  const naive = request.summaries.naive;
  const verdict = compareScores(seasonal.mae, naive.mae);
  /* The gap is taken from the two printed (rounded) scores so the three numbers agree. */
  const shownGap = Math.abs(Math.round(seasonal.mae) - Math.round(naive.mae));
  const set = patch => setState(current => ({ ...current, ...patch }));
  return <Investigation id="real-request" kicker="Investigation" title="Does a weekly copy beat the last value this week?">
    <Key items={[
      { name: 'recorded history', colour: ink.history, mark: 'dot' },
      { name: 'days the seasonal rule copies', colour: ink.target, line: false, mark: 'ring' },
      { name: 'seasonal forecast', colour: methodInk.seasonal, mark: 'triangle' },
      { name: 'naive forecast', colour: methodInk.naive, dash: '7 4', mark: 'square' },
      { name: 'recorded outcome', colour: ink.light, dash: '2 4', mark: 'dot' },
    ]} />
    <RequestDrawing request={request} origin={state.origin} period={state.period} />
    <Controls onReset={() => setState(REQUEST_START)}>
      <Choice label="Forecast origin (a Saturday)" value={String(state.origin)}
        options={DEVELOPMENT_ORIGINS.map(origin => [String(origin), `${SOURCE_DATES[origin]} ${weekdayName(SOURCE_DATES[origin]).slice(0, 3)}`])}
        onChange={value => set({ origin: Number(value) })} />
      <Choice label="Season length" value={String(state.period)} options={PERIOD_OPTIONS}
        onChange={value => set({ period: Number(value) })} />
    </Controls>
    <Readout>
      Issued {request.originDate} ({request.originWeekday}). Season length {state.period}: MAE {rentals(seasonal.mae)} rentals a
      day; naive: {rentals(naive.mae)}.{' '}
      {state.period === 1
        ? 'A season of one day is the naive rule, so the two forecasts coincide and the scores are equal.'
        : `The seasonal rule is ${verdict === 'lower' ? 'better' : verdict === 'higher' ? 'worse' : 'exactly as good'} this week, ${shownGap ? `by ${rentals(shownGap)} rentals a day` : 'by less than one rental a day'}.`}
    </Readout>
    <Table caption={`The seven forecasts issued ${request.originDate}, the day each one copied, and the recorded outcome`}
      headings={['Horizon', 'Target day', 'Copied from', 'Forecast', 'Recorded', 'Its error', 'Naive error']}
      rows={request.forecasts.seasonal.map((value, index) => [
        `h = ${index + 1}`,
        shortDay(request.targetDates[index]),
        shortDay(request.donors[index].date),
        rentals(value),
        rentals(request.actual[index]),
        rentals(seasonal.rows[index].absolute),
        rentals(naive.rows[index].absolute),
      ])} />
  </Investigation>;
}
