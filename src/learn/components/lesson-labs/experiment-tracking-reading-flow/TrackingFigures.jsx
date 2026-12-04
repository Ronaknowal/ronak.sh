import { trainingHistory } from '../../../data/experiment-tracking-models.js';
import { Arrow, Box, Canvas, Figure, Label, boxSize, ink, round, textWidth } from './TrackingShared.jsx';

/* Static drawings of the experiment-tracking lesson, in reading order:
 *   LineageFigure          §1  inputs used by a run, outputs it produced, a movable "best" label
 *   MetricCoordinateFigure §2  one stored metric row and the point it puts on a loss curve
 *   StoreLayoutFigure      §5  SQLite rows, digest-named objects, the export, and a crash leftover
 *   ResumeFigure           §8  log resumed over restarted weights versus a restored checkpoint
 * Layouts are computed in CSS pixels from the measured width and label size fs.
 * Digests are the real SHA-256 values of the canonical JSON the lesson's programs write. */

/* ------------------------------------------------------------ column graph */

/** Nodes stacked in one column; edges run in side gutters (lanes), so no edge
 * ever crosses a box or a label. `nodes[i].before` is a label in the gap above
 * node i; `groups` draw a titled frame around a run of nodes. */
function columnLayout(W, fs, { nodes, groups = [], leftLanes = 0, rightLanes = 0 }) {
  const laneGap = 0.95 * fs;
  const pad = groups.length ? 0.6 * fs : 0;
  const gutter = lanes => (lanes ? pad + 0.6 * fs + (lanes - 1) * laneGap + 0.5 * fs : pad + 0.2 * fs);
  const leftG = gutter(leftLanes);
  const rightG = gutter(rightLanes);
  const sizes = nodes.map(node => boxSize(node.lines, fs));
  const content = Math.max(
    ...sizes.map(size => size.w),
    ...nodes.filter(node => node.before).map(node => textWidth(node.before[0], fs) + fs),
    ...groups.map(group => textWidth(group.title, fs) + fs),
  );
  const boxW = Math.min(W - leftG - rightG, content);
  const x0 = leftG + (W - leftG - rightG - boxW) / 2;
  const tops = [];
  const frames = [];
  let y = 0.3 * fs;
  nodes.forEach((node, index) => {
    const opens = groups.find(group => group.first === index);
    if (node.before) y += 2.3 * fs;
    else if (index > 0) y += 1.0 * fs;
    if (opens) { frames.push({ ...opens, top: y }); y += 1.9 * fs; }
    tops.push(y);
    y += sizes[index].h;
    const closes = groups.find(group => group.last === index);
    if (closes) { y += pad; frames.find(frame => frame.first === closes.first).bottom = y; }
  });
  const laneX = (side, lane) => (side === 'left'
    ? x0 - pad - 0.6 * fs - (lane - 1) * laneGap
    : x0 + boxW + pad + 0.6 * fs + (lane - 1) * laneGap);
  return { x0, boxW, tops, sizes, frames, pad, laneX, height: y + 0.4 * fs };
}

