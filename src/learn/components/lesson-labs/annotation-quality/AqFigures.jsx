import { Box, Canvas, Label, Lines, Markers, approx, classInk, frac, ink, prob, round, textWidth } from './AqShared.jsx';
import {
  approvedIds, auditReference, auditSample, emCurrent, emIteration, emTriples, evidenceExample, evidenceSteps, majority, overlapGraph,
  releaseItems, reviewQueue,
} from '../../../data/annotation-quality-models.js';

/* Drawings for "Data Annotation & Labeling — Advanced Workflows". Colour roles
 * are declared in AqShared.jsx. */

const WORKERS = ['A', 'B', 'C'];
/** An exact decimal (the lesson's products have at most eight decimals), no leading zero. */
const dec = value => round(value, 8).replace(/^0\./, '.');

/* ============================================================ §1 · one release, three questions */

function questionsLayout(width, fs) {
  const pad = 0.4 * fs;
  const itemW = textWidth('item', fs) + 0.6 * fs;
  const cell = 2.1 * fs, cellGap = 0.35 * fs;
  const headY = 1.1 * fs, top = 1.7 * fs, rowH = cell + cellGap;
  const cellX = [0, 1, 2].map(j => pad + itemW + j * (cell + cellGap));
  const arrowX0 = cellX[2] + cell + 0.35 * fs;
  const pillW = textWidth('tie', fs) + 0.9 * fs;
  const pillX = arrowX0 + 1.7 * fs;
  const gridW = Math.max(pillX + pillW, pillX + pillW / 2 + textWidth('proposal', fs) / 2) + 0.2 * fs;
  const gridH = top + releaseItems.length * rowH;
  const boxLines = {
    review: ['review queue', 'split votes:', `items ${reviewQueue.join(', ')}`],
    release: ['approved release', `items ${approvedIds.join(', ')}`, 'item 2 unresolved'],
    sample: ['audit sample', 'random draw:', `items ${auditSample.join(', ')}`],
    table: ['audit table', ...auditSample.map(id => `item ${id}: ref ${auditReference[id]}, ${auditReference[id] === majority(releaseItems.find(item => item.id === id).votes) ? 'match' : 'error'}`)],
  };
  const boxW = Math.max(...Object.values(boxLines).flat().map(line => textWidth(line, fs))) + 1.4 * fs;
  const boxH = 3 * 1.3 * fs + 0.9 * fs;
  const vGap = 2.3 * fs, rail = 1.3 * fs;
  const side = width >= gridW + 2.6 * fs + rail + boxW + rail + pad;
  const bx = side ? gridW + 2.6 * fs + rail : Math.max(pad + rail, (width - boxW) / 2);
  const by = side ? 0.3 * fs : gridH + vGap;
  const ys = [0, 1, 2, 3].map(i => by + i * (boxH + vGap));
  const height = Math.max(gridH, ys[3] + boxH) + 0.4 * fs;
  return { pad, itemW, cell, cellGap, headY, top, rowH, cellX, arrowX0, pillW, pillX, gridW, gridH, boxLines, boxW, boxH, vGap, rail, side, bx, ys, height };
}

