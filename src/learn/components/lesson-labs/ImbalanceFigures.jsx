import {
  balancedWeights, classBands, costOf, countsAt, fixtures, focalMass, populationFlow, priorShift, rankedQueue, weightedStep,
} from '../../data/imbalance-models';
import { inspectionRecords, methods, provenance, roles, study } from '../../data/imbalance-data';
import { Axes, Table, curve, fixed, pointsText, procedureName, round, signed } from './ImbalanceShared.jsx';

/* Every proportion, length, coordinate and total drawn below comes out of
   imbalance-models.js or imbalance-data.js. Drawings use a 340-unit viewBox
   with labels of at least 12 units, so a 352 px phone column still renders
   every label at 12 px or more. */

const W = 340;

/* ================================================================ class bands */

const model = classBands(fixtures.modelCounts);
const baseline = classBands(fixtures.baselineCounts);

/** Two class bands, each normalised within its own class. */
function Bands({ bands, describe }) {
  const left = 4;
  const right = 336;
  const span = right - left;
  const rowHeight = 30;
  const step = rowHeight + 42;
  return <svg viewBox={`0 0 ${W} ${bands.length * step + 8}`} role="img" aria-label={describe}>
    {bands.map((band, index) => {
      const top = index * step + 22;
      let offset = left;
      const small = band.parts.filter(part => span * part.withinClass <= 70);
      return <g key={band.label}>
        <text className="imb-small" x={left} y={top - 7}>{band.label}: {band.size} of {model.table.total} cases</text>
        {band.parts.map(part => {
          const partWidth = band.size === 0 ? 0 : span * part.withinClass;
          const x = offset;
          offset += partWidth;
          return <g key={part.key}>
            <rect className={`imb-band is-${part.key}`} x={x} y={top} width={Math.max(partWidth, 0)} height={rowHeight} />
            {partWidth > 70 && <text className={`imb-small${part.key === 'tp' || part.key === 'fp' ? ' imb-on-band' : ''}`} x={x + partWidth / 2} y={top + 20} textAnchor="middle">
              {part.name} {part.count}
            </text>}
          </g>;
        })}
        <rect className="imb-band-outline" x={left} y={top} width={span} height={rowHeight} />
        {small.map((part, slot) => {
          const before = band.parts.slice(0, band.parts.indexOf(part)).reduce((total, earlier) => total + span * earlier.withinClass, 0);
          const nearLeft = before + span * part.withinClass / 2 < span / 2;
          return <text key={part.key} className="imb-small imb-muted" x={nearLeft ? left : right}
            y={top + rowHeight + 16 + slot * 14} textAnchor={nearLeft ? 'start' : 'end'}>
            {part.name} {part.count} ({round(100 * part.withinClass, 1)}% of this class)
          </text>;
        })}
      </g>;
    })}
  </svg>;
}

export function CaseFlowFigure() {
  const table = model.table;
  const base = baseline.table;
  return <figure className="imb-figure" data-figure="class-bands">
    <Bands bands={model.bands}
      describe={`Two bands, each normalised within its own class. Among ${table.positives} actual positives, ${table.tp} are detected and ${table.fn} missed. Among ${table.negatives} actual negatives, ${table.fp} raise an alert and ${table.tn} do not.`} />
    <figcaption>
      Each band is scaled within its own class, so the six missed positives stay visible: they are
      {' '}{round(100 * model.bands[0].parts[1].withinClass, 0)}% of the positive class but only
      {' '}{round(100 * model.bands[0].parts[1].ofPopulation, 1)}% of all cases. The two bands are not on a shared scale.
    </figcaption>
    <Table caption="Actual class by predicted class, for the model that detects fourteen"
      headings={['actual class', 'predicted negative', 'predicted positive', 'class total']}
      rows={[
        ['negative', `TN = ${table.tn}`, `FP = ${table.fp}`, String(table.negatives)],
        ['positive', `FN = ${table.fn}`, `TP = ${table.tp}`, String(table.positives)],
        ['column total', String(table.cleared), String(table.alerts), String(table.total)],
      ]} />
    <Table caption="The always-negative baseline against the model"
      headings={['rule', 'accuracy', 'recall', 'detected', 'missed', 'false alarms']}
      rows={[
        ['always negative', `${round(100 * base.accuracy, 1)}%`, `${round(100 * base.recall, 1)}%`, String(base.tp), String(base.fn), String(base.fp)],
        ['the model', `${round(100 * table.accuracy, 1)}%`, `${round(100 * table.recall, 1)}%`, String(table.tp), String(table.fn), String(table.fp)],
      ]} />
  </figure>;
}

