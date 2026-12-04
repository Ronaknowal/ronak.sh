import { useMemo, useState } from 'react';
import { categoricalCoTraining, coTrainingRows, graphDefault, propagateGraph, prototypeTraining } from '../../data/semi-supervised-models.js';
import { banknotePool } from '../../data/semi-supervised-banknote-view.js';
import { Investigation } from './LessonInvestigation.jsx';
import { ChainRow, chainRowHeight } from './SemiSupervisedFigures.jsx';
import { Arrow, Canvas, Cross, Diamond, Key, Label, Mark, Slider, classInk, ink, round, textWidth } from './SemiSupervisedShared.jsx';
import './semi-supervised.css';

const side = value => (value === null || value === undefined ? 'no evidence' : Math.abs(value - 0.5) < 1e-9 ? 'a tie' : value < 0.5 ? 'class 0' : 'class 1');

/* ============================================================ §2 · edit one edge of the chain */

const edgeNames = { AB: 'A–B', BC: 'B–C', CD: 'C–D', BD: 'B–D shortcut' };
const edgeEnds = { AB: [0, 1], BC: [1, 2], CD: [2, 3], BD: [1, 3] };
const startWeights = { AB: 1, BC: 1, CD: 1, BD: 0 };

export function GraphLab() {
  const [weights, setWeights] = useState(startWeights);
  const [selected, setSelected] = useState('BD');
  const [mode, setMode] = useState('hard');
  const graph = { nodes: graphDefault.nodes, edges: Object.entries(weights).filter(([, w]) => w > 0).map(([key, w]) => [...edgeEnds[key], w]) };
  const result = propagateGraph(graph, mode, 0.8);
  const scores = result.scores;
  const label = `The chain A–B–C–D with edge weights ${Object.entries(weights).map(([k, w]) => `${edgeNames[k]} ${w}`).join(', ')}. ${mode === 'hard' ? 'Hard clamping' : 'Soft spreading, alpha 0.8'}. Class-1 scores: ${scores.map((s, i) => `${graphDefault.nodes[i].name} ${s === null ? 'no evidence' : round(s, 4)}`).join(', ')}.`;
  const neighbours = index => Object.entries(weights).filter(([key, w]) => w > 0 && edgeEnds[key].includes(index))
    .map(([key, w]) => `${w} × ${graphDefault.nodes[edgeEnds[key].find(j => j !== index)].name}`);
  return <Investigation id="ssl-graph" kicker="Investigation" title="Change one edge weight and watch B and C">
    <Key items={[
      { name: 'blue share: class 0', mark: 'block', colour: ink.class0 },
      { name: 'peach share: class-1 score', mark: 'block', colour: ink.class1 },
      { name: 'selected edge', mark: 'line', colour: ink.focus },
    ]} />
    <Canvas label={label} maxWidth={560} height={(W, fs) => chainRowHeight(fs, true, false) + 4}>{({ width: W, fs }) =>
      <ChainRow W={W} fs={fs} y0={0} weights={weights} scores={scores} showShortcut selected={selected} onSelect={setSelected}
        observed={[true, false, false, true]} />}</Canvas>
    <div className="ssl-controls">
      <label className="ssl-field"><span>Edge</span>
        <select value={selected} onChange={event => setSelected(event.target.value)}>
          {Object.entries(edgeNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      </label>
      <Slider label={`${edgeNames[selected]} weight`} value={weights[selected]} min={0} max={3} step={1} format={v => round(v)}
        onChange={value => setWeights(current => ({ ...current, [selected]: value }))} />
      <div className="ssl-controls" role="group" aria-label="Anchoring">
        <button type="button" aria-pressed={mode === 'hard'} onClick={() => setMode('hard')}>Hard clamping</button>
        <button type="button" aria-pressed={mode === 'soft'} onClick={() => setMode('soft')}>Soft, α = 0.8</button>
        <button type="button" onClick={() => { setWeights(startWeights); setSelected('BD'); setMode('hard'); }}>Reset</button>
      </div>
    </div>
    <p className="ssl-readout" aria-live="polite">
      B = {round(scores[1], 4)} ({side(scores[1])}) and C = {round(scores[2], 4)} ({side(scores[2])}).{' '}
      {scores[1] === null
        ? 'No path joins B to an observed endpoint, so nothing fixes its value. '
        : `B averages ${neighbours(1).join(' + ') || 'nothing'}; C averages ${neighbours(2).join(' + ') || 'nothing'}. `}
      {mode === 'soft' ? `With soft anchoring the endpoints move too: A reads ${round(scores[0], 4)} and D reads ${round(scores[3], 4)}.` : 'A and D stay at their observed 0 and 1.'}
    </p>
  </Investigation>;
}

/* ============================================================ §4 · self-training, round by round */

const observedPoints = [{ x: -2, label: 0 }, { x: 2, label: 1 }];
const fixedPool = [-1, 0, 1];
const queryX = 1.25;
const domain = [-3.5, 10.5];

function selfTrainingRows(movable) {
  const model = prototypeTraining({ observed: observedPoints, pool: [...fixedPool, movable], threshold: 0.8, query: queryX });
  const rows = [{ title: 'Start: two observed labels', points: observedPoints.map((p, i) => ({ ...p, origin: 'observed', id: `L${i}` })), remaining: [...fixedPool, movable].map((x, i) => ({ x, id: `U${i}` })), means: model.initial }];
  model.history.forEach(round => {
    if (!round.accepted.length) return;
    rows.push({ title: `Round ${round.round}: accepts ${round.accepted.map(p => roundText(p.x)).join(', ')}`, points: round.points, remaining: round.remaining, means: round.after });
  });
  return { model, rows };
}
const roundText = value => round(value, 2);
const boundaryOf = means => (Math.abs(means[0] - means[1]) < 1e-12 ? null : (means[0] + means[1]) / 2);

function SelfTrainingDrawing({ rows }) {
  const rowH = fs => 6.2 * fs;
  const label = `Self-training trace on a number line from −3.5 to 10.5. ${rows.map(r => `${r.title}; prototypes ${round(r.means[0], 4)} and ${round(r.means[1], 4)}; boundary ${round(boundaryOf(r.means), 4)}`).join('. ')}. The query at 1.25 is never used for fitting.`;
  return <Canvas label={label} maxWidth={640} height={(W, fs) => rows.length * rowH(fs) + 2.4 * fs}>{({ width: W, fs }) => {
    const sx = x => 8 + (x - domain[0]) / (domain[1] - domain[0]) * (W - 16);
    const out = rows.map((row, i) => {
      const top = i * rowH(fs);
      const y = top + 3.0 * fs;
      const crossY = top + 1.95 * fs;
      const diamondY = top + 4.05 * fs;
      const boundary = boundaryOf(row.means);
      return <g key={i}>
        <Label x={2} y={top + fs} fill={ink.light}>{row.title}</Label>
        <line x1={sx(domain[0])} x2={sx(domain[1])} y1={y} y2={y} stroke={ink.guide} strokeWidth="1.2" />
        {boundary !== null && <line x1={sx(boundary)} x2={sx(boundary)} y1={crossY - 0.55 * fs} y2={diamondY + 0.5 * fs} stroke={ink.focus} strokeWidth="2" strokeDasharray="5 3" />}
        {row.means.map((mean, c) => <Cross key={c} x={sx(mean)} y={crossY} size={5} colour={classInk(c)} />)}
        {row.remaining.map(p => <Mark key={p.id} x={sx(p.x)} y={y} kind="unlabeled" r={6} />)}
        {row.points.map(p => <Mark key={p.id} x={sx(p.x)} y={y} label={p.label} kind={p.origin === 'observed' ? 'observed' : 'pseudo'} r={6} />)}
        <Diamond x={sx(queryX)} y={diamondY} r={5.5} />
        <Label x={2} y={top + 5.45 * fs}>μ₀ {round(row.means[0], 3)} · μ₁ {round(row.means[1], 3)} · boundary {round(boundary, 3)}</Label>
      </g>;
    });
    const axisY = rows.length * rowH(fs) + 0.3 * fs;
    return <>{out}
      <line x1={sx(domain[0])} x2={sx(domain[1])} y1={axisY} y2={axisY} stroke={ink.axis} strokeWidth="1.2" />
      {[-2, 0, 2, 4, 6, 8, 10].map(v => <g key={v}>
        <line x1={sx(v)} x2={sx(v)} y1={axisY} y2={axisY + 5} stroke={ink.axis} />
        <Label x={sx(v)} y={axisY + 5 + fs} anchor="middle">{round(v)}</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

export function SelfTrainingLab() {
  const [movable, setMovable] = useState(3);
  const { model, rows } = useMemo(() => selfTrainingRows(movable), [movable]);
  const stopped = model.history.at(-1);
  const queryText = value => (value === 'tie' ? 'a tie' : `class ${value}`);
  return <Investigation id="ssl-self-training" kicker="Investigation" title="Move one unlabelled point and watch the boundary">
    <Key items={[
      { name: 'class 0', mark: 'class0' }, { name: 'class 1', mark: 'class1' },
      { name: 'observed label (solid, either class)', mark: 'neutral' }, { name: 'model guess (dashed, either class)', mark: 'neutral', kind: 'pseudo' },
      { name: 'not yet labelled', mark: 'unlabeled' }, { name: 'prototype μ', mark: 'cross', colour: ink.neutral },
      { name: 'boundary', mark: 'line', colour: ink.focus, dash: '5 3' }, { name: 'query 1.25', mark: 'diamond', colour: ink.query },
    ]} />
    <SelfTrainingDrawing rows={rows} />
    <div className="ssl-controls">
      <Slider label="Fourth unlabelled point" value={movable} min={-3} max={10} step={0.25} format={v => round(v, 2)} onChange={setMovable} />
      <button type="button" onClick={() => setMovable(3)}>Reset</button>
    </div>
    <p className="ssl-readout" aria-live="polite">
      {rows.length - 1 === 0 ? 'No unlabelled point reaches a 0.8 score in the first round, so the observed-only model is returned unchanged. ' : `${rows.length - 1} accepting round${rows.length > 2 ? 's' : ''}. `}
      {stopped && !stopped.accepted.length && rows.length > 1 ? `Round ${stopped.round} finds nothing above 0.8 and stops. ` : ''}
      {rows.length > 1 ? `The boundary moves from 0 to ${round(model.finalBoundary, 4)}. ` : ''}
      The query at 1.25 is {queryText(model.beforeQuery)} under the observed-only prototypes and {queryText(model.afterQuery)} at the end.
    </p>
  </Investigation>;
}

/* ============================================================ §5 · co-training, round by round */

const roundStyle = [
  { colour: ink.cyan, dash: undefined },
  { colour: ink.light, dash: '6 3' },
  { colour: ink.neutral, dash: '2 3' },
  { colour: ink.muted, dash: '1 3' },
];

function CoTrainingDrawing({ result, upTo }) {
  const rows = coTrainingRows;
  const state = upTo === 0 ? null : result.history[upTo - 1];
  const labels = state ? state.labelsAfter : [rows.map(r => r.label), rows.map(r => r.label)];
  const provenance = state ? state.provenance : [0, 1].map(() => rows.map(r => (r.label === null ? null : { kind: 'observed' })));
  const offers = result.history.slice(0, upTo).flatMap(h => h.offers.map(o => ({ ...o, round: h.round })));
  const conflicts = upTo > 0 ? new Set(result.history[upTo - 1].conflicts) : new Set();
  const describe = `Seven rows, each with a view-1 colour on the left and a view-2 shape on the right. After ${upTo} round${upTo === 1 ? '' : 's'}: ${rows.map((r, i) => `row ${i} ${r.views[0]} ${labels[0][i] ?? 'unknown'}, ${r.views[1]} ${labels[1][i] ?? 'unknown'}`).join('; ')}. Transfers so far: ${offers.map(o => `round ${o.round}, row ${o.row}, view ${o.donor + 1} to view ${o.recipient + 1}, label ${o.label}`).join('; ') || 'none'}.${conflicts.size ? ` Row ${[...conflicts].join(', ')} is a conflict.` : ''}`;
  const rowH = fs => 2.9 * fs;
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => 1.8 * fs + rows.length * rowH(fs) + 4}>{({ width: W, fs }) => {
    const idW = textWidth('row', fs) + 6;
    const cellW = Math.min(textWidth('triangle', fs) + 2.1 * fs, (W - idW) * 0.34);
    const leftX = idW;
    const rightX = W - cellW - 1;
    const cellH = 1.7 * fs;
    const out = [
      <Label key="h0" x={2} y={fs}>row</Label>,
      <Label key="h1" x={leftX} y={fs}>view 1</Label>,
      <Label key="h2" x={rightX} y={fs}>view 2</Label>,
    ];
    rows.forEach((row, i) => {
      const top = 1.8 * fs + i * rowH(fs);
      const cy = top + rowH(fs) / 2;
      const linkA = leftX + cellW;
      const linkB = rightX;
      out.push(<Label key={`id${i}`} x={2} y={cy + 0.35 * fs}>{i}</Label>);
      out.push(<line key={`l${i}`} x1={linkA} x2={linkB} y1={cy} y2={cy} stroke={ink.guide} strokeWidth="1.2" />);
      [0, 1].forEach(view => {
        const x = view === 0 ? leftX : rightX;
        const value = labels[view][i];
        const kind = value === null ? 'unlabeled' : provenance[view][i]?.kind === 'observed' ? 'observed' : 'pseudo';
        out.push(<rect key={`c${i}${view}`} x={x} y={cy - cellH / 2} width={cellW} height={cellH} rx="3" fill="none" stroke={ink.axis} strokeWidth="1.2" />);
        out.push(<Mark key={`m${i}${view}`} x={x + 0.75 * fs} y={cy} label={value} kind={kind} r={0.36 * fs} />);
        out.push(<Label key={`t${i}${view}`} x={x + 1.45 * fs} y={cy + 0.35 * fs} fill={ink.light}>{row.views[view]}</Label>);
      });
      offers.filter(o => o.row === i).forEach(o => {
        const style = roundStyle[Math.min(o.round - 1, roundStyle.length - 1)];
        const rightward = o.donor === 0;
        const yy = cy + (rightward ? -0.42 : 0.42) * fs;
        const from = rightward ? linkA + 3 : linkB - 3;
        const to = rightward ? linkB - 3 : linkA + 3;
        const ly = rightward ? cy - 0.62 * fs : cy + 1.25 * fs;
        out.push(<Arrow key={`o${i}${o.round}${o.donor}`} x1={from} y1={yy} x2={to} y2={yy} colour={style.colour} dash={style.dash} width={2} head={6} />);
        out.push(<Label key={`ol${i}${o.round}${o.donor}`} x={(linkA + linkB) / 2 + (rightward ? -1 : 1) * 0.9 * fs} y={ly} anchor="middle" fill={style.colour} size={Math.max(12, 0.8 * fs)}>{`R${o.round}`}</Label>);
      });
      if (conflicts.has(i)) {
        out.push(<Cross key={`x${i}`} x={(linkA + linkB) / 2} y={cy} size={5} colour={ink.wrong} />);
        out.push(<Label key={`xl${i}`} x={(linkA + linkB) / 2} y={cy - 0.6 * fs} anchor="middle" fill={ink.wrong} size={Math.max(12, 0.8 * fs)}>conflict</Label>);
      }
    });
    return <>{out}</>;
  }}</Canvas>;
}

export function CoTrainingLab() {
  const result = useMemo(() => categoricalCoTraining(coTrainingRows), []);
  const last = result.history.length;
  const [upTo, setUpTo] = useState(2);
  const state = upTo > 0 ? result.history[upTo - 1] : null;
  const ruleText = rules => Object.entries(rules).map(([category, value]) => `${category} → ${value}`).join(', ');
  const rulesNow = state ? state.rulesAfter : result.history[0].rulesBefore;
  return <Investigation id="ssl-co-training" kicker="Investigation" title="Step the two views through their exchange rounds">
    <Key items={[
      { name: 'class 0', mark: 'class0' }, { name: 'class 1', mark: 'class1' },
      { name: 'observed label (solid, either class)', mark: 'neutral' }, { name: 'received label (dashed, either class)', mark: 'neutral', kind: 'pseudo' },
      { name: 'no label yet', mark: 'unlabeled' }, { name: 'round-1 transfer', mark: 'line', colour: roundStyle[0].colour },
      { name: 'round-2 transfer', mark: 'line', colour: roundStyle[1].colour, dash: roundStyle[1].dash },
      { name: 'round-3 transfer', mark: 'line', colour: roundStyle[2].colour, dash: roundStyle[2].dash },
      { name: 'conflict', mark: 'cross', colour: ink.wrong },
    ]} />
    <CoTrainingDrawing result={result} upTo={upTo} />
    <div className="ssl-controls">
      <button type="button" disabled={upTo === 0} onClick={() => setUpTo(upTo - 1)}>Back one round</button>
      <button type="button" disabled={upTo === last} onClick={() => setUpTo(upTo + 1)}>Next round</button>
      <button type="button" onClick={() => setUpTo(2)}>Reset</button>
    </div>
    <p className="ssl-readout" aria-live="polite">
      {upTo === 0 ? 'Before round 1: only rows 0 and 1 carry observed labels. ' : `After round ${upTo} of ${last}: ${state.offers.length ? `${state.offers.length} transfer${state.offers.length === 1 ? '' : 's'} this round, ${state.offers.map(o => `row ${o.row} view ${o.donor + 1} → view ${o.recipient + 1} (${o.newCategory ? `new rule ${o.recipientCategory} → ${o.label}` : 'confirmation'})`).join('; ')}. ` : 'no transfers remain, so the loop stops. '}`}
      View 1 rules: {ruleText(rulesNow[0])}. View 2 rules: {ruleText(rulesNow[1])}.
    </p>
  </Investigation>;
}

/* ============================================================ §6 · where the banknote guesses land */

const bankX = [-2.8, 2.25];
const bankY = [-2.9, 2.0];

export function BanknoteLab() {
  const [through, setThrough] = useState(3);
  const shown = banknotePool.filter(p => p[4] > 0 && p[4] <= through);
  const wrong = shown.filter(p => p[5] !== p[2]).length;
  const waiting = banknotePool.filter(p => !p[3] && (p[4] === 0 || p[4] > through)).length;
  const label = `Scatter of the 320 training-pool rows in standardized variance (horizontal) and skewness (vertical). Six observed labels are large solid marks. Through round ${through}, ${shown.length} guesses are drawn as outlines in their guessed class colour, ${wrong} of them wrong by the offline audit and marked with rose crosses; ${waiting} rows remain unlabelled.`;
  return <Investigation id="ssl-banknote" kicker="Investigation" title="Follow the threshold-0.8 guesses round by round">
    <Key items={[
      { name: 'observed, class 0', mark: 'class0' }, { name: 'observed, class 1', mark: 'class1' },
      { name: 'guess (outline in the guessed class colour)', mark: 'neutral', kind: 'pseudo' }, { name: 'wrong guess', mark: 'cross', colour: ink.wrong },
      { name: 'still unlabelled', mark: 'unlabeled' },
    ]} />
    <Canvas label={label} maxWidth={560} height={(W, fs) => W * (bankY[1] - bankY[0]) / (bankX[1] - bankX[0]) + 5.2 * fs}>{({ width: W, fs }) => {
      const left = textWidth('−2', fs) + 12;
      const right = W - 6;
      const top = 1.6 * fs;
      const plotH = (right - left) * (bankY[1] - bankY[0]) / (bankX[1] - bankX[0]);
      const sx = x => left + (x - bankX[0]) / (bankX[1] - bankX[0]) * (right - left);
      const sy = y => top + 4 + (bankY[1] - y) / (bankY[1] - bankY[0]) * (plotH - 8);
      const base = top + plotH + 0.2 * fs;
      return <>
        <line x1={left} x2={right} y1={base} y2={base} stroke={ink.axis} />
        {[-2, -1, 0, 1, 2].map(v => <g key={v}><line x1={sx(v)} x2={sx(v)} y1={base} y2={base + 5} stroke={ink.axis} /><Label x={sx(v)} y={base + 5 + fs} anchor="middle">{round(v)}</Label></g>)}
        <Label x={right} y={base + 5 + 2.4 * fs} anchor="end">variance, standardized →</Label>
        <line x1={left - 4} x2={left - 4} y1={top} y2={base} stroke={ink.axis} />
        {[-2, -1, 0, 1].map(v => <g key={`y${v}`}><line x1={left - 9} x2={left - 4} y1={sy(v)} y2={sy(v)} stroke={ink.axis} /><Label x={left - 11} y={sy(v) + 0.35 * fs} anchor="end">{round(v)}</Label></g>)}
        <Label x={2} y={fs} fill={ink.neutral}>skewness, standardized ↑</Label>
        {banknotePool.filter(p => !p[3] && (p[4] === 0 || p[4] > through)).map((p, i) => <circle key={`u${i}`} cx={sx(p[0])} cy={sy(p[1])} r="2.6" fill="none" stroke="#6b7076" strokeWidth="1.1" />)}
        {shown.map((p, i) => p[5] === 0
          ? <circle key={`g${i}`} cx={sx(p[0])} cy={sy(p[1])} r="3.6" fill="none" stroke={ink.class0} strokeWidth="1.6" />
          : <rect key={`g${i}`} x={sx(p[0]) - 3.4} y={sy(p[1]) - 3.4} width="6.8" height="6.8" fill="none" stroke={ink.class1} strokeWidth="1.6" />)}
        {shown.filter(p => p[5] !== p[2]).map((p, i) => <Cross key={`w${i}`} x={sx(p[0])} y={sy(p[1])} size={3.6} colour={ink.wrong} width={1.8} />)}
        {banknotePool.filter(p => p[3]).map((p, i) => <Mark key={`s${i}`} x={sx(p[0])} y={sy(p[1])} label={p[2]} r={7} />)}
      </>;
    }}</Canvas>
    <div className="ssl-controls">
      <Slider label="Show guesses through round" value={through} min={0} max={7} step={1} format={v => round(v)} onChange={setThrough} />
      <button type="button" onClick={() => setThrough(3)}>Reset</button>
    </div>
    <p className="ssl-readout" aria-live="polite">
      Through round {through}: {shown.length} guesses accepted, {wrong} of them wrong in the offline audit
      {shown.length ? ` (${round(100 * wrong / shown.length, 1)}%)` : ''}; {waiting} pool rows still unlabelled.
    </p>
  </Investigation>;
}
