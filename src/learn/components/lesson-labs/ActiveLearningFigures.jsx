import { CodeBlock } from '../content/Code.jsx';
import { activeLearningFixtures, committeeDecomposition, coveringDistances, uncertaintyScores } from '../../data/active-learning-models.js';
import { activeLearningProgram } from '../../data/active-learning-examples.js';
import {
  Arrow, Canvas, Cross, Diamond, Key, Label, Lines, Table, XAxis, classInk, clampX, ink, round, textWidth, wrap,
} from './ActiveLearningShared.jsx';

/* ============================================================ §1 · the acquisition loop */

const poolIds = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6'];
const poolScores = [0.45, 0.62, 0.69, 0.54, 0.11, 0.3];
const chosen = 2;
const labelledRows = [['r1', 0], ['r2', 1], ['r3', 0], ['r4', 1]];

function Cells({ x0, y, cellW, h, fs, items, stroke = ink.axis, dash, focus = -1 }) {
  return <>{items.map(([id, value], index) => {
    const cx = x0 + (index + 0.5) * cellW;
    return <g key={id}>
      <rect x={x0 + index * cellW + 2} y={y} width={cellW - 4} height={h} fill="none"
        stroke={index === focus ? ink.focus : stroke} strokeWidth={index === focus ? 2.4 : 1.2} strokeDasharray={dash} />
      <Label x={cx} y={y + 0.2 * fs + fs} anchor="middle" fill={ink.light}>{id}</Label>
      {value !== null && <Label x={cx} y={y + 0.4 * fs + 2.1 * fs} anchor="middle"
        fill={value === '?' ? ink.muted : classInk[value]} weight={value === '?' ? undefined : 600}>{value === '?' ? '?' : `y=${value}`}</Label>}
    </g>;
  })}</>;
}

function loopLayout(W, fs) {
  const pad = 4;
  const loopX = pad + 0.5 * fs;
  const x0 = loopX + 1.4 * fs;
  const x1 = W - pad;
  const cw = x1 - x0;
  const cellW = cw / 6;
  const cellH = 3 * fs;
  const lineH = 1.3 * fs;
  let y = 0;
  const poolTitle = wrap('Pool U: inputs visible, answers hidden. Bars: entropy under the current model', cw, fs);
  const poolTitleY = y + fs; y += poolTitle.length * lineH + 0.2 * fs;
  const barTop = y; const barH = 3 * fs; y += barH + 4;
  const poolY = y; y += cellH + 2.6 * fs;
  const oracleLines = ['oracle', 'u3 → y=1', 'budget 3 → 2'];
  const oracleW = Math.min(cw, textWidth('budget 3 → 2', fs) + 1.4 * fs);
  const oracleY = y; const oracleH = oracleLines.length * lineH + 0.7 * fs; y += oracleH + 2 * fs;
  const lTitle = wrap('L: inputs with acquired answers, 4 → 5 rows', cw, fs);
  const lTitleY = y + fs; y += lTitle.length * lineH + 0.2 * fs;
  const lY = y; y += cellH + 2 * fs;
  const modelY = y; const modelH = 2 * lineH + 0.7 * fs; const modelW = Math.min(cw - cellW, textWidth('refit on all of L', fs) + 4.4 * fs); y += modelH + 1.6 * fs;
  const sepY = y; y += 0.4 * fs;
  const sepNote = wrap('Evaluation only: these rows are never scored or queried', 5 * cellW - 4 - 1.6 * fs, fs);
  const sepNoteY = y + fs; y += sepNote.length * lineH + 1.4 * fs;
  const stripRoom = 5 * cellW - 4;
  const devTitle = wrap('Development rows: compare strategies at budget checkpoints', stripRoom - 1.6 * fs, fs);
  const devTitleY = y + fs; y += devTitle.length * lineH + 0.2 * fs;
  const devY = y; y += cellH * 0.5 + fs + 1.6 * fs;
  const testTitle = wrap('Test rows: scored once, after the strategy is chosen', stripRoom, fs);
  const testTitleY = y + fs; y += testTitle.length * lineH + 0.2 * fs;
  const testY = y; y += cellH * 0.5 + fs + 6;
  return { pad, loopX, x0, x1, cw, cellW, cellH, lineH, poolTitle, poolTitleY, barTop, barH, poolY, oracleLines, oracleW, oracleY, oracleH,
    lTitle, lTitleY, lY, modelY, modelH, modelW, sepY, sepNote, sepNoteY, devTitle, devTitleY, devY, testTitle, testTitleY, testY, height: y };
}

