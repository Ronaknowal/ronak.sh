import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Axes, Canvas, Choice, Hatch, Key, Label, LabelMark, NumberSlider, asInput, axisFoot, axisHead, axisScale,
  clampX, fixed, ink, polyline, round, textWidth,
} from './PacShared.jsx';
import {
  finiteClassFailureBound, finiteWorldProbability, finiteWorldRun, fixtures, intervalExperiment, requestVerdict,
  twoStripBound,
} from '../../data/pac-models.js';

const short = value => (Number.isInteger(value) ? String(value) : asInput(value).replace(/^0\./, '.').replace(/^−0\./, '−.'));

/* ============================================================ §3 · four-input world */

const WORLD_TARGET = fixtures.finiteWorld.target;
const WORLD_EPSILON = fixtures.finiteWorld.epsilon;
const WORLD_START = { sample: fixtures.finiteWorld.sample, stream: 0, cursor: 0 };
const MAX_DRAWS = 24;

/** The k-th draw of stream s: a reproducible uniform choice among the four inputs. */
function drawInput(stream, k) {
  let state = (Math.imul(stream + 1, 0x9e3779b1) + Math.imul(k + 1, 0x85ebca6b)) >>> 0;
  state = Math.imul(state ^ (state >>> 16), 0x7feb352d) >>> 0;
  state = Math.imul(state ^ (state >>> 15), 0x846ca68b) >>> 0;
  state = (state ^ (state >>> 16)) >>> 0;
  return state % 4;
}

function worldLayout(W, fs) {
  const gutter = textWidth('target', fs) + 14;
  const cell = Math.max(2.2 * fs, Math.min(4.2 * fs, (W - gutter - 4) / 4));
  const gap = 0.5 * fs;
  const head = fs + 8;
  const rowY = index => head + index * (cell * 0.8 + gap);
  return { gutter, cell, cellH: cell * 0.8, gap, head, rowY, height: head + 3 * (cell * 0.8 + gap) + 1.1 * fs + 2.4 * fs };
}

