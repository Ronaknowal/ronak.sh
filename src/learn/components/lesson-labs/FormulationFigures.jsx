import { useState } from 'react';
import {
  Canvas, Cross, Figure, Head, Key, Label, NumberSlider, Table, clampX, fixed, ink, round, shortP, textWidth, wrapWords,
} from './FormulationShared.jsx';
import {
  AVAILABILITY_FEATURES, costThreshold, criticalQuantile, expectedLosses, flowStages, lineagePaths, optimalStock,
  rankByScore, splitLaneGeometry, stockingCost, upliftGroups,
} from '../../data/formulation-models.js';
import { formulationData } from '../../data/formulation-data.js';

/* Inline drawings for ML Problem Formulation, Baselines & Data Leakage. Each
 * one is laid out in CSS pixels at its measured width (see `Canvas`), with
 * labels on their own rows so no line, bar or dot runs through them. */

const partition = formulationData.partition;

/* ------------------------------------------------ §1 · outcome, prediction, action */

const FLOW = [
  { id: 'records', text: 'records known at the cutoff', colour: ink.text },
  { id: 'prediction', text: 'prediction: p = .32', colour: ink.blue },
  { id: 'rule', text: 'rule: call the top 50', colour: ink.text },
  { id: 'action', text: 'action: calls placed', colour: ink.text },
  { id: 'outcome', text: 'outcome, recorded later', colour: ink.rose },
];

export function ContractFlowFigure() {
  const layout = (W, fs) => {
    const gutter = 2.4 * fs;
    const x0 = gutter;
    const x1 = W - gutter;
    const lines = FLOW.map(node => wrapWords(node.text, x1 - x0 - 1.2 * fs, fs));
    let y = 4;
    const boxes = FLOW.map((node, index) => {
      const h = lines[index].length * 1.35 * fs + 0.9 * fs;
      const box = { ...node, lines: lines[index], x: x0, y, w: x1 - x0, h };
      y += h + 2.1 * fs;
      return box;
    });
    return { gutter, x0, x1, boxes, height: y - 2.1 * fs + 6 };
  };
  const describe = 'Five stages stacked from top to bottom: records known at the cutoff, a prediction p = .32, '
    + 'a rule that calls the top 50, the calls placed, and the outcome recorded later. Arrows run downwards. A violet '
    + 'dashed channel on the right returns the recorded outcome to the records, for later training. A peach dashed route '
    + 'on the left from the outcome back into the prediction is crossed out.';
  return <Figure id="contract-flow" caption={<>Read downwards for one opportunity. The model produces only the
    blue <em>prediction</em>; the <em>rule</em> turns estimates into an action set, and the rose <em>outcome</em> is
    what anyone cares about. The violet dashed channel on the right returns an outcome to the records only after it
    has been recorded, for <em>later</em> training. The peach route on the left, crossed out, is the shortcut this
    lesson is about: an outcome reaching a prediction that had to be made before it existed.</>}>
    <Key items={[
      { name: 'later training, after the outcome exists', colour: ink.violet, line: true, dash: '6 4' },
      { name: 'forbidden shortcut', colour: ink.peach, line: true, dash: '3 3' },
    ]} />
    <Canvas label={describe} maxWidth={560} height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
      const { gutter, x0, x1, boxes } = layout(W, fs);
      const mid = box => box.y + box.h / 2;
      const last = boxes[boxes.length - 1];
      const fx = W - gutter / 2;
      const bx = gutter / 2;
      return <>
        {boxes.slice(0, -1).map((box, index) => {
          const next = boxes[index + 1];
          const cx = (x0 + x1) / 2;
          return <g key={box.id}>
            <line x1={cx} x2={cx} y1={box.y + box.h} y2={next.y - 7} stroke={ink.neutral} strokeWidth="1.6" />
            <Head x={cx} y={next.y - 1} dx={0} dy={1} fill={ink.neutral} />
          </g>;
        })}
        {boxes.map(box => <g key={box.id}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="3" fill={ink.faint} stroke={box.colour === ink.text ? ink.axis : box.colour} strokeWidth="1.5" />
          {box.lines.map((line, index) => <Label key={index} x={(x0 + x1) / 2} y={box.y + 0.45 * fs + (index + 1) * 1.35 * fs - 0.3 * fs} anchor="middle" fill={box.colour}>{line}</Label>)}
        </g>)}
        <polyline points={`${x1},${mid(last)} ${fx},${mid(last)} ${fx},${mid(boxes[0])} ${x1 + 8},${mid(boxes[0])}`} fill="none" stroke={ink.violet} strokeWidth="1.8" strokeDasharray="6 4" />
        <Head x={x1 + 1} y={mid(boxes[0])} dx={-1} dy={0} fill={ink.violet} />
        <polyline points={`${x0},${mid(last)} ${bx},${mid(last)} ${bx},${mid(boxes[1])} ${x0 - 8},${mid(boxes[1])}`} fill="none" stroke={ink.peach} strokeWidth="1.8" strokeDasharray="3 3" />
        <Head x={x0 - 1} y={mid(boxes[1])} dx={1} dy={0} fill={ink.peach} />
        <Cross x={bx} y={(mid(boxes[2]) + mid(boxes[3])) / 2} size={0.42 * fs} stroke={ink.peach} />
      </>;
    }}</Canvas>
    <Table caption="What each stage holds" headings={['Stage', 'What it holds']}
      rows={FLOW.map((node, index) => [node.text, flowStages[index].detail])} />
  </Figure>;
}

