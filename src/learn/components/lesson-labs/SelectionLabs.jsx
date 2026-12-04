import { useRef, useState } from 'react';
import {
  explainPolynomial, explainTreeInstance, extrapolationFlags, forwardSelection, informationFromCounts,
  maskLabel, permutationExperiment, permutationSuite, treeDecision,
} from '../../data/selection-models';
import {
  alternativeReference, backgroundIds, backgroundRows, explainedCases, fourFieldModel,
} from '../../data/selection-data';
import {
  Arrow, Bars, C, Canvas, Choice, Controls, CountField, Lab, Readout, Reset, Slider, T, Table, TreeDrawing,
  Waterfall, fixed, round, settled, signed, textWidth,
} from './SelectionShared.jsx';
import { CoalitionDiamond } from './SelectionFigures.jsx';

const SMALL_LABELS = fourFieldModel.labels;
const bitsText = value => `${round(value, 6)} bit${value === 1 ? '' : 's'}`;
const SHORT_LABELS = ['alc', 'malic', 'flav', 'prol'];
const TREE = fourFieldModel.tree;

/* ============================================================ §2 · counts */

const START_COUNTS = [[3, 1], [1, 3]];

/** I1 — change a count, change the information. */
export function CountInformationLab() {
  const [counts, setCounts] = useState(START_COUNTS);
  const lastValid = useRef(null);
  let blocked = false;
  try { lastValid.current = informationFromCounts(counts); } catch { blocked = true; }
  const shown = lastValid.current ?? informationFromCounts(START_COUNTS);
  const edit = (row, column, value) => setCounts(current => current.map((entry, x) => entry.map((old, y) => ((x === row && y === column) ? value : old))));
  return <Lab name="Change a count, change the information">
    <Canvas label={`Unit square with one tile per cell, area count over total ${shown.total}; bars H(Y) ${round(shown.targetEntropy, 6)} bits, H(Y given X) ${round(shown.conditionalEntropy, 6)} bits, difference I(X;Y) ${round(shown.mutualInformation, 6)} bits.`}
      draw={({ width, fs }) => {
        const side = width >= 30 * fs;
        const S = side ? Math.min(11 * fs, 0.4 * width) : Math.min(11 * fs, width - 2 * fs);
        const parts = [];
        // legend line
        parts.push(<rect key="k0" x={0} y={0.25 * fs} width={0.8 * fs} height={0.8 * fs} fill={C.blue} opacity="0.8" />);
        parts.push(<T key="k0t" x={1.1 * fs} y={fs}>Y=0</T>);
        parts.push(<rect key="k1" x={5 * fs} y={0.25 * fs} width={0.8 * fs} height={0.8 * fs} fill={C.rose} opacity="0.8" />);
        parts.push(<T key="k1t" x={6.1 * fs} y={fs}>Y=1</T>);
        const top = 1.8 * fs;
        let x = 0;
        const columnLabels = [];
        [0, 1].forEach(row => {
          const rowTotal = shown.counts[row][0] + shown.counts[row][1];
          const w = S * rowTotal / shown.total;
          let y = top;
          [0, 1].forEach(column => {
            const h = rowTotal === 0 ? 0 : S * shown.counts[row][column] / rowTotal;
            if (w > 0 && h > 0) {
              parts.push(<rect key={`t${row}${column}`} x={x} y={y} width={w} height={h} fill={column === 0 ? C.blue : C.rose}
                opacity="0.8" stroke={C.paper} strokeWidth="1.5" />);
              const text = String(shown.counts[row][column]);
              if (w >= textWidth(text, fs) + 0.6 * fs && h >= 1.4 * fs) {
                parts.push(<T key={`n${row}${column}`} x={x + w / 2} y={y + h / 2 + 0.35 * fs} anchor="middle">{text}</T>);
              }
            }
            y += h;
          });
          if (w > 0) columnLabels.push({ text: `X=${row}`, x: x + w / 2, w });
          x += w;
        });
        columnLabels.forEach((label, index) => {
          const tw = textWidth(label.text, fs);
          if (label.w >= tw || columnLabels.length === 1) {
            parts.push(<T key={`c${index}`} x={Math.min(Math.max(label.x, tw / 2), S - tw / 2)} y={top + S + 1.3 * fs} anchor="middle" fill={C.muted}>{label.text}</T>);
          }
        });
        // uncertainty bars, one scale of zero to one bit
        const bx = side ? S + 3 * fs : 0;
        const by = side ? top : top + S + 2.6 * fs;
        const bw = side ? width - bx - 1 : width - 1;
        const place = value => bx + bw * Math.min(Math.max(value, 0), 1);
        const barH = 1.1 * fs;
        const rows = [['H(Y), before X is known', shown.targetEntropy, 1], ['H(Y | X), after X is known', shown.conditionalEntropy, 0.55]];
        rows.forEach(([name, value, opacity], index) => {
          const y = by + index * 3.4 * fs;
          parts.push(<T key={`bn${index}`} x={bx} y={y + 0.9 * fs}>{name}</T>);
          parts.push(<T key={`bv${index}`} x={bx} y={y + 2.1 * fs} fill={C.muted}>{bitsText(value)}</T>);
          parts.push(<line key={`b0${index}`} x1={bx} x2={bx} y1={y + 2.3 * fs} y2={y + 2.5 * fs + barH} stroke={C.line} strokeWidth="1.2" />);
          if (value > 0) parts.push(<rect key={`b${index}`} x={bx} y={y + 2.4 * fs} width={place(value) - bx} height={barH} fill={C.violet} opacity={opacity} />);
        });
        const my = by + 2 * 3.4 * fs + 0.6 * fs;
        const x1 = place(shown.conditionalEntropy); const x2 = place(shown.targetEntropy);
        if (x2 - x1 > 1) {
          parts.push(<path key="mi" d={`M${x1},${my - 0.4 * fs} V${my} H${x2} V${my - 0.4 * fs}`} fill="none" stroke={C.focus} strokeWidth="2" />);
        }
        parts.push(<T key="mit" x={bx} y={my + 1.4 * fs} fill={C.focus}>I(X; Y) = {bitsText(shown.mutualInformation)}</T>);
        const height = side ? Math.max(top + S + 1.8 * fs, my + 2 * fs) : my + 2 * fs;
        return { height, content: parts };
      }} />
    <Controls>
      <div className="fs-counts">{[0, 1].flatMap(row => [0, 1].map(column => <CountField key={`${row}${column}`} label={`X=${row}, Y=${column}`}
        value={counts[row][column]} min={0} max={10000} onChange={value => edit(row, column, value)} />))}</div>
      <Reset onClick={() => setCounts(START_COUNTS)} />
    </Controls>
    <Readout>
      {blocked && 'These counts have a total of zero, so there are no proportions to compute; the drawing keeps the last valid table. '}
      H(Y) = <strong>{bitsText(shown.targetEntropy)}</strong>; H(Y | X) = <strong>{bitsText(shown.conditionalEntropy)}</strong>;
      {' '}I(X; Y) = <strong>{bitsText(shown.mutualInformation)}</strong>, from {shown.total.toLocaleString('en-US')} observations.
      {shown.targetEntropy === 0 ? ' This target never varies, so there was no uncertainty for X to remove.' : ''}
      {shown.independentExactly && shown.targetEntropy > 0 ? ' The cells match what independence predicts exactly: this table reveals nothing about Y, which is not a certificate of population independence.' : ''}
      {' '}Multiplying every count by the same positive whole number leaves these values the same, because they depend only on
      proportions; it does change how much evidence the table holds.
    </Readout>
    <Table caption="Each value of X: its share, the conditional distribution of Y and the uncertainty it leaves"
      headers={['row', 'count', 'p(X)', 'p(Y=0 | X)', 'p(Y=1 | X)', 'entropy (bits)', 'weighted']}
      rows={shown.conditionals.map(row => [
        `X=${row.index}`, row.count, round(row.weight, 6),
        row.occupied ? round(row.distribution[0], 6) : 'no observations',
        row.occupied ? round(row.distribution[1], 6) : 'no observations',
        row.occupied ? round(row.entropy, 6) : 'contributes 0', round(row.weight * row.entropy, 6),
      ])} />
  </Lab>;
}

