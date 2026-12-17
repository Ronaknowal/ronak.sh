import { useState } from 'react';
import {
  dependentGames, explainPolynomial, impurityImportance, informationFromCounts, maskMatrix, xorWorld, duplicateColumns,
} from '../../data/selection-models';
import {
  candidates, explainedCases, featureLabels, fourFieldModel, majorityBaseline, permutationRecords,
  selectedModel, split,
} from '../../data/selection-data';
import {
  Arrow, Bars, C, Canvas, Choice, Controls, Figure, Lab, Readout, Sub, T, Table, Waterfall, fixed, round, signed,
  textWidth,
} from './SelectionShared.jsx';

const SMALL_LABELS = fourFieldModel.labels;

/* ============================================================ §1 · question map */

const ROUTES = {
  information: {
    name: 'What does this measurement reveal on its own?',
    short: 'information',
    steps: [['count the pairs (Xⱼ, Y)', 'move'], ['entropy difference, in bits', 'fixed']],
    model: null,
    sentence: 'Information in the data: only the measurement column Xⱼ and the label column Y are read. Nothing is fitted; the observed rows and the variable definitions stay fixed.',
  },
  permutation: {
    name: 'How much does this fitted model rely on Xⱼ?',
    short: 'reliance',
    steps: [['fitted model f, held fixed', 'state'], ['shuffle Xⱼ among the rows', 'move'], ['score again: loss increase', 'fixed']],
    model: 'fitted once',
    sentence: 'Reliance of a fixed model: the fitted model, the assessment rows, the labels and every other column stay fixed. Only the values of Xⱼ move between rows.',
  },
  refit: {
    name: 'Could we train a useful model without Xⱼ?',
    short: 'remove, refit',
    steps: [['remove column Xⱼ', 'move'], ['fit another model f′', 'state'], ['assess f′ on held-out rows', 'fixed']],
    model: 'fitted again',
    sentence: 'Removal and refitting: the column is taken away and the learning procedure runs again, producing a different fitted model f′. The procedure and the assessment rows stay fixed.',
  },
  attribution: {
    name: 'How is this one prediction allocated?',
    short: 'allocation',
    steps: [['instance x keeps the cells in S', 'move'], ['other cells from reference rows', 'reference'], ['average f: v(S), then split', 'state']],
    model: 'fitted once',
    sentence: 'Allocation of one prediction: the model, the instance x, the output scale and the reference rows stay fixed. What moves is which of x’s own cells are kept in each coalition S.',
  },
  causal: {
    name: 'Would changing the real quantity change the outcome?',
    short: 'causal effect',
    steps: [['change the quantity in the world', 'causal'], ['observe the outcome', 'causal']],
    model: null,
    sentence: 'A causal question: it is about the world that produced the table, not about the table or a model fitted to it. None of the four routes above answers it without causal assumptions and further evidence.',
  },
};
const ROLE = {
  move: { stroke: C.focus, label: 'amber moves' },
  fixed: { stroke: C.neutral, label: 'grey fixed' },
  state: { stroke: C.blue, label: 'blue fitted model' },
  reference: { stroke: C.cyan, label: 'cyan reference' },
  causal: { stroke: C.rose, label: 'outside' },
};

