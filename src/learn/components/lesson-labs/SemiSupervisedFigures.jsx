import { graphDefault, propagateGraph } from '../../data/semi-supervised-models.js';
import { Arrow, Canvas, Key, Label, Mark, Table, ink, round, textWidth } from './SemiSupervisedShared.jsx';
import './semi-supervised.css';

/* ============================================================ §1 · who sees which labels */

const seedIndex = [0, 1, 2, 4, 6, 7];
const seedClass = [0, 0, 0, 1, 1, 1];

function Grid({ x, y, columns, rows, cell, fill }) {
  const out = [];
  for (let r = 0; r < rows; r += 1) for (let c = 0; c < columns; c += 1) {
    const index = r * columns + c;
    const look = fill(index);
    out.push(<rect key={index} x={x + c * cell} y={y + r * cell} width={cell - 2} height={cell - 2} rx="1.5" {...look} />);
  }
  return <g>{out}</g>;
}

/** The banknote protocol: which rows and labels each stage may read. */
export function DataAccessFigure() {
  const label = 'A vertical flow. The 320-row training pool is a grid of cells: six cells carry visible labels (three class 0, three class 1) and 314 are hidden. An arrow labelled fit leads to 7 candidate models. They score the 80 development rows, whose labels are all visible; a fixed rule keeps one model. That model scores the 80 locked test rows once and reports 72 of 80 correct. No arrow returns from the test rows to fitting or selection.';
  const layout = (W, fs) => {
    const cell = Math.max(9, Math.min(1.05 * fs, (W - 4) / 20));
    const line = 1.45 * fs;
    const arrow = 2.6 * fs;
    const box = 2.2 * fs;
    return { cell, line, arrow, box };
  };
  return <figure className="ssl-figure">
    <Key items={[
      { name: 'observed label, class 0', mark: 'class0' },
      { name: 'observed label, class 1', mark: 'class1' },
      { name: 'label hidden from fitting', mark: 'unlabeled' },
      { name: 'label used only for evaluation', mark: 'block', colour: '#5d6268' },
    ]} />
    <Canvas label={label} maxWidth={560} height={(W, fs) => {
      const { cell, line, arrow, box } = layout(W, fs);
      return 2 * line + 16 * cell + arrow + box + arrow + line + 4 * cell + arrow + box + arrow + line + 4 * cell + arrow + box + 8;
    }}>{({ width: W, fs }) => {
      const { cell, line, arrow, box } = layout(W, fs);
      const items = [];
      let y = 0;
      const title = (text, fill = ink.light) => { items.push(<Label key={`t${y}`} x={2} y={y + fs} fill={fill}>{text}</Label>); y += line; };
      const down = (text) => {
        const ax = 1.2 * fs;
        items.push(<Arrow key={`a${y}`} x1={ax} y1={y + 4} x2={ax} y2={y + arrow - 4} colour={ink.neutral} />);
        items.push(<Label key={`al${y}`} x={ax + 0.9 * fs} y={y + arrow / 2 + 0.35 * fs}>{text}</Label>);
        y += arrow;
      };
      const boxed = (text, colour = ink.light) => {
        const w = textWidth(text, fs) + 1.2 * fs;
        items.push(<rect key={`b${y}`} x={1} y={y} width={Math.min(W - 2, w)} height={box - 4} fill="none" stroke={colour} strokeWidth="1.6" rx="4" />);
        items.push(<Label key={`bl${y}`} x={0.6 * fs + 1} y={y + (box - 4) / 2 + 0.35 * fs} fill={colour}>{text}</Label>);
        y += box;
      };
      title('Training pool: 320 rows');
      title('6 labels visible, 314 hidden', ink.neutral);
      items.push(<Grid key="pool" x={1} y={y} columns={20} rows={16} cell={cell} fill={index => {
        const at = seedIndex.indexOf(index);
        if (at < 0) return { fill: '#0b0c0d', stroke: '#6b7076', strokeWidth: 1 };
        return { fill: seedClass[at] === 0 ? ink.class0 : ink.class1, stroke: ink.light, strokeWidth: 1 };
      }} />);
      y += 16 * cell;
      down('fit on 320 inputs + 6 labels');
      boxed('7 candidate models');
      down('score each candidate');
      title('Development: 80 labelled rows');
      items.push(<Grid key="dev" x={1} y={y} columns={20} rows={4} cell={cell} fill={() => ({ fill: '#5d6268' })} />);
      y += 4 * cell;
      down('keep one, by a rule fixed in advance');
      boxed('1 selected model');
      down('score once, never refit');
      title('Test: 80 labelled rows, locked');
      items.push(<Grid key="test" x={1} y={y} columns={20} rows={4} cell={cell} fill={() => ({ fill: '#5d6268' })} />);
      y += 4 * cell;
      down('report');
      boxed('72 of 80 test rows correct', ink.focus);
      return <>{items}</>;
    }}</Canvas>
  </figure>;
}

