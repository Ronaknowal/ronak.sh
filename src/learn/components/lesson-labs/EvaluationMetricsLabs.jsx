import { useState } from 'react';
import { METRIC_ROWS, RESIDUAL_ROWS, DOCUMENT_ROWS, binaryMetrics, rankingMetrics, regressionMetrics, retrievalMetrics } from '../../data/evaluation-metrics-models';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Key, Label, Slider, clampX, ink, round, textWidth } from './EvaluationMetricsShared.jsx';
import { CurvePanel, ShelfDrawing, ThresholdDrawing, itemKey } from './EvaluationMetricsFigures.jsx';
import './evaluation-metrics.css';

const ratioText = (numerator, denominator, digits = 3) => (denominator === 0 ? `${numerator}/0, undefined` : `${numerator}/${denominator} = ${round(numerator / denominator, digits)}`);

/* ============================================================ §2 · move the threshold */

export function ThresholdLab() {
  const [threshold, setThreshold] = useState(0.8);
  const r = binaryMetrics(METRIC_ROWS, threshold);
  const flaggedIds = [...r.cells.tp, ...r.cells.fp].sort();
  return <Investigation id="threshold-gate" kicker="Investigation" title="Move the threshold; follow each item into its cell">
    <Key items={itemKey} />
    <ThresholdDrawing threshold={threshold} />
    <div className="em-controls">
      <Slider label="Threshold t" value={threshold} min={0} max={1} step={0.05} onChange={setThreshold} format={v => round(v, 2)} />
      <div className="em-buttons"><button type="button" onClick={() => setThreshold(0.8)}>Reset to 0.8</button></div>
    </div>
    <p className="em-readout" aria-live="polite">
      Flagged: {flaggedIds.length ? flaggedIds.join(', ') : 'nothing'}. TP {r.tp}, FP {r.fp}, FN {r.fn}, TN {r.tn}.{' '}
      Precision {r.precision === null ? 'is undefined: no predicted positives (0/0)' : `= ${ratioText(r.tp, r.tp + r.fp)}`};{' '}
      recall = {ratioText(r.tp, r.tp + r.fn)}; false positive rate = {ratioText(r.fp, r.fp + r.tn)};{' '}
      F1 = {ratioText(2 * r.tp, 2 * r.tp + r.fp + r.fn)}.
    </p>
  </Investigation>;
}

/* ============================================================ §4 · admit one score block at a time */

const scoreSets = {
  given: { name: 'Scores as given', rows: METRIC_ROWS },
  lowered: { name: 'C lowered to 0.45', rows: METRIC_ROWS.map(row => (row.id === 'C' ? { ...row, score: 0.45 } : row)) },
  equal: { name: 'Every score 0.5', rows: METRIC_ROWS.map(row => ({ ...row, score: 0.5 })) },
};

export function RankingStepLab() {
  const [set, setSet] = useState('given');
  const [step, setStep] = useState(1);
  const rows = scoreSets[set].rows;
  const model = rankingMetrics(rows);
  const last = model.points.length - 1;
  const k = Math.min(step, last);
  const point = model.points[k], previous = model.points[Math.max(0, k - 1)];
  const admitted = model.groups[k - 1];
  const gain = k ? point.recall - previous.recall : 0;
  const choose = value => { setSet(value); setStep(1); };
  return <Investigation id="ranking-blocks" kicker="Investigation" title="Lower the threshold one score block at a time">
    <Key items={[...itemKey, { name: 'current point', colour: ink.focus, mark: 'circle' }]} />
    <ThresholdDrawing rows={rows} threshold={k ? point.threshold : Infinity} quadrants={false} />
    <div className="em-controls">
      <label className="em-field"><span>Score set</span>
        <select value={set} onChange={event => choose(event.target.value)}>
          {Object.entries(scoreSets).map(([key, value]) => <option key={key} value={key}>{value.name}</option>)}
        </select>
      </label>
    </div>
    <div className="em-pair"><CurvePanel rows={rows} kind="roc" upTo={k} /><CurvePanel rows={rows} kind="pr" upTo={k} /></div>
    <div className="em-controls">
      <div className="em-buttons">
        <button type="button" disabled={k === 0} onClick={() => setStep(k - 1)}>Back</button>
        <button type="button" disabled={k === last} onClick={() => setStep(k + 1)}>Admit the next block</button>
        <button type="button" onClick={() => setStep(1)}>Reset</button>
      </div>
    </div>
    <p className="em-readout" aria-live="polite">
      {k === 0
        ? <>Threshold above every score: nothing is flagged, so the curves start at recall 0 and precision is undefined.</>
        : <>Block {k} of {last} admits {admitted.rows.map(row => row.id).join(' and ')} at score {round(admitted.score, 2)}: TP {point.tp}, FP {point.fp}.{' '}
          ROC point ({round(point.fpr, 3)}, {round(point.recall, 3)}); precision {ratioText(point.tp, point.tp + point.fp)}.{' '}
          {gain > 0 ? <>AP term: recall gain {round(gain, 3)} × precision {round(point.precision, 3)} = {round(gain * point.precision, 4)}.</> : <>No recall gain, so no AP term.</>}</>}
      {k === last && <> Every block is in: ROC-AUC {round(model.auc, 6)}, AP {round(model.ap, 6)}.</>}
    </p>
  </Investigation>;
}