function QuestionMapDrawing({ route }) {
  const spec = ROUTES[route];
  const target = 6; // the measurement in question: flavanoids, column 7 of 13
  return <Canvas label={`The 178 by 13 Wine table with its label column. ${spec.sentence}`} draw={({ width, fs }) => {
    const idW = textWidth('r178', fs) + 0.6 * fs;
    const shownRows = ['r1', 'r2', 'r3', 'r4', 'r5'];
    const columns = 13;
    const cell = Math.max(0.95 * fs, Math.min(1.5 * fs, (Math.min(width, 26 * fs) - idW - 0.8 * fs) / (columns + 1.6)));
    const gridW = idW + cell * columns + 0.6 * cell + cell;
    const processW = Math.max(...Object.values(ROUTES).flatMap(r => r.steps.map(s => textWidth(s[0], fs)))) + 1.4 * fs;
    // The gap between table and process holds the "fitted once/again" label above its arrow, so it is
    // as wide as the longest such label (the same for every route, so switching keeps the layout).
    const gap = Math.max(3 * fs, ...Object.values(ROUTES).filter(r => r.model).map(r => textWidth(r.model, fs) + 1.2 * fs));
    const side = width >= gridW + gap + processW + fs;
    const top = 2.6 * fs;
    const rowH = 1.15 * cell;
    const gridX = 0;
    const cellX = column => gridX + idW + column * cell;
    const yX = cellX(columns) + 0.6 * cell;
    const rowY = row => top + row * rowH;
    const instanceRow = 1;
    const parts = [];
    parts.push(<T key="h1" x={cellX(0)} y={0.9 * fs} fill={C.muted}>13 measurements</T>);
    parts.push(<T key="h2" x={yX + cell / 2} y={0.9 * fs} anchor="middle" fill={C.violet}>Y</T>);
    parts.push(<T key="hj" x={cellX(target) + cell / 2} y={2.05 * fs} anchor="middle" fill={route === 'causal' ? C.muted : C.focus}>Xⱼ</T>);
    shownRows.forEach((id, row) => {
      const y = rowY(row);
      const isInstance = route === 'attribution' && row === instanceRow;
      const isReference = route === 'attribution' && row !== instanceRow;
      parts.push(<T key={`id${row}`} x={idW - 0.4 * fs} y={y + 0.5 * rowH + 0.35 * fs} anchor="end"
        fill={isInstance ? C.focus : isReference ? C.cyan : C.muted}>{id}</T>);
      for (let column = 0; column < columns; column += 1) {
        let stroke = C.faint; let fill = 'none'; let dash;
        if (route === 'information' && column === target) { stroke = C.focus; fill = 'rgba(224,177,108,.18)'; }
        if (route === 'permutation' && column === target) { stroke = C.focus; fill = (row * 3) % 5 < 2 ? 'rgba(224,177,108,.45)' : 'rgba(224,177,108,.15)'; }
        if (route === 'refit' && column === target) { stroke = C.line; dash = '3 3'; }
        if (isInstance) { stroke = C.focus; fill = (column % 3 === 0) ? 'rgba(224,177,108,.35)' : 'none'; }
        if (isReference) { stroke = C.cyan; fill = (column % 3 === 0) ? 'none' : 'rgba(124,199,207,.18)'; }
        if (route === 'causal') stroke = '#2c3136';
        parts.push(<rect key={`c${row}-${column}`} x={cellX(column) + 1} y={y + 1} width={cell - 2} height={rowH - 2}
          fill={fill} stroke={stroke} strokeWidth="1" strokeDasharray={dash} />);
      }
      parts.push(<rect key={`y${row}`} x={yX + 1} y={y + 1} width={cell - 2} height={rowH - 2}
        fill={route === 'information' ? 'rgba(176,160,223,.3)' : 'none'} stroke={route === 'causal' ? '#2c3136' : C.violet} strokeWidth="1" />);
    });
    const tableBottom = rowY(shownRows.length);
    parts.push(<T key="more" x={idW - 0.4 * fs} y={tableBottom + 1.1 * fs} anchor="end" fill={C.muted}>⋮</T>);
    parts.push(<T key="count" x={cellX(0)} y={tableBottom + 1.1 * fs} fill={C.muted}>178 rows in all</T>);
    if (route === 'refit') {
      const x0 = cellX(target); const y0 = top; const y1 = tableBottom;
      parts.push(<line key="x1" x1={x0 + 2} y1={y0 + 2} x2={x0 + cell - 2} y2={y1 - 2} stroke={C.focus} strokeWidth="2" />);
      parts.push(<line key="x2" x1={x0 + cell - 2} y1={y0 + 2} x2={x0 + 2} y2={y1 - 2} stroke={C.focus} strokeWidth="2" />);
    }
    // The process: a vertical chain of operations, to the side or underneath.
    const px = side ? gridW + gap : 0;
    const py = side ? top : tableBottom + (spec.model ? 3.8 : 2.4) * fs;
    const boxW = processW;
    const boxH = 1.9 * fs;
    const step = boxH + 1.6 * fs;
    if (spec.model && side) {
      const ax = gridW + 0.4 * fs;
      const ay = top + 0.5 * boxH;
      parts.push(<T key="fitlabel" x={ax} y={ay - 0.75 * fs} fill={C.blue}>{spec.model}</T>);
      parts.push(<Arrow key="fit" x1={ax} y1={ay} x2={px - 0.2 * fs} y2={ay} color={C.blue} />);
    }
    if (spec.model && !side) parts.push(<T key="fitlabel" x={0} y={tableBottom + 2.6 * fs} fill={C.blue}>{spec.model} ↓</T>);
    spec.steps.forEach(([text, role], index) => {
      const y = py + index * step;
      const { stroke } = ROLE[role];
      parts.push(<rect key={`b${index}`} x={px + 1} y={y} width={boxW - 2} height={boxH} rx="3" fill={C.paper}
        stroke={stroke} strokeWidth="1.6" strokeDasharray={role === 'causal' ? '5 4' : undefined} />);
      parts.push(<T key={`t${index}`} x={px + 0.6 * fs} y={y + 0.5 * boxH + 0.35 * fs} fill={stroke === C.neutral ? C.text : stroke}>{text}</T>);
      if (index > 0) parts.push(<Arrow key={`a${index}`} x1={px + boxW / 2} y1={y - step + boxH} x2={px + boxW / 2} y2={y - 0.15 * fs}
        color={role === 'causal' ? C.rose : C.neutral} dashed={role === 'causal'} />);
    });
    const bottom = py + spec.steps.length * step - 1.6 * fs;
    let keyY = bottom + 1.6 * fs;
    const used = [...new Set(spec.steps.map(s => s[1]))];
    const keyX = side ? px : 0;
    const keyText = route === 'causal' ? ['dashed rose: outside this table'] : ['outlines:', ...used.map(role => ROLE[role].label)];
    const keyLines = [];
    keyText.forEach(word => {
      const last = keyLines[keyLines.length - 1];
      if (last && textWidth(`${last.join(' · ')} · ${word}`, fs) <= width - keyX - 2) last.push(word); else keyLines.push([word]);
    });
    keyLines.forEach((line, index) => parts.push(<T key={`key${index}`} x={keyX} y={keyY + index * 1.3 * fs} fill={C.muted}>{line.join(' · ').replace(': ·', ':')}</T>));
    keyY += (keyLines.length - 1) * 1.3 * fs + 0.6 * fs;
    return { height: Math.max(keyY, tableBottom + 1.6 * fs), content: parts };
  }} />;
}

/** F1 — one table, five questions. The drawing shows what each question holds
 * fixed and what it moves; the route is chosen directly beneath it. */
export function QuestionMapLab() {
  const [route, setRoute] = useState('information');
  return <Lab name="One table, five questions: what each holds fixed and what it moves">
    <QuestionMapDrawing route={route} />
    <Controls>
      <Choice label="Question" value={route} onChange={setRoute}
        options={Object.entries(ROUTES).map(([key, spec]) => [key, spec.short])} />
    </Controls>
    <Readout><strong>{ROUTES[route].name}</strong> {ROUTES[route].sentence}</Readout>
  </Lab>;
}

/* ============================================================ §2 · XOR square */

function Mark({ x, y, target, size }) {
  return target === 0
    ? <circle cx={x} cy={y} r={size * 0.55} fill={C.blue} stroke={C.paper} strokeWidth="1.5" />
    : <rect x={x - size * 0.5} y={y - size * 0.5} width={size} height={size} fill={C.rose} stroke={C.paper} strokeWidth="1.5" />;
}

