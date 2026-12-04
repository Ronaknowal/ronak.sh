import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Canvas, Choice, CultivarMark, Label, NAMES, NumberSlider, Score, Table, asInput, clampX, fixed, ink,
  round, textWidth,
} from './EndToEndShared.jsx';
import { Axes } from './EndToEndFigures.jsx';
import {
  SELECTION_METRICS, acceptanceLedger, asSelectionCriterion, candidateByKey, candidateOrder,
  eligibleByDeclaration, selectionOutcome, sliceComparison, validationRows,
} from '../../data/endtoend-models.js';
import { endToEndData } from '../../data/endtoend-data.js';

/* ============================================= which measure chooses which model */

const MEASURE_TEXT = {
  validationBalancedAccuracy: 'balanced accuracy',
  validationAccuracy: 'accuracy',
  validationLogLoss: 'log loss',
};

export function CandidateSelectionLab() {
  const [metricKey, setMetricKey] = useState('validationBalancedAccuracy');
  const metric = SELECTION_METRICS.find(entry => entry.key === metricKey);
  const selection = selectionOutcome({ eligible: eligibleByDeclaration, metricKey });
  const top = metric.direction === 'lower' ? 1.2 : 1;
  const describe = `Horizontal bars of validation ${MEASURE_TEXT[metricKey]} for the four candidates: `
    + candidateOrder.map(key => `${NAMES[key]} ${fixed(candidateByKey[key][metricKey].value, 3)}`).join(', ')
    + `. ${metric.direction === 'lower' ? 'Lower is better.' : 'Higher is better.'} The selected candidate, `
    + `${NAMES[selection.winner]}, is outlined in amber.`;
  return <Investigation id="selection" kicker="Investigation" title="Which candidate does each measure choose?">
    <figure className="ete-figure">
      <Canvas label={describe} maxWidth={760} height={(W, fs) => 4 * 3.0 * fs + 4.2 * fs}>{({ width: W, fs }) => {
        const x0 = 0.4 * fs;
        const valueW = textWidth('0.888889 selected', fs) + 0.8 * fs;
        const L = Math.max(4 * fs, W - x0 - valueW);
        const rowH = 3.0 * fs;
        const barH = 1.0 * fs;
        const axisY = 4 * rowH + 0.2 * fs;
        return <>
          {candidateOrder.map((key, index) => {
            const value = candidateByKey[key][metricKey].value;
            const y = index * rowH;
            const length = Math.min(1, value / top) * L;
            const chosen = key === selection.winner;
            const eligible = eligibleByDeclaration.includes(key);
            return <g key={key}>
              <Label x={x0} y={y + fs} fill={eligible ? ink.light : ink.muted}>
                {NAMES[key]}{eligible ? '' : ' (not eligible)'}</Label>
              <rect x={x0} y={y + 1.4 * fs} width={Math.max(1, length)} height={barH}
                fill={eligible ? ink.neutral : ink.dim} />
              {chosen && <rect x={x0 - 3} y={y + 1.4 * fs - 3} width={length + 6} height={barH + 6} fill="none"
                stroke={ink.amber} strokeWidth="2" />}
              <Label x={x0 + length + 0.5 * fs} y={y + 1.4 * fs + 0.82 * fs} fill={chosen ? ink.amber : ink.text}>
                {fixed(value, 6)}{chosen ? ' selected' : ''}</Label>
            </g>;
          })}
          <line className="ete-axis" x1={x0} x2={x0 + L} y1={axisY} y2={axisY} />
          {(top === 1 ? [0, 0.5, 1] : [0, 0.6, 1.2]).map(value => <g key={value}>
            <line className="ete-axis" x1={x0 + (value / top) * L} x2={x0 + (value / top) * L} y1={axisY} y2={axisY + 5} />
            <Label x={clampX(x0 + (value / top) * L, textWidth(String(value), fs), W)} y={axisY + 6 + fs}
              anchor="middle" fill={ink.muted}>{String(value)}</Label>
          </g>)}
          <Label x={x0} y={axisY + 3.0 * fs} fill={ink.muted}>
            {metric.direction === 'lower' ? `${MEASURE_TEXT[metricKey]}, lower is better` : `validation ${MEASURE_TEXT[metricKey]}`}</Label>
        </>;
      }}</Canvas>
    </figure>
    <div className="ete-controls">
      <Choice label="Measure that decides" value={metricKey} onChange={setMetricKey}
        options={SELECTION_METRICS.map(entry => [entry.key, MEASURE_TEXT[entry.key]])} />
    </div>
    <p className="ete-readout" aria-live="polite">
      Among the three eligible candidates, validation {MEASURE_TEXT[metricKey]} ({metric.direction} is better)
      selects <strong>{NAMES[selection.winner]}</strong>, with a selection criterion
      of <Score record={asSelectionCriterion(candidateByKey[selection.winner][metricKey])} />. The order
      is {selection.ranking.map(key => NAMES[key]).join(', then ')}.{' '}
      {metric.declared
        ? 'This is the measure the study declared before looking at any score, so this choice is the study\'s decision.'
        : 'This measure was not declared in advance, so this ranking is an exploration of the same development rows, not a second decision.'}
    </p>
    <Table caption="Every candidate's validation scores on the 36 development rows"
      headings={['Candidate', 'Balanced accuracy', 'Accuracy', 'Log loss']}
      rows={candidateOrder.map(key => [
        NAMES[key],
        <Score key={`${key}-b`} record={candidateByKey[key].validationBalancedAccuracy} />,
        <Score key={`${key}-a`} record={candidateByKey[key].validationAccuracy} />,
        <Score key={`${key}-l`} record={candidateByKey[key].validationLogLoss} />,
      ])} />
  </Investigation>;
}

