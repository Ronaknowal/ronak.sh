import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Key, Label, Lines, Markers, Slider, ink, textWidth, wrap } from './exact-resume/ErShared.jsx';
import { Cell, LINE, fixed, flow, roles, signedFixed } from './exact-resume/ErFigures.jsx';
import { SCALAR_INITIAL, prefetchResume, scalarResume } from '../../data/exact-resume-models.js';

const same = (a, b) => Math.abs(a - b) <= 1e-12;
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];

/* ============================================================ §2 · remove one piece of state */

const FIELDS = [
  { key: 'w', name: 'w', omit: null, role: 'param', show: v => fixed(v, 4) },
  { key: 'v', name: 'v', omit: 'momentum', role: 'computed', show: v => fixed(v, 4) },
  { key: 'cursor', name: 'cursor', omit: 'cursor', role: 'data', show: v => String(v) },
  { key: 'rng', name: 'generator', omit: 'rng', role: 'neutral', show: v => String(v) },
  { key: 'clock', name: 'clock', omit: 'schedule', role: 'neutral', show: v => String(v) },
];
const OMIT_NAMES = { none: 'nothing', momentum: 'momentum v', cursor: 'the cursor', rng: 'the generator state', schedule: 'the scheduler clock' };

function gridColumns(result, interrupt, digits) {
  const rows = result.baseline.map((b, i) => {
    const r = result.resumed[i];
    return {
      update: String(interrupt + i + 1),
      cells: [
        { top: String(b.row), bottom: String(r.row), differs: b.row !== r.row },
        { top: signedFixed(b.noise, 3), bottom: signedFixed(r.noise, 3), differs: !same(b.noise, r.noise) },
        { top: String(b.lr), bottom: String(r.lr), differs: !same(b.lr, r.lr) },
        { top: fixed(b.w, digits), bottom: fixed(r.w, digits), differs: !same(b.w, r.w) },
      ],
    };
  });
  return rows;
}

function stateLayout(W, fs, result, interrupt, omitted) {
  const maxW = W - 8;
  const pad = 0.9 * fs;
  let y = 4;
  const head = wrap(`checkpoint after update ${interrupt}`, fs, maxW);
  const headY = y; y += head.length * LINE * fs + 0.3 * fs;
  const cells = FIELDS.map(f => {
    const lost = f.omit && f.omit === omitted;
    const text = lost ? `${f.name} ${f.show(result.checkpoint[f.key])} → reset to ${SCALAR_INITIAL[f.key]}` : `${f.name} ${f.show(result.checkpoint[f.key])}`;
    return { ...f, lost, text, w: Math.min(maxW - 6, textWidth(text, fs) + pad) };
  });
  const ch = 1.7 * fs;
  const cf = flow(cells.map(c => c.w), maxW - 6, 0.5 * fs);
  const cellTop = y + 3; y = cellTop + cf.lines * (ch + 0.5 * fs) - 0.5 * fs + 1.4 * fs;
  // Weight plot.
  const plotHead = wrap('weight w after each update', fs, maxW);
  const plotHeadY = y; y += plotHead.length * LINE * fs + 0.4 * fs;
  const ws = [result.checkpoint.w, ...result.baseline.map(r => r.w), ...result.resumed.map(r => r.w)];
  let lo = Math.min(...ws), hi = Math.max(...ws);
  const span = Math.max(hi - lo, 0.1);
  lo -= 0.12 * span; hi += 0.12 * span;
  const ticks = [lo + 0.12 * span, (lo + hi) / 2, hi - 0.12 * span];
  const tickText = ticks.map(t => fixed(t, 2));
  const plotX = 4 + Math.max(...tickText.map(t => textWidth(t, fs))) + 0.6 * fs;
  const plotW = W - 4 - 0.6 * fs - plotX;
  const plotTop = y, plotH = 7 * fs;
  y = plotTop + plotH + 0.3 * fs + LINE * fs + 1.4 * fs;
  // Per-update grid.
  const gridHead = wrap('each cell: upper value uninterrupted, lower value resumed', fs, maxW);
  const gridHeadY = y; y += gridHead.length * LINE * fs + 0.4 * fs;
  const headers = ['update', 'row', 'noise', 'η', 'w'];
  let digits = 4;
  let rows = gridColumns(result, interrupt, digits);
  const colWidths = rows => headers.map((h, c) => Math.max(textWidth(h, fs), ...rows.map(r => (c === 0 ? textWidth(r.update, fs) : Math.max(textWidth(r.cells[c - 1].top, fs), textWidth(r.cells[c - 1].bottom, fs))))) + 0.8 * fs);
  let widths = colWidths(rows);
  if (widths.reduce((s, w) => s + w, 0) > maxW - 6) { digits = 3; rows = gridColumns(result, interrupt, digits); widths = colWidths(rows); }
  const total = widths.reduce((s, w) => s + w, 0);
  const extra = Math.max(0, Math.min(maxW - 6 - total, 4 * fs) / headers.length);
  widths = widths.map(w => w + extra);
  const colX = widths.reduce((acc, w, i) => [...acc, acc[i] + w], [6]);
  const headerY = y; y += LINE * fs + 0.3 * fs;
  const rowH = 2 * LINE * fs + 0.6 * fs;
  const rowTop = y; y += rows.length * rowH;
  return { head, headY, cells, cf, ch, cellTop, plotHead, plotHeadY, lo, hi, ticks, tickText, plotX, plotW, plotTop, plotH, gridHead, gridHeadY, headers, rows, widths, colX, headerY, rowH, rowTop, height: y + 6 };
}