function ColumnGraph({ g, fs, nodes, edges }) {
  const { x0, boxW, tops, sizes, frames, pad, laneX } = g;
  const at = (index, fraction) => tops[index] + fraction * sizes[index].h;
  return <>
    {frames.map(frame => <g key={frame.title}>
      <rect x={x0 - pad} y={frame.top} width={boxW + 2 * pad} height={frame.bottom - frame.top} rx="6"
        fill="none" stroke={ink.box} strokeWidth="1.2" />
      <Label x={x0 - pad + 0.5 * fs} y={frame.top + 1.25 * fs} fill={ink.neutral}>{frame.title}</Label>
    </g>)}
    {edges.map((edge, index) => {
      const x = laneX(edge.side, edge.lane);
      const edgeX = edge.side === 'left' ? x0 : x0 + boxW;
      const y1 = at(edge.from, edge.fromAt ?? 0.5);
      const y2 = at(edge.to, edge.toAt ?? 0.5);
      return <g key={index}>
        <polyline points={`${edgeX},${y1} ${x},${y1} ${x},${y2}`} fill="none" stroke={edge.colour}
          strokeWidth="1.6" strokeDasharray={edge.dash} />
        <Arrow x1={x} y1={y2} x2={edgeX} y2={y2} colour={edge.colour} dash={edge.dash} head={0.5 * fs} />
      </g>;
    })}
    {nodes.map((node, index) => <g key={index}>
      {node.before && <Label x={x0 + boxW / 2} y={tops[index] - 0.85 * fs} anchor="middle"
        fill={node.before[1] ?? ink.muted}>{node.before[0]}</Label>}
      <Box x={x0} y={tops[index]} w={boxW} h={sizes[index].h} lines={node.lines} fs={fs}
        stroke={node.stroke ?? ink.box} colour={node.colour ?? ink.neutral} dash={node.dash} />
    </g>)}
  </>;
}

/* ------------------------------------------------------------ §1 lineage */

const lineageNodes = [
  { lines: ['data + split', ['sha256 303db41d…', ink.muted]], stroke: ink.input, colour: ink.input },
  { lines: ['source + environment', ['program sha256, versions', ink.muted]], stroke: ink.input, colour: ink.input },
  { lines: ['config, canonical JSON', ['rate 0.05 · half-MSE', ink.muted]], stroke: ink.input, colour: ink.input },
  { lines: ['run calib-01', 'RUNNING → FINISHED', ['parent: none', ink.muted]], stroke: ink.data, colour: ink.data, before: ['used by calib-01', ink.input] },
  { lines: ['metric rows', ['train/loss, steps 0–20', ink.muted]], stroke: ink.output, colour: ink.output, before: ['produced by calib-01', ink.output] },
  { lines: ['checkpoint/step-20', ['sha256 34b68f36…', ink.muted]], stroke: ink.output, colour: ink.output },
  { lines: ['run calib-02', 'rate 0.1, same inputs', ['parent: calib-01', ink.muted]], stroke: ink.data, colour: ink.data, before: ['a follow-up run'] },
  { lines: ['checkpoint/step-20', ['sha256 11c34170…', ink.muted]], stroke: ink.output, colour: ink.output, before: ['produced by calib-02', ink.output] },
  { lines: ['label: best', 'points at calib-02 now', ['dashed: its last target', ink.muted]], stroke: ink.focus, colour: ink.focus, before: ['a selection, not an output', ink.focus] },
];
const lineageEdges = [
  { from: 0, to: 3, side: 'left', lane: 1, toAt: 0.3, colour: ink.input },
  { from: 1, to: 3, side: 'left', lane: 1, toAt: 0.3, colour: ink.input },
  { from: 2, to: 3, side: 'left', lane: 1, toAt: 0.3, colour: ink.input },
  { from: 6, to: 3, side: 'left', lane: 2, toAt: 0.72, colour: ink.neutral },
  { from: 3, to: 4, side: 'right', lane: 1, fromAt: 0.5, toAt: 0.5, colour: ink.output },
  { from: 3, to: 5, side: 'right', lane: 1, fromAt: 0.5, toAt: 0.3, colour: ink.output },
  { from: 6, to: 7, side: 'right', lane: 1, fromAt: 0.5, toAt: 0.3, colour: ink.output },
  { from: 8, to: 7, side: 'right', lane: 2, fromAt: 0.3, toAt: 0.72, colour: ink.focus },
  { from: 8, to: 5, side: 'right', lane: 3, fromAt: 0.72, toAt: 0.72, colour: ink.used, dash: '6 4' },
];