/* ================================================= errors inside a colour slice */

function flowKey(items, W, fs) {
  const placed = [];
  let x = 0;
  let line = 0;
  for (const item of items) {
    const w = 1.8 * fs + textWidth(item.text, fs) + 0.9 * fs;
    if (x > 0 && x + w > W) { x = 0; line += 1; }
    placed.push({ ...item, x, line });
    x += w;
  }
  return { placed, lines: line + 1 };
}

const SCATTER_KEY = [
  { kind: 'cultivar', cultivar: 0, text: 'cultivar 0' },
  { kind: 'cultivar', cultivar: 1, text: 'cultivar 1' },
  { kind: 'cultivar', cultivar: 2, text: 'cultivar 2' },
  { kind: 'ring', colour: ink.cyan, dash: '3 3', text: 'two-feature linear wrong' },
  { kind: 'ring', colour: ink.peach, text: 'three-feature linear wrong' },
  { kind: 'line', colour: ink.amber, text: 'cutoff' },
  { kind: 'hollow', text: 'outside the slice' },
];

function scatterLayout(W, fs) {
  const key = flowKey(SCATTER_KEY, W, fs);
  const keyH = key.lines * 1.5 * fs + 0.4 * fs;
  const left = textWidth('12', fs) + 1.2 * fs;
  const right = W - (textWidth('14.00', fs) + 0.8 * fs);
  const plotH = Math.max(14 * fs, Math.min(0.78 * (right - left), 26 * fs));
  const top = keyH + 1.9 * fs;
  return { key, keyH, left, right, top, bottom: top + plotH, height: top + plotH + 4.0 * fs };
}

