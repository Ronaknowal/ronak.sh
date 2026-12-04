import { Canvas, Label, Lines, Markers, ink, round, textWidth, wrap } from './TaShared.jsx';
import { STEP_TIMELINE, timelinePeak, timelineTimes, valueAt } from '../../../data/training-acceleration-models.js';

/* Static drawings for the Training Acceleration lesson. Memory kinds keep one colour
 * everywhere: weights amber, gradients orange, Adam moments violet, saved activations
 * cyan, input batch cyan outline, communication buffers grey. */

export const memoryInk = {
  weights: { stroke: ink.param, fill: ink.param, opacity: 0.55 },
  gradients: { stroke: ink.grad, fill: ink.grad, opacity: 0.55 },
  moments: { stroke: ink.computed, fill: ink.computed, opacity: 0.5 },
  activations: { stroke: ink.data, fill: ink.data, opacity: 0.45 },
  input: { stroke: ink.data, fill: ink.dataFill, opacity: 1 },
  comm: { stroke: ink.comm, fill: ink.comm, opacity: 0.45 },
};

/** Put labels that start at given x positions on as few lines as possible without
 * overlaps; each label stays inside [x0, x1]. */
export function stagger(items, fs, x0, x1) {
  const ends = [];
  return items.map(item => {
    const w = textWidth(item.text, fs);
    const x = Math.max(x0, Math.min(item.x, x1 - w));
    let line = 0;
    while (ends[line] !== undefined && ends[line] + 0.6 * fs > x) line += 1;
    ends[line] = x + w;
    return { ...item, x, line };
  });
}
const lineCount = placed => placed.reduce((m, item) => Math.max(m, item.line + 1), 0);

/* ============================================================ §1 · one step's memory over time */

const STACK = ['weights', 'moments', 'gradients', 'activations', 'input', 'comm'];
const peak = timelinePeak();

function stepLayout(W, fs) {
  const gutter = textWidth('20 GB', fs) + 6;
  const x0 = gutter, x1 = W - 4;
  const peakLines = wrap(`peak ${round(peak.total, 2)} GB at the end of forward`, fs, x1 - x0);
  const chartTop = 0.6 * fs + peakLines.length * 1.3 * fs + 0.4 * fs;
  const chartH = 7.5 * fs;
  const yMax = 26;
  let y = chartTop + chartH + 1.2 * fs;
  const k = (3.4 * fs) / 12; // lane px per GB
  const lanes = STEP_TIMELINE.kinds.map(kind => {
    const size = Math.max(...kind.points.map(p => p[1]));
    const text = {
      weights: 'weights · 4 GB · the whole run',
      moments: 'Adam moments · 8 GB · the whole run',
      gradients: 'gradient buffer · up to 4 GB · backward until the step',
      activations: 'saved activations · up to 12 GB · forward until backward uses them',
      input: 'input batch · 0.5 GB · load until backward',
      comm: 'communication buckets · 0.5 GB · second half of backward',
    }[kind.key];
    const lines = wrap(text, fs, W - 4);
    const labelY = y + 1.0 * fs;
    const shapeTop = labelY + (lines.length - 1) * 1.3 * fs + 0.55 * fs;
    const shapeH = Math.max(5, size * k);
    const lane = { kind, lines, labelY, shapeTop, shapeH };
    y = shapeTop + shapeH + 0.5 * fs;
    return lane;
  });
  const xAt = t => x0 + t * (x1 - x0);
  const phaseItems = STEP_TIMELINE.phases.map(([name, a, b]) => ({ text: name, x: xAt((a + b) / 2) - textWidth(name, fs) / 2 }));
  const phases = stagger(phaseItems, fs, 0, W - 2);
  const phaseTop = y + 0.2 * fs;
  const height = phaseTop + lineCount(phases) * 1.3 * fs + 0.5 * fs;
  return { gutter, x0, x1, xAt, peakLines, chartTop, chartH, yMax, lanes, phases, phaseTop, height };
}

