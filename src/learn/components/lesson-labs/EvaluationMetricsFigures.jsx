import { METRIC_ROWS, RESIDUAL_ROWS, DOCUMENT_ROWS, binaryMetrics, rankingMetrics, probabilityMetrics, retrievalMetrics } from '../../data/evaluation-metrics-models';
import measured from '../../data/evaluation-metrics-data.json';
import { Axes, Canvas, ItemMark, Key, Label, Table, clampX, count, ink, placeLabels, round, textWidth } from './EvaluationMetricsShared.jsx';
import './evaluation-metrics.css';

/* ============================================================ items on a score line */

const flagged = (score, threshold) => score >= threshold;
const fraction = (numerator, denominator) => `${numerator}/${denominator}`;

/** The score line: negatives in the upper lane, positives in the lower lane,
 * the threshold as an amber dashed line. With `quadrants`, the same items are
 * dropped into the four confusion-matrix cells below, and the two denominators
 * are outlined: the flagged column (precision) and the actual-positive row
 * (recall). */
function scoreLayout(W, fs, quadrants) {
  const tY = fs + 2;
  const negId = tY + fs + 10;
  const negY = negId + 0.25 * fs + 11;
  const posY = negY + 24;
  const posId = posY + 10 + 0.8 * fs;
  const axisY = posId + 10;
  const tickY = axisY + 8 + fs;
  if (!quadrants) return { tY, negId, negY, posY, posId, axisY, tickY, height: tickY + 0.4 * fs + 2 };
  const headY = tickY + fs + 18;
  const gridTop = headY + 0.25 * fs + 10;
  const rowLabelW = textWidth('actual +', fs) + 6;
  const gx0 = rowLabelW + 8, gx1 = W - 8, gap = 8;
  const cellW = (gx1 - gx0 - gap) / 2;
  const itemW = 12 + 5 + textWidth('A', fs) + 10;
  const perRow = Math.max(1, Math.floor((cellW - 12) / itemW));
  const itemRowH = Math.max(1.5 * fs, 20);
  const cellH = fs + 16 + Math.ceil(4 / perRow) * itemRowH;
  const gridBottom = gridTop + 2 * cellH + gap;
  const key1 = gridBottom + 12 + fs;
  const key2 = key1 + 1.6 * fs;
  return { tY, negId, negY, posY, posId, axisY, tickY, headY, gridTop, rowLabelW, gx0, gx1, gap, cellW, itemW, perRow, itemRowH, cellH, gridBottom, key1, key2, height: key2 + 0.5 * fs };
}

function laneGroups(rows) {
  const groups = new Map();
  rows.forEach(row => {
    const key = `${row.y}:${row.score}`;
    if (!groups.has(key)) groups.set(key, { score: row.score, positive: row.y === 1, ids: [] });
    groups.get(key).ids.push(row.id);
  });
  return [...groups.values()];
}

