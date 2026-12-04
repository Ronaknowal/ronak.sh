import { useState } from 'react';
import {
  Axes, Canvas, Hatch, Key, Label, LabelMark, Table, asInput, axisFoot, axisHead, axisScale, clampX, fixed, ink,
  polyline, round, textWidth,
} from './PacShared.jsx';
import {
  boundGrid, candidateBandGeometry, diagonalGeometry, eliminationTrace, finiteClassFailureBound,
  ghostCollapse, growthTable, interiorCombination, intervalPatterns, planePanelGeometry,
  realizableSufficientTable, schematicDraws, sineWitness, vcRadius,
} from '../../data/pac-models.js';
import { pacData } from '../../data/pac-data.js';

/* Inline drawings for the PAC/VC lesson. Every number drawn comes from
 * `pac-models.js` or the recorded data in `pac-data.js`. */

const Sub = ({ children, fs }) => <tspan baselineShift="sub" fontSize={Math.max(12, 0.8 * fs)}>{children}</tspan>;

/* ============================================ §1 · two levels of randomness */

export function TwoLevelsFigure() {
  const [epsilon, setEpsilon] = useState(0.1);
  const rows = schematicDraws.map(draw => ({ ...draw, exceeds: draw.populationError > epsilon }));
  const over = rows.filter(row => row.exceeds).length;
  const axisMax = 0.25;
  const describe = `Four independently drawn training samples, S1 to S4, each fed to the same learning procedure. `
    + `The bar beside each is the fitted rule's error on fresh examples: ${rows.map(row => `${row.id} ${row.populationError}`).join(', ')}. `
    + `The amber line is ε = ${asInput(epsilon)}; ${over} of the ${rows.length} rows end beyond it.`;
  return <figure className="pac-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => fs + 10 + rows.length * 1.9 * fs + axisFoot(fs)}>{({ width: W, fs }) => {
      const gutter = textWidth('sample S1', fs) + 10;
      const status = textWidth('over ε', fs) + 12;
      const x0 = gutter;
      const x1 = W - status;
      const sx = axisScale([0, axisMax], [x0, x1]);
      const top = fs + 10;
      const rowY = index => top + index * 1.9 * fs;
      const bottom = top + rows.length * 1.9 * fs;
      const eText = `ε = ${asInput(epsilon)}`;
      return <>
        <line x1={sx(epsilon)} x2={sx(epsilon)} y1={top - 4} y2={bottom} stroke={ink.amber} strokeWidth="2" strokeDasharray="5 3" />
        <Label x={clampX(sx(epsilon), textWidth(eText, fs), W)} y={fs} anchor="middle" fill={ink.amber}>{eText}</Label>
        {rows.map((row, index) => {
          const y = rowY(index);
          const colour = row.exceeds ? ink.rose : ink.blue;
          return <g key={row.id}>
            <Label x={2} y={y + 0.95 * fs}>sample {row.id}</Label>
            <rect x={x0} y={y + 0.25 * fs} width={x1 - x0} height={0.9 * fs} fill={ink.cell} stroke={ink.grid} />
            <rect x={x0} y={y + 0.25 * fs} width={Math.max(1, sx(row.populationError) - x0)} height={0.9 * fs} fill={colour} />
            <Label x={x1 + 8} y={y + 0.95 * fs} fill={colour}>{row.exceeds ? 'over ε' : 'within'}</Label>
          </g>;
        })}
        <Axes box={{ left: x0, right: x1, top: bottom, bottom }} sx={sx} sy={() => bottom} xTicks={[0, 0.05, 0.1, 0.15, 0.2, 0.25]}
          yTicks={[]} fs={fs} width={W} formatX={value => (value === 0 ? '0' : asInput(value).replace(/^0/, ''))}
          xTitle="error on fresh examples" />
      </>;
    }}</Canvas>
    <div className="pac-controls">
      {[0.05, 0.1, 0.15].map(value => <button key={value} type="button" aria-pressed={epsilon === value}
        onClick={() => setEpsilon(value)}>ε = {asInput(value)}</button>)}
    </div>
    <p className="pac-readout" aria-live="polite">
      At ε = {asInput(epsilon)}, {over} of the {rows.length} drawn samples give a rule whose error on fresh examples is
      above the cut-off. δ bounds how often such a row can occur across training draws; it is not the fraction of
      predictions a successful rule gets wrong. The four error values are constructed for this picture, not measured.
    </p>
  </figure>;
}

/* ===================================== §3 · eliminating rules by their mistakes */

const ELIMINATION = { target: [0, 1, 1, 0], sample: [1, 3, 0] };

function chipLayout(W, fs) {
  const cell = 1.45 * fs;
  const pad = 5;
  const chipW = 4 * cell + 2 * pad;
  const gap = 12;
  const columns = Math.max(2, Math.min(8, Math.floor((W + gap) / (chipW + gap))));
  const rowsCount = Math.ceil(16 / columns);
  const chipH = cell + 2 * pad;
  const head = fs + 6 + cell + 1.4 * fs + 10;
  return { cell, pad, chipW, chipH, gap, columns, rowsCount, head, height: head + rowsCount * (chipH + gap) };
}

