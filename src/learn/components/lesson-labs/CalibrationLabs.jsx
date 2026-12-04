import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Canvas, Key, Label, NumberSlider, ReliabilityPlot, SelectField, XAxis, YAxis, clampX, clusterLabels, ink, linear,
  round, short, textWidth,
} from './CalibrationShared.jsx';
import {
  apsSets, conformalRank, conformalThreshold, fixtures, pavStages, reliability, softmaxAt,
} from '../../data/calibration-models.js';

/* Local investigations for the calibration lesson. Each has one question, the
 * drawing it changes, one to three controls directly underneath, and a live
 * readout. Colour roles are declared in CalibrationShared.jsx. */

/** A small exact fraction reads better than six decimals. */
export function asFraction(value, maximumDenominator = 12) {
  if (!Number.isFinite(value)) return round(value);
  for (let denominator = 1; denominator <= maximumDenominator; denominator += 1) {
    const numerator = value * denominator;
    if (Math.abs(numerator - Math.round(numerator)) < 1e-9) {
      return denominator === 1 ? String(Math.round(numerator)) : `${Math.round(numerator)}/${denominator}`;
    }
  }
  return short(value, 3);
}

/* ============================================================ §2 · reliability from ten cards */

const binOptions = [['1', 'one bin'], ['2', 'two bins'], ['4', 'four bins']];
const binEdges = { 1: [0, 1], 2: [0, 0.5, 1], 4: [0, 0.25, 0.5, 0.75, 1] };
const cardIds = fixtures.cards.map(card => card.id);
const cardOutcomes = fixtures.cards.map(card => card.outcome);
const startForecasts = fixtures.cards.map(card => card.forecast);

/** The ten cards stacked in columns above a forecast axis, with the bin edges. */
function CardStrip({ forecasts, chosen, edges }) {
  const describe = `Ten cards on a forecast axis from 0 to 1 with bin edges at ${edges.slice(1, -1).map(edge => short(edge)).join(', ') || 'none'}: ${forecasts.map((value, index) => `${cardIds[index]} at ${short(value, 2)}, outcome ${cardOutcomes[index]}`).join('; ')}. Card ${cardIds[chosen]} is the one the slider moves.`;
  const columns = [];
  forecasts.map((value, index) => ({ value, index })).sort((a, b) => a.value - b.value || a.index - b.index).forEach(card => {
    const last = columns[columns.length - 1];
    if (last && Math.abs(last.value - card.value) < 1e-9) last.cards.push(card.index);
    else columns.push({ value: card.value, cards: [card.index] });
  });
  const tallest = Math.max(...columns.map(column => column.cards.length));
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => tallest * (1.5 * fs + 3) + 2.6 * fs + 30}>{({ width: W, fs }) => {
    const card = 1.4 * fs;
    const left = card / 2 + 4; const right = W - card / 2 - 4;
    const x = linear([0, 1], [left, right]);
    const axisY = tallest * (card + 0.1 * fs + 3) + 14;
    /* Spread columns that would overlap, keeping their order; a tick joins each
       column to its true forecast on the axis. */
    const placed = columns.map(column => ({ ...column, cx: x(column.value) }));
    for (let i = 1; i < placed.length; i += 1) placed[i].cx = Math.max(placed[i].cx, placed[i - 1].cx + card + 3);
    const overflow = placed.length ? placed[placed.length - 1].cx - right : 0;
    if (overflow > 0) {
      placed[placed.length - 1].cx -= overflow;
      for (let i = placed.length - 2; i >= 0; i -= 1) placed[i].cx = Math.min(placed[i].cx, placed[i + 1].cx - card - 3);
    }
    return <>
      {edges.slice(1, -1).map(edge => {
        /* An edge passes behind any column sitting on it: draw it above that column only. */
        const on = placed.find(column => Math.abs(column.cx - x(edge)) < card / 2 + 3);
        if (!on) return <line key={edge} stroke={ink.muted} strokeWidth="1.4" strokeDasharray="5 4" x1={x(edge)} x2={x(edge)} y1={2} y2={axisY} />;
        const columnTop = axisY - 10 - on.cards.length * (card + 0.1 * fs + 3) - 3;
        return columnTop > 6 ? <line key={edge} stroke={ink.muted} strokeWidth="1.4" strokeDasharray="5 4" x1={x(edge)} x2={x(edge)} y1={2} y2={columnTop} /> : null;
      })}
      {placed.map(column => <g key={column.value}>
        <line stroke={ink.muted} strokeWidth="1" x1={column.cx} x2={x(column.value)} y1={axisY - 8} y2={axisY} />
        {column.cards.map((index, level) => {
          const top = axisY - 10 - (level + 1) * (card + 0.1 * fs + 3);
          const positive = cardOutcomes[index] === 1;
          return <g key={index}>
            <rect x={column.cx - card / 2} y={top} width={card} height={card} rx="3"
              fill={positive ? ink.blue : ink.ground} stroke={index === chosen ? ink.focus : positive ? ink.blue : ink.rose} strokeWidth={index === chosen ? 3 : 1.6} />
            <text x={column.cx} y={top + card * 0.72} textAnchor="middle" style={{ fill: positive ? ink.ground : ink.rose, fontWeight: 600 }}>{cardIds[index]}</text>
          </g>;
        })}
      </g>)}
      <XAxis x={x} y={axisY} ticks={[0, 0.25, 0.5, 0.75, 1]} fs={fs} width={W} from={left} to={right} />
      <Label x={right} y={axisY + 2.3 * fs + 12} anchor="end">forecast for class 1</Label>
    </>;
  }}</Canvas>;
}