export function LineageFigure() {
  const describe = 'A provenance graph drawn top to bottom. Three inputs, the data and split with SHA-256 303db41d, the source and environment, and the canonical JSON configuration with rate 0.05, have "used" edges into run calib-01, whose status went from RUNNING to FINISHED and which has no parent. calib-01 produced metric rows for train/loss at steps 0 to 20 and the artifact checkpoint/step-20 with SHA-256 34b68f36. A follow-up run, calib-02, with rate 0.1 and the same inputs, names calib-01 as its parent and produced its own checkpoint/step-20 with SHA-256 11c34170. The selection label best points at calib-02’s checkpoint; a dashed grey edge shows it used to point at calib-01’s checkpoint, which calib-01 still produced.';
  return <Figure id="lineage" caption={<>Solid edges are facts about runs. The amber selection label is a decision; its dashed edge shows where it pointed before.</>}>
    <Canvas label={describe} maxWidth={620} layout={(W, fs) => columnLayout(W, fs, { nodes: lineageNodes, leftLanes: 2, rightLanes: 3 })}>
      {({ fs, ...g }) => <ColumnGraph g={g} fs={fs} nodes={lineageNodes} edges={lineageEdges} />}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §2 one metric coordinate */

const coordinateRun = trainingHistory(4, 0.1, 20);
const recordHeads = ['run ID', 'name', 'step', 'value'];
const recordCells = ['calib-02', 'train/loss', '1', '3.2175'];

export function MetricCoordinateFigure() {
  const describe = 'One stored metric row with four cells: run ID calib-02, name train/loss, step 1 and value 3.2175. A bracket marks run ID, name and step together as the key; an arrow leads from the key to the value. Below, the loss curve of run calib-02 is plotted as 21 points against step, the number of optimizer updates completed, from 0 to 20, with train loss from 0 to 6 on the vertical axis. The curve starts at 5.5 at step 0 and falls to 0.00744 at step 20. A dashed amber leader joins the stored row to the point at step 1, value 3.2175, labelled "after update 1".';
  return <Figure id="metric-coordinate" caption={<>One stored row and the point it becomes: the key says whose measurement, of what and at which step; the value is the measurement.</>}>
    <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
      const cellW = recordHeads.map((head, index) => Math.max(textWidth(head, fs), textWidth(recordCells[index], fs)) + 1.2 * fs);
      const keyW = cellW[0] + cellW[1] + cellW[2];
      const arrowGap = 2.2 * fs;
      const inline = textWidth('6', fs) + 1.0 * fs + keyW + arrowGap + cellW[3] <= W - 2;
      const left = textWidth('6', fs) + 1.0 * fs;
      // The row starts at the plot's left axis, so the leader to step 1 always leaves the run-ID cell.
      const rowX = left;
      const cellH = 1.9 * fs;
      const bracketY = 1.5 * fs;
      const headY = bracketY + 1.6 * fs;
      const cellTop = headY + 0.5 * fs;
      const valueTop = inline ? cellTop : cellTop + cellH + 3.0 * fs;
      const rowBottom = valueTop + cellH;
      const plotTop = rowBottom + 2.4 * fs;
      const plotH = Math.max(8 * fs, Math.min(0.5 * (W - left), 14 * fs));
      const bottom = plotTop + plotH;
      return { cellW, keyW, arrowGap, inline, rowX, cellH, bracketY, headY, cellTop, valueTop, rowBottom, left, plotTop, bottom, height: bottom + 6 + 2.8 * fs };
    }}>{({ width: W, fs, cellW, keyW, arrowGap, inline, rowX, cellH, bracketY, headY, cellTop, valueTop, rowBottom, left, plotTop, bottom }) => {
      const right = W - 0.8 * fs;
      const sx = value => left + (right - left) * value / 20;
      const sy = value => bottom - (bottom - plotTop) * value / 6;
      const xs = [rowX, rowX + cellW[0], rowX + cellW[0] + cellW[1]];
      const valueX = inline ? rowX + keyW + arrowGap : rowX + keyW - cellW[3];
      const cell = (x, top, w, head, text, stroke, colour) => <g key={head}>
        <Label x={x + w / 2} y={top - 0.5 * fs} anchor="middle" fill={ink.muted}>{head}</Label>
        <rect x={x} y={top} width={w} height={cellH} fill={ink.fill} stroke={stroke} strokeWidth="1.4" />
        <Label x={x + w / 2} y={top + cellH / 2 + 0.35 * fs} anchor="middle" fill={colour}>{text}</Label>
      </g>;
      const point = coordinateRun[1];
      const px = sx(1), py = sy(point.loss);
      return <>
        <polyline points={`${rowX},${bracketY + 0.5 * fs} ${rowX},${bracketY} ${rowX + keyW},${bracketY} ${rowX + keyW},${bracketY + 0.5 * fs}`}
          fill="none" stroke={ink.focus} strokeWidth="1.4" />
        <Label x={rowX + keyW / 2} y={bracketY - 0.4 * fs} anchor="middle" fill={ink.focus}>key</Label>
        {[0, 1, 2].map(index => cell(xs[index], cellTop, cellW[index], recordHeads[index], recordCells[index], ink.data, ink.data))}
        {cell(valueX, valueTop, cellW[3], recordHeads[3], recordCells[3], ink.focus, ink.focus)}
        {inline
          ? <Arrow x1={rowX + keyW + 0.3 * fs} y1={cellTop + cellH / 2} x2={valueX - 0.2 * fs} y2={cellTop + cellH / 2} colour={ink.neutral} head={0.5 * fs} />
          : <Arrow x1={rowX + keyW - cellW[3] / 2} y1={cellTop + cellH + 0.2 * fs} x2={rowX + keyW - cellW[3] / 2} y2={valueTop - 1.6 * fs} colour={ink.neutral} head={0.5 * fs} />}
        <line x1={px} y1={cellTop + cellH} x2={px} y2={py - 0.5 * fs} stroke={ink.focus} strokeWidth="1.4" strokeDasharray="5 4" />
        <line className="et-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
        <line className="et-axis" x1={left} x2={left} y1={plotTop} y2={bottom} />
        {[0, 2, 4, 6].map(value => <g key={`y${value}`}>
          <line className="et-axis" x1={left - 5} x2={left} y1={sy(value)} y2={sy(value)} />
          <Label x={left - 8} y={sy(value) + 0.35 * fs} anchor="end">{value}</Label>
        </g>)}
        {[0, 5, 10, 15, 20].map(value => <g key={`x${value}`}>
          <line className="et-axis" x1={sx(value)} x2={sx(value)} y1={bottom} y2={bottom + 5} />
          <Label x={sx(value)} y={bottom + 6 + fs} anchor="middle">{value}</Label>
        </g>)}
        <Label x={right} y={plotTop - 0.6 * fs} anchor="end" fill={ink.muted}>y: train loss</Label>
        <Label x={(left + right) / 2} y={bottom + 6 + 2.3 * fs} anchor="middle" fill={ink.muted}>step = updates completed</Label>
        <polyline points={coordinateRun.map(row => `${sx(row.step)},${sy(row.loss)}`).join(' ')} fill="none" stroke={ink.data} strokeWidth="1.4" />
        {coordinateRun.map(row => <circle key={row.step} cx={sx(row.step)} cy={sy(row.loss)} r={0.17 * fs} fill={ink.data} />)}
        <circle cx={px} cy={py} r={0.45 * fs} fill="none" stroke={ink.focus} strokeWidth="2" />
        <Label x={px + 0.75 * fs} y={py - 0.55 * fs} fill={ink.focus}>after update 1</Label>
      </>;
    }}</Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §5 store layout */