/* ================================================================ two populations */

const flowA = populationFlow(fixtures.flowA);
const flowB = populationFlow(fixtures.flowB);

/** One class-origin flow: two source boxes, four flows, one alert tray. */
function Flow({ flow, title, describe }) {
  const sourceX = 4;
  const boxWidth = 108;
  const trayX = 196;
  const print = value => (Number.isInteger(value) ? value.toLocaleString('en-US') : round(value, 1));
  const rows = [
    { key: 'tp', from: 44, to: 52, text: `detected ${print(flow.tp)}`, className: 'imb-flow is-tp' },
    { key: 'fp', from: 150, to: 86, text: `false alarm ${print(flow.fp)}`, className: 'imb-flow is-fp' },
    { key: 'fn', from: 44, to: 146, text: `missed ${print(flow.fn)}`, className: 'imb-flow is-fn' },
    { key: 'tn', from: 150, to: 180, text: `cleared ${print(flow.tn)}`, className: 'imb-flow is-tn' },
  ];
  return <svg viewBox={`0 0 ${W} 238`} role="img" aria-label={describe}>
    <text className="imb-strong" x={sourceX} y={14}>{title}</text>
    <rect className="imb-box is-positive" x={sourceX} y={26} width={boxWidth} height={40} rx="3" />
    <text className="imb-small" x={sourceX + 6} y={42}>positives</text>
    <text className="imb-small imb-strong" x={sourceX + 6} y={58}>{print(flow.positives)}</text>
    <rect className="imb-box is-negative" x={sourceX} y={132} width={boxWidth} height={40} rx="3" />
    <text className="imb-small" x={sourceX + 6} y={148}>negatives</text>
    <text className="imb-small imb-strong" x={sourceX + 6} y={164}>{print(flow.negatives)}</text>
    {rows.map(row => <g key={row.key}>
      <path className={row.className}
        d={`M ${sourceX + boxWidth} ${row.from} C ${sourceX + boxWidth + 40} ${row.from}, ${trayX - 40} ${row.to}, ${trayX - 4} ${row.to}`} />
      <text className="imb-small" x={trayX + 6} y={row.to + 4}>{row.text}</text>
    </g>)}
    <rect className="imb-tray" x={trayX - 4} y={40} width={3} height={58} />
    <text className="imb-small imb-muted" x={sourceX} y={210}>alert tray: {print(flow.alerts)} cases</text>
    <text className="imb-small imb-result" x={sourceX} y={228}>precision {round(flow.precision, 6)}</text>
  </svg>;
}