export function ThresholdDrawing({ rows = METRIC_ROWS, threshold = 0.8, quadrants = true, describe }) {
  const result = binaryMetrics(rows, threshold);
  const label = describe || `Score line from 0 to 1 with ${rows.length} items: ${rows.map(r => `${r.id} score ${r.score}, actual ${r.y ? 'positive' : 'negative'}`).join('; ')}. Threshold ${Number.isFinite(threshold) ? `t = ${round(threshold, 2)}` : 'above every score'}; items with score at least t are flagged. TP ${result.tp}, FP ${result.fp}, FN ${result.fn}, TN ${result.tn}.`;
  return <Canvas label={label} maxWidth={760} height={(W, fs) => scoreLayout(W, fs, quadrants).height}>{({ width: W, fs }) => {
    const g = scoreLayout(W, fs, quadrants);
    const L = 12, R = W - 12;
    const x = s => L + (R - L) * Math.max(0, Math.min(1, s));
    const tx = x(threshold);
    const tText = !Number.isFinite(threshold) ? 't above every score: none flagged'
      : rows.some(r => flagged(r.score, threshold)) ? `t = ${round(threshold, 2)}: flag s ≥ t` : `t = ${round(threshold, 2)}: none flagged`;
    const tw = textWidth(tText, fs);
    const tAnchorX = tx + tw + 6 <= W - 2 ? tx + 6 : Math.max(2, tx - 6 - tw);
    const cells = quadrants ? [
      { key: 'tn', name: 'TN', col: 0, row: 0 }, { key: 'fp', name: 'FP', col: 1, row: 0 },
      { key: 'fn', name: 'FN', col: 0, row: 1 }, { key: 'tp', name: 'TP', col: 1, row: 1 },
    ] : [];
    const cellX = col => g.gx0 + col * (g.cellW + g.gap);
    const cellY = row => g.gridTop + row * (g.cellH + g.gap);
    const byId = Object.fromEntries(rows.map(r => [r.id, r]));
    const precisionText = result.precision === null ? 'precision: 0/0, undefined' : `precision = TP/flagged = ${fraction(result.tp, result.tp + result.fp)}`;
    const recallText = result.recall === null ? 'recall: 0/0, undefined' : `recall = TP/actual + = ${fraction(result.tp, result.tp + result.fn)}`;
    return <>
      <line className="em-axis" x1={L} x2={R} y1={g.axisY} y2={g.axisY} />
      {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}>
        <line className="em-axis" x1={x(v)} x2={x(v)} y1={g.axisY} y2={g.axisY + 5} />
        {v % 0.5 === 0 && <text className="em-tick" x={clampX(x(v), textWidth(round(v), fs), W)} y={g.tickY} textAnchor="middle">{round(v)}</text>}
      </g>)}
      <line stroke={ink.focus} strokeWidth="2" strokeDasharray="5 4" x1={tx} x2={tx} y1={g.tY + 6} y2={g.axisY} />
      <Label x={tAnchorX} y={g.tY} fill={ink.focus}>{tText}</Label>
      {laneGroups(rows).map(group => {
        const cy = group.positive ? g.posY : g.negY;
        const cx = x(group.score);
        const n = group.ids.length;
        const text = group.ids.join(' ');
        const w = textWidth(text, fs);
        // A label never straddles the threshold line: move it to one side.
        const straddles = Math.abs(cx - tx) < w / 2 + 4;
        const side = tx + 5 + w <= W - 2 ? { x: tx + 5, anchor: 'start' } : { x: tx - 5, anchor: 'end' };
        const spot = straddles ? side : { x: clampX(cx, w, W), anchor: 'middle' };
        return <g key={`${group.positive}${group.score}`}>
          {group.ids.map((id, k) => <ItemMark key={id} x={cx + (k - (n - 1) / 2) * 14} y={cy} positive={group.positive} />)}
          <Label x={spot.x} y={group.positive ? g.posId : g.negId} anchor={spot.anchor} fill={group.positive ? ink.positive : ink.negative}>{text}</Label>
        </g>;
      })}
      {quadrants && <>
        <Label x={cellX(0) + g.cellW / 2} y={g.headY} anchor="middle">predicted −</Label>
        <Label x={cellX(1) + g.cellW / 2} y={g.headY} anchor="middle" fill={ink.focus}>predicted +</Label>
        <Label x={2} y={cellY(0) + g.cellH / 2 + 0.35 * fs} fill={ink.negative}>actual −</Label>
        <Label x={2} y={cellY(1) + g.cellH / 2 + 0.35 * fs} fill={ink.positive}>actual +</Label>
        {cells.map(cell => {
          const x0 = cellX(cell.col), y0 = cellY(cell.row);
          const ids = result.cells[cell.key];
          return <g key={cell.key}>
            <rect x={x0} y={y0} width={g.cellW} height={g.cellH} fill="none" stroke={ink.axis} strokeWidth="1.2" />
            <Label x={x0 + 8} y={y0 + fs + 6} fill={ink.light}>{cell.name} = {ids.length}</Label>
            {ids.map((id, k) => {
              const ix = x0 + 14 + (k % g.perRow) * g.itemW;
              const iy = y0 + fs + 14 + Math.floor(k / g.perRow) * g.itemRowH + g.itemRowH / 2;
              return <g key={id}>
                <ItemMark x={ix} y={iy} positive={byId[id].y === 1} />
                <Label x={ix + 11} y={iy + 0.35 * fs} fill={byId[id].y === 1 ? ink.positive : ink.negative}>{id}</Label>
              </g>;
            })}
          </g>;
        })}
        <rect x={cellX(1) - 4} y={g.gridTop - 4} width={g.cellW + 8} height={2 * g.cellH + g.gap + 8} fill="none" stroke={ink.focus} strokeWidth="2" strokeDasharray="6 4" />
        <rect x={g.gx0 - 2} y={cellY(1) - 2} width={g.gx1 - g.gx0 + 4} height={g.cellH + 4} fill="none" stroke={ink.light} strokeWidth="1.6" />
        <line x1={2} x2={26} y1={g.key1 - 0.35 * fs} y2={g.key1 - 0.35 * fs} stroke={ink.focus} strokeWidth="2" strokeDasharray="6 4" />
        <Label x={32} y={g.key1} fill={ink.focus}>{precisionText}</Label>
        <line x1={2} x2={26} y1={g.key2 - 0.35 * fs} y2={g.key2 - 0.35 * fs} stroke={ink.light} strokeWidth="1.6" />
        <Label x={32} y={g.key2} fill={ink.light}>{recallText}</Label>
      </>}
    </>;
  }}</Canvas>;
}

export const itemKey = [
  { name: 'actual negative', colour: ink.negative, mark: 'square' },
  { name: 'actual positive', colour: ink.positive, mark: 'circle' },
  { name: 'threshold t', colour: ink.focus, line: true, dash: '5 4' },
];

export function ThresholdFigure() {
  return <figure className="em-figure">
    <Key items={itemKey} />
    <ThresholdDrawing />
    <figcaption>The eight items at their scores, with the threshold at 0.8. Everything at or to the right of the amber line is flagged and drops into the predicted + column; the rest drop into predicted −. The dashed amber box is the flagged column, the denominator of precision. The light box is the actual-positive row, the denominator of recall.</figcaption>
  </figure>;
}

/* ============================================================ prevalence grids */

const prevalenceKinds = [
  { key: 'tp', name: 'TP', note: 'true alerts', colour: ink.positive },
  { key: 'fn', name: 'FN', note: 'missed', colour: ink.positiveDim },
  { key: 'fp', name: 'FP', note: 'false alerts', colour: ink.negative },
  { key: 'tn', name: 'TN', note: 'left alone', colour: '#2b2e33' },
];