export function ReliabilityLab() {
  const [forecasts, setForecasts] = useState(startForecasts);
  const [chosen, setChosen] = useState(9);
  const [bins, setBins] = useState('2');
  const edges = binEdges[bins];
  const report = reliability(forecasts, cardOutcomes, edges);
  const points = report.bins.filter(bin => bin.count).map(bin => ({ x: bin.meanP, y: bin.fractionPositive }));
  const move = value => setForecasts(current => current.map((old, index) => (index === chosen ? value : old)));
  const describeBin = bin => (bin.count
    ? `[${short(bin.lower)}, ${short(bin.upper)}${bin.upper === 1 ? ']' : ')'}: ${bin.count} card${bin.count === 1 ? '' : 's'}, ${bin.positive} positive, mean forecast ${short(bin.meanP, 3)}, observed fraction ${short(bin.fractionPositive, 3)}`
    : `[${short(bin.lower)}, ${short(bin.upper)}${bin.upper === 1 ? ']' : ')'}: empty, so no observed fraction`);
  return <Investigation id="reliability-cards" kicker="Investigation" title="Move one card across a bin edge">
    <Key items={[
      { name: 'outcome 1', colour: ink.blue, line: false, mark: 'square' },
      { name: 'outcome 0', colour: ink.rose, line: false, mark: 'ring' },
      { name: 'card the slider moves', colour: ink.focus, line: false, mark: 'ring' },
      { name: 'bin edge', colour: ink.muted, dash: '5 4' },
    ]} />
    <ReliabilityPlot points={points} counts={report.bins.map(bin => ({ lower: bin.lower, upper: bin.upper, count: bin.count }))}
      xTitle="mean forecast in the bin" yTitle="observed fraction of 1s"
      label={`Reliability diagram for the current cards: ${report.bins.map(describeBin).join('; ')}. ECE ${round(report.ece, 4)}.`} />
    <CardStrip forecasts={forecasts} chosen={chosen} edges={edges} />
    <div className="cal-controls">
      <SelectField label="Card to move" value={String(chosen)} onChange={value => setChosen(Number(value))}
        options={cardIds.map((id, index) => [String(index), `${id} (outcome ${cardOutcomes[index]})`])} />
      <NumberSlider label={`Card ${cardIds[chosen]}'s forecast`} value={forecasts[chosen]} min={0} max={1} step={0.05} decimals={2} onChange={move} />
      <SelectField label="Bins" value={bins} onChange={setBins} options={binOptions} />
      <div className="cal-buttons"><button type="button" onClick={() => { setForecasts(startForecasts); setChosen(9); setBins('2'); }}>Reset</button></div>
    </div>
    <p className="cal-readout" aria-live="polite">{report.bins.map(describeBin).join('. ')}. Binned ECE{' '}
      {round(report.ece, 4)}{report.ece < 1e-12 ? ': every occupied bin sits on the diagonal' : ''}.</p>
  </Investigation>;
}

/* ============================================================ §3 · pool adjacent violators */

const pavDatasets = {
  six: { name: 'six scores', scores: fixtures.labPavScores, labels: fixtures.labPavLabels },
  eight: { name: 'eight scores', scores: fixtures.pavScores, labels: fixtures.pavLabels },
  tied: { name: 'four, two tied', scores: fixtures.tiedScores, labels: fixtures.tiedLabels },
};

/** Observations on two lanes (label 1 above the plot, label 0 below it) and
 * the current blocks as bars at their pooled probability. */