export function StepMemoryFigure() {
  const describe = `Memory held by one worker across one training step, for a 1-billion-parameter FP32 model trained with Adam. Time runs along the horizontal axis through load, forward, backward and the optimizer step. Weights, 4 GB, and Adam moments, 8 GB, stay for the whole run. Saved activations grow to 12 GB during forward and are released as backward uses them. The gradient buffer grows to 4 GB during backward and is kept until the optimizer step has used it. The input batch and communication buckets are small, 0.5 GB each. The total peaks at ${round(peak.total, 2)} GB at the end of forward.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => stepLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = stepLayout(W, fs);
    const times = timelineTimes();
    const yAt = v => L.chartTop + L.chartH - (v / L.yMax) * L.chartH;
    const sepSegments = (top, bottom) => STEP_TIMELINE.phases.slice(1).map(([name, a]) =>
      <line key={`${name}-${top}`} x1={L.xAt(a)} x2={L.xAt(a)} y1={top} y2={bottom} stroke={ink.dim} strokeDasharray="3 4" strokeWidth="1" />);
    // stacked areas, bottom to top
    const below = times.map(() => 0);
    const areas = STACK.map(key => {
      const kind = STEP_TIMELINE.kinds.find(k => k.key === key);
      const lower = below.slice();
      const upper = times.map((t, i) => lower[i] + valueAt(kind.points, t));
      upper.forEach((v, i) => { below[i] = v; });
      const pts = [...times.map((t, i) => `${L.xAt(t)},${yAt(upper[i])}`), ...times.map((t, i) => `${L.xAt(t)},${yAt(lower[i])}`).reverse()];
      const style = memoryInk[key];
      return <polygon key={key} points={pts.join(' ')} fill={style.fill} fillOpacity={style.opacity} stroke={style.stroke} strokeWidth="1" />;
    });
    const peakY = yAt(peak.total);
    return <>
      {[0, 10, 20].map(v => <g key={v}>
        <line x1={L.x0} x2={L.x1} y1={yAt(v)} y2={yAt(v)} stroke={ink.dim} strokeWidth="0.8" opacity="0.6" />
        <Label x={L.x0 - 6} y={yAt(v) + 0.35 * fs} anchor="end" fill={ink.muted}>{v === 20 ? '20 GB' : v}</Label>
      </g>)}
      {sepSegments(L.chartTop, L.chartTop + L.chartH)}
      {areas}
      <line x1={L.x0} x2={L.x1} y1={peakY} y2={peakY} stroke={ink.trace} strokeWidth="1.2" strokeDasharray="5 4" />
      <circle cx={L.xAt(peak.t)} cy={peakY} r="4" fill={ink.trace} />
      <Lines x={L.x0} y={0.6 * fs + 0.9 * fs} lines={L.peakLines} fs={fs} fill={ink.trace} />
      <line x1={L.x0} x2={L.x1} y1={L.chartTop + L.chartH} y2={L.chartTop + L.chartH} stroke={ink.axis} strokeWidth="1.2" />
      {L.lanes.map(lane => {
        const style = memoryInk[lane.kind.key];
        const base = lane.shapeTop + lane.shapeH;
        const size = Math.max(...lane.kind.points.map(p => p[1]));
        const scale = lane.shapeH / size;
        const pts = [...lane.kind.points.map(([t, v]) => `${L.xAt(t)},${base - v * scale}`), `${L.xAt(1)},${base}`, `${L.xAt(0)},${base}`];
        return <g key={lane.kind.key}>
          <Lines x={2} y={lane.labelY} lines={lane.lines} fs={fs} fill={style.stroke} />
          <line x1={L.x0} x2={L.x1} y1={base} y2={base} stroke={ink.dim} strokeWidth="0.8" />
          {sepSegments(lane.shapeTop - 2, base)}
          <polygon points={pts.join(' ')} fill={style.fill} fillOpacity={style.opacity} stroke={style.stroke} strokeWidth="1.2" />
        </g>;
      })}
      {L.phases.map(item => <Label key={item.text} x={item.x} y={L.phaseTop + 0.95 * fs + item.line * 1.3 * fs} fill={ink.text}>{item.text}</Label>)}
    </>;
  }}</Canvas>;
}

/* ============================================================ §3 · data-parallel reduction */

/** Two worker columns over time, with full-width rows for cross-worker operations. */
function flowLayout(W, fs, rows) {
  const gap = 1.6 * fs;
  const cw = (W - gap - 4) / 2;
  const colX = [2, 2 + cw + gap];
  const pad = 0.45 * fs;
  let y = 4;
  const placed = rows.map(row => {
    const items = row.full ? [row.full] : row.pair;
    const width = row.full ? W - 4 : cw;
    const lines = items.map(item => wrap(item.text, fs, width - 2 * pad));
    const n = Math.max(...lines.map(l => l.length));
    const boxed = items.some(item => item.role !== 'note' && item.role !== 'head');
    const h = n * 1.3 * fs + (boxed ? 2 * pad : 0.2 * fs);
    const top = y;
    y += h + (row.gapAfter ?? 1.3) * fs;
    return { ...row, lines, top, h, width };
  });
  return { gap, cw, colX, pad, rows: placed, height: y - 1.3 * fs + 6 };
}

const roleStyle = {
  data: { stroke: ink.data, fill: ink.dataFill, text: ink.data },
  grad: { stroke: ink.grad, fill: '#2a170c', text: ink.grad },
  wrong: { stroke: ink.wrong, fill: ink.wrongFill, text: ink.wrong, dash: '5 3' },
  comm: { stroke: ink.comm, fill: ink.commFill, text: ink.text },
  param: { stroke: ink.param, fill: ink.paramFill, text: ink.param },
  note: { text: ink.muted },
  head: { text: ink.text },
};

function TwoWorkerFlow({ label, rows, id }) {
  return <Canvas label={label} maxWidth={720} height={(W, fs) => flowLayout(W, fs, rows).height}>{({ width: W, fs }) => {
    const L = flowLayout(W, fs, rows);
    const out = [];
    L.rows.forEach((row, r) => {
      const items = row.full ? [row.full] : row.pair;
      items.forEach((item, c) => {
        const x = row.full ? 2 : L.colX[c];
        const s = roleStyle[item.role];
        const boxed = item.role !== 'note' && item.role !== 'head';
        if (boxed) out.push(<rect key={`b${r}-${c}`} x={x} y={row.top} width={row.width} height={row.h} rx="3" fill={s.fill} stroke={s.stroke} strokeWidth="1.4" strokeDasharray={s.dash} />);
        out.push(<Lines key={`t${r}-${c}`} x={x + (boxed ? L.pad : 0)} y={row.top + (boxed ? L.pad : 0) + 0.95 * fs} lines={row.lines[c]} fs={fs} fill={s.text} weight={item.role === 'head' ? 600 : undefined} />);
      });
      const next = L.rows[r + 1];
      if (!next || row.noArrow) return;
      const from = row.full ? [W / 2] : L.colX.map(x => x + L.cw / 2);
      const to = next.full ? null : L.colX.map(x => x + L.cw / 2);
      const y1 = row.top + row.h + 2, y2 = next.top - 3;
      if (row.full && to) to.forEach((x, i) => out.push(<path key={`a${r}-${i}`} d={`M${W / 2},${y1} L${x},${y2}`} stroke={ink.axis} strokeWidth="1.4" fill="none" markerEnd={`url(#${id}-fwd)`} />));
      else if (!row.full && !to) from.forEach((x, i) => out.push(<path key={`a${r}-${i}`} d={`M${x},${y1} L${x + (W / 2 - x) * 0.35},${y2}`} stroke={ink.axis} strokeWidth="1.4" fill="none" markerEnd={`url(#${id}-fwd)`} />));
      else if (!row.full) from.forEach((x, i) => out.push(<line key={`a${r}-${i}`} x1={x} x2={x} y1={y1} y2={y2} stroke={ink.axis} strokeWidth="1.4" markerEnd={`url(#${id}-fwd)`} />));
    });
    return <><Markers id={id} />{out}</>;
  }}</Canvas>;
}