export function AcquisitionLoopFigure() {
  const label = 'One round of pool-based active learning. Six pool items u1 to u6 show their inputs but hide their answers; bars give each item\'s entropy under the current model, and u3 has the largest bar. Its ID goes to the oracle, which reveals y = 1 and spends one unit of a budget of 3. The labelled set L grows from 4 to 5 rows, the model is refitted on all of L, and the refitted model scores the pool again. Below a dashed boundary, development rows receive the model only for comparison at budget checkpoints, and test rows are scored once after the strategy is chosen; no arrow leads from them into the loop.';
  return <figure className="al-figure" data-al-figure="acquisition-loop">
    <Canvas label={label} maxWidth={760} height={(W, fs) => loopLayout(W, fs).height}>{({ width: W, fs }) => {
      const g = loopLayout(W, fs);
      const max = Math.max(...poolScores);
      const cx = index => g.x0 + (index + 0.5) * g.cellW;
      const ox = Math.max(g.x0, Math.min(g.x1 - g.oracleW, cx(chosen) - g.oracleW / 2));
      const modelX = g.x0;
      const modelMid = g.modelY + g.modelH / 2;
      const sigmoid = Array.from({ length: 17 }, (_, i) => {
        const t = i / 16; const px = modelX + 0.5 * fs + t * 2.6 * fs;
        const py = g.modelY + g.modelH - 0.4 * fs - (g.modelH - 0.8 * fs) / (1 + Math.exp(-10 * (t - 0.5)));
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      }).join(' ');
      const testArrowX = g.x0 + 5 * g.cellW + g.cellW / 2;
      return <>
        <Lines x={g.x0} y={g.poolTitleY} lines={g.poolTitle} fs={fs} fill={ink.light} />
        {poolScores.map((score, index) => {
          const h = g.barH * score / max;
          return <rect key={index} x={cx(index) - g.cellW * 0.22} y={g.barTop + g.barH - h} width={g.cellW * 0.44} height={h}
            fill={index === chosen ? ink.focus : ink.axis} />;
        })}
        <Cells x0={g.x0} y={g.poolY} cellW={g.cellW} h={g.cellH} fs={fs} items={poolIds.map(id => [id, '?'])} focus={chosen} />
        <Arrow x1={cx(chosen)} y1={g.poolY + g.cellH} x2={cx(chosen)} y2={g.oracleY - 2} colour={ink.focus} />
        <Label x={clampX(cx(chosen) + 0.5 * fs, textWidth('send ID u3', fs), W, 'start')} y={g.poolY + g.cellH + 1.65 * fs} fill={ink.focus}>send ID u3</Label>
        <rect x={ox} y={g.oracleY} width={g.oracleW} height={g.oracleH} fill="none" stroke={ink.light} strokeWidth="1.4" rx="4" />
        <Label x={ox + 0.6 * fs} y={g.oracleY + 0.25 * fs + fs} fill={ink.light} weight={600}>{g.oracleLines[0]}</Label>
        <Label x={ox + 0.6 * fs} y={g.oracleY + 0.25 * fs + fs + g.lineH} fill={ink.class1}>{g.oracleLines[1]}</Label>
        <Label x={ox + 0.6 * fs} y={g.oracleY + 0.25 * fs + fs + 2 * g.lineH} fill={ink.neutral}>{g.oracleLines[2]}</Label>
        <Arrow x1={cx(chosen)} y1={g.oracleY + g.oracleH} x2={cx(chosen)} y2={g.lY - 2 - g.lTitle.length * g.lineH - 0.2 * fs} colour={ink.class1} />
        <Lines x={g.x0} y={g.lTitleY} lines={g.lTitle} fs={fs} fill={ink.light} />
        <Cells x0={g.x0} y={g.lY} cellW={g.cellW} h={g.cellH} fs={fs} items={[...labelledRows, ['u3', 1]]} focus={4} />
        <Arrow x1={modelX + g.modelW / 2} y1={g.lY + g.cellH} x2={modelX + g.modelW / 2} y2={g.modelY - 2} colour={ink.neutral} />
        <rect x={modelX} y={g.modelY} width={g.modelW} height={g.modelH} fill="none" stroke={ink.neutral} strokeWidth="1.4" rx="4" />
        <polyline points={sigmoid} fill="none" stroke={ink.light} strokeWidth="2" />
        <Label x={modelX + 3.6 * fs} y={g.modelY + 0.25 * fs + fs} fill={ink.light} weight={600}>model</Label>
        <Label x={modelX + 3.6 * fs} y={g.modelY + 0.25 * fs + fs + g.lineH}>refit on all of L</Label>
        {/* the loop back to scoring */}
        <polyline points={`${modelX},${modelMid} ${g.loopX},${modelMid} ${g.loopX},${g.barTop + g.barH / 2}`} fill="none" stroke={ink.neutral} strokeWidth="1.6" />
        <Arrow x1={g.loopX} y1={g.barTop + g.barH / 2} x2={g.x0 - 3} y2={g.barTop + g.barH / 2} colour={ink.neutral} />
        <line x1={g.pad} x2={g.x1} y1={g.sepY} y2={g.sepY} stroke={ink.muted} strokeWidth="1.2" strokeDasharray="6 5" />
        <Lines x={g.x0 + 1.6 * fs} y={g.sepNoteY} lines={g.sepNote} fs={fs} fill={ink.muted} />
        <Arrow x1={modelX + 0.8 * fs} y1={g.modelY + g.modelH} x2={modelX + 0.8 * fs} y2={g.devY - 2} colour={ink.dev} />
        <Lines x={g.x0 + 1.6 * fs} y={g.devTitleY} lines={g.devTitle} fs={fs} fill={ink.dev} />
        <Cells x0={g.x0} y={g.devY} cellW={g.cellW} h={g.cellH * 0.5 + 0.6 * fs} fs={fs} items={['d1', 'd2', 'd3', 'd4', 'd5'].map(id => [id, null])} stroke={ink.dev} />
        <polyline points={`${modelX + g.modelW},${modelMid} ${testArrowX},${modelMid} ${testArrowX},${g.testY + 0.6 * fs}`} fill="none" stroke={ink.test} strokeWidth="1.6" strokeDasharray="6 4" />
        <Arrow x1={testArrowX} y1={g.testY + 0.6 * fs} x2={g.x0 + 5 * g.cellW + 1} y2={g.testY + 0.6 * fs} colour={ink.test} />
        <Lines x={g.x0} y={g.testTitleY} lines={g.testTitle} fs={fs} fill={ink.test} />
        <Cells x0={g.x0} y={g.testY} cellW={g.cellW} h={g.cellH * 0.5 + 0.6 * fs} fs={fs} items={['t1', 't2', 't3', 't4', 't5'].map(id => [id, null])} stroke={ink.test} dash="5 3" />
      </>;
    }}</Canvas>
    <figcaption>One round of the loop. The bars are illustrative entropy scores. Only the selected ID crosses to the oracle, the answer enters L, and the refit closes the loop. Development and test rows sit below the dashed boundary: the model goes to them, but nothing from them comes back into scoring or selection.</figcaption>
  </figure>;
}

/* ============================================================ §2 · version space on a number line */

const thresholds = activeLearningFixtures.hypotheses.map(row => row.threshold);

/** The interval of thresholds that agree with every answer: t must lie above every
 * input answered 0 and at or below every input answered 1. */
export function versionInterval(answers) {
  const low = Math.max(...answers.filter(row => row.answer === 0).map(row => row.x));
  const high = Math.min(...answers.filter(row => row.answer === 1).map(row => row.x));
  return { low, high, survivors: thresholds.filter(t => t > low && t <= high) };
}

const seedAnswers = [{ x: -1, answer: 0 }, { x: 9, answer: 1 }];
const walkthrough = [{ x: 4, answer: 0 }, { x: 6, answer: 1 }, { x: 5, answer: 0 }];