/** F2 — the XOR square and what each single input keeps. */
export function XorSquareFigure() {
  const world = xorWorld();
  const duplicate = duplicateColumns();
  return <Figure name="The XOR square and its projections onto A and onto B"
    caption={<>Blue circles are states with target Y=0 and rose squares are states with Y=1. Each projection keeps only one
      coordinate, so every value of A (or of B) holds one state of each target: a half/half split that carries no
      information. The square itself separates all four. Nothing is trained here; these are exact quantities over a
      declared four-state world.</>}
    after={<Table caption="Two identical measurements each reveal the same single bit; summing them double counts it"
      headers={['quantity', 'bits']} rows={[
        ['I(A; Y), first copy', round(duplicate.first, 6)],
        ['I(B; Y), second copy', round(duplicate.second, 6)],
        ['sum of the two rankings', round(duplicate.sum, 6)],
        ['I((A, B); Y), the pair', round(duplicate.joint, 6)],
      ]} />}>
    <Canvas label={`Four points: A,B = 0,0 with Y 0; 0,1 with Y 1; 1,0 with Y 1; 1,1 with Y 0. Projected onto A or onto B, each value keeps one point of each target, so I(A;Y) = I(B;Y) = ${world.projections[0].information} bits, while the pair gives ${world.jointInformation} bit.`}
      draw={({ width, fs }) => {
        const labelW = textWidth('A and B', fs) + 0.8 * fs;
        const valueW = textWidth('0 bits', fs) + 0.6 * fs;
        const sq = Math.min(9 * fs, width - labelW - valueW - 2 * fs);
        const x0 = labelW + 1.6 * fs;
        const place = value => x0 + value * sq;
        const top = 2.4 * fs;
        const lift = value => top + (1 - value) * sq;
        const mark = 1.1 * fs;
        const parts = [];
        // square: the frame is the data range, ticks sit outside it
        parts.push(<rect key="frame" x={place(0)} y={lift(1)} width={sq} height={sq} fill="none" stroke={C.line} strokeWidth="1" />);
        world.points.forEach(point => parts.push(<Mark key={point.index} x={place(point.a)} y={lift(point.b)} target={point.target} size={mark} />));
        [0, 1].forEach(value => {
          parts.push(<T key={`ax${value}`} x={place(value)} y={lift(0) + 1.9 * fs} anchor="middle" fill={C.muted}>{value}</T>);
          parts.push(<T key={`ay${value}`} x={place(0) - 1.2 * fs} y={lift(value) + 0.35 * fs} anchor="end" fill={C.muted}>{value}</T>);
        });
        parts.push(<T key="la" x={place(0.5)} y={lift(0) + 1.9 * fs} anchor="middle" fill={C.muted}>A</T>);
        parts.push(<T key="lb" x={place(0) - 1.2 * fs} y={lift(0.5) + 0.35 * fs} anchor="end" fill={C.muted}>B</T>);
        parts.push(<T key="lab" x={0} y={1.1 * fs}>A and B together</T>);
        parts.push(<T key="vab" x={width} y={1.1 * fs} anchor="end">{round(world.jointInformation, 6)} bit</T>);
        // projections onto one coordinate
        const strips = [['A alone', 0], ['B alone', 1]];
        strips.forEach(([name, axis], index) => {
          const y = lift(0) + 3.6 * fs + index * 2.6 * fs;
          parts.push(<line key={`sl${index}`} x1={place(0)} x2={place(1)} y1={y} y2={y} stroke={C.line} strokeWidth="1" />);
          world.projections[axis].values.forEach(entry => {
            const cx = place(entry.value);
            parts.push(<Mark key={`m${index}${entry.value}0`} x={cx - 0.7 * fs} y={y} target={0} size={mark * 0.9} />);
            parts.push(<Mark key={`m${index}${entry.value}1`} x={cx + 0.7 * fs} y={y} target={1} size={mark * 0.9} />);
          });
          parts.push(<T key={`sn${index}`} x={0} y={y + 0.35 * fs}>{name}</T>);
          parts.push(<T key={`sv${index}`} x={width} y={y + 0.35 * fs} anchor="end">{round(world.projections[axis].information, 6)} bits</T>);
        });
        return { height: lift(0) + 3.6 * fs + 2.6 * fs + 1.2 * fs, content: parts };
      }} />
  </Figure>;
}

/* ============================================================ §5 · coalitions */

const COALITION_NAMES = ['{ }', '{A}', '{B}', '{A, B}'];

/** The four coalitions of two players as a diamond: the empty coalition at the
 * bottom, the full one at the top. One path is the order "A arrives first"
 * (violet), the other "B arrives first" (peach); each edge carries the
 * arriving player and its increment. */
export function CoalitionDiamond({ values, inputs, label }) {
  return <Canvas label={label} draw={({ width, fs }) => {
    const lines = mask => [inputs ? `${COALITION_NAMES[mask]} ${inputs[mask]}` : COALITION_NAMES[mask], `v = ${round(values[mask], 4)}`];
    const boxW = Math.max(...[0, 1, 2, 3].flatMap(mask => lines(mask).map(text => textWidth(text, fs)))) + 1.2 * fs;
    const boxH = 2.6 * fs;
    const edgeLabels = [
      { from: 0, to: 1, player: 'A', side: -1, colour: C.violet },
      { from: 1, to: 3, player: 'B', side: -1, colour: C.violet },
      { from: 0, to: 2, player: 'B', side: 1, colour: C.peach },
      { from: 2, to: 3, player: 'A', side: 1, colour: C.peach },
    ].map(edge => ({ ...edge, text: `${edge.player} ${signed(values[edge.to] - values[edge.from], 4)}` }));
    const labelW = Math.max(...edgeLabels.map(edge => textWidth(edge.text, fs)));
    const cx = width / 2;
    const dx = Math.min(Math.max(0.62 * boxW, 0.5 * boxW + 0.8 * fs), (width - boxW) / 2 - 1);
    const level = boxH + 2.8 * fs;
    const y = { 3: 0.3 * fs + boxH / 2, 1: 0.3 * fs + boxH / 2 + level, 2: 0.3 * fs + boxH / 2 + level, 0: 0.3 * fs + boxH / 2 + 2 * level };
    const x = { 0: cx, 3: cx, 1: cx - dx, 2: cx + dx };
    const parts = [];
    edgeLabels.forEach((edge, index) => {
      const x1 = x[edge.from]; const y1 = y[edge.from] - boxH / 2;
      const x2 = x[edge.to]; const y2 = y[edge.to] + boxH / 2;
      parts.push(<Arrow key={`e${index}`} x1={x1} y1={y1} x2={x2} y2={y2 + 0.15 * fs} color={edge.colour} width={2} />);
      const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
      const slope = Math.abs((x2 - x1) / (y2 - y1));
      const gap = 0.5 * fs + slope * 0.55 * fs;
      const tx = edge.side < 0 ? Math.max(labelW + 1, mx - gap) : Math.min(width - labelW - 1, mx + gap);
      parts.push(<T key={`l${index}`} x={tx} y={my + 0.35 * fs} anchor={edge.side < 0 ? 'end' : 'start'} fill={edge.colour}>{edge.text}</T>);
    });
    [0, 1, 2, 3].forEach(mask => {
      const [first, second] = lines(mask);
      parts.push(<g key={`b${mask}`}>
        <rect x={x[mask] - boxW / 2} y={y[mask] - boxH / 2} width={boxW} height={boxH} rx="3" fill={C.paper}
          stroke={mask === 3 ? C.focus : C.neutral} strokeWidth={mask === 3 ? 2 : 1.3} />
        <T x={x[mask]} y={y[mask] - 0.2 * fs} anchor="middle">{first}</T>
        <T x={x[mask]} y={y[mask] + 0.95 * fs} anchor="middle" fill={C.muted}>{second}</T>
      </g>);
    });
    return { height: y[0] + boxH / 2 + 0.4 * fs, content: parts };
  }} />;
}