export function FiniteWorldLab() {
  const [state, setState] = useState(WORLD_START);
  const run = finiteWorldRun({ target: WORLD_TARGET, sample: state.sample, epsilon: WORLD_EPSILON });
  const counts = [0, 1, 2, 3].map(input => state.sample.filter(value => value === input).length);
  const draw = () => setState(current => (current.sample.length >= MAX_DRAWS ? current : {
    ...current, sample: [...current.sample, drawInput(current.stream, current.cursor)], cursor: current.cursor + 1,
  }));
  const fresh = () => setState(current => ({ sample: [], stream: current.stream + 1, cursor: 0 }));
  const describe = `Four equally likely inputs 0 to 3 with target labels ${WORLD_TARGET.join('')}. Times each input has been observed: `
    + `${counts.join(', ')}. The returned rule is ${run.ruleText}; it is wrong at ${run.wrong.length ? `input${run.wrong.length === 1 ? '' : 's'} ${run.wrong.join(', ')}` : 'no input'}, `
    + `drawn with rose cells. The risk bar below has one quarter per input: ${run.wrong.length}/4 against the amber ε = ${asInput(WORLD_EPSILON)}.`;
  return <Investigation id="finite-world" kicker="Investigation" title="Which observations remove the uncertainty?">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => worldLayout(W, fs).height}>{({ width: W, fs }) => {
      const L = worldLayout(W, fs);
      const x = index => L.gutter + index * L.cell;
      const rows = [
        { name: 'target', cells: WORLD_TARGET.map(bit => ({ text: String(bit), fill: bit ? ink.blueFill : ink.cell, stroke: ink.axis })) },
        { name: 'seen', cells: counts.map(count => ({ text: count ? `${count}×` : '—', fill: ink.cell, stroke: count ? ink.amber : ink.grid, width: count ? 2.6 : 1, colour: count ? ink.amber : ink.muted })) },
        { name: 'rule', cells: run.rule.map((bit, index) => {
          const wrong = run.wrong.includes(index);
          return { text: String(bit), fill: wrong ? ink.roseFill : ink.violetFill, stroke: wrong ? ink.rose : ink.violet, width: wrong ? 2.2 : 1.2, colour: wrong ? ink.rose : ink.text };
        }) },
      ];
      const barY = L.rowY(3) + 0.2 * fs;
      const barH = 1.1 * fs;
      const over = run.risk > WORLD_EPSILON;
      return <>
        {[0, 1, 2, 3].map(index => <Label key={index} x={x(index) + L.cell / 2} y={fs} anchor="middle">{index}</Label>)}
        <Label x={2} y={fs} fill={ink.text}>input</Label>
        {rows.map((row, rowIndex) => <g key={row.name}>
          <Label x={2} y={L.rowY(rowIndex) + L.cellH / 2 + 0.35 * fs} fill={ink.text}>{row.name}</Label>
          {row.cells.map((cell, index) => <g key={index}>
            <rect x={x(index) + 2} y={L.rowY(rowIndex)} width={L.cell - 4} height={L.cellH} fill={cell.fill} stroke={cell.stroke} strokeWidth={cell.width || 1} />
            <Label x={x(index) + L.cell / 2} y={L.rowY(rowIndex) + L.cellH / 2 + 0.35 * fs} anchor="middle" fill={cell.colour || ink.text}>{cell.text}</Label>
          </g>)}
        </g>)}
        <Label x={2} y={barY + barH / 2 + 0.35 * fs} fill={ink.text}>risk</Label>
        <rect x={x(0) + 2} y={barY} width={4 * L.cell - 4} height={barH} fill={ink.cell} stroke={ink.grid} />
        {run.wrong.length > 0 && <rect x={x(0) + 2} y={barY} width={run.wrong.length * L.cell - 4} height={barH} fill={over ? ink.rose : ink.blue} />}
        <line x1={x(0) + 2 + WORLD_EPSILON * (4 * L.cell - 4)} x2={x(0) + 2 + WORLD_EPSILON * (4 * L.cell - 4)} y1={barY - 4} y2={barY + barH + 4}
          stroke={ink.amber} strokeWidth="2.4" strokeDasharray="4 3" />
        <Label x={clampX(x(0) + 2 + WORLD_EPSILON * (4 * L.cell - 4), textWidth('ε = .25', fs), W)} y={barY + barH + 1.4 * fs} anchor="middle" fill={ink.amber}>ε = .25</Label>
        <Label x={x(4) - 2} y={barY + barH + 1.4 * fs} anchor="end" fill={over ? ink.rose : ink.blue}>{run.wrong.length}/4</Label>
      </>;
    }}</Canvas>
    <div className="pac-controls">
      <button type="button" onClick={draw} disabled={state.sample.length >= MAX_DRAWS}>Draw one observation</button>
      <button type="button" onClick={fresh}>Start another sample</button>
      <button type="button" onClick={() => setState(WORLD_START)}>Reset</button>
    </div>
    <p className="pac-readout" aria-live="polite">
      Draws so far: {state.sample.length ? state.sample.join(', ') : 'none'}.
      {' '}{run.unseen.length ? `Never seen: ${run.unseen.join(', ')}, predicted 0 by default. ` : 'Every input has been seen. '}
      The returned rule {run.ruleText} is wrong at {run.wrong.length ? `input${run.wrong.length === 1 ? '' : 's'} ${run.wrong.join(', ')}` : 'no input'},
      so its population risk is {run.wrong.length}/4, which {run.meetsTarget ? 'meets' : 'misses'} ε = .25.
      Its training error is 0 either way.
      {state.sample.length >= MAX_DRAWS ? ' This world takes at most 24 draws; start a new sample to continue.' : ''}
    </p>
  </Investigation>;
}

/* ========================================== §3 · the exact failure probability */