const storeNodes = [
  { lines: ['runs', ['1de49b5a… · FINISHED', ink.muted]], stroke: ink.data, colour: ink.data },
  { lines: ['metrics', ['train/loss 0 → 5.5', ink.muted], ['train/loss 1 → 3.2175', ink.muted]], stroke: ink.data, colour: ink.data },
  { lines: ['artifacts', ['checkpoint/step-1', ink.muted], ['→ 71a5c9f5…', ink.muted]], stroke: ink.data, colour: ink.data },
  { lines: ['file 71a5c9f5…', ['bytes of step-1 checkpoint', ink.muted]], stroke: ink.output, colour: ink.output },
  { lines: ['file 5ed1b9b1…', ['no row names it', ink.conflict]], stroke: ink.conflict, colour: ink.conflict, dash: '6 4' },
  { lines: ['…-manifest.json', ['config, status, metrics', ink.muted], ['artifact name → digest', ink.muted]], stroke: ink.focus, colour: ink.focus, before: ['export reads both', ink.focus] },
];
const storeGroups = [
  { title: 'runs.sqlite (3 tables)', first: 0, last: 2 },
  { title: 'objects/ (digest names)', first: 3, last: 4 },
];
const storeEdges = [
  { from: 2, to: 3, side: 'right', lane: 1, fromAt: 0.72, toAt: 0.3, colour: ink.output },
  { from: 0, to: 5, side: 'left', lane: 1, toAt: 0.3, colour: ink.data },
  { from: 1, to: 5, side: 'left', lane: 1, toAt: 0.3, colour: ink.data },
  { from: 2, to: 5, side: 'left', lane: 1, toAt: 0.3, colour: ink.data },
  { from: 3, to: 5, side: 'right', lane: 2, fromAt: 0.72, toAt: 0.5, colour: ink.output },
];