function PrevalenceGrid({ prevalence }) {
  const n = 10000, positives = n * prevalence, negatives = n - positives;
  const counts = { tp: 0.8 * positives, fn: 0.2 * positives, fp: 0.1 * negatives, tn: 0.9 * negatives };
  const order = ['tp', 'fn', 'fp', 'tn'];
  const bounds = order.reduce((list, key) => [...list, (list.at(-1) || 0) + counts[key]], []);
  const precision = counts.tp / (counts.tp + counts.fp);
  const title = `${round(prevalence * 100)}% prevalence`;
  const describe = `${title}: 100 cells, each holding 100 of 10,000 items. TP ${count(counts.tp)}, FN ${count(counts.fn)}, FP ${count(counts.fp)}, TN ${count(counts.tn)}. Precision ${count(counts.tp)}/${count(counts.tp + counts.fp)}, about ${round(precision, 3)}.`;
  return <Canvas label={describe} maxWidth={420} height={(W, fs) => {
    const cell = Math.min(32, (W - 4) / 10);
    return fs + 10 + 10 * cell + 12 + 5 * 1.6 * fs;
  }}>{({ width: W, fs }) => {
    const cell = Math.min(32, (W - 4) / 10);
    const top = fs + 10;
    const parts = [];
    for (let i = 0; i < 100; i += 1) {
      const start = i * 100, end = start + 100;
      const cx = 2 + (i % 10) * cell, cy = top + Math.floor(i / 10) * cell;
      order.forEach((key, k) => {
        const lo = Math.max(start, k ? bounds[k - 1] : 0), hi = Math.min(end, bounds[k]);
        if (hi > lo) parts.push(<rect key={`${i}${key}`} x={cx + 1 + (cell - 2) * (lo - start) / 100} y={cy + 1} width={(cell - 2) * (hi - lo) / 100} height={cell - 2} fill={prevalenceKinds[k].colour} />);
      });
    }
    const keyTop = top + 10 * cell + 12;
    return <>
      <Label x={2} y={fs} fill={ink.light}>{title}</Label>
      {parts}
      {prevalenceKinds.map((kind, k) => <g key={kind.key}>
        <rect x={2} y={keyTop + k * 1.6 * fs} width={0.9 * fs} height={0.9 * fs} fill={kind.colour} stroke={ink.axis} />
        <Label x={8 + 0.9 * fs} y={keyTop + k * 1.6 * fs + 0.8 * fs}>{kind.name} {count(counts[kind.key])} {kind.note}</Label>
      </g>)}
      <Label x={2} y={keyTop + 4 * 1.6 * fs + 0.8 * fs} fill={ink.light}>precision ≈ {round(precision, 3)}</Label>
    </>;
  }}</Canvas>;
}

export function PrevalenceFigure() {
  return <figure className="em-figure">
    <div className="em-pair"><PrevalenceGrid prevalence={0.5} /><PrevalenceGrid prevalence={0.01} /></div>
    <figcaption>Each grid holds 10,000 items, 100 per cell, filled in the order TP, FN, FP, TN; a part-filled cell holds part of a hundred. The rates are the same in both grids: 80% of positives flagged, 10% of negatives flagged. The alerts are the bright blue TP cells plus the peach FP cells. At 50% prevalence the alerts are mostly blue; at 1% they are mostly peach.</figcaption>
  </figure>;
}

/* ============================================================ ROC and PR curves */

function curveLayout(W, fs) {
  const left = textWidth('0.5', fs) + 14;
  const right = W - 12;
  const top = 2.4 * fs + 10;
  const plotH = Math.min((right - left) * 0.8, 260);
  const bottom = top + plotH;
  return { left, right, top, bottom, height: bottom + 14 + 2.3 * fs + 12 };
}

/** One panel: ROC (recall against false positive rate, area shaded) or PR
 * (precision against recall, with the AP rectangles outlined). `upTo` draws
 * only the first operating points, for the step-through lab. */