export function PrevalenceFigure() {
  const zoom = 0.05;
  const box = { left: 48, right: 326, top: 30, bottom: 126 };
  const place = value => box.left + (box.right - box.left) * (value / zoom);
  const lift = value => box.bottom - (box.bottom - box.top) * value;
  return <figure className="imb-figure" data-figure="two-populations">
    <Flow flow={flowA} title={`prevalence ${flowA.prevalence}`}
      describe={`Of ${flowA.population} cases, ${flowA.positives} are positive: ${flowA.tp} detected and ${flowA.fn} missed. Of ${flowA.negatives} negatives, ${flowA.fp} raise a false alarm and ${flowA.tn} are cleared. The alert tray holds ${flowA.alerts} cases and precision is ${round(flowA.precision, 6)}.`} />
    <Flow flow={flowB} title={`prevalence ${flowB.prevalence}`}
      describe={`Of ${flowB.population} cases, ${flowB.positives} are positive: ${flowB.tp} detected and ${flowB.fn} missed. Of ${flowB.negatives} negatives, an expected ${round(flowB.fp, 1)} raise a false alarm and ${round(flowB.tn, 1)} are cleared. The alert tray holds an expected ${round(flowB.alerts, 1)} cases and precision is ${round(flowB.precision, 6)}.`} />
    <svg viewBox={`0 0 ${W} 170`} role="img"
      aria-label={`A zoomed ROC axis from a false-positive rate of 0 to ${zoom}. One marker sits at false-positive rate ${flowA.fpr} and true-positive rate ${flowA.tpr}; it is the same point for both populations.`}>
      <Axes box={box} xTicks={[0, 0.0125, 0.025, 0.0375, 0.05]} yTicks={[0, 0.5, 1]} scaleX={place} scaleY={lift}
        formatX={value => String(value)} formatY={value => String(value)}
        xTitle="false-positive rate, zoomed to 0–0.05" yTitle="true-positive rate" />
      <circle className="imb-mark is-result" cx={place(flowA.fpr)} cy={lift(flowA.tpr)} r="5" />
      <circle className="imb-ring is-result" cx={place(flowB.fpr)} cy={lift(flowB.tpr)} r="9" />
      <text className="imb-small" x={place(flowA.fpr) + 15} y={lift(flowA.tpr) - 2}>both populations:</text>
      <text className="imb-small" x={place(flowA.fpr) + 15} y={lift(flowA.tpr) + 13}>FPR {flowA.fpr}, TPR {flowA.tpr}</text>
    </svg>
    <figcaption>
      The true-positive rate stays at {flowA.tpr} and the false-positive rate at {flowA.fpr} in both populations; only the
      mix of the {flowA.population.toLocaleString('en-US')} cases changes. These are expected counts under the declared
      rates, not a retrained classifier, so the second population&rsquo;s counts stay fractional. Its precision is
      {' '}{flowB.tp}/{round(flowB.alerts, 1)} = {round(flowB.precision, 6)}; rounding the expected {round(flowB.fp, 1)}
      {' '}false alarms up to 100 first would give {round(8 / 108, 6)} instead. The single ROC marker, drawn filled and
      ringed, is the same operating point for both.
    </figcaption>
  </figure>;
}

/* ================================================================ one weighted step */

const step = weightedStep({ rows: fixtures.stepRows, rate: fixtures.stepRate, penalty: fixtures.stepPenalty });
const balanced = balancedWeights([study.fittingNegatives, study.fittingPositives]);

export function WeightedStepFigure() {
  const box = { left: 44, right: 326, top: 22, bottom: 172 };
  const scaleX = value => box.left + (box.right - box.left) * value / 2;
  const scaleY = value => box.bottom - (box.bottom - box.top) * value;
  return <figure className="imb-figure" data-figure="weighted-step">
    <svg viewBox={`0 0 ${W} 232`} role="img"
      aria-label={`Predicted score against the feature from 0 to 2. Before the step the score is flat at 0.5. After one step it rises from ${round(step.after(0), 4)} at x = 0 to ${round(step.after(2), 4)} at x = 2. Row A at x = 0 scores ${round(step.scoresAfter[0], 4)}; row B at x = 2 scores ${round(step.scoresAfter[1], 4)}.`}>
      <Axes box={box} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 0.5, 1]} scaleX={scaleX} scaleY={scaleY}
        formatX={value => String(value)} formatY={value => String(value)} xTitle="feature x" yTitle="predicted score q" />
      <polyline className="imb-line is-before" points={pointsText(curve(scaleX, scaleY, [0, 2], step.before))} />
      <polyline className="imb-line is-after" points={pointsText(curve(scaleX, scaleY, [0, 2], step.after))} />
      {step.rows.map((row, index) => <g key={row.id}>
        <circle className={`imb-mark ${row.y === 1 ? 'is-positive' : 'is-negative-fill'}`} cx={scaleX(row.x)} cy={scaleY(step.scoresAfter[index])} r="5" />
        <text className="imb-small" x={scaleX(row.x) + (index === 0 ? 10 : -10)} y={scaleY(step.scoresAfter[index]) + (index === 0 ? 26 : -14)}
          textAnchor={index === 0 ? 'start' : 'end'}>{row.id}: y = {row.y}, q = {round(step.scoresAfter[index], 4)}</text>
      </g>)}
      <line className="imb-line is-before" x1={44} x2={68} y1={218} y2={218} />
      <text className="imb-small" x={74} y={222}>before, 0.5</text>
      <line className="imb-line is-after" x1={190} x2={214} y1={218} y2={218} />
      <text className="imb-small" x={220} y={222}>after one step</text>
    </svg>
    <figcaption>
      One gradient step of {fixtures.stepRate} from zero parameters. The vertical coordinate is a predicted score, not an
      observed frequency, and one step is an illustration rather than a converged fit.
    </figcaption>
    <Table caption="Each row's residual, weight and contribution to the two gradient sums"
      headings={['row', 'feature x', 'label y', 'weight a', 'score q', 'residual q − y', 'intercept term a(q − y)', 'coefficient term a(q − y)x']}
      rows={step.rows.map(row => [
        row.id, round(row.x, 2), String(row.y), round(row.weight, 2), round(row.score, 6),
        signed(row.residual, 6), signed(row.interceptContribution, 6), signed(row.coefficientContribution, 6),
      ])} />
    <p>
      Intercept sum: ({signed(step.rows[0].interceptContribution, 2)} {signed(step.rows[1].interceptContribution, 2)}) / {round(step.totalWeight, 0)}
      {' '}= {signed(step.interceptGradient, 6)}. Coefficient sum: ({signed(step.rows[0].coefficientContribution, 2)}
      {' '}{signed(step.rows[1].coefficientContribution, 2)}) / {round(step.totalWeight, 0)} = {signed(step.coefficientGradient, 6)}; the
      {' '}penalty contributes {round(step.penaltyContribution, 6)} at zero parameters. A step of {fixtures.stepRate} gives intercept
      {' '}{round(step.interceptAfter, 6)} and coefficient {round(step.coefficientAfter, 6)}.
    </p>
    <p>
      A weight of three on row B is not three observations. The balanced convention on this lesson&rsquo;s own fitting rows
      gives weight {round(balanced.weights[1], 6)} to each of the {study.fittingPositives} positives and {round(balanced.weights[0], 6)} to
      {' '}each of the {study.fittingNegatives} negatives, so each class carries a total weight of {round(balanced.totalPerClass[0], 0)}.
    </p>
  </figure>;
}