export function EliminationFigure() {
  const trace = eliminationTrace(ELIMINATION);
  const [step, setStep] = useState(0);
  const current = trace.steps[step];
  const bound = finiteClassFailureBound(16, current.taken, 0.25);
  const observed = new Set(current.observed);
  const describe = `The target labels the four inputs 0, 1, 2, 3 as ${ELIMINATION.target.join('')}. Below it are all sixteen `
    + `candidate rules. After ${current.taken} observation${current.taken === 1 ? '' : 's'}`
    + `${current.taken ? ` at input${current.taken === 1 ? '' : 's'} ${current.observed.join(', ')}` : ''}, `
    + `${current.survivors} rules still agree with every revealed label; the others are drawn faded with a dashed outline. `
    + `The returned rule, the first survivor in order, is ${current.selected.ruleText}.`;
  return <figure className="pac-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => chipLayout(W, fs).height}>{({ width: W, fs }) => {
      const L = chipLayout(W, fs);
      const targetX = clampX(W / 2, L.chipW, W) - L.chipW / 2;
      const cellX = (x0, index) => x0 + L.pad + index * L.cell;
      return <>
        {[0, 1, 2, 3].map(index => <Label key={index} x={cellX(targetX, index) + L.cell / 2} y={fs} anchor="middle">{index}</Label>)}
        <Label x={targetX - 10} y={fs + 6 + 0.75 * L.cell + 0.35 * fs} anchor="end" fill={ink.text}>target</Label>
        {ELIMINATION.target.map((bit, index) => <g key={index}>
          <rect x={cellX(targetX, index)} y={fs + 6} width={L.cell} height={L.cell}
            fill={bit ? ink.blueFill : ink.cell} stroke={observed.has(index) ? ink.amber : ink.axis} strokeWidth={observed.has(index) ? 3 : 1} />
          <Label x={cellX(targetX, index) + L.cell / 2} y={fs + 6 + L.cell / 2 + 0.35 * fs} anchor="middle" fill={ink.text}>{bit}</Label>
        </g>)}
        <Label x={cellX(targetX, 3) + L.cell + 10} y={fs + 6 + 0.75 * L.cell + 0.35 * fs - 0.25 * L.cell} fill={ink.amber}>{current.taken ? 'seen' : ''}</Label>
        {current.rules.map((entry, index) => {
          const column = index % L.columns;
          const row = Math.floor(index / L.columns);
          const span = L.columns * L.chipW + (L.columns - 1) * L.gap;
          const x0 = (W - span) / 2 + column * (L.chipW + L.gap);
          const y0 = L.head + row * (L.chipH + L.gap);
          const returned = entry === current.selected;
          return <g key={entry.ruleText} opacity={entry.consistent ? 1 : 0.4}>
            <rect x={x0} y={y0} width={L.chipW} height={L.chipH} fill="none"
              stroke={returned ? ink.amber : entry.consistent ? ink.neutral : ink.axis}
              strokeWidth={returned ? 3 : 1.2} strokeDasharray={entry.consistent ? undefined : '4 3'} />
            {entry.rule.map((bit, position) => {
              const wrong = entry.wrong.includes(position);
              return <g key={position}>
                <rect x={cellX(x0, position)} y={y0 + L.pad} width={L.cell} height={L.cell}
                  fill={wrong ? ink.roseFill : ink.cell} stroke={wrong ? ink.rose : ink.grid} strokeWidth={wrong ? 1.6 : 1} />
                <Label x={cellX(x0, position) + L.cell / 2} y={y0 + L.pad + L.cell / 2 + 0.35 * fs} anchor="middle"
                  fill={wrong ? ink.rose : ink.text}>{bit}</Label>
              </g>;
            })}
          </g>;
        })}
      </>;
    }}</Canvas>
    <div className="pac-controls">
      <button type="button" onClick={() => setStep(value => Math.max(0, value - 1))} disabled={step === 0}>Back</button>
      <button type="button" disabled={step === trace.steps.length - 1}
        onClick={() => setStep(value => Math.min(trace.steps.length - 1, value + 1))}>Observe the next input</button>
      <button type="button" onClick={() => setStep(0)} disabled={step === 0}>Reset</button>
    </div>
    <p className="pac-readout" aria-live="polite">
      {current.taken
        ? `${current.taken} of ${trace.sample.length} observations, at input${current.taken === 1 ? '' : 's'} ${current.observed.join(', ')}. `
        : 'Nothing observed yet. '}
      {current.survivors} of 16 rules agree with every revealed label; the learner returns the first of them,
      {' '}{current.selected.ruleText}, outlined in amber. The union bound at ε = .25 is
      16e<sup>{current.taken ? `−${asInput(0.25 * current.taken)}` : '0'}</sup> = {fixed(bound.raw, 6)}
      {bound.vacuous
        ? ', above 1, so it restricts nothing yet.'
        : `, a real restriction; ${current.badSurvivors} surviving rule${current.badSurvivors === 1 ? '' : 's'} still ${current.badSurvivors === 1 ? 'has' : 'have'} risk above .25.`}
    </p>
  </figure>;
}

/* ================================ §4 · one simultaneous event over a fixed family */

export function CandidateBandFigure() {
  const [selected, setSelected] = useState(false);
  const [shrunk, setShrunk] = useState(false);
  const geometry = candidateBandGeometry();
  const rows = geometry.rows;
  const [low, high] = geometry.domain;
  const describe = `Twenty-five horizontal intervals, one per predeclared predictor, each centred on its observed error out of 500 `
    + `with half-width ${fixed(geometry.radius, 6)}. Observed errors run from ${rows[0].empirical} to ${rows[rows.length - 1].empirical}.`
    + (selected ? ` The lowest observed error, ${geometry.best.empirical}, is outlined in amber.` : '')
    + (shrunk ? ` A dashed rose band below shows the narrower half-width ${fixed(geometry.shrunkRadius, 6)} that K = 3 would give.` : '');
  return <figure className="pac-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => fs + 4 + rows.length * 13 + 2.2 * fs + axisFoot(fs)}>{({ width: W, fs }) => {
      const gutter = textWidth('selected', fs) + 14;
      const sx = axisScale([low, high], [gutter, W - textWidth('K = 3', fs) - 12]);
      const rowY = index => fs + 4 + index * 13;
      const bottom = rowY(rows.length) + 2.2 * fs;
      const best = rows.find(row => row.selected);
      return <>
        {rows.map((row, index) => {
          const focus = selected && row.selected;
          const colour = focus ? ink.amber : ink.neutral;
          return <g key={row.name}>
            <line x1={sx(row.low)} x2={sx(row.high)} y1={rowY(index)} y2={rowY(index)} stroke={colour} strokeWidth={focus ? 2.4 : 1.2} />
            <line x1={sx(row.low)} x2={sx(row.low)} y1={rowY(index) - 3} y2={rowY(index) + 3} stroke={colour} strokeWidth={focus ? 2.4 : 1.2} />
            <line x1={sx(row.high)} x2={sx(row.high)} y1={rowY(index) - 3} y2={rowY(index) + 3} stroke={colour} strokeWidth={focus ? 2.4 : 1.2} />
            <circle cx={sx(row.empirical)} cy={rowY(index)} r={focus ? 3.4 : 2.4} fill={focus ? ink.amber : ink.text} />
          </g>;
        })}
        {selected && <Label x={sx(best.low) - 7} y={rowY(0) + 0.35 * fs} anchor="end" fill={ink.amber}>selected</Label>}
        {shrunk && <g>
          <line x1={sx(best.empirical - geometry.shrunkRadius)} x2={sx(best.empirical + geometry.shrunkRadius)}
            y1={rowY(rows.length) + 1.1 * fs} y2={rowY(rows.length) + 1.1 * fs} stroke={ink.rose} strokeWidth="2.4" strokeDasharray="5 3" />
          <Label x={sx(best.empirical + geometry.shrunkRadius) + 8} y={rowY(rows.length) + 1.1 * fs + 0.35 * fs} fill={ink.rose}>K = 3</Label>
        </g>}
        <Axes box={{ left: gutter, right: sx(high), top: bottom, bottom }} sx={sx} sy={() => bottom}
          xTicks={[0.2, 0.3, 0.4, 0.5, 0.6].filter(value => value >= low && value <= high)} yTicks={[]} fs={fs} width={W}
          formatX={value => asInput(value).replace(/^0/, '')} xTitle="observed error" />
      </>;
    }}</Canvas>
    <div className="pac-controls">
      <button type="button" aria-pressed={selected} onClick={() => setSelected(value => !value)}>Pick the lowest observed error</button>
      <button type="button" aria-pressed={shrunk} onClick={() => setShrunk(value => !value)}>Charge for only 3 finalists</button>
    </div>
    <p className="pac-readout" aria-live="polite">
      Each predictor gets ±{fixed(geometry.radius, 6)}, and one event of probability at least .95 covers all
      twenty-five at once, so looking at the scores and then picking is covered.
      {selected && ` The lowest observed error, ${geometry.best.errorCount}/500, beats the next by ${fixed(geometry.separation, 3)}, less than twice the radius: the event covers the pick without settling which predictor is better.`}
      {shrunk && ` The dashed band is what K = 3 would give, ±${fixed(geometry.shrunkRadius, 6)}. The search really ranged over twenty-five candidates, so nobody is entitled to it.`}
    </p>
  </figure>;
}