function StateDrawing({ result, interrupt, omitted }) {
  const first = result.firstDifference;
  const describe = `Checkpoint after update ${interrupt}: ${FIELDS.map(f => `${f.name} ${f.show(result.checkpoint[f.key])}`).join(', ')}. Restart without ${OMIT_NAMES[omitted]}. ${first < 0 ? 'Every next update matches the uninterrupted run.' : `The first difference is at update ${interrupt + first + 1}.`} ${result.baseline.map((b, i) => `Update ${interrupt + i + 1}: rows ${b.row} and ${result.resumed[i].row}, learning rates ${b.lr} and ${result.resumed[i].lr}, weights ${fixed(b.w, 4)} and ${fixed(result.resumed[i].w, 4)}.`).join(' ')}`;
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => stateLayout(W, fs, result, interrupt, omitted).height}>{({ width: W, fs }) => {
    const L = stateLayout(W, fs, result, interrupt, omitted);
    const out = [];
    out.push(<Lines key="h" x={4} y={L.headY + 0.95 * fs} lines={L.head} fs={fs} fill={ink.text} weight={600} />);
    L.cells.forEach((c, i) => {
      const p = L.cf.placed[i];
      out.push(<Cell key={`c${i}`} x={7 + p.x} y={L.cellTop + p.line * (L.ch + 0.5 * fs)} w={c.w} h={L.ch} text={c.text} role={c.lost ? 'wrong' : c.role} fs={fs} textFill={c.lost ? ink.wrong : c.role === 'neutral' ? ink.text : roles[c.role].text} />);
    });
    // Plot.
    out.push(<Lines key="ph" x={4} y={L.plotHeadY + 0.95 * fs} lines={L.plotHead} fs={fs} fill={ink.text} weight={600} />);
    const sx = u => L.plotX + ((u - interrupt) / 6) * L.plotW;
    const sy = w => L.plotTop + (1 - (w - L.lo) / (L.hi - L.lo)) * L.plotH;
    out.push(<line key="ax" x1={L.plotX} y1={L.plotTop + L.plotH} x2={L.plotX + L.plotW} y2={L.plotTop + L.plotH} stroke={ink.axis} strokeWidth="1.2" />);
    out.push(<line key="ay" x1={L.plotX} y1={L.plotTop} x2={L.plotX} y2={L.plotTop + L.plotH} stroke={ink.axis} strokeWidth="1.2" />);
    L.ticks.forEach((t, i) => {
      out.push(<line key={`yt${i}`} x1={L.plotX - 4} y1={sy(t)} x2={L.plotX} y2={sy(t)} stroke={ink.axis} strokeWidth="1.2" />);
      out.push(<Label key={`yl${i}`} x={L.plotX - 0.4 * fs} y={sy(t) + 0.36 * fs} anchor="end" fill={ink.muted}>{L.tickText[i]}</Label>);
    });
    for (let k = 0; k <= 6; k += 1) {
      const x = sx(interrupt + k);
      out.push(<line key={`xt${k}`} x1={x} y1={L.plotTop + L.plotH} x2={x} y2={L.plotTop + L.plotH + 4} stroke={ink.axis} strokeWidth="1.2" />);
      out.push(<Label key={`xl${k}`} x={x} y={L.plotTop + L.plotH + 0.3 * fs + 0.95 * fs} anchor={k === 0 ? 'start' : k === 6 ? 'end' : 'middle'} fill={ink.muted}>{String(interrupt + k)}</Label>);
    }
    const pts = rows => [[interrupt, result.checkpoint.w], ...rows.map((r, i) => [interrupt + i + 1, r.w])];
    const path = rows => pts(rows).map(([u, w], i) => `${i ? 'L' : 'M'}${sx(u).toFixed(1)},${sy(w).toFixed(1)}`).join(' ');
    out.push(<path key="base" d={path(result.baseline)} fill="none" stroke={ink.text} strokeWidth="2.4" />);
    pts(result.baseline).forEach(([u, w], i) => out.push(<circle key={`bd${i}`} cx={sx(u)} cy={sy(w)} r={0.22 * fs} fill={ink.text} />));
    out.push(<path key="res" d={path(result.resumed)} fill="none" stroke={ink.param} strokeWidth="2.2" strokeDasharray="7 5" />);
    pts(result.resumed).forEach(([u, w], i) => out.push(<circle key={`rd${i}`} cx={sx(u)} cy={sy(w)} r={0.16 * fs} fill={ink.ground} stroke={ink.param} strokeWidth="1.6" />));
    // Grid.
    out.push(<Lines key="gh" x={4} y={L.gridHeadY + 0.95 * fs} lines={L.gridHead} fs={fs} fill={ink.text} weight={600} />);
    L.headers.forEach((h, c) => out.push(<Label key={`hh${c}`} x={c === 0 ? L.colX[c] : L.colX[c + 1] - 0.4 * fs} y={L.headerY + 0.95 * fs} anchor={c === 0 ? 'start' : 'end'} fill={ink.muted}>{h}</Label>));
    out.push(<line key="hl" x1={6} y1={L.rowTop - 0.15 * fs} x2={L.colX[L.colX.length - 1]} y2={L.rowTop - 0.15 * fs} stroke={ink.dim} strokeWidth="1" />);
    L.rows.forEach((row, r) => {
      const top = L.rowTop + r * L.rowH;
      out.push(<Label key={`u${r}`} x={L.colX[0]} y={top + 0.3 * fs + 0.95 * fs} fill={ink.text}>{row.update}</Label>);
      row.cells.forEach((cell, c) => {
        const right = L.colX[c + 2] - 0.4 * fs;
        if (r === first && cell.differs) out.push(<rect key={`o${r}${c}`} x={L.colX[c + 1] + 0.15 * fs} y={top + 0.1 * fs} width={L.widths[c + 1] - 0.3 * fs} height={L.rowH - 0.3 * fs} rx="3" fill="none" stroke={ink.trace} strokeWidth="2" />);
        out.push(<Label key={`t${r}${c}`} x={right} y={top + 0.3 * fs + 0.95 * fs} anchor="end" fill={ink.text}>{cell.top}</Label>);
        out.push(<Label key={`b${r}${c}`} x={right} y={top + 0.3 * fs + (0.95 + LINE) * fs} anchor="end" fill={cell.differs ? ink.wrong : ink.param}>{cell.bottom}</Label>);
      });
      if (r < L.rows.length - 1) out.push(<line key={`rl${r}`} x1={6} y1={top + L.rowH} x2={L.colX[L.colX.length - 1]} y2={top + L.rowH} stroke="#26292c" strokeWidth="1" />);
    });
    return out;
  }}</Canvas>;
}