export function VersionSpaceFigure() {
  const states = [0, 1, 2, 3].map(step => {
    const answers = [...seedAnswers, ...walkthrough.slice(0, step)];
    return { step, answers, latest: step ? walkthrough[step - 1] : null, ...versionInterval(answers) };
  });
  const label = 'Four rows on one number line from −1 to 9. The eight candidate thresholds 0.5 to 7.5 are violet circles. The shaded band is the interval of thresholds that agree with every answer. Before any question all eight agree. After asking x = 4 and hearing 0, the band is 4 to 9 and four thresholds remain. After x = 6 answered 1, the band is 4 to 6 with two left. After x = 5 answered 0, only t = 5.5 remains.';
  return <figure className="al-figure" data-al-figure="version-space">
    <Canvas label={label} maxWidth={760} height={(W, fs) => fs * 0.4 + 4 * (1.3 * fs + 2.6 * fs) + 2.6 * fs + 8}>{({ width: W, fs }) => {
      const left = 0.5 * fs, right = W - 0.5 * fs;
      const x = value => left + (right - left) * (value + 1) / 10;
      const rowH = 1.3 * fs + 2.6 * fs;
      return <>
        {states.map(state => {
          const top = 0.4 * fs + state.step * rowH;
          const lineY = top + 1.3 * fs + 1.1 * fs;
          const head = state.latest ? `ask x = ${state.latest.x}, answer ${state.latest.answer}: ${state.survivors.length} left` : `before any question: ${state.survivors.length} thresholds`;
          return <g key={state.step}>
            <Label x={left} y={top + fs} fill={ink.light}>{head}</Label>
            <rect x={x(state.low)} y={lineY - 0.6 * fs} width={x(state.high) - x(state.low)} height={1.2 * fs} fill={ink.hypothesis} opacity="0.38" />
            <line x1={left} x2={right} y1={lineY} y2={lineY} stroke={ink.axis} strokeWidth="1.2" />
            {thresholds.map(t => {
              const alive = state.survivors.includes(t);
              return <circle key={t} cx={x(t)} cy={lineY} r={alive ? 5.5 : 4} fill={alive ? ink.hypothesis : ink.ground} stroke={alive ? ink.ground : ink.muted} strokeWidth="1.4" />;
            })}
            {state.answers.map(row => <Diamond key={row.x} cx={x(row.x)} cy={lineY} r={state.latest && row.x === state.latest.x ? 8 : 6} colour={classInk[row.answer]} />)}
            {state.latest && <circle cx={x(state.latest.x)} cy={lineY} r="11" fill="none" stroke={ink.focus} strokeWidth="2" />}
          </g>;
        })}
        <XAxis y={0.4 * fs + 4 * rowH} x={x} from={-1} to={9} fs={fs} width={W} left={left} right={right} />
      </>;
    }}</Canvas>
    <Key items={[
      { name: 'candidate threshold that still agrees', colour: ink.hypothesis, mark: 'dot' },
      { name: 'ruled out', colour: ink.muted, mark: 'ring' },
      { name: 'input answered 0', colour: ink.class0, mark: 'diamond' },
      { name: 'input answered 1', colour: ink.class1, mark: 'diamond' },
      { name: 'latest question', colour: ink.focus, mark: 'ring' },
    ]} />
    <figcaption>The band of agreeing thresholds halves with each balanced question: eight, four, two, one. The diamonds at −1 and 9 are the two starting answers that every threshold already agrees with.</figcaption>
  </figure>;
}

/** Eight rulers, one per candidate threshold, on a shared numeric axis. */
export function ThresholdRulers({ survivors, query, answers }) {
  const label = `Eight candidate thresholds t = 0.5 to 7.5, one ruler each, on a shared axis from −1 to 9. Each ruler is thin blue where its rule predicts 0 and thick rose from t onward, where it predicts 1. The dashed amber line marks the proposed query x = ${query}. ${thresholds.length - survivors.length} rules are crossed out because they disagree with an answer already received; ${survivors.length} remain.`;
  return <Canvas label={label} maxWidth={760} height={(W, fs) => 1.7 * fs + thresholds.length * 1.7 * fs + 3.2 * fs}>{({ width: W, fs }) => {
    const gl = textWidth('t = 7.5', fs) + 8, gr = textWidth('→ 1', fs) + 8;
    const left = gl, right = W - gr;
    const x = value => left + (right - left) * (value + 1) / 10;
    const rowH = 1.7 * fs, top = 1.7 * fs + 0.85 * fs;
    const axisY = top + (thresholds.length - 0.5) * rowH + 0.2 * fs;
    const qText = `x = ${query}`;
    return <>
      <Label x={clampX(x(query), textWidth(qText, fs), W)} y={fs + 2} anchor="middle" fill={ink.focus}>{qText}</Label>
      {thresholds.map((t, index) => {
        const y = top + index * rowH;
        const alive = survivors.includes(t);
        const predict = Number(query >= t);
        return <g key={t} opacity={alive ? 1 : 0.85}>
          <Label x={2} y={y + 0.35 * fs} fill={alive ? ink.light : ink.muted}>{`t = ${t}`}</Label>
          <line x1={x(-1)} x2={x(t)} y1={y} y2={y} stroke={alive ? ink.class0 : ink.grid} strokeWidth="1.6" />
          <line x1={x(t)} x2={x(9)} y1={y} y2={y} stroke={alive ? ink.class1 : ink.grid} strokeWidth="5" />
          <circle cx={x(t)} cy={y} r="5" fill={alive ? ink.hypothesis : ink.grid} stroke={ink.ground} strokeWidth="1.2" />
          {!alive && <Cross cx={x(t)} cy={y} r={0.42 * fs} colour={ink.muted} width={2} />}
          <Label x={W - 2} y={y + 0.35 * fs} anchor="end" fill={alive ? classInk[predict] : ink.muted}>{`→ ${predict}`}</Label>
        </g>;
      })}
      <line x1={x(query)} x2={x(query)} y1={1.7 * fs - 0.2 * fs} y2={axisY - 2} stroke={ink.focus} strokeWidth="2" strokeDasharray="5 4" />
      <XAxis y={axisY} x={x} from={-1} to={9} fs={fs} width={W} left={left} right={right} />
      {answers.map(row => <Diamond key={row.x} cx={x(row.x)} cy={axisY} r={6} colour={classInk[row.answer]} />)}
    </>;
  }}</Canvas>;
}

/* ============================================================ §3 · class-probability bars */

function ProbabilityRows({ rows, names, fs, W, top }) {
  const gl = Math.max(...names.map(name => textWidth(name, fs))) + 8;
  const left = gl, right = W - 0.5 * fs;
  const span = right - left;
  const rowH = 3.2 * fs;
  return <>{rows.map((values, index) => {
    const y = top + index * rowH;
    let cursor = left;
    return <g key={index}>
      <Label x={2} y={y + 0.85 * fs} fill={ink.light}>{names[index]}</Label>
      {values.map((value, column) => {
        const w = value * span;
        const start = cursor; cursor += w;
        return <g key={column}>
          {w > 0 && <rect x={start} y={y} width={w} height={1.1 * fs} fill={classInk[column]} stroke={ink.ground} strokeWidth="1" />}
          {w > 0 && <Label x={clampX(start + w / 2, textWidth(round(value, 3), fs), W)} y={y + 1.1 * fs + 1.25 * fs} anchor="middle" fill={classInk[column]}>{round(value, 3)}</Label>}
        </g>;
      })}
    </g>;
  })}</>;
}