/* ================================================================ the pipeline fork */

const COL0 = 16;
const STEP_LEFT = 110;
const STEP_WIDTH = 69;
const STEP_GAP = 9;
const BOX_HEIGHT = 40;
const stepX = column => STEP_LEFT + column * (STEP_WIDTH + STEP_GAP);
function StepBox({ column, y, lines, kind = '' }) {
  const x = stepX(column);
  return <g>
    <rect className={`imb-box ${kind}`} x={x} y={y} width={STEP_WIDTH} height={BOX_HEIGHT} rx="3" />
    {lines.map((line, index) => <text key={line} className="imb-small" x={x + STEP_WIDTH / 2}
      y={y + (lines.length === 1 ? 25 : 17 + index * 14)} textAnchor="middle">{line}</text>)}
  </g>;
}
function Across({ column, y }) {
  const x = stepX(column) + STEP_WIDTH;
  return <line className="imb-arrow" x1={x + 1} x2={x + STEP_GAP - 2} y1={y + BOX_HEIGHT / 2} y2={y + BOX_HEIGHT / 2} markerEnd="url(#imb-pipe-head)" />;
}

export function PipelineFigure() {
  const rowY = [64, 140, 216, 292];
  const rows = [
    { name: 'fitting', role: roles.fitting },
    { name: 'tuning', role: roles.tuning },
    { name: 'inspection', role: roles.inspection },
    { name: 'reserved', role: roles.reserve },
  ];
  const middle = column => stepX(column) + STEP_WIDTH / 2;
  return <figure className="imb-figure" data-figure="pipeline">
    <svg viewBox={`0 0 ${W} 340`} role="img"
      aria-label={`${provenance.sourceRows} source rows become ${provenance.studyRows} distinct proteins and are split into four roles. Fitting (${roles.fitting.records} proteins, ${roles.fitting.positives} ME2): fit scaler, resample, fit model. The fitted scaler and model pass down to tuning (${roles.tuning.records}, ${roles.tuning.positives} ME2): transform, predict, choose the gate. Inspection (${roles.inspection.records}, ${roles.inspection.positives} ME2): transform, predict with the same scaler, model and gate, report. Reserved (${roles.reserve.records}, ${roles.reserve.positives} ME2): no transform and no prediction.`}>
      <defs><marker id="imb-pipe-head" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0L7,3.5L0,7Z" className="imb-arrowhead" /></marker></defs>
      <rect className="imb-box" x={4} y={4} width={332} height={40} rx="3" />
      <text className="imb-small" x={12} y={20}>{provenance.sourceRows.toLocaleString('en-US')} source rows</text>
      <text className="imb-small" x={12} y={36}>→ {provenance.studyRows.toLocaleString('en-US')} distinct proteins, split once</text>
      <line className="imb-flow is-tn" x1={8} x2={8} y1={44} y2={rowY[3] + 20} />
      {rows.map((row, index) => <g key={row.name}>
        <line className="imb-flow is-tn" x1={8} x2={COL0 - 2} y1={rowY[index] + 20} y2={rowY[index] + 20} />
        <text className="imb-strong" x={COL0} y={rowY[index] + 15}>{row.name}</text>
        <text className="imb-small" x={COL0} y={rowY[index] + 32}>{row.role.records} · {row.role.positives} ME2</text>
      </g>)}
      <StepBox column={0} y={rowY[0]} lines={['fit', 'scaler']} kind="is-learns" />
      <Across column={0} y={rowY[0]} />
      <StepBox column={1} y={rowY[0]} lines={['resample']} kind="is-learns" />
      <Across column={1} y={rowY[0]} />
      <StepBox column={2} y={rowY[0]} lines={['fit', 'model']} kind="is-learns" />
      <StepBox column={0} y={rowY[1]} lines={['transform']} />
      <Across column={0} y={rowY[1]} />
      <StepBox column={1} y={rowY[1]} lines={['predict']} />
      <Across column={1} y={rowY[1]} />
      <StepBox column={2} y={rowY[1]} lines={['choose', 'gate']} kind="is-gate" />
      <StepBox column={0} y={rowY[2]} lines={['transform']} />
      <Across column={0} y={rowY[2]} />
      <StepBox column={1} y={rowY[2]} lines={['predict']} />
      <Across column={1} y={rowY[2]} />
      <StepBox column={2} y={rowY[2]} lines={['report']} />
      <rect className="imb-box is-reserve" x={stepX(0)} y={rowY[3]} width={3 * STEP_WIDTH + 2 * STEP_GAP} height={BOX_HEIGHT} rx="3" />
      <text className="imb-small" x={stepX(0) + 8} y={rowY[3] + 25}>no transform, no prediction</text>
      <line className="imb-arrow is-learned" x1={middle(0)} x2={middle(0)} y1={rowY[0] + BOX_HEIGHT + 1} y2={rowY[1] - 3} markerEnd="url(#imb-pipe-head)" />
      <text className="imb-small imb-result" x={middle(0) + 6} y={rowY[0] + BOX_HEIGHT + 22}>scaler</text>
      <line className="imb-arrow is-learned" x1={middle(2) - 6} x2={middle(1) + 8} y1={rowY[0] + BOX_HEIGHT + 1} y2={rowY[1] - 3} markerEnd="url(#imb-pipe-head)" />
      <text className="imb-small imb-result" x={middle(2) - 22} y={rowY[0] + BOX_HEIGHT + 22}>model</text>
      <line className="imb-arrow is-gate" x1={middle(2)} x2={middle(2)} y1={rowY[1] + BOX_HEIGHT + 1} y2={rowY[2] - 3} markerEnd="url(#imb-pipe-head)" />
      <text className="imb-small imb-focus" x={middle(2) - 6} y={rowY[1] + BOX_HEIGHT + 22} textAnchor="end">gate</text>
      <text className="imb-small imb-muted" x={stepX(0)} y={rowY[1] + BOX_HEIGHT + 22}>same scaler, model</text>
    </svg>
    <figcaption>
      Only the fitting row learns anything: its three violet steps fit the scaler, resample and fit the classifier. The
      tuning and inspection rows transform with the fitted scaler and predict with the fitted model; tuning chooses the
      gate, and inspection applies that gate once. No arrow carries a sampler into an assessment row, and nothing
      leaves the reserved row.
    </figcaption>
    <Table caption="What each role may influence in this study"
      headings={['role', 'distinct proteins', 'ME2 positives', 'what it may influence']}
      rows={rows.map(row => [row.name, String(row.role.records), String(row.role.positives), row.role.influences])}
      footnote={`The four roles are disjoint and together cover all ${provenance.studyRows.toLocaleString('en-US')} distinct proteins and all ${provenance.positives} positives. The scaler is fitted on the ${roles.fitting.records} fitting rows for every procedure; resampling changes only the classifier's training matrix afterwards.`} />
  </figure>;
}