export function PavDrawing({ scores, labels, blocks, knots, highlight = null, curve = null, label }) {
  const low = Math.min(...knots); const high = Math.max(...knots);
  const spacing = knots.length > 1 ? Math.min(...knots.slice(1).map((knot, index) => knot - knots[index])) : 1;
  const pad = 0.6 * spacing;
  const plotH = W => Math.min(220, Math.max(150, W * 0.38));
  return <Canvas label={label} maxWidth={620} height={(W, fs) => 4.4 * fs + 72 + plotH(W)}>{({ width: W, fs }) => {
    const left = textWidth('1/2', fs) + 14; const right = W - 12;
    const x = linear([low - pad, high + pad], [left, right]);
    const laneOne = 1.6 * fs + 14;
    const top = laneOne + 16; const bottom = top + plotH(W);
    const laneZero = bottom + 16;
    const axisY = laneZero + 12;
    const y = linear([0, 1], [bottom, top]);
    const half = 0.42 * spacing;
    const counts = new Map();
    const scoreAt = px => low - pad + ((px - left) / (right - left)) * (high - low + 2 * pad);
    /* Above the bar unless that is off the plot, or the curve would cross the label there. */
    const labelBelow = (block, x1, x2, by, text) => {
      if (block.mean > 0.85) return true;
      if (!curve) return false;
      const w = textWidth(text, fs);
      const cx = (x1 + x2) / 2;
      const ys = Array.from({ length: 9 }, (_, i) => y(curve(scoreAt(cx - w / 2 - 3 + ((w + 6) * i) / 8))));
      const top = Math.min(...ys) - 2; const bottom = Math.max(...ys) + 2;
      const hits = box => box[0] < bottom && top < box[1];
      return hits([by - 8 - 0.95 * fs, by - 8 + 0.3 * fs]) && !hits([by + 6 + 0.05 * fs, by + fs + 6 + 0.3 * fs]);
    };
    return <>
      <Label x={2} y={fs}>probability</Label>
      <line className="cal-guide" x1={left} x2={right} y1={laneOne} y2={laneOne} />
      <line className="cal-guide" x1={left} x2={right} y1={laneZero} y2={laneZero} />
      {curve && <polyline fill="none" stroke={ink.violet} strokeWidth="2.2" strokeDasharray="7 4"
        points={Array.from({ length: 41 }, (_, i) => low - pad + ((high - low + 2 * pad) * i) / 40).map(s => `${x(s).toFixed(1)},${y(curve(s)).toFixed(1)}`).join(' ')} />}
      {blocks.map((block, index) => {
        const x1 = x(knots[block.start] - half); const x2 = x(knots[block.end] + half);
        const by = y(block.mean);
        const text = asFraction(block.mean);
        const lit = highlight !== null && (index === highlight || index === highlight + 1);
        return <g key={`${block.start}-${block.end}`}>
          <line stroke={lit ? ink.focus : ink.light} strokeWidth="4.5" x1={x1} x2={x2} y1={by} y2={by} />
          <Label x={(x1 + x2) / 2} y={labelBelow(block, x1, x2, by, text) ? by + fs + 6 : by - 8} anchor="middle" fill={lit ? ink.focus : ink.light}>{text}</Label>
        </g>;
      })}
      {scores.map((score, index) => {
        const key = `${score}|${labels[index]}`;
        const seen = counts.get(key) ?? 0; counts.set(key, seen + 1);
        const cx = x(score) + (seen ? (seen % 2 ? 1 : -1) * 6 * Math.ceil(seen / 2) : 0);
        const positive = labels[index] === 1;
        return <circle key={index} cx={cx} cy={positive ? laneOne : laneZero} r="5"
          fill={positive ? ink.blue : ink.ground} stroke={positive ? ink.ground : ink.rose} strokeWidth="2" />;
      })}
      <YAxis x={left} y={y} ticks={[0, 0.5, 1]} fs={fs} format={value => asFraction(value)} />
      <XAxis x={x} y={axisY} ticks={knots} fs={fs} width={W} format={value => round(value)} from={left} to={right} />
      <Label x={right} y={axisY + 2.3 * fs + 12} anchor="end">raw score</Label>
    </>;
  }}</Canvas>;
}