const sup = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const power10 = exponent => (exponent === 0 ? '1' : exponent === 1 ? '10' : `10${[...String(exponent)].map(character => sup[character]).join('')}`);

export function FailureProbabilityLab() {
  const [n, setN] = useState(4);
  const exact = finiteWorldProbability({ target: WORLD_TARGET, n, epsilon: WORLD_EPSILON });
  const bound = finiteClassFailureBound(16, n, WORLD_EPSILON);
  const ns = Array.from({ length: MAX_DRAWS + 1 }, (_unused, index) => index);
  const exactAt = m => 0.5 ** m;
  const boundAt = m => finiteClassFailureBound(16, m, WORLD_EPSILON).raw;
  const describe = `Two curves against n from 0 to 24 on a logarithmic vertical axis. Blue dots: the exact failure probability (1/2)ⁿ of this learner in this world. `
    + `Dashed peach: the generic bound 16·exp(−n/4), which stays above the dotted line at 1 until n = 12. The amber line marks n = ${n}: exact ${exact.failureExact}, bound ${fixed(bound.raw, 6)}.`;
  return <Investigation id="failure-probability" kicker="Investigation" title="How fast does the failure probability fall?">
    <Key items={[
      { name: 'exact failure probability', colour: ink.blue, mark: 'dot' },
      { name: 'finite-class bound 16·exp(−nε), raw', colour: ink.peach, dash: '6 4' },
      { name: 'probability 1', colour: ink.muted, dash: '2 3' },
    ]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => axisHead(fs) + Math.max(170, Math.min(250, 0.5 * W)) + axisFoot(fs)}>{({ width: W, fs }) => {
      const box = { left: textWidth('10⁻⁸', fs) + 12, right: W - 10, top: axisHead(fs), bottom: axisHead(fs) + Math.max(170, Math.min(250, 0.5 * W)) };
      const sx = axisScale([0, MAX_DRAWS], [box.left + 6, box.right - 6]);
      const sy = axisScale([1e-8, 100], [box.bottom, box.top], true);
      return <>
        <line x1={box.left} x2={box.right} y1={sy(1)} y2={sy(1)} stroke={ink.muted} strokeDasharray="2 3" />
        <polyline fill="none" stroke={ink.peach} strokeWidth="2.2" strokeDasharray="6 4" points={polyline(ns.map(m => [sx(m), sy(boundAt(m))]))} />
        <polyline fill="none" stroke={ink.blue} strokeWidth="1.6" points={polyline(ns.map(m => [sx(m), sy(exactAt(m))]))} />
        {ns.map(m => <circle key={m} cx={sx(m)} cy={sy(exactAt(m))} r="3" fill={ink.blue} />)}
        <line x1={sx(n)} x2={sx(n)} y1={box.top} y2={box.bottom} stroke={ink.amber} strokeWidth="2" />
        <circle cx={sx(n)} cy={sy(exactAt(n))} r="6" fill="none" stroke={ink.amber} strokeWidth="2" />
        <Axes box={box} sx={sx} sy={sy} xTicks={[0, 4, 8, 12, 16, 20, 24]} yTicks={[1e-8, 1e-6, 1e-4, 1e-2, 1, 100]} fs={fs} width={W}
          formatX={value => String(value)} formatY={value => power10(Math.round(Math.log10(value)))}
          xTitle="n independent draws" yTitle="probability (log scale)" />
      </>;
    }}</Canvas>
    <div className="pac-controls">
      <NumberSlider label="n, independent draws" value={n} min={0} max={MAX_DRAWS} step={1} decimals={0} onChange={setN} />
      <button type="button" onClick={() => setN(4)}>Reset</button>
    </div>
    <p className="pac-readout" aria-live="polite">
      At n = {n} the exact probability that this learner ends above ε = .25 is {exact.failureExact}
      {n ? ` = ${round(exact.failure, 9)}` : ''}. The bound 16e<sup>{n ? `−${asInput(0.25 * n)}` : '0'}</sup> is {fixed(bound.raw, 6)}
      {bound.vacuous
        ? ', above 1, so after clipping it says only “at most 1”: a valid statement that restricts nothing.'
        : `, below 1 and a real restriction, yet about ${Math.round(bound.raw / exact.failure).toLocaleString('en-US')} times the exact value: a bound that holds for every target and every consistent learner must be loose for this one.`}
    </p>
  </Investigation>;
}