/* ===================================== §4 · ERM pays the radius twice */

const ERM = { bestTrue: 0.12, bestSample: 0.15, chosenSample: 0.10, chosenTrue: 0.17 };

export function ErmRadiusFigure({ radius }) {
  const ceiling = ERM.bestTrue + 2 * radius;
  const describe = `One risk axis from 0 to .3. Best class member h*: true risk ${ERM.bestTrue}, sample risk ${ERM.bestSample}, within r_K = ${fixed(radius, 6)} of each other. `
    + `ERM choice h_S: sample risk ${ERM.chosenSample}, no higher than h*'s, and true risk ${ERM.chosenTrue}, within r_K of its sample risk. `
    + `The bottom bracket runs from ${ERM.bestTrue} to ${fixed(ceiling, 6)}, the guarantee R(h*) + 2r_K, and the chosen rule's true risk lies inside it.`;
  return <figure className="pac-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => 3 * 4.4 * fs + 0.6 * fs + axisFoot(fs)}>{({ width: W, fs }) => {
      const gutter = textWidth('chosen', fs) + 12;
      const sx = axisScale([0, 0.3], [gutter + 4, W - textWidth('2rK', fs) - 22]);
      const laneY = index => 2.2 * fs + index * 4.4 * fs;
      const bracket = (from, to, y, colour, text, sub) => <g>
        <line x1={sx(from)} x2={sx(to)} y1={y} y2={y} stroke={colour} strokeWidth="2" />
        <line x1={sx(from)} x2={sx(from)} y1={y - 5} y2={y + 5} stroke={colour} strokeWidth="2" />
        <line x1={sx(to)} x2={sx(to)} y1={y - 5} y2={y + 5} stroke={colour} strokeWidth="2" />
        <Label x={sx(to) + 14} y={y + 0.35 * fs} fill={colour}>{text}<Sub fs={fs}>{sub}</Sub></Label>
      </g>;
      const name = which => (which === 'star' ? 'h*' : <>h<Sub fs={fs}>S</Sub></>);
      const side = anchor => (anchor === 'end' ? -8 : anchor === 'start' ? 8 : 0);
      const truth = (value, y, which, anchor) => <g>
        <circle cx={sx(value)} cy={y} r="6" fill={ink.blue} />
        <Label x={sx(value) + side(anchor)} y={y - 0.8 * fs} anchor={anchor} fill={ink.blue}>R({name(which)})</Label>
      </g>;
      const sample = (value, y, which, anchor) => <g>
        <circle cx={sx(value)} cy={y} r="6" fill={ink.ground} stroke={ink.violet} strokeWidth="2.2" />
        <Label x={sx(value) + side(anchor)} y={y - 0.8 * fs} anchor={anchor} fill={ink.violet}>R̂({name(which)})</Label>
      </g>;
      const bottom = laneY(2) + 2.2 * fs + 0.6 * fs;
      const yA = laneY(0);
      const yB = laneY(1);
      const yC = laneY(2);
      return <>
        <Label x={2} y={yA + 0.35 * fs}>best</Label>
        <line x1={gutter} x2={sx(0.3)} y1={yA} y2={yA} stroke={ink.grid} />
        {truth(ERM.bestTrue, yA, 'star', 'end')}
        {sample(ERM.bestSample, yA, 'star', 'start')}
        {bracket(ERM.bestTrue, ERM.bestTrue + radius, yA + 1.4 * fs, ink.neutral, 'r', 'K')}

        <Label x={2} y={yB + 0.35 * fs}>chosen</Label>
        <line x1={gutter} x2={sx(0.3)} y1={yB} y2={yB} stroke={ink.grid} />
        {sample(ERM.chosenSample, yB, 'S', 'end')}
        {truth(ERM.chosenTrue, yB, 'S', 'start')}
        {bracket(ERM.chosenSample, ERM.chosenSample + radius, yB + 1.4 * fs, ink.neutral, 'r', 'K')}

        <Label x={2} y={yC + 0.35 * fs} fill={ink.amber}>limit</Label>
        <line x1={sx(ERM.bestTrue)} x2={sx(ceiling)} y1={yC} y2={yC} stroke={ink.amber} strokeWidth="3" />
        <line x1={sx(ERM.bestTrue)} x2={sx(ERM.bestTrue)} y1={yC - 6} y2={yC + 6} stroke={ink.amber} strokeWidth="2.4" />
        <line x1={sx(ceiling)} x2={sx(ceiling)} y1={yC - 6} y2={yC + 6} stroke={ink.amber} strokeWidth="2.4" />
        <Label x={sx(ceiling) + 14} y={yC + 0.35 * fs} fill={ink.amber}>2r<Sub fs={fs}>K</Sub></Label>
        <circle cx={sx(ERM.chosenTrue)} cy={yC} r="6" fill={ink.blue} stroke={ink.ground} strokeWidth="1.2" />
        <Label x={sx(ERM.chosenTrue) + 8} y={yC - 0.8 * fs} anchor="start" fill={ink.blue}>R(h<Sub fs={fs}>S</Sub>)</Label>
        <Axes box={{ left: gutter, right: sx(0.3), top: bottom, bottom }} sx={sx} sy={() => bottom}
          xTicks={[0, 0.1, 0.2, 0.3]} yTicks={[]} fs={fs} width={W}
          formatX={value => (value === 0 ? '0' : asInput(value).replace(/^0/, ''))} xTitle="risk" />
      </>;
    }}</Canvas>
    <Key items={[
      { name: 'true risk R, on fresh examples', colour: ink.blue, line: false, mark: 'dot' },
      { name: 'sample risk R̂, on the evaluation sample', colour: ink.violet, line: false, mark: 'ring' },
      { name: 'guarantee from R(h*)', colour: ink.amber },
    ]} />
  </figure>;
}

/* ===================================== §5 · interval labellings on three points */

const SHATTER_POINTS = [{ id: 'A', x: 0.2 }, { id: 'B', x: 0.5 }, { id: 'C', x: 0.8 }];