/* ============================================================ §3 · lattice */

const LABEL_WORLDS = {
  xor: { name: 'XOR: 0, 1, 1, 0', labels: [0, 1, 1, 0] },
  copy: { name: 'Y = A: 0, 0, 1, 1', labels: [0, 0, 1, 1] },
  and: { name: 'AND: 0, 0, 0, 1', labels: [0, 0, 0, 1] },
  constant: { name: 'every label 0', labels: [0, 0, 0, 0] },
};
const STATES = [[0, 0], [0, 1], [1, 0], [1, 1]];

/** I2 — traverse the subset lattice. */
export function SubsetSearchLab() {
  const [world, setWorld] = useState('xor');
  const [policy, setPolicy] = useState('strict');
  const search = forwardSelection(LABEL_WORLDS[world].labels, policy);
  const subsets = search.world.subsets;
  const evaluated = new Set(search.steps.flatMap(step => step.candidates.map(candidate => `${step.from}-${candidate.mask}`)));
  const takenEdges = new Set(search.path.slice(1).map((mask, index) => `${search.path[index]}-${mask}`));
  return <Lab name="Traverse the subset lattice">
    <Canvas label={`Four states with targets ${LABEL_WORLDS[world].labels.join(', ')}. Lattice: ${subsets.map(entry => `${entry.label} accuracy ${round(entry.accuracy, 4)}`).join('; ')}. The search takes ${search.path.map(maskLabel).join(' then ')} and ${search.stopReason}.`}
      draw={({ width, fs }) => {
        const boxW = textWidth('acc 0.75', fs) + 1.2 * fs;
        const boxH = 2.5 * fs;
        const sq = 5.5 * fs;
        const latticeW = 3 * boxW;
        const side = width >= 2.4 * fs + sq + 3 * fs + latticeW + 2;
        const parts = [];
        // the four states, as in the XOR square
        const sx = 2.4 * fs; const sy = 2.4 * fs;
        parts.push(<T key="st" x={0} y={1 * fs} fill={C.muted}>the four states</T>);
        parts.push(<rect key="sf" x={sx} y={sy} width={sq} height={sq} fill="none" stroke={C.line} strokeWidth="1" />);
        STATES.forEach(([a, b], index) => {
          const cx = sx + a * sq; const cy = sy + (1 - b) * sq;
          const target = LABEL_WORLDS[world].labels[index];
          parts.push(target === 0
            ? <circle key={`p${index}`} cx={cx} cy={cy} r={0.55 * fs} fill={C.blue} stroke={C.paper} strokeWidth="1.5" />
            : <rect key={`p${index}`} x={cx - 0.5 * fs} y={cy - 0.5 * fs} width={fs} height={fs} fill={C.rose} stroke={C.paper} strokeWidth="1.5" />);
        });
        parts.push(<T key="sa0" x={sx} y={sy + sq + 1.8 * fs} anchor="middle" fill={C.muted}>0</T>);
        parts.push(<T key="sa1" x={sx + sq} y={sy + sq + 1.8 * fs} anchor="middle" fill={C.muted}>1</T>);
        parts.push(<T key="sa" x={sx + sq / 2} y={sy + sq + 1.8 * fs} anchor="middle" fill={C.muted}>A</T>);
        parts.push(<T key="sb0" x={sx - 1.1 * fs} y={sy + sq + 0.35 * fs} anchor="end" fill={C.muted}>0</T>);
        parts.push(<T key="sb1" x={sx - 1.1 * fs} y={sy + 0.35 * fs} anchor="end" fill={C.muted}>1</T>);
        parts.push(<T key="sb" x={sx - 1.1 * fs} y={sy + sq / 2 + 0.35 * fs} anchor="end" fill={C.muted}>B</T>);
        const statesBottom = sy + sq + 2.4 * fs;
        // the lattice, empty subset at the bottom
        const lx = side ? sx + sq + 3 * fs : Math.max(1, (width - latticeW) / 2);
        const ly = side ? 0.3 * fs : statesBottom + 0.8 * fs;
        const level = boxH + 2.2 * fs;
        const pos = { 3: [lx + 1.5 * boxW, ly + boxH / 2], 1: [lx + 0.5 * boxW, ly + boxH / 2 + level], 2: [lx + 2.5 * boxW, ly + boxH / 2 + level], 0: [lx + 1.5 * boxW, ly + boxH / 2 + 2 * level] };
        [[0, 1], [0, 2], [1, 3], [2, 3]].forEach(([from, to]) => {
          const key = `${from}-${to}`;
          const taken = takenEdges.has(key);
          const seen = evaluated.has(key);
          const [x1, y1] = pos[from]; const [x2, y2] = pos[to];
          parts.push(<line key={key} x1={x1 + (x2 - x1) * 0.3} y1={y1 - boxH / 2} x2={x2 - (x2 - x1) * 0.25} y2={y2 + boxH / 2}
            stroke={taken ? C.focus : seen ? C.neutral : C.faint} strokeWidth={taken ? 2.6 : 1.4} strokeDasharray={taken ? undefined : seen ? '6 4' : '2 4'} />);
        });
        subsets.forEach(entry => {
          const [x, y] = pos[entry.mask];
          const final = entry.mask === search.finalMask;
          parts.push(<g key={`n${entry.mask}`}>
            <rect x={x - boxW / 2 + 2} y={y - boxH / 2} width={boxW - 4} height={boxH} rx="3" fill={C.paper}
              stroke={final ? C.focus : C.neutral} strokeWidth={final ? 2.4 : 1.3} />
            <T x={x} y={y - 0.15 * fs} anchor="middle" fill={final ? C.focus : C.text}>{entry.label}</T>
            <T x={x} y={y + 0.95 * fs} anchor="middle" fill={C.muted}>acc {round(entry.accuracy, 2)}</T>
          </g>);
        });
        const latticeBottom = pos[0][1] + boxH / 2 + 0.4 * fs;
        return { height: side ? Math.max(statesBottom, latticeBottom) : latticeBottom, content: parts };
      }} />
    <Controls>
      <Choice label="Target labels of the four states" value={world} onChange={setWorld}
        options={Object.entries(LABEL_WORLDS).map(([key, entry]) => [key, entry.name])} />
      <Choice label="Search rule" value={policy} onChange={setPolicy}
        options={[['strict', 'strict gain'], ['forceTwo', 'force two']]} />
    </Controls>
    <Readout>
      The search takes {search.path.map(maskLabel).join(' → ')} and finishes at accuracy <strong>{round(search.finalScore, 4)}</strong>;
      it {search.stopReason}.
      {policy === 'strict' && !search.reachedPair && subsets[3].accuracy > search.finalScore
        ? ` The pair {A, B} scores ${round(subsets[3].accuracy, 4)}, but this rule never evaluates it, because neither single addition improved on the empty subset.`
        : ''}
      {policy === 'forceTwo' ? ' Forcing two additions reaches the pair whether or not the first addition helped: a different algorithm, not a universally better one.' : ''}
      {' '}Amber: the path taken and where it finished. Grey dashes: evaluated and not taken. Dotted: never evaluated.
    </Readout>
    <Table caption="What the search evaluated at each step"
      headers={['step', 'from', 'its accuracy', 'candidate', 'candidate accuracy', 'taken?']}
      rows={search.steps.flatMap(step => step.candidates.map(candidate => [
        step.step, maskLabel(step.from), round(step.fromScore, 4), candidate.feature, round(candidate.score, 4),
        step.accepted && candidate.mask === step.best.mask ? 'yes' : 'no',
      ]))} />
  </Lab>;
}