export function ResumeStateLab() {
  const [interrupt, setInterrupt] = useState(3), [momentum, setMomentum] = useState(.8), [omitted, setOmitted] = useState('none');
  const result = scalarResume(interrupt, omitted, momentum);
  const first = result.firstDifference;
  let note = '';
  if (omitted === 'momentum' && momentum === 0) note = ' With μ = 0 the lost buffer has no influence, so this case cannot show that momentum state matters.';
  else if (omitted === 'cursor' && interrupt % 4 === 0) note = ` The row order repeats every four rows, so a cursor reset to 0 after update ${interrupt} happens to pick the same rows.`;
  else if (omitted === 'schedule' && first > 0) note = ` The reset clock (0) and the saved clock (${result.checkpoint.clock}) both lie in the first three-update band, so η is 0.02 either way until the saved clock reaches 3.`;
  return <Investigation id="exact-resume-state" kicker="Investigation" title="Remove one piece of state and find the first update that changes">
    <Key items={[
      { name: 'uninterrupted run (upper value)', colour: ink.text, line: true },
      { name: 'resumed run (lower value)', colour: ink.param, line: true, dash: '7 5' },
      { name: 'a resumed value that differs', colour: ink.wrong, fill: ink.wrongFill, mark: 'box', dash: '5 3' },
    ]} />
    <StateDrawing result={result} interrupt={interrupt} omitted={omitted} />
    <div className="er-controls">
      <Slider label="Stop after update" value={interrupt} onChange={setInterrupt} min={1} max={7} step={1} format={v => String(v)} />
      <Slider label="Momentum μ" value={momentum} onChange={v => setMomentum(Math.round(v * 10) / 10)} min={0} max={0.9} step={0.1} format={v => v.toFixed(1)} />
      <Choice label="Restart without" value={omitted} onChange={setOmitted} options={[['none', 'Nothing'], ['momentum', 'Momentum v'], ['cursor', 'Cursor'], ['rng', 'Generator'], ['schedule', 'Clock']]} />
      <button type="button" className="er-reset" onClick={() => { setInterrupt(3); setMomentum(.8); setOmitted('none'); }}>Reset</button>
    </div>
    <p className="er-readout" aria-live="polite">
      {first < 0
        ? `Restarting without ${OMIT_NAMES[omitted]}: all six next updates match the uninterrupted run, row for row.`
        : `Restarting without ${OMIT_NAMES[omitted]}: the first difference is at update ${interrupt + first + 1}, the ${ORDINALS[first]} resumed update.`}
      {note}
    </p>
  </Investigation>;
}