export function ReleaseQuestionsFigure() {
  return <Canvas maxWidth={760} label="Six items judged by workers A, B and C, some judgments missing. A strict majority proposes a target per item. Items 2, 4 and 5 have split votes and go to the review queue; the approved release holds items 1, 3, 4, 5 and 6 with item 2 unresolved; a random audit sample draws items 1 and 6 from the release into an audit table, which is recorded beside the release and never overwrites it."
    height={(width, fs) => questionsLayout(width, fs).height}>{({ width, fs }) => {
    const L = questionsLayout(width, fs);
    const out = [<Markers key="m" id="aq-q" />];
    out.push(<Label key="h-item" x={L.pad} y={L.headY} fill={ink.muted}>item</Label>);
    WORKERS.forEach((w, j) => out.push(<Label key={`h-${w}`} x={L.cellX[j] + L.cell / 2} y={L.headY} anchor="middle" fill={ink.muted}>{w}</Label>));
    out.push(<Label key="h-prop" x={L.pillX + L.pillW / 2} y={L.headY} anchor="middle" fill={ink.muted}>proposal</Label>);
    releaseItems.forEach((item, i) => {
      const y = L.top + i * L.rowH, mid = y + L.cell / 2;
      const sampled = auditSample.includes(item.id), queued = reviewQueue.includes(item.id);
      const idX = L.pad + 0.9 * fs;
      if (sampled) out.push(<circle key={`s-${i}`} cx={idX} cy={mid} r={0.85 * fs} fill="none" stroke={ink.data} strokeWidth={1.8} />);
      out.push(<Label key={`id-${i}`} x={idX} y={mid + 0.36 * fs} anchor="middle" fill={sampled ? ink.data : ink.text}>{String(item.id)}</Label>);
      if (queued) out.push(<rect key={`q-${i}`} x={L.cellX[0] - 0.15 * fs} y={y - 0.12 * fs} width={3 * L.cell + 2 * L.cellGap + 0.3 * fs} height={L.cell + 0.24 * fs}
        rx={4} fill="none" stroke={ink.review} strokeWidth={2} />);
      item.votes.forEach((v, j) => {
        const style = classInk(v);
        out.push(<g key={`c-${i}-${j}`}>
          <rect x={L.cellX[j] + 0.12 * fs} y={y + 0.12 * fs} width={L.cell - 0.24 * fs} height={L.cell - 0.24 * fs} rx={3}
            fill={v ? style.fill : '#101112'} stroke={style.stroke} strokeWidth={1.5} strokeDasharray={style.dash} />
          <Label x={L.cellX[j] + L.cell / 2} y={mid + 0.36 * fs} anchor="middle" fill={style.text}>{v || '—'}</Label>
        </g>);
      });
      out.push(<line key={`a-${i}`} x1={L.arrowX0} x2={L.pillX - 0.2 * fs} y1={mid} y2={mid} stroke={ink.axis} strokeWidth={1.3} markerEnd="url(#aq-q-fwd)" />);
      const p = majority(item.votes), style = classInk(p);
      out.push(<g key={`p-${i}`}>
        <rect x={L.pillX} y={mid - 0.8 * fs} width={L.pillW} height={1.6 * fs} rx={0.8 * fs} fill={p === 'tie' ? 'none' : style.fill} stroke={style.stroke} strokeWidth={1.5} strokeDasharray={style.dash} />
        <Label x={L.pillX + L.pillW / 2} y={mid + 0.36 * fs} anchor="middle" fill={style.text}>{p}</Label>
      </g>);
    });
    /* the four stores */
    const [yReview, yRelease, ySample, yTable] = L.ys;
    const cx = L.bx + L.boxW / 2;
    out.push(<Box key="b-review" x={L.bx} y={yReview} w={L.boxW} h={L.boxH} stroke={ink.review} fill={ink.reviewFill} lines={L.boxLines.review} fs={fs} />);
    out.push(<Box key="b-release" x={L.bx} y={yRelease} w={L.boxW} h={L.boxH} stroke={ink.release} fill={ink.releaseFill} lines={L.boxLines.release} fs={fs} textFill="#f0ce82" />);
    out.push(<Box key="b-sample" x={L.bx} y={ySample} w={L.boxW} h={L.boxH} stroke={ink.data} fill={ink.dataFill} lines={L.boxLines.sample} fs={fs} />);
    out.push(<Box key="b-table" x={L.bx} y={yTable} w={L.boxW} h={L.boxH} stroke={ink.data} lines={L.boxLines.table} fs={fs} />);
    /* judgments → review queue (split votes) and → release (unanimous items) */
    if (L.side) {
      const x0 = L.gridW + 0.4 * fs;
      out.push(<line key="g-review" x1={x0} x2={L.bx - 0.2 * fs} y1={yReview + L.boxH / 2} y2={yReview + L.boxH / 2} stroke={ink.review} strokeWidth={1.6} markerEnd="url(#aq-q-review)" />);
      out.push(<line key="g-release" x1={x0} x2={L.bx - 0.2 * fs} y1={yRelease + L.boxH / 2} y2={yRelease + L.boxH / 2} stroke={ink.release} strokeWidth={1.6} markerEnd="url(#aq-q-release)" />);
    } else {
      const y0 = L.gridH + 0.2 * fs;
      out.push(<line key="g-review" x1={cx} x2={cx} y1={y0} y2={yReview - 0.2 * fs} stroke={ink.review} strokeWidth={1.6} markerEnd="url(#aq-q-review)" />);
      const xl = L.bx - L.rail;
      out.push(<path key="g-release" d={`M${xl},${y0} V${yRelease + L.boxH / 2} H${L.bx - 0.2 * fs}`} fill="none" stroke={ink.release} strokeWidth={1.6} markerEnd="url(#aq-q-release)" />);
    }
    out.push(<line key="review-release" x1={cx} x2={cx} y1={yReview + L.boxH} y2={yRelease - 0.2 * fs} stroke={ink.review} strokeWidth={1.6} markerEnd="url(#aq-q-review)" />);
    out.push(<line key="release-sample" x1={cx} x2={cx} y1={yRelease + L.boxH} y2={ySample - 0.2 * fs} stroke={ink.data} strokeWidth={1.6} markerEnd="url(#aq-q-data)" />);
    out.push(<line key="sample-table" x1={cx} x2={cx} y1={ySample + L.boxH} y2={yTable - 0.2 * fs} stroke={ink.data} strokeWidth={1.6} markerEnd="url(#aq-q-data)" />);
    /* the audit table is kept beside the release: a dashed line ending in a bar */
    const xr = L.bx + L.boxW + L.rail;
    const yEnd = yRelease + L.boxH / 2, xEnd = L.bx + L.boxW + 0.35 * fs;
    out.push(<path key="no-write" d={`M${L.bx + L.boxW},${yTable + L.boxH / 2} H${xr} V${yEnd} H${xEnd}`} fill="none" stroke={ink.muted} strokeWidth={1.5} strokeDasharray="5 4" />);
    out.push(<line key="no-write-bar" x1={xEnd} x2={xEnd} y1={yEnd - 0.6 * fs} y2={yEnd + 0.6 * fs} stroke={ink.muted} strokeWidth={2.4} />);
    return <>{out}</>;
  }}</Canvas>;
}