const ddpEqualRows = [
  { pair: [{ role: 'head', text: 'worker 0 · rows 1 and 2' }, { role: 'head', text: 'worker 1 · rows 3 and 4' }], noArrow: true, gapAfter: 0.5 },
  { pair: [{ role: 'data', text: 'microbatch 1: row 1' }, { role: 'data', text: 'microbatch 1: row 3' }] },
  { pair: [{ role: 'grad', text: 'local .grad = −0.75' }, { role: 'grad', text: 'local .grad = 0.75' }], gapAfter: 0.4, noArrow: true },
  { pair: [{ role: 'note', text: 'no_sync: no message' }, { role: 'note', text: 'no_sync: no message' }], gapAfter: 0.9 },
  { pair: [{ role: 'data', text: 'microbatch 2: row 2' }, { role: 'data', text: 'microbatch 2: row 4' }] },
  { pair: [{ role: 'grad', text: 'local .grad = 0.25' }, { role: 'grad', text: 'local .grad = −1.25' }] },
  { full: { role: 'comm', text: 'all-reduce on the final microbatch: average of 0.25 and −1.25 = −0.5 on every worker' } },
  { pair: [{ role: 'grad', text: '.grad = −0.5' }, { role: 'grad', text: '.grad = −0.5' }] },
  { pair: [{ role: 'param', text: 'step: w 0.5 → 0.55' }, { role: 'param', text: 'step: w 0.5 → 0.55' }], noArrow: true },
];

