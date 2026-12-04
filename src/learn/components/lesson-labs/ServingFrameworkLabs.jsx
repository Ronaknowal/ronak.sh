import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Hatch, Key, Label, Lines, Slider, ink, requestInk, textWidth, wrap } from './serving-frameworks/SrvShared.jsx';
import { PageMapDrawing } from './serving-frameworks/SrvFigures.jsx';
import { POOL_SLOTS, pageTables, scheduleRequests } from '../../data/serving-framework-models.js';

/* ============================================================ §3 · block tables and page size */

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function CachePagesLab() {
  const [first, setFirst] = useState(5);
  const [second, setSecond] = useState(3);
  const [block, setBlock] = useState('4');
  const size = Number(block);
  const result = pageTables(first, second, size);
  const requests = [
    { name: 'A', length: first, table: result.tables[0] },
    { name: 'B', length: second, table: result.tables[1] },
  ];
  const label = `Page size ${size}; the pool has ${result.frames} pages of ${size} slots. Request A has ${first} positions in ${plural(result.counts[0], 'block')}, mapped to ${result.tables[0].map(f => `#${f}`).join(', ')}. Request B has ${second} positions in ${plural(result.counts[1], 'block')}, mapped to ${result.tables[1].map(f => `#${f}`).join(', ')}. Unused slots in the last block of each request are hatched; ${result.free} pages are free.`;
  return <Investigation id="serving-cache-pages" kicker="Investigation" title="Where do A's and B's positions land, and how many slots stay empty?">
    <Key items={[
      { name: 'A position', colour: ink.a, fill: ink.aFill, mark: 'box' },
      { name: 'B position', colour: ink.b, fill: ink.bFill, mark: 'box' },
      { name: 'unused slot', colour: ink.dim, hatch: true, mark: 'box', dash: '3 2' },
      { name: 'free page', colour: ink.dim, mark: 'box', dash: '2 3' },
    ]} />
    <PageMapDrawing requests={requests} block={size} frames={result.frames} label={label} />
    <div className="srv-controls">
      <Slider label="A positions:" value={first} onChange={setFirst} min={1} max={12} step={1} format={v => String(v)} />
      <Slider label="B positions:" value={second} onChange={setSecond} min={1} max={12} step={1} format={v => String(v)} />
      <Choice label="Slots per page" value={block} onChange={setBlock} options={[['2', '2'], ['4', '4'], ['8', '8']]} />
      <button type="button" className="srv-reset" onClick={() => { setFirst(5); setSecond(3); setBlock('4'); }}>Reset</button>
    </div>
    <p className="srv-readout" aria-live="polite">
      A: {plural(first, 'position')} in {plural(result.counts[0], 'page')}; B: {plural(second, 'position')} in {plural(result.counts[1], 'page')}. {plural(result.physical, 'page')} × {size} = {result.capacity} slots hold {result.useful} positions, so {plural(result.slack, 'slot')} {result.slack === 1 ? 'is' : 'are'} unused. The pool of {POOL_SLOTS} slots has {result.frames} pages of this size; {result.free} {result.free === 1 ? 'is' : 'are'} free.
    </p>
  </Investigation>;
}

/* ============================================================ §4 · continuous and static batching */

const NAMES = ['A', 'B', 'C'];
const ARRIVALS = arrival => ({ A: 0, B: arrival, C: 2 });

function lanes(result, arrivals) {
  return NAMES.map(name => {
    const done = result.completed[name];
    const cells = result.events.map(event => {
      const action = event.actions[name];
      if (action) return { kind: action[0] === 'P' ? 'prefill' : 'decode', text: action };
      if (event.tick >= arrivals[name] && event.tick < done.finish) return { kind: 'wait' };
      return null;
    });
    return { name, cells, arrival: arrivals[name], first: done.first, finish: done.finish, wait: done.ttft };
  });
}

function timelineLayout(W, fs, top, titleText, columns) {
  const labL = textWidth('C', fs) + 0.6 * fs;
  const labR = textWidth('wait 9', fs) + 0.6 * fs;
  const x0 = 2 + labL, x1 = W - 2 - labR;
  const colW = (x1 - x0) / columns;
  let y = top;
  const title = wrap(titleText, fs, W - 4);
  const titleY = y; y += title.length * 1.3 * fs + 0.3 * fs;
  const markH = 0.9 * fs, chipH = 1.6 * fs;
  const laneTops = NAMES.map(() => { const t = y; y += markH + chipH + 0.3 * fs; return t; });
  const budgetY = y; const budgetH = 0.8 * fs; y += budgetH + 0.3 * fs;
  const axisY = y; y += 1.6 * fs;
  return { labL, labR, x0, x1, colW, title, titleY, markH, chipH, laneTops, budgetY, budgetH, axisY, bottom: y };
}