export function MonotoneLab() {
  const [dataset, setDataset] = useState('six');
  const [step, setStep] = useState(0);
  const data = pavDatasets[dataset];
  const trace = pavStages(data.scores, data.labels);
  const blocks = trace.stages[step];
  const next = step < trace.merges.length ? trace.merges[step] : null;
  const done = step === trace.merges.length;
  const blockText = block => `${round(trace.knots[block.start])}${block.end > block.start ? ` to ${round(trace.knots[block.end])}` : ''}: ${block.total} of ${block.weight} → ${asFraction(block.mean)}`;
  return <Investigation id="pav-steps" kicker="Investigation" title="Step the pool-adjacent-violators merges">
    <Key items={[
      { name: 'label 1 (top lane)', colour: ink.blue, line: false, mark: 'dot' },
      { name: 'label 0 (bottom lane)', colour: ink.rose, line: false, mark: 'ring' },
      { name: 'block at its pooled probability', colour: ink.light },
      { name: 'next violating pair', colour: ink.focus },
    ]} />
    <PavDrawing scores={data.scores} labels={data.labels} knots={trace.knots} blocks={blocks} highlight={next ? next.index : null}
      label={`${data.name}. Stage ${step} of ${trace.merges.length}. Blocks: ${blocks.map(blockText).join('; ')}.${next ? ` Next violation: the block at ${asFraction(next.left.mean)} is above its right neighbour at ${asFraction(next.right.mean)}.` : ' No violation remains.'}`} />
    <div className="cal-controls">
      <SelectField label="Observations" value={dataset} onChange={value => { setDataset(value); setStep(0); }}
        options={Object.entries(pavDatasets).map(([key, entry]) => [key, entry.name])} />
      <div className="cal-buttons">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" disabled={done} onClick={() => setStep(step + 1)}>Merge the next violation</button>
        <button type="button" disabled={step === 0} onClick={() => setStep(0)}>Reset</button>
      </div>
    </div>
    <p className="cal-readout" aria-live="polite">Merge {step} of {trace.merges.length}. Blocks, as score range:
      positives of count → probability: {blocks.map(blockText).join('; ')}.{' '}
      {next
        ? `The leftmost violation is ${asFraction(next.left.mean)} followed by ${asFraction(next.right.mean)}; merging gives (${next.left.total} + ${next.right.total}) / (${next.left.weight} + ${next.right.weight}) = ${asFraction(next.merged.mean)}.`
        : 'Every block is at or below its right neighbour, so this is the monotone fit.'}</p>
  </Investigation>;
}

/* ============================================================ §5 · the unseen card's rank */

const rankScores = [...fixtures.calibrationScores].sort((a, b) => a - b);