/* ============================================================ §1 · same inputs, two targets */

const sameX = [-2.2, -2, -1.8, 1.8, 2, 2.2];
const sameY = [0, 0.2, -0.2, -0.1, 0.1, 0];
const sameTargets = [[0, 0, 0, 1, 1, 1], [0, 1, 0, 1, 0, 1]];

function SamePanel({ labels, name }) {
  return <Canvas label={`${name}. Six points: three near x = −2 and three near x = 2. Target labels in order: ${labels.join(', ')}.`} maxWidth={420}
    height={(W, fs) => 0.42 * W + 2.2 * fs}>{({ width: W, height: H, fs }) => {
      const sx = x => W / 2 + x * (W / 2 - 14) / 2.6;
      const mid = (H - 2.2 * fs) / 2;
      const sy = y => mid - y * (H - 2.2 * fs) * 0.9;
      const axisY = H - 1.9 * fs;
      return <>
        <line x1="4" x2={W - 4} y1={axisY} y2={axisY} stroke={ink.axis} strokeWidth="1.2" />
        {[-2, 0, 2].map(v => <g key={v}>
          <line x1={sx(v)} x2={sx(v)} y1={axisY} y2={axisY + 5} stroke={ink.axis} />
          <Label x={sx(v)} y={axisY + 6 + fs} anchor="middle">{round(v)}</Label>
        </g>)}
        {sameX.map((x, i) => <Mark key={i} x={sx(x)} y={sy(sameY[i])} label={labels[i]} r={7} />)}
      </>;
    }}</Canvas>;
}

export function SameInputsFigure() {
  return <figure className="ssl-figure">
    <Key items={[{ name: 'class 0', mark: 'class0' }, { name: 'class 1', mark: 'class1' }]} />
    <div className="ssl-panels">
      <div><p className="ssl-panel-name">Target rule 1: labels follow the groups</p><SamePanel labels={sameTargets[0]} name="Target rule 1" /></div>
      <div><p className="ssl-panel-name">Target rule 2: labels ignore the groups</p><SamePanel labels={sameTargets[1]} name="Target rule 2" /></div>
    </div>
    <figcaption>The six inputs sit at the same places in both panels, so their density is identical. Only the labels differ, and nothing in the inputs alone says which rule is true.</figcaption>
    <Table caption="The six constructed inputs and both target rules" headings={['x', 'Display height', 'Rule 1', 'Rule 2']}
      rows={sameX.map((x, i) => [round(x), round(sameY[i]), sameTargets[0][i], sameTargets[1][i]])} />
  </figure>;
}

/* ============================================================ §1 · three assumptions */