function ScatterDrawing({ cutoff, side, comparison }) {
  const describe = 'Scatter of the 36 development specimens, alcohol from 11 to 15 across and colour intensity '
    + `from 0 to 14 up. An amber dashed line marks the cutoff at ${fixed(cutoff, 2)}; the ${comparison.slice.n} `
    + `specimens ${side === 'lower' ? 'below' : 'at or above'} it are solid and the rest hollow. Inside the slice, `
    + `dashed cyan rings mark two-feature linear errors (${comparison.referenceErrors ?? 0}) and solid peach rings `
    + `three-feature linear errors (${comparison.candidateErrors ?? 0}).`;
  return <Canvas label={describe} maxWidth={680} height={(W, fs) => scatterLayout(W, fs).height}>{({ width: W, fs }) => {
    const { key, left, right, top, bottom, keyH } = scatterLayout(W, fs);
    const sx = value => left + (right - left) * (value - 11) / 4;
    const sy = value => bottom - (bottom - top) * value / 14;
    const r = 0.36 * fs;
    const cy = sy(cutoff);
    return <>
      {key.placed.map(item => {
        const y = item.line * 1.5 * fs + fs;
        const gx = item.x + 0.8 * fs;
        const gy = y - 0.35 * fs;
        return <g key={item.text}>
          {item.kind === 'cultivar' && <CultivarMark cultivar={item.cultivar} x={gx} y={gy} r={r} />}
          {item.kind === 'ring' && <circle cx={gx} cy={gy} r={0.55 * fs} fill="none" stroke={item.colour}
            strokeWidth="1.8" strokeDasharray={item.dash} />}
          {item.kind === 'line' && <line x1={gx - 0.7 * fs} x2={gx + 0.7 * fs} y1={gy} y2={gy} stroke={item.colour}
            strokeWidth="2" strokeDasharray="6 3" />}
          {item.kind === 'hollow' && <circle cx={gx} cy={gy} r={r} fill="none" stroke={ink.neutral} strokeWidth="1.4" />}
          <Label x={item.x + 1.8 * fs} y={y} fill={ink.text}>{item.text}</Label>
        </g>;
      })}
      <Label x={0.2 * fs} y={keyH + 1.1 * fs} fill={ink.muted}>colour intensity</Label>
      <Axes box={{ left, right, top, bottom }} sx={sx} sy={sy} xTicks={[11, 12, 13, 14, 15]} yTicks={[4, 8, 12]}
        fs={fs} width={W} />
      <Label x={right} y={bottom + 3.0 * fs} anchor="end" fill={ink.muted}>alcohol</Label>
      <line x1={left} x2={right} y1={cy} y2={cy} stroke={ink.amber} strokeWidth="2" strokeDasharray="6 3" />
      <Label x={right + 0.4 * fs} y={Math.max(top + 0.4 * fs, Math.min(bottom, cy + 0.35 * fs))} fill={ink.amber}>
        {fixed(cutoff, 2)}</Label>
      {validationRows.map(row => {
        const inside = comparison.slice.ids.includes(row.id);
        return <CultivarMark key={row.id} cultivar={row.actual} x={sx(row.alcohol)} y={sy(row.colorIntensity)} r={r}
          hollow={!inside} opacity={inside ? 1 : 0.6} />;
      })}
      {comparison.slice.rows.map(row => <g key={`e${row.id}`}>
        {row.prediction.linear_two !== row.actual && <circle cx={sx(row.alcohol)} cy={sy(row.colorIntensity)}
          r={r + 0.42 * fs} fill="none" stroke={ink.cyan} strokeWidth="1.8" strokeDasharray="3 3" />}
        {row.prediction.linear_three !== row.actual && <circle cx={sx(row.alcohol)} cy={sy(row.colorIntensity)}
          r={r + 0.8 * fs} fill="none" stroke={ink.peach} strokeWidth="1.8" />}
      </g>)}
    </>;
  }}</Canvas>;
}