/* ============================================================ §5 · witness or obstruction */

const LABELLINGS = Array.from({ length: 8 }, (_unused, code) => [0, 1, 2].map(index => (code >> (2 - index)) & 1));
const B_PLACES = [['middle', '.5, middle', 0.5], ['left', '.1, left of A', 0.1], ['right', '.9, right of C', 0.9]];

function witnessState(bits, family, bx) {
  const points = [{ id: 'A', x: 0.2, label: bits[0] }, { id: 'B', x: bx, label: bits[1] }, { id: 'C', x: 0.8, label: bits[2] }];
  return { points, verdict: requestVerdict({ points, family }) };
}

export function WitnessLab() {
  const [code, setCode] = useState('101');
  const [family, setFamily] = useState('interval');
  const [place, setPlace] = useState('middle');
  const bits = [...code].map(Number);
  const bx = B_PLACES.find(entry => entry[0] === place)[2];
  const { points, verdict } = witnessState(bits, family, bx);
  const realizable = LABELLINGS.filter(labels => witnessState(labels, family, bx).verdict.feasible).length;
  const byId = Object.fromEntries(points.map(point => [point.id, point]));
  const witnessText = !verdict.feasible
    ? (family === 'interval' ? 'no interval' : 'no threshold')
    : verdict.witness.kind === 'threshold'
      ? (verdict.witness.empty ? 'a above every point' : `x ≥ ${short(verdict.witness.threshold)}`)
      : verdict.witness.empty ? 'empty region' : `[${short(verdict.witness.interval[0])}, ${short(verdict.witness.interval[1])}]`;
  const describe = `A line from 0 to 1 with A at .2, B at ${short(bx)} and C at .8, requested labels A ${bits[0]}, B ${bits[1]}, C ${bits[2]} `
    + `(filled blue circle for 1, open square for 0). Class: ${family === 'interval' ? 'one closed interval' : 'increasing threshold'}. `
    + (verdict.feasible ? `Witness drawn in violet: ${witnessText}.` : `No member produces it: the dashed rose bracket shows the region any member would have to cover, and the amber ring marks ${verdict.obstruction.negative}, the negative point inside it.`);
  return <Investigation id="witness" kicker="Investigation" title="Find a rule that produces the labels, or name the obstruction">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => 6.8 * fs + 10}>{({ width: W, fs }) => {
      const sx = axisScale([0, 1], [14, W - 14]);
      const laneY = 3.3 * fs;
      const bracketY = 2.1 * fs;
      let bracket = null;
      if (verdict.feasible && verdict.witness.kind === 'interval' && !verdict.witness.empty) {
        bracket = { from: sx(verdict.witness.interval[0]) - 8, to: sx(verdict.witness.interval[1]) + 8, colour: ink.violet, dash: undefined, open: false };
      } else if (verdict.feasible && verdict.witness.kind === 'threshold' && !verdict.witness.empty) {
        bracket = { from: sx(verdict.witness.threshold) - 8, to: sx(1), colour: ink.violet, dash: undefined, open: true };
      } else if (!verdict.feasible) {
        const ids = family === 'interval' ? [verdict.obstruction.betweenLeft, verdict.obstruction.betweenRight] : [verdict.obstruction.positive];
        const xs = ids.map(id => sx(byId[id].x));
        bracket = family === 'interval'
          ? { from: Math.min(...xs) - 8, to: Math.max(...xs) + 8, colour: ink.rose, dash: '5 3', open: false }
          : { from: xs[0] - 8, to: sx(1), colour: ink.rose, dash: '5 3', open: true };
      }
      const labelX = bracket ? (bracket.from + bracket.to) / 2 : W / 2;
      return <>
        <line x1={sx(0)} x2={sx(1)} y1={laneY} y2={laneY} stroke={ink.axis} strokeWidth="1.4" />
        <line x1={sx(0)} x2={sx(0)} y1={laneY - 5} y2={laneY + 5} stroke={ink.axis} />
        <line x1={sx(1)} x2={sx(1)} y1={laneY - 5} y2={laneY + 5} stroke={ink.axis} />
        {bracket && <g>
          {bracket.open && <rect x={bracket.from} y={bracketY} width={bracket.to - bracket.from} height={laneY - bracketY - 9} fill={verdict.feasible ? ink.violetFill : 'none'} opacity="0.7" />}
          <line x1={bracket.from} x2={bracket.to} y1={bracketY} y2={bracketY} stroke={bracket.colour} strokeWidth="2.4" strokeDasharray={bracket.dash} />
          <line x1={bracket.from} x2={bracket.from} y1={bracketY} y2={bracketY + 0.5 * fs} stroke={bracket.colour} strokeWidth="2.4" />
          {!bracket.open && <line x1={bracket.to} x2={bracket.to} y1={bracketY} y2={bracketY + 0.5 * fs} stroke={bracket.colour} strokeWidth="2.4" />}
        </g>}
        <Label x={clampX(labelX, textWidth(witnessText, fs), W)} y={fs} anchor="middle" fill={verdict.feasible ? ink.violet : ink.rose}>{witnessText}</Label>
        {!verdict.feasible && <circle cx={sx(byId[verdict.obstruction.negative].x)} cy={laneY} r={Math.max(6, 0.4 * fs) + 6} fill="none" stroke={ink.amber} strokeWidth="2.2" />}
        {points.map(point => <g key={point.id}>
          <LabelMark x={sx(point.x)} y={laneY} label={point.label} r={Math.max(6, 0.4 * fs)} />
          <Label x={clampX(sx(point.x), textWidth(`${point.id} ${short(point.x)}`, fs), W)} y={laneY + (point.id === 'B' && place !== 'middle' ? 3.1 : 1.9) * fs} anchor="middle" fill={ink.text}>{point.id} {short(point.x)}</Label>
        </g>)}
      </>;
    }}</Canvas>
    <div className="pac-controls">
      <Choice label="Labels of A, B, C" value={code} onChange={setCode}
        options={LABELLINGS.map(labels => [labels.join(''), labels.join(' ')])} />
      <Choice label="Class" value={family} onChange={setFamily}
        options={[['interval', 'one interval'], ['threshold', 'threshold x ≥ a']]} />
      <Choice label="Where B sits" value={place} onChange={setPlace}
        options={B_PLACES.map(([key, text]) => [key, text])} />
    </div>
    <p className="pac-readout" aria-live="polite">
      {verdict.explain} In coordinate order the request reads {verdict.pattern.join('')}.
      {' '}On these three points the class produces {realizable} of the 8 labellings, so it {realizable === 8 ? 'shatters' : 'does not shatter'} them.
    </p>
  </Investigation>;
}