/* ============================================================ §4 · two cursors on one record stream */

function prefetchLayout(W, fs, result) {
  const maxW = W - 8;
  const cw = Math.max(textWidth('11', fs) + 0.8 * fs, 2.1 * fs), ch = 1.7 * fs, inner = 0.15 * fs, between = 0.6 * fs;
  const batchW = 2 * cw + inner;
  const bf = flow(Array.from({ length: 6 }, () => batchW), maxW - 8, between);
  const labelRow = LINE * fs + 0.3 * fs;
  let y = 4;
  const lines = Array.from({ length: bf.lines }, () => {
    const restartY = y; y += 1.7 * fs;
    const issuedY = y; y += labelRow;
    const cellTop = y; y += ch + 0.3 * fs;
    const committedY = y; y += labelRow + 0.9 * fs;
    return { restartY, issuedY, cellTop, committedY };
  });
  const recordX = id => { const p = bf.placed[Math.floor(id / 2)]; return 8 + p.x + (id % 2) * (cw + inner); };
  const recordLine = id => bf.placed[Math.floor(id / 2)].line;
  // Position of a cursor (the boundary before record `at`); the end of the stream sits after record 11.
  const boundary = at => (at >= 12 ? { x: recordX(11) + cw + 0.2 * fs, line: recordLine(11) } : { x: recordX(at) - (at % 2 ? inner / 2 : 0.3 * fs), line: recordLine(at) });
  return { cw, ch, lines, recordX, recordLine, boundary, maxW, height: y - 0.9 * fs + 4, result };
}

/** A cursor label beside its marker. It starts just after the marker, or ends just
 * before it when it would pass the right edge, and steps clear of `avoid` (the
 * restart arrow's x) when that arrow runs through the same row. */