/** F3 — two arrival orders, one allocation. */
export function ArrivalOrderFigure() {
  const explanation = explainPolynomial({ instance: [2, 3], background: [[0, 0]], gamma: 1 });
  const inputs = explanation.masks.map(entry => `(${entry.rows[0].map(value => round(value, 4)).join(', ')})`);
  return <Figure name="Two arrival orders through the four coalitions of f(a, b) = a + b + ab at (2, 3), reference (0, 0)"
    caption={<>Each box is a coalition: the input actually evaluated, with the kept instance values and the reference
      values elsewhere, and its value v. The violet path is the order in which A arrives first; the peach path is the order in
      which B arrives first. Each arrow carries the arriving player and what it adds. Averaging A’s two increments,
      (2 + 8) ÷ 2, gives φ<sub>A</sub> = {round(explanation.phi[0], 6)}; averaging B’s, (3 + 9) ÷ 2, gives
      φ<sub>B</sub> = {round(explanation.phi[1], 6)}. The waterfall starts at v(∅) and adds them, blue for a contribution that raises the
      output; nothing in it says that 5 is the physical effect of changing A.</>}>
    <CoalitionDiamond values={explanation.values} inputs={inputs}
      label="Coalition diamond: none (0,0) v 0; A (2,0) v 2; B (0,3) v 3; A and B (2,3) v 11. A first adds 2 then B adds 9; B first adds 3 then A adds 8." />
    <Waterfall baseline={explanation.baseline} contributions={explanation.phi} names={[['φ', 'A'], ['φ', 'B']]}
      baselineLabel="v(∅)" totalLabel="f(x)" digits={6}
      label={`Waterfall: v of the empty coalition ${round(explanation.baseline, 6)}, plus φ A ${round(explanation.phi[0], 6)}, plus φ B ${round(explanation.phi[1], 6)}, reaches ${round(explanation.prediction, 6)}.`} />
  </Figure>;
}

/** Gap 2 — conditional versus replacement games on one duplicated pair. */
export function DependentGamesFigure() {
  const games = dependentGames();
  const panel = conditional => <div>
    <h4>{conditional ? 'Condition on X₂ = 1' : 'Replace X₁ from reference rows'}</h4>
    <Canvas label={conditional
      ? 'Unit square with data only on the diagonal at (0,0) and (1,1). Keeping X2 = 1 and conditioning leaves only (1,1), so v({X2}) = 1.'
      : 'Unit square with data on the diagonal. Keeping X2 = 1 and filling X1 from the two reference rows gives hybrids (0,1) and (1,1); (0,1) never occurs in the data. v({X2}) = 1/2.'}
      draw={({ width, fs }) => {
        const sq = Math.min(8 * fs, width - 4 * fs);
        const x0 = 2.4 * fs;
        const top = 2.6 * fs;
        const place = value => x0 + value * sq;
        const lift = value => top + (1 - value) * sq;
        const parts = [<rect key="f" x={place(0)} y={lift(1)} width={sq} height={sq} fill="none" stroke={C.line} strokeWidth="1" />];
        [0, 1].forEach(value => {
          parts.push(<T key={`x${value}`} x={place(value)} y={lift(0) + 1.8 * fs} anchor="middle" fill={C.muted}>{value}</T>);
          parts.push(<T key={`y${value}`} x={place(0) - 1.1 * fs} y={lift(value) + 0.35 * fs} anchor="end" fill={C.muted}>{value}</T>);
        });
        parts.push(<T key="ax" x={place(0.5)} y={lift(0) + 1.8 * fs} anchor="middle" fill={C.muted}>X₁</T>);
        parts.push(<T key="ay" x={place(0) - 1.1 * fs} y={lift(0.5) + 0.35 * fs} anchor="end" fill={C.muted}>X₂</T>);
        [[0, 0], [1, 1]].forEach(([a, b]) => parts.push(<circle key={`d${a}`} cx={place(a)} cy={lift(b)} r={0.32 * fs} fill={C.neutral} />));
        const hybrids = conditional ? [[1, 1]] : [[0, 1], [1, 1]];
        hybrids.forEach(([a, b]) => parts.push(<rect key={`h${a}`} x={place(a) - 0.7 * fs} y={lift(b) - 0.7 * fs} width={1.4 * fs} height={1.4 * fs}
          fill="none" stroke={C.cyan} strokeWidth="2" />));
        const s = 0.75 * fs;
        parts.push(<path key="x" d={`M${place(1)},${lift(1) - s} L${place(1) + s},${lift(1)} L${place(1)},${lift(1) + s} L${place(1) - s},${lift(1)} Z`}
          fill="none" stroke={C.violet} strokeWidth="2" />);
        if (!conditional) parts.push(<T key="never" x={place(0) - 0.7 * fs} y={lift(1) - 1.1 * fs} fill={C.cyan}>(0, 1): never observed</T>);
        parts.push(<T key="v" x={0} y={lift(0) + 3.4 * fs}>v({'{'}X₂{'}'}) = {conditional ? '1' : '1/2'}</T>);
        return { height: lift(0) + 4 * fs, content: parts };
      }} />
    <Bars label={`Allocation: phi 1 ${(conditional ? games.conditional : games.replacement).phi[0]}, phi 2 ${(conditional ? games.conditional : games.replacement).phi[1]}`}
      color={C.blue} extent={0.5} digits={4}
      rows={[0, 1].map(index => ({ name: `φ for X${index === 0 ? '₁' : '₂'}`, value: (conditional ? games.conditional : games.replacement).phi[index] }))} />
  </div>;
  return <Figure name="Conditional and replacement games for a duplicated pair X1 = X2 with f(x) = x1"
    caption={<>Grey dots are the only two states that occur, (0, 0) and (1, 1), each with probability ½. The violet diamond is
      the explained point x = (1, 1). Cyan squares are the inputs each rule evaluates for the coalition that keeps
      X₂ = 1. Conditioning stays on the diagonal; replacement fills X₁ from each reference row and so evaluates (0, 1), an
      input the stated dependence makes impossible. The bars are the resulting allocations, from the same model and the
      same instance.</>}>
    <div className="fs-pair">{panel(true)}{panel(false)}</div>
  </Figure>;
}