/* ============================================================ §8 · the interval strip */

/* Coordinate labels use at most three rows; a crowded value left unlabelled is still listed in the readout. */
const MAX_LABEL_ROWS = 3;

function labelRows(points, sx, fs) {
  const unique = [...new Set(points)].sort((left, right) => left - right);
  const lastRight = [];
  return unique.map(value => {
    const text = short(value);
    const w = 1.2 * textWidth(text, fs);
    const left = sx(value) - w / 2;
    let row = lastRight.findIndex(right => left > right + 0.5 * fs);
    if (row === -1 && lastRight.length < MAX_LABEL_ROWS) { row = lastRight.length; lastRight.push(-Infinity); }
    if (row === -1) return null;
    lastRight[row] = left + w;
    return { value, text, row };
  }).filter(Boolean);
}

function stripLayout(W, fs, points) {
  const gutter = textWidth('target', fs) + 12;
  const sx = axisScale([0, 1], [gutter + 10, W - 14]);
  const labels = labelRows(points, sx, fs);
  const rowsUsed = Math.max(1, ...labels.map(label => label.row + 1));
  const obsY = rowsUsed * 1.45 * fs + 0.9 * fs;
  const band = 1.1 * fs;
  const lane = index => obsY + 1.2 * fs + index * 1.6 * fs;
  const axisY = lane(4) + 0.2 * fs;
  return { gutter, sx, labels, obsY, band, lane, axisY, height: axisY + fs + 16 };
}

