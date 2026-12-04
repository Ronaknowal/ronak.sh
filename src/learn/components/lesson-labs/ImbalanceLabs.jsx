import { useState } from 'react';
import {
  actionRisks, costOf, countsAt, fixtures, queueAt, smoteConstruction, thresholdLadder,
  thresholdSweep, weightedLossCurve, weightedOptimum, inverseWeightedOptimum,
} from '../../data/imbalance-models';
import { inspectionRecords, methods, roles, study, tuningRecords } from '../../data/imbalance-data';
import {
  Axes, Choice, Controls, Lab, Slider, Table, asFraction, placeLabel, pointsText,
  procedureName, round, segmentsOf, textWidth,
} from './ImbalanceShared.jsx';

const W = 340;
const listIds = ids => (ids.length === 0 ? 'nothing'
  : ids.length === 1 ? ids[0] : `${ids.slice(0, -1).join(', ')} and ${ids[ids.length - 1]}`);

/** Breakpoints of a "score ≥ gate" rule over a gate domain: the selection is
 * constant on each half-open interval (a, b], so it is evaluated at b. */
function gateIntervals(scores, domain) {
  const inside = [...new Set(scores)].filter(score => score > domain[0] && score < domain[1]).sort((a, b) => a - b);
  const edges = [domain[0], ...inside, domain[1]];
  return edges.slice(1).map((b, index) => ({ a: edges[index], b }));
}
/** A step path through interval values; an interval with no value breaks the path. */
function stepPath(intervals, values, scaleX, scaleY) {
  let path = '';
  let open = false;
  intervals.forEach(({ a, b }, index) => {
    const value = values[index];
    if (value === null || value === undefined) { open = false; return; }
    const y = scaleY(value).toFixed(2);
    path += `${open ? 'L' : 'M'}${scaleX(a).toFixed(2)},${y}L${scaleX(b).toFixed(2)},${y}`;
    open = true;
  });
  return path;
}

/* ============================================================== §2 · the gate */