function TimelinePanel({ out, W, fs, top, title, result, arrivals, columns, budget, id, keyPrefix }) {
  const L = timelineLayout(W, fs, top, title, columns);
  const x = boundary => L.x0 + boundary * L.colW;
  const rows = lanes(result, arrivals);
  out.push(<Lines key={`${keyPrefix}t`} x={2} y={L.titleY + 0.95 * fs} lines={L.title} fs={fs} fill={ink.trace} />);
  rows.forEach((lane, r) => {
    const [hue, fill] = requestInk[lane.name];
    const top0 = L.laneTops[r];
    const chipY = top0 + L.markH;
    out.push(<Label key={`${keyPrefix}n${r}`} x={2} y={chipY + 1.15 * fs} fill={hue}>{lane.name}</Label>);
    const ax = x(lane.arrival), s = 0.38 * fs;
    out.push(<path key={`${keyPrefix}a${r}`} d={`M${ax - s},${top0 + 0.1 * fs} L${ax + s},${top0 + 0.1 * fs} L${ax},${top0 + L.markH - 0.1 * fs} Z`} fill={ink.trace} />);
    const fx = x(lane.first), my = top0 + L.markH / 2, d = 0.4 * fs;
    out.push(<path key={`${keyPrefix}f${r}`} d={`M${fx},${my - d} L${fx + d},${my} L${fx},${my + d} L${fx - d},${my} Z`} fill={hue} stroke={ink.ground} strokeWidth="1" />);
    lane.cells.forEach((cell, c) => {
      if (!cell) return;
      const cx = x(c);
      if (cell.kind === 'wait') {
        out.push(<rect key={`${keyPrefix}c${r}-${c}`} x={cx + 1.5} y={chipY + 1.5} width={L.colW - 3} height={L.chipH - 3} fill={`url(#${id}-h)`} stroke={ink.dim} strokeWidth="1" strokeDasharray="3 2" />);
        return;
      }
      const prefill = cell.kind === 'prefill';
      out.push(<rect key={`${keyPrefix}c${r}-${c}`} x={cx + 1.5} y={chipY + 1.5} width={L.colW - 3} height={L.chipH - 3} rx="2"
        fill={prefill ? fill : ink.ground} stroke={hue} strokeWidth={prefill ? 1.4 : 1.6} />);
      // Chip label at the drawing's label size, or at 12 px when the column is too narrow for it.
      const size = textWidth(cell.text, fs) + 4 <= L.colW - 3 ? fs : textWidth(cell.text, 12) + 3 <= L.colW - 3 ? 12 : null;
      if (size) out.push(<Label key={`${keyPrefix}cl${r}-${c}`} x={cx + L.colW / 2} y={chipY + L.chipH / 2 + 0.36 * size} anchor="middle" fill={hue} size={size === fs ? undefined : size}>{cell.text}</Label>);
    });
    out.push(<Label key={`${keyPrefix}w${r}`} x={L.x1 + 0.5 * fs} y={chipY + 1.15 * fs} fill={hue}>{`wait ${lane.wait}`}</Label>);
  });
  result.events.forEach((event, c) => {
    const cx = x(c) + 1.5, w = L.colW - 3;
    out.push(<rect key={`${keyPrefix}b${c}`} x={cx} y={L.budgetY} width={w} height={L.budgetH} fill="none" stroke={ink.work} strokeWidth="1" strokeOpacity="0.75" />);
    let used = 0;
    NAMES.forEach(name => {
      const action = event.actions[name];
      if (!action) return;
      const units = Number(action.slice(1));
      const [hue] = requestInk[name];
      out.push(<rect key={`${keyPrefix}u${c}${name}`} x={cx + (used / budget) * w} y={L.budgetY} width={(units / budget) * w} height={L.budgetH} fill={hue} fillOpacity="0.75" />);
      used += units;
    });
  });
  out.push(<line key={`${keyPrefix}ax`} x1={L.x0} x2={x(columns)} y1={L.axisY} y2={L.axisY} stroke={ink.axis} strokeWidth="1.2" />);
  const every = L.colW >= textWidth('10', fs) + 0.4 * fs ? 1 : 2;
  for (let b = 0; b <= columns; b += 1) {
    out.push(<line key={`${keyPrefix}k${b}`} x1={x(b)} x2={x(b)} y1={L.axisY} y2={L.axisY + 0.3 * fs} stroke={ink.axis} strokeWidth="1.2" />);
    if (b % every === 0) out.push(<Label key={`${keyPrefix}kl${b}`} x={x(b)} y={L.axisY + 1.3 * fs} anchor="middle" fill={ink.muted}>{String(b)}</Label>);
  }
  return L.bottom;
}