export function StripLine({ experiment, next = null, label }) {
  const segments = experiment.segments;
  return <Canvas label={label} maxWidth={760} height={(W, fs) => stripLayout(W, fs, experiment.points).height}>{({ width: W, fs }) => {
    const L = stripLayout(W, fs, experiment.points);
    const { sx } = L;
    const bandRect = (from, to, index, fill, stroke, hatch) => <g key={`${index}-${from}`}>
      <rect x={sx(from)} y={L.lane(index)} width={Math.max(1, sx(to) - sx(from))} height={L.band} fill={fill} stroke={stroke} strokeWidth="1" />
      {hatch && <Hatch x={sx(from)} y={L.lane(index)} width={Math.max(1, sx(to) - sx(from))} height={L.band} colour={stroke} step={5} />}
    </g>;
    return <>
      {['target', 'strips', 'wrong', 'fit'].map((name, index) => <Label key={name} x={2} y={L.lane(index) + L.band / 2 + 0.35 * fs}
        fill={[ink.blue, ink.cyan, ink.rose, ink.violet][index]}>{name}</Label>)}
      <line x1={sx(0)} x2={sx(1)} y1={L.obsY} y2={L.obsY} stroke={ink.grid} />
      {bandRect(experiment.target[0], experiment.target[1], 0, ink.blueFill, ink.blue, false)}
      {experiment.strips.map(strip => bandRect(strip.from, strip.to, 1, ink.cyanFill, ink.cyan, true))}
      {segments.map(segment => bandRect(segment.from, segment.to, 2, ink.roseFill, ink.rose, true))}
      {experiment.interval && bandRect(experiment.interval[0], experiment.interval[1], 3, ink.violetFill, ink.violet, false)}
      {next !== null && <line x1={sx(next)} x2={sx(next)} y1={L.obsY - 0.5 * fs} y2={L.axisY} stroke={ink.amber} strokeWidth="2" strokeDasharray="4 3" />}
      {experiment.points.map((value, index) => <LabelMark key={`${value}-${index}`} x={sx(value)} y={L.obsY} label={experiment.labels[index]} r={Math.max(6, 0.36 * fs)} />)}
      {L.labels.map(entry => <Label key={entry.value} x={clampX(sx(entry.value), textWidth(entry.text, fs), W)} y={(entry.row + 1) * 1.45 * fs - 0.1 * fs}
        anchor="middle" fill={ink.text}>{entry.text}</Label>)}
      <Axes box={{ left: sx(0), right: sx(1), top: L.axisY, bottom: L.axisY }} sx={sx} sy={() => L.axisY}
        xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]} yTicks={[]} fs={fs} width={W} formatX={short} />
    </>;
  }}</Canvas>;
}

const stripKey = <Key items={[
  { name: 'label 1', colour: ink.blue, line: false, mark: 'dot' },
  { name: 'label 0', colour: ink.neutral, line: false, mark: 'square' },
  { name: 'target region', colour: ink.blue, line: false, mark: 'block', fill: ink.blueFill },
  { name: 'ε/2 strips inside its edges', colour: ink.cyan, line: false, mark: 'hatch', fill: ink.cyanFill },
  { name: 'where the fit is wrong', colour: ink.rose, line: false, mark: 'hatch', fill: ink.roseFill },
  { name: 'fitted interval', colour: ink.violet, line: false, mark: 'block', fill: ink.violetFill },
]} />;