export function ScoreQueueLab() {
  const [gate, setGate] = useState(fixtures.queueStartThreshold);
  const [truthA, setTruthA] = useState('0');
  const records = fixtures.queue.map(row => (row.id === 'A' ? { ...row, truth: Number(truthA) } : row));
  const now = queueAt(records, gate);
  const ladder = thresholdLadder(records);
  const domain = [0.6, 1];
  const box = { left: 40, right: 326, top: 104, bottom: 196 };
  const scaleX = value => box.left + (box.right - box.left) * (value - domain[0]) / (domain[1] - domain[0]);
  const scaleY = value => box.bottom - (box.bottom - box.top) * value;
  const intervals = gateIntervals(records.map(row => row.score), domain);
  const states = intervals.map(({ b }) => queueAt(records, b));
  const gx = scaleX(gate);
  const gateText = `gate ≥ ${gate.toFixed(2)}`;
  const gateRight = gx + 6 + textWidth(gateText, 12) <= W - 2;
  const fraction = value => (value === null ? null : asFraction(value) ?? round(value, 4));
  return <Lab id="score-queue" name="Moving a gate through three scored records">
    <svg viewBox={`0 0 ${W} 252`} role="img"
      aria-label={`Three records on a score axis: ${records.map(row => `${row.id} at ${row.score}, actually ${row.truth === 1 ? 'positive' : 'negative'}`).join('; ')}. The gate is at ${gate.toFixed(2)} and selects ${listIds(now.selectedIds)}. Below, precision and recall drawn as steps against the gate.`}>
      {records.map(row => {
        const x = scaleX(row.score);
        const selected = row.score >= gate;
        return <g key={row.id}>
          {selected && <circle className="imb-ring is-focus" cx={x} cy={58} r={11} />}
          {row.truth === 1
            ? <circle className="imb-mark is-positive" cx={x} cy={58} r={6} />
            : <rect className="imb-mark is-negative" x={x - 6} y={52} width={12} height={12} />}
          <text x={x} y={36} textAnchor="middle">{row.id} {row.score.toFixed(2)}</text>
        </g>;
      })}
      <text className="imb-small imb-focus" x={gateRight ? gx + 6 : gx - 6} y={88} textAnchor={gateRight ? 'start' : 'end'}>{gateText}</text>
      <Axes box={box} xTicks={[0.6, 0.7, 0.8, 0.9, 1]} yTicks={[0, 0.5, 1]} scaleX={scaleX} scaleY={scaleY}
        formatX={value => value.toFixed(1)} formatY={value => round(value, 1)} />
      <path className="imb-line is-precision" d={stepPath(intervals, states.map(state => state.precision), scaleX, scaleY)} />
      <path className="imb-line is-recall" d={stepPath(intervals, states.map(state => state.recall), scaleX, scaleY)} />
      <line className="imb-gate" x1={gx} x2={gx} y1={96} y2={box.bottom} />
      <line className="imb-line is-precision" x1={40} x2={64} y1={236} y2={236} />
      <text className="imb-small" x={70} y={240}>precision</text>
      <line className="imb-line is-recall" x1={170} x2={194} y1={236} y2={236} />
      <text className="imb-small" x={200} y={240}>recall</text>
    </svg>
    <Controls onReset={() => { setGate(fixtures.queueStartThreshold); setTruthA('0'); }}>
      <Slider label="Gate" value={gate} min={0.6} max={1} step={0.01} onChange={setGate} />
      <Choice label="Record A's actual class" value={truthA} onChange={setTruthA}
        options={[['0', '0, negative'], ['1', '1, positive']]} />
    </Controls>
    <p className="flow-readout" aria-live="polite">
      Gate ≥ <strong>{gate.toFixed(2)}</strong> selects <strong>{listIds(now.selectedIds)}</strong>:
      TP {now.tp}, FP {now.fp}, FN {now.fn}, TN {now.tn}.{' '}
      {now.precision === null
        ? <>Precision has no value here, because nothing is selected and TP + FP = 0. </>
        : <>Precision <strong>{fraction(now.precision)}</strong>, </>}
      recall <strong>{fraction(now.recall)}</strong>.
    </p>
    <Table caption="Every operating point these three records have"
      headings={['gate', 'selected', 'TP / FP / FN / TN', 'precision', 'recall']}
      rows={ladder.map(point => [
        point.isNoAlert ? 'above .90' : `≥ ${point.threshold.toFixed(2)}`,
        point.selectedIds.join(', ') || 'nothing',
        `${point.tp} / ${point.fp} / ${point.fn} / ${point.tn}`,
        point.precision === null ? 'no value' : fraction(point.precision),
        fraction(point.recall),
      ])}
      rowClass={index => (ladder[index].selectedIds.join() === now.selectedIds.join() ? 'is-chosen' : undefined)} />
  </Lab>;
}

/* ============================================================== §3 · two costs */

const Sub = ({ children }) => <><tspan dy="4" className="imb-small">{children}</tspan><tspan dy="-4"> </tspan></>;