export function CurvePanel({ rows = METRIC_ROWS, kind, upTo }) {
  const model = rankingMetrics(rows);
  const roc = kind === 'roc';
  if (roc && (!model.positives.length || !model.negatives.length)) return <p>ROC curve undefined: both observed classes are needed.</p>;
  if (!roc && !model.positives.length) return <p>PR curve undefined: there are no actual positives.</p>;
  const last = upTo ?? model.points.length - 1;
  const shown = model.points.slice(0, last + 1);
  const coords = shown.map(p => (roc ? [p.fpr, p.recall] : [p.recall, p.precision]));
  const name = roc ? 'ROC curve' : 'Precision–recall points';
  const describe = `${name}, axes 0 to 1. Points: ${shown.slice(1).map((p, i) => `${p.ids.join(' and ')} admitted at ${round(p.threshold, 2)}: (${round(coords[i + 1][0], 3)}, ${round(coords[i + 1][1], 3)})`).join('; ')}.`;
  return <Canvas label={describe} maxWidth={420} height={(W, fs) => curveLayout(W, fs).height}>{({ width: W, fs }) => {
    const g = curveLayout(W, fs);
    const sx = v => g.left + (g.right - g.left) * v;
    const sy = v => g.bottom - (g.bottom - g.top) * v;
    const pts = coords.map(([a, b]) => [sx(a), b === null ? null : sy(b)]);
    const segments = [[g.left, g.bottom, g.right, g.bottom], [g.left, g.top, g.left, g.bottom]];
    const polygons = [];
    const rects = [];
    if (roc) {
      for (let i = 1; i < pts.length; i += 1) segments.push([...pts[i - 1], ...pts[i]]);
      segments.push([sx(0), sy(0), sx(1), sy(1)]);
      // One shaded piece per rightward step, so each piece's box stays under the curve.
      for (let i = 1; i < pts.length; i += 1) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        if (x1 - x0 > 0.5) polygons.push([[x0, y0], [x1, y1], [x1, g.bottom], [x0, g.bottom]]);
      }
    } else {
      for (let i = 1; i < shown.length; i += 1) {
        const gain = shown[i].recall - shown[i - 1].recall;
        if (gain > 0) {
          const x0 = sx(shown[i - 1].recall), x1 = sx(shown[i].recall), y0 = sy(shown[i].precision);
          rects.push({ x0, x1, y0 });
          segments.push([x0, y0, x1, y0], [x0, y0, x0, g.bottom], [x1, y0, x1, g.bottom]);
        }
      }
    }
    const dotList = pts.map(([px, py], i) => (py === null || (!roc && i === 0) ? null : [px, py, i === last ? 7 : 4])).filter(Boolean);
    const yTitle = roc ? 'recall (TPR)' : 'precision';
    const xTitle = roc ? 'false positive rate' : 'recall';
    const requests = shown.map((p, i) => ({ i, x: pts[i][0], y: pts[i][1], text: p.ids.join(' ') })).filter(r => r.i > 0 && r.y !== null);
    const tickBoxes = [0, 0.5, 1].map(v => ({ x0: g.left - 10 - textWidth(round(v), fs), x1: g.left, y0: sy(v) - fs, y1: sy(v) + 0.6 * fs }));
    const spots = placeLabels(requests, { segments, dots: dotList, polygons, boxes: [{ x0: 0, y0: 0, x1: textWidth(yTitle, fs) + 4, y1: fs + 4 }, ...tickBoxes] }, { x0: 2, x1: W - 1, y0: g.top - 2.2 * fs, y1: g.bottom - 3 }, fs);
    return <>
      <text className="em-tick" x={2} y={fs}>{yTitle}</text>
      {roc && polygons.map((polygon, i) => <polygon key={i} points={polygon.map(p => p.join(',')).join(' ')} fill="#1f2a38" stroke="#1f2a38" strokeWidth="0.6" />)}
      {rects.map((r, i) => <rect key={i} x={r.x0} y={r.y0} width={r.x1 - r.x0} height={g.bottom - r.y0} fill="none" stroke={ink.violet} strokeWidth="1.6" strokeDasharray="4 3" />)}
      {roc && <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke={ink.muted} strokeDasharray="5 5" />}
      <Axes box={{ left: g.left, right: g.right, top: g.top, bottom: g.bottom }} sx={sx} sy={sy} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} fs={fs} width={W} />
      <text className="em-tick" x={g.right} y={g.bottom + 14 + 2.2 * fs} textAnchor="end">{xTitle}</text>
      {roc && <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke={ink.light} strokeWidth="2" />}
      {pts.map(([px, py], i) => (py === null || (!roc && i === 0) ? null
        : <circle key={i} cx={px} cy={py} r={i === last && upTo !== undefined ? 6 : 4} fill={i === last && upTo !== undefined ? ink.focus : ink.light} stroke={ink.ground} strokeWidth="1" />))}
      {spots.map((spot, k) => spot.leader && <line key={`l${k}`} x1={spot.leader[0]} y1={spot.leader[1]} x2={spot.leader[2]} y2={spot.leader[3]} stroke={ink.muted} strokeWidth="1" />)}
      {requests.map((r, k) => <Label key={r.i} x={spots[k].x} y={spots[k].y} anchor={spots[k].anchor} fill={r.i === last && upTo !== undefined ? ink.focus : ink.neutral}>{r.text}</Label>)}
    </>;
  }}</Canvas>;
}

export function CurvesFigure() {
  return <figure className="em-figure">
    <div className="em-pair"><CurvePanel kind="roc" /><CurvePanel kind="pr" /></div>
    <figcaption>The same eight scores read two ways. Each dot is one row of the threshold table, labelled by the items its threshold admits. On the ROC curve, the tied block B C moves up and right at once, so it is drawn as one diagonal step; the dashed diagonal is what a ranking with no information would trace, and the shaded area is the ROC-AUC. On the PR panel, each dashed violet rectangle is one Average Precision term: its width is the recall gained and its height is the precision after that block.</figcaption>
  </figure>;
}

/* ============================================================ pairs under the ROC staircase */

