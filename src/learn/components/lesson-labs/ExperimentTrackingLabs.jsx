import { useState } from 'react';
import { trainingHistory, classifyMetricEvent } from '../../data/experiment-tracking-models.js';
import { Investigation } from './LessonInvestigation.jsx';
import { Arrow, Box, ButtonChoice, Canvas, Choice, Key, Label, NumberSlider, boxSize, ink, niceTicks, round, textWidth } from './experiment-tracking-reading-flow/TrackingShared.jsx';
import { LineageFigure } from './experiment-tracking-reading-flow/TrackingFigures.jsx';

/* The experiment-tracking lesson's two investigations. Each reads: drawing, controls,
 * live readout. Colour roles are declared in experiment-tracking-reading-flow/TrackingShared.jsx. */

/** Kept for any older import: the §1 provenance drawing. */
export const TrackingLineageFigure = LineageFigure;

/* ============================================================ §3 comparison axis */

const RATE = 0.1;
const UPDATES = 10;
const BATCH_A = 2;

function BudgetPlot({ first, second, axis, batchB }) {
  const maxX = axis === 'step' ? UPDATES : Math.max(first.at(-1).examples, second.at(-1).examples);
  const ticks = niceTicks(0, maxX, 5);
  const axisName = axis === 'step' ? 'optimizer updates' : 'examples processed';
  const describe = `Train loss on all four rows (0 to 6) against ${axisName} (0 to ${maxX}). Run A, batch 2, solid blue with round marks, ends at ${first.at(-1)[axis]} with loss ${round(first.at(-1).loss, 4)}. Run B, batch ${batchB}, dashed peach with square marks, ends at ${second.at(-1)[axis]} with loss ${round(second.at(-1).loss, 4)}. Both start at loss 5.5.`;
  return <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
    const left = textWidth('6', fs) + 1.0 * fs;
    const top = 1.6 * fs;
    const plotH = Math.max(9 * fs, Math.min(0.55 * (W - left), 15 * fs));
    return { left, top, bottom: top + plotH, height: top + plotH + 6 + 2.8 * fs };
  }}>{({ width: W, fs, left, top, bottom }) => {
    const right = W - 1.2 * fs;
    const sx = value => left + (right - left) * value / maxX;
    const sy = value => bottom - (bottom - top) * value / 6;
    const mark = 0.22 * fs;
    return <>
      <line className="et-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
      <line className="et-axis" x1={left} x2={left} y1={top} y2={bottom} />
      {[0, 2, 4, 6].map(value => <g key={`y${value}`}>
        <line className="et-axis" x1={left - 5} x2={left} y1={sy(value)} y2={sy(value)} />
        <Label x={left - 8} y={sy(value) + 0.35 * fs} anchor="end">{value}</Label>
      </g>)}
      {ticks.map(value => <g key={`x${value}`}>
        <line className="et-axis" x1={sx(value)} x2={sx(value)} y1={bottom} y2={bottom + 5} />
        <Label x={sx(value)} y={bottom + 6 + fs} anchor="middle">{round(value)}</Label>
      </g>)}
      <Label x={right} y={top - 0.6 * fs} anchor="end" fill={ink.muted}>y: train loss, all four rows</Label>
      <Label x={(left + right) / 2} y={bottom + 6 + 2.3 * fs} anchor="middle" fill={ink.muted}>{axisName}</Label>
      <polyline points={first.map(row => `${sx(row[axis])},${sy(row.loss)}`).join(' ')} fill="none" stroke={ink.input} strokeWidth="1.8" />
      {first.map(row => <circle key={`a${row.step}`} cx={sx(row[axis])} cy={sy(row.loss)} r={mark * 1.1} fill={ink.input} />)}
      <polyline points={second.map(row => `${sx(row[axis])},${sy(row.loss)}`).join(' ')} fill="none" stroke={ink.output} strokeWidth="1.8" strokeDasharray="7 5" />
      {second.map(row => <rect key={`b${row.step}`} x={sx(row[axis]) - mark} y={sy(row.loss) - mark} width={2 * mark} height={2 * mark} fill={ink.output} />)}
    </>;
  }}</Canvas>;
}