export function CostCrossingLab() {
  const [posterior, setPosterior] = useState(fixtures.casePosterior);
  const [costFN, setCostFN] = useState(fixtures.costs.costFN);
  const costFP = 1;
  const risk = actionRisks(posterior, costFP, costFN);
  const ceiling = Math.max(1, costFN);
  const box = { left: 44, right: 326, top: 40, bottom: 196 };
  const scaleX = value => box.left + (box.right - box.left) * value;
  const scaleY = value => box.bottom - (box.bottom - box.top) * value / ceiling;
  const selectLine = [[scaleX(0), scaleY(costFP)], [scaleX(1), scaleY(0)]];
  const skipLine = [[scaleX(0), scaleY(0)], [scaleX(1), scaleY(costFN)]];
  const crossX = scaleX(risk.cutoff);
  const crossY = scaleY(costFP * costFN / (costFP + costFN));
  const crossText = `lines cross at p = ${asFraction(risk.cutoff, 60) ?? round(risk.cutoff, 4)}${asFraction(risk.cutoff, 60) && !Number.isInteger(risk.cutoff) ? ` ≈ ${round(risk.cutoff, 4)}` : ''}`;
  const crossWidth = textWidth(crossText, 12);
  const crossLabelX = Math.min(Math.max(crossX, crossWidth / 2 + 2), W - crossWidth / 2 - 2);
  const leader = [crossX, 26, crossX, crossY - 7];
  const marks = [[scaleX(posterior), scaleY(risk.selectRisk)], [scaleX(posterior), scaleY(risk.skipRisk)]];
  const markBoxes = [...marks, [crossX, crossY]].map(([x, y]) => ({ x0: x - 7, x1: x + 7, y0: y - 7, y1: y + 7 }));
  const segments = [...segmentsOf(selectLine), ...segmentsOf(skipLine), leader,
    [box.left, box.top, box.left, box.bottom], [box.left, box.bottom, box.right, box.bottom]];
  const inside = { x0: box.left + 4, x1: box.right, y0: box.top, y1: box.bottom - 4 };
  const along = (line, fractions, dy) => fractions.flatMap(f => {
    const x = line[0][0] + (line[1][0] - line[0][0]) * f;
    const y = line[0][1] + (line[1][1] - line[0][1]) * f;
    return [{ x: x + 8, y: y + dy, anchor: 'start' }, { x: x - 8, y: y + dy, anchor: 'end' }, { x, y: y + dy, anchor: 'middle' }];
  });
  const selectLabel = placeLabel('select (1−p)·cFP', [
    ...along(selectLine, [0.15, 0.35, 0.55, 0.75], -10), ...along(selectLine, [0.15, 0.35, 0.55, 0.75], 18),
    { x: box.left + 8, y: box.top + 14, anchor: 'start' }, { x: box.right - 4, y: box.top + 14, anchor: 'end' },
  ], { segments, boxes: markBoxes, bounds: inside, size: 12 });
  const skipLabel = placeLabel('skip p·cFN', [
    ...along(skipLine, [0.85, 0.7, 0.55, 0.4], -10), ...along(skipLine, [0.85, 0.7, 0.55, 0.4], 18),
    { x: box.right - 4, y: box.top + 14, anchor: 'end' }, { x: box.left + 8, y: box.top + 14, anchor: 'start' },
    { x: box.right - 4, y: box.bottom - 24, anchor: 'end' },
  ], { segments, boxes: [...markBoxes, selectLabel.box], bounds: inside, size: 12 });
  return <Lab id="cost-crossing" name="Two expected-cost lines against the posterior">
    <svg viewBox={`0 0 ${W} 246`} role="img"
      aria-label={`Expected cost against the posterior p from 0 to 1, with a false alarm costing 1 and a missed positive costing ${costFN}. The selecting line falls from 1 to 0; the skipping line rises from 0 to ${costFN}. They cross at p = ${round(risk.cutoff, 4)}. At the case posterior ${posterior.toFixed(2)}, selecting costs ${round(risk.selectRisk, 4)} and skipping costs ${round(risk.skipRisk, 4)}.`}>
      <Axes box={box} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, ceiling / 2, ceiling]} scaleX={scaleX} scaleY={scaleY}
        formatY={value => round(value, 1)} xTitle="posterior p" />
      <polyline className="imb-line is-select" points={pointsText(selectLine)} />
      <polyline className="imb-line is-skip" points={pointsText(skipLine)} />
      <line className="imb-leader" x1={leader[0]} x2={leader[2]} y1={leader[1]} y2={leader[3]} />
      <circle className="imb-ring is-result" cx={crossX} cy={crossY} r={6} />
      <text className="imb-small imb-result" x={crossLabelX} y={20} textAnchor="middle">{crossText}</text>
      <circle className="imb-mark is-select" cx={marks[0][0]} cy={marks[0][1]} r={5} />
      <circle className="imb-mark is-skip" cx={marks[1][0]} cy={marks[1][1]} r={5} />
      <text className="imb-small" x={selectLabel.x} y={selectLabel.y} textAnchor={selectLabel.anchor}>select (1−p)·c<Sub>FP</Sub></text>
      <text className="imb-small" x={skipLabel.x} y={skipLabel.y} textAnchor={skipLabel.anchor}>skip p·c<Sub>FN</Sub></text>
    </svg>
    <Controls onReset={() => { setPosterior(fixtures.casePosterior); setCostFN(fixtures.costs.costFN); }}>
      <Slider label="Case posterior p" value={posterior} min={0} max={1} step={0.01} onChange={setPosterior} />
      <Slider label={<>Missed-positive cost c<sub>FN</sub>, with c<sub>FP</sub> = 1</>} value={costFN} min={0} max={30} step={1}
        onChange={setCostFN} format={value => String(value)} />
    </Controls>
    <p className="flow-readout" aria-live="polite">
      Selecting costs (1 − p)·c<sub>FP</sub> = <strong>{round(risk.selectRisk, 4)}</strong> in expectation; skipping costs
      {' '}p·c<sub>FN</sub> = <strong>{round(risk.skipRisk, 4)}</strong>.{' '}
      {risk.tie ? <>The two are equal, so either action has the same expected cost (the convention here selects).</>
        : <>The lower-cost action is to <strong>{risk.action}</strong>.</>}{' '}
      The cutoff c<sub>FP</sub>/(c<sub>FP</sub> + c<sub>FN</sub>) is <strong>{asFraction(risk.cutoff, 60) ?? round(risk.cutoff, 4)}</strong>.
    </p>
  </Lab>;
}