export function RankLab() {
  const [alpha, setAlpha] = useState(fixtures.defaultAlpha);
  const [slot, setSlot] = useState(5);
  const n = rankScores.length;
  const k = conformalRank(n, alpha);
  const threshold = conformalThreshold(rankScores, alpha);
  const bounds = [0, ...rankScores, 1];
  const slotValue = index => (bounds[index - 1] + bounds[index]) / 2;
  const covered = slot <= k;
  const describe = `Nine calibration scores on an axis from 0 to 1 and the ten places, numbered 1 to 10, where an unseen tenth score can fall. With alpha ${short(alpha, 2)}, k = ${k}: ${threshold.finite ? `q is the ${k}th score, ${short(threshold.q, 2)}; places 1 to ${k} are at or below q` : 'k is beyond the nine scores, so q is infinite and every place is covered'}. The unseen score is in place ${slot}, ${covered ? 'covered' : 'not covered'}.`;
  return <Investigation id="rank-slots" kicker="Investigation" title="Move the unseen score through its ten places">
    <Key items={[
      { name: 'calibration score', colour: ink.violet, line: false, mark: 'dot' },
      { name: 'place covered (rank ≤ k)', colour: ink.blue, line: false, mark: 'square' },
      { name: 'place not covered', colour: ink.rose, line: false, mark: 'ring' },
      { name: 'unseen score', colour: ink.focus, line: false, mark: 'ring' },
    ]} />
    <Canvas label={describe} maxWidth={680} height={(W, fs) => 9.6 * fs + 40}>{({ width: W, fs }) => {
      const left = 10; const right = W - 14;
      const x = linear([0, 1], [left, right]);
      const railY = 3.2 * fs + 10;
      const slotY = railY + 2.4 * fs + 10;
      const axisY = slotY + 2 * fs + 10;
      const qText = threshold.finite ? `q = ${short(threshold.q, 2)}, the ${k}th score` : `k = ${k} > ${n}: q = ∞`;
      const qx = threshold.finite ? x(threshold.q) : right;
      const scoreLabels = clusterLabels(rankScores.map((score, index) => ({ x: x(score), text: String(index + 1) })), fs, 3);
      const slotLabels = clusterLabels(bounds.slice(1).map((_b, index) => ({ x: x(slotValue(index + 1)), text: String(index + 1) })), fs, 3);
      return <>
        <Label x={left} y={fs}>ranks 1–{n} and the unseen score</Label>
        <Label x={clampX(qx, textWidth(qText, fs), W, threshold.finite ? 'middle' : 'end')} y={2.2 * fs + 4} anchor={threshold.finite ? 'middle' : 'end'} fill={ink.light}>{qText}</Label>
        <line className="cal-guide" x1={left} x2={right} y1={railY} y2={railY} />
        {threshold.finite && <line stroke={ink.light} strokeWidth="2" x1={qx} x2={qx} y1={railY - 0.6 * fs} y2={railY + 9} />}
        {threshold.finite && <line stroke={ink.light} strokeWidth="2" x1={qx} x2={qx} y1={slotY - 9} y2={slotY + 9} />}
        {rankScores.map((score, index) => <circle key={index} cx={x(score)} cy={railY} r="5" fill={ink.violet} stroke={ink.ground} strokeWidth="1.5" />)}
        <circle cx={x(slotValue(slot))} cy={railY} r="7" fill="none" stroke={ink.focus} strokeWidth="3" />
        {scoreLabels.map(cluster => <Label key={`s${cluster.text}`} x={clampX(cluster.x, textWidth(cluster.text, fs), W)} y={railY + fs + 8} anchor="middle" fill={ink.violet}>{cluster.text}</Label>)}
        <line className="cal-guide" x1={left} x2={right} y1={slotY} y2={slotY} />
        {bounds.slice(1).map((_b, index) => {
          const place = index + 1;
          const inside = place <= k;
          return <rect key={place} x={x(slotValue(place)) - 5} y={slotY - 5} width="10" height="10" rx="2"
            fill={inside ? ink.blue : ink.ground} stroke={place === slot ? ink.focus : inside ? ink.blue : ink.rose} strokeWidth={place === slot ? 3 : 1.6} />;
        })}
        {slotLabels.map(cluster => <Label key={`p${cluster.text}`} x={clampX(cluster.x, textWidth(cluster.text, fs), W)} y={slotY + fs + 8} anchor="middle">{cluster.text}</Label>)}
        <XAxis x={x} y={axisY} ticks={[0, 0.25, 0.5, 0.75, 1]} fs={fs} width={W} from={left} to={right} />
      </>;
    }}</Canvas>
    <div className="cal-controls">
      <NumberSlider label="α (target coverage 1 − α)" value={alpha} min={0.05} max={0.5} step={0.05} decimals={2} onChange={setAlpha} />
      <NumberSlider label="Unseen score's place" value={slot} min={1} max={n + 1} step={1} decimals={0} onChange={setSlot} />
    </div>
    <p className="cal-readout" aria-live="polite">k = ⌈({n} + 1)(1 − {short(alpha, 2)})⌉ = {k}.{' '}
      {threshold.finite
        ? `The threshold is the ${k}th smallest score, q = ${short(threshold.q, 2)}. Places 1 to ${k} of ${n + 1} lie at or below q, so an unseen score equally likely to take any place is covered with probability ${k}/${n + 1} = ${short(k / (n + 1), 2)}, at least ${short(1 - alpha, 2)}.`
        : `That is beyond the ${n} scores, so q is infinite and all ${n + 1} places are covered: every candidate answer is included.`}{' '}
      The unseen score is in place {slot}: {covered ? 'covered' : 'not covered'}.</p>
  </Investigation>;
}

/* ============================================================ §6 · a local scale becomes a width */

const normalizedScores = fixtures.residuals.map((residual, index) => residual / fixtures.localScales[index]);

/** Height of the highest stack of equal values, in dots above the rail. */
const stackLevels = values => Math.max(0, ...[...new Map(values.map(value => [value, values.filter(other => other === value).length])).values()].map(count => count - 1));
const railHeight = (fs, values) => 3.9 * fs + 42 + 9 * stackLevels(values);

/** Calibration scores on one rail, equal values stacked upward so every score
 * stays visible, with the k-th smallest marked as q. Laid out from `top`. */