const ddpUnequalRows = [
  { pair: [{ role: 'head', text: 'worker 0 · rows 1, 2, 3' }, { role: 'head', text: 'worker 1 · row 4' }], noArrow: true, gapAfter: 0.5 },
  { pair: [{ role: 'grad', text: 'sum 2 over 3 rows; local mean 2/3' }, { role: 'grad', text: 'sum −4 over 1 row; local mean −4' }] },
  { full: { role: 'wrong', text: 'average of local means: (2/3 − 4) / 2 = −5/3. Row 4 counts as much as rows 1–3 together.' }, noArrow: true, gapAfter: 0.8 },
  { full: { role: 'grad', text: 'global sum ÷ global count: (2 − 4) / 4 = −0.5, the full-batch gradient' }, noArrow: true },
];

export function DataParallelFigure() {
  return <>
    <TwoWorkerFlow id="ta-ddp-equal" rows={ddpEqualRows}
      label="Two data-parallel workers share one update of the four-row example. Worker 0 holds rows 1 and 2, worker 1 rows 3 and 4, one row per microbatch, two microbatches each. After microbatch 1 the local gradient buffers hold −0.75 and 0.75 and no message is sent. After microbatch 2 they hold 0.25 and −1.25; the all-reduce averages them to −0.5 on both workers, and both step w from 0.5 to 0.55." />
    <TwoWorkerFlow id="ta-ddp-unequal" rows={ddpUnequalRows}
      label="Unequal valid counts. Worker 0 holds rows 1 to 3, with sum 2 and local mean 2/3; worker 1 holds row 4, with sum −4 and local mean −4. Averaging the local means gives −5/3, which weights row 4 like three rows. Dividing the global sum −2 by the global count 4 gives the full-batch gradient −0.5." />
  </>;
}

/* ============================================================ §4 · activation checkpointing */

const BOUNDARY = ['x', 'h₁', 'h₂'];