function CursorLabel({ x, y, text, short, fs, fill, W, avoid }) {
  const clear = ([a, b], line) => b < line - 0.3 * fs || a > line + 0.3 * fs;
  const inside = ([a, b]) => a >= 2 && b <= W - 2;
  const place = label => {
    const w = textWidth(label, fs);
    const options = [[x + 0.4 * fs, 'start'], [x - 0.4 * fs, 'end']];
    if (avoid !== undefined) options.push([avoid + 0.5 * fs, 'start'], [avoid - 0.5 * fs, 'end']);
    const span = ([at, anchor]) => (anchor === 'start' ? [at, at + w] : [at - w, at]);
    return options.find(o => { const s = span(o); return inside(s) && clear(s, x) && (avoid === undefined || clear(s, avoid)); });
  };
  // The full label where it fits clear of both lines; otherwise the short form.
  const full = place(text);
  const label = full || !short ? text : short;
  const [at, anchor] = full || place(label) || [x + 0.4 * fs, 'start'];
  return <Label x={at} y={y} anchor={anchor} fill={fill}>{label}</Label>;
}

function PrefetchDrawing({ result, strategy }) {
  const describe = `Twelve records, IDs 0 to 11, in batches of two. Committed to the saved model: ${result.consumed.length ? result.consumed.join(', ') : 'none'}. Pending in the prefetch queue: ${result.pending.length ? result.pending.join(', ') : 'none'}. Not yet issued: ${result.unissued.length ? result.unissued.join(', ') : 'none'}. Committed cursor ${result.committed}, issued cursor ${result.issued}. ${strategy === 'queue' && result.pending.length ? `The restart first consumes the saved queue, then reads from ${result.issued >= 12 ? 'nothing: the epoch is over' : `ID ${result.issued}`}.` : `The restart reads from ${result.next === null ? 'nothing: the epoch is over' : `ID ${result.next}`}.`} ${result.skipped.length ? `Skipped: ${result.skipped.join(', ')}.` : 'Nothing is skipped.'}`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => prefetchLayout(W, fs, result).height}>{({ width: W, fs }) => {
    const L = prefetchLayout(W, fs, result);
    const out = [<Markers key="m" id="erp" />];
    const status = id => (id < result.committed ? 'committed' : id < result.issued ? 'pending' : 'unissued');
    for (let id = 0; id < 12; id += 1) {
      const s = status(id);
      const skipped = result.skipped.includes(id);
      const replay = strategy === 'committed' && s === 'pending';
      const role = skipped ? 'wrong' : s === 'committed' ? 'data' : s === 'pending' ? 'neutral' : 'dim';
      const line = L.lines[L.recordLine(id)];
      const x = L.recordX(id);
      out.push(<Cell key={`r${id}`} x={x} y={line.cellTop} w={L.cw} h={L.ch} text={String(id)} role={role} fs={fs} traced={replay} textFill={s === 'pending' && !skipped ? ink.data : undefined} />);
      if (s === 'pending' && !skipped) out.push(<rect key={`q${id}`} x={x + 2} y={line.cellTop + 2} width={L.cw - 4} height={L.ch - 4} rx="2" fill="none" stroke={ink.data} strokeWidth="1.2" strokeDasharray="3 2" />);
    }
    const cursor = (at, which) => {
      const b = L.boundary(at);
      const line = L.lines[b.line];
      const top = which === 'issued' ? line.issuedY + 0.1 * fs : line.cellTop;
      const bottom = which === 'issued' ? line.cellTop + L.ch : line.committedY + LINE * fs;
      return { b, line, top, bottom };
    };
    // Where the restart reads first.
    const start = strategy === 'queue' && result.pending.length ? result.committed : result.next ?? 12;
    const s = L.boundary(start);
    const sl = L.lines[s.line];
    const ax = start >= 12 ? s.x : L.recordX(start) + L.cw / 2;
    const together = result.committed === result.issued;
    const c = cursor(result.committed, 'committed');
    out.push(<line key="cc" x1={c.b.x} y1={c.top - 0.2 * fs} x2={c.b.x} y2={c.bottom} stroke={ink.data} strokeWidth="2.4" />);
    out.push(<CursorLabel key="ccl" x={c.b.x} y={c.line.committedY + 0.95 * fs} text={together ? `committed = issued = ${result.committed}` : `committed cursor ${result.committed}`} fs={fs} fill={ink.data} W={W} />);
    if (!together) {
      const i = cursor(result.issued, 'issued');
      out.push(<line key="ic" x1={i.b.x} y1={i.top} x2={i.b.x} y2={i.bottom + 0.2 * fs} stroke={ink.text} strokeWidth="2.4" strokeDasharray="5 3" />);
      out.push(<CursorLabel key="icl" x={i.b.x} y={i.line.issuedY + 0.95 * fs} text={`issued cursor ${result.issued}`} short={`issued ${result.issued}`} fs={fs} fill={ink.text} W={W} avoid={i.b.line === s.line ? ax : undefined} />);
    }
    // The restart label sits centred above its arrow, which starts below the label.
    out.push(<line key="ra" x1={ax} y1={sl.restartY + 1.35 * fs} x2={ax} y2={sl.cellTop - 0.15 * fs} stroke={ink.trace} strokeWidth="1.8" markerEnd="url(#erp-move)" />);
    const restartText = start >= 12 ? 'restart: epoch over' : strategy === 'queue' && result.pending.length ? `restart: queue, then ${result.issued >= 12 ? 'end' : result.issued}` : `restart reads ${start} first`;
    const rw = textWidth(restartText, fs);
    out.push(<Label key="rl" x={Math.max(2, Math.min(W - 2 - rw, ax - rw / 2))} y={sl.restartY + 0.95 * fs} fill={ink.trace}>{restartText}</Label>);
    return out;
  }}</Canvas>;
}