export function DevelopmentErrorLab() {
  const [cutoff, setCutoff] = useState(4);
  const [side, setSide] = useState('lower');
  const comparison = sliceComparison({
    reference: 'linear_two', candidate: 'linear_three', cutoffHundredths: Math.round(cutoff * 100), side,
  });
  const where = `${side === 'lower' ? 'below' : 'at or above'} ${fixed(cutoff, 2)}`;
  const list = ids => (ids.length ? ids.join(', ') : 'none');
  const wrongRows = comparison.slice.rows.filter(row => row.prediction.linear_two !== row.actual
    || row.prediction.linear_three !== row.actual);
  return <Investigation id="slice" kicker="Investigation" title="Does the gain hold on both sides of a colour cutoff?">
    <figure className="ete-figure"><ScatterDrawing cutoff={cutoff} side={side} comparison={comparison} /></figure>
    <div className="ete-controls">
      <NumberSlider label="Colour-intensity cutoff" value={cutoff} min={0} max={14} step={0.01} decimals={2}
        onChange={setCutoff} />
      <Choice label="Slice" value={side} onChange={setSide}
        options={[['lower', 'below the cutoff'], ['upper', 'at or above']]} />
      <button type="button" className="ete-reset" onClick={() => { setCutoff(4); setSide('lower'); }}>Reset</button>
    </div>
    <p className="ete-readout" aria-live="polite">
      {comparison.slice.n === 0
        ? <>No development specimen has colour intensity {where}, so there is no error count to compare.</>
        : <>{comparison.slice.n} of the 36 development specimens have colour intensity {where}. Inside that slice
          the two-feature linear model gets {comparison.referenceErrors} wrong and the three-feature linear model
          gets {comparison.candidateErrors} wrong. Repaired by the added measurement: {list(comparison.repairedIds)};
          newly wrong: {list(comparison.brokenIds)}.</>}
    </p>
    {wrongRows.length > 0 && <Table
      caption={`Specimens in the slice that either linear model gets wrong (${wrongRows.length})`}
      headings={['Specimen', 'Actual cultivar', 'Two-feature predicts', 'Three-feature predicts']}
      rows={wrongRows.map(row => [String(row.id), String(row.actual), String(row.prediction.linear_two),
        String(row.prediction.linear_three)])} />}
  </Investigation>;
}

/* ===================================================== acceptance and cost */

const ACTIVE_HUNDREDTHS = Math.round(endToEndData.deferralDefaults.threshold * 100);
const DEFER_COST = endToEndData.deferralDefaults.deferCost;

function RailDrawing({ ledger }) {
  const describe = `Ten constructed cases on a confidence axis from .5 to 1. The threshold is ${asInput(ledger.threshold)}: `
    + `cases ${ledger.acceptedIds.join(', ') || 'none'} are answered (filled tiles) and cases `
    + `${ledger.deferredIds.join(', ') || 'none'} are deferred (dashed tiles). A cross marks the two cases, 6 and 9, `
    + 'whose automatic answer was recorded as wrong.';
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => 9.2 * fs}>{({ width: W, fs }) => {
    const left = 1.0 * fs;
    const right = W - 1.2 * fs;
    const sx = value => left + (right - left) * (value - 0.48) / (1.03 - 0.48);
    const size = Math.min(1.5 * fs, (sx(0.55) - sx(0.5)) * 0.82);
    const tileTop = 2.0 * fs;
    const axisY = tileTop + size + 1.0 * fs;
    const tx = sx(ledger.threshold);
    return <>
      {ledger.cases.map(item => {
        const x = sx(item.confidence);
        const answered = item.confidence >= ledger.threshold;
        return <g key={item.id}>
          <Label x={x} y={tileTop - 0.4 * fs} anchor="middle" fill={answered ? ink.light : ink.muted}>{item.id}</Label>
          <rect x={x - size / 2} y={tileTop} width={size} height={size} rx="2"
            fill={answered ? ink.neutral : 'none'} stroke={answered ? ink.neutral : ink.muted} strokeWidth="1.4"
            strokeDasharray={answered ? undefined : '3 3'} />
          {!item.correct && <g stroke={answered ? ink.ground : ink.rose} strokeWidth="2.2">
            <line x1={x - size * 0.3} x2={x + size * 0.3} y1={tileTop + size * 0.2} y2={tileTop + size * 0.8} />
            <line x1={x + size * 0.3} x2={x - size * 0.3} y1={tileTop + size * 0.2} y2={tileTop + size * 0.8} />
          </g>}
        </g>;
      })}
      <line x1={tx} x2={sx(1.03)} y1={axisY} y2={axisY} stroke={ink.amber} strokeWidth="5" />
      <line className="ete-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
      <path d={`M${tx - 0.45 * fs},${axisY - 0.95 * fs} L${tx + 0.45 * fs},${axisY - 0.95 * fs} L${tx},${axisY - 0.2 * fs} Z`}
        fill={ink.amber} />
      {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map(value => <g key={value}>
        <line className="ete-axis" x1={sx(value)} x2={sx(value)} y1={axisY} y2={axisY + 5} />
        <Label x={sx(value)} y={axisY + 6 + fs} anchor="middle" fill={ink.muted}>
          {value === 1 ? '1' : String(value).replace(/^0/, '')}</Label>
      </g>)}
      <Label x={clampX(tx, textWidth(`threshold ${asInput(ledger.threshold)}`, fs), W)} y={axisY + 3.0 * fs}
        anchor="middle" fill={ink.amber}>threshold {asInput(ledger.threshold)}</Label>
    </>;
  }}</Canvas>;
}