/* ============================================================ §2 · one worker's error matrix as two columns */

function columnsLayout(fs) {
  const labelW = textWidth('obs 0: .95', fs) + 0.4 * fs;
  const barW = 2.2 * fs, barGap = 2 * fs;
  const x0 = labelW, x1 = labelW + barW + barGap;
  const width = 2 * labelW + 2 * barW + barGap;
  const headY = 1.0 * fs, top = 1.6 * fs, barH = 5 * fs;
  return { labelW, barW, barGap, x0, x1, width, headY, top, barH, height: top + barH + 0.6 * fs };
}

/** Two stacked bars, the columns "true 0" and "true 1" of one worker's matrix.
 * Each column sums to one: observed 0 on top, observed 1 below. The segments the
 * worker's actual judgment selects are outlined in white. */
function WorkerColumns({ x, y, fs, sens, spec, vote, dashed }) {
  const L = columnsLayout(fs);
  const out = [];
  const cols = [
    { cls: '0', x: x + L.x0, parts: [spec, 1 - spec], side: 'left' },
    { cls: '1', x: x + L.x1, parts: [1 - sens, sens], side: 'right' },
  ];
  cols.forEach(col => {
    const head = classInk(col.cls);
    out.push(<Label key={`h${col.cls}`} x={col.x + L.barW / 2} y={y + L.headY} anchor="middle" fill={head.text}>{`true ${col.cls}`}</Label>);
    let top = y + L.top;
    col.parts.forEach((p, observed) => {
      const h = p * L.barH;
      const style = classInk(String(observed));
      const chosen = String(observed) === vote;
      out.push(<rect key={`s${col.cls}${observed}`} x={col.x} y={top} width={L.barW} height={Math.max(h, 0.5)}
        fill={chosen ? style.fill : 'none'} stroke={chosen ? ink.trace : style.stroke} strokeOpacity={chosen ? 1 : 0.55}
        strokeWidth={chosen ? 2.4 : 1.2} strokeDasharray={dashed && chosen ? '5 3' : undefined} />);
      const ly = Math.min(y + L.top + L.barH + 0.3 * fs, Math.max(y + L.top + 0.85 * fs, top + h / 2 + 0.36 * fs));
      const text = `obs ${observed}: ${prob(p)}`;
      out.push(<Label key={`l${col.cls}${observed}`} x={col.side === 'left' ? col.x - 0.4 * fs : col.x + L.barW + 0.4 * fs} y={ly}
        anchor={col.side === 'left' ? 'end' : 'start'} fill={chosen ? ink.trace : ink.muted} weight={chosen ? 600 : undefined}>{text}</Label>);
      top += h;
    });
  });
  return <g>{out}</g>;
}