/* ============================================================ §4 · donors */

const SENSOR_ROWS = [[-1, -1], [-1, -1], [1, 1], [1, 1]];
const SENSOR_TARGET = [-1, -1, 1, 1];
const PREDICTORS = {
  first: { name: 'sensor 1 (1, 0)', coefficients: [1, 0] },
  second: { name: 'sensor 2 (0, 1)', coefficients: [0, 1] },
  average: { name: 'average (½, ½)', coefficients: [0.5, 0.5] },
};
const PERMUTED = { first: { name: 'sensor 1', columns: [0] }, second: { name: 'sensor 2', columns: [1] }, group: { name: 'both as a group', columns: [0, 1] } };
const DONORS = {
  halves: { name: '2, 3, 0, 1', donor: [2, 3, 0, 1] },
  pairs: { name: '1, 0, 3, 2', donor: [1, 0, 3, 2] },
  reverse: { name: '3, 2, 1, 0', donor: [3, 2, 1, 0] },
  identity: { name: '0, 1, 2, 3', donor: [0, 1, 2, 3] },
};

/** I3 — follow the donor rows. */
export function DonorPermutationLab() {
  const [model, setModel] = useState('first');
  const [mode, setMode] = useState('first');
  const [donorKey, setDonorKey] = useState('halves');
  const donor = DONORS[donorKey].donor;
  const run = permutationExperiment({ rows: SENSOR_ROWS, target: SENSOR_TARGET, coefficients: PREDICTORS[model].coefficients, donor, columns: PERMUTED[mode].columns });
  const suite = permutationSuite({
    rows: SENSOR_ROWS, target: SENSOR_TARGET, donor,
    models: Object.values(PREDICTORS).map(entry => ({ name: entry.name, coefficients: entry.coefficients })),
  });
  return <Lab name="Follow the donor rows through a fixed predictor">
    <Canvas label={`Donor arrows: ${run.perRow.map(row => `row ${row.index} takes ${PERMUTED[mode].name} from row ${row.donor}`).join('; ')}. MSE ${round(run.baseMse, 6)} before and ${round(run.alteredMse, 6)} after.`}
      draw={({ width, fs }) => {
        const weights = PREDICTORS[model].coefficients;
        const boxW = textWidth('r0: −1, −1', fs) + 1.2 * fs;
        const gap = Math.min(Math.max(width - 2 * boxW, 3 * fs), 12 * fs);
        const x0 = Math.max(0, (width - 2 * boxW - gap) / 2);
        const x1 = x0 + boxW + gap;
        const top = 2 * fs;
        const rowH = 2.5 * fs;
        const boxH = 1.8 * fs;
        const parts = [
          <T key="h0" x={x0} y={1.1 * fs} fill={C.muted}>before</T>,
          <T key="h1" x={x1 + boxW} y={1.1 * fs} anchor="end" fill={C.muted}>after the shuffle</T>,
        ];
        run.perRow.forEach(row => {
          const y = top + row.index * rowH;
          const from = top + row.donor * rowH;
          const moved = row.changed.some(Boolean);
          parts.push(<Arrow key={`a${row.index}`} x1={x0 + boxW + 0.2 * fs} y1={from + boxH / 2} x2={x1 - 0.3 * fs} y2={y + boxH / 2}
            color={row.donor === row.index ? C.line : C.focus} dashed={row.donor === row.index} />);
          parts.push(<rect key={`l${row.index}`} x={x0} y={y} width={boxW} height={boxH} rx="3" fill={C.paper} stroke={C.neutral} strokeWidth="1.2" />);
          parts.push(<T key={`lt${row.index}`} x={x0 + 0.6 * fs} y={y + boxH / 2 + 0.35 * fs}>
            r{row.index}: {row.original.map((value, column) => <tspan key={column} fill={weights[column] === 0 ? C.line : C.text}>{round(value, 2)}{column === 0 ? ', ' : ''}</tspan>)}
          </T>);
          parts.push(<rect key={`r${row.index}`} x={x1} y={y} width={boxW} height={boxH} rx="3" fill={C.paper} stroke={moved ? C.focus : C.neutral} strokeWidth={moved ? 2 : 1.2} />);
          parts.push(<T key={`rt${row.index}`} x={x1 + 0.6 * fs} y={y + boxH / 2 + 0.35 * fs}>
            r{row.index}: {row.hybrid.map((value, column) => <tspan key={column} fill={weights[column] === 0 ? C.line : row.changed[column] ? C.focus : C.text}>{round(value, 2)}{column === 0 ? ', ' : ''}</tspan>)}
          </T>);
        });
        return { height: top + 4 * rowH, content: parts };
      }} />
    <Controls>
      <Choice label="Fixed predictor w₁x₁ + w₂x₂" value={model} onChange={setModel} options={Object.entries(PREDICTORS).map(([key, entry]) => [key, entry.name])} />
      <Choice label="Shuffle" value={mode} onChange={setMode} options={Object.entries(PERMUTED).map(([key, entry]) => [key, entry.name])} />
      <Choice label="Donor row for each row" value={donorKey} onChange={setDonorKey} options={Object.entries(DONORS).map(([key, entry]) => [key, entry.name])} />
    </Controls>
    <Readout>
      Mean squared error <strong>{round(run.baseMse, 6)}</strong> before the shuffle and <strong>{round(run.alteredMse, 6)}</strong> after:
      a change of <strong>{signed(run.increase, 6)}</strong> in squared target units, with the predictor’s coefficients untouched.
      {run.fixedPoints.length > 0 ? ` Row${run.fixedPoints.length > 1 ? 's' : ''} ${run.fixedPoints.join(', ')} donate${run.fixedPoints.length > 1 ? '' : 's'} to ${run.fixedPoints.length > 1 ? 'themselves' : 'itself'} and keep their values.` : ''}
      {PERMUTED[mode].columns.length === 1 && PREDICTORS[model].coefficients[PERMUTED[mode].columns[0]] === 0
        ? ' This predictor never reads the shuffled column, so the shuffle cannot change any of its predictions.' : ''}
      {' '}Amber arrows move values between different rows; a dashed grey arrow is a row donating to itself. Amber numbers are the
      values that arrived; dimmed numbers are coordinates this predictor never reads.
    </Readout>
    <Table caption="Every row: its donor, the fixed predictor’s output and squared error before and after"
      headers={['row ← donor', 'target', 'prediction before → after', 'squared error before → after']}
      rows={run.perRow.map(row => [`${row.index} ← ${row.donor}`, round(row.target, 4),
        `${round(row.basePrediction, 4)} → ${round(row.alteredPrediction, 4)}`, `${round(row.baseSquared, 4)} → ${round(row.alteredSquared, 4)}`])} />
    <Table caption={`MSE change for the same donor rows (${DONORS[donorKey].name}) under each fixed predictor: three separate experiments on three equations`}
      headers={['fixed predictor', 'shuffle sensor 1', 'shuffle sensor 2', 'shuffle both as a group']}
      rows={suite.map(entry => [entry.name, ...entry.results.map(result => signed(result.increase, 4))])} />
  </Lab>;
}