/* ------------------------------------------------ §2 · a label needs its whole window */

const WINDOW_DAYS = [8, 27];
const SNAPSHOT = 20;
const WINDOW_LANES = [
  { signup: 10, event: null, text: 'day 10: negative', colour: ink.neutral },
  { signup: 18, event: null, text: 'day 18: unresolved', colour: ink.muted },
  { signup: 18, event: 19, text: 'day 18 + event: positive', colour: ink.rose },
];

export function LabelWindowFigure() {
  const describe = 'A day axis from 8 to 27 with a snapshot at the end of day 20. Three signups, each with a seven-day '
    + 'window after the signup day. Signup day 10: window days 11 to 17, entirely observed, no event: negative. Signup day 18: '
    + 'window days 19 to 25, only days 19 and 20 observed, no event yet: unresolved. Signup day 18 with an event on day 19: '
    + 'positive.';
  return <Figure id="label-window" caption={<>Each bar is one signup's seven-day window. The solid part had been
    observed by the snapshot; the dashed part was still in the future. A negative needs the whole bar solid; one
    rose event anywhere in the solid part is already a positive.</>}>
    <Key items={[
      { name: 'observed by the snapshot', colour: ink.blue, mark: 'block', fill: ink.blueFill },
      { name: 'still in the future', colour: ink.neutral, mark: 'block', fill: 'none', dash: '4 3' },
      { name: 'event', colour: ink.rose, mark: 'dot' },
      { name: 'snapshot', colour: ink.amber, line: true, dash: '4 3' },
    ]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => fs * 1.6 + WINDOW_LANES.length * fs * 3.2 + fs * 2.6 + 8}>{({ width: W, fs }) => {
      const left = 0.6 * fs;
      const right = W - 0.6 * fs;
      const x = day => left + (right - left) * (day - WINDOW_DAYS[0]) / (WINDOW_DAYS[1] - WINDOW_DAYS[0]);
      const top = fs * 1.6;
      const laneH = fs * 3.2;
      const snapX = x(SNAPSHOT + 0.5);
      const axisY = top + WINDOW_LANES.length * laneH + 4;
      const step = (x(2) - x(0)) >= textWidth('26', fs) + 6 ? 2 : 4;
      const ticks = [];
      for (let day = WINDOW_DAYS[0]; day <= WINDOW_DAYS[1]; day += step) ticks.push(day);
      const snapText = 'snapshot: end of day 20';
      return <>
        <Label x={clampX(snapX, textWidth(snapText, fs), W)} y={fs * 1.05} anchor="middle" fill={ink.amber}>{snapText}</Label>
        {WINDOW_LANES.map((lane, index) => {
          const ly = top + index * laneH + fs * 1.05;
          const by = top + index * laneH + fs * 1.55;
          const bh = 1.2 * fs;
          const start = x(lane.signup + 0.5);
          const end = x(lane.signup + 7.5);
          const seen = Math.min(end, snapX);
          return <g key={index}>
            <Label x={left} y={ly} fill={lane.colour}>{lane.text}</Label>
            <line x1={x(lane.signup)} x2={x(lane.signup)} y1={by} y2={by + bh} stroke={ink.light} strokeWidth="2" />
            {seen > start && <rect x={start} y={by} width={seen - start} height={bh} fill={ink.blueFill} stroke={ink.blue} strokeWidth="1.4" />}
            {end > snapX && <rect x={Math.max(start, snapX)} y={by} width={end - Math.max(start, snapX)} height={bh} fill="none" stroke={ink.neutral} strokeWidth="1.4" strokeDasharray="4 3" />}
            {lane.event !== null && <circle cx={x(lane.event)} cy={by + bh / 2} r={0.4 * fs} fill={ink.rose} />}
            <line x1={snapX} x2={snapX} y1={by - 4} y2={by + bh + 4} stroke={ink.amber} strokeWidth="1.8" strokeDasharray="4 3" />
          </g>;
        })}
        <line className="fm-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
        {ticks.map(day => <g key={day}>
          <line className="fm-axis" x1={x(day)} x2={x(day)} y1={axisY} y2={axisY + 4} />
          <Label x={clampX(x(day), textWidth(day, fs), W)} y={axisY + 6 + fs} anchor="middle" fill={ink.neutral}>{day}</Label>
        </g>)}
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------ §2 · one parcel, many rows */

export function UnitSplitFigure() {
  const geometry = splitLaneGeometry({});
  const names = ['random row split', 'whole parcels held out'];
  const describe = geometry.views.map((view, index) => `${names[index]}: ${view.cells.map(cell =>
    `${cell.parcel} hour ${cell.hour} ${cell.side === 'train' ? 'fit' : 'validation'}`).join(', ')}; `
    + `${view.identityOverlap} parcels on both sides`).join('. ');
  return <Figure id="unit-split" caption={<>The same nine rows, allocated two ways. In the upper split every parcel
    has hours on both sides, so validation asks about parcels the model has already seen. In the lower split
    parcel P3 is held out whole, so validation asks about a parcel the model has never met.</>}>
    <Key items={[
      { name: 'fitted on', colour: ink.blue, mark: 'block', fill: ink.blueFill },
      { name: 'scored on', colour: ink.cyan, mark: 'block', fill: ink.cyanFill, dash: '4 3' },
    ]} />
    <Canvas label={describe} maxWidth={560} height={(W, fs) => 2 * (fs * 1.6 + 3 * fs * 2.2) + fs * 1.2}>{({ width: W, fs }) => {
      const gutter = textWidth('P1', fs) + 8;
      const gap = 6;
      const cw = (W - gutter - 2 * gap - 2) / 3;
      const laneH = fs * 2.2;
      const panelH = fs * 1.6 + 3 * laneH;
      return geometry.views.map((view, panel) => {
        const y0 = panel * (panelH + fs * 1.2);
        return <g key={panel}>
          <Label x={0} y={y0 + fs * 1.05} fill={ink.text} weight={600}>{`${names[panel]}: ${view.identityOverlap} shared`}</Label>
          {geometry.parcels.map((parcel, row) => <Label key={parcel} x={0} y={y0 + fs * 1.6 + row * laneH + laneH / 2 + 0.3 * fs} fill={ink.neutral}>{parcel}</Label>)}
          {view.cells.map(cell => {
            const fit = cell.side === 'train';
            const cx = gutter + cell.hourIndex * (cw + gap);
            const cy = y0 + fs * 1.6 + cell.parcelIndex * laneH + 3;
            return <g key={cell.id}>
              <rect x={cx} y={cy} width={cw} height={laneH - 6} rx="2" fill={fit ? ink.blueFill : ink.cyanFill}
                stroke={fit ? ink.blue : ink.cyan} strokeWidth="1.4" strokeDasharray={fit ? undefined : '4 3'} />
              <Label x={cx + cw / 2} y={cy + (laneH - 6) / 2 + 0.35 * fs} anchor="middle" fill={fit ? ink.blue : ink.cyan}>{`h${cell.hour} ${fit ? 'fit' : 'val'}`}</Label>
            </g>;
          })}
        </g>;
      });
    }}</Canvas>
    <Table caption="The same nine rows, counted two ways"
      headings={['Allocation', 'Fit rows', 'Scored rows', 'Fit parcels', 'Scored parcels', 'Parcels on both sides']}
      rows={geometry.views.map((view, index) => [names[index], view.trainRows, view.validationRows,
        view.distinctTrainParcels, view.distinctValidationParcels, view.identityOverlap ? view.sharedParcels.join(', ') : 'none'])} />
  </Figure>;
}

/* ------------------------------------------------ §4 · where the cheaper action flips */

const FP_COST = 3;
export const startFnCost = 9;

export function ThresholdCostFigure() {
  const [fnCost, setFnCost] = useState(startFnCost);
  const [resets, setResets] = useState(0);
  const threshold = costThreshold(FP_COST, fnCost);
  const top = Math.max(FP_COST, fnCost);
  const describe = `Two straight lines against the probability p from 0 to 1. Acting costs ${FP_COST} times (1 − p), falling from ${FP_COST} to 0. `
    + `Waiting costs ${fnCost} times p, rising from 0 to ${fnCost}. They cross at p = ${round(threshold, 4)}, marked on the axis.`;
  return <figure className="fm-figure" data-figure="threshold-cost">
    <Key items={[
      { name: `acting: ${FP_COST}(1 − p)`, colour: ink.blue, line: true },
      { name: `waiting: ${fnCost}p`, colour: ink.violet, line: true, dash: '6 4' },
      { name: 'crossing', colour: ink.amber, mark: 'dot' },
    ]} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => Math.min(16 * fs, 0.62 * W) + 5.4 * fs}>{({ width: W, height: H, fs }) => {
      const box = { left: textWidth('15', fs) + 10, right: W - 0.8 * fs, top: 2.6 * fs, bottom: H - 3.2 * fs };
      const x = p => box.left + (box.right - box.left) * p;
      const y = v => box.bottom - (box.bottom - box.top) * v / top;
      const yTicks = top <= 6 ? [0, 2, 4, 6].filter(v => v <= top) : [0, 5, 10, 15].filter(v => v <= top);
      const cy = y(FP_COST * (1 - threshold));
      return <>
        <Label x={2} y={fs * 1.05} fill={ink.neutral}>expected loss</Label>
        <line className="fm-axis" x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} />
        <line className="fm-axis" x1={box.left} x2={box.left} y1={box.top} y2={box.bottom} />
        {yTicks.map(v => <g key={v}>
          <line className="fm-axis" x1={box.left - 5} x2={box.left} y1={y(v)} y2={y(v)} />
          <Label x={box.left - 8} y={y(v) + 0.35 * fs} anchor="end" fill={ink.neutral}>{v}</Label>
        </g>)}
        {[0, 0.5, 1].map(p => <g key={p}>
          <line className="fm-axis" x1={x(p)} x2={x(p)} y1={box.bottom} y2={box.bottom + 4} />
          <Label x={clampX(x(p), textWidth(shortP(p), fs), W)} y={box.bottom + 6 + fs} anchor="middle" fill={ink.neutral}>{p === 0 ? '0' : p === 1 ? '1' : '.5'}</Label>
        </g>)}
        <Label x={box.right} y={box.bottom + 2.4 * fs + 4} anchor="end" fill={ink.neutral}>probability p</Label>
        <line x1={x(0)} y1={y(FP_COST)} x2={x(1)} y2={y(0)} stroke={ink.blue} strokeWidth="2.4" />
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(fnCost)} stroke={ink.violet} strokeWidth="2.4" strokeDasharray="6 4" />
        <line x1={x(threshold)} x2={x(threshold)} y1={cy + 6} y2={box.bottom} stroke={ink.amber} strokeWidth="1.6" strokeDasharray="4 3" />
        <circle cx={x(threshold)} cy={cy} r={0.38 * fs} fill={ink.amber} />
      </>;
    }}</Canvas>
    <div className="fm-controls">
      <NumberSlider key={`cost-${resets}`} label="false-negative cost" value={fnCost} min={1} max={15} onChange={setFnCost} />
      <button type="button" className="fm-reset" onClick={() => { setFnCost(startFnCost); setResets(count => count + 1); }}>Reset</button>
    </div>
    <p className="fm-readout" aria-live="polite">
      With a false-positive cost of {FP_COST} and a false-negative cost of {fnCost}, the lines cross
      at p = {FP_COST}/{FP_COST + fnCost} = {round(threshold, 4)}. To the right of the crossing, acting has the smaller
      expected loss.{fnCost === FP_COST ? ' The costs are equal, so this is the familiar .5.' : ''}
    </p>
  </figure>;
}

