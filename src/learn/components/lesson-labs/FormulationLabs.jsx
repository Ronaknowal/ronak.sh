import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Canvas, Key, Label, NumberSlider, Select, Table, asInput, clampX, fixed, ink, round, textWidth,
} from './FormulationShared.jsx';
import { latestKnown, rankByScore, selectionMetrics, timelineFixture, withArrival } from '../../data/formulation-models.js';
import { formulationData } from '../../data/formulation-data.js';

/* ============================================================ §3 · the timeline */

const DOMAIN = [0, 12];
const DELAYED = { entity: 'sensor_A', event: 4, version: 1 };
/* The program in the same section allows events up to 9 units old; the lab starts there. */
const startTimeline = { cutoff: timelineFixture.cutoff, arrival: 8, maximumAge: 9 };
const sensorName = entity => entity.replace('sensor_', '');
const recordName = record => `${sensorName(record.entity)} · event ${record.event} · v${record.version}`;

function timelineState({ cutoff, arrival, maximumAge }) {
  const fixture = withArrival(timelineFixture, { ...DELAYED, available: arrival });
  return { fixture, lookup: latestKnown({ ...fixture, cutoff, maximumAge }) };
}

function TimelineDrawing({ cutoff, maximumAge, fixture, lookup }) {
  const describe = `A time axis from 0 to 12 with one lane per calibration record. `
    + fixture.records.map(record => `${recordName(record)}, value ${record.value}: event at ${record.event}, `
      + `available from ${record.available}`).join('; ')
    + `. The cutoff is at ${cutoff}; the age limit admits events from ${cutoff - maximumAge} to ${cutoff}. `
    + (lookup.selected ? `${recordName(lookup.selected.record)} is selected.` : 'No record qualifies.');
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => fs * 1.6 + fixture.records.length * fs * 3.5 + fs * 2.6 + 8}>
    {({ width: W, fs }) => {
      const left = 0.6 * fs;
      const right = W - 0.6 * fs;
      const x = value => left + (right - left) * (value - DOMAIN[0]) / (DOMAIN[1] - DOMAIN[0]);
      const top = fs * 1.6;
      const laneH = fs * 3.5;
      const labelY = index => top + index * laneH + fs * 1.05;
      const markY = index => top + index * laneH + fs * 2.4;
      const axisY = top + fixture.records.length * laneH + 4;
      const step = (x(1) - x(0)) >= textWidth('12', fs) + 6 ? 1 : 2;
      const ticks = [];
      for (let value = DOMAIN[0]; value <= DOMAIN[1]; value += step) ticks.push(value);
      const windowFrom = Math.max(DOMAIN[0], cutoff - maximumAge);
      const cutText = `cutoff ${cutoff}`;
      return <>
        <Label x={clampX(x(cutoff), textWidth(cutText, fs), W)} y={fs * 1.05} anchor="middle" fill={ink.amber}>{cutText}</Label>
        {fixture.records.map((record, index) => {
          const entry = lookup.assessed[index];
          const selected = entry.key === lookup.selectedKey;
          const other = !entry.entityMatch;
          const colour = selected ? ink.amber : other ? ink.muted : entry.eligible ? ink.text : ink.muted;
          const dot = other ? ink.muted : entry.eligible ? ink.light : ink.axis;
          const diamond = other ? ink.muted : entry.eligible ? ink.cyan : ink.axis;
          const y = markY(index);
          const r = 0.42 * fs;
          const text = `${recordName(record)} = ${record.value}`;
          return <g key={entry.key}>
            <Label x={left} y={labelY(index)} fill={colour} weight={selected ? 600 : undefined}>{text}</Label>
            {/* the admissible event window, drawn inside the mark row only */}
            {!other && <rect x={x(windowFrom)} y={y - 0.75 * fs} width={Math.max(1, x(cutoff) - x(windowFrom))} height={1.5 * fs} fill={ink.blueFill} />}
            <line x1={x(record.event)} x2={x(record.available)} y1={y} y2={y} stroke={dot} strokeWidth="1.6" strokeDasharray="3 3" />
            <circle cx={x(record.event)} cy={y} r={r} fill={dot} />
            <path d={`M${x(record.available)},${y - r * 1.6} L${x(record.available) + r * 1.6},${y} L${x(record.available)},${y + r * 1.6} L${x(record.available) - r * 1.6},${y} Z`}
              fill="none" stroke={diamond} strokeWidth="1.8" />
            <line x1={x(cutoff)} x2={x(cutoff)} y1={y - 0.85 * fs} y2={y + 0.85 * fs} stroke={ink.amber} strokeWidth="1.8" strokeDasharray="4 3" />
            {selected && <rect x={left - 0.3 * fs} y={y - fs} width={right - left + 0.6 * fs} height={2 * fs} rx="3" fill="none" stroke={ink.amber} strokeWidth="1.8" />}
          </g>;
        })}
        <line className="fm-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
        <line x1={x(cutoff)} x2={x(cutoff)} y1={axisY - 6} y2={axisY + 6} stroke={ink.amber} strokeWidth="2" />
        {ticks.map(value => <g key={value}>
          <line className="fm-axis" x1={x(value)} x2={x(value)} y1={axisY} y2={axisY + 4} />
          <Label x={clampX(x(value), textWidth(value, fs), W)} y={axisY + 6 + fs} anchor="middle" fill={ink.neutral}>{value}</Label>
        </g>)}
      </>;
    }}
  </Canvas>;
}