function StackedRail({ values, q, k, x, top, colour, fs, W, title, ticks, left, right }) {
  const seen = new Map();
  const levels = stackLevels(values);
  const qText = `q = ${round(q, 3)}, rank ${k}`;
  const y = top + 2.6 * fs + 14 + 9 * levels;
  return <g>
    <Label x={left} y={top + fs} fill={colour}>{title}</Label>
    <Label x={clampX(x(q), textWidth(qText, fs), W)} y={top + 2.3 * fs + 4} anchor="middle" fill={ink.light}>{qText}</Label>
    <line className="cal-guide" x1={left} x2={right} y1={y} y2={y} />
    <line stroke={ink.light} strokeWidth="2" x1={x(q)} x2={x(q)} y1={y - 9 * levels - 7} y2={y + 7} />
    {[...values].sort((first, second) => first - second).map((value, index) => {
      const level = seen.get(value) ?? 0; seen.set(value, level + 1);
      return <circle key={index} cx={x(value)} cy={y - level * 9} r="4" fill={index < k ? colour : ink.ground} stroke={colour} strokeWidth="1.6" />;
    })}
    <XAxis x={x} y={y + 10} ticks={ticks} fs={fs} width={W} format={value => round(value)} from={left} to={right} />
  </g>;
}

export function IntervalLab() {
  const [scale, setScale] = useState(fixtures.queries[1].localScale);
  const absolute = conformalThreshold(fixtures.residuals, fixtures.intervalAlpha);
  const normalized = conformalThreshold(normalizedScores, fixtures.intervalAlpha);
  const queries = [
    { ...fixtures.queries[0] },
    { ...fixtures.queries[1], localScale: scale },
  ].map(query => ({
    ...query,
    absolute: [query.centre - absolute.q, query.centre + absolute.q],
    normalized: [query.centre - normalized.q * query.localScale, query.centre + normalized.q * query.localScale],
  }));
  const describe = `Absolute residuals ${fixtures.residuals.map(v => round(v)).join(', ')} with q = ${round(absolute.q)}; normalised residuals ${normalizedScores.map(v => round(v, 3)).join(', ')} with q = ${round(normalized.q)}. ${queries.map(query => `${query.name}, prediction ${query.centre}, local scale ${round(query.localScale, 2)}: absolute interval [${round(query.absolute[0], 3)}, ${round(query.absolute[1], 3)}], normalised interval [${round(query.normalized[0], 3)}, ${round(query.normalized[1], 3)}]`).join('; ')}.`;
  return <Investigation id="local-scale" kicker="Investigation" title="Change the hard case's local scale">
    <Key items={[
      { name: 'absolute-residual interval', colour: ink.neutral, dash: '6 4' },
      { name: 'scale-normalised interval', colour: ink.blue },
      { name: 'point prediction', colour: ink.light, line: false, mark: 'dot' },
    ]} />
    <Canvas label={describe} maxWidth={680} height={(W, fs) => railHeight(fs, fixtures.residuals) + railHeight(fs, normalizedScores) + 2 * (3.4 * fs + 18) + 2.9 * fs + 20}>{({ width: W, fs }) => {
      const left = 10; const right = W - 14;
      const xa = linear([0, 8.5], [left, right]);
      const xn = linear([0, 2.75], [left, right]);
      const xr = linear([0, 32], [left, right]);
      const secondTop = railHeight(fs, fixtures.residuals);
      const queryTop = secondTop + railHeight(fs, normalizedScores);
      const laneH = 3.4 * fs + 18;
      const axisY = queryTop + 2 * laneH + 4;
      return <>
        <StackedRail values={fixtures.residuals} q={absolute.q} k={absolute.k} x={xa} top={0} colour={ink.violet} fs={fs} W={W}
          title="absolute |y − m|, in units" ticks={[0, 2, 4, 6, 8]} left={left} right={right} />
        <StackedRail values={normalizedScores} q={normalized.q} k={normalized.k} x={xn} top={secondTop} colour={ink.cyan} fs={fs} W={W}
          title="normalised |y − m| / u, no units" ticks={[0, 0.5, 1, 1.5, 2, 2.5]} left={left} right={right} />
        {queries.map((query, index) => {
          const top = queryTop + index * laneH;
          const absY = top + 1.6 * fs + 6;
          const normY = absY + 1.2 * fs + 4;
          const title = `${query.name}: m = ${query.centre}, u = ${round(query.localScale, 2)}`;
          return <g key={query.name}>
            <Label x={left} y={top + fs}>{title}</Label>
            <line stroke={ink.neutral} strokeWidth="3" strokeDasharray="6 4" x1={xr(query.absolute[0])} x2={xr(query.absolute[1])} y1={absY} y2={absY} />
            <line stroke={ink.blue} strokeWidth="4" x1={xr(query.normalized[0])} x2={xr(query.normalized[1])} y1={normY} y2={normY} />
            {[query.normalized[0], query.normalized[1]].map(end => <line key={end} stroke={ink.blue} strokeWidth="2" x1={xr(end)} x2={xr(end)} y1={normY - 6} y2={normY + 6} />)}
            <circle cx={xr(query.centre)} cy={(absY + normY) / 2} r="5" fill={ink.light} stroke={ink.ground} strokeWidth="1.5" />
          </g>;
        })}
        <XAxis x={xr} y={axisY} ticks={[0, 8, 16, 24, 32]} fs={fs} width={W} format={value => round(value)} from={left} to={right} />
        <Label x={right} y={axisY + 2.3 * fs + 12} anchor="end">response, in units</Label>
      </>;
    }}</Canvas>
    <div className="cal-controls">
      <NumberSlider label="Hard case's local scale u" value={scale} min={0.5} max={5} step={0.25} decimals={2} onChange={setScale} />
    </div>
    <p className="cal-readout" aria-live="polite">Both thresholds come from the same nine calibration pairs and do
      not move: q = {round(absolute.q)} units for the absolute score, q = {round(normalized.q)} for the normalised
      one. The hard case's normalised interval is {queries[1].centre} ± {round(normalized.q)} × {round(scale, 2)} =
      [{round(queries[1].normalized[0], 3)}, {round(queries[1].normalized[1], 3)}], width{' '}
      {round(queries[1].normalized[1] - queries[1].normalized[0], 3)}; its absolute interval stays
      [{round(queries[1].absolute[0], 3)}, {round(queries[1].absolute[1], 3)}] whatever u is. The easy case keeps
      [{round(queries[0].normalized[0], 3)}, {round(queries[0].normalized[1], 3)}] against an absolute
      [{round(queries[0].absolute[0], 3)}, {round(queries[0].absolute[1], 3)}].</p>
  </Investigation>;
}