/* ============================================================ §5 · coalitions */

const REFERENCE_SETS = {
  zero: { name: '(0, 0)', rows: [[0, 0]] },
  two: { name: '(0, 0), (1, 1)', rows: [[0, 0], [1, 1]] },
  ones: { name: '(1, 1)', rows: [[1, 1]] },
  mixed: { name: '(0, 3), (2, 0)', rows: [[0, 3], [2, 0]] },
};

/** I4 — the same instance against a changeable reference and interaction. */
export function CoalitionReferenceLab() {
  const [gamma, setGamma] = useState(1);
  const [referenceKey, setReferenceKey] = useState('two');
  const reference = REFERENCE_SETS[referenceKey].rows;
  const explanation = explainPolynomial({ instance: [2, 3], background: reference, gamma });
  const single = reference.length === 1;
  const inputs = single ? explanation.masks.map(entry => `(${entry.rows[0].map(value => round(value, 4)).join(', ')})`) : null;
  return <Lab name="Coalition values from actual hybrid rows, and the allocation they give">
    <CoalitionDiamond values={explanation.values} inputs={inputs}
      label={`Coalitions of f(a,b) = a + b + ${round(gamma, 2)}ab at (2,3): ${explanation.values.map((value, mask) => `${['none', 'A', 'B', 'A and B'][mask]} ${round(value, 4)}`).join('; ')}.`} />
    <Waterfall baseline={explanation.baseline} contributions={explanation.phi} names={[['φ', 'A'], ['φ', 'B']]}
      baselineLabel="v(∅)" totalLabel="f(x)" digits={4}
      label={`Waterfall from ${round(explanation.baseline, 4)} through φ A ${round(explanation.phi[0], 4)} and φ B ${round(explanation.phi[1], 4)} to ${round(settled(explanation.reconstruction), 4)}.`} />
    <Controls>
      <Slider label="Interaction γ in a + b + γab" value={gamma} min={-2} max={3} step={0.5} onChange={setGamma} format={value => round(value, 2)} />
      <Choice label="Reference rows" value={referenceKey} onChange={setReferenceKey} options={Object.entries(REFERENCE_SETS).map(([key, entry]) => [key, entry.name])} />
    </Controls>
    <Readout>
      v(∅) = <strong>{round(explanation.baseline, 6)}</strong>, φ<sub>A</sub> = <strong>{round(explanation.phi[0], 6)}</strong>,
      φ<sub>B</sub> = <strong>{round(explanation.phi[1], 6)}</strong>; they add to f(x) = {round(explanation.prediction, 6)}
      {explanation.efficiencyError === 0 ? ' exactly' : ` to within ${round(Math.abs(explanation.efficiencyError), 12)}`}.
      {explanation.orderIndependent
        ? ' Both arrival orders give each player the same increment here, so averaging changes nothing.'
        : ' The two orders give different increments, because the interaction term only appears once both players are present; averaging splits it.'}
      {' '}The mean output over the reference rows is {round(explanation.baseline, 6)}, while the model at their mean input
      ({explanation.meanReferenceInput.map(value => round(value, 4)).join(', ')}) gives {round(explanation.outputOfMeanInput, 6)}.
      {' '}In the diamond, violet edges are the order in which A arrives first and peach edges the order in which B arrives
      first; in the waterfall, blue raises the output and rose lowers it.
    </Readout>
    <Table caption="Every hybrid row: kept instance values in the coalition, everything else from the same reference row"
      headers={['coalition', 'reference row', 'hybrid input', 'f(hybrid)']}
      rows={explanation.masks.flatMap(entry => entry.rows.map((row, index) => [
        ['none', 'A', 'B', 'A and B'][entry.mask], `(${reference[index].map(value => round(value, 4)).join(', ')})`,
        `(${row.map(value => round(value, 4)).join(', ')})`, round(entry.outputs[index], 6),
      ]))} />
  </Lab>;
}