export function PairStaircaseFigure({ rows = METRIC_ROWS }) {
  const model = rankingMetrics(rows);
  const pos = [...model.positives].sort((a, b) => b.score - a.score);
  const neg = [...model.negatives].sort((a, b) => b.score - a.score);
  const credit = (p, q) => (p.score > q.score ? 1 : p.score === q.score ? 0.5 : 0);
  const columnTotals = neg.map(q => pos.reduce((sum, p) => sum + credit(p, q), 0));
  const total = columnTotals.reduce((a, b) => a + b, 0);
  const describe = `A ${pos.length} by ${neg.length} grid of positive–negative pairs. Columns are negatives ${neg.map(q => `${q.id} ${q.score}`).join(', ')}; rows from the bottom are positives ${pos.map(p => `${p.id} ${p.score}`).join(', ')}. A shaded cell means the positive outscores the negative; the tied pair C and B is half shaded. The ROC staircase runs along the edge of the shaded region. Column credits ${columnTotals.join(', ')}; total ${total} of ${pos.length * neg.length}.`;
  return <figure className="em-figure">
    <Canvas label={describe} maxWidth={520} height={(W, fs) => {
      const rowLabelW = textWidth('A 0.95', fs) + 10;
      const cell = Math.min(72, (W - rowLabelW - 10) / neg.length);
      return 1.6 * fs + 8 + pos.length * cell + 10 + 3 * 1.5 * fs + 6;
    }}>{({ width: W, fs }) => {
      const rowLabelW = textWidth('A 0.95', fs) + 10;
      const cell = Math.min(72, (W - rowLabelW - 10) / neg.length);
      const x0 = rowLabelW, top = 1.6 * fs + 8, bottom = top + pos.length * cell;
      const gx = j => x0 + j * cell;
      const gy = i => bottom - i * cell;
      const path = [[0, 0]];
      model.points.slice(1).forEach(p => path.push([p.fp, p.tp]));
      const stair = path.map(([a, b]) => [gx(a), gy(b)]);
      const polygon = [...stair, [gx(neg.length), bottom], [gx(0), bottom]];
      return <>
        <text className="em-tick" x={2} y={fs}>positives, best first ↑</text>
        <polygon points={polygon.map(p => p.join(',')).join(' ')} fill="#2a3d57" />
        {pos.map((p, i) => <line key={`h${i}`} className="em-guide" x1={x0} x2={gx(neg.length)} y1={gy(i + 1)} y2={gy(i + 1)} style={{ stroke: '#4a4f55' }} />)}
        {neg.map((q, j) => <line key={`v${j}`} className="em-guide" x1={gx(j + 1)} x2={gx(j + 1)} y1={top} y2={bottom} style={{ stroke: '#4a4f55' }} />)}
        <line className="em-axis" x1={x0} x2={gx(neg.length)} y1={bottom} y2={bottom} />
        <line className="em-axis" x1={x0} x2={x0} y1={top} y2={bottom} />
        <polyline points={stair.map(p => p.join(',')).join(' ')} fill="none" stroke={ink.light} strokeWidth="2.4" />
        {pos.map((p, i) => <Label key={p.id} x={x0 - 8} y={gy(i) - cell / 2 + 0.35 * fs} anchor="end" fill={ink.positive}>{p.id} {round(p.score, 2)}</Label>)}
        {neg.map((q, j) => <g key={q.id}>
          <Label x={gx(j) + cell / 2} y={bottom + 6 + fs} anchor="middle" fill={ink.negative}>{q.id} {round(q.score, 2)}</Label>
          <Label x={gx(j) + cell / 2} y={bottom + 6 + 2.5 * fs} anchor="middle" fill={ink.light}>{round(columnTotals[j])}</Label>
        </g>)}
        <Label x={x0} y={bottom + 6 + 4 * fs} fill={ink.neutral}>negatives, best first →</Label>
      </>;
    }}</Canvas>
    <figcaption>Each cell is one positive–negative pair. A shaded cell means the positive scored higher; the pair C and B tie at 0.8, so its cell is cut along the diagonal and half shaded. The light staircase is the ROC curve from the previous figure, drawn on the same square: every admitted positive steps up one row and every admitted negative steps right one column. The numbers under the columns are the credits in each column, 1.5 + 3 + 4 + 4 = {round(total)} of {pos.length * neg.length} cells, so the shaded area is the AUC, {round(model.auc, 6)}.</figcaption>
  </figure>;
}

/* ============================================================ probabilities and penalties */

export function ProbabilityFigure({ rows = METRIC_ROWS }) {
  const squared = rows.map(r => ({ ...r, score: r.score ** 2 }));
  const given = probabilityMetrics(rows).contributions, sq = probabilityMetrics(squared).contributions;
  const maxLog = Math.max(...given.map(r => r.log), ...sq.map(r => r.log));
  const describe = `Two probability rulers from 0 to 1. Upper ruler: the given p. Lower ruler: p squared. A line joins each item's two positions; no lines cross, so the order is the same. Below, each item's log-loss penalty: ${rows.map((r, i) => `${r.id} (actual ${r.y}) ${round(given[i].log, 3)} with p, ${round(sq[i].log, 3)} with p²`).join('; ')}.`;
  return <figure className="em-figure">
    <Key items={[...itemKey.slice(0, 2), { name: 'penalty with p', colour: ink.light, mark: 'block' }, { name: 'penalty with p²', colour: ink.violet, mark: 'block' }]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => 1.6 * fs + 14 + 64 + 16 + fs + 2 * fs + rows.length * (3 * fs + 4) + 4}>{({ width: W, fs }) => {
      const nameW = textWidth('p²', fs) + 10;
      const L = nameW + 8, R = W - 10;
      const x = s => L + (R - L) * s;
      const y1 = 1.6 * fs + 14, y2 = y1 + 64;
      const axisTicks = y2 + 16 + fs;
      const groups = laneGroups(rows.map(r => ({ ...r, y: 0 })));
      const barTop = axisTicks + 2 * fs;
      const valueW = textWidth('2.408', fs) + 8;
      const labelW = textWidth('A y=1', fs) + 10;
      const bx = labelW, bmax = W - valueW - bx - 4;
      const scale = v => bmax * v / maxLog;
      return <>
        <Label x={2} y={y1 + 0.35 * fs} fill={ink.light}>p</Label>
        <Label x={2} y={y2 + 0.35 * fs} fill={ink.violet}>p²</Label>
        <line className="em-axis" x1={L} x2={R} y1={y1} y2={y1} />
        <line className="em-axis" x1={L} x2={R} y1={y2} y2={y2} />
        {[0, 0.5, 1].map(v => <g key={v}>
          <line className="em-axis" x1={x(v)} x2={x(v)} y1={y1 - 4} y2={y1 + 4} />
          <line className="em-axis" x1={x(v)} x2={x(v)} y1={y2 - 4} y2={y2 + 4} />
          <text className="em-tick" x={clampX(x(v), textWidth(round(v), fs), W)} y={axisTicks} textAnchor="middle">{round(v)}</text>
        </g>)}
        {rows.map(r => <line key={`c${r.id}`} x1={x(r.score)} y1={y1 + 7} x2={x(r.score ** 2)} y2={y2 - 7} stroke={ink.muted} strokeWidth="1.2" />)}
        {groups.map(group => {
          const items = group.ids.map(id => rows.find(r => r.id === id));
          const n = items.length;
          return <g key={group.score}>
            {items.map((r, k) => <ItemMark key={r.id} x={x(r.score) + (k - (n - 1) / 2) * 14} y={y1} positive={r.y === 1} r={5.5} />)}
            <Label x={clampX(x(group.score), textWidth(group.ids.join(' '), fs), W)} y={y1 - 12} anchor="middle" fill={ink.light}>{group.ids.join(' ')}</Label>
          </g>;
        })}
        {rows.map(r => <ItemMark key={`s${r.id}`} x={x(r.score ** 2)} y={y2} positive={r.y === 1} r={4.5} />)}
        <Label x={2} y={barTop - 0.6 * fs} fill={ink.light}>log-loss penalty, nats</Label>
        {rows.map((r, i) => {
          const top = barTop + i * (3 * fs + 4);
          const c1 = top + 0.6 * fs, c2 = top + 2.05 * fs, h = 0.55 * fs;
          return <g key={`b${r.id}`}>
            <Label x={2} y={c1 + 0.35 * fs} fill={r.y ? ink.positive : ink.negative}>{r.id} y={r.y}</Label>
            <rect x={bx} y={c1 - h / 2} width={Math.max(1, scale(given[i].log))} height={h} fill={ink.light} />
            <Label x={bx + scale(given[i].log) + 6} y={c1 + 0.35 * fs}>{round(given[i].log, 3)}</Label>
            <rect x={bx} y={c2 - h / 2} width={Math.max(1, scale(sq[i].log))} height={h} fill={ink.violet} />
            <Label x={bx + scale(sq[i].log) + 6} y={c2 + 0.35 * fs} fill={ink.violet}>{round(sq[i].log, 3)}</Label>
          </g>;
        })}
      </>;
    }}</Canvas>
    <figcaption>Upper part: each item's probability before and after squaring, on the same 0–1 scale. The joining lines never cross, so the ranking and every tie stay the same, and ROC-AUC and AP cannot change. Lower part: the penalty −ln(probability given to what happened) for each item. Squaring lowers every probability, so the four positives (blue) receive larger penalties and the four negatives (peach) smaller ones; the mean over all eight rises from 0.577541 to 0.667335.</figcaption>
  </figure>;
}