export function UncertaintyBarsFigure() {
  const rows = [[0.5, 0.5, 0], [0.45, 0.3, 0.25], [0.6, 0.2, 0.2]];
  const label = 'Three candidates as bars split by class probability. A: 0.5, 0.5 and 0. B: 0.45, 0.3 and 0.25. C: 0.6, 0.2 and 0.2. Class 0 is blue, class 1 rose and class 2 violet.';
  return <figure className="al-figure" data-al-figure="class-probability-bars">
    <Canvas label={label} maxWidth={680} height={(W, fs) => 0.3 * fs + 3 * 3.2 * fs}>{({ width: W, fs }) =>
      <ProbabilityRows rows={rows} names={['A', 'B', 'C']} fs={fs} W={W} top={0.3 * fs} />}</Canvas>
    <Key items={[0, 1, 2].map(k => ({ name: `class ${k}`, colour: classInk[k], mark: 'block' }))} />
    <figcaption>A puts all its probability on two classes and ties them. B spreads it over three. C leans toward class 0 but still spreads the rest.</figcaption>
  </figure>;
}

/* ============================================================ §3 · uncertainty in input space */

const sigmoid = z => 1 / (1 + Math.exp(-z));
const binaryEntropy = p => (p <= 0 || p >= 1 ? 0 : -(p * Math.log(p) + (1 - p) * Math.log(1 - p)));
/** The model drawn in the plane: p(class 1 | x) = σ(2x₁ − 4). */
export const planeProbability = x1 => sigmoid(2 * x1 - 4);
const planeLabelled = [[0.5, 1, 0], [1, 2.5, 0], [0.2, 3.2, 0], [3.2, 1.4, 1], [3.6, 2.8, 1], [3, 3.6, 1]];
export const planePool = [['u1', 1.6, 1.8], ['u2', 2.1, 2.9], ['u3', 2.6, 0.9], ['u4', 1.2, 0.6], ['u5', 3.9, 1], ['u6', 6.3, 3.4], ['u7', 6.7, 3.9], ['u8', 6.5, 2.9]];

export function UncertaintyPlaneFigure() {
  const scored = planePool.map(([id, a, b]) => ({ id, a, b, p: planeProbability(a), h: binaryEntropy(planeProbability(a)) }));
  const next = scored.reduce((best, row) => (row.h > best.h ? row : best));
  const far = scored.filter(row => row.a > 6);
  const farP = Math.min(...far.map(row => row.p));
  const farH = Math.max(...far.map(row => row.h));
  const label = `A two-feature pool. Six labelled points: three class 0 near x₁ = 0 to 1, three class 1 near x₁ = 3 to 3.6. The model p(class 1) = σ(2x₁ − 4) has its boundary at x₁ = 2, where shading is brightest because entropy is highest. Eight unlabelled pool items are grey rings. The next entropy query is ${next.id} at (${next.a}, ${next.b}) with entropy ${round(next.h, 3)}. A far cluster near x₁ = 6.5 has no labels; the model gives it p(class 1) of at least ${round(farP, 4)} and entropy at most ${round(farH, 3)}, so entropy sampling will not ask about it.`;
  return <figure className="al-figure" data-al-figure="uncertainty-plane">
    <Canvas label={label} maxWidth={720} height={(W, fs) => {
      const left = textWidth('4', fs) + 10, right = W - 0.5 * fs;
      const unit = (right - left) / 8;
      return 3.4 * fs + 4.5 * unit + 5.8 * fs;
    }}>{({ width: W, fs }) => {
      const left = textWidth('4', fs) + 10, right = W - 0.5 * fs;
      const unit = (right - left) / 8;
      const top = 3.4 * fs, bottom = top + 4.5 * unit;
      const x = value => left + (value + 0.5) * unit;
      const y = value => bottom - value * unit;
      const bands = Array.from({ length: 80 }, (_, i) => -0.5 + i * 0.1);
      const scaleY = bottom + 3.4 * fs;
      const scaleW = Math.min(right - left, 14 * fs);
      const farLeft = x(6.05), farRight = x(6.95), farTop = y(4.25), farBottom = y(2.6);
      const nextText = 'next query';
      const farText = 'never asked';
      const nextLabelX = clampX(x(next.a), textWidth(nextText, fs), W);
      const farLabelX = clampX((farLeft + farRight) / 2, textWidth(farText, fs), W);
      return <>
        <clipPath id="al-plane-clip"><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath>
        <g clipPath="url(#al-plane-clip)">
          {bands.map(value => <rect key={value} x={x(value)} y={top} width={unit * 0.1 + 0.5} height={bottom - top}
            fill={ink.focus} opacity={0.32 * binaryEntropy(planeProbability(value + 0.05)) / Math.LN2} />)}
        </g>
        <rect x={left} y={top} width={right - left} height={bottom - top} fill="none" stroke={ink.axis} strokeWidth="1.2" />
        <line x1={x(2)} x2={x(2)} y1={top} y2={bottom} stroke={ink.light} strokeWidth="1.4" strokeDasharray="6 4" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(value => <g key={`x${value}`}>
          <line className="al-axis" x1={x(value)} x2={x(value)} y1={bottom} y2={bottom + 5} />
          <text className="al-tick" x={x(value)} y={bottom + 8 + fs} textAnchor="middle">{value}</text>
        </g>)}
        {[0, 1, 2, 3, 4].map(value => <g key={`y${value}`}>
          <line className="al-axis" x1={left - 5} x2={left} y1={y(value)} y2={y(value)} />
          <text className="al-tick" x={left - 8} y={Math.min(y(value) + 0.35 * fs, bottom - 2)} textAnchor="end">{value}</text>
        </g>)}
        <text className="al-tick" x={right} y={bottom + 2.5 * fs + 10} textAnchor="end">x₁</text>
        <text className="al-tick" x={2} y={top - 0.5 * fs}>x₂</text>
        {planeLabelled.map(([a, b, k], index) => <circle key={index} cx={x(a)} cy={y(b)} r="6" fill={classInk[k]} stroke={ink.ground} strokeWidth="1.2" />)}
        {scored.map(row => <circle key={row.id} cx={x(row.a)} cy={y(row.b)} r="5" fill={ink.ground} stroke={ink.neutral} strokeWidth="1.6" />)}
        <circle cx={x(next.a)} cy={y(next.b)} r="11" fill="none" stroke={ink.focus} strokeWidth="2.2" />
        <rect x={farLeft} y={farTop} width={farRight - farLeft} height={farBottom - farTop} fill="none" stroke={ink.class1} strokeWidth="1.6" strokeDasharray="5 4" rx="6" />
        <Label x={nextLabelX} y={top - 1.9 * fs} anchor="middle" fill={ink.focus}>{nextText}</Label>
        <line x1={x(next.a)} x2={x(next.a)} y1={top - 1.6 * fs} y2={y(next.b) - 12} stroke={ink.focus} strokeWidth="1.2" />
        <Label x={farLabelX} y={top - 1.9 * fs} anchor="middle" fill={ink.class1}>{farText}</Label>
        <line x1={(farLeft + farRight) / 2} x2={(farLeft + farRight) / 2} y1={top - 1.6 * fs} y2={farTop - 2} stroke={ink.class1} strokeWidth="1.2" />
        {Array.from({ length: 20 }, (_, i) => <rect key={i} x={left + i * scaleW / 20} y={scaleY} width={scaleW / 20 + 0.5} height={0.8 * fs} fill={ink.focus} opacity={0.32 * i / 19} />)}
        <rect x={left} y={scaleY} width={scaleW} height={0.8 * fs} fill="none" stroke={ink.axis} />
        <text className="al-tick" x={left} y={scaleY + 0.8 * fs + 1.1 * fs}>0</text>
        <text className="al-tick" x={left + scaleW} y={scaleY + 0.8 * fs + 1.1 * fs} textAnchor="end">ln 2</text>
        <text className="al-tick" x={left + scaleW / 2} y={scaleY + 0.8 * fs + 1.1 * fs} textAnchor="middle">entropy</text>
      </>;
    }}</Canvas>
    <Key items={[
      { name: 'labelled class 0', colour: ink.class0, mark: 'dot' },
      { name: 'labelled class 1', colour: ink.class1, mark: 'dot' },
      { name: 'unlabelled pool item', colour: ink.neutral, mark: 'ring' },
      { name: 'boundary, p = 0.5', colour: ink.light, line: true, dash: '6 4' },
    ]} />
    <figcaption>The model is p(class 1 | x) = σ(2x₁ − 4), with coefficients chosen for the picture. Brighter shading is higher entropy. {next.id} at x₁ = {next.a} sits nearest the boundary, so its entropy, {round(next.h, 6)} nats, is the largest in the pool and it is asked next. The far cluster has no labels at all, yet the model gives every item there p(class 1) ≥ {round(farP, 4)}, with entropy at most {round(farH, 4)} nats. If those items are really class 0, the model is confidently wrong there, and entropy sampling will keep asking near x₁ = 2 instead.</figcaption>
  </figure>;
}