function checkpointLayout(W, fs) {
  const head = textWidth('block 3', fs) + 0.6 * fs;
  const r = 1.0 * fs, sq = 1.5 * fs;
  const panelMin = head + 2 * r + 2 * fs + 2 * sq + 0.5 * fs + 6;
  const side = W >= 2 * panelMin + 2.5 * fs && W >= 30 * fs;
  const pw = side ? (W - 2.5 * fs) / 2 : W - 4;
  const titles = ['ordinary backward', 'activation checkpointing'].map(t => wrap(t, fs, pw));
  const sub = [
    wrap('saved during forward: inputs and both interiors', fs, pw),
    wrap('saved: block inputs only; interiors rerun in backward', fs, pw),
  ];
  const counts = [
    wrap('9 tensors saved: 3 inputs + 6 interiors', fs, pw),
    wrap('3 saved; at most 3 + 2 = 5 held in backward', fs, pw),
  ];
  const headLines = Math.max(titles[0].length + sub[0].length, titles[1].length + sub[1].length);
  const rowsTop = 0.4 * fs + headLines * 1.3 * fs + 1.2 * fs;
  const rowH = 2.9 * fs;
  const countTop = rowsTop + 3 * rowH - 0.2 * fs;
  const panelH = countTop + Math.max(counts[0].length, counts[1].length) * 1.3 * fs + 0.4 * fs;
  return { head, r, sq, side, pw, titles, sub, counts, rowsTop, rowH, countTop, panelH, height: side ? panelH + 4 : 2 * panelH + 1.6 * fs + 4 };
}

export function CheckpointFigure() {
  const describe = 'Three blocks, each with an input tensor and two interior tensors. In ordinary backward, forward saves the inputs x, h1 and h2 and all six interior tensors, nine in total. With activation checkpointing, forward saves only the three block inputs; during backward each block is run forward again from its saved input, rebuilding its two interior tensors just before they are needed, so at most five saved tensors exist at once.';
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => checkpointLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = checkpointLayout(W, fs);
    const panel = (p) => {
      const ox = L.side ? p * (L.pw + 2.5 * fs) + 2 : 2;
      const oy = L.side ? 2 : p * (L.panelH + 1.6 * fs) + 2;
      const recompute = p === 1;
      const cx = ox + L.head + L.r;
      const sqX = cx + L.r + 2 * fs;
      const sqEnd = sqX + 2 * L.sq + 0.5 * fs;
      const rerunFits = sqEnd + 0.5 * fs + textWidth('rerun', fs) <= ox + L.pw;
      return <g key={p}>
        <Lines x={ox} y={oy + 1.0 * fs} lines={L.titles[p]} fs={fs} fill={ink.text} weight={600} />
        <Lines x={ox} y={oy + 1.0 * fs + L.titles[p].length * 1.3 * fs} lines={L.sub[p]} fs={fs} fill={ink.muted} />
        {[0, 1, 2].map(b => {
          const cy = oy + L.rowsTop + b * L.rowH + L.r;
          return <g key={b}>
            <Label x={ox} y={cy + 0.35 * fs} fill={ink.text}>block {b + 1}</Label>
            <circle cx={cx} cy={cy} r={L.r} fill={ink.dataFill} stroke={ink.data} strokeWidth="1.6" />
            <Label x={cx} y={cy + 0.35 * fs} anchor="middle" fill={ink.data}>{BOUNDARY[b]}</Label>
            <line x1={cx + L.r + 3} x2={sqX - 5} y1={cy} y2={cy} stroke={ink.axis} strokeWidth="1.4" markerEnd={`url(#ta-ckpt${p}-fwd)`} />
            {[0, 1].map(i => <rect key={i} x={sqX + i * (L.sq + 0.5 * fs)} y={cy - L.sq / 2} width={L.sq} height={L.sq}
              fill={recompute ? 'none' : ink.computedFill} stroke={recompute ? ink.dim : ink.computed} strokeWidth="1.6" strokeDasharray={recompute ? '4 3' : undefined} />)}
            {recompute && <path d={`M${cx},${cy - L.r - 2} Q${(cx + sqEnd) / 2},${cy - L.r - 1.1 * fs} ${sqEnd - 0.5 * L.sq},${cy - L.sq / 2 - 4}`}
              fill="none" stroke={ink.axis} strokeWidth="1.4" markerEnd={`url(#ta-ckpt${p}-fwd)`} />}
            {recompute && rerunFits && <Label x={sqEnd + 0.5 * fs} y={cy + 0.35 * fs} fill={ink.muted}>rerun</Label>}
          </g>;
        })}
        <Lines x={ox} y={oy + L.countTop + 0.95 * fs} lines={L.counts[p]} fs={fs} fill={recompute ? ink.data : ink.computed} />
      </g>;
    };
    return <><Markers id="ta-ckpt0" /><Markers id="ta-ckpt1" />{panel(0)}{panel(1)}</>;
  }}</Canvas>;
}