/* ============================================================== §4 · weighted score */

export function WeightedScoreLab() {
  const [probability, setProbability] = useState(fixtures.weighted.probability);
  const [positiveWeight, setPositiveWeight] = useState(fixtures.weighted.positiveWeight);
  const negativeWeight = 1;
  const result = weightedOptimum(probability, positiveWeight, negativeWeight);
  const sampled = weightedLossCurve(probability, positiveWeight, negativeWeight);
  const lossValues = sampled.points.map(([, value]) => value);
  const ceiling = Math.min(Math.max(...lossValues), result.lossAtOptimum + Math.max(2, 4 * result.lossAtOptimum));
  const box = { left: 44, right: 326, top: 36, bottom: 196 };
  const scaleX = value => box.left + (box.right - box.left) * value;
  const scaleY = value => box.bottom - (box.bottom - box.top) * value / ceiling;
  const qs = [...new Set([0.001, 0.999, result.optimum, ...sampled.points.map(([q]) => q)])].sort((a, b) => a - b);
  const curvePoints = qs.map(q => [scaleX(q), scaleY(Math.min(result.loss(q), ceiling))]);
  const qx = scaleX(result.optimum);
  const qy = scaleY(Math.min(result.lossAtOptimum, ceiling));
  const px = scaleX(probability);
  const arrowY = box.bottom - 12;
  const arrow = Math.abs(qx - px) > 14;
  const segments = [...segmentsOf(curvePoints), [qx, qy + 6, qx, box.bottom],
    ...(arrow ? [[px, arrowY, qx, arrowY]] : []), [box.left, box.top, box.left, box.bottom], [box.left, box.bottom, box.right, box.bottom]];
  const inside = { x0: box.left + 4, x1: box.right, y0: box.top - 24, y1: box.bottom - 2 };
  const qText = `q* = ${round(result.optimum, 4)}`;
  const qLabel = placeLabel(qText, [
    { x: qx + 9, y: qy - 10, anchor: 'start' }, { x: qx - 9, y: qy - 10, anchor: 'end' },
    { x: qx + 9, y: qy + 20, anchor: 'start' }, { x: qx - 9, y: qy + 20, anchor: 'end' },
    { x: qx + 9, y: qy - 26, anchor: 'start' }, { x: qx - 9, y: qy - 26, anchor: 'end' },
    { x: qx + 9, y: (qy + box.bottom) / 2, anchor: 'start' }, { x: qx - 9, y: (qy + box.bottom) / 2, anchor: 'end' },
  ], { segments, boxes: [{ x0: qx - 6, x1: qx + 6, y0: qy - 6, y1: qy + 6 }], bounds: inside, size: 12 });
  const pText = `p = ${round(probability, 2)}`;
  const pLabel = placeLabel(pText, [
    { x: px, y: arrowY - 10, anchor: 'middle' }, { x: px + 6, y: arrowY - 10, anchor: 'start' }, { x: px - 6, y: arrowY - 10, anchor: 'end' },
    { x: px, y: arrowY - 26, anchor: 'middle' }, { x: px + 6, y: arrowY - 26, anchor: 'start' }, { x: px - 6, y: arrowY - 26, anchor: 'end' },
    { x: px + 6, y: arrowY - 42, anchor: 'start' }, { x: px - 6, y: arrowY - 42, anchor: 'end' },
  ], { segments, boxes: [qLabel.box], bounds: inside, size: 12 });
  const recovered = inverseWeightedOptimum(result.optimum, positiveWeight, negativeWeight);
  return <Lab id="weighted-score" name="Weighted-loss curve with its minimiser and the probability it came from">
    <svg viewBox={`0 0 ${W} 244`} role="img"
      aria-label={`The expected weighted loss against the score q, clipped at ${round(ceiling, 2)}. Population probability ${round(probability, 2)}, positive weight ${positiveWeight}, negative weight 1. The minimum is at q* = ${round(result.optimum, 4)}.`}>
      <Axes box={box} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, ceiling / 2, ceiling]} scaleX={scaleX} scaleY={scaleY}
        formatY={value => round(value, 1)} xTitle="score q" yTitle="expected weighted loss" />
      <polyline className="imb-line is-loss" points={pointsText(curvePoints)} />
      <line className="imb-leader" x1={qx} x2={qx} y1={qy + 6} y2={box.bottom} />
      <circle className="imb-mark is-result" cx={qx} cy={qy} r={5} />
      <path className="imb-mark is-positive" d={`M${px - 6},${box.bottom}L${px + 6},${box.bottom}L${px},${box.bottom - 9}Z`} />
      {arrow && <line className="imb-arrow" x1={px} x2={qx + (qx > px ? -6 : 6)} y1={arrowY} y2={arrowY} markerEnd="url(#imb-arrowhead)" />}
      <defs><marker id="imb-arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0L8,4L0,8Z" className="imb-arrowhead" /></marker></defs>
      <text className="imb-small imb-result" x={qLabel.x} y={qLabel.y} textAnchor={qLabel.anchor}>{qText}</text>
      <text className="imb-small imb-positive" x={pLabel.x} y={pLabel.y} textAnchor={pLabel.anchor}>{pText}</text>
    </svg>
    <Controls onReset={() => { setProbability(fixtures.weighted.probability); setPositiveWeight(fixtures.weighted.positiveWeight); }}>
      <Slider label="Population probability p" value={probability} min={0.01} max={0.99} step={0.01} onChange={setProbability} />
      <Slider label="Positive weight w₊, with w₋ = 1" value={positiveWeight} min={1} max={20} step={1}
        onChange={setPositiveWeight} format={value => String(value)} />
    </Controls>
    <p className="flow-readout" aria-live="polite">
      The weighted masses are w₊p = <strong>{round(result.massPositive, 4)}</strong> and w₋(1 − p) = <strong>{round(result.massNegative, 4)}</strong>,
      so the loss is lowest at q* = <strong>{round(result.optimum, 4)}</strong>. Inverting with the same weights returns p = {round(recovered, 4)}.
      Thresholding q at ½ is the same decision as thresholding p at w₋/(w₊ + w₋) = <strong>{asFraction(result.equivalentProbabilityCutoff, 30) ?? round(result.equivalentProbabilityCutoff, 4)}</strong>.
    </p>
  </Lab>;
}