/* ============================================================ §4 · committee decomposition */

/** Member bars, the mean bar and one decomposition bar: mean member entropy plus D equals H(mean). */
export function CommitteeDrawing({ rows, label }) {
  const result = committeeDecomposition(rows);
  const names = [...rows.map((_, index) => `m${index + 1}`), 'mean'];
  const all = [...rows, result.mean];
  const describe = `${label}. ${rows.map((row, index) => `Member ${index + 1}: class 0 ${round(row[0], 3)}, class 1 ${round(row[1], 3)}`).join('. ')}. Mean: ${result.mean.map(value => round(value, 3)).join(', ')}. Mean member entropy ${round(result.meanMemberEntropy, 6)} plus disagreement D ${round(result.disagreement, 6)} equals H(mean) ${round(result.predictiveEntropy, 6)} nats, on a bar from 0 to ln 2.`;
  return <Canvas label={describe} maxWidth={680} height={(W, fs) => 0.3 * fs + all.length * 3.2 * fs + 2.1 * fs + 1.2 * fs + 1.35 * fs + 2.7 * fs + 0.4 * fs}>{({ width: W, fs }) => {
    const top = 0.3 * fs;
    const gl = textWidth('mean', fs) + 8, right = W - 0.5 * fs;
    const barTop = top + all.length * 3.2 * fs + 2.1 * fs;
    const scale = value => gl + (right - gl) * value / Math.LN2;
    const lineY = barTop + 1.2 * fs + 1.35 * fs;
    return <>
      <ProbabilityRows rows={all} names={names} fs={fs} W={W} top={top} />
      <line x1={gl} x2={right} y1={top + rows.length * 3.2 * fs - 0.3 * fs} y2={top + rows.length * 3.2 * fs - 0.3 * fs} stroke={ink.grid} strokeWidth="1" />
      <Label x={gl} y={barTop - 0.5 * fs} fill={ink.light}>entropy (nats), 0 to ln 2</Label>
      <rect x={gl} y={barTop} width={right - gl} height={1.2 * fs} fill="none" stroke={ink.axis} />
      <rect x={gl} y={barTop} width={scale(result.meanMemberEntropy) - gl} height={1.2 * fs} fill={ink.muted} />
      <rect x={scale(result.meanMemberEntropy)} y={barTop} width={scale(result.predictiveEntropy) - scale(result.meanMemberEntropy)} height={1.2 * fs} fill={ink.focus} />
      <Label x={gl} y={lineY} fill={ink.neutral}>{`mean member H ${round(result.meanMemberEntropy, 6)}`}</Label>
      <Label x={gl} y={lineY + 1.35 * fs} fill={ink.focus}>{`+ D ${round(result.disagreement, 6)}`}</Label>
      <Label x={gl} y={lineY + 2.7 * fs} fill={ink.light}>{`= H(mean) ${round(result.predictiveEntropy, 6)}`}</Label>
    </>;
  }}</Canvas>;
}

export function CommitteeFigure() {
  return <figure className="al-figure" data-al-figure="committee-decomposition">
    <div className="al-panels">
      <div><p className="al-panel-title">Shared ambiguity</p><CommitteeDrawing rows={activeLearningFixtures.shared} label="Shared ambiguity" /></div>
      <div><p className="al-panel-title">Opposing confidence</p><CommitteeDrawing rows={activeLearningFixtures.opposing} label="Opposing confidence" /></div>
    </div>
    <Key items={[
      { name: 'class 0', colour: ink.class0, mark: 'block' },
      { name: 'class 1', colour: ink.class1, mark: 'block' },
      { name: 'mean member entropy', colour: ink.muted, mark: 'block' },
      { name: 'disagreement D', colour: ink.focus, mark: 'block' },
    ]} />
    <figcaption>Both committees have the same mean bar and the same H(mean), ln 2. In the shared‑ambiguity committee the whole entropy bar is mean member entropy and D is 0. In the opposing committee most of it is D.</figcaption>
  </figure>;
}

/* ============================================================ §5 · coverage geometry */