/** Two horizontal mass bars, one per class; full width = 0.5. */
function MassBars({ x, y, w, fs, lines, values }) {
  const out = [];
  const barH = 0.8 * fs;
  [0, 1].forEach(c => {
    const style = classInk(String(c));
    const ty = y + c * 2.6 * fs + 0.95 * fs;
    out.push(<Label key={`t${c}`} x={x} y={ty} fill={style.text}>{lines[c]}</Label>);
    const by = ty + 0.5 * fs;
    out.push(<rect key={`f${c}`} x={x} y={by} width={w} height={barH} fill="none" stroke={ink.dim} strokeWidth={1} />);
    out.push(<rect key={`b${c}`} x={x} y={by} width={Math.max(0.5, Math.min(1, values[c] / 0.5) * w)} height={barH} fill={style.fill} stroke={style.stroke} strokeWidth={1.4} />);
  });
  return <g>{out}</g>;
}
const MASS_H = fs => 2 * 2.6 * fs + 0.2 * fs;

function evidenceLayout(width, fs, stages) {
  const pad = 0.4 * fs;
  const C = columnsLayout(fs);
  const massLines = stages.map((s, i) => (i === 0
    ? [`true 0: ${dec(s.zero)}`, `true 1: ${dec(s.one)}`]
    : [`true 0: ${dec(stages[i - 1].zero)} × ${prob(s.l0)} = ${dec(s.zero)}`, `true 1: ${dec(stages[i - 1].one)} × ${prob(s.l1)} = ${dec(s.one)}`]));
  const massTextW = Math.max(...massLines.flat().map(t => textWidth(t, fs)));
  const side = width >= pad + C.width + 2.4 * fs + massTextW + pad;
  const massX = side ? pad + C.width + 2.4 * fs : pad;
  const massW = Math.max(6 * fs, (side ? width - massX - pad : width - 2 * pad));
  const titleH = 1.5 * fs, gap = 1.6 * fs;
  const blocks = [];
  let y = 0.2 * fs;
  stages.forEach((s, i) => {
    const titleY = y + 1.0 * fs;
    if (i === 0) {
      blocks.push({ titleY, massY: y + titleH, colsY: null });
      y += titleH + MASS_H(fs) + gap;
    } else if (side) {
      const colsY = y + titleH;
      const massY = colsY + (C.height - MASS_H(fs)) / 2;
      blocks.push({ titleY, colsY, massY });
      y = colsY + Math.max(C.height, MASS_H(fs)) + gap;
    } else {
      const colsY = y + titleH;
      const massY = colsY + C.height + 1.6 * fs;
      blocks.push({ titleY, colsY, massY });
      y = massY + MASS_H(fs) + gap;
    }
  });
  const postY = y + 0.4 * fs;
  return { pad, C, massLines, side, massX, massW, blocks, postY, height: postY + 5.5 * fs };
}

/** Prior, then each judgment: its worker's two columns and the class masses after
 * multiplying by the selected segments; last, the normalised posterior bar. */