/* ------------------------------------------------ §5 · two boundaries */

const SEGMENTS = [
  [{ id: 'development', rows: partition.developmentRows, colour: ink.neutral, fill: ink.faint },
    { id: 'reserved', rows: partition.reservedRows, colour: ink.peach, fill: ink.peachFill, dash: '4 3' }],
  [{ id: 'fit', rows: partition.trainRows, colour: ink.blue, fill: ink.blueFill },
    { id: 'validation', rows: partition.validationRows, colour: ink.cyan, fill: ink.cyanFill }],
];
const FAMILY_NAMES = {
  customer: 'customer attributes', history: 'earlier campaign history', credit: 'credit indicators', duration: 'call duration',
};

export function FittingBoundaryFigure() {
  const describePartition = `A bar of ${partition.sourceRows} rows divided into ${partition.developmentRows} development and `
    + `${partition.reservedRows} reserved. Beneath it, on the same scale, the development rows are divided into `
    + `${partition.trainRows} fit and ${partition.validationRows} validation rows.`;
  const describeTime = 'Four feature families on a time line with the call marked. Customer attributes, earlier campaign history '
    + 'and credit indicators end before the call; call duration begins at the call and exists only afterwards.';
  return <Figure id="fitting-boundary" caption={<>Two different boundaries. The upper drawing is <em>which rows</em> a
    fitted transformation may read: the second bar sits inside the development part of the first, on one scale, and
    the {partition.reservedRows} reserved rows receive no score anywhere on this page. The lower drawing is <em>when</em> a
    value exists. Fitting the imputer and scaler only on the fit rows respects the first boundary and does nothing about
    the second.</>}>
    <Canvas label={describePartition} maxWidth={760} height={(W, fs) => 2 * (1.6 * fs + 1.6 * fs) + 0.6 * fs}>{({ width: W, fs }) => {
      const scale = (W - 2) / partition.sourceRows;
      const bh = 1.6 * fs;
      return SEGMENTS.map((bar, row) => {
        let cursor = 1;
        const y0 = row * (bh + 1.6 * fs) + 2;
        return <g key={row}>{bar.map(segment => {
          const x0 = cursor;
          const w = segment.rows * scale;
          cursor += w;
          const count = segment.rows.toLocaleString('en-US');
          return <g key={segment.id}>
            <rect x={x0} y={y0} width={w} height={bh} rx="2" fill={segment.fill} stroke={segment.colour} strokeWidth="1.4" strokeDasharray={segment.dash} />
            {textWidth(count, fs) + 6 < w && <Label x={x0 + w / 2} y={y0 + bh / 2 + 0.35 * fs} anchor="middle" fill={segment.colour}>{count}</Label>}
            <Label x={clampX(x0 + w / 2, textWidth(segment.id, fs), W)} y={y0 + bh + 1.15 * fs} anchor="middle" fill={segment.colour}>{segment.id}</Label>
          </g>;
        })}</g>;
      });
    }}</Canvas>
    <Canvas label={describeTime} maxWidth={760} height={(W, fs) => AVAILABILITY_FEATURES.length * 2.9 * fs + 2.4 * fs}>{({ width: W, fs }) => {
      const callX = 0.62 * W;
      const laneH = 2.9 * fs;
      const axisY = AVAILABILITY_FEATURES.length * laneH + 2;
      return <>
        {AVAILABILITY_FEATURES.map((family, index) => {
          const before = family.side === 'before';
          const ly = index * laneH + 1.05 * fs;
          const by = index * laneH + 1.45 * fs;
          const bh = 1.1 * fs;
          const name = FAMILY_NAMES[family.id];
          return <g key={family.id}>
            <Label x={before ? 1 : clampX(callX, textWidth(name, fs), W, 'start')} y={ly} fill={before ? ink.blue : ink.peach}>{name}</Label>
            <rect x={before ? 1 : callX} y={by} width={before ? callX - 1 : W - callX - 1} height={bh} rx="2"
              fill={before ? ink.blueFill : ink.peachFill} stroke={before ? ink.blue : ink.peach} strokeWidth="1.4" strokeDasharray={before ? undefined : '4 3'} />
            <line x1={callX} x2={callX} y1={by - 3} y2={by + bh + 3} stroke={ink.amber} strokeWidth="2" strokeDasharray="4 3" />
          </g>;
        })}
        <line className="fm-axis" x1={1} x2={W - 1} y1={axisY} y2={axisY} />
        <line x1={callX} x2={callX} y1={axisY - 5} y2={axisY + 5} stroke={ink.amber} strokeWidth="2" />
        <Label x={clampX(callX, textWidth('the call', fs), W)} y={axisY + 6 + fs} anchor="middle" fill={ink.amber}>the call</Label>
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------ §5 · the measured scores */

const procedureName = { prior: 'prior', candidate: 'candidate', duration: '+ duration' };
const procedureInk = {
  prior: { colour: ink.neutral, fill: ink.faint },
  candidate: { colour: ink.blue, fill: ink.blueFill },
  duration: { colour: ink.peach, fill: ink.peachFill, dash: '4 3' },
};
const METRICS = [
  { key: 'averagePrecision', title: 'average precision, higher is better', domain: 0.5, digits: 4, ticks: [0, 0.25, 0.5] },
  { key: 'logLoss', title: 'log loss, lower is better', domain: 0.4, digits: 4, ticks: [0, 0.2, 0.4] },
];
const validationIds = formulationData.validation.ids;
const targetById = Object.fromEntries(validationIds.map((id, index) => [id, formulationData.validation.targets[index]]));
const rankedTop = {
  prior: rankByScore({ ids: validationIds, scores: validationIds.map(() => partition.trainPrior) }).slice(0, partition.capacity),
  candidate: rankByScore({ ids: validationIds, scores: formulationData.validation.scores.candidate }).slice(0, partition.capacity),
  duration: rankByScore({ ids: validationIds, scores: formulationData.validation.scores.duration }).slice(0, partition.capacity),
};

export function ResultsFigure() {
  const procedures = formulationData.procedures;
  const describe = METRICS.map(metric => `${metric.title}: ${procedures.map(p => `${procedureName[p.id]} ${fixed(p[metric.key], 4)}`).join(', ')}`).join('. ')
    + `. Then, for each procedure, its top ${partition.capacity} validation opportunities in rank order, filled where the customer subscribed: `
    + procedures.map(p => `${procedureName[p.id]} ${p.top50Positives}`).join(', ') + '.';
  return <Figure id="results" caption={<>Each metric has its own axis and its own direction. The lower rows are
    each procedure's actual top {partition.capacity} in rank order, a filled square for each customer who subscribed.
    The prior's {procedures[0].top50Positives} are the source-row tie rule at work: all its scores are equal. The
    peach dashed row scores best everywhere and uses an input the requested prediction could not have had.</>}>
    <Key items={[
      { name: 'constant prior', colour: ink.neutral, mark: 'block', fill: ink.faint },
      { name: 'candidate', colour: ink.blue, mark: 'block', fill: ink.blueFill },
      { name: 'uses call duration', colour: ink.peach, mark: 'block', fill: ink.peachFill, dash: '4 3' },
      { name: 'subscribed', colour: ink.rose, mark: 'dot' },
    ]} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => {
      const cols = W >= 52 * 1.0 * fs ? 50 : 25;
      const cell = Math.min(1.1 * fs, (W - 2) / cols);
      const stripH = 1.4 * fs + (partition.capacity / cols) * cell + 0.5 * fs;
      return METRICS.length * (1.5 * fs + 3 * 1.7 * fs + 2.2 * fs) + 1.4 * fs + 3 * stripH;
    }}>{({ width: W, fs }) => {
      const gutter = textWidth('+ duration', fs) + 8;
      const right = W - textWidth('0.4617', fs) - 8;
      const rowH = 1.7 * fs;
      const panelH = 1.5 * fs + 3 * rowH + 2.2 * fs;
      const out = [];
      METRICS.forEach((metric, panel) => {
        const y0 = panel * panelH;
        const x = value => gutter + (right - gutter) * value / metric.domain;
        out.push(<Label key={`t${panel}`} x={0} y={y0 + 1.05 * fs} fill={ink.text} weight={600}>{metric.title}</Label>);
        procedures.forEach((procedure, row) => {
          const y = y0 + 1.5 * fs + row * rowH;
          const style = procedureInk[procedure.id];
          const value = procedure[metric.key];
          out.push(<g key={`${panel}-${procedure.id}`}>
            <Label x={gutter - 8} y={y + 0.5 * rowH + 0.35 * fs} anchor="end" fill={style.colour}>{procedureName[procedure.id]}</Label>
            <rect x={gutter} y={y + 0.15 * rowH} width={Math.max(1, x(value) - gutter)} height={0.7 * rowH} rx="2"
              fill={style.fill} stroke={style.colour} strokeWidth="1.4" strokeDasharray={style.dash} />
            <Label x={x(value) + 6} y={y + 0.5 * rowH + 0.35 * fs} fill={style.colour}>{fixed(value, metric.digits).replace(/0+$/, '')}</Label>
          </g>);
        });
        const axisY = y0 + 1.5 * fs + 3 * rowH + 2;
        out.push(<line key={`a${panel}`} className="fm-axis" x1={gutter} x2={right} y1={axisY} y2={axisY} />);
        metric.ticks.forEach(value => out.push(<g key={`k${panel}-${value}`}>
          <line className="fm-axis" x1={x(value)} x2={x(value)} y1={axisY} y2={axisY + 4} />
          <Label x={clampX(x(value), textWidth(shortP(value), fs), W)} y={axisY + 5 + fs} anchor="middle" fill={ink.neutral}>{value === 0 ? '0' : shortP(value)}</Label>
        </g>));
      });
      const cols = W >= 52 * fs ? 50 : 25;
      const cell = Math.min(1.1 * fs, (W - 2) / cols);
      const stripTop = METRICS.length * panelH + 1.4 * fs;
      const stripH = 1.4 * fs + (partition.capacity / cols) * cell + 0.5 * fs;
      out.push(<Label key="st" x={0} y={stripTop - 0.3 * fs} fill={ink.text} weight={600}>{`top ${partition.capacity} in rank order`}</Label>);
      procedures.forEach((procedure, row) => {
        const y0 = stripTop + row * stripH;
        const style = procedureInk[procedure.id];
        out.push(<Label key={`s${row}`} x={0} y={y0 + 1.15 * fs} fill={style.colour}>{`${procedureName[procedure.id]}: ${procedure.top50Positives} of ${partition.capacity}`}</Label>);
        rankedTop[procedure.id].forEach((id, index) => {
          const cx = 1 + (index % cols) * cell;
          const cy = y0 + 1.4 * fs + Math.floor(index / cols) * cell;
          const positive = targetById[id] === 1;
          out.push(<rect key={`c${row}-${id}`} x={cx + 1} y={cy + 1} width={cell - 2} height={cell - 2} rx="1"
            fill={positive ? ink.rose : 'none'} stroke={positive ? ink.rose : ink.axis} strokeWidth="1" />);
        });
      });
      return out;
    }}</Canvas>
    <Table caption="Every measured number, with whether the inputs exist before the call"
      headings={['Procedure', 'Inputs exist before the call?', 'Average precision', 'Log loss', 'Correct at .5', `Subscriptions in the top ${partition.capacity}`]}
      rowClass={index => (procedures[index].id === 'duration' ? 'is-muted' : undefined)}
      rows={procedures.map(procedure => [
        procedure.label,
        procedure.id === 'duration' ? 'no: final call duration' : 'proposed, not established by this file',
        fixed(procedure.averagePrecision, 6), fixed(procedure.logLoss, 6),
        `${procedure.correct}/${partition.validationRows}`, procedure.top50Positives,
      ])} />
  </Figure>;
}

/* ------------------------------------------------ §6 · three routes for a shortcut */

const lineageInk = { temporal: ink.peach, preprocessing: ink.blue, selection: ink.violet };

export function LineageFigure() {
  const describe = lineagePaths.map(path => `${path.role}: ${path.nodes.map(node => node.join(' ')).join(' → ')}`).join('. ');
  const layout = (W, fs) => {
    const longest = Math.max(...lineagePaths.flatMap(path => path.nodes.flatMap(node => node.map(line => textWidth(line, fs)))));
    const across = (W - 2 * 2.4 * fs) / 3 >= longest + 1.2 * fs;
    const nodeH = 2 * 1.35 * fs + 0.8 * fs;
    const pathH = across ? 1.6 * fs + nodeH + 1.4 * fs : 1.6 * fs + 3 * nodeH + 2 * 1.8 * fs + 1.4 * fs;
    return { across, nodeH, pathH, height: lineagePaths.length * pathH };
  };
  return <Figure id="lineage" caption={<>Three different things called leakage, each followed left to right (or top to
    bottom) in the direction information travels. Only the blue middle path is repaired by fitting the transformation
    inside a pipeline; the peach path is a feature-definition problem and the violet path is a procedure problem.</>}>
    <Canvas label={describe} maxWidth={760} height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
      const { across, nodeH, pathH } = layout(W, fs);
      return lineagePaths.map((path, index) => {
        const colour = lineageInk[path.kind];
        const y0 = index * pathH;
        const nodeW = across ? (W - 2 * 2.4 * fs - 2) / 3 : Math.min(W - 2, Math.max(...path.nodes.flatMap(node => node.map(line => textWidth(line, fs)))) + 2 * fs);
        const nodes = path.nodes.map((lines, position) => (across
          ? { lines, x: 1 + position * (nodeW + 2.4 * fs), y: y0 + 1.6 * fs }
          : { lines, x: 1, y: y0 + 1.6 * fs + position * (nodeH + 1.8 * fs) }));
        return <g key={path.id}>
          <Label x={0} y={y0 + 1.05 * fs} fill={colour} weight={600}>{path.role}</Label>
          {nodes.slice(0, -1).map((node, position) => {
            const next = nodes[position + 1];
            if (across) {
              const y = node.y + nodeH / 2;
              return <g key={position}><line x1={node.x + nodeW} x2={next.x - 7} y1={y} y2={y} stroke={colour} strokeWidth="1.6" />
                <Head x={next.x - 1} y={y} dx={1} dy={0} fill={colour} /></g>;
            }
            const cx = node.x + nodeW / 2;
            return <g key={position}><line x1={cx} x2={cx} y1={node.y + nodeH} y2={next.y - 7} stroke={colour} strokeWidth="1.6" />
              <Head x={cx} y={next.y - 1} dx={0} dy={1} fill={colour} /></g>;
          })}
          {nodes.map((node, position) => <g key={position}>
            <rect x={node.x} y={node.y} width={nodeW} height={nodeH} rx="3" fill={ink.faint} stroke={colour} strokeWidth="1.4" />
            {node.lines.map((line, row) => <Label key={row} x={node.x + nodeW / 2} y={node.y + 0.4 * fs + (row + 1) * 1.35 * fs - 0.3 * fs} anchor="middle" fill={ink.text}>{line}</Label>)}
          </g>)}
        </g>;
      });
    }}</Canvas>
    <Table caption="The same three paths, with the repair each one needs" headings={['Path', 'What travels', 'Repair']}
      rows={lineagePaths.map(path => [path.role, path.title, path.repair])} />
  </Figure>;
}