const describeStrip = experiment => `A unit line. Observations at ${experiment.points.map(short).join(', ')}, positive ones as filled blue circles. `
  + `Target region [${short(experiment.target[0])}, ${short(experiment.target[1])}]; ε/2 strips just inside each target edge; `
  + `${experiment.segments.length ? `the fit is wrong on ${experiment.segments.map(segment => `[${round(segment.from, 4)}, ${round(segment.to, 4)}]`).join(' and ')}` : 'the fit is wrong nowhere'}; `
  + `fitted interval ${experiment.interval ? `[${short(experiment.interval[0])}, ${short(experiment.interval[1])}]` : 'empty'}.`;

export function BoundaryStripFigure() {
  const experiment = intervalExperiment(fixtures.interval);
  const strip = twoStripBound(experiment.epsilon, experiment.points.length);
  return <figure className="pac-figure">
    {stripKey}
    <StripLine experiment={experiment} label={describeStrip(experiment)} />
    <figcaption>
      Every training label is right, yet the fit [{short(experiment.interval[0])}, {short(experiment.interval[1])}] misses
      two pieces of the target of length {experiment.segments.map(segment => round(segment.to - segment.from, 6)).join(' + ')} = {fixed(experiment.segmentTotal, 6)}:
      under a uniform input distribution that length is its population risk. The cyan strips have width
      ε/2 = {short(experiment.epsilon / 2)}; landing at least one observation in each forces risk at most ε. The strips are closed, so an observation on a strip's
      edge counts: here .35 and .65 sit on the inner edges, both strips are hit, and the risk equals ε exactly. Before this
      sample was drawn, the bound min(1, 2(1 − ε/2)ⁿ) at n = {experiment.points.length} is {fixed(strip.clipped, 6)}
      {strip.vacuous ? ', the trivial value' : ''}.
    </figcaption>
  </figure>;
}

const STRIP_START = fixtures.interval.points;

export function BoundaryStripLab() {
  const [points, setPoints] = useState(STRIP_START);
  const [next, setNext] = useState(0.32);
  const experiment = intervalExperiment({ points, target: fixtures.interval.target, epsilon: fixtures.interval.epsilon });
  const hits = experiment.strips.map(strip => points.some(x => x >= strip.from && x <= strip.to));
  const full = points.length >= 24;
  return <Investigation id="interval-strip" kicker="Investigation" title="What can one more observation change?">
    <StripLine experiment={experiment} next={next} label={`${describeStrip(experiment)} The dashed amber line marks the next observation, at ${short(next)}.`} />
    <div className="pac-controls">
      <NumberSlider label="Next observation x" value={next} min={0} max={1} step={0.01} decimals={2} onChange={setNext} />
      <button type="button" disabled={full} onClick={() => setPoints(current => [...current, next].sort((left, right) => left - right))}>Add it</button>
      <button type="button" onClick={() => { setPoints(STRIP_START); setNext(0.32); }}>Reset</button>
    </div>
    <p className="pac-readout" aria-live="polite">
      Observations: {points.map(short).join(', ')}. The next one, at {short(next)}, would be labelled {next >= 0.3 && next <= 0.7 ? '1' : '0'} by the target.
      {' '}The fit is {experiment.interval ? `[${short(experiment.interval[0])}, ${short(experiment.interval[1])}]` : 'the empty region'} with
      training error 0 and population risk {fixed(experiment.risk, 6)}, which {experiment.meetsTarget ? 'meets' : 'misses'} ε = .1.
      {' '}Left strip {hits[0] ? 'hit' : 'empty'}, right strip {hits[1] ? 'hit' : 'empty'} (the strips are closed, so an observation on an edge counts).
      {full ? ' This line takes at most 24 observations; Reset to start again.' : ''}
    </p>
  </Investigation>;
}