/* ================================================================ the study outcome */

export function OutcomesFigure() {
  const rows = methods.map(method => {
    const atHalf = countsAt(inspectionRecords.labels, method.inspectionScores, 0.5);
    const tuned = countsAt(inspectionRecords.labels, method.inspectionScores, method.chosenThreshold);
    return {
      method, atHalf, tuned,
      halfCost: costOf(atHalf, study.costFalsePositive, study.costFalseNegative),
      tunedCost: costOf(tuned, study.costFalsePositive, study.costFalseNegative),
      queue: rankedQueue(inspectionRecords.sourceIds, inspectionRecords.labels, method.inspectionScores, 10),
    };
  });
  const worst = Math.max(study.baselineCost, ...rows.map(row => Math.max(row.halfCost, row.tunedCost)));
  const barLeft = 56;
  const barRight = 226;
  const scale = value => (barRight - barLeft) * value / worst;
  const groupHeight = 56;
  const groupsBottom = rows.length * groupHeight;
  const lowest = Math.min(...rows.map(row => row.tunedCost));
  const bestAp = Math.max(...rows.map(row => row.method.averagePrecision));
  const baseX = barLeft + scale(study.baselineCost);
  return <figure className="imb-figure" data-figure="study-outcome">
    <svg viewBox={`0 0 ${W} ${groupsBottom + 70}`} role="img"
      aria-label={rows.map(row => `${procedureName(row.method)}: at 0.5, TP ${row.atHalf.tp}, FP ${row.atHalf.fp}, FN ${row.atHalf.fn}, TN ${row.atHalf.tn}, cost ${row.halfCost}. At its selected gate ${round(row.method.chosenThreshold, 6)}, TP ${row.tuned.tp}, FP ${row.tuned.fp}, FN ${row.tuned.fn}, TN ${row.tuned.tn}, cost ${row.tunedCost}.`).join(' ') + ` The always-negative baseline costs ${study.baselineCost}.`}>
      {rows.map((row, index) => {
        const top = index * groupHeight;
        return <g key={row.method.name}>
          <text className="imb-strong" x={barLeft} y={top + 14}>{procedureName(row.method)}</text>
          {[
            { key: 'half', y: top + 20, cost: row.halfCost, counts: row.atHalf, label: 'at 0.5' },
            { key: 'tuned', y: top + 36, cost: row.tunedCost, counts: row.tuned, label: 'tuned' },
          ].map(bar => <g key={bar.key}>
            <text className="imb-small imb-muted" x={2} y={bar.y + 11}>{bar.label}</text>
            <rect className="imb-bar is-fp" x={barLeft} y={bar.y} width={Math.max(scale(bar.counts.fp * study.costFalsePositive), 0)} height={13} />
            <rect className="imb-bar is-fn" x={barLeft + scale(bar.counts.fp * study.costFalsePositive)} y={bar.y}
              width={Math.max(scale(bar.counts.fn * study.costFalseNegative), 0)} height={13} />
            <text className="imb-small" x={barRight + 6} y={bar.y + 11}>{bar.cost} = {bar.counts.fp} + 12×{bar.counts.fn}</text>
          </g>)}
          <line className="imb-axis" x1={barLeft} x2={barLeft} y1={top + 18} y2={top + 51} />
          <line className="imb-baseline" x1={baseX} x2={baseX} y1={top + 18} y2={top + 51} />
        </g>;
      })}
      <text className="imb-small imb-muted" x={2} y={groupsBottom + 16}>dashed line: always-negative cost {study.baselineCost}</text>
      <rect className="imb-bar is-fp" x={2} y={groupsBottom + 26} width={14} height={11} />
      <text className="imb-small" x={22} y={groupsBottom + 36}>false alarms, 1 each</text>
      <rect className="imb-bar is-fn" x={2} y={groupsBottom + 46} width={14} height={11} />
      <text className="imb-small" x={22} y={groupsBottom + 56}>missed positives, 12 each</text>
    </svg>
    <figcaption>
      Observed inspection counts for each procedure, first at the default gate 0.5 and then at the gate it selected on
      the tuning proteins. The cost unit is the declared hypothetical {study.costFalsePositive} per false alarm and
      {' '}{study.costFalseNegative} per missed positive, not a percentage.
    </figcaption>
    <Table caption="The observed inspection outcome for each procedure"
      headings={['procedure', 'selected gate', 'TP / FP / FN / TN at 0.5', 'TP / FP / FN / TN at the selected gate', 'cost at the selected gate', 'average precision', 'positives in top ten']}
      rows={rows.map(row => [
        procedureName(row.method), round(row.method.chosenThreshold, 6),
        `${row.atHalf.tp} / ${row.atHalf.fp} / ${row.atHalf.fn} / ${row.atHalf.tn}`,
        `${row.tuned.tp} / ${row.tuned.fp} / ${row.tuned.fn} / ${row.tuned.tn}`,
        String(row.tunedCost), fixed(row.method.averagePrecision, 6), String(row.queue.positives),
      ])}
      rowClass={index => (rows[index].tunedCost === lowest ? 'is-chosen' : undefined)}
      footnote={`Every row totals ${roles.inspection.records} proteins with ${roles.inspection.positives} positives. The always-negative baseline is ${round(100 * study.baselineAccuracy, 1)}% accurate, has recall 0 and cost ${study.baselineCost}, and its precision has no value because it selects nothing.`} />
    <Table caption="Ranking summaries and the ten highest-scored inspection proteins (• marks an actual ME2 protein)"
      headings={['procedure', 'average precision', 'ROC-AUC', 'Brier', 'positives in top ten', 'top-ten source IDs in rank order']}
      rows={rows.map(row => [
        procedureName(row.method), fixed(row.method.averagePrecision, 6), fixed(row.method.rocAuc, 6),
        fixed(row.method.brierScore, 6), String(row.queue.positives),
        row.queue.top.map(entry => `${entry.id}${entry.label === 1 ? '•' : ''}`).join(' '),
      ])}
      rowClass={index => (rows[index].method.averagePrecision === bestAp ? 'is-chosen' : undefined)}
      footnote="Ranks come from the saved scores alone; no tie is reordered by a label. Brier is a mean squared probability error, not a calibration measurement." />
  </figure>;
}