/* ============================================================ §4 · ZeRO partitions */

const ZERO_SLOTS = [['weights', 4], ['gradients', 4], ['moments', 8]];
const ZERO_NAMES = { weights: 'weights', gradients: 'gradients', moments: 'Adam moments' };
const ZERO_TITLES = ['stage 0: replicated', 'stage 1: moments split', 'stage 2: + gradients split', 'stage 3: + weights split'];

function zeroLayout(W, fs) {
  const two = W >= 34 * fs;
  const pw = two ? (W - 2 * fs) / 2 : W - 4;
  const label = textWidth('GPU 3', fs) + 0.5 * fs;
  const total = textWidth('16 GB', fs) + 0.5 * fs;
  const strip = pw - label - total;
  const unit = strip / 16;
  const slotX = []; let acc = 0;
  ZERO_SLOTS.forEach(([, gb]) => { slotX.push(acc * unit); acc += gb; });
  const headers = stagger(ZERO_SLOTS.map(([key], i) => ({ key, text: ZERO_NAMES[key], x: label + slotX[i] })), fs, 0, pw);
  const titleLines = ZERO_TITLES.map(t => wrap(t, fs, pw));
  const titleH = Math.max(...titleLines.map(l => l.length)) * 1.3 * fs;
  const headH = lineCount(headers) * 1.3 * fs;
  const rowH = 1.7 * fs;
  const panelH = 0.3 * fs + titleH + 0.2 * fs + headH + 0.3 * fs + 4 * rowH;
  const rows = two ? 2 : 4;
  return { two, pw, label, total, strip, unit, slotX, headers, titleLines, titleH, headH, rowH, panelH, height: rows * panelH + (rows - 1) * 1.4 * fs + 6 };
}

export function ZeroStagesFigure() {
  const describe = 'Four GPUs training a 1-billion-parameter model with FP32 Adam: weights 4 GB, gradients 4 GB, Adam moments 8 GB. Stage 0 replicates all three on every GPU, 16 GB each. Stage 1 gives each GPU one quarter of the moments, 10 GB each. Stage 2 also splits the gradients, 7 GB each. Stage 3 also splits the weights, 4 GB each. Activations are not included.';
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => zeroLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = zeroLayout(W, fs);
    const panels = [0, 1, 2, 3].map(stage => {
      const col = L.two ? stage % 2 : 0, row = L.two ? Math.floor(stage / 2) : stage;
      const ox = 2 + col * (L.pw + 2 * fs), oy = 2 + row * (L.panelH + 1.4 * fs);
      const split = key => (key === 'moments' && stage >= 1) || (key === 'gradients' && stage >= 2) || (key === 'weights' && stage >= 3);
      const perGpu = ZERO_SLOTS.reduce((sum, [key, gb]) => sum + (split(key) ? gb / 4 : gb), 0);
      const headTop = oy + 0.3 * fs + L.titleH + 0.2 * fs;
      const rowsTop = headTop + L.headH + 0.3 * fs;
      return <g key={stage}>
        <Lines x={ox} y={oy + 0.3 * fs + 0.95 * fs} lines={L.titleLines[stage]} fs={fs} fill={ink.text} weight={600} />
        {L.headers.map(h => <Label key={h.key} x={ox + h.x} y={headTop + 0.95 * fs + h.line * 1.3 * fs} fill={memoryInk[h.key].stroke}>{h.text}</Label>)}
        {[0, 1, 2, 3].map(gpu => {
          const y = rowsTop + gpu * L.rowH;
          const bh = 1.15 * fs;
          return <g key={gpu}>
            <Label x={ox} y={y + 0.85 * fs} fill={ink.text}>GPU {gpu}</Label>
            {ZERO_SLOTS.map(([key, gb], i) => {
              const sx = ox + L.label + L.slotX[i], sw = gb * L.unit, style = memoryInk[key];
              if (!split(key)) return <rect key={key} x={sx + 1} y={y} width={sw - 2} height={bh} fill={style.fill} fillOpacity={style.opacity} stroke={style.stroke} strokeWidth="1.2" />;
              const q = sw / 4;
              return <g key={key}>
                <rect x={sx + 1} y={y} width={sw - 2} height={bh} fill="none" stroke={ink.dim} strokeWidth="1" strokeDasharray="3 3" />
                <rect x={sx + gpu * q + 1} y={y} width={q - 2} height={bh} fill={style.fill} fillOpacity={style.opacity} stroke={style.stroke} strokeWidth="1.2" />
              </g>;
            })}
            <Label x={ox + L.pw} y={y + 0.85 * fs} anchor="end" fill={ink.text}>{`${round(perGpu)} GB`}</Label>
          </g>;
        })}
      </g>;
    });
    return <>{panels}</>;
  }}</Canvas>;
}