export function EvidenceDrawing({ steps, maxWidth = 680, label }) {
  const { stages, exact, posterior } = steps;
  return <Canvas maxWidth={maxWidth} label={label} height={(width, fs) => evidenceLayout(width, fs, stages).height}>{({ width, fs }) => {
    const L = evidenceLayout(width, fs, stages);
    const out = [<Markers key="m" id="aq-ev" />];
    stages.forEach((s, i) => {
      const B = L.blocks[i];
      const title = i === 0 ? 'prior' : s.copy ? `${s.name}'s ${s.vote} counted again (a copy)` : `${s.name} said ${s.vote}`;
      out.push(<Label key={`t${i}`} x={L.pad} y={B.titleY} fill={i === 0 ? ink.muted : s.copy ? ink.muted : classInk(s.vote).text} weight={600}>{title}</Label>);
      if (i > 0) {
        out.push(<WorkerColumns key={`c${i}`} x={L.pad} y={B.colsY} fs={fs} sens={s.sens / 20} spec={s.spec / 20} vote={s.vote} dashed={s.copy} />);
        if (L.side) {
          const ay = B.colsY + L.C.top + L.C.barH / 2;
          out.push(<line key={`a${i}`} x1={L.pad + L.C.width + 0.5 * fs} x2={L.massX - 0.4 * fs} y1={ay} y2={ay} stroke={ink.axis} strokeWidth={1.3} markerEnd="url(#aq-ev-fwd)" />);
        } else {
          const ax = L.pad + L.C.width / 2;
          out.push(<line key={`a${i}`} x1={ax} x2={ax} y1={B.colsY + L.C.height + 0.2 * fs} y2={B.massY - 0.1 * fs} stroke={ink.axis} strokeWidth={1.3} markerEnd="url(#aq-ev-fwd)" />);
        }
      }
      out.push(<MassBars key={`mb${i}`} x={L.massX} y={B.massY} w={L.massW} fs={fs} lines={L.massLines[i]} values={[s.zero, s.one]} />);
    });
    /* normalised posterior: one 0–1 bar */
    const x0 = L.pad, w = width - 2 * L.pad, y = L.postY;
    const head = posterior === null ? 'P(true 1 | judgments): —' : `P(true 1 | judgments) = ${frac(exact)} ${approx(posterior)}`;
    const two = textWidth(head, fs) * 1.08 > w;
    const headLines = two ? [head.slice(0, head.indexOf(' = ')), head.slice(head.indexOf(' = ') + 1)] : [head];
    headLines.forEach((line, k) => out.push(<Label key={`ph${k}`} x={x0} y={y + 0.95 * fs + k * 1.3 * fs} fill={ink.text} weight={600}>{line}</Label>));
    if (posterior !== null) {
      const by = y + 1.5 * fs + (headLines.length - 1) * 1.3 * fs, bh = 1.0 * fs, split = x0 + (1 - posterior) * w;
      out.push(<rect key="p0" x={x0} y={by} width={Math.max(0.5, split - x0)} height={bh} fill={ink.zeroFill} stroke={ink.zero} strokeWidth={1.4} />);
      out.push(<rect key="p1" x={split} y={by} width={Math.max(0.5, x0 + w - split)} height={bh} fill={ink.oneFill} stroke={ink.one} strokeWidth={1.4} />);
      const q0 = { p: exact.q - exact.p, q: exact.q };
      out.push(<Label key="pl0" x={x0} y={by + bh + 1.15 * fs} fill={ink.zero}>{`true 0: ${frac(q0)}`}</Label>);
      out.push(<Label key="pl1" x={x0 + w} y={by + bh + 1.15 * fs} anchor="end" fill={ink.one}>{`true 1: ${frac(exact)}`}</Label>);
    }
    return <>{out}</>;
  }}</Canvas>;
}

const EXAMPLE = evidenceSteps(10, evidenceExample);
export function EvidenceFigure() {
  return <EvidenceDrawing steps={EXAMPLE} label="Prior one half for each class. Worker A, sensitivity and specificity .9, said 1: the selected segments are .1 under true 0 and .9 under true 1, giving masses .05 and .45. Worker B, sensitivity and specificity .6, said 0: the selected segments are .6 under true 0 and .4 under true 1, giving masses .03 and .18. Normalised, P(true 1 given both judgments) is 6/7, about .857." />;
}

/* ============================================================ §3 · one EM iteration on sparse triples */

const EM = emIteration();

function emLayout(width, fs) {
  const pad = 0.4 * fs;
  const taskW = textWidth('task', fs) + 0.6 * fs, workerW = textWidth('worker', fs) + 0.6 * fs, saidW = textWidth('said', fs) + 0.8 * fs;
  const numW = textWidth('.25 | .75', fs) + 0.4 * fs;
  const barX = pad + taskW + workerW + saidW;
  const barW = Math.max(4 * fs, Math.min(10 * fs, width - barX - numW - pad - 0.6 * fs));
  const headY = 1.0 * fs, rowTop = 1.6 * fs, rowH = 2.0 * fs;
  const rowsH = rowTop + emTriples.length * rowH;
  /* W's fractional counts as a 2 × 2 grid of contributions */
  const gridLab = textWidth('W said 0', fs) + 0.6 * fs;
  const cellW = Math.max(textWidth('t3 .4', fs) + 1.6 * fs, textWidth('sum 1.55', fs) + 1.2 * fs), cellH = 3 * 1.3 * fs + 0.9 * fs;
  const gridTop = rowsH + 4.4 * fs;
  const gridColY = gridTop + 0.2 * fs;
  const cellsTop = gridColY + 0.8 * fs;
  const sumY = cellsTop + 2 * cellH + 1.2 * fs;
  const colsTop = sumY + 2.6 * fs;
  const C = columnsLayout(fs);
  const eTop = colsTop + 1.4 * fs + C.height + 2.4 * fs;
  return { pad, taskW, workerW, saidW, numW, barX, barW, headY, rowTop, rowH, rowsH, gridLab, cellW, cellH, gridTop, gridColY, cellsTop, sumY, colsTop, C, eTop, height: eTop + 8.4 * fs };
}