export function AcceptanceCostLab() {
  const [threshold, setThreshold] = useState(endToEndData.deferralDefaults.proposedThreshold);
  const [wrongCost, setWrongCost] = useState(endToEndData.deferralDefaults.wrongCost);
  const proposed = acceptanceLedger({ thresholdHundredths: Math.round(threshold * 100), wrongCost, deferCost: DEFER_COST });
  const active = acceptanceLedger({ thresholdHundredths: ACTIVE_HUNDREDTHS, wrongCost, deferCost: DEFER_COST });
  const conditional = ledger => (ledger.conditionalError === null ? '— (nothing answered)' : round(ledger.conditionalError, 3));
  const difference = proposed.cost - active.cost;
  const verdict = difference === 0 ? 'costs the same as that rule'
    : difference < 0 ? `is cheaper by ${asInput(-difference)}` : `is dearer by ${asInput(difference)}`;
  return <Investigation id="acceptance" kicker="Investigation" title="Where should the system stop answering?">
    <p className="ete-key">Filled tile: answered automatically · dashed tile: deferred to a person · cross: the
      recorded automatic answer was wrong · amber: the threshold and the answered side.</p>
    <figure className="ete-figure"><RailDrawing ledger={proposed} /></figure>
    <div className="ete-controls">
      <NumberSlider label="Threshold" value={threshold} min={0.5} max={1.01} step={0.01} decimals={2}
        onChange={setThreshold} />
      <NumberSlider label="Cost of a wrong answer" value={wrongCost} min={0} max={20} step={1} decimals={0}
        onChange={setWrongCost} />
    </div>
    <p className="ete-readout" aria-live="polite">
      At threshold {asInput(proposed.threshold)} the system answers {proposed.accepted} of 10
      ({proposed.wrong} wrong) and defers {proposed.deferred}: cost = {asInput(wrongCost)} × {proposed.wrong} +{' '}
      {DEFER_COST} × {proposed.deferred} = {asInput(proposed.cost)}. The {asInput(active.threshold)} rule, costed
      with the same numbers, comes to {asInput(active.cost)}, so this threshold {verdict}.
    </p>
    <Table caption="The two rules over the same ten cases"
      headings={['Quantity', `Threshold ${asInput(active.threshold)}`, `Threshold ${asInput(proposed.threshold)}`]}
      rows={[
        ['Answered', String(active.accepted), String(proposed.accepted)],
        ['Wrong among answered', String(active.wrong), String(proposed.wrong)],
        ['Deferred', String(active.deferred), String(proposed.deferred)],
        ['Coverage', round(active.coverage, 3), round(proposed.coverage, 3)],
        ['Conditional error', conditional(active), conditional(proposed)],
        ['Total observed cost', asInput(active.cost), asInput(proposed.cost)],
      ]} />
  </Investigation>;
}