export function StoreLayoutFigure() {
  const describe = 'Two storage domains drawn top to bottom. The file runs.sqlite holds three tables: runs, with run 1de49b5a and status FINISHED; metrics, with train/loss step 0 value 5.5 and step 1 value 3.2175; and artifacts, mapping checkpoint/step-1 to digest 71a5c9f5. A peach edge leads from that artifacts row to the file 71a5c9f5 in the objects directory, where every file is named by its SHA-256. The objects directory also holds a dashed rose file 5ed1b9b1 that no row names. The export, a manifest JSON file holding config, status, metrics and artifact name to digest, is built from all three tables and from the referenced file, which it hashes again; the unnamed file has no edge.';
  return <Figure id="store-layout" caption={<>The program’s run on disk, plus one file a crash could leave behind (dashed rose).</>}>
    <Canvas label={describe} maxWidth={620} layout={(W, fs) => columnLayout(W, fs, { nodes: storeNodes, groups: storeGroups, leftLanes: 1, rightLanes: 2 })}>
      {({ fs, ...g }) => <ColumnGraph g={g} fs={fs} nodes={storeNodes} edges={storeEdges} />}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ §8 resume versus restart */

const resumeRate = 0.02;
const continued = trainingHistory(4, resumeRate, 160);
const restartedTail = trainingHistory(4, resumeRate, 60).slice(1).map(row => ({ ...row, step: row.step + 100 }));
const restarted = [...continued.slice(0, 101), ...restartedTail];

function ResumePanel({ x, y, w, h, fs, rows, title, colour, note }) {
  const left = x + textWidth('6', fs) + 1.0 * fs;
  const right = x + w - 1.2 * fs;
  const top = y + 2.6 * fs;
  const bottom = top + h;
  const sx = step => left + (right - left) * step / 160;
  const sy = value => bottom - (bottom - top) * value / 6;
  return <g>
    <Label x={x + 0.1 * fs} y={y + 1.0 * fs} fill={colour}>{title}</Label>
    <Label x={right} y={top - 0.6 * fs} anchor="end" fill={ink.muted}>y: train loss</Label>
    <line className="et-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
    <line className="et-axis" x1={left} x2={left} y1={top} y2={bottom} />
    {[0, 2, 4, 6].map(value => <g key={`y${value}`}>
      <line className="et-axis" x1={left - 5} x2={left} y1={sy(value)} y2={sy(value)} />
      <Label x={left - 8} y={sy(value) + 0.35 * fs} anchor="end">{value}</Label>
    </g>)}
    {[0, 40, 80, 120, 160].map(value => <g key={`x${value}`}>
      <line className="et-axis" x1={sx(value)} x2={sx(value)} y1={bottom} y2={bottom + 5} />
      <Label x={sx(value)} y={bottom + 6 + fs} anchor="middle">{value}</Label>
    </g>)}
    <line x1={sx(100)} x2={sx(100)} y1={top} y2={bottom} stroke={ink.used} strokeWidth="1.3" strokeDasharray="5 4" />
    <Label x={sx(100) - 0.4 * fs} y={top + 1.0 * fs} anchor="end" fill={ink.muted}>stopped at 100</Label>
    {note && note.map((line, index) => <Label key={index} x={sx(100) - 0.4 * fs} y={top + (2.4 + 1.3 * index) * fs} anchor="end" fill={ink.conflict}>{line}</Label>)}
    <polyline points={rows.map(row => `${sx(row.step)},${sy(row.loss)}`).join(' ')} fill="none" stroke={colour} strokeWidth="1.6" />
    <Label x={left} y={bottom + 6 + 2.3 * fs} fill={ink.muted}>logged step</Label>
    <circle cx={sx(100)} cy={sy(rows[100].loss)} r={0.25 * fs} fill={colour} />
  </g>;
}

export function ResumeFigure() {
  const jump = restarted[101].loss;
  const describe = `Two loss histories against logged step from 0 to 160, both stopped after step 100. In A, the tracker run is resumed and logging continues at step 101, but the weights restarted from zero: the loss jumps from ${round(continued[100].loss, 4)} at step 100 to ${round(jump, 2)} at step 101 and then falls again. In B, the checkpoint from step 100 was restored, so the history continues smoothly to ${round(continued[160].loss, 5)} at step 160. A checkpoint box below B reads: checkpoint/step-100, run calib-03, step 100, w and b, SHA-256 9a5d4187; an amber arrow leads from it to B's step-100 point.`;
  return <Figure id="resume" caption={<>Same run ID and the same logged steps; only in B does the model state after step 100 match its log.</>}>
    <Canvas label={describe} maxWidth={620} layout={(W, fs) => {
      const plotH = Math.max(6 * fs, Math.min(0.32 * W, 10 * fs));
      const panelH = 2.6 * fs + plotH + 6 + 3.0 * fs;
      const box = boxSize(['checkpoint/step-100', 'run calib-03 · step 100', 'w, b · sha256 9a5d4187…'], fs);
      const boxTop = 2 * panelH + 2.4 * fs;
      return { plotH, panelH, box, boxTop, height: boxTop + box.h + 0.4 * fs };
    }}>{({ width: W, fs, plotH, panelH, box, boxTop }) => {
      const left = textWidth('6', fs) + 1.0 * fs;
      const right = W - 1.2 * fs;
      const x100 = left + (right - left) * 100 / 160;
      const bx = Math.min(W - box.w - 1, Math.max(1, x100 - box.w / 2));
      const bTop = panelH + 2.6 * fs;
      const bBottom = bTop + plotH;
      const pointY = bBottom - plotH * continued[100].loss / 6;
      return <>
        <ResumePanel x={0} y={0} w={W} h={plotH} fs={fs} rows={restarted} title="A: weights restarted" colour={ink.conflict}
          note={[`101: ${round(jump, 2)}`, 'from w = b = 0']} />
        <ResumePanel x={0} y={panelH} w={W} h={plotH} fs={fs} rows={continued} title="B: checkpoint restored" colour={ink.input} />
        <Box x={bx} y={boxTop} w={box.w} h={box.h} fs={fs} stroke={ink.focus} colour={ink.focus}
          lines={['checkpoint/step-100', ['run calib-03 · step 100', ink.neutral], ['w, b · sha256 9a5d4187…', ink.muted]]} />
        <Arrow x1={x100} y1={boxTop - 0.1 * fs} x2={x100} y2={pointY + 0.4 * fs} colour={ink.focus} head={0.5 * fs} />
      </>;
    }}</Canvas>
  </Figure>;
}