/* ================================================================ focal loss mass */

const focal = focalMass(fixtures.focal);

function LossPanel({ title, rows, total, className }) {
  const left = 4;
  const track = 250;
  return <svg viewBox={`0 0 ${W} 112`} role="img"
    aria-label={`${title}. ${rows.map(row => `${row.count} ${row.name} examples at ${round(row.perExample, 6)} each total ${round(row.total, 6)}`).join('; ')}.`}>
    <text className="imb-strong" x={left} y={14}>{title}</text>
    {rows.map((row, index) => {
      const top = 26 + index * 42;
      const length = Math.max(track * row.total / total, 1);
      return <g key={row.name}>
        <text className="imb-small" x={left} y={top + 10}>{row.name}: {row.count.toLocaleString('en-US')} × {round(row.perExample, 4)}</text>
        <rect className={`imb-bar ${className}`} x={left} y={top + 16} width={length} height={14} />
        <text className="imb-small" x={left + length + 6} y={top + 28}>{round(row.total, 2)}</text>
      </g>;
    })}
  </svg>;
}

export function LossMassFigure() {
  const ceRows = focal.rows.map(row => ({ name: row.name, count: row.count, perExample: row.crossEntropy, total: row.crossEntropyTotal }));
  const focalRows = focal.rows.map(row => ({ name: row.name, count: row.count, perExample: row.focal, total: row.focalTotal }));
  return <figure className="imb-figure" data-figure="loss-mass">
    <LossPanel title={`cross-entropy, total ${round(focal.crossEntropyTotal, 2)}`} rows={ceRows} total={focal.crossEntropyTotal} className="is-ce" />
    <LossPanel title={`focal loss, total ${round(focal.focalTotal, 2)}`} rows={focalRows} total={focal.focalTotal} className="is-focal" />
    <figcaption>
      A constructed loss calculation on {focal.rows[0].count.toLocaleString('en-US')} easy examples at p<sub>t</sub> = {focal.rows[0].pt} and
      {' '}{focal.rows[1].count} difficult ones at p<sub>t</sub> = {focal.rows[1].pt}, with γ = {focal.gamma} and α<sub>t</sub> = {focal.alpha}.
      Each panel is scaled to its own total, so the difficult bar stays visible under cross-entropy. The bars are loss, not gradient.
    </figcaption>
    <Table caption={<>Count times per-example loss equals total loss under each objective; the modulator is (1 − p<sub>t</sub>)<sup>γ</sup></>}
      headings={['group', 'count', <>p<sub>t</sub></>, 'cross-entropy each', 'cross-entropy total', 'modulator', 'focal each', 'focal total']}
      rows={focal.rows.map(row => [
        row.name, row.count.toLocaleString('en-US'), round(row.pt, 2), round(row.crossEntropy, 6),
        round(row.crossEntropyTotal, 6), round(row.modulator, 4), round(row.focal, 6), round(row.focalTotal, 6),
      ])}
      footnote={`Under cross-entropy the easy group carries ${round(100 * focal.shares.crossEntropy[0], 1)}% of the loss mass; under focal loss it carries ${round(100 * focal.shares.focal[0], 1)}%.`} />
  </figure>;
}