const placement = { L1: [0.5, 1.15], A: [-1, 0.35], B: [1, 0.35], C: [1, 0.35], D: [0, -1.05] };
const DOMAIN = [-0.9, 4.6];

/** The candidate plane with equal x and y scales. `centres` are the IDs chosen so far;
 * every unchosen candidate is joined to its nearest centre with the distance printed. */
export function CoveragePlane({ centres, describe, maxWidth = 460, onToggle, interactive = false }) {
  const { anchors, candidates } = activeLearningFixtures;
  const result = coveringDistances(anchors, candidates, centres);
  const worstIds = result.assignments.filter(row => row.distance > 1e-12 && Math.abs(row.distance - result.radius) <= 1e-12).map(row => row.id);
  return <Canvas label={describe} maxWidth={maxWidth} height={(W, fs) => {
    const left = textWidth('4', fs) + 10, right = W - 0.6 * fs;
    return 1.6 * fs + (right - left) + 2.6 * fs + 4;
  }}>{({ width: W, fs }) => {
    const left = textWidth('4', fs) + 10, right = W - 0.6 * fs;
    const size = right - left, top = 1.6 * fs, bottom = top + size;
    const unit = size / (DOMAIN[1] - DOMAIN[0]);
    const x = value => left + (value - DOMAIN[0]) * unit;
    const y = value => bottom - (value - DOMAIN[0]) * unit;
    const radiusText = `covering radius r = ${round(result.radius, 6)}`;
    const lineLabel = row => {
      const mx = (row.point.x + row.center.x) / 2, my = (row.point.y + row.center.y) / 2;
      const dx = row.point.x - row.center.x, dy = row.point.y - row.center.y;
      const vertical = Math.abs(dx) < Math.abs(dy);
      const side = row.id === 'B' ? 1 : -1;
      if (row.distance < 0.5) return { x: x(mx), y: y(my) + 1.9 * fs, anchor: 'middle' };
      return vertical
        ? { x: x(mx) + side * 0.5 * fs, y: y(my) + 0.35 * fs, anchor: side > 0 ? 'start' : 'end' }
        : { x: x(mx), y: y(my) - 0.55 * fs, anchor: 'middle' };
    };
    return <>
      <Label x={2} y={fs} fill={ink.light}>{radiusText}</Label>
      <rect x={left} y={top} width={size} height={size} fill="none" stroke={ink.axis} strokeWidth="1.2" />
      {[0, 1, 2, 3, 4].map(value => <g key={value}>
        <line className="al-axis" x1={x(value)} x2={x(value)} y1={bottom} y2={bottom + 5} />
        <text className="al-tick" x={x(value)} y={bottom + 8 + fs} textAnchor="middle">{value}</text>
        <line className="al-axis" x1={left - 5} x2={left} y1={y(value)} y2={y(value)} />
        <text className="al-tick" x={left - 8} y={y(value) + 0.35 * fs} textAnchor="end">{value}</text>
      </g>)}
      {result.assignments.filter(row => row.distance > 1e-12).map(row => {
        const at = lineLabel(row);
        const isWorst = worstIds.includes(row.id);
        return <g key={row.id}>
          <line x1={x(row.point.x)} y1={y(row.point.y)} x2={x(row.center.x)} y2={y(row.center.y)} stroke={isWorst ? ink.light : ink.muted} strokeWidth={isWorst ? 2 : 1.4} />
          <Label x={at.x} y={at.y} anchor={at.anchor} fill={isWorst ? ink.light : ink.neutral}>{round(row.distance, 3)}</Label>
        </g>;
      })}
      {anchors.map(point => <g key={point.id}>
        <Cross cx={x(point.x)} cy={y(point.y)} r={0.4 * fs} />
        <Label x={x(point.x) + placement.L1[0] * fs} y={y(point.y) + placement.L1[1] * fs} fill={ink.light}>{point.id}</Label>
      </g>)}
      {candidates.map(point => {
        const picked = centres.includes(point.id);
        const [ox, oy] = placement[point.id];
        const mark = <>
          {worstIds.includes(point.id) && <circle cx={x(point.x)} cy={y(point.y)} r={0.8 * fs} fill="none" stroke={ink.light} strokeWidth="1.4" strokeDasharray="3 3" />}
          <circle className="al-point-focus" cx={x(point.x)} cy={y(point.y)} r={picked ? 9 : 7} fill={picked ? ink.focus : ink.ground} stroke={picked ? ink.ground : ink.neutral} strokeWidth="1.8" />
          <Label x={x(point.x) + ox * fs} y={y(point.y) + oy * fs} anchor={ox < 0 ? 'end' : ox > 0 ? 'start' : 'middle'} fill={picked ? ink.focus : ink.light} weight={600}>{point.id}</Label>
        </>;
        return interactive
          ? <g key={point.id} className="al-point" role="button" tabIndex={0} aria-pressed={picked} aria-label={`${point.id} at (${point.x}, ${point.y})${picked ? ', in your batch' : ''}`}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onToggle(point.id); } }}>{mark}</g>
          : <g key={point.id}>{mark}</g>;
      })}
      {interactive && <rect x={left - 0.6 * fs} y={top} width={size + 1.2 * fs} height={size} fill="none" pointerEvents="all" className="al-point"
        onClick={event => {
          // A click selects the candidate nearest the pointer, so close points such as A and B never shadow each other.
          const svg = event.currentTarget.ownerSVGElement;
          const box = svg.getBoundingClientRect();
          const view = svg.viewBox.baseVal;
          const px = (event.clientX - box.left) * view.width / box.width, py = (event.clientY - box.top) * view.height / box.height;
          const nearest = candidates.map(point => ({ id: point.id, d: Math.hypot(x(point.x) - px, y(point.y) - py) })).sort((l, r) => l.d - r.d)[0];
          if (nearest && nearest.d <= Math.max(18, 1.2 * fs)) onToggle(nearest.id);
        }} />}
    </>;
  }}</Canvas>;
}