function ScheduleDrawing({ continuous, fixed, arrivals, budget }) {
  const columns = Math.max(continuous.events.length, fixed.events.length);
  const id = `srv-sched-${columns}`;
  const describe = result => NAMES.map(name => {
    const done = result.completed[name];
    const work = result.events.filter(e => e.actions[name]).map(e => `${e.actions[name]} in iteration ${e.tick}`).join(', ');
    return `${name} arrives at boundary ${arrivals[name]}: ${work}; first output at boundary ${done.first} (wait ${done.ttft}), finished at ${done.finish}.`;
  }).join(' ');
  const label = `Two timelines on the same scale of ${columns} iterations, token budget ${budget} per iteration. Continuous batching: ${describe(continuous)} Static batch: ${describe(fixed)}`;
  const height = (W, fs) => {
    const a = timelineLayout(W, fs, 2, 'Continuous batching: join at any boundary', columns).bottom;
    return timelineLayout(W, fs, a + 1.2 * fs, 'Static batch: join only when the batch is empty', columns).bottom + 4;
  };
  return <Canvas label={label} maxWidth={720} height={height}>{({ width: W, fs }) => {
    const out = [];
    const a = TimelinePanel({ out, W, fs, top: 2, title: 'Continuous batching: join at any boundary', result: continuous, arrivals, columns, budget, id, keyPrefix: 'c' });
    TimelinePanel({ out, W, fs, top: a + 1.2 * fs, title: 'Static batch: join only when the batch is empty', result: fixed, arrivals, columns, budget, id, keyPrefix: 's' });
    return <><Hatch id={`${id}-h`} />{out}</>;
  }}</Canvas>;
}

export function ServingScheduleLab() {
  const [prompt, setPrompt] = useState(6);
  const [arrival, setArrival] = useState(1);
  const [budget, setBudget] = useState(4);
  const continuous = scheduleRequests(prompt, arrival, budget, true);
  const fixed = scheduleRequests(prompt, arrival, budget, false);
  const arrivals = ARRIVALS(arrival);
  const waits = result => NAMES.map(name => `${name} ${result.completed[name].ttft}`).join(', ');
  const last = result => Math.max(...NAMES.map(name => result.completed[name].finish));
  return <Investigation id="serving-scheduler" kicker="Investigation" title="When does each request get its first token under each admission rule?">
    <Key items={[
      { name: 'arrives', colour: ink.trace, mark: 'arrival' },
      { name: 'first output', colour: ink.a, mark: 'first' },
      { name: 'prefill chunk P', colour: ink.a, fill: ink.aFill, mark: 'box' },
      { name: 'decode step D1', colour: ink.a, fill: ink.ground, mark: 'box' },
      { name: 'waiting', colour: ink.dim, hatch: true, mark: 'box', dash: '3 2' },
      { name: 'units used of the budget', colour: ink.work, mark: 'box' },
    ]} />
    <ScheduleDrawing continuous={continuous} fixed={fixed} arrivals={arrivals} budget={budget} />
    <div className="srv-controls">
      <Slider label="A prompt positions:" value={prompt} onChange={setPrompt} min={1} max={10} step={1} format={v => String(v)} />
      <Slider label="B arrives at boundary:" value={arrival} onChange={setArrival} min={0} max={4} step={1} format={v => String(v)} />
      <Slider label="Token budget per iteration:" value={budget} onChange={setBudget} min={2} max={8} step={1} format={v => String(v)} />
      <button type="button" className="srv-reset" onClick={() => { setPrompt(6); setArrival(1); setBudget(4); }}>Reset</button>
    </div>
    <p className="srv-readout" aria-live="polite">
      First-token waits, in iterations after arrival: continuous {waits(continuous)}; static {waits(fixed)}. The last request finishes at boundary {last(continuous)} with continuous batching and {last(fixed)} with the static batch.
    </p>
  </Investigation>;
}