/* ============================================================ §6 · Wine */

/** I5 — one sample's route through the saved tree, with one field edited. */
export function WineRouteLab() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [field, setField] = useState(0);
  const [values, setValues] = useState(() => explainedCases[0].input.slice());
  const decision = treeDecision(TREE, values);
  const probability = TREE.value[decision.leaf][fourFieldModel.classIndex];
  const flags = extrapolationFlags(values, fourFieldModel.fitRanges).filter(flag => flag.outside);
  const limit = fourFieldModel.limits[field];
  const chooseCase = index => { setCaseIndex(index); setValues(explainedCases[index].input.slice()); };
  return <Lab name="A sample's route through the saved four-field tree">
    <TreeDrawing tree={TREE} shortLabels={SHORT_LABELS} controls={fourFieldModel.limits} decision={decision}
      classIndex={fourFieldModel.classIndex} focusField={field}
      label={`The saved tree. This sample goes ${decision.path.map(step => `${SMALL_LABELS[step.field]} ${step.goesLeft ? 'at or below' : 'above'} its threshold`).join(', then ')}, to leaf ${decision.leaf} with class‑1 proportion ${round(probability, 4)}.`} />
    <Controls>
      <Choice label="Explained inspection row" value={caseIndex} onChange={value => chooseCase(Number(value))}
        options={explainedCases.map((entry, index) => [index, `row ${entry.sourceId} (cultivar ${entry.actualClass})`])} />
      <Choice label="Field to edit" value={field} onChange={value => setField(Number(value))} options={SMALL_LABELS.map((label, index) => [index, label])} />
      <Slider label={`${SMALL_LABELS[field]} (source scale)`} value={values[field]} min={limit.minimum} max={limit.maximum}
        step={limit.step} format={value => value.toFixed(limit.decimals === 1 ? 0 : limit.decimals)}
        onChange={value => setValues(current => current.map((old, index) => (index === field ? value : old)))} />
      <Reset onClick={() => { setCaseIndex(0); setValues(explainedCases[0].input.slice()); setField(0); }} />
    </Controls>
    <Readout>
      Values ({values.map((value, index) => `${SHORT_LABELS[index]} ${round(value, 2)}`).join(', ')}) reach leaf {decision.leaf}, which
      holds {TREE.samples[decision.leaf]} fitting rows; its class‑1 proportion is <strong>{round(probability, 4)}</strong>. Amber
      marks the route. alc, malic, flav and prol abbreviate alcohol, malic acid, flavanoids and proline; P₁ is the leaf’s
      class‑1 proportion and n its fitting rows.
      {flags.length > 0
        ? ` Extrapolation: ${flags.map(flag => `${SMALL_LABELS[flag.index]} ${round(flag.value, 2)} lies ${flag.below ? 'below' : 'above'} the fitting range ${round(flag.low, 2)} to ${round(flag.high, 2)}`).join('; ')}. A threshold comparison still answers, but it describes no observed specimen.`
        : ''}
      {' '}Dashed cyan rings mark the splits that read {SMALL_LABELS[field]}{TREE.feature.includes(field) ? '' : ': there are none, so no value of it can change the route'}.
      {' '}No split, threshold or leaf changes: editing an input is not retraining.
    </Readout>
    <Table caption="Each split this sample met. The input is converted to float32 before the comparison, and ≤ goes left."
      headers={['node', 'field', 'value', 'as float32', 'stored threshold, 10 digits', 'goes']}
      rows={decision.path.map(step => [step.node, SMALL_LABELS[step.field], round(step.raw, 4), fixed(step.cast, 6), String(Number(step.threshold.toPrecision(10))), step.goesLeft ? 'left (≤)' : 'right (>)'])} />
  </Lab>;
}