export function IntervalShatterFigure() {
  const realized = new Set(intervalPatterns(3).map(pattern => pattern.join('')));
  const all = Array.from({ length: 8 }, (_unused, code) => [0, 1, 2].map(index => (code >> (2 - index)) & 1));
  const describe = `Eight number lines, one for each labelling of A = .2, B = .5, C = .8. Filled blue circles are label 1, open squares label 0. `
    + `A violet bracket above a line is an interval that produces that labelling: ${all.filter(bits => realized.has(bits.join(''))).map(bits => bits.join('')).join(', ')}. `
    + 'The labelling 101 has none: a bracket over A and C also covers B, drawn as a dashed rose bracket with B ringed in amber.';
  return <figure className="pac-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => {
      const columns = W >= 34 * fs ? 2 : 1;
      return 2.4 * fs + Math.ceil(8 / columns) * 3.1 * fs;
    }}>{({ width: W, fs }) => {
      const columns = W >= 34 * fs ? 2 : 1;
      const colW = (W - (columns - 1) * 2 * fs) / columns;
      const gutter = textWidth('101', fs) + 12;
      const tail = textWidth('[.2, .8]', fs) + 10;
      const perColumn = Math.ceil(8 / columns);
      return <>
        {Array.from({ length: columns }, (_unused, column) => {
          const left = column * (colW + 2 * fs);
          const sx = axisScale([0, 1], [left + gutter + 6, left + colW - tail]);
          return <g key={`h${column}`}>
            {SHATTER_POINTS.map(point => <Label key={point.id} x={sx(point.x)} y={fs} anchor="middle">{point.id}</Label>)}
          </g>;
        })}
        {all.map((bits, index) => {
          const column = Math.floor(index / perColumn);
          const row = index % perColumn;
          const left = column * (colW + 2 * fs);
          const sx = axisScale([0, 1], [left + gutter + 6, left + colW - tail]);
          const y = 2.4 * fs + row * 3.1 * fs + 1.5 * fs;
          const code = bits.join('');
          const ok = realized.has(code);
          const positives = SHATTER_POINTS.filter((_point, position) => bits[position] === 1);
          const span = positives.length ? [positives[0].x, positives[positives.length - 1].x] : null;
          const colour = ok ? ink.violet : ink.rose;
          const bracketY = y - 1.05 * fs;
          return <g key={code}>
            <Label x={left + 2} y={y + 0.35 * fs} fill={ink.text}>{code}</Label>
            <line x1={sx(0)} x2={sx(1)} y1={y} y2={y} stroke={ink.axis} strokeWidth="1.2" />
            {span && <g>
              <line x1={sx(span[0]) - 10} x2={sx(span[1]) + 10} y1={bracketY} y2={bracketY} stroke={colour} strokeWidth="2.4" strokeDasharray={ok ? undefined : '5 3'} />
              <line x1={sx(span[0]) - 10} x2={sx(span[0]) - 10} y1={bracketY} y2={bracketY + 0.45 * fs} stroke={colour} strokeWidth="2.4" />
              <line x1={sx(span[1]) + 10} x2={sx(span[1]) + 10} y1={bracketY} y2={bracketY + 0.45 * fs} stroke={colour} strokeWidth="2.4" />
            </g>}
            {SHATTER_POINTS.map((point, position) => <g key={point.id}>
              {!ok && bits[position] === 0 && <circle cx={sx(point.x)} cy={y} r={Math.max(6, 0.4 * fs) + 5} fill="none" stroke={ink.amber} strokeWidth="2" />}
              <LabelMark x={sx(point.x)} y={y} label={bits[position]} r={Math.max(6, 0.4 * fs)} />
            </g>)}
            <Label x={left + colW - tail + 10} y={y + 0.35 * fs} fill={colour}>
              {ok ? (span ? `[${asInput(span[0]).replace(/^0/, '')}, ${asInput(span[1]).replace(/^0/, '')}]` : 'empty') : 'none'}
            </Label>
          </g>;
        })}
      </>;
    }}</Canvas>
  </figure>;
}

/* ============================================ §5 · half-planes and shattering */

function PlanePanel({ points, labels, witness, caption, extra, size = 96 }) {
  const panel = planePanelGeometry({ points, labels, witness, size });
  return <figure>
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${caption}. `
      + (panel.separator?.kind === 'line' ? 'A violet straight separator divides the two groups.'
        : panel.separator?.kind === 'constant' ? 'No line: every point takes the same label.'
          : 'No separator exists for this labelling.')}>
      <rect x="0.5" y="0.5" width={size - 1} height={size - 1} fill="none" stroke={ink.grid} />
      {panel.separator?.kind === 'line' && <line x1={panel.separator.from[0]} y1={panel.separator.from[1]}
        x2={panel.separator.to[0]} y2={panel.separator.to[1]} stroke={ink.violet} strokeWidth="2" />}
      {extra && extra(panel)}
      {panel.marks.map((mark, index) => <LabelMark key={index} x={mark.cx} y={mark.cy} label={mark.label} r={4.2} />)}
    </svg>
    <figcaption>{caption}</figcaption>
  </figure>;
}

export function HalfPlaneFigure() {
  const { triangle, square, interior, collinear } = pacData.halfPlaneWitnesses;
  const alternating = [0, 1, 0, 1];
  const squarePanel = planePanelGeometry({ points: square.points, labels: alternating, witness: null, size: 96 });
  const diagonals = diagonalGeometry({ points: square.points, labels: alternating, panel: squarePanel });
  const combination = interiorCombination({
    triangle: [interior.points[0], interior.points[1], interior.points[2]],
    interior: interior.points[3],
  });
  return <figure className="pac-figure">
    <div className="pac-panels">
      {triangle.realized.map(entry => <PlanePanel key={entry.labels.join('')}
        points={triangle.points} labels={entry.labels} witness={entry} caption={entry.labels.join('')} />)}
    </div>
    <figcaption>
      All {triangle.count} labellings of a noncollinear triple, each with a violet separator that was computed and
      re-checked: every filled circle (label 1) lies strictly on one side and every open square (label 0) strictly
      on the other. The two constant labellings need no line.
    </figcaption>
    <div className="pac-panels is-wide">
      <PlanePanel points={square.points} labels={alternating} witness={null}
        caption="Quadrilateral, 0101: impossible"
        extra={() => <>
          <polyline fill="none" stroke={ink.rose} strokeWidth="1.6" strokeDasharray="4 3"
            points={diagonals.positive.map(point => `${point[0].toFixed(2)},${point[1].toFixed(2)}`).join(' ')} />
          <polyline fill="none" stroke={ink.rose} strokeWidth="1.6" strokeDasharray="4 3"
            points={diagonals.negative.map(point => `${point[0].toFixed(2)},${point[1].toFixed(2)}`).join(' ')} />
        </>} />
      <PlanePanel points={interior.points} labels={[1, 1, 1, 0]} witness={null}
        caption="Interior point, 1110: impossible"
        extra={panel => <polygon fill="none" stroke={ink.rose} strokeWidth="1.4" strokeDasharray="3 3"
          points={panel.marks.slice(0, 3).map(mark => `${mark.cx.toFixed(2)},${mark.cy.toFixed(2)}`).join(' ')} />} />
      <PlanePanel points={collinear.points} labels={[1, 0, 1]} witness={null}
        caption="Collinear triple, 101: impossible" />
    </div>
    <figcaption>
      The quadrilateral's two dashed diagonals {diagonals.crosses ? 'cross' : 'do not cross'}, so the positive pair and
      the negative pair cannot be pulled apart by a line; it loses
      exactly {square.infeasible.length} labellings, {square.infeasible.map(labels => labels.join('')).join(' and ')}.
      The interior point is the convex combination {combination.weights.map(weight => round(weight, 3)).join(' + ')} of
      the dashed triangle's corners, so making the corners positive forces it positive. The collinear triple
      realizes {collinear.count} of its 8 labellings.
    </figcaption>
  </figure>;
}

/* =============================================== §6 · the growth function */

const GROWTH_SERIES = [
  { key: 'allBinary', name: 'every binary pattern, 2ⁿ', colour: ink.peach, dash: '8 4', mark: 'square' },
  { key: 'sauerD2', name: "Sauer's bound at d = 2", colour: ink.violet, dash: undefined, width: 7, opacity: 0.45 },
  { key: 'intervals', name: 'one interval, 1 + n(n + 1)/2', colour: ink.blue, mark: 'dot' },
  { key: 'thresholds', name: 'increasing thresholds, n + 1', colour: ink.cyan, dash: '4 3', mark: 'dot' },
];

export function GrowthFigure() {
  const maximum = growthTable[growthTable.length - 1].allBinary;
  const describe = 'Pattern counts against the number of points n from 1 to 10, on a logarithmic vertical axis. Every binary pattern '
    + `doubles each step to ${maximum.toLocaleString('en-US')}. Sauer's d = 2 bound and the interval count coincide, reaching `
    + `${growthTable[9].intervals}. Thresholds reach ${growthTable[9].thresholds}.`;
  return <figure className="pac-figure">
    <Key items={GROWTH_SERIES.map(series => ({ name: series.name, colour: series.colour, dash: series.dash, mark: series.mark === 'square' ? 'square' : series.mark ? 'dot' : undefined }))} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => axisHead(fs) + Math.max(170, Math.min(260, 0.55 * W)) + axisFoot(fs)}>{({ width: W, fs }) => {
      const box = { left: textWidth('1,000', fs) + 12, right: W - 10, top: axisHead(fs), bottom: axisHead(fs) + Math.max(170, Math.min(260, 0.55 * W)) };
      const sx = axisScale([1, 10], [box.left + 6, box.right - 6]);
      const sy = axisScale([1, 2048], [box.bottom, box.top], true);
      return <>
        {GROWTH_SERIES.map(series => <g key={series.key}>
          <polyline fill="none" stroke={series.colour} strokeWidth={series.width || 2.2} strokeDasharray={series.dash}
            opacity={series.opacity || 1} points={polyline(growthTable.map(row => [sx(row.n), sy(row[series.key])]))} />
          {series.mark === 'dot' && growthTable.map(row => <circle key={row.n} cx={sx(row.n)} cy={sy(row[series.key])} r="3.4" fill={series.colour} />)}
          {series.mark === 'square' && growthTable.map(row => <rect key={row.n} x={sx(row.n) - 3.6} y={sy(row[series.key]) - 3.6} width="7.2" height="7.2" fill={ink.ground} stroke={series.colour} strokeWidth="1.6" />)}
        </g>)}
        <Axes box={box} sx={sx} sy={sy} xTicks={[1, 2, 4, 6, 8, 10]} yTicks={[1, 10, 100, 1000]} fs={fs} width={W}
          formatY={value => value.toLocaleString('en-US')} xTitle="n points" yTitle="patterns (log scale)" />
      </>;
    }}</Canvas>
    <Table caption="The exact counts. Sauer's bound at d = 2 and the interval class agree at every n here."
      headings={['n', 'every pattern 2ⁿ', 'thresholds', 'intervals', "Sauer's bound, d = 2"]}
      rows={growthTable.map(row => [String(row.n), row.allBinary.toLocaleString('en-US'), String(row.thresholds),
        String(row.intervals), String(row.sauerD2)])} />
  </figure>;
}