/* ------------------------------------------------ §8 · propensity against impact */

const DEMANDS = [10, 20];
const DEMAND_PROBABILITIES = [0.5, 0.5];
const UNDERAGE = 3;
const OVERAGE = 1;

export function UpliftFigure() {
  const groups = upliftGroups.map(group => ({ ...group, increment: group.calledProbability - group.notCalledProbability }));
  const byCalled = [...groups].sort((a, b) => b.calledProbability - a.calledProbability)[0].id;
  const byIncrement = [...groups].sort((a, b) => b.increment - a.increment)[0].id;
  const describe = groups.map(group => `group ${group.id}: ${shortP(group.calledProbability)} if called, `
    + `${shortP(group.notCalledProbability)} if not, a difference of ${shortP(group.increment)}`).join('; ')
    + `. Highest probability under a call: group ${byCalled}. Largest difference: group ${byIncrement}.`;
  return <Figure id="uplift" caption={<>Both groups on one probability axis. Ranking by the chance of subscribing
    when called puts group {byCalled} first; ranking by how much the call changes that chance, the amber bracket,
    puts group {byIncrement} first. These are invented potential-outcome probabilities: the bank file records one
    outcome per customer under one historical policy and identifies no counterfactual.</>}>
    <Key items={[
      { name: 'if called', colour: ink.blue, mark: 'block', fill: ink.blueFill },
      { name: 'if not called', colour: ink.violet, mark: 'block', fill: 'none', dash: '4 3' },
      { name: 'difference due to the call', colour: ink.amber, line: true },
    ]} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => groups.length * (1.5 * fs + 3 * 1.6 * fs + 0.6 * fs) + 2.4 * fs}>{({ width: W, fs }) => {
      const gutter = 2;
      const right = W - textWidth('+.35', fs) - 10;
      const x = p => gutter + (right - gutter) * p;
      const rowH = 1.6 * fs;
      const groupH = 1.5 * fs + 3 * rowH + 0.6 * fs;
      const out = [];
      groups.forEach((group, index) => {
        const y0 = index * groupH;
        out.push(<Label key={`g${group.id}`} x={0} y={y0 + 1.05 * fs} fill={ink.text} weight={600}>{`group ${group.id}`}</Label>);
        const bars = [
          { value: group.calledProbability, colour: ink.blue, fill: ink.blueFill },
          { value: group.notCalledProbability, colour: ink.violet, fill: 'none', dash: '4 3' },
        ];
        bars.forEach((bar, row) => {
          const y = y0 + 1.5 * fs + row * rowH;
          out.push(<g key={`${group.id}${row}`}>
            <rect x={gutter} y={y + 0.15 * rowH} width={x(bar.value) - gutter} height={0.7 * rowH} rx="2" fill={bar.fill} stroke={bar.colour} strokeWidth="1.4" strokeDasharray={bar.dash} />
            <Label x={x(bar.value) + 6} y={y + 0.5 * rowH + 0.35 * fs} fill={bar.colour}>{shortP(bar.value)}</Label>
          </g>);
        });
        const by = y0 + 1.5 * fs + 2 * rowH + 0.5 * rowH;
        const from = x(group.notCalledProbability);
        const to = x(group.calledProbability);
        out.push(<g key={`b${group.id}`}>
          <line x1={from} x2={to} y1={by} y2={by} stroke={ink.amber} strokeWidth="2.2" />
          <line x1={from} x2={from} y1={by - 5} y2={by + 5} stroke={ink.amber} strokeWidth="2" />
          <line x1={to} x2={to} y1={by - 5} y2={by + 5} stroke={ink.amber} strokeWidth="2" />
          <Label x={to + 8} y={by + 0.35 * fs} fill={ink.amber}>{`+${shortP(group.increment)}`}</Label>
        </g>);
      });
      const axisY = groups.length * groupH + 2;
      out.push(<line key="axis" className="fm-axis" x1={gutter} x2={right} y1={axisY} y2={axisY} />);
      [0, 0.5, 1].forEach(p => out.push(<g key={`t${p}`}>
        <line className="fm-axis" x1={x(p)} x2={x(p)} y1={axisY} y2={axisY + 4} />
        <Label x={clampX(x(p), textWidth('.5', fs), W)} y={axisY + 5 + fs} anchor="middle" fill={ink.neutral}>{p === 0 ? '0' : p === 1 ? '1' : '.5'}</Label>
      </g>));
      return out;
    }}</Canvas>
  </Figure>;
}