export function FarthestFirstFigure() {
  const steps = [[], ['C'], ['C', 'D']];
  const titles = ['Anchor only', 'Step 1: add C', 'Step 2: add D'];
  return <figure className="al-figure" data-al-figure="farthest-first-steps">
    <div className="al-panels">{steps.map((centres, index) => {
      const result = coveringDistances(activeLearningFixtures.anchors, activeLearningFixtures.candidates, centres);
      const describe = `${titles[index]}. Centres: L1${centres.map(id => `, ${id}`).join('')}. ${result.assignments.filter(row => row.distance > 0).map(row => `${row.id} is ${round(row.distance, 6)} from ${row.center.id}`).join('; ')}. Covering radius ${round(result.radius, 6)}.`;
      return <div key={index}><p className="al-panel-title">{titles[index]}</p><CoveragePlane centres={centres} describe={describe} maxWidth={420} /></div>;
    })}</div>
    <Key items={[
      { name: 'labelled anchor L1', colour: ink.light, mark: 'cross' },
      { name: 'candidate', colour: ink.neutral, mark: 'ring' },
      { name: 'chosen for the batch', colour: ink.focus, mark: 'dot' },
      { name: 'sets the covering radius', colour: ink.light, mark: 'ring' },
    ]} />
    <figcaption>Each line joins a candidate to its nearest centre and carries its length. The dashed ring marks the candidate, or tied candidates, whose line is longest: that length is the covering radius. Adding C, then D, shrinks the radius from 4 to √1.01 ≈ 1.004988.</figcaption>
  </figure>;
}

/* ============================================================ §6 · measured acquisition curves */

export const strategyStyle = {
  random: { colour: ink.neutral, dash: '' },
  entropy: { colour: ink.test, dash: '8 4' },
  committee: { colour: ink.class2, dash: '2 4' },
  farthest: { colour: ink.dev, dash: '10 4 2 4' },
};

export function CurvesDrawing({ experiment, strategy, run, revealed }) {
  const means = name => Array.from({ length: 31 }, (_, index) => experiment.traces[name].reduce((sum, trace) => sum + trace.development_correct[index], 0) / experiment.traces[name].length);
  const trace = experiment.traces[strategy][run];
  const allScores = experiment.strategies.flatMap(name => experiment.traces[name].flatMap(row => row.development_correct));
  const lower = Math.max(0, Math.floor(Math.min(...allScores) / 5) * 5);
  const label = `Development rows correct out of 80 against total fitting labels, 6 to 36. Four mean curves, one per strategy, and the single run of ${strategy} with seed ${trace.seed} drawn thicker. The amber line marks ${6 + revealed} fitting labels, where this run scores ${trace.development_correct[revealed]}.`;
  return <Canvas label={label} maxWidth={760} height={(W, fs) => 3.6 * fs + Math.max(180, 0.55 * W) + 3.6 * fs}>{({ width: W, fs }) => {
    const left = textWidth('80', fs) + 10, right = W - 0.6 * fs;
    const top = 3.6 * fs, bottom = top + Math.max(180, 0.55 * W);
    const x = index => left + (right - left) * index / 30;
    const y = value => bottom - (bottom - top) * (value - lower) / (80 - lower);
    const ticks = [];
    for (let value = lower; value <= 80; value += 5) ticks.push(value);
    const marker = `${6 + revealed} labels: ${trace.development_correct[revealed]}`;
    return <>
      <text className="al-tick" x={2} y={fs}>correct / 80</text>
      <line className="al-axis" x1={left} x2={left} y1={top} y2={bottom} />
      {ticks.map(value => <g key={value}>
        <line className="al-axis" x1={left - 5} x2={left} y1={y(value)} y2={y(value)} />
        <text className="al-tick" x={left - 8} y={y(value) + 0.35 * fs} textAnchor="end">{value}</text>
      </g>)}
      <XAxis y={bottom} x={value => x(value - 6)} from={6} to={36} step={10} fs={fs} width={W} left={left} right={right} title="total fitting labels" />
      {experiment.strategies.map(name => <polyline key={name} points={means(name).map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(' ')}
        fill="none" stroke={strategyStyle[name].colour} strokeWidth="1.8" strokeDasharray={strategyStyle[name].dash || undefined} opacity={name === strategy ? 1 : 0.75} />)}
      <polyline points={trace.development_correct.map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(' ')}
        fill="none" stroke={strategyStyle[strategy].colour} strokeWidth="3.4" />
      <line x1={x(revealed)} x2={x(revealed)} y1={top} y2={bottom} stroke={ink.focus} strokeWidth="1.6" strokeDasharray="4 4" />
      <circle cx={x(revealed)} cy={y(trace.development_correct[revealed])} r="5.5" fill={ink.focus} stroke={ink.ground} strokeWidth="1.2" />
      <Label x={clampX(x(revealed), textWidth(marker, fs), W)} y={2.3 * fs} anchor="middle" fill={ink.focus}>{marker}</Label>
    </>;
  }}</Canvas>;
}

/* ============================================================ §7 · an annotation record's states */

const states = [
  ['Candidate', 'eligible input, not yet requested'],
  ['Pending', 'ID reserved, so it is not requested twice'],
  ['Answered', 'label, annotator and input version stored'],
  ['Checked', 'answer passes review and may enter L'],
  ['Fitted', 'model version that used it is noted'],
];

export function AnnotationStatesFigure() {
  const label = 'An annotation record moves through five states: Candidate, Pending, Answered, Checked and Fitted. From Answered, an unreadable, abstained or disputed answer branches to a Review state; only after review does it reach Checked. It never turns into class 0 on the way.';
  return <figure className="al-figure" data-al-figure="annotation-states">
    <Canvas label={label} maxWidth={680} height={(W, fs) => {
      const room = W - 2.6 * fs - 4;
      const rows = states.map(([, text]) => 1 + wrap(text, room, fs).length);
      const review = 2 + wrap('unreadable, abstained or disputed; never filled in as class 0', W - 5.2 * fs - 4, fs).length;
      return 0.4 * fs + rows.reduce((sum, n) => sum + n * 1.3 * fs + 1.4 * fs, 0) + review * 1.3 * fs + 1.4 * fs;
    }}>{({ width: W, fs }) => {
      const nx = 0.9 * fs, tx = 2.6 * fs, room = W - tx - 4;
      const reviewX = 3.2 * fs, reviewTx = 5.2 * fs;
      const reviewLines = wrap('unreadable, abstained or disputed; never filled in as class 0', W - reviewTx - 4, fs);
      let y = 0.4 * fs;
      const nodes = [];
      let reviewNode = null;
      states.forEach(([name, text], index) => {
        const lines = wrap(text, room, fs);
        nodes.push({ name, lines, y: y + 0.7 * fs, top: y });
        y += (1 + lines.length) * 1.3 * fs + 1.4 * fs;
        if (index === 2) { reviewNode = { y: y + 0.7 * fs, top: y }; y += (2 + reviewLines.length) * 1.3 * fs + 1.4 * fs; }
      });
      return <>
        {nodes.slice(0, -1).map((node, index) => <Arrow key={index} x1={nx} y1={node.y + 0.6 * fs} x2={nx} y2={nodes[index + 1].y - 0.6 * fs - 2} colour={ink.axis} />)}
        <Arrow x1={nx + 0.45 * fs} y1={nodes[2].y + 0.45 * fs} x2={reviewX - 0.4 * fs} y2={reviewNode.y - 0.5 * fs} colour={ink.class1} dash="4 3" />
        <Arrow x1={reviewX - 0.4 * fs} y1={reviewNode.y + 0.5 * fs} x2={nx + 0.45 * fs} y2={nodes[3].y - 0.45 * fs} colour={ink.class1} dash="4 3" />
        {nodes.map((node, index) => <g key={node.name}>
          <circle cx={nx} cy={node.y} r={0.55 * fs} fill={index === 4 ? ink.focus : ink.ground} stroke={index === 4 ? ink.ground : ink.light} strokeWidth="1.8" />
          <Label x={tx} y={node.y + 0.35 * fs} fill={ink.light} weight={600}>{node.name}</Label>
          <Lines x={tx} y={node.y + 0.35 * fs + 1.3 * fs} lines={node.lines} fs={fs} />
        </g>)}
        <rect x={reviewX - 0.45 * fs} y={reviewNode.y - 0.45 * fs} width={0.9 * fs} height={0.9 * fs} fill={ink.ground} stroke={ink.class1} strokeWidth="1.8" transform={`rotate(45 ${reviewX} ${reviewNode.y})`} />
        <Label x={reviewTx} y={reviewNode.y + 0.35 * fs} fill={ink.class1} weight={600}>Review</Label>
        <Lines x={reviewTx} y={reviewNode.y + 0.35 * fs + 1.3 * fs} lines={reviewLines} fs={fs} />
      </>;
    }}</Canvas>
    <figcaption>The record's states. The dashed branch is the review path: an answer that cannot be used goes to review or adjudication and comes back to Checked only after that.</figcaption>
  </figure>;
}