export function PrefetchResumeLab() {
  const [completed, setCompleted] = useState(3), [prefetch, setPrefetch] = useState(2), [strategy, setStrategy] = useState('issued');
  const result = prefetchResume(completed, prefetch, strategy);
  const pending = result.pending;
  const range = ids => (ids.length === 1 ? `ID ${ids[0]}` : `IDs ${ids[0]}–${ids[ids.length - 1]}`);
  let sentence;
  if (!pending.length) sentence = `The queue is empty, so both cursors sit at ${result.committed} and every strategy reads ${result.next === null ? 'nothing more this epoch' : `ID ${result.next} next`}.`;
  else if (strategy === 'issued') sentence = `Skipped: ${range(pending)}. They were fetched but never trained on, and the restart begins at ${result.next === null ? 'the end of the epoch' : `ID ${result.next}`}.`;
  else if (strategy === 'committed') sentence = `Replay reads ${range(pending)} again from the source. Nothing is skipped, provided the source and its transforms give the same records again.`;
  else sentence = `The saved queue hands over ${range(pending)} first, then reading resumes at ${result.issued >= 12 ? 'the end of the epoch' : `ID ${result.issued}`}. Nothing is skipped or read twice.`;
  return <Investigation id="exact-resume-prefetch" kicker="Investigation" title="Find the records between the committed and issued cursors">
    <Key items={[
      { name: 'committed: in the saved model', colour: ink.data, fill: ink.dataFill, mark: 'box' },
      { name: 'pending in the prefetch queue', colour: ink.data, mark: 'box', dash: '3 2' },
      { name: 'not yet issued', colour: ink.dim, mark: 'box', dash: '4 3' },
      { name: 'skipped by the restart', colour: ink.wrong, fill: ink.wrongFill, mark: 'box', dash: '5 3' },
      { name: 'read again by a replay', colour: ink.trace, mark: 'box' },
    ]} />
    <PrefetchDrawing result={result} strategy={strategy} />
    <div className="er-controls">
      <Slider label="Completed updates" value={completed} onChange={setCompleted} min={0} max={5} step={1} format={v => String(v)} />
      <Slider label="Prefetched batches" value={prefetch} onChange={setPrefetch} min={0} max={3} step={1} format={v => String(v)} />
      <Choice label="Restart from" value={strategy} onChange={setStrategy} options={[['issued', 'Issued cursor only'], ['committed', 'Committed cursor'], ['queue', 'Saved queue']]} />
      <button type="button" className="er-reset" onClick={() => { setCompleted(3); setPrefetch(2); setStrategy('issued'); }}>Reset</button>
    </div>
    <p className="er-readout" aria-live="polite">Committed cursor {result.committed}, issued cursor {result.issued}. {sentence}</p>
  </Investigation>;
}