/* ============================================================ §5 · number formats */

const FORMATS = [['FP32', 1, 8, 23], ['BF16', 1, 8, 7], ['FP16', 1, 5, 10]];

function formatLayout(W, fs) {
  const label = textWidth('FP32', fs) + 0.6 * fs;
  const c = Math.min(1.1 * fs, (W - label - 4) / 32);
  const rows = FORMATS.map(([name, s, e, f]) => {
    const x = [label, label + s * c, label + (s + e) * c];
    const items = stagger([
      { key: 's', text: 'sign', x: x[0] },
      { key: 'e', text: `exponent ${e}`, x: x[1] },
      { key: 'f', text: `fraction ${f}`, x: x[2] },
    ], fs, 0, W - 2);
    return { name, s, e, f, items, lines: lineCount(items) };
  });
  const cellH = 1.3 * fs;
  let y = 4;
  const placed = rows.map(row => { const top = y; y += cellH + 0.3 * fs + row.lines * 1.3 * fs + 0.9 * fs; return { ...row, top }; });
  return { label, c, cellH, rows: placed, height: y - 0.5 * fs };
}

export function FloatFormatsFigure() {
  const describe = 'Bit layouts. FP32 has 1 sign bit, 8 exponent bits and 23 fraction bits. BF16 keeps the 8 exponent bits of FP32 but only 7 fraction bits. FP16 has 5 exponent bits and 10 fraction bits.';
  const colour = { s: ink.muted, e: '#d2d5d9', f: ink.computed };
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => formatLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = formatLayout(W, fs);
    return <>{L.rows.map(row => {
      const cells = [];
      for (let i = 0; i < row.s + row.e + row.f; i += 1) {
        const key = i < row.s ? 's' : i < row.s + row.e ? 'e' : 'f';
        cells.push(<rect key={i} x={L.label + i * L.c + 0.5} y={row.top} width={L.c - 1} height={L.cellH}
          fill={colour[key]} fillOpacity="0.4" stroke={colour[key]} strokeWidth="0.8" />);
      }
      return <g key={row.name}>
        <Label x={2} y={row.top + 0.95 * fs} fill={ink.text} weight={600}>{row.name}</Label>
        {cells}
        {row.items.map(item => <Label key={item.key} x={item.x} y={row.top + L.cellH + 0.3 * fs + 0.95 * fs + item.line * 1.3 * fs} fill={colour[item.key]}>{item.text}</Label>)}
      </g>;
    })}</>;
  }}</Canvas>;
}