export function EmStepFigure() {
  const t3 = EM.posterior.t3;
  return <Canvas maxWidth={620} label="Five annotation triples with each task's current soft class mass: t1 .25 and .75, t2 .9 and .1, t3 .4 and .6; worker V has no judgment of t2. M-step: W's three triples add their task's mass to the row of the label W gave, giving counts 1.3 and .7 for W said 0 and .25 and .75 for W said 1; the columns sum to 1.55 and 1.45 and normalise to 26/31 and 5/31 under true 0, 14/29 and 15/29 under true 1. E-step for t3: prior 31/60 and 29/60 times W's factors for said 0 and V's factor 1 for said 1 give masses 13/30 and 7/30, so P(t3 is class 1) moves from .6 to 7/20 = .35."
    height={(width, fs) => emLayout(width, fs).height}>{({ width, fs }) => {
    const L = emLayout(width, fs);
    const out = [<Markers key="m" id="aq-em" />];
    /* the triples */
    const heads = [['task', L.pad], ['worker', L.pad + L.taskW], ['said', L.pad + L.taskW + L.workerW]];
    heads.forEach(([t, x]) => out.push(<Label key={`h-${t}`} x={x} y={L.headY} fill={ink.muted}>{t}</Label>));
    out.push(<Label key="h-mass" x={L.barX} y={L.headY} fill={ink.muted}>{'true 0 | true 1'}</Label>);
    emTriples.forEach((t, i) => {
      const y = L.rowTop + i * L.rowH, mid = y + 0.8 * fs;
      const isW = t.worker === 'W';
      const tone = isW ? ink.text : ink.muted;
      out.push(<Label key={`r-t${i}`} x={L.pad} y={mid + 0.36 * fs} fill={ink.data}>{t.task}</Label>);
      out.push(<Label key={`r-w${i}`} x={L.pad + L.taskW} y={mid + 0.36 * fs} fill={tone} weight={isW ? 600 : undefined}>{t.worker}</Label>);
      const style = classInk(String(t.label));
      const sx = L.pad + L.taskW + L.workerW;
      out.push(<rect key={`r-s${i}`} x={sx} y={mid - 0.75 * fs} width={1.6 * fs} height={1.5 * fs} rx={3} fill={style.fill} stroke={style.stroke} strokeWidth={1.4} />);
      out.push(<Label key={`r-sl${i}`} x={sx + 0.8 * fs} y={mid + 0.36 * fs} anchor="middle" fill={style.text}>{String(t.label)}</Label>);
      const m1 = emCurrent[t.task] / 100;
      const split = L.barX + (1 - m1) * L.barW;
      out.push(<rect key={`r-b0${i}`} x={L.barX} y={mid - 0.45 * fs} width={split - L.barX} height={0.9 * fs} fill={ink.zeroFill} stroke={ink.zero} strokeWidth={1.2} strokeOpacity={isW ? 1 : 0.5} />);
      out.push(<rect key={`r-b1${i}`} x={split} y={mid - 0.45 * fs} width={L.barX + L.barW - split} height={0.9 * fs} fill={ink.oneFill} stroke={ink.one} strokeWidth={1.2} strokeOpacity={isW ? 1 : 0.5} />);
      out.push(<Label key={`r-n${i}`} x={L.barX + L.barW + 0.5 * fs} y={mid + 0.36 * fs} fill={tone}>{`${prob(1 - m1)} | ${prob(m1)}`}</Label>);
    });
    out.push(<Label key="nov" x={L.pad} y={L.rowsH + 0.9 * fs} fill={ink.muted}>no (t2, V) triple</Label>);
    /* M-step arrow */
    const gx = L.pad + L.gridLab;
    out.push(<line key="m-arrow" x1={gx + L.cellW} x2={gx + L.cellW} y1={L.rowsH + 1.4 * fs} y2={L.gridTop - 1.4 * fs} stroke={ink.axis} strokeWidth={1.3} markerEnd="url(#aq-em-fwd)" />);
    out.push(<Label key="m-label" x={gx + L.cellW + 0.6 * fs} y={L.rowsH + 2.6 * fs} fill={ink.muted}>M-step for W</Label>);
    /* W's count grid */
    [0, 1].forEach(c => out.push(<Label key={`gc${c}`} x={gx + (c + 0.5) * L.cellW} y={L.gridColY} anchor="middle" fill={classInk(String(c)).text}>{`true ${c}`}</Label>));
    [0, 1].forEach(o => {
      const y = L.cellsTop + o * L.cellH;
      out.push(<Label key={`gr${o}`} x={gx - 0.4 * fs} y={y + L.cellH / 2 + 0.36 * fs} anchor="end" fill={classInk(String(o)).text}>{`W said ${o}`}</Label>);
      [0, 1].forEach(c => {
        const x = gx + c * L.cellW;
        out.push(<rect key={`g${o}${c}`} x={x} y={y} width={L.cellW} height={L.cellH} fill="none" stroke={ink.dim} strokeWidth={1.2} />);
        const parts = EM.contributions.W[o][c].map(p => `${p.task} ${prob(p.mass / 100)}`);
        const lines = [...parts, `= ${prob(EM.counts.W[o][c] / 100)}`];
        out.push(<Lines key={`gl${o}${c}`} x={x + 0.5 * fs} y={y + 1.25 * fs} lines={lines} fs={fs} fill={ink.text} />);
      });
    });
    [0, 1].forEach(c => out.push(<Label key={`sum${c}`} x={gx + (c + 0.5) * L.cellW} y={L.sumY} anchor="middle" fill={classInk(String(c)).text}>{`sum ${prob(EM.columns.W[c] / 100)}`}</Label>));
    /* normalised columns, drawn as in section 2 */
    const sens = EM.counts.W[1][1] / EM.columns.W[1], spec = EM.counts.W[0][0] / EM.columns.W[0];
    out.push(<Label key="n-title" x={L.pad} y={L.colsTop + 0.9 * fs} fill={ink.muted}>{'divide each column by its sum'}</Label>);
    out.push(<WorkerColumns key="cols" x={L.pad} y={L.colsTop + 1.4 * fs} fs={fs} sens={sens} spec={spec} vote="0" />);
    /* E-step for t3 */
    const f = t3.factors;
    const e = [
      { text: 'E-step for t3 (W said 0, V said 1)', fill: ink.text },
      { text: `true 0: ${frac(EM.prior.p0)} × ${frac(f[0].f0)} × ${frac(f[1].f0)}`, fill: ink.zero },
      { text: `= ${frac(t3.mass0Frac)}`, fill: ink.zero },
      { text: `true 1: ${frac(EM.prior.p1)} × ${frac(f[0].f1)} × ${frac(f[1].f1)}`, fill: ink.one },
      { text: `= ${frac(t3.mass1Frac)}`, fill: ink.one },
      { text: `P(t3 is 1): ${prob(emCurrent.t3 / 100)} → ${frac(t3.p1Frac)} = ${prob(t3.p1)}`, fill: ink.text },
    ];
    e.forEach((line, i) => out.push(<Label key={`e${i}`} x={L.pad + (line.text.startsWith('=') ? 1.2 * fs : 0)} y={L.eTop + i * 1.35 * fs} fill={line.fill} weight={i === 0 || i === 5 ? 600 : undefined}>{line.text}</Label>));
    return <>{out}</>;
  }}</Canvas>;
}