/* ===================================== §6 · Sauer's recurrence on three points */

export function SauerExtensionFigure() {
  const patterns = intervalPatterns(3).map(row => row.join(''));
  const prefixes = ['00', '01', '10', '11'];
  const extras = prefixes.filter(prefix => patterns.includes(`${prefix}0`) && patterns.includes(`${prefix}1`)).length;
  const describe = `Each of the four two-point prefixes 00, 01, 10, 11 of the interval patterns on three ordered points, joined to the full patterns it extends to. `
    + `Prefix 10 extends only to 100: 101 is impossible. ${extras} prefixes extend both ways, so the seven patterns are 4 prefixes plus ${extras} extra copies.`;
  const groupH = fs => 2 * 1.8 * fs + 0.5 * fs;
  return <figure className="pac-figure">
    <Canvas label={describe} maxWidth={560} height={(W, fs) => 1.6 * fs + 4 * (groupH(fs) + 0.9 * fs)}>{({ width: W, fs }) => {
      const boxW = textWidth('no 101', fs) + 14;
      const boxH = 1.8 * fs;
      const leftX = 2;
      const rightX = Math.min(W - boxW - textWidth('+1', fs) - 16, leftX + boxW + Math.max(3 * fs, 0.25 * W));
      const groupY = index => 1.6 * fs + index * (groupH(fs) + 0.9 * fs);
      return <>
        <Label x={leftX} y={fs}>first two</Label>
        <Label x={rightX + boxW / 2} y={fs} anchor="middle">all three</Label>
        {prefixes.map((prefix, index) => {
          const y0 = groupY(index);
          const prefixY = y0 + groupH(fs) / 2 - boxH / 2;
          const ext = ['0', '1'].map((bit, position) => ({
            code: `${prefix}${bit}`, ok: patterns.includes(`${prefix}${bit}`), y: y0 + position * (boxH + 0.5 * fs),
          }));
          const both = ext.every(entry => entry.ok);
          return <g key={prefix}>
            <rect x={leftX} y={prefixY} width={boxW} height={boxH} fill={ink.cell} stroke={ink.neutral} />
            <Label x={leftX + boxW / 2} y={prefixY + boxH / 2 + 0.35 * fs} anchor="middle" fill={ink.text}>{prefix}</Label>
            {ext.map(entry => <g key={entry.code}>
              <line x1={leftX + boxW} y1={prefixY + boxH / 2} x2={rightX} y2={entry.y + boxH / 2}
                stroke={entry.ok ? ink.neutral : ink.rose} strokeWidth="1.4" strokeDasharray={entry.ok ? undefined : '3 3'} />
              <rect x={rightX} y={entry.y} width={boxW} height={boxH}
                fill={entry.ok ? ink.blueFill : 'none'} stroke={entry.ok ? ink.blue : ink.rose} strokeDasharray={entry.ok ? undefined : '4 3'} />
              <Label x={rightX + boxW / 2} y={entry.y + boxH / 2 + 0.35 * fs} anchor="middle" fill={entry.ok ? ink.text : ink.rose}>
                {entry.ok ? entry.code : `no ${entry.code}`}</Label>
            </g>)}
            {both && <Label x={rightX + boxW + 10} y={y0 + groupH(fs) / 2 + 0.35 * fs} fill={ink.amber}>+1</Label>}
          </g>;
        })}
      </>;
    }}</Canvas>
    <figcaption>
      Remove the last of three ordered points, then restore its label. Each of the four prefixes counts once; the
      {' '}{extras} prefixes marked +1 also extend the other way, giving 4 + {extras} = {patterns.length} full patterns.
      Prefix 10 cannot extend to 101. The prefixes that extend both ways, 00, 01 and 11, do not include 10: that
      second collection can no longer realize every labelling of two points, which is the drop in capacity the
      recurrence uses.
    </figcaption>
  </figure>;
}