export function StockingTable() {
  const costs = DEMANDS.map(stock => ({
    stock,
    cost: stockingCost({ stock, demands: DEMANDS, probabilities: DEMAND_PROBABILITIES, underageCost: UNDERAGE, overageCost: OVERAGE }),
  }));
  const best = optimalStock({ demands: DEMANDS, probabilities: DEMAND_PROBABILITIES, underageCost: UNDERAGE, overageCost: OVERAGE });
  return <Table caption={`Demand is ${DEMANDS.join(' or ')}, each with probability .5; a missing part costs ${UNDERAGE} and an unused part ${OVERAGE}`}
    headings={['Stock', 'Expected cost']}
    rowClass={index => (costs[index].stock === best.stock ? 'is-focus' : undefined)}
    rows={costs.map(entry => [entry.stock, round(entry.cost, 6)])} />;
}

export const stockingFacts = {
  underage: UNDERAGE,
  overage: OVERAGE,
  critical: criticalQuantile(UNDERAGE, OVERAGE),
  best: optimalStock({ demands: DEMANDS, probabilities: DEMAND_PROBABILITIES, underageCost: UNDERAGE, overageCost: OVERAGE }).stock,
  costs: DEMANDS.map(stock => stockingCost({ stock, demands: DEMANDS, probabilities: DEMAND_PROBABILITIES, underageCost: UNDERAGE, overageCost: OVERAGE })),
};
export { expectedLosses };