export function TrackingBudgetLab() {
  const [batchB, setBatchB] = useState(4);
  const [axis, setAxis] = useState('step');
  const first = trainingHistory(BATCH_A, RATE, UPDATES);
  const second = trainingHistory(batchB, RATE, UPDATES);
  const lastA = first.at(-1), lastB = second.at(-1);
  const shared = Math.min(lastA.examples, lastB.examples);
  const rowA = first.find(row => row.examples === shared);
  const rowB = second.find(row => row.examples === shared);
  const leader = (lossA, lossB) => (lossA < lossB ? 'Run A' : 'Run B');
  let note;
  if (batchB === BATCH_A) note = 'Same batch size and the same rows in the same order: the two histories coincide on either axis.';
  else if (axis === 'step') note = `At update 10, ${leader(lastA.loss, lastB.loss)} has the lower loss.`;
  else if (rowA && rowB) note = `At ${shared} examples, Run A (after update ${rowA.step}) has loss ${round(rowA.loss, 4)} and Run B (after update ${rowB.step}) ${round(rowB.loss, 4)}: ${leader(rowA.loss, rowB.loss)} is ahead on this axis.`;
  else note = 'The two runs never record the same example count, so read each curve at its own marks.';
  if (batchB === 3) note += ' Batch size 3 takes three rows, then the one row left in the pass, so ten updates process 20 examples.';
  return <Investigation id="tracking-budget" kicker="Investigation" title="Which run is ahead depends on the horizontal axis">
    <Key items={[
      { name: `Run A · batch ${BATCH_A}`, colour: ink.input, mark: 'line' },
      { name: `Run B · batch ${batchB}`, colour: ink.output, mark: 'line', dash: '7 5' },
    ]} />
    <BudgetPlot first={first} second={second} axis={axis} batchB={batchB} />
    <div className="et-controls">
      <NumberSlider label="Run B batch size" value={batchB} onChange={setBatchB} min={1} max={4} step={1} decimals={0} />
      <ButtonChoice label="Horizontal axis" value={axis} onChange={setAxis}
        options={[['step', 'Optimizer updates'], ['examples', 'Examples processed']]} />
    </div>
    <p className="et-readout" aria-live="polite">
      After 10 updates, Run A has processed {lastA.examples} examples (loss {round(lastA.loss, 4)}) and Run B {lastB.examples} examples (loss {round(lastB.loss, 4)}). {note}
    </p>
  </Investigation>;
}

/* ============================================================ §4 retry decision */

const RUN = 'calib-02';
const startingEvents = [{ name: 'train/loss', step: 0, value: 5.5 }, { name: 'train/loss', step: 1, value: 3.2175 }];
const MAX_ROWS = 4;
const byKey = (a, b) => b.name.localeCompare(a.name) || a.step - b.step;
const outcomes = [
  { status: 'insert', lines: ['no row with this key', '→ insert one row'], colour: ink.output },
  { status: 'identical retry', lines: ['same key, same value', '→ no-op, nothing written'], colour: ink.focus },
  { status: 'conflict', lines: ['same key, other value', '→ reject, keep stored row'], colour: ink.conflict },
];