/* ============================================ §6 · the ghost sample */

export function GhostSampleFigure() {
  const collapse = ghostCollapse();
  const describe = `Training inputs at ${collapse.training.join(', ')} as filled neutral circles; ghost inputs at ${collapse.ghost.join(', ')} `
    + `as open peach squares; the combined ${collapse.combinedSize} inputs on the bottom lane.`;
  return <figure className="pac-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => 3 * 2.2 * fs + 0.6 * fs + axisFoot(fs)}>{({ width: W, fs }) => {
      const gutter = textWidth('combined', fs) + 12;
      const sx = axisScale([0, 1], [gutter + 8, W - 12]);
      const laneY = index => 1.1 * fs + index * 2.2 * fs;
      const bottom = laneY(2) + 1.1 * fs + 0.6 * fs;
      const training = (x, y) => <circle key={`t${x}${y}`} cx={sx(x)} cy={y} r="5.5" fill={ink.neutral} />;
      const ghost = (x, y) => <rect key={`g${x}${y}`} x={sx(x) - 5} y={y - 5} width="10" height="10" fill={ink.ground} stroke={ink.peach} strokeWidth="2" />;
      return <>
        {['training', 'ghost', 'combined'].map((name, index) => <g key={name}>
          <Label x={2} y={laneY(index) + 0.35 * fs} fill={name === 'ghost' ? ink.peach : ink.text}>{name}</Label>
          <line x1={sx(0)} x2={sx(1)} y1={laneY(index)} y2={laneY(index)} stroke={ink.grid} />
        </g>)}
        {collapse.training.map(x => training(x, laneY(0)))}
        {collapse.ghost.map(x => ghost(x, laneY(1)))}
        {collapse.combined.map(entry => (entry.from === 'training' ? training(entry.x, laneY(2)) : ghost(entry.x, laneY(2))))}
        <Axes box={{ left: sx(0), right: sx(1), top: bottom, bottom }} sx={sx} sy={() => bottom} xTicks={[0, 0.25, 0.5, 0.75, 1]}
          yTicks={[]} fs={fs} width={W} formatX={value => (Number.isInteger(value) ? String(value) : asInput(value).replace(/^0/, ''))} xTitle="input x" />
      </>;
    }}</Canvas>
    <figcaption>
      On the {collapse.combinedSize} combined inputs the interval class realizes
      exactly {collapse.patternCount} distinct rows out of {collapse.allBinary.toLocaleString('en-US')} possible ones,
      the closed form 1 + n(n + 1)/2 giving the same {collapse.patternCountFormula}. Every interval whose endpoints fall
      between the same two inputs collapses to one row. On the training inputs alone there
      are {collapse.trainingOnlyPatternCount}, and that smaller, sample-dependent number may not be substituted for K
      in the finite-family theorem: the data chose it.
    </figcaption>
    <Table caption="The first six rows the class realizes on the combined inputs, in input order"
      headings={['Row', 'Pattern on the combined inputs']}
      rows={collapse.sample.map((pattern, index) => [`row ${index + 1}`, pattern.join('')])} />
  </figure>;
}

/* =============================================== §7 · the explicit VC bound */

const BOUND_SERIES = [
  { d: 1, colour: ink.cyan, dash: '4 3' },
  { d: 2, colour: ink.blue, dash: undefined },
  { d: 10, colour: ink.peach, dash: '8 4' },
];

export function BoundCurveFigure() {
  const delta = boundGrid.delta;
  const sizes = [];
  for (let exponent = 2; exponent <= 5.0001; exponent += 0.125) sizes.push(Math.round(10 ** exponent));
  const top = Math.ceil(Math.max(...BOUND_SERIES.map(series => vcRadius(series.d, 100, delta))) * 2) / 2;
  const sufficient = realizableSufficientTable();
  const table = BOUND_SERIES.flatMap(series => boundGrid.sizes.map(n => ({ d: series.d, n, radius: vcRadius(series.d, n, delta) })));
  const describe = `The raw radius against sample size n from 100 to 100,000 on a logarithmic axis, for d = 1, 2 and 10, with δ = ${asInput(delta)}. `
    + `Everything above radius 1 is hatched: vacuous. At n = 100 all three curves are above 1; d = 10 is still above 1 at n = 1,000.`;
  return <figure className="pac-figure">
    <Key items={[
      ...BOUND_SERIES.map(series => ({ name: `d = ${series.d}`, colour: series.colour, dash: series.dash })),
      { name: 'radius above 1: vacuous', colour: ink.muted, line: false, mark: 'hatch' },
    ]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => axisHead(fs) + Math.max(180, Math.min(270, 0.55 * W)) + axisFoot(fs)}>{({ width: W, fs }) => {
      const box = { left: textWidth('3.5', fs) + 12, right: W - 10, top: axisHead(fs), bottom: axisHead(fs) + Math.max(180, Math.min(270, 0.55 * W)) };
      const sx = axisScale([100, 100000], [box.left + 4, box.right - 4], true);
      const sy = axisScale([0, top], [box.bottom, box.top]);
      return <>
        <rect x={box.left} y={box.top} width={box.right - box.left} height={sy(1) - box.top} fill="#121315" />
        <Hatch x={box.left} y={box.top} width={box.right - box.left} height={sy(1) - box.top} colour="#2c2f33" step={7} />
        <line x1={box.left} x2={box.right} y1={sy(1)} y2={sy(1)} stroke={ink.muted} strokeWidth="1.2" strokeDasharray="3 3" />
        {BOUND_SERIES.map(series => <polyline key={series.d} fill="none" stroke={series.colour} strokeWidth="2.4" strokeDasharray={series.dash}
          points={polyline(sizes.map(n => [sx(n), sy(vcRadius(series.d, n, delta))]))} />)}
        <Axes box={box} sx={sx} sy={sy} xTicks={[100, 1000, 10000, 100000]} yTicks={niceRadiusTicks(top)} fs={fs} width={W}
          formatX={value => value.toLocaleString('en-US')} formatY={value => round(value, 1)} xTitle="n examples (log scale)" yTitle="radius" />
      </>;
    }}</Canvas>
    <Table caption="The same expression evaluated exactly, at the four sizes the lesson quotes"
      headings={['d', 'n', 'raw radius', 'stronger than the trivial bound?']}
      rows={table.map(row => [String(row.d), row.n.toLocaleString('en-US'), fixed(row.radius, 6), row.radius < 1 ? 'yes' : 'no, vacuous'])} />
    <Table caption="A different question: the classical realizable sufficient sample size, the larger of (4/ε)log₂(2/δ) and (8d/ε)log₂(13/ε)"
      headings={['d', 'ε', 'δ', 'sufficient n']}
      rows={sufficient.map(row => [String(row.d), asInput(row.epsilon), asInput(row.delta), row.sufficientN.toLocaleString('en-US')])} />
  </figure>;
}

function niceRadiusTicks(top) {
  const ticks = [];
  for (let value = 0; value <= top + 1e-9; value += 1) ticks.push(Number(value.toFixed(1)));
  return ticks;
}