/* ============================================================ §6 · the Wine study */

/** The row partition: one bar of 178 rows, cut by the two seeded splits and the
 * three inner folds. Reserved rows are hatched and never scored. */
export function RowPartitionFigure() {
  const fitting = split.fitting; const inspection = split.inspection; const reserved = split.reserved;
  const folds = [0, 1, 2].map(fold => candidates[0].folds[fold].total);
  return <Figure name="How the 178 Wine rows are partitioned"
    caption={<>One bar of all {split.total} rows. Blue: the {fitting} fitting rows, cut into three stratified inner folds
      ({folds.join(', ')} rows) with seed {split.foldSeed}; the selector and the tree are fitted inside each fold. Cyan: the
      {' '}{inspection} inspection rows, split from development with seed {split.innerSeed}; they never choose the kept size.
      Hatched rose: the {reserved} reserved rows, split first with seed {split.splitSeed}; they receive no prediction and no
      score here. Every split is stratified by cultivar. A row split is not an assessment of another region, vineyard,
      laboratory or measurement process.</>}>
    <Canvas label={`Partition bar: ${fitting} fitting rows in three folds, ${inspection} inspection rows, ${reserved} reserved rows; development is the first ${split.development}.`}
      draw={({ width, fs }) => {
        const scale = width / split.total;
        const top = 2.2 * fs;
        const barH = 2 * fs;
        const parts = [];
        let x = 0;
        const segments = [
          ...folds.map((size, index) => ({ size, colour: C.blue, text: `fold ${index + 1}`, short: `${index + 1}` })),
          { size: inspection, colour: C.cyan, text: `inspection ${inspection}`, short: `${inspection}` },
          { size: reserved, colour: C.rose, text: `reserved ${reserved}`, short: `${reserved}`, hatched: true },
        ];
        parts.push(<defs key="defs"><pattern id="fs-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={C.rose} strokeWidth="2" /></pattern></defs>);
        const legend = [];
        segments.forEach((segment, index) => {
          const w = segment.size * scale;
          parts.push(<rect key={`s${index}`} x={x} y={top} width={w} height={barH}
            fill={segment.hatched ? 'url(#fs-hatch)' : segment.colour} opacity={segment.hatched ? 1 : 0.55} stroke={C.paper} strokeWidth="1.5" />);
          const label = textWidth(segment.text, fs) + 0.6 * fs <= w ? segment.text : textWidth(segment.short, fs) + 0.4 * fs <= w ? segment.short : null;
          if (label) parts.push(<T key={`t${index}`} x={x + w / 2} y={top + barH / 2 + 0.35 * fs} anchor="middle">{label}</T>);
          if (label !== segment.text && index >= 3) legend.push(segment);
          x += w;
        });
        // development bracket above the first two kinds of rows
        const devW = split.development * scale;
        parts.push(<path key="dev" d={`M1,${top - 0.3 * fs} V${top - 0.8 * fs} H${devW - 1} V${top - 0.3 * fs}`} fill="none" stroke={C.neutral} strokeWidth="1.3" />);
        const devText = textWidth(`development ${split.development}`, fs) <= devW ? `development ${split.development}` : `dev. ${split.development}`;
        parts.push(<T key="devt" x={devW / 2} y={top - 1.15 * fs} anchor="middle" fill={C.muted}>{devText}</T>);
        parts.push(<T key="fit" x={0} y={top + barH + 1.4 * fs} fill={C.blue}>fitting {fitting}: three folds</T>);
        legend.forEach((segment, index) => parts.push(<T key={`lg${index}`} x={0} y={top + barH + (2.7 + 1.3 * index) * fs} fill={segment.colour}>{segment.text}</T>));
        return { height: top + barH + (1.9 + 1.3 * legend.length) * fs, content: parts };
      }} />
  </Figure>;
}

/** Horizontal grid lines broken wherever a label sits on them. */
function gridSegments(y, x1, x2, boxes, fs) {
  const cuts = boxes.filter(box => Math.abs(box.y - y) < 0.75 * fs).sort((a, b) => a.left - b.left);
  const segments = [];
  let start = x1;
  cuts.forEach(box => { if (box.left > start) segments.push([start, box.left - 0.3 * fs]); start = Math.max(start, box.right + 0.3 * fs); });
  if (start < x2) segments.push([start, x2]);
  return segments;
}

/** The three evaluated sizes: fold accuracies and their mean. */
export function FoldAccuracyFigure() {
  const all = candidates.flatMap(entry => entry.folds.map(fold => fold.accuracy));
  const low = 0.74; const high = 0.9;
  return <Figure name="Inner-fold accuracy for the three evaluated kept sizes"
    caption={<>Vertical axis: accuracy on an inner validation fold. Small grey dots are the three folds; the larger mark is
      their mean, printed beside it. Only k = 3, 6 and 13 were fitted, so no line joins them: there is nothing to read in
      between. The filled amber mark is the selected size, {selectedModel.k}; the rule prefers the smaller size on an exact
      tie. These differences are small, and this experiment does not make them decisive.</>}
    after={<Table caption="Correct counts in each inner validation fold, and the mean accuracy"
      headers={['kept size k', 'fold 1', 'fold 2', 'fold 3', 'mean accuracy']}
      rows={candidates.map(entry => [entry.k, ...entry.folds.map(fold => `${fold.correct}/${fold.total}`), fixed(entry.meanAccuracy, 6)])}
      highlight={index => candidates[index].k === selectedModel.k} />}>
    <Canvas label={`Mean inner-fold accuracy: ${candidates.map(entry => `k ${entry.k} gives ${round(entry.meanAccuracy, 4)}`).join('; ')}. Fold accuracies range from ${round(Math.min(...all), 4)} to ${round(Math.max(...all), 4)}.`}
      draw={({ width, fs }) => {
        const left = textWidth('0.88', fs) + 0.8 * fs;
        const right = width - 0.5 * fs;
        const top = 0.6 * fs;
        const plotH = 11 * fs;
        const placeX = k => left + 1.5 * fs + (right - left - 3 * fs) * (k - 3) / 10;
        const placeY = value => top + plotH * (high - value) / (high - low);
        const labels = candidates.map(entry => {
          const text = round(entry.meanAccuracy, 4);
          const w = textWidth(text, fs);
          const x = placeX(entry.k);
          const toLeft = x + 0.8 * fs + w > right;
          const lx = toLeft ? x - 0.8 * fs - w : x + 0.8 * fs;
          return { entry, text, left: lx, right: lx + w, y: placeY(entry.meanAccuracy), anchorX: lx };
        });
        const parts = [];
        [0.76, 0.80, 0.84, 0.88].forEach(value => {
          const y = placeY(value);
          gridSegments(y, left, right, labels, fs).forEach(([a, b], index) => parts.push(<line key={`g${value}${index}`} x1={a} x2={b} y1={y} y2={y} stroke="#2b3035" strokeWidth="1" />));
          parts.push(<T key={`gt${value}`} x={left - 0.5 * fs} y={y + 0.35 * fs} anchor="end" fill={C.muted}>{value.toFixed(2)}</T>);
        });
        parts.push(<line key="axis" x1={left} x2={right} y1={top + plotH} y2={top + plotH} stroke={C.line} strokeWidth="1.2" />);
        candidates.forEach(entry => {
          const x = placeX(entry.k);
          entry.folds.forEach(fold => parts.push(<circle key={`f${entry.k}${fold.fold}`} cx={x} cy={placeY(fold.accuracy)} r={0.22 * fs} fill="#7b8288" />));
          const chosen = entry.k === selectedModel.k;
          parts.push(<circle key={`m${entry.k}`} cx={x} cy={placeY(entry.meanAccuracy)} r={0.42 * fs} fill={chosen ? C.focus : C.paper} stroke={C.focus} strokeWidth="2" />);
          parts.push(<T key={`k${entry.k}`} x={x} y={top + plotH + 1.4 * fs} anchor="middle" fill={C.muted}>k = {entry.k}</T>);
        });
        labels.forEach(label => parts.push(<T key={`l${label.entry.k}`} x={label.anchorX} y={label.y + 0.35 * fs}>{label.text}</T>));
        return { height: top + plotH + 2 * fs, content: parts };
      }} />
  </Figure>;
}

const NARROW_NAMES = { 'nonflavanoid phenols': 'nonflav. phenols', 'alkalinity of ash': 'alkalinity ash', proanthocyanins: 'proanthocyan.', 'color intensity': 'color intens.' };

/** Which fields each fold's selector kept, beside the final refit. */
export function FoldMembershipLab() {
  const [size, setSize] = useState(6);
  const row = candidates.find(entry => entry.k === size);
  const masks = maskMatrix(row.folds, featureLabels.length);
  return <Lab name="Fields kept by each inner fold's selector and by the final refit">
    <Canvas label={`At k = ${size}, fold selectors kept: ${masks.map(entry => entry.selected.map(column => featureLabels[column]).join(', ')).join('; ')}. The final refit at k = ${selectedModel.k} kept ${selectedModel.labels.join(', ')}.`}
      draw={({ width, fs }) => {
        const full = Math.max(...featureLabels.map(name => textWidth(name, fs))) + 0.8 * fs;
        // Full column headings need room for 'fold 1' in each of four columns.
        const narrow = Math.min(4.2 * fs, (width - full) / 4) < textWidth('fold 1', fs) + 0.6 * fs;
        const nameOf = name => (narrow ? NARROW_NAMES[name] ?? name : name);
        const nameW = Math.max(...featureLabels.map(name => textWidth(nameOf(name), fs))) + 0.8 * fs;
        const colW = Math.min(4.2 * fs, (width - nameW) / 4);
        const top = (narrow ? 3.4 : 2.6) * fs;
        const rowH = 1.55 * fs;
        const parts = [];
        const heads = narrow ? ['1', '2', '3', 'all'] : ['fold 1', 'fold 2', 'fold 3', 'final'];
        heads.forEach((head, index) => parts.push(<T key={`h${index}`} x={nameW + colW * (index + 0.5)} y={top - 0.7 * fs} anchor="middle"
          fill={index === 3 ? C.focus : C.muted}>{head}</T>));
        if (narrow) parts.push(<T key="folds" x={nameW + colW * 1.5} y={top - 1.95 * fs} anchor="middle" fill={C.muted}>folds</T>);
        featureLabels.forEach((name, column) => {
          const y = top + column * rowH + rowH / 2;
          parts.push(<T key={`n${column}`} x={0} y={y + 0.35 * fs} fill={selectedModel.columns.includes(column) ? C.text : C.muted}>{nameOf(name)}</T>);
          [...masks.map(entry => entry.membership[column]), selectedModel.columns.includes(column)].forEach((kept, index) => {
            const cx = nameW + colW * (index + 0.5);
            parts.push(kept
              ? <circle key={`c${column}-${index}`} cx={cx} cy={y} r={0.36 * fs} fill={index === 3 ? C.focus : C.blue} />
              : <circle key={`c${column}-${index}`} cx={cx} cy={y} r={0.16 * fs} fill="#555b61" />);
          });
        });
        return { height: top + featureLabels.length * rowH + 0.3 * fs, content: parts };
      }} />
    <Controls>
      <Choice label="Kept size k in each inner fold" value={size} onChange={value => setSize(Number(value))}
        options={candidates.map(entry => [entry.k, `k = ${entry.k}`])} />
    </Controls>
    <Readout>At k = {size}, the three inner selectors kept{' '}
      {masks.map(entry => `{${entry.selected.map(column => featureLabels[column].replace('/', '/​')).join(', ')}}`).join(', ')}.
      The amber column is the final refit on all {split.fitting} fitting rows at k = {selectedModel.k}:{' '}
      {selectedModel.labels.join(', ').replace('/', '/​')}. Blue: kept by that fold’s own selector; small grey dot: not kept.</Readout>
  </Lab>;
}

/** Inspection-row accuracy of the three declared predictors. */
export function InspectionTable() {
  return <Table caption={`Three separately declared predictors on the same ${split.inspection} inspection rows; none was chosen by this score`}
    headers={['model', 'inputs', 'correct', 'accuracy']}
    rows={[
      [`MI-selected tree, k = ${selectedModel.k}`, selectedModel.labels.join(', '), `${selectedModel.correct}/${selectedModel.total}`, fixed(selectedModel.accuracy, 6)],
      ['four-field tree, declared before fitting', fourFieldModel.labels.join(', '), `${fourFieldModel.correct}/${fourFieldModel.total}`, fixed(fourFieldModel.accuracy, 6)],
      [`training-majority baseline (cultivar ${majorityBaseline.class})`, 'none', `${majorityBaseline.correct}/${majorityBaseline.total}`, fixed(majorityBaseline.accuracy, 6)],
    ]} />;
}

/** Permutation and impurity importance, on two separate axes. */
export function ImportanceFigure() {
  const importance = impurityImportance(fourFieldModel.tree, 4);
  return <Figure name="Permutation accuracy decrease and impurity importance for the four-field tree, on separate axes"
    caption={<>Two quantities on two axes. Blue, first: the mean accuracy decrease over twenty donor orderings on the
      {' '}{split.inspection} inspection rows, with each ordering as a light dot on its bar; it is a proportion of rows. Violet, second:
      the tree’s normalized training impurity decrease, a different mechanism in different units. Malic acid is exactly
      zero in both, because the saved tree never splits on it.</>}
    after={<>
      <Table caption="Mean accuracy decrease, its spread over the twenty orderings, and impurity importance"
        headers={['field', 'mean accuracy decrease', 'SD over 20 orderings', 'normalized impurity decrease']}
        rows={permutationRecords.map((entry, index) => [entry.label, fixed(entry.mean, 6), fixed(entry.sd, 6), fixed(importance.normalized[index], 6)])} />
      <Table caption={`Each donor ordering’s accuracy decrease, seeds ${split.donorSeedBase} to ${split.donorSeedBase + split.donorRepeats - 1}`}
        headers={['ordering', ...permutationRecords.map(entry => entry.label)]} limit={6}
        rows={Array.from({ length: split.donorRepeats }, (_, repeat) => [`seed ${split.donorSeedBase + repeat}`, ...permutationRecords.map(entry => fixed(entry.drops[repeat], 6))])} />
    </>}>
    <div className="fs-pair">
      <div><h4>Accuracy decrease when one field is shuffled</h4>
        <Bars label={`Mean accuracy decrease: ${permutationRecords.map(entry => `${entry.label} ${round(entry.mean, 6)}`).join('; ')}.`}
          color={C.blue} digits={4}
          rows={permutationRecords.map(entry => ({ name: entry.label, value: entry.mean, dots: entry.drops }))} /></div>
      <div><h4>Normalized impurity decrease in training</h4>
        <Bars label={`Normalized impurity decrease: ${SMALL_LABELS.map((label, index) => `${label} ${round(importance.normalized[index], 6)}`).join('; ')}.`}
          color={C.violet} digits={4}
          rows={SMALL_LABELS.map((label, index) => ({ name: label, value: importance.normalized[index] }))} /></div>
    </div>
  </Figure>;
}

/** Twelve explained cases, one point each, for a chosen field. */
export function ExplainedCasesLab() {
  const [field, setField] = useState(0);
  const extent = Math.max(...explainedCases.flatMap(entry => entry.phi.map(Math.abs)));
  return <Lab name="One field's attribution across the twelve explained inspection rows">
    <Canvas label={`Twelve points, one per explained row, for the ${SMALL_LABELS[field]} attribution in probability units: ${explainedCases.map(entry => `row ${entry.sourceId} ${round(entry.phi[field], 4)}`).join('; ')}.`}
      draw={({ width, fs }) => {
        const left = textWidth('−0.45', fs) / 2 + 0.3 * fs;
        const right = width - left;
        const place = value => left + (right - left) * (value + extent) / (2 * extent);
        const top = 0.6 * fs;
        const plotH = 7 * fs;
        const parts = [<line key="z" x1={place(0)} x2={place(0)} y1={top} y2={top + plotH} stroke={C.line} strokeWidth="1" strokeDasharray="3 3" />,
          <line key="a" x1={left} x2={right} y1={top + plotH} y2={top + plotH} stroke={C.line} strokeWidth="1.2" />];
        explainedCases.forEach((entry, index) => {
          const value = entry.phi[field];
          parts.push(<circle key={entry.sourceId} cx={place(value)} cy={top + 0.6 * fs + (index % 6) * 1.1 * fs} r={0.3 * fs}
            fill={value === 0 ? C.paper : value > 0 ? C.blue : C.rose} stroke={value === 0 ? C.neutral : 'none'} strokeWidth="1.5" />);
        });
        [-extent, 0, extent].forEach(value => parts.push(<T key={`t${value}`} x={place(value)} y={top + plotH + 1.4 * fs} anchor="middle" fill={C.muted}>{round(value, 2)}</T>));
        return { height: top + plotH + 2 * fs, content: parts };
      }} />
    <Controls>
      <Choice label="Field" value={field} onChange={value => setField(Number(value))} options={SMALL_LABELS.map((label, index) => [index, label])} />
    </Controls>
    <Readout>Each point is one of the twelve explained inspection rows: blue raises the class‑1 probability, rose lowers it,
      a hollow point is exactly zero. Vertical spacing only keeps coincident points countable.
      {explainedCases.every(entry => entry.phi[field] === 0)
        ? ` Every ${SMALL_LABELS[field]} attribution is exactly zero, because the saved tree never splits on it.`
        : ` ${SMALL_LABELS[field]} ranges from ${signed(Math.min(...explainedCases.map(entry => entry.phi[field])), 4)} to ${signed(Math.max(...explainedCases.map(entry => entry.phi[field])), 4)} probability units across these rows.`}
      {' '}This spread is variation between cases, not a confidence interval over training fits.</Readout>
    <Table caption={`Each explained row’s ${SMALL_LABELS[field]} value and attribution`}
      headers={['source row', 'cultivar', `${SMALL_LABELS[field]} value`, 'attribution', 'class‑1 probability']}
      rows={explainedCases.map(entry => [entry.sourceId, entry.actualClass, round(entry.input[field], 4),
        entry.phi[field] === 0 ? 'exactly 0' : signed(entry.phi[field], 6), round(entry.prediction, 4)])} limit={6} />
  </Lab>;
}

/* ============================================================ §7 · deeper */

const WORLDS = [
  { name: 'copy: B = A, Y = A', states: [[0, 0, 0], [1, 1, 1]] },
  { name: 'XOR: Y = A ⊕ B', states: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]] },
  { name: 'AND: Y = A · B', states: [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]] },
  { name: 'noisy: Y≈A, B independent', states: [0, 1].flatMap(a => [0, 1].flatMap(b => [[a, b, a], [a, b, a], [a, b, a], [a, b, 1 - a]])) },
];
/** H(Y), I(A;Y) and I(B;Y|A) for an equally weighted list of (a, b, y) states. */
function informationParts(states) {
  const counts = [[0, 0], [0, 0]];
  states.forEach(([a, , y]) => { counts[a][y] += 1; });
  const first = informationFromCounts(counts);
  const pairCounts = [[0, 0], [0, 0], [0, 0], [0, 0]];
  states.forEach(([a, b, y]) => { pairCounts[2 * a + b][y] += 1; });
  const joint = informationFromCounts(pairCounts);
  return { total: first.targetEntropy, a: first.mutualInformation, bGivenA: joint.mutualInformation - first.mutualInformation, left: joint.conditionalEntropy };
}