/* ============================================================ residuals and the R² reference */

const panelKinds = [
  { key: 'a', name: 'predictor A', colour: ink.cyan, predict: r => r.a },
  { key: 'b', name: 'predictor B', colour: ink.violet, predict: r => r.b },
  { key: 'train', name: 'training mean 3', colour: ink.rose, predict: () => 3, constant: true },
  { key: 'ref', name: 'evaluation mean 4', colour: ink.light, predict: () => 4, constant: true },
];

function residualPanelLayout(kind, rows, W, fs) {
  const left = textWidth('12', fs) + 14;
  const sides = rows.map(r => Math.abs(r.y - kind.predict(r)));
  // Every panel uses one scale: the widest panel (evaluation mean) fits the narrowest column.
  const widest = Math.max(...panelKinds.map(k => rows.reduce((sum, r) => sum + Math.max(Math.abs(r.y - k.predict(r)), 0.8), 0)));
  const unit = Math.min(26, (W - left - 10 - rows.length * 10) / widest);
  const domain = [-2, 11];
  const top = 1.6 * fs + 10;
  const plotH = unit * (domain[1] - domain[0]);
  const bottom = top + plotH;
  return { left, unit, domain, top, bottom, sides, height: bottom + 10 + fs + 1.5 * fs + 8 };
}

function ResidualPanel({ kind, rows }) {
  const sse = rows.reduce((sum, r) => sum + (r.y - kind.predict(r)) ** 2, 0);
  const title = kind.key === 'ref' ? `${kind.name}: SST ${round(sse)}` : `${kind.name}: SSE ${round(sse)}`;
  const describe = `${title}. Targets ${rows.map(r => r.y).join(', ')}; predictions ${rows.map(r => kind.predict(r)).join(', ')}. Each square has the residual as its side, so its area is the squared error.`;
  return <Canvas label={describe} maxWidth={420} height={(W, fs) => residualPanelLayout(kind, rows, W, fs).height}>{({ width: W, fs }) => {
    const g = residualPanelLayout(kind, rows, W, fs);
    const sy = v => g.bottom - (v - g.domain[0]) * g.unit;
    let cursor = g.left + 10;
    const xs = rows.map((r, i) => { const here = cursor; cursor += Math.max(g.sides[i], 0.8) * g.unit + 10; return here; });
    return <>
      <Label x={2} y={fs} fill={kind.colour}>{title}</Label>
      <line className="em-axis" x1={g.left} x2={g.left} y1={g.top} y2={g.bottom} />
      <line className="em-axis" x1={g.left} x2={cursor} y1={g.bottom} y2={g.bottom} />
      {[0, 4, 8].map(v => <g key={v}>
        <line className="em-axis" x1={g.left - 5} x2={g.left} y1={sy(v)} y2={sy(v)} />
        <text className="em-tick" x={g.left - 8} y={sy(v) + 0.35 * fs} textAnchor="end">{v}</text>
      </g>)}
      {kind.constant && <line x1={g.left} x2={cursor} y1={sy(kind.predict())} y2={sy(kind.predict())} stroke={kind.colour} strokeWidth="1.6" strokeDasharray="6 4" />}
      {rows.map((r, i) => {
        const p = kind.predict(r), side = Math.abs(r.y - p) * g.unit;
        const x = xs[i];
        return <g key={r.id}>
          {side > 0 && <rect x={x} y={sy(Math.max(r.y, p))} width={side} height={side} fill={kind.colour} fillOpacity="0.28" stroke={kind.colour} strokeWidth="1.2" />}
          {!kind.constant && <path d={`M${x} ${sy(p) - 6} l6 6 -6 6 -6 -6 Z`} fill={kind.colour} />}
          <circle cx={x} cy={sy(r.y)} r="4" fill={ink.light} stroke={ink.ground} />
          <Label x={x} y={g.bottom + 8 + fs} anchor="middle" fill={ink.neutral}>{i + 1}</Label>
        </g>;
      })}
      <Label x={g.left} y={g.bottom + 8 + 2.4 * fs} fill={ink.neutral}>task →</Label>
    </>;
  }}</Canvas>;
}