function pseudoRandom(seed) {
  let state = seed;
  return () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };
}
function gaussianCloud(seed, centre, spread, count) {
  const next = pseudoRandom(seed);
  return Array.from({ length: count }, () => {
    const u = Math.max(1e-9, next());
    const v = next();
    const radius = Math.sqrt(-2 * Math.log(u)) * spread;
    return [centre[0] + Math.min(2.2 * spread, radius) * Math.cos(2 * Math.PI * v), centre[1] + Math.min(2.2 * spread, radius) * Math.sin(2 * Math.PI * v)];
  });
}
const clouds = [...gaussianCloud(7, [-1.8, 0], 0.55, 26), ...gaussianCloud(19, [1.8, 0], 0.55, 26)];
const cloudSeeds = [[-2.1, 0.3, 0], [-1.4, -0.4, 0], [1.5, 0.4, 1], [2.2, -0.3, 1]];
const moonNext = pseudoRandom(31);
const moons = Array.from({ length: 48 }, (_, i) => {
  const upper = i < 24;
  const t = Math.PI * ((i % 24) + 0.5) / 24;
  const jitter = () => (moonNext() - 0.5) * 0.22;
  return upper ? [Math.cos(t) * 1.6 - 0.8 + jitter(), Math.sin(t) * 1.1 - 0.35 + jitter()] : [0.8 - Math.cos(t) * 1.6 + jitter(), 0.35 - Math.sin(t) * 1.1 + jitter()];
});
const moonSeeds = [[-2.4, -0.35, 0], [2.4, 0.35, 1]];

function AssumptionPanel({ W, H, fs, x0, y0, title, kind }) {
  const titleH = 1.6 * fs;
  const plotH = H - titleH;
  const sx = x => x0 + 8 + (x + 3.4) / 6.8 * (W - 16);
  const sy = y => y0 + titleH + plotH / 2 - y / 2.2 * (plotH / 2 - 8);
  const points = kind === 'manifold' ? moons : clouds;
  const seeds = kind === 'manifold' ? moonSeeds : cloudSeeds;
  const cut = kind === 'gap' ? 0 : -1.8;
  return <g>
    <Label x={x0 + 2} y={y0 + fs} fill={ink.light}>{title}</Label>
    {kind !== 'manifold' && <line x1={sx(cut)} x2={sx(cut)} y1={y0 + titleH + 4} y2={y0 + H - 2} stroke={ink.focus} strokeWidth="2" strokeDasharray="6 4" />}
    {points.map(([x, y], i) => <Mark key={i} x={sx(x)} y={sy(y)} kind="unlabeled" r={4.5} />)}
    {seeds.map(([x, y, c], i) => <Mark key={`s${i}`} x={sx(x)} y={sy(y)} label={c} r={6.5} />)}
  </g>;
}

export function AssumptionsFigure() {
  const label = 'Three panels of constructed points. First: two dense groups, two labelled points in each, and a boundary through the empty gap between them. Second: the same points with a boundary through the middle of the left group. Third: two interleaved curved bands, each with one labelled point at its far end.';
  const columnsFor = (W, fs) => Math.max(1, Math.min(3, Math.floor((W + fs) / Math.max(12 * fs, 260))));
  const panelHeight = (panelW, fs) => Math.min(0.62 * panelW, 15 * fs) + 1.6 * fs;
  return <figure className="ssl-figure">
    <Key items={[
      { name: 'labelled, class 0', mark: 'class0' }, { name: 'labelled, class 1', mark: 'class1' },
      { name: 'unlabelled input', mark: 'unlabeled' }, { name: 'decision boundary', mark: 'line', colour: ink.focus, dash: '6 4' },
    ]} />
    <Canvas label={label} maxWidth={900} height={(W, fs) => {
      const columns = columnsFor(W, fs);
      const panelW = (W - (columns - 1) * fs) / columns;
      return Math.ceil(3 / columns) * (panelHeight(panelW, fs) + fs);
    }}>{({ width: W, fs }) => {
      const columns = columnsFor(W, fs);
      const panelW = (W - (columns - 1) * fs) / columns;
      const panelH = panelHeight(panelW, fs);
      const panels = [['1. In the gap', 'gap'], ['2. Through a group', 'cut'], ['3. Along the curves', 'manifold']];
      return <>{panels.map(([title, kind], i) => <AssumptionPanel key={kind} W={panelW} H={panelH} fs={fs}
        x0={(i % columns) * (panelW + fs)} y0={Math.floor(i / columns) * (panelH + fs)} title={title} kind={kind} />)}</>;
    }}</Canvas>
  </figure>;
}