/* ============================================================== §5 · SMOTE geometry */

export function SmoteGeometryLab() {
  const [fraction, setFraction] = useState(fixtures.cloudSetup.fraction);
  const [anchorId, setAnchorId] = useState(fixtures.cloudSetup.anchorId);
  const [divisor, setDivisor] = useState('1');
  const scaleYDivisor = Number(divisor);
  const construction = smoteConstruction({
    points: fixtures.cloud, anchorId, k: 1, neighbourRank: 0, fraction, scaleX: 1, scaleY: scaleYDivisor,
  });
  const unit = 80;
  const domainX = [-0.6, 2.6];
  const domainY = [-0.6, 3.1];
  const box = { left: 44, right: 44 + unit * (domainX[1] - domainX[0]), top: 10, bottom: 10 + unit * (domainY[1] - domainY[0]) };
  const X = value => box.left + unit * (value - domainX[0]);
  const Y = value => box.bottom - unit * (value - domainY[0]);
  const height = box.bottom + 42;
  const a = construction.anchor;
  const b = construction.neighbour;
  const g = construction.generated;
  const segment = [X(a.x), Y(a.y), X(b.x), Y(b.y)];
  const axisSegments = [[box.left, box.top, box.left, box.bottom], [box.left, box.bottom, box.right, box.bottom]];
  const points = [...construction.minority, ...construction.majority];
  const pointBoxes = points.map(point => ({ x0: X(point.x) - 7, x1: X(point.x) + 7, y0: Y(point.y) - 7, y1: Y(point.y) + 7 }));
  const ringBox = { x0: X(g.x) - 11, x1: X(g.x) + 11, y0: Y(g.y) - 11, y1: Y(g.y) + 11 };
  const bounds = { x0: box.left + 2, x1: W - 2, y0: 0, y1: box.bottom - 2 };
  const placed = [];
  const around = (x, y, near) => [
    { x: x + near, y: y - near + 4, anchor: 'start' }, { x: x - near, y: y - near + 4, anchor: 'end' },
    { x: x + near, y: y + near + 8, anchor: 'start' }, { x: x - near, y: y + near + 8, anchor: 'end' },
    { x, y: y - near - 4, anchor: 'middle' }, { x, y: y + near + 14, anchor: 'middle' },
    { x: x + near + 4, y: y + 5, anchor: 'start' }, { x: x - near - 4, y: y + 5, anchor: 'end' },
    { x: x + 2 * near, y: y - 2 * near, anchor: 'start' }, { x: x - 2 * near, y: y - 2 * near, anchor: 'end' },
    { x: x + 2 * near, y: y + 2 * near + 10, anchor: 'start' }, { x: x - 2 * near, y: y + 2 * near + 10, anchor: 'end' },
  ];
  const gText = `G (${round(g.x, 3)}, ${round(g.y, 3)})`;
  const gLabel = placeLabel(gText, around(X(g.x), Y(g.y), 16), {
    segments: [segment, ...axisSegments], boxes: [...pointBoxes], bounds, size: 13,
  });
  placed.push(gLabel.box);
  const pointLabels = points.map(point => {
    const spot = placeLabel(point.id, around(X(point.x), Y(point.y), 11), {
      segments: [segment, ...axisSegments], boxes: [...pointBoxes.filter((_, index) => points[index] !== point), ringBox, { x0: X(a.x) - 11, x1: X(a.x) + 11, y0: Y(a.y) - 11, y1: Y(a.y) + 11 }, ...placed], bounds, size: 13,
    });
    placed.push(spot.box);
    return { point, spot };
  });
  const others = construction.distances;
  const majorityHit = construction.collidesWithMajority
    ? construction.collisionIds.filter(id => construction.majority.some(point => point.id === id)) : [];
  return <Lab id="smote-geometry" name="SMOTE interpolation on a small labelled cloud">
    <svg viewBox={`0 0 ${W} ${height}`} role="img"
      aria-label={`Minority points ${construction.minority.map(point => `${point.id} (${point.x}, ${point.y})`).join(', ')}; majority points ${construction.majority.map(point => `${point.id} (${point.x}, ${point.y})`).join(', ')}. Anchor ${a.id}, nearest minority neighbour ${b.id}; the generated point is at (${round(g.x, 3)}, ${round(g.y, 3)})${majorityHit.length ? `, exactly on majority point ${majorityHit.join(' and ')}` : ''}.`}>
      <Axes box={box} xTicks={[0, 1, 2]} yTicks={[0, 1, 2, 3]} scaleX={X} scaleY={Y} formatX={String} formatY={String}
        xTitle="feature 1" />
      <line className="imb-line is-segment" x1={segment[0]} y1={segment[1]} x2={segment[2]} y2={segment[3]} />
      {construction.majority.map(point => <rect key={point.id} className="imb-mark is-negative"
        x={X(point.x) - 6} y={Y(point.y) - 6} width={12} height={12} />)}
      {construction.minority.map(point => <circle key={point.id} className="imb-mark is-positive" cx={X(point.x)} cy={Y(point.y)} r={6} />)}
      <circle className="imb-ring is-focus" cx={X(a.x)} cy={Y(a.y)} r={10} />
      <circle className="imb-ring is-generated" cx={X(g.x)} cy={Y(g.y)} r={11} />
      {pointLabels.map(({ point, spot }) => <text key={point.id} x={spot.x} y={spot.y} textAnchor={spot.anchor}
        className={point.cls === 'minority' ? 'imb-positive' : 'imb-negative'}>{point.id}</text>)}
      <text className="imb-result" x={gLabel.x} y={gLabel.y} textAnchor={gLabel.anchor}>{gText}</text>
    </svg>
    <Controls onReset={() => { setFraction(fixtures.cloudSetup.fraction); setAnchorId(fixtures.cloudSetup.anchorId); setDivisor('1'); }}>
      <Slider label="Fraction u" value={fraction} min={0} max={1} step={0.05} onChange={setFraction} />
      <Choice label="Anchor" value={anchorId} onChange={setAnchorId}
        options={construction.minority.map(point => [point.id, `${point.id} (${point.x}, ${point.y})`])} />
      <Choice label="Distance divides the vertical feature by" value={divisor} onChange={setDivisor}
        options={[['1', '1, raw units'], ['10', '10']]} />
    </Controls>
    <p className="flow-readout" aria-live="polite">
      Anchor <strong>{a.id}</strong>&rsquo;s nearest other minority point is <strong>{b.id}</strong>, so
      G = {a.id} + {round(fraction, 2)}·({b.id} − {a.id}) = <strong>({round(g.x, 3)}, {round(g.y, 3)})</strong>.{' '}
      {majorityHit.length
        ? <>It lands exactly on majority point <strong>{majorityHit.join(' and ')}</strong>. The rule used {a.id} and {b.id} and never looked at {listIds(construction.majority.map(point => point.id))}.</>
        : <>It coincides with no majority point; the rule still used only {a.id} and {b.id}.</>}
    </p>
    <Table caption={`Distances from anchor ${a.id} to the other minority points, with the vertical difference divided by ${divisor}`}
      headings={['minority point', 'coordinates', 'distance', 'rank']}
      rows={others.map(entry => [entry.id, `(${round(entry.x, 2)}, ${round(entry.y, 2)})`, round(entry.distance, 4), entry.rank])}
      rowClass={index => (others[index].id === b.id ? 'is-chosen' : undefined)} />
  </Lab>;
}