/* ===================================== §8 · risks across training draws */

export function SimulationFigure() {
  const rows = pacData.simulation.rows;
  const epsilon = pacData.simulation.epsilon;
  const lowest = Math.min(...rows.map(row => row.riskQuantiles[0]));
  const highest = Math.max(...rows.map(row => row.riskQuantiles[2]));
  const yDomain = [10 ** Math.floor(Math.log10(lowest)), 10 ** Math.ceil(Math.log10(highest))];
  const describe = `Five vertical bars, one per training size ${rows.map(row => row.n).join(', ')}, on a logarithmic risk axis. `
    + `Each spans the 5th to 95th percentile of the fitted intervals' exact risks over ${rows[0].repetitions.toLocaleString('en-US')} draws; `
    + `a crossbar marks the median and a diamond the mean. The dashed amber line is ε = ${asInput(epsilon)}.`;
  return <figure className="pac-figure">
    <Key items={[
      { name: '5th–95th percentile', colour: ink.neutral },
      { name: 'median', colour: ink.violet },
      { name: 'mean', colour: ink.blue, line: false, mark: 'diamond' },
      { name: `ε = ${asInput(epsilon)}`, colour: ink.amber, dash: '5 3' },
    ]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => axisHead(fs) + Math.max(180, Math.min(260, 0.55 * W)) + axisFoot(fs)}>{({ width: W, fs }) => {
      const box = { left: textWidth('0.001', fs) + 12, right: W - 10, top: axisHead(fs), bottom: axisHead(fs) + Math.max(180, Math.min(260, 0.55 * W)) };
      const sx = axisScale([rows[0].n, rows[rows.length - 1].n], [box.left + 2.2 * fs, box.right - 2.2 * fs], true);
      const sy = axisScale(yDomain, [box.bottom, box.top], true);
      return <>
        <line x1={box.left} x2={box.right} y1={sy(epsilon)} y2={sy(epsilon)} stroke={ink.amber} strokeWidth="1.8" strokeDasharray="5 3" />
        {rows.map(row => {
          const x = sx(row.n);
          const [low, median, high] = row.riskQuantiles;
          const my = sy(row.meanTrueError);
          return <g key={row.n}>
            <line x1={x} x2={x} y1={sy(low)} y2={sy(high)} stroke={ink.neutral} strokeWidth="2" />
            <line x1={x - 8} x2={x + 8} y1={sy(median)} y2={sy(median)} stroke={ink.violet} strokeWidth="2.6" />
            <path d={`M${x} ${my - 5.5} L${x + 5.5} ${my} L${x} ${my + 5.5} L${x - 5.5} ${my} Z`} fill={ink.blue} />
          </g>;
        })}
        <Axes box={box} sx={sx} sy={sy} xTicks={rows.map(row => row.n)} yTicks={[0.001, 0.01, 0.1, 1].filter(v => v >= yDomain[0] && v <= yDomain[1])}
          fs={fs} width={W} formatX={value => String(value)} formatY={value => String(value)} xTitle="training size n (log scale)" yTitle="exact risk (log scale)" />
      </>;
    }}</Canvas>
    <Table caption="Summary of the 1,000 draws at each n. The bound and the observed frequency are different objects."
      headings={['n', 'draws above ε', 'of', 'mean risk', '5th / 50th / 95th percentile', 'two-strip bound']}
      rows={rows.map(row => [String(row.n), String(row.failureCount), row.repetitions.toLocaleString('en-US'),
        fixed(row.meanTrueError, 6), row.riskQuantiles.map(value => fixed(value, 4)).join(' / '),
        row.twoStripBound >= 1 ? '1, trivial' : fixed(row.twoStripBound, 7)])} />
  </figure>;
}

/* ===================================== §8 · measured learning curves */

const CURVE_INK = { logistic_regression: ink.cyan, rbf_svc: ink.blue, depth5_tree: ink.violet };
const SHORT = { logistic_regression: 'logistic regression', rbf_svc: 'RBF SVC', depth5_tree: 'depth-5 tree' };

export function LearningCurveFigure() {
  const { rows, sizes, labels, developmentN } = pacData.learningCurves;
  const [shown, setShown] = useState('all');
  const models = Object.keys(labels);
  const series = models.flatMap(model => ['train', 'development'].map(kind => ({
    model, kind,
    points: rows.filter(row => row.model === model).map(row => [row.n,
      kind === 'train' ? 1 - row.trainCorrect / row.n : 1 - row.developmentCorrect / row.developmentN]),
  })));
  const top = Math.ceil(Math.max(...series.flatMap(entry => entry.points.map(point => point[1]))) * 40) / 40;
  const visible = shown === 'all' ? series.filter(entry => entry.kind === 'development') : series.filter(entry => entry.model === shown);
  const describe = shown === 'all'
    ? `Development error against training size, ${sizes.join(', ')}, for all three procedures on one axis: `
      + visible.map(entry => `${SHORT[entry.model]} ${entry.points.map(point => point[1].toFixed(4)).join(', ')}`).join('; ')
    : `${labels[shown]}: training error (dashed, squares) and development error (solid, circles) against training size: `
      + visible.map(entry => `${entry.kind} ${entry.points.map(point => point[1].toFixed(4)).join(', ')}`).join('; ');
  return <figure className="pac-figure">
    <Key items={shown === 'all'
      ? models.map(model => ({ name: `${SHORT[model]}, development`, colour: CURVE_INK[model], mark: 'dot' }))
      : [{ name: `${SHORT[shown]}, training`, colour: CURVE_INK[shown], dash: '5 3', mark: 'square' },
        { name: `${SHORT[shown]}, development`, colour: CURVE_INK[shown], mark: 'dot' }]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => axisHead(fs) + Math.max(180, Math.min(260, 0.55 * W)) + axisFoot(fs)}>{({ width: W, fs }) => {
      const box = { left: textWidth('0.20', fs) + 12, right: W - 10, top: axisHead(fs), bottom: axisHead(fs) + Math.max(180, Math.min(260, 0.55 * W)) };
      const sx = axisScale([sizes[0], sizes[sizes.length - 1]], [box.left + 1.4 * fs, box.right - 1.4 * fs], true);
      const sy = axisScale([0, top], [box.bottom, box.top]);
      const yTicks = [0, 0.05, 0.1, 0.15, 0.2, 0.25].filter(value => value <= top + 1e-9);
      return <>
        {visible.map(entry => {
          const colour = CURVE_INK[entry.model];
          const train = entry.kind === 'train';
          return <g key={`${entry.model}-${entry.kind}`}>
            <polyline fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={train ? '5 3' : undefined}
              points={polyline(entry.points.map(([n, value]) => [sx(n), sy(value)]))} />
            {entry.points.map(([n, value]) => (train
              ? <rect key={n} x={sx(n) - 4} y={sy(value) - 4} width="8" height="8" fill={ink.ground} stroke={colour} strokeWidth="1.8" />
              : <circle key={n} cx={sx(n)} cy={sy(value)} r="4" fill={colour} />))}
          </g>;
        })}
        <Axes box={box} sx={sx} sy={sy} xTicks={sizes} yTicks={yTicks} fs={fs} width={W}
          formatX={value => String(value)} formatY={value => value.toFixed(2)} xTitle="training examples (log scale)" yTitle="error" />
      </>;
    }}</Canvas>
    <div className="pac-controls">
      <button type="button" aria-pressed={shown === 'all'} onClick={() => setShown('all')}>All three, development</button>
      {models.map(model => <button key={model} type="button" aria-pressed={shown === model} onClick={() => setShown(model)}>{SHORT[model]}</button>)}
    </div>
    <p className="pac-readout" aria-live="polite">
      {shown === 'all'
        ? `All three development curves on one axis, each over the same ${developmentN} development rows. Choose a procedure to add its training curve.`
        : `${labels[shown]}. The dashed curve with squares is its training error on the prefix it was fitted to; the solid curve is its error on the ${developmentN} development rows.`}
    </p>
    <Table caption="Every measured count. Training denominators vary with n; the development denominator does not."
      headings={['procedure', 'n', 'training correct', 'development correct', 'development error']}
      rows={rows.map(row => [SHORT[row.model], String(row.n), `${row.trainCorrect}/${row.n}`,
        `${row.developmentCorrect}/${row.developmentN}`, fixed(1 - row.developmentCorrect / row.developmentN, 4)])} />
  </figure>;
}