/* ============================================================ §3 · temperature and a threshold */

const classColours = [ink.blue, ink.violet, ink.cyan];
const classNames = ['A', 'B', 'C'];

export function TemperatureLab() {
  const [threshold, setThreshold] = useState(0.7);
  const rows = fixtures.temperatures.map(temperature => {
    const probabilities = softmaxAt(fixtures.temperatureLogits, temperature);
    return { temperature, probabilities, clears: probabilities[0] >= threshold };
  });
  const describe = `Logits ${fixtures.temperatureLogits.join(', ')} under temperatures ${fixtures.temperatures.join(', ')}: ${rows.map(row => `T = ${row.temperature}: ${row.probabilities.map((p, i) => `${classNames[i]} ${short(p, 3)}`).join(', ')}`).join('; ')}. A threshold of ${short(threshold, 2)} on A's probability is marked on every bar.`;
  return <Investigation id="temperature-threshold" kicker="Investigation" title="Move a decision threshold across four temperatures">
    <Key items={classNames.map((name, index) => ({ name: `class ${name}`, colour: classColours[index], line: false, mark: 'block' }))
      .concat([{ name: 'threshold on A', colour: ink.light }])} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => rows.length * (3.2 * fs + 12) + 2.6 * fs + 14}>{({ width: W, fs }) => {
      const left = 4; const right = W - 10;
      const x = linear([0, 1], [left, right]);
      const tx = x(threshold);
      const axisY = rows.length * (3.2 * fs + 12) + 2;
      return <>
        {rows.map((row, index) => {
          const top = index * (3.2 * fs + 12);
          const barY = top + 1.5 * fs;
          let cursor = 0;
          return <g key={row.temperature}>
            <Label x={left} y={top + fs} fill={ink.light}>T = {round(row.temperature)}: {row.probabilities.map((p, i) => `${classNames[i]} ${short(p, 3)}`).join('  ')}</Label>
            {row.probabilities.map((p, i) => {
              const x1 = x(cursor); cursor += p;
              return <rect key={i} x={x1} y={barY} width={Math.max(0, x(cursor) - x1)} height={1.2 * fs} fill={classColours[i]} stroke={ink.ground} strokeWidth="1" />;
            })}
            <line stroke={ink.ground} strokeWidth="5" x1={tx} x2={tx} y1={barY - 4} y2={barY + 1.2 * fs + 4} />
            <line stroke={ink.light} strokeWidth="2" x1={tx} x2={tx} y1={barY - 4} y2={barY + 1.2 * fs + 4} />
          </g>;
        })}
        <XAxis x={x} y={axisY} ticks={[0, 0.25, 0.5, 0.75, 1]} fs={fs} width={W} from={left} to={right} />
        <Label x={right} y={axisY + 2.3 * fs + 10} anchor="end">cumulative probability</Label>
      </>;
    }}</Canvas>
    <div className="cal-controls">
      <NumberSlider label="Threshold on A's probability" value={threshold} min={0.5} max={0.95} step={0.05} decimals={2} onChange={setThreshold} />
    </div>
    <p className="cal-readout" aria-live="polite">A is the largest probability at every temperature. A reaches{' '}
      {short(threshold, 2)} at {rows.filter(row => row.clears).map(row => `T = ${round(row.temperature)}`).join(', ') || 'no temperature'}
      {rows.some(row => !row.clears) ? ` and falls short at ${rows.filter(row => !row.clears).map(row => `T = ${round(row.temperature)}`).join(', ')}` : ''}.</p>
  </Investigation>;
}