/* ============================================================ §7 and §8 · selection bias */

export const biasItems = { loss: [0, 1, 0, 1], q: [0.1, 0.4, 0.1, 0.4] };

export function SelectionBiasFigure({ weighted = false }) {
  const { loss, q } = biasItems;
  const population = loss.reduce((sum, value) => sum + value, 0) / loss.length;
  const selected = loss.reduce((sum, value, index) => sum + q[index] * value, 0);
  const weights = loss.map((value, index) => value / (4 * q[index]));
  const corrected = weights.reduce((sum, value, index) => sum + q[index] * value, 0);
  const label = `Four deployment items with losses ${loss.join(', ')} for a fixed model. Bars show the probabilities ${q.join(', ')} with which a query rule picks each item. The plain average loss is ${round(population)}; the loss averaged over the query rule's picks is ${round(selected)}.${weighted ? ` Weighting each picked loss by 1/(4q) gives ${weights.map(value => round(value)).join(', ')}, whose average over the picks is ${round(corrected)}.` : ''}`;
  return <figure className="al-figure" data-al-figure={weighted ? 'importance-weighted-items' : 'selection-bias-items'}>
    <Canvas label={label} maxWidth={680} height={(W, fs) => 0.4 * fs + 4 * (weighted ? 4.2 : 3) * fs + 0.6 * fs + (weighted ? 3 : 2) * 1.35 * fs + 4}>{({ width: W, fs }) => {
      const rowH = (weighted ? 4.2 : 3) * fs;
      const gl = textWidth('item 4', fs) + 8;
      const tile = 0.95 * fs;
      const barLeft = gl + tile + 0.6 * fs + textWidth('ℓ = 1', fs) + 0.8 * fs;
      const qText = 'q = 0.4';
      const barRoom = Math.max(3 * fs, W - barLeft - textWidth(qText, fs) - 0.8 * fs);
      const stacked = barRoom < 6 * fs;
      const barStart = stacked ? gl : barLeft;
      const barSpan = stacked ? W - gl - textWidth(qText, fs) - 0.8 * fs : barRoom;
      const scale = value => value / 0.4 * barSpan;
      const summaryY = 0.4 * fs + 4 * rowH + 0.6 * fs + fs;
      return <>
        {loss.map((value, index) => {
          const top = 0.4 * fs + index * rowH;
          const barY = stacked ? top + 1.45 * fs : top + 0.2 * fs;
          return <g key={index}>
            <Label x={2} y={top + fs} fill={ink.light}>{`item ${index + 1}`}</Label>
            <rect x={gl} y={top + 0.1 * fs} width={tile} height={tile} fill={value ? ink.class1 : 'none'} stroke={value ? ink.ground : ink.muted} strokeWidth="1.4" />
            <Label x={gl + tile + 0.6 * fs} y={top + fs} fill={value ? ink.class1 : ink.neutral}>{`ℓ = ${value}`}</Label>
            <rect x={barStart} y={barY} width={scale(q[index])} height={0.8 * fs} fill={ink.focus} />
            <Label x={barStart + scale(q[index]) + 0.5 * fs} y={barY + 0.75 * fs} fill={ink.focus}>{`q = ${q[index]}`}</Label>
            {weighted && <Label x={gl} y={top + (stacked ? 3.55 : 2.4) * fs} fill={ink.class2}>{`ℓ/(4q) = ${round(weights[index], 3)}`}</Label>}
          </g>;
        })}
        <Label x={2} y={summaryY} fill={ink.light}>{`plain average of ℓ: ${round(population)}`}</Label>
        <Label x={2} y={summaryY + 1.35 * fs} fill={ink.focus}>{`average over the picks, Σ q ℓ: ${round(selected)}`}</Label>
        {weighted && <Label x={2} y={summaryY + 2.7 * fs} fill={ink.class2}>{`weighted, Σ q · ℓ/(4q): ${round(corrected)}`}</Label>}
      </>;
    }}</Canvas>
    <figcaption>{weighted
      ? 'Each picked loss is divided by 4q: rarely picked items count for more, often picked ones for less. Averaged over the query rule, the weighted loss returns the plain average, 0.5.'
      : 'Items 2 and 4 carry the loss and are picked four times as often as items 1 and 3. Averaging over the picks gives 0.8, but the model fails on only half of the items.'}</figcaption>
  </figure>;
}

/* ============================================================ §6 · downloads */

export function ExperimentDownloads() {
  return <div className="al-downloads">
    <p><a href="/learn/downloads/active-learning/banknote-active-learning.py" download>Complete Python program</a> · <a href="/learn/downloads/active-learning/banknote-subset.csv" download>480-row data file</a> · <a href="/learn/downloads/active-learning/data-provenance.md" download>Data source and split</a></p>
    <CodeBlock language="python" filename="banknote-active-learning.py">{activeLearningProgram}</CodeBlock>
  </div>;
}

export { uncertaintyScores };