/* ============================================================ §4 · who labelled what */

function panelLayout(panel, fs, x0, y0, title) {
  const node = 2.2 * fs, spread = 4.4 * fs;
  const tasks = panel.tasks.map((t, i) => ({ id: t, x: x0 + 1.4 * fs + i * spread + node / 2 }));
  const workerIds = Object.keys(panel.shared);
  const singleIds = Object.keys(panel.single);
  const inner = Math.max(panel.tasks.length, workerIds.length, singleIds.length);
  const span = (inner - 1) * spread;
  const base = x0 + 1.4 * fs + node / 2;
  const place = ids => ids.map((id, i) => ({ id, x: base + (ids.length > 1 ? (i * span) / (ids.length - 1) : span / 2) }));
  const titleY = y0 + 1.0 * fs;
  const wY = y0 + 3.0 * fs, tY = wY + 5.4 * fs, sY = tY + 5.4 * fs;
  return { title, tasks, workers: place(workerIds), singles: place(singleIds), titleY, wY, tY, sY, node, width: 1.4 * fs + span + node + 1.4 * fs, height: sY + node / 2 + 0.6 * fs - y0 };
}

function overlapLayout(width, fs) {
  const pad = 0.4 * fs;
  const probe = panelLayout(overlapGraph.main, fs, 0, 0, '');
  const probeIsland = panelLayout(overlapGraph.island, fs, 0, 0, '');
  const side = width >= 2 * pad + probe.width + 2 * fs + Math.max(probeIsland.width, textWidth('island: no shared task', fs));
  const main = panelLayout(overlapGraph.main, fs, pad, 0, 'connected block');
  const islandX = side ? pad + probe.width + 2 * fs : pad;
  const island = panelLayout(overlapGraph.island, fs, islandX, side ? 0 : main.height + 1.2 * fs, 'island: no shared task');
  return { pad, side, main, island, height: Math.max(main.height, island.titleY - 1.0 * fs + island.height) + 0.2 * fs };
}