/* ============================================================ §9 · adaptive sets */

export function ApsLab() {
  const [cutoff, setCutoff] = useState(0.8);
  const sets = apsSets(fixtures.apsProbabilities, cutoff);
  const names = index => classNames[index];
  const list = mask => `{${mask.map((keep, index) => (keep ? names(index) : null)).filter(Boolean).join(', ')}}`;
  const describe = `Classes sorted by probability: ${sets.steps.map(step => `${names(step.classIndex)} ${short(step.probability, 2)}, cumulative ${short(step.cumulative, 2)}`).join('; ')}. Cutoff ${short(cutoff, 2)}: direct set ${list(sets.direct)}, boundary-expanded set ${list(sets.expanded)}.`;
  return <Investigation id="aps-cutoff" kicker="Investigation" title="Move the cutoff on the cumulative score">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => 7.4 * fs + 38}>{({ width: W, fs }) => {
      const left = 4; const right = W - 10;
      const x = linear([0, 1], [left, right]);
      const barY = 2.4 * fs + 6;
      const barH = 1.4 * fs;
      const cx = x(cutoff);
      const axisY = barY + barH + 2 * fs + 12;
      let start = 0;
      return <>
        {sets.steps.map(step => {
          const x1 = x(start); start = step.cumulative;
          const x2 = x(step.cumulative);
          const inDirect = sets.direct[step.classIndex];
          const inExpanded = sets.expanded[step.classIndex];
          const cumulativeText = short(step.cumulative, 2);
          return <g key={step.classIndex}>
            <rect x={x1} y={barY} width={x2 - x1} height={barH} fill={inDirect ? classColours[step.classIndex] : ink.ground}
              stroke={classColours[step.classIndex]} strokeWidth="2" strokeDasharray={inDirect ? undefined : inExpanded ? '6 3' : '2 3'} />
            <Label x={(x1 + x2) / 2} y={barY + barH + fs + 6} anchor="middle" fill={classColours[step.classIndex]}>{names(step.classIndex)} {short(step.probability, 2)}</Label>
            <Label x={clampX(x2, textWidth(cumulativeText, fs), W, step.cumulative === 1 ? 'end' : 'middle')} y={barY - 0.5 * fs} anchor={step.cumulative === 1 ? 'end' : 'middle'}>{cumulativeText}</Label>
          </g>;
        })}
        <line stroke={ink.ground} strokeWidth="5" x1={cx} x2={cx} y1={barY - 4} y2={barY + barH + 4} />
        <line stroke={ink.focus} strokeWidth="2.4" x1={cx} x2={cx} y1={barY - 4} y2={barY + barH + 4} />
        <Label x={left} y={fs} fill={ink.focus}>cutoff {short(cutoff, 2)}</Label>
        <XAxis x={x} y={axisY} ticks={[0, 0.5, 1]} fs={fs} width={W} from={left} to={right} />
      </>;
    }}</Canvas>
    <div className="cal-controls">
      <NumberSlider label="Cutoff on the cumulative score" value={cutoff} min={0.3} max={1} step={0.05} decimals={2} onChange={setCutoff} />
    </div>
    <p className="cal-readout" aria-live="polite">Cumulative scores: {sets.steps.map(step => `${names(step.classIndex)} ${short(step.cumulative, 2)}`).join(', ')}.
      The direct set keeps every class whose cumulative score is at or below {short(cutoff, 2)}: {list(sets.direct)}
      {sets.directSize === 0 ? ', which is empty' : ''}. The boundary-expanded variant also keeps the first class
      that crosses the cutoff: {list(sets.expanded)}.</p>
  </Investigation>;
}