export function RSquaredFigure({ rows = RESIDUAL_ROWS }) {
  return <figure className="em-figure">
    <Key items={[{ name: 'observed duration', colour: ink.light, mark: 'circle' }, { name: 'A', colour: ink.cyan, mark: 'diamond' }, { name: 'B', colour: ink.violet, mark: 'diamond' }, { name: 'training mean 3', colour: ink.rose, line: true, dash: '6 4' }, { name: 'evaluation mean 4', colour: ink.light, line: true, dash: '6 4' }]} />
    <div className="em-pair">{panelKinds.map(kind => <ResidualPanel key={kind.key} kind={kind} rows={rows} />)}</div>
    <figcaption>All four panels share one scale in minutes. Each square sits on a residual, the vertical gap between the observed dot and the prediction, so its area is that squared error; tasks are spaced to fit their squares. The last panel predicts the evaluation mean 4 for every task: its squares add to SST = 50, the denominator of R². A's squares add to 36, B's to 20 and the training-mean baseline's to 55, so R² is 1 − 36/50 = 0.28, 1 − 20/50 = 0.6 and 1 − 55/50 = −0.1.</figcaption>
  </figure>;
}

/* ============================================================ ranked documents */

/** Five judged documents in displayed order: rank, document, grade, and the
 * discounted gain each rank contributes inside the cutoff K. */
export function ShelfDrawing({ order = DOCUMENT_ROWS, cutoff = 3 }) {
  const result = retrievalMetrics(order, cutoff);
  const maxGain = Math.max(...result.ideal.map(r => r.gain), 1);
  const describe = `Documents in ranked order: ${result.actual.map(r => `rank ${r.rank} ${r.id}, grade ${r.grade}, gain ${r.gain}, contribution ${r.rank <= cutoff ? round(r.contribution, 3) : 0}`).join('; ')}. Cutoff K = ${cutoff}. DCG ${round(result.dcg, 3)}, ideal DCG ${round(result.idcg, 3)}, NDCG ${round(result.ndcg, 3)}.`;
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => 7.6 * fs + 52 + Math.min(110, 6 * fs)}>{({ width: W, fs }) => {
    const col = (W - 8) / order.length;
    const rankY = fs + 4;
    const tileTop = rankY + 10, tileH = 2.2 * fs;
    const gradeY = tileTop + tileH + 6 + fs;
    const barBase = gradeY + 14 + fs + Math.min(110, 6 * fs);
    const barMax = Math.min(110, 6 * fs);
    const cx = i => 4 + col * i + col / 2;
    const kx = 4 + col * cutoff;
    return <>
      {result.actual.map((r, i) => {
        const h = barMax * r.contribution / maxGain;
        const inside = r.rank <= cutoff;
        return <g key={r.id}>
          <Label x={cx(i)} y={rankY} anchor="middle" fill={ink.neutral}>rank {r.rank}</Label>
          <rect x={cx(i) - col / 2 + 4} y={tileTop} width={col - 8} height={tileH} fill="none" stroke={inside ? ink.focus : ink.axis} strokeWidth={inside ? 1.8 : 1.2} />
          <Label x={cx(i)} y={tileTop + tileH / 2 + 0.35 * fs} anchor="middle" fill={ink.light}>{r.id}</Label>
          <Label x={cx(i)} y={gradeY} anchor="middle" fill={r.grade ? ink.cyan : ink.muted}>rel {r.grade}</Label>
          {inside && h > 0 && <rect x={cx(i) - col * 0.2} y={barBase - h} width={col * 0.4} height={h} fill={ink.cyan} />}
          <Label x={cx(i)} y={barBase - h - 6} anchor="middle" fill={inside ? ink.light : ink.muted}>{inside ? round(r.contribution, 2) : '—'}</Label>
        </g>;
      })}
      <line className="em-axis" x1={4} x2={W - 4} y1={barBase} y2={barBase} />
      <line stroke={ink.focus} strokeWidth="2" strokeDasharray="5 4" x1={kx} x2={kx} y1={tileTop - 4} y2={barBase + 6} />
      <Label x={clampX(kx, textWidth(`K = ${cutoff}`, fs), W)} y={barBase + 8 + fs} anchor="middle" fill={ink.focus}>K = {cutoff}</Label>
    </>;
  }}</Canvas>;
}

/* ============================================================ the measured experiment */

const splitParts = [
  { n: 320, name: '320 training: fit scaler + model', colour: ink.neutral },
  { n: 80, name: '80 development: choose t', colour: ink.cyan },
  { n: 80, name: '80 test: report frozen rule', colour: ink.violet },
];