/** Gap 3a — information bars for three two-input worlds. */
export function ConditionalInformationFigure() {
  const parts = WORLDS.map(world => ({ ...world, ...informationParts(world.states) }));
  return <Figure name="Target uncertainty split into what A reveals and what B adds once A is known, for four worlds"
    caption={<>Each bar is the target’s uncertainty H(Y) in bits. Blue: I(A; Y), what A reveals alone. Rose: I(B; Y | A),
      what B adds once A is known. Grey: H(Y | A, B), what neither removes. In the copy world B adds nothing after A; in
      XOR A alone reveals nothing and B gives the whole bit once A is known; in AND both parts are present; in the noisy
      copy, Y equals A three times in four and B is an independent fair bit, so most of the bit is left over: neither input
      removes the noise.</>}>
    <Canvas label={parts.map(world => `${world.name}: H(Y) ${round(world.total, 4)}, I(A;Y) ${round(world.a, 4)}, I(B;Y|A) ${round(world.bGivenA, 4)}`).join('. ')}
      draw={({ width, fs }) => {
        const scale = (width - 2) / 1;
        const rowH = 4.6 * fs;
        const content = [];
        parts.forEach((world, index) => {
          const y = index * rowH;
          content.push(<T key={`n${index}`} x={0} y={y + 1 * fs}>{world.name}</T>);
          const barY = y + 1.5 * fs; const barH = 1.1 * fs;
          let x = 1;
          [[world.a, C.blue], [world.bGivenA, C.rose], [world.left, '#5b6167']].forEach(([value, colour], k) => {
            if (value > 1e-12) content.push(<rect key={`r${index}${k}`} x={x} y={barY} width={value * scale} height={barH} fill={colour} stroke={C.paper} strokeWidth="1" />);
            x += value * scale;
          });
          content.push(<T key={`v${index}`} x={0} y={barY + barH + 1.2 * fs} fill={C.muted}>
            {`A ${round(world.a, 3)} · B|A ${round(world.bGivenA, 3)} · left ${round(world.left, 3)} of ${round(world.total, 3)} bit${world.total === 1 ? '' : 's'}`}</T>);
        });
        return { height: parts.length * rowH, content };
      }} />
  </Figure>;
}