const REFERENCES = {
  fitting: { label: 'all 100 fitting', rows: backgroundRows, ids: backgroundIds },
  cohort: { label: 'class‑3 cohort', rows: alternativeReference.rows, ids: alternativeReference.ids },
};
const maskShort = mask => (mask === 0 ? 'nothing' : mask === 15 ? 'all four' : SHORT_LABELS.filter((_, index) => (mask & (1 << index)) !== 0).join('+'));
const maskText = mask => (mask === 0 ? 'nothing' : SMALL_LABELS.filter((_, index) => (mask & (1 << index)) !== 0).join(' + '));

/** I6 — the allocation of one class‑1 probability, over a chosen reference. */
export function WineAllocationLab() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [referenceKey, setReferenceKey] = useState('fitting');
  const [mask, setMask] = useState(4);
  const reference = REFERENCES[referenceKey];
  const sample = explainedCases[caseIndex];
  const explanation = explainTreeInstance({ tree: TREE, instance: sample.input, background: reference.rows, classIndex: fourFieldModel.classIndex, keepHybrids: true });
  const tally = explanation.leafTally[mask];
  return <Lab name="Allocating one class‑1 probability over a reference">
    <h4>The allocation over this reference</h4>
    <Waterfall baseline={explanation.baseline} contributions={explanation.phi} names={SMALL_LABELS}
      baselineLabel="baseline" totalLabel="probability" digits={4}
      label={`Waterfall from baseline ${round(explanation.baseline, 4)} through ${SMALL_LABELS.map((label, index) => `${label} ${round(explanation.phi[index], 4)}`).join(', ')} to ${round(settled(explanation.reconstruction), 4)}.`} />
    <h4>Where the hybrid rows of one coalition land</h4>
    <Bars label={`Coalition keeping ${maskText(mask)}: ${tally.leaves.map(entry => `${entry.count} hybrid rows reach leaf ${entry.leaf} with class‑1 proportion ${round(entry.probability, 2)}`).join('; ')}.`}
      color={C.cyan} digits={0} unit=" rows" extent={reference.rows.length}
      rows={tally.leaves.map(entry => ({ name: `leaf ${entry.leaf}, P₁ ${round(entry.probability, 2)}`, value: entry.count }))} />
    <Controls>
      <Choice label="Explained inspection row" value={caseIndex} onChange={value => setCaseIndex(Number(value))}
        options={explainedCases.map((entry, index) => [index, `row ${entry.sourceId} (cultivar ${entry.actualClass})`])} />
      <Choice label="Reference rows" value={referenceKey} onChange={setReferenceKey} options={Object.entries(REFERENCES).map(([key, entry]) => [key, entry.label])} />
      <Choice label="Coalition: keep this row’s" value={mask} onChange={value => setMask(Number(value))}
        options={explanation.masks.map(entry => [entry.mask, maskShort(entry.mask)])} />
    </Controls>
    <Readout>
      Baseline <strong>{round(explanation.baseline, 4)}</strong> over {reference.rows.length} reference rows ({referenceKey === 'cohort' ? 'the twelve highest-index fitting rows, all cultivar 3' : 'every fitting row, equally weighted'}); contributions{' '}
      {SMALL_LABELS.map((label, index) => `${label} ${signed(explanation.phi[index], 4)}`).join(', ')}; they rebuild the class‑1
      probability <strong>{round(explanation.prediction, 4)}</strong>{explanation.efficiencyError === 0 ? ' exactly' : ` to within ${round(Math.abs(explanation.efficiencyError), 12)}`}.
      Keeping {maskText(mask)} gives v(S) = <strong>{round(tally.value, 4)}</strong>, the average class‑1 proportion of the leaves
      its {reference.rows.length} hybrid rows reach.
      {referenceKey === 'cohort' ? ' This reference is all cultivar 3, so the statement compares the sample with that cohort; the model and its prediction did not change.' : ''}
      {' '}Blue raises the probability, rose lowers it, a hollow ring is exactly zero. In the coalition list, alc, malic, flav and prol abbreviate the four fields.
    </Readout>
    <Table caption={`Hybrid rows for the coalition keeping ${maskText(mask)}: kept fields take this row’s values (marked ←), the others come from the same reference row`}
      headers={['reference row', ...SMALL_LABELS, 'leaf', 'class‑1 proportion']}
      rows={explanation.masks[mask].rows.map((row, index) => {
        const decision = treeDecision(TREE, row);
        return [`row ${reference.ids[index]}`, ...row.map((value, column) => ((mask & (1 << column)) !== 0 ? `${round(value, 2)} ←` : round(value, 2))),
          decision.leaf, round(decision.probabilities[fourFieldModel.classIndex], 2)];
      })} limit={3} />
    <Table caption="All sixteen coalition values" headers={['kept fields', 'v(S)']}
      rows={explanation.masks.map(entry => [maskText(entry.mask), round(entry.value, 4)])}
      highlight={index => index === mask} limit={4} />
  </Lab>;
}