/* ============================================================ §2 · the chain, drawn */

const chainNames = ['A', 'B', 'C', 'D'];
const fmt4 = value => (value === null || value === undefined ? '—' : round(value, 4));

/** Height needed for one chain row. */
export const chainRowHeight = (fs, shortcut, title = true) => (shortcut ? 3.3 * fs : 0) + (title ? 2.1 * fs : 0) + 2.1 * fs + 1.7 * fs;

/** One drawing of the four-node chain at a given state.
 * weights = { AB, BC, CD, BD }; scores = class-1 scores per node (null = no evidence). */
export function ChainRow({ W, fs, y0, title, weights, scores, observed = [true, false, false, true], showShortcut, selected, onSelect, valueFormat = fmt4 }) {
  const valueW = textWidth('B 0.6875', fs);
  const box = 1.8 * fs;
  const pad = Math.max(valueW / 2, box / 2) + 2;
  const xs = chainNames.map((_, i) => pad + i * (W - 2 * pad) / 3);
  const top = y0 + (title ? 2.1 * fs : 0) + (showShortcut ? 3.3 * fs : 0);
  const cy = top + box / 2;
  const edge = (key, a, b) => {
    const weight = weights[key];
    const isSelected = selected === key;
    const colour = isSelected ? ink.focus : weight > 0 ? ink.neutral : ink.axis;
    const mx = (xs[a] + xs[b]) / 2;
    const text = `${round(weight)}`;
    const handlers = onSelect ? { onClick: () => onSelect(key), style: { cursor: 'pointer' } } : {};
    if (key === 'BD') {
      const peak = top - 2.1 * fs;
      const path = `M ${xs[a]} ${top} C ${xs[a]} ${peak}, ${xs[b]} ${peak}, ${xs[b]} ${top}`;
      const apex = top - 0.75 * (top - peak);
      return <g key={key} {...handlers}>
        <path d={path} fill="none" stroke={ink.ground} strokeOpacity="0" strokeWidth="14" />
        <path d={path} fill="none" stroke={colour} strokeWidth={weight > 0 ? 1 + 1.3 * weight : 1.2} strokeDasharray={weight > 0 ? undefined : '3 4'} />
        <Label x={mx} y={apex - 0.6 * fs} anchor="middle" fill={isSelected ? ink.focus : ink.neutral}>{text}</Label>
      </g>;
    }
    return <g key={key} {...handlers}>
      <line x1={xs[a] + box / 2} x2={xs[b] - box / 2} y1={cy} y2={cy} stroke={ink.ground} strokeOpacity="0" strokeWidth="14" />
      <line x1={xs[a] + box / 2} x2={xs[b] - box / 2} y1={cy} y2={cy} stroke={colour} strokeWidth={weight > 0 ? 1 + 1.3 * weight : 1.2} strokeDasharray={weight > 0 ? undefined : '3 4'} />
      <Label x={mx} y={cy - 0.25 * fs - 4 - 0.65 * Math.max(weight, 1)} anchor="middle" fill={isSelected ? ink.focus : ink.neutral}>{text}</Label>
    </g>;
  };
  return <g>
    {title && <Label x={2} y={y0 + fs} fill={ink.light}>{title}</Label>}
    {edge('AB', 0, 1)}{edge('BC', 1, 2)}{edge('CD', 2, 3)}{showShortcut && edge('BD', 1, 3)}
    {chainNames.map((name, i) => {
      const score = scores[i];
      const x = xs[i] - box / 2;
      const missing = score === null || score === undefined;
      return <g key={name}>
        {!missing && <rect x={x} y={top} width={box} height={box * (1 - score)} fill={ink.class0} />}
        {!missing && <rect x={x} y={top + box * (1 - score)} width={box} height={box * score} fill={ink.class1} />}
        <rect x={x} y={top} width={box} height={box} fill="none" stroke={observed[i] ? ink.light : ink.muted} strokeWidth={observed[i] ? 3 : 1.4} strokeDasharray={missing ? '4 3' : undefined} />
        <Label x={xs[i]} y={top + box + 1.25 * fs} anchor="middle" fill={ink.light}>{name} {valueFormat(score)}</Label>
      </g>;
    })}
  </g>;
}