export function TimelineLab() {
  const [state, setState] = useState(startTimeline);
  const [resets, setResets] = useState(0);
  const { fixture, lookup } = timelineState(state);
  const set = patch => setState(current => ({ ...current, ...patch }));
  const newest = fixture.records
    .filter(record => record.entity === fixture.entity && record.event <= state.cutoff)
    .reduce((best, record) => (best === null || record.event > best.event ? record : best), null);
  const newestEntry = newest ? lookup.assessed.find(entry => entry.record === newest) : null;
  const windowFrom = state.cutoff - state.maximumAge;
  const sentence = lookup.selected
    ? <>At cutoff {state.cutoff}, {recordName(lookup.selected.record)} is selected: value <strong>{lookup.value}</strong>.
      {newestEntry && newestEntry.key !== lookup.selectedKey
        ? <> The newest event at or before the cutoff is {recordName(newest)}, but it is not usable: {newestEntry.reasons[0].replace(/sensor_/g, 'sensor ')}.</>
        : <> Here the newest event is also the newest knowledge.</>}</>
    : <>At cutoff {state.cutoff} with events admitted from {asInput(windowFrom)}, no record for sensor A qualifies,
      so the answer is a missing calibration, not a substitute value.</>;
  return <Investigation id="formulation-timeline" kicker="Investigation" title="Move the cutoff or the arrival; watch which record is usable">
    <Key items={[
      { name: 'event time', colour: ink.light, mark: 'dot' },
      { name: 'available-at time', colour: ink.cyan, mark: 'diamond' },
      { name: 'cutoff', colour: ink.amber, line: true, dash: '4 3' },
      { name: 'admitted event ages', colour: ink.blue, mark: 'block', fill: ink.blueFill },
    ]} />
    <TimelineDrawing cutoff={state.cutoff} maximumAge={state.maximumAge} fixture={fixture} lookup={lookup} />
    <div className="fm-controls">
      <NumberSlider key={`cutoff-${resets}`} label="prediction cutoff" value={state.cutoff} min={0} max={12} onChange={value => set({ cutoff: value })} />
      <NumberSlider key={`arrival-${resets}`} label="A · event 4 arrives at" value={state.arrival} min={4} max={12} onChange={value => set({ arrival: value })} />
      <NumberSlider key={`age-${resets}`} label="maximum event age" value={state.maximumAge} min={0} max={12} onChange={value => set({ maximumAge: value })} />
      <button type="button" className="fm-reset" onClick={() => { setState(startTimeline); setResets(count => count + 1); }}>Reset</button>
    </div>
    <p className="fm-readout" aria-live="polite">{sentence}</p>
    <Table caption="Every record against the four conditions"
      headings={['Record', 'Value', 'Sensor A?', 'Event in the age window?', 'Arrived by the cutoff?', 'Verdict']}
      rowClass={index => (lookup.assessed[index].key === lookup.selectedKey ? 'is-focus' : lookup.assessed[index].eligible ? undefined : 'is-muted')}
      rows={lookup.assessed.map(entry => [
        recordName(entry.record), entry.record.value,
        entry.entityMatch ? 'yes' : 'no',
        entry.notInFuture && entry.withinAge ? 'yes' : 'no',
        entry.known ? 'yes' : 'no',
        entry.key === lookup.selectedKey ? 'selected' : entry.eligible ? 'eligible, older' : entry.reasons[0].replace(/sensor_/g, 'sensor '),
      ])} />
  </Investigation>;
}

/* ============================================================ §5 · capacity */

const validationIds = formulationData.validation.ids;
const targetById = Object.fromEntries(validationIds.map((id, index) => [id, formulationData.validation.targets[index]]));
const totalPositives = formulationData.partition.validationPositives;
const trainPrior = formulationData.partition.trainPrior;
const RANKINGS = {
  candidate: { name: 'candidate model', order: rankByScore({ ids: validationIds, scores: formulationData.validation.scores.candidate }) },
  prior: { name: 'constant prior', order: rankByScore({ ids: validationIds, scores: validationIds.map(() => trainPrior) }) },
  duration: { name: 'with call duration', order: rankByScore({ ids: validationIds, scores: formulationData.validation.scores.duration }) },
};
const SHOWN = 100;