/* ============================================================ §6 · move one forecast */

function residualLayout(W, fs, n) {
  const labelW = textWidth('T5 y=10', fs) + 8;
  const rowH = Math.max(2.2 * fs, 36);
  const top = 6;
  const axisY = top + n * rowH + 4;
  const tickY = axisY + 8 + fs;
  const barTitle = tickY + 1.8 * fs;
  const barRow = 1.6 * fs + 6;
  return { labelW, rowH, top, axisY, tickY, barTitle, barRow, height: barTitle + 4 * barRow + 0.6 * fs };
}

function ResidualDrawing({ rows }) {
  const a = regressionMetrics(rows, 'a'), b = regressionMetrics(rows, 'b');
  const describe = `Five tasks on a minutes ruler from −2 to 12. ${rows.map(r => `${r.id}: observed ${r.y}, A ${r.a}, B ${r.b}`).join('; ')}. MAE A ${round(a.mae, 3)}, B ${round(b.mae, 3)}; RMSE A ${round(a.rmse, 3)}, B ${round(b.rmse, 3)}.`;
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => residualLayout(W, fs, rows.length).height}>{({ width: W, fs }) => {
    const g = residualLayout(W, fs, rows.length);
    const L = g.labelW + 6, R = W - 12;
    const x = v => L + (R - L) * (v + 2) / 14;
    const valueW = textWidth('5.367', fs) + 10;
    const nameW = textWidth('RMSE B', fs) + 10;
    const bx = nameW, scale = v => (W - valueW - bx) * v / 6;
    const bars = [['MAE A', a.mae, ink.cyan], ['MAE B', b.mae, ink.violet], ['RMSE A', a.rmse, ink.cyan], ['RMSE B', b.rmse, ink.violet]];
    return <>
      {rows.map((r, i) => {
        const cy = g.top + i * g.rowH + g.rowH / 2;
        return <g key={r.id}>
          <Label x={2} y={cy + 0.35 * fs} fill={ink.light}>{r.id} y={round(r.y)}</Label>
          <line className="em-guide" x1={L} x2={R} y1={cy} y2={cy} />
          <line x1={x(r.y)} x2={x(r.a)} y1={cy - 8} y2={cy - 8} stroke={ink.cyan} strokeWidth="3" />
          <line x1={x(r.y)} x2={x(r.b)} y1={cy + 8} y2={cy + 8} stroke={ink.violet} strokeWidth="3" />
          <path d={`M${x(r.a)} ${cy - 14}l6 6 -6 6 -6 -6Z`} fill={ink.cyan} />
          <path d={`M${x(r.b)} ${cy + 2}l6 6 -6 6 -6 -6Z`} fill={ink.violet} />
          <circle cx={x(r.y)} cy={cy} r="4.5" fill={ink.light} stroke={ink.ground} />
        </g>;
      })}
      <line className="em-axis" x1={L} x2={R} y1={g.axisY} y2={g.axisY} />
      {[-2, 0, 4, 8, 12].map(v => <g key={v}>
        <line className="em-axis" x1={x(v)} x2={x(v)} y1={g.axisY} y2={g.axisY + 5} />
        <text className="em-tick" x={clampX(x(v), textWidth(round(v), fs), W)} y={g.tickY} textAnchor="middle">{round(v)}</text>
      </g>)}
      <Label x={2} y={g.barTitle} fill={ink.light}>error size, minutes (0–6 scale)</Label>
      {bars.map(([name, value, colour], k) => {
        const cy = g.barTitle + 0.6 * fs + k * g.barRow + g.barRow / 2;
        return <g key={name}>
          <Label x={2} y={cy + 0.35 * fs} fill={colour}>{name}</Label>
          <rect x={bx} y={cy - 0.3 * fs} width={Math.max(1, scale(value))} height={0.6 * fs} fill={colour} />
          <Label x={bx + scale(value) + 6} y={cy + 0.35 * fs} fill={colour}>{round(value, 3)}</Label>
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function ResidualLab() {
  const [forecast, setForecast] = useState(4);
  const rows = RESIDUAL_ROWS.map(row => (row.id === 'T5' ? { ...row, a: forecast } : row));
  const a = regressionMetrics(rows, 'a'), b = regressionMetrics(rows, 'b');
  const verdict = (x, y) => (Math.abs(x - y) < 1e-12 ? 'tie' : x < y ? 'A' : 'B');
  const maeWinner = verdict(a.mae, b.mae), rmseWinner = verdict(a.rmse, b.rmse);
  return <Investigation id="residual-forecast" kicker="Investigation" title="Shrink A's one large miss and watch which score changes its verdict">
    <Key items={[{ name: 'observed', colour: ink.light, mark: 'circle' }, { name: 'A forecast and error', colour: ink.cyan, mark: 'diamond' }, { name: 'B forecast and error', colour: ink.violet, mark: 'diamond' }]} />
    <ResidualDrawing rows={rows} />
    <div className="em-controls">
      <Slider label="A's forecast for T5, minutes" value={forecast} min={-2} max={12} step={0.25} onChange={setForecast} format={v => round(v, 2)} />
      <div className="em-buttons"><button type="button" onClick={() => setForecast(4)}>Reset to 4</button></div>
    </div>
    <p className="em-readout" aria-live="polite">
      A's errors are [0, 0, 0, 0, {round(10 - forecast, 2)}]; B's stay [2, 2, 2, 2, 2].{' '}
      MAE: A {round(a.mae, 3)}, B {round(b.mae, 3)}, so {maeWinner === 'tie' ? 'they tie' : `${maeWinner} is lower`}.{' '}
      RMSE: A {round(a.rmse, 3)}, B {round(b.rmse, 3)}, so {rmseWinner === 'tie' ? 'they tie' : `${rmseWinner} is lower`}.
    </p>
  </Investigation>;
}

/* ============================================================ §7 · reorder the shelf */

const swaps = [1, 2, 3, 4];

export function RetrievalSwapLab() {
  const [order, setOrder] = useState(DOCUMENT_ROWS);
  const [pick, setPick] = useState(1);
  const result = retrievalMetrics(order, 3);
  const swap = () => setOrder(current => {
    const next = [...current];
    [next[pick - 1], next[pick]] = [next[pick], next[pick - 1]];
    return next;
  });
  return <Investigation id="retrieval-shelf" kicker="Investigation" title="Swap two neighbouring documents and read every metric again">
    <Key items={[{ name: 'discounted gain counted in DCG@3', colour: ink.cyan, mark: 'block' }, { name: 'cutoff K = 3', colour: ink.focus, line: true, dash: '5 4' }]} />
    <ShelfDrawing order={order} cutoff={3} />
    <div className="em-controls">
      <label className="em-field"><span>Ranks to swap</span>
        <select value={pick} onChange={event => setPick(Number(event.target.value))}>
          {swaps.map(r => <option key={r} value={r}>{r} and {r + 1}</option>)}
        </select>
      </label>
      <div className="em-buttons">
        <button type="button" onClick={swap}>Swap</button>
        <button type="button" onClick={() => setOrder(DOCUMENT_ROWS)}>Reset</button>
      </div>
    </div>
    <p className="em-readout" aria-live="polite">
      Order {order.map(r => `${r.id} (rel ${r.grade})`).join(', ')}. Precision@3 = {ratioText(Math.round(result.precision * 3), 3)};{' '}
      reciprocal rank = {round(result.rr, 3)}; AP = {round(result.ap, 6)};{' '}
      DCG@3 = {round(result.dcg, 6)} of ideal {round(result.idcg, 6)}, so NDCG@3 = {round(result.ndcg, 6)}.
    </p>
  </Investigation>;
}