const chainWeights = { AB: 1, BC: 1, CD: 1, BD: 0 };
const chainStates = [
  ['Start: B and C at 0.5', [0, 0.5, 0.5, 1]],
  ['After update 1', [0, 0.25, 0.75, 1]],
  ['After update 2', [0, 0.375, 0.625, 1]],
  ['Equilibrium: B = 1/3, C = 2/3', [0, 1 / 3, 2 / 3, 1]],
];

/** §2: the chain at four update states, then with the B–D shortcut. */
export function ChainStatesFigure() {
  const shortcut = [0, 5 / 7, 6 / 7, 1];
  const label = 'Five drawings of the chain A–B–C–D. Each node is a square whose peach share is its class-1 score; A is observed 0 and D observed 1 with thick outlines. Every edge has weight 1. Start: B 0.5, C 0.5. After update 1: B 0.25, C 0.75. After update 2: B 0.375, C 0.625. Equilibrium: B 1/3, C 2/3. With an added B–D edge of weight 2: B 5/7 ≈ 0.7143, C 6/7 ≈ 0.8571.';
  return <figure className="ssl-figure">
    <Key items={[
      { name: 'blue share: class 0', mark: 'block', colour: ink.class0 },
      { name: 'peach share: class-1 score', mark: 'block', colour: ink.class1 },
    ]} />
    <Canvas label={label} maxWidth={560} height={(W, fs) => 4 * (chainRowHeight(fs, false) + 0.6 * fs) + chainRowHeight(fs, true) + 1.5 * fs + 6}>{({ width: W, fs }) => {
      const rows = [];
      let y = 0;
      chainStates.forEach(([title, scores]) => {
        rows.push(<ChainRow key={title} W={W} fs={fs} y0={y} title={title} weights={chainWeights} scores={scores} />);
        y += chainRowHeight(fs, false) + 0.6 * fs;
      });
      rows.push(<ChainRow key="shortcut" W={W} fs={fs} y0={y} title="Add a B–D edge of weight 2" weights={{ ...chainWeights, BD: 2 }} scores={shortcut} showShortcut />);
      return <>{rows}</>;
    }}</Canvas>
    <figcaption>Thick outlines are the observed endpoints; their values never change. Numbers on the lines are edge weights. The first four drawings are successive synchronous updates of the same chain; the last one is the equilibrium after the B–D edge is added.</figcaption>
  </figure>;
}

/* ============================================================ §3 · raw evidence and readout */