/* ===================================== §10 · one parameter, every labelling */

export function SineFigure({ labels }) {
  const witness = sineWitness(labels);
  const radius = 34;
  const size = 2 * radius + 12;
  const centre = size / 2;
  return <figure className="pac-figure">
    <div className="pac-panels is-wide">
      {witness.cycleValues.map((cycle, index) => {
        const angle = 2 * Math.PI * cycle;
        const mx = centre + radius * Math.cos(angle);
        const my = centre - radius * Math.sin(angle);
        const positive = witness.predicted[index] === 1;
        return <figure key={index}>
          <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`At x = ${witness.points[index]} the cycle r·x mod 1 is ${witness.cycles[index]}, `
            + `in the ${positive ? 'upper, positive' : 'lower, negative'} half, so the rule predicts ${positive ? 1 : 0}.`}>
            <path d={`M ${centre - radius} ${centre} A ${radius} ${radius} 0 0 1 ${centre + radius} ${centre} Z`} fill={ink.blueFill} stroke={ink.blue} strokeWidth="1" />
            <path d={`M ${centre - radius} ${centre} A ${radius} ${radius} 0 0 0 ${centre + radius} ${centre} Z`} fill={ink.roseFill} stroke={ink.rose} strokeWidth="1" />
            <line x1={centre - radius} y1={centre} x2={centre + radius} y2={centre} stroke={ink.neutral} />
            <line x1={centre} y1={centre} x2={mx} y2={my} stroke={ink.amber} strokeWidth="2" />
            <circle cx={mx} cy={my} r="3.6" fill={ink.amber} />
          </svg>
          <figcaption>x = {witness.points[index]}: {witness.cycles[index]}, {positive ? 'upper' : 'lower'} half → {positive ? 1 : 0}</figcaption>
        </figure>;
      })}
    </div>
    <Key items={[
      { name: 'upper half: sin(θx) ≥ 0, predicts 1', colour: ink.blue, line: false, mark: 'block', fill: ink.blueFill },
      { name: 'lower half: sin(θx) < 0, predicts 0', colour: ink.rose, line: false, mark: 'block', fill: ink.roseFill },
      { name: 'where r·x mod 1 lands', colour: ink.amber },
    ]} />
  </figure>;
}

/* ================================ §10 · fat-shattering margin at one input */

export function FatMarginFigure() {
  const threshold = 0.5;
  const margin = 0.1;
  const outputs = [
    { value: 0.35, text: '.35', kind: 'negative' },
    { value: 0.55, text: '.55', kind: 'gap' },
    { value: 0.65, text: '.65', kind: 'positive' },
  ];
  const describe = 'A function-output axis from .3 to .7 at one fixed input. The amber dashed line is the threshold .5; the hatched band from .4 to .6 '
    + 'is the margin gap of width γ = .1 on each side. Output .65 (blue circle) clears the positive side; .35 (open square) clears the negative side; '
    + '.55 (rose ring) is above the threshold but inside the gap, so it counts for neither side.';
  return <figure className="pac-figure">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => 2.2 * fs + 3.2 * fs + axisFoot(fs)}>{({ width: W, fs }) => {
      const sx = axisScale([0.3, 0.7], [16, W - 16]);
      const y = 2.2 * fs + 1.2 * fs;
      const bottom = y + 2 * fs;
      return <>
        <rect x={sx(threshold - margin)} y={y - 1.2 * fs} width={sx(threshold + margin) - sx(threshold - margin)} height={2.4 * fs} fill="#141518" />
        <Hatch x={sx(threshold - margin)} y={y - 1.2 * fs} width={sx(threshold + margin) - sx(threshold - margin)} height={2.4 * fs} colour="#2c2f33" step={7} />
        <line x1={sx(threshold)} x2={sx(threshold)} y1={y - 1.2 * fs} y2={bottom} stroke={ink.amber} strokeWidth="2" strokeDasharray="5 3" />
        <Label x={sx(threshold)} y={fs} anchor="middle" fill={ink.amber}>threshold .5</Label>
        <line x1={sx(0.3)} x2={sx(0.7)} y1={y} y2={y} stroke={ink.axis} />
        {outputs.map(output => <g key={output.text}>
          {output.kind === 'positive' && <circle cx={sx(output.value)} cy={y} r="7" fill={ink.blue} />}
          {output.kind === 'negative' && <rect x={sx(output.value) - 6.5} y={y - 6.5} width="13" height="13" fill={ink.ground} stroke={ink.neutral} strokeWidth="2" />}
          {output.kind === 'gap' && <circle cx={sx(output.value)} cy={y} r="7" fill={ink.ground} stroke={ink.rose} strokeWidth="2.4" />}
        </g>)}
        <Axes box={{ left: sx(0.3), right: sx(0.7), top: bottom, bottom }} sx={sx} sy={() => bottom} xTicks={[0.3, 0.35, 0.4, 0.5, 0.55, 0.6, 0.65, 0.7]
          .filter(value => W > 30 * fs || [0.3, 0.4, 0.5, 0.6, 0.7].includes(value))} yTicks={[]} fs={fs} width={W}
          formatX={value => asInput(value).replace(/^0/, '')} xTitle="function output f(x)" />
      </>;
    }}</Canvas>
    <Key items={[
      { name: 'f(x) = .65 ≥ .6: counts on the positive side', colour: ink.blue, line: false, mark: 'dot' },
      { name: 'f(x) = .35 ≤ .4: counts on the negative side', colour: ink.neutral, line: false, mark: 'square' },
      { name: 'f(x) = .55: above .5 but inside the gap', colour: ink.rose, line: false, mark: 'ring' },
      { name: 'margin gap .4 to .6', colour: ink.muted, line: false, mark: 'hatch' },
    ]} />
  </figure>;
}