function DataSplit() {
  const describe = 'A bar of 480 rows drawn to scale: 320 training rows fit the scaler and model, 80 development rows choose the threshold, 80 test rows report the frozen rule.';
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => 24 + 10 + splitParts.length * 1.6 * fs + 4}>{({ width: W, fs }) => {
    const total = 480;
    let cursor = 2;
    const bar = splitParts.map(part => { const x = cursor, w = (W - 4) * part.n / total; cursor += w; return { ...part, x, w }; });
    return <>
      {bar.map(part => <rect key={part.name} x={part.x} y={2} width={part.w - 2} height={22} fill={part.colour} />)}
      {bar.map((part, k) => <g key={`k${part.name}`}>
        <rect x={2} y={34 + k * 1.6 * fs} width={0.9 * fs} height={0.9 * fs} fill={part.colour} />
        <Label x={8 + 0.9 * fs} y={34 + k * 1.6 * fs + 0.8 * fs}>{part.name}</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

function CostCurve() {
  const points = measured.development_thresholds.filter(p => Number.isFinite(p.threshold)).sort((a, b) => a.threshold - b.threshold);
  const selected = measured.selected_development_record;
  const maxCost = Math.max(...points.map(p => p.cost_fp1_fn5));
  const describe = `Development cost FP + 5FN against threshold for ${points.length} candidate thresholds; cost ranges from ${Math.min(...points.map(p => p.cost_fp1_fn5))} to ${maxCost}. The selected threshold ${round(selected.threshold, 4)} has the lowest cost, ${selected.cost_fp1_fn5}.`;
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => 1.6 * fs + 10 + Math.min(W * 0.55, 260) + 14 + 2.3 * fs + 12}>{({ width: W, fs }) => {
    const left = textWidth('200', fs) + 14, right = W - 12, top = 1.6 * fs + 10, bottom = top + Math.min(W * 0.55, 260);
    const sx = v => left + (right - left) * v, sy = v => bottom - (bottom - top) * v / 200;
    const line = points.map(p => [sx(p.threshold), sy(p.cost_fp1_fn5)]);
    const segments = [[left, bottom, right, bottom], [left, top, left, bottom]];
    for (let i = 1; i < line.length; i += 1) segments.push([...line[i - 1], ...line[i]]);
    const text = `t = ${round(selected.threshold, 3)}, cost ${selected.cost_fp1_fn5}`;
    const [spot] = placeLabels([{ x: sx(selected.threshold), y: sy(selected.cost_fp1_fn5), text, distance: 12 }], { segments, dots: line.map(([a, b]) => [a, b, 2]) }, { x0: left + 2, x1: W - 1, y0: top, y1: bottom - 3 }, fs);
    return <>
      <text className="em-tick" x={2} y={fs}>development cost FP + 5FN</text>
      <Axes box={{ left, right, top, bottom }} sx={sx} sy={sy} xTicks={[0, 0.5, 1]} yTicks={[0, 100, 200]} fs={fs} width={W} />
      <text className="em-tick" x={right} y={bottom + 14 + 2.2 * fs} textAnchor="end">threshold t</text>
      <polyline points={line.map(p => p.join(',')).join(' ')} fill="none" stroke={ink.light} strokeWidth="1.8" />
      <circle cx={sx(selected.threshold)} cy={sy(selected.cost_fp1_fn5)} r="6" fill={ink.focus} stroke={ink.ground} />
      {spot.leader && <line x1={spot.leader[0]} y1={spot.leader[1]} x2={spot.leader[2]} y2={spot.leader[3]} stroke={ink.focus} strokeWidth="1" />}
      <Label x={spot.x} y={spot.y} anchor={spot.anchor} fill={ink.focus}>{text}</Label>
    </>;
  }}</Canvas>;
}

function CostBars() {
  const fixed = measured.reports['fixed_0.5'], chosen = measured.reports.development_selected;
  const bars = [
    { name: `fixed t = 0.5: ${fixed.fp} + 5×${fixed.fn} = ${fixed.cost_fp1_fn5}`, fp: fixed.fp, fn: fixed.fn },
    { name: `selected t ≈ 0.120: ${chosen.fp} + 5×${chosen.fn} = ${chosen.cost_fp1_fn5}`, fp: chosen.fp, fn: chosen.fn },
  ];
  const describe = `Test cost as stacked bars: ${bars.map(b => b.name).join('; ')}. False alerts in peach, five times the missed positives in blue.`;
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => bars.length * (1.6 * fs + 28) + 4}>{({ width: W, fs }) => {
    const scale = (W - 8) / 30;
    return bars.map((bar, k) => {
      const top = k * (1.6 * fs + 28);
      return <g key={bar.name}>
        <Label x={2} y={top + fs} fill={ink.light}>{bar.name}</Label>
        <rect x={2} y={top + 1.6 * fs} width={bar.fp * scale} height={18} fill={ink.negative} />
        <rect x={2 + bar.fp * scale} y={top + 1.6 * fs} width={5 * bar.fn * scale} height={18} fill={ink.positive} />
      </g>;
    });
  }}</Canvas>;
}

export function MeasuredFigure() {
  const candidates = measured.development_thresholds;
  return <figure className="em-figure">
    <DataSplit />
    <CostCurve />
    <Table limit={6} caption={`All ${candidates.length} development candidates: threshold, counts and cost FP + 5FN`} headings={['Threshold', 'TP', 'FP', 'FN', 'TN', 'Cost']}
      rows={candidates.map(p => [p.threshold === 'above_maximum' ? 'above every score (no alerts)' : round(p.threshold, 4), p.tp, p.fp, p.fn, p.tn, p.cost_fp1_fn5])} />
    <Key items={[{ name: 'false alerts FP', colour: ink.negative, mark: 'block' }, { name: '5 × missed positives FN', colour: ink.positive, mark: 'block' }]} />
    <CostBars />
    <figcaption>Top: the rows drawn to scale by role. Middle: the development cost of every finite candidate threshold; the no-alert option costs 195 and is listed first in the table. Bottom: the two logistic-regression rules on the test rows, on one cost scale. The selected rule removes three missed positives (15 cost units) but adds seventeen false alerts, so its bar is two units longer.</figcaption>
  </figure>;
}