function RankDrawing({ source, capacity }) {
  const order = RANKINGS[source].order.slice(0, SHOWN);
  const metrics = selectionMetrics({ order: RANKINGS[source].order, capacity, targetById, totalPositives });
  const describe = `The first ${SHOWN} of ${validationIds.length} validation opportunities ranked by the ${RANKINGS[source].name}, `
    + `one square each in rank order, filled where the customer subscribed. The first ${capacity} are inside the capacity line `
    + `and contain ${metrics.positivesFound} subscriptions.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => {
    const cols = W >= 30 * fs ? 20 : 10;
    const gutter = textWidth('100', fs) + 6;
    const cell = Math.min(2.2 * fs, (W - gutter - 2) / cols);
    return 6 + (SHOWN / cols) * cell + fs * 2.2;
  }}>{({ width: W, fs }) => {
      const cols = W >= 30 * fs ? 20 : 10;
      const gutter = textWidth('100', fs) + 6;
      const cell = Math.min(2.2 * fs, (W - gutter - 2) / cols);
      const pad = Math.max(1.5, cell * 0.14);
      const top = 6;
      const at = rank => ({ x: gutter + ((rank - 1) % cols) * cell, y: top + Math.floor((rank - 1) / cols) * cell });
      const rows = SHOWN / cols;
      /* the capacity boundary: a stepped line after the last selected cell */
      const k = Math.min(capacity, SHOWN);
      const kr = Math.floor((k - 1) / cols);
      const kc = (k - 1) % cols;
      const x0 = gutter;
      const x1 = gutter + cols * cell;
      const boundary = k === SHOWN ? null
        : kc === cols - 1
          ? `M${x0},${top + (kr + 1) * cell} L${x1},${top + (kr + 1) * cell}`
          : `M${x0},${top + (kr + 1) * cell} L${gutter + (kc + 1) * cell},${top + (kr + 1) * cell} L${gutter + (kc + 1) * cell},${top + kr * cell} L${x1},${top + kr * cell}`;
      const footY = top + rows * cell + fs * 1.4;
      return <>
        {Array.from({ length: rows }, (_, row) => <Label key={row} x={gutter - 6} y={top + row * cell + cell / 2 + 0.35 * fs} anchor="end" fill={ink.muted}>{row * cols + 1}</Label>)}
        {order.map((id, index) => {
          const rank = index + 1;
          const { x, y } = at(rank);
          const positive = targetById[id] === 1;
          const inside = rank <= capacity;
          return <rect key={id} x={x + pad} y={y + pad} width={cell - 2 * pad} height={cell - 2 * pad} rx="1.5"
            fill={positive ? ink.rose : 'none'} stroke={positive ? ink.rose : inside ? ink.neutral : ink.axis}
            strokeWidth={inside ? 1.4 : 1} opacity={inside ? 1 : 0.55} />;
        })}
        {boundary && <path d={boundary} fill="none" stroke={ink.amber} strokeWidth="2.6" />}
        <Label x={gutter} y={footY} fill={ink.muted}>{`ranks 1–${SHOWN} of ${validationIds.length}`}</Label>
      </>;
    }}</Canvas>;
}

export function CapacityLab() {
  const [source, setSource] = useState('candidate');
  const [capacity, setCapacity] = useState(formulationData.partition.capacity);
  const [resets, setResets] = useState(0);
  const metrics = selectionMetrics({ order: RANKINGS[source].order, capacity, targetById, totalPositives });
  const all = Object.entries(RANKINGS).map(([id, ranking]) => ({
    id, name: ranking.name, ...selectionMetrics({ order: ranking.order, capacity, targetById, totalPositives }),
  }));
  return <Investigation id="formulation-capacity" kicker="Investigation" title="Move the capacity line down a ranked list">
    <Key items={[
      { name: 'subscribed', colour: ink.rose, mark: 'block' },
      { name: 'did not subscribe', colour: ink.neutral, mark: 'block', fill: 'none' },
      { name: 'capacity line', colour: ink.amber, line: true },
    ]} />
    <RankDrawing source={source} capacity={capacity} />
    <div className="fm-controls">
      <Select label="rank by" value={source} onChange={setSource}
        options={Object.entries(RANKINGS).map(([id, ranking]) => [id, ranking.name])} />
      <NumberSlider key={`capacity-${resets}`} label="calling capacity" value={capacity} min={1} max={SHOWN} onChange={setCapacity} />
      <button type="button" className="fm-reset" onClick={() => { setSource('candidate'); setCapacity(formulationData.partition.capacity); setResets(count => count + 1); }}>Reset</button>
    </div>
    <p className="fm-readout" aria-live="polite">
      The {capacity} selected by the {RANKINGS[source].name} contain {metrics.positivesFound} subscriptions:
      precision {metrics.positivesFound}/{capacity} = {round(metrics.precision, 3)}, recall {metrics.positivesFound}/{totalPositives} = {round(metrics.recall, 3)}.
      {source === 'prior' && <> Every score is the same number, {fixed(trainPrior, 4)}, so this order is the source-row tie rule, not a learned ranking.</>}
      {source === 'duration' && <> This ranking uses the final call duration, which does not exist until the call has ended.</>}
    </p>
    <Table caption={`All three rankings at capacity ${capacity}`}
      headings={['Ranking', 'Subscriptions selected', 'Precision', 'Recall']}
      rowClass={index => (all[index].id === source ? 'is-focus' : undefined)}
      rows={all.map(row => [row.name, row.positivesFound, round(row.precision, 3), round(row.recall, 3)])} />
  </Investigation>;
}