function RetryDrawing({ events, incoming, status }) {
  const match = events.find(event => event.name === incoming.name && event.step === incoming.step);
  const rows = status === 'insert'
    ? [...events, { ...incoming, preview: true }].sort(byKey)
    : [...events].sort(byKey);
  const active = outcomes.find(outcome => outcome.status === status);
  const describe = `Incoming event: ${incoming.name}, step ${incoming.step}, value ${round(incoming.value, 4)}. Lookup by the key (run, name, step) in ${events.length} stored rows of run ${RUN}: ${[...events].sort(byKey).map(event => `${event.name} step ${event.step} value ${round(event.value, 4)}`).join('; ')}. ${match ? `The row ${match.name} step ${match.step} has the same key, value ${round(match.value, 4)}.` : 'No stored row has this key; the dashed row shows where it would go.'} Of the three branches, insert, no-op and reject, the active one is ${active.lines[1].replace('→ ', '')}.`;
  return <Canvas label={describe} maxWidth={560} layout={(W, fs) => {
    const card = boxSize(['incoming event', 'validation/loss · step 1', 'value 0.0000'], fs);
    const cols = [textWidth('validation/loss', fs) + 1.0 * fs, textWidth('step', fs) + 1.0 * fs, textWidth('0.0000', fs) + 1.0 * fs];
    const gridW = cols[0] + cols[1] + cols[2];
    const outcomeBoxes = outcomes.map(outcome => boxSize(outcome.lines, fs));
    const laneG = 2.4 * fs;
    const contentW = Math.max(card.w, gridW, ...outcomeBoxes.map(box => box.w), textWidth('look up (run, name, step)', fs) + fs);
    const boxW = Math.min(W - 2 * laneG, contentW);
    const x0 = laneG + (W - 2 * laneG - boxW) / 2;
    const rowH = 1.7 * fs;
    const cardTop = 0.3 * fs;
    const gridTitle = cardTop + card.h + 3.6 * fs;
    const gridTop = gridTitle + 0.6 * fs;
    const gridBottom = gridTop + (MAX_ROWS + 1) * rowH;
    const outTops = [];
    let y = gridBottom + 1.6 * fs;
    outcomeBoxes.forEach(box => { outTops.push(y); y += box.h + 0.9 * fs; });
    return { card, cols, gridW, outcomeBoxes, boxW, x0, rowH, cardTop, gridTitle, gridTop, gridBottom, outTops, height: y - 0.5 * fs };
  }}>{({ fs, card, cols, gridW, outcomeBoxes, boxW, x0, rowH, cardTop, gridTitle, gridTop, gridBottom, outTops }) => {
    const gx = x0 + (boxW - gridW) / 2;
    const cx = [gx, gx + cols[0], gx + cols[0] + cols[1]];
    const rightLane = x0 + boxW + 1.1 * fs;
    const leftLane = x0 - 1.1 * fs;
    const cardMid = cardTop + card.h / 2;
    const headMid = gridTop + rowH / 2;
    const rowY = index => gridTop + (index + 1) * rowH;
    const exitY = gridBottom;
    const activeIndex = outcomes.findIndex(outcome => outcome.status === status);
    return <>
      <Box x={x0} y={cardTop} w={boxW} h={card.h} fs={fs} stroke={ink.focus} colour={ink.focus}
        lines={['incoming event', [`${incoming.name} · step ${incoming.step}`, ink.data], [`value ${round(incoming.value, 4)}`, ink.data]]} />
      <polyline points={`${x0 + boxW},${cardMid} ${rightLane},${cardMid} ${rightLane},${headMid}`} fill="none" stroke={ink.focus} strokeWidth="1.6" />
      <Arrow x1={rightLane} y1={headMid} x2={gx + gridW + 0.1 * fs} y2={headMid} colour={ink.focus} head={0.5 * fs} />
      <Label x={x0 + boxW / 2} y={gridTitle - 1.7 * fs} anchor="middle" fill={ink.muted}>look up (run, name, step)</Label>
      <Label x={gx} y={gridTitle} fill={ink.neutral}>{`stored rows of ${RUN}: ${events.length}`}</Label>
      {['name', 'step', 'value'].map((head, column) => <g key={head}>
        <rect x={cx[column]} y={gridTop} width={cols[column]} height={rowH} fill={ink.fill} stroke={ink.box} strokeWidth="1.2" />
        <Label x={cx[column] + 0.5 * fs} y={gridTop + rowH / 2 + 0.35 * fs} fill={ink.muted}>{head}</Label>
      </g>)}
      {Array.from({ length: MAX_ROWS }, (_, index) => {
        const row = rows[index];
        const top = rowY(index);
        if (!row) return <rect key={`e${index}`} x={gx} y={top} width={gridW} height={rowH} fill="none" stroke={ink.box} strokeWidth="0.8" strokeDasharray="2 4" opacity="0.6" />;
        const isMatch = match && row.name === match.name && row.step === match.step;
        const stroke = row.preview ? ink.output : isMatch ? active.colour : ink.box;
        const colour = row.preview ? ink.output : ink.data;
        const cells = [row.name, String(row.step), round(row.value, 4)];
        return <g key={`r${index}`}>
          {cells.map((text, column) => <g key={column}>
            <rect x={cx[column]} y={top} width={cols[column]} height={rowH} fill={ink.fill} stroke={ink.box} strokeWidth="1.2" />
            <Label x={cx[column] + 0.5 * fs} y={top + rowH / 2 + 0.35 * fs} fill={colour}>{text}</Label>
          </g>)}
          {(row.preview || isMatch) && <rect x={gx} y={top} width={gridW} height={rowH} fill="none" stroke={stroke} strokeWidth="2.4" strokeDasharray={row.preview ? '6 4' : undefined} />}
        </g>;
      })}
      <line x1={gx} y1={exitY} x2={leftLane} y2={exitY} stroke={ink.used} strokeWidth="1.4" />
      <line x1={leftLane} y1={exitY} x2={leftLane} y2={outTops[2] + outcomeBoxes[2].h / 2} stroke={ink.used} strokeWidth="1.4" strokeDasharray="5 4" />
      <polyline points={`${gx},${exitY} ${leftLane},${exitY} ${leftLane},${outTops[activeIndex] + outcomeBoxes[activeIndex].h / 2}`}
        fill="none" stroke={active.colour} strokeWidth="2" />
      {outcomes.map((outcome, index) => {
        const isActive = index === activeIndex;
        const mid = outTops[index] + outcomeBoxes[index].h / 2;
        return <g key={outcome.status}>
          <Arrow x1={leftLane} y1={mid} x2={x0} y2={mid} colour={isActive ? outcome.colour : ink.used} dash={isActive ? undefined : '5 4'} head={0.5 * fs} />
          <Box x={x0} y={outTops[index]} w={boxW} h={outcomeBoxes[index].h} fs={fs}
            stroke={isActive ? outcome.colour : ink.box} colour={isActive ? outcome.colour : ink.muted}
            dash={isActive ? undefined : '5 4'} strokeWidth={isActive ? 2.4 : 1.2} lines={outcome.lines} />
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function TrackingRetryLab() {
  const [name, setName] = useState('train/loss');
  const [step, setStep] = useState(1);
  const [value, setValue] = useState(3.2175);
  const [events, setEvents] = useState(startingEvents);
  const [lastAction, setLastAction] = useState('Nothing delivered yet; the store holds the two rows the run has logged.');
  const incoming = { name, step, value };
  const { status } = classifyMetricEvent(events, incoming);
  const match = events.find(event => event.name === name && event.step === step);
  const consequence = status === 'insert'
    ? 'Delivering it adds one row.'
    : status === 'identical retry'
      ? 'Delivering it changes nothing: the stored row already says exactly this.'
      : `Delivering it is refused; the stored ${round(match.value, 4)} stays.`;
  function deliver() {
    const result = classifyMetricEvent(events, incoming);
    setEvents(result.events);
    const verb = result.status === 'insert' ? 'inserted' : result.status === 'identical retry' ? 'identical retry, no change' : 'conflict, rejected';
    setLastAction(`Last delivery: ${name} step ${step}, value ${round(value, 4)}: ${verb}. Stored rows: ${result.events.length}.`);
  }
  function reset() {
    setName('train/loss'); setStep(1); setValue(3.2175); setEvents(startingEvents);
    setLastAction('Store reset to the two logged rows.');
  }
  return <Investigation id="tracking-retry" kicker="Investigation" title="What does a repeated delivery do to the stored rows?">
    <RetryDrawing events={events} incoming={incoming} status={status} />
    <div className="et-controls">
      <Choice label="Metric name" value={name} onChange={setName} options={[['train/loss', 'train/loss'], ['validation/loss', 'validation/loss']]} />
      <NumberSlider label="Step" value={step} onChange={setStep} min={0} max={1} step={1} decimals={0} />
      <NumberSlider label="Value" value={value} onChange={setValue} min={0} max={6} step={0.0025} decimals={4} />
      <button type="button" onClick={deliver}>Deliver event</button>
      <button type="button" className="et-reset" onClick={reset}>Reset store</button>
    </div>
    <p className="et-readout" aria-live="polite">
      Key ({RUN}, {name}, {step}) {match ? `is stored with value ${round(match.value, 4)}` : 'is not stored yet'}; the incoming value is {round(value, 4)}. {consequence}
    </p>
    <p className="et-status" role="status">{lastAction}</p>
  </Investigation>;
}