/* ============================================================== §7 · tuning on the real study */

const stripOf = (labels, scores, scaleX, top) => {
  const negatives = [];
  const positives = [];
  scores.forEach((score, index) => {
    if (labels[index] === 1) positives.push(score); else negatives.push(score);
  });
  return <g>
    {negatives.map((score, index) => <line key={`n${index}`} className="imb-tick is-negative"
      x1={scaleX(score)} x2={scaleX(score)} y1={top + 14} y2={top + 28} />)}
    {positives.map((score, index) => <circle key={`p${index}`} className="imb-mark is-positive"
      cx={scaleX(score)} cy={top + 5} r={4} />)}
  </g>;
};

/** Select labels short enough for a phone column at a large default font. */
const shortProcedure = { random_over: 'Oversampling', random_under: 'Undersampling', balanced_weight: 'Class weights' };

export function TuningQueueLab() {
  const [name, setName] = useState('original');
  const [gate, setGate] = useState(0.5);
  const method = methods.find(entry => entry.name === name) ?? methods[0];
  const { costFalsePositive: costFP, costFalseNegative: costFN } = study;
  const labels = tuningRecords.labels;
  const scores = method.tuningScores;
  const now = countsAt(labels, scores, gate);
  const nowCost = costOf(now, costFP, costFN);
  const sweep = thresholdSweep(labels, scores, costFP, costFN);
  const chosen = sweep.chosen;
  const inspection = countsAt(inspectionRecords.labels, method.inspectionScores, method.chosenThreshold);
  const box = { left: 44, right: 330 };
  const scaleX = value => box.left + (box.right - box.left) * value;
  const intervals = gateIntervals(scores, [0, 1]);
  const costs = intervals.map(({ b }) => costOf(countsAt(labels, scores, b), costFP, costFN));
  const top = Math.ceil(Math.max(...costs) / 50) * 50;
  const chart = { left: box.left, right: box.right, top: 96, bottom: 172 };
  const scaleY = value => chart.bottom - (chart.bottom - chart.top) * value / top;
  const gx = scaleX(gate);
  const cx = scaleX(chosen.isNoAlert ? 1 : chosen.threshold);
  const cy = scaleY(chosen.cost);
  const chosenText = `lowest ${round(chosen.cost, 2)} ${chosen.isNoAlert ? 'with no alert' : `at ${round(chosen.threshold, 3)}`}`;
  const ranked = tuningRecords.sourceIds.map((id, index) => ({
    protein: tuningRecords.proteinIds[index], label: labels[index], score: scores[index],
  })).sort((left, right) => right.score - left.score);
  const fmtGate = chosen.isNoAlert ? 'no alert' : round(chosen.threshold, 6);
  return <Lab id="tuning-gate" name="Tuning a gate on the 200 tuning proteins and applying it once to the inspection proteins">
    <svg viewBox={`0 0 ${W} 286`} role="img"
      aria-label={`${procedureName(method)}. Top: the ${roles.tuning.records} tuning proteins on a saved-score axis from 0 to 1, ${roles.tuning.positives} ME2 positives as circles above the ticks of the others, and the gate at ${gate.toFixed(2)}. Middle: the declared cost at every gate, lowest at ${fmtGate} with cost ${chosen.cost}. Bottom: the ${roles.inspection.records} inspection proteins with that selected gate applied once: TP ${inspection.tp}, FP ${inspection.fp}, FN ${inspection.fn}, TN ${inspection.tn}.`}>
      <text className="imb-small imb-muted" x={4} y={14}>{roles.tuning.records} tuning proteins by saved score</text>
      {stripOf(labels, scores, scaleX, 26)}
      <line className="imb-gate" x1={gx} x2={gx} y1={22} y2={58} />
      <text className="imb-small imb-muted" x={4} y={82}>cost = FP + 12 × FN</text>
      <text className="imb-small imb-result" x={W - 4} y={82} textAnchor="end">{chosenText}</text>
      <Axes box={chart} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, top / 2, top]} scaleX={scaleX} scaleY={scaleY}
        formatX={value => round(value, 2)} formatY={value => round(value, 0)} />
      <path className="imb-line is-cost" d={stepPath(intervals, costs, scaleX, scaleY)} />
      <line className="imb-gate" x1={gx} x2={gx} y1={chart.top - 4} y2={chart.bottom} />
      <circle className="imb-mark is-result" cx={cx} cy={cy} r={5} />
      <text className="imb-small imb-muted" x={4} y={214}>{roles.inspection.records} inspection proteins, selected gate</text>
      {stripOf(inspectionRecords.labels, method.inspectionScores, scaleX, 226)}
      <line className="imb-leader is-result" x1={scaleX(method.chosenThreshold)} x2={scaleX(method.chosenThreshold)} y1={222} y2={258} />
      <line className="imb-axis" x1={box.left} x2={box.right} y1={260} y2={260} />
      {[0, 0.25, 0.5, 0.75, 1].map(value => <text key={value} className="imb-small" x={scaleX(value)} y={278} textAnchor="middle">{round(value, 2)}</text>)}
    </svg>
    <Controls onReset={() => { setName('original'); setGate(0.5); }}>
      <Choice label="Fitted procedure" value={name} onChange={setName}
        options={methods.map(entry => [entry.name, shortProcedure[entry.name] ?? procedureName(entry)])} />
      <Slider label="Gate on the tuning scores" value={gate} min={0} max={1} step={0.01} onChange={setGate} />
    </Controls>
    <p className="flow-readout" aria-live="polite">
      {procedureName(method)} at gate ≥ <strong>{gate.toFixed(2)}</strong> on the tuning proteins: TP {now.tp}, FP {now.fp},
      {' '}FN {now.fn}, TN {now.tn}, so the declared cost is {costFP} × {now.fp} + {costFN} × {now.fn} = <strong>{nowCost}</strong>.
      {' '}The lowest tuning cost, <strong>{chosen.cost}</strong>, is at the gate <strong>{fmtGate}</strong>. Frozen and applied once
      {' '}to the {roles.inspection.records} inspection proteins, that gate gives TP {inspection.tp}, FP {inspection.fp}, FN {inspection.fn},
      {' '}TN {inspection.tn} and cost <strong>{costOf(inspection, costFP, costFN)}</strong>.
    </p>
    <Table caption={`The ${roles.tuning.records} tuning proteins in saved-score order for ${procedureName(method)}`}
      headings={['rank', 'protein', 'saved score', 'ME2', `selected at ${gate.toFixed(2)}`]}
      rows={ranked.map((entry, index) => [index + 1, entry.protein, round(entry.score, 4),
        entry.label === 1 ? 'yes' : 'no', entry.score >= gate ? 'yes' : 'no'])}
      rowClass={index => (ranked[index].label === 1 ? 'is-positive' : undefined)} />
  </Lab>;
}