/** Gap 3b — a Markov blanket in a small directed graph. */
export function MarkovBlanketFigure() {
  const nodes = {
    Z: [0.12, 0.12], P1: [0.32, 0.38], P2: [0.68, 0.38], Y: [0.5, 0.62], S: [0.88, 0.62], Ch: [0.68, 0.86], D: [0.32, 0.86],
  };
  const edges = [['Z', 'P1'], ['P1', 'Y'], ['P2', 'Y'], ['Y', 'Ch'], ['S', 'Ch'], ['Ch', 'D']];
  const blanket = new Set(['P1', 'P2', 'Ch', 'S']);
  const names = { Ch: 'C' };
  return <Figure name="A small directed graph with the Markov blanket of Y ringed"
    caption={<>An arrow points from a cause to its effect in this stated graph. The amber-ringed nodes are the Markov blanket
      of Y: its parents P1 and P2, its child C, and S, the other parent of that child. Given those four, Y is conditionally
      independent of Z and of D, even though Z influences P1 and D depends on C. Leaving out S would break this: once C is
      known, S carries information about Y.</>}>
    <Canvas label="Directed graph: Z to P1, P1 to Y, P2 to Y, Y to C, S to C, C to D. The blanket of Y is P1, P2, C and S."
      maxWidth={fs => 26 * fs}
      draw={({ width, fs }) => {
        const height = Math.min(0.85 * width, 17 * fs);
        const r = 1.15 * fs;
        const at = key => [r + 2 + nodes[key][0] * (width - 2 * r - 4), r + 2 + nodes[key][1] * (height - 2 * r - 4)];
        const content = [];
        edges.forEach(([from, to]) => {
          const [x1, y1] = at(from); const [x2, y2] = at(to);
          const d = Math.hypot(x2 - x1, y2 - y1);
          const ux = (x2 - x1) / d; const uy = (y2 - y1) / d;
          content.push(<Arrow key={`${from}${to}`} x1={x1 + ux * r} y1={y1 + uy * r} x2={x2 - ux * (r + 2)} y2={y2 - uy * (r + 2)} color={C.neutral} />);
        });
        Object.keys(nodes).forEach(key => {
          const [x, y] = at(key);
          const ring = blanket.has(key);
          content.push(<g key={key}>
            <circle cx={x} cy={y} r={r} fill={key === 'Y' ? 'rgba(176,160,223,.3)' : C.paper} stroke={ring ? C.focus : key === 'Y' ? C.violet : C.line} strokeWidth={ring ? 2.6 : 1.5} />
            <T x={x} y={y + 0.35 * fs} anchor="middle">{names[key] ?? key}</T>
          </g>);
        });
        return { height, content };
      }} />
  </Figure>;
}

/** The unanimity game's arrival orders, separate players against a grouped player. */
export function GroupOrdersFigure() {
  const orders = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
  return <Figure name="Arrival orders in the three-player unanimity game, separately and with A and B grouped"
    caption={<>The last arrival completes the coalition and receives the unit. With three separate players there are six
      orders, and A or B arrives last in four of them: their summed allocation is 4/6 = 2/3. With G = {'{A, B}'} as one player
      there are two orders and G is last in one: 1/2. Both games return one when everyone is present; the allocation changed
      because the players and the averaging changed.</>}>
    <div className="fs-orders">
      <div><h4>Three separate players: six orders</h4>
        {orders.map(order => <p key={order}>{order[0]} → {order[1]} → <span className="is-last">{order[2]}</span> receives 1</p>)}</div>
      <div><h4>G = {'{A, B}'} and C: two orders</h4>
        <p>G → <span className="is-last">C</span> receives 1</p><p>C → <span className="is-last">G</span> receives 1</p></div>
    </div>
  </Figure>;
}

export { Sub };