function GraphPanel({ P, panel, fs, divider }) {
  const out = [];
  const half = P.node / 2;
  const taskAt = id => P.tasks.find(t => t.id === id);
  out.push(<Label key="title" x={P.tasks[0].x - half - 1.0 * fs} y={P.titleY} fill={ink.muted} weight={600}>{P.title}</Label>);
  if (divider) out.push(<line key="div" x1={divider.x1} x2={divider.x2} y1={divider.y} y2={divider.y} stroke={ink.dim} strokeWidth={1} strokeDasharray="2 5" />);
  const edge = (wx, wy, tx, ty, key, dashed) => {
    const dx = tx - wx, dy = ty - wy, d = Math.hypot(dx, dy);
    const r = half + 0.15 * fs;
    // stop at the worker circle and at the task square's edge
    const sq = Math.min(Math.abs(d / dy) * (half + 0.15 * fs), d / 2);
    out.push(<line key={key} x1={wx + (dx / d) * r} y1={wy + (dy / d) * r} x2={tx - (dx / d) * sq} y2={ty - (dy / d) * sq} stroke={ink.axis} strokeWidth={1.4} strokeDasharray={dashed ? '4 3' : undefined} />);
  };
  P.workers.forEach(w => panel.shared[w.id].forEach(t => edge(w.x, P.wY, taskAt(t).x, P.tY, `e-${w.id}-${t}`)));
  P.singles.forEach(w => edge(w.x, P.sY, taskAt(panel.single[w.id]).x, P.tY, `s-${w.id}`, true));
  P.tasks.forEach(t => out.push(<g key={t.id}>
    <rect x={t.x - half} y={P.tY - half} width={P.node} height={P.node} rx={3} fill={ink.dataFill} stroke={ink.data} strokeWidth={1.6} />
    <Label x={t.x} y={P.tY + 0.36 * fs} anchor="middle" fill={ink.data}>{t.id}</Label>
  </g>));
  P.workers.forEach(w => out.push(<g key={w.id}>
    <circle cx={w.x} cy={P.wY} r={half} fill="#151618" stroke={ink.text} strokeWidth={1.6} />
    <Label x={w.x} y={P.wY + 0.36 * fs} anchor="middle" fill={ink.text}>{w.id}</Label>
  </g>));
  P.singles.forEach(w => out.push(<g key={w.id}>
    <circle cx={w.x} cy={P.sY} r={half} fill="#101112" stroke={ink.muted} strokeWidth={1.4} strokeDasharray="4 3" />
    <Label x={w.x} y={P.sY + 0.36 * fs} anchor="middle" fill={ink.muted}>{w.id}</Label>
  </g>));
  return <g>{out}</g>;
}

export function OverlapFigure() {
  return <Canvas maxWidth={720} label="A worker–task graph. Connected block: tasks t1 to t4; workers w1 to w4 each judged two or three of them, so their judgments overlap; workers w5, w6 and w7 judged one task each. Island: tasks t5 and t6 judged by workers w8 and w9, and w10 judged t6 only; no worker connects the island to the block."
    height={(width, fs) => overlapLayout(width, fs).height}>{({ width, fs }) => {
    const L = overlapLayout(width, fs);
    const divider = L.side ? null : { x1: L.pad, x2: width - L.pad, y: L.island.titleY - 1.9 * fs };
    return <>
      <GraphPanel P={L.main} panel={overlapGraph.main} fs={fs} />
      <GraphPanel P={L.island} panel={overlapGraph.island} fs={fs} divider={divider} />
    </>;
  }}</Canvas>;
}