export function EvidenceFigure() {
  const result = propagateGraph(graphDefault, 'soft', 0.8);
  const rows = result.equilibrium.map((row, i) => ({ name: graphDefault.nodes[i].name, raw: row, readout: result.scores[i], observed: graphDefault.nodes[i].label }));
  const label = `Label spreading on the chain with alpha 0.8. For each node, an upper bar shows raw evidence for class 0 and class 1 on a 0 to 0.5 scale, and a lower bar shows the class-1 readout on a 0 to 1 scale. ${rows.map(r => `${r.name}: raw ${round(r.raw[0])} and ${round(r.raw[1])}, readout ${round(r.readout)}`).join('; ')}.`;
  const rowH = fs => 7 * fs;
  return <figure className="ssl-figure">
    <Key items={[{ name: 'class 0 evidence', mark: 'block', colour: ink.class0 }, { name: 'class 1 evidence', mark: 'block', colour: ink.class1 }]} />
    <Canvas label={label} maxWidth={560} height={(W, fs) => 4 * rowH(fs) + 4}>{({ width: W, fs }) => {
      const barH = 0.8 * fs;
      const x0 = 2;
      const span = W - 4;
      return <>{rows.map((r, i) => {
        const y = i * rowH(fs);
        const total = r.raw[0] + r.raw[1];
        return <g key={r.name}>
          <Label x={x0} y={y + fs} fill={ink.light}>{r.name}{r.observed === null ? ', unlabelled' : `, observed class ${r.observed}`}</Label>
          <rect x={x0} y={y + 1.4 * fs} width={span} height={barH} fill="#16181b" />
          <rect x={x0} y={y + 1.4 * fs} width={span * r.raw[0] / 0.5} height={barH} fill={ink.class0} />
          <rect x={x0 + span * r.raw[0] / 0.5} y={y + 1.4 * fs} width={span * r.raw[1] / 0.5} height={barH} fill={ink.class1} />
          <Label x={x0} y={y + 1.4 * fs + barH + 1.05 * fs}>raw {round(r.raw[0])} + {round(r.raw[1])} = {round(total)}</Label>
          <rect x={x0} y={y + 3.6 * fs} width={span} height={barH} fill="#16181b" />
          <rect x={x0} y={y + 3.6 * fs} width={span * (1 - r.readout)} height={barH} fill={ink.class0} />
          <rect x={x0 + span * (1 - r.readout)} y={y + 3.6 * fs} width={span * r.readout} height={barH} fill={ink.class1} />
          <Label x={x0} y={y + 3.6 * fs + barH + 1.05 * fs}>class-1 readout {round(r.readout)}</Label>
        </g>;
      })}</>;
    }}</Canvas>
    <figcaption>Upper bars: raw evidence on a 0 to 0.5 scale; their lengths differ from node to node. Lower bars: each row divided by its own total, on a 0 to 1 scale. α = 0.8, exact solve.</figcaption>
  </figure>;
}

/* ============================================================ §6 · the promotion audit */

export const auditAccepted = [48, 106, 60, 18, 11, 6, 3, 0];
export const auditWrong = [0, 12, 28, 14, 10, 6, 3, 0];

export function PromotionAuditFigure() {
  const label = `Bars for promotion rounds 1 to 8 of the threshold-0.8 run. Each bar is the number of newly accepted pseudo-labels, split into correct and wrong by the offline audit: ${auditAccepted.map((a, i) => `round ${i + 1}: ${a} accepted, ${auditWrong[i]} wrong`).join('; ')}.`;
  return <figure className="ssl-figure">
    <Key items={[{ name: 'correct guess', mark: 'block', colour: '#9aa0a6' }, { name: 'wrong guess', mark: 'block', colour: ink.wrong }]} />
    <Canvas label={label} maxWidth={620} height={(W, fs) => 8 * 1.9 * fs + 4}>{({ width: W, fs }) => {
      const gutter = textWidth('round 8', fs) + 6;
      const tail = textWidth('106 · 12 wrong', fs) + 6;
      const scale = (W - gutter - tail) / 110;
      return <>{auditAccepted.map((accepted, i) => {
        const y = i * 1.9 * fs;
        const correct = accepted - auditWrong[i];
        const end = gutter + accepted * scale;
        return <g key={i}>
          <Label x={2} y={y + 1.05 * fs}>round {i + 1}</Label>
          <rect x={gutter} y={y + 0.25 * fs} width={correct * scale} height={1.05 * fs} fill="#9aa0a6" />
          <rect x={gutter + correct * scale} y={y + 0.25 * fs} width={auditWrong[i] * scale} height={1.05 * fs} fill={ink.wrong} />
          <Label x={end + 6} y={y + 1.05 * fs} fill={ink.light}>{accepted} · {auditWrong[i]} wrong</Label>
        </g>;
      })}</>;
    }}</Canvas>
  </figure>;
}