/* ================================================================ prior odds */

const prior = priorShift(fixtures.prior);

export function PriorOddsFigure() {
  const decades = [-3, 1];
  const left = 24;
  const right = 324;
  const X = odds => left + (right - left) * (Math.log10(odds) - decades[0]) / (decades[1] - decades[0]);
  const sampledPrior = fixtures.prior.sampledPrevalence / (1 - fixtures.prior.sampledPrevalence);
  const ratio = prior.sampledOdds / sampledPrior;
  const deploymentPrior = fixtures.prior.deploymentPrevalence / (1 - fixtures.prior.deploymentPrevalence);
  const rows = [
    { key: 'sampled', y: 52, title: `sampled population, ρ = ${fixtures.prior.sampledPrevalence}`, from: sampledPrior, to: prior.sampledOdds, fromText: '1', toText: '4' },
    { key: 'deployment', y: 132, title: `deployment, π = ${fixtures.prior.deploymentPrevalence}`, from: deploymentPrior, to: deploymentPrior * ratio, fromText: '1/99', toText: '4/99' },
  ];
  const axisY = 186;
  return <figure className="imb-figure" data-figure="prior-odds">
    <svg viewBox={`0 0 ${W} 250`} role="img"
      aria-label={`An odds ruler on a log scale from 0.001 to 10. Sampled population: prior odds 1 times the likelihood ratio 4 gives posterior odds 4, posterior ${fixtures.prior.sampledPosterior}. Deployment: prior odds 1/99 times the same ratio 4 gives posterior odds 4/99, probability ${round(prior.posterior, 4)}.`}>
      <defs><marker id="imb-odds-head" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0L8,4L0,8Z" className="imb-arrowhead" /></marker></defs>
      {rows.map(row => <g key={row.key}>
        <text className="imb-strong" x={4} y={row.y - 30}>{row.title}</text>
        <line className="imb-arrow is-learned" x1={X(row.from) + 6} x2={X(row.to) - 7} y1={row.y} y2={row.y} markerEnd="url(#imb-odds-head)" />
        <text className="imb-small imb-result" x={(X(row.from) + X(row.to)) / 2} y={row.y - 10} textAnchor="middle">× 4</text>
        <circle className="imb-ring is-prior" cx={X(row.from)} cy={row.y} r={5} />
        <circle className="imb-mark is-result" cx={X(row.to)} cy={row.y} r={5} />
        <text className="imb-small" x={X(row.from)} y={row.y + 22} textAnchor="end">prior {row.fromText}</text>
        {X(row.to) + 2 + 7.44 * (10 + row.toText.length) <= W - 2
          ? <text className="imb-small" x={X(row.to) + 2} y={row.y + 22} textAnchor="start">posterior {row.toText}</text>
          : <text className="imb-small" x={X(row.to) + 6} y={row.y + 38} textAnchor="end">posterior {row.toText}</text>}
      </g>)}
      <line className="imb-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
      {[0.001, 0.01, 0.1, 1, 10].map(value => <g key={value}>
        <line className="imb-axis" x1={X(value)} x2={X(value)} y1={axisY} y2={axisY + 5} />
        <text className="imb-small" x={X(value)} y={axisY + 19} textAnchor="middle">{value}</text>
      </g>)}
      <text className="imb-small imb-muted" x={right} y={axisY + 36} textAnchor="end">odds, log scale</text>
      <text className="imb-small imb-result" x={4} y={axisY + 56}>same × 4: class-conditionals fixed</text>
    </svg>
    <figcaption>
      Both rows share the measurement&rsquo;s likelihood ratio, 4. Only the starting odds differ, so the same arrow lands
      at posterior odds 4 in the balanced sample and at 4/99 in deployment.
    </figcaption>
  </figure>;
}
