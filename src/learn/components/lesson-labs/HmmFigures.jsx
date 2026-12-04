import { useId } from 'react';
import {
  countFlow, durationBars, enumeratePaths, fixtures, infer, insideWindow, objectiveWindows, parameterCount,
  pathShare, repeatedProduct, trellis, withRainyEmission,
} from '../../data/hmm-models.js';
import { emTrack, provenance } from '../../data/hmm-data.js';
import {
  Bars, Canvas, Key, Label, Table, Trellis, TrellisStep, TrellisTable, clampX, constrainedInk, exactly, fixed, ink,
  round, textWidth, weatherInk,
} from './HmmShared.jsx';
import './hmm-labs.css';

/* Every value drawn below comes out of hmm-models.js or hmm-data.js, or is
   recomputed here from the declared model in exact steps. Nothing is invented
   for display. */

const weather = fixtures.weather;
const reports = fixtures.reports;
const main = infer(weather, reports);
const pathText = path => path.map(state => weather.stateNames[state]).join(' → ');

function Arrowhead({ id, colour = ink.edge }) {
  return <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 0 L 10 5 L 0 10 z" fill={colour} />
  </marker>;
}

/* ================================================== §1 · the model as a graph */

function StateGraph() {
  const marker = useId().replace(/:/g, '');
  const describe = `Two hidden states. Rainy starts with probability ${weather.start[0]}, stays Rainy with probability ${weather.transition[0][0]} and moves to Sunny with probability ${weather.transition[0][1]}. Sunny starts with probability ${weather.start[1]}, moves to Rainy with probability ${weather.transition[1][0]} and stays Sunny with probability ${weather.transition[1][1]}.`;
  const geometry = (W, fs) => {
    const r = (textWidth('Sunny', fs) + 0.9 * fs) / 2;
    const d = Math.min(W - 2 * r - 2 * fs, Math.max(textWidth('start 0.6', fs) + textWidth('R→S 0.3', fs) + 1.6 * fs, 4 * r));
    const cy = 1.4 * fs + 1.55 * r + r;
    return { r, d, cy, height: cy + r + 0.9 * r + 1.9 * fs };
  };
  return <Canvas label={describe} maxWidth={520} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
    const { r, d, cy } = geometry(W, fs);
    const xs = [W / 2 - d / 2, W / 2 + d / 2];
    const loop = x => `M ${x - 0.55 * r} ${cy - 0.84 * r} C ${x - 1.1 * r} ${cy - 2.6 * r}, ${x + 1.1 * r} ${cy - 2.6 * r}, ${x + 0.55 * r} ${cy - 0.84 * r}`;
    const across = (from, to, lift) => {
      const a = xs[from];
      const b = xs[to];
      const dir = b > a ? 1 : -1;
      const sx = a + dir * r * 0.87;
      const ex = b - dir * r * 0.87;
      const sy = cy + lift * r * 0.5;
      return `M ${sx} ${sy} Q ${(a + b) / 2} ${cy + lift * 1.35 * r} ${ex} ${sy}`;
    };
    const apex = lift => cy + lift * 0.93 * r;
    return <>
      <defs><Arrowhead id={`${marker}-a`} /></defs>
      {weather.stateNames.map((name, state) => <g key={name}>
        <path d={loop(xs[state])} fill="none" stroke={ink.edge} strokeWidth="1.8" markerEnd={`url(#${marker}-a)`} />
        <Label x={xs[state]} y={cy - 2.16 * r - 0.5 * fs} anchor="middle">stay {weather.transition[state][state]}</Label>
      </g>)}
      <path d={across(0, 1, -1)} fill="none" stroke={ink.edge} strokeWidth="1.8" markerEnd={`url(#${marker}-a)`} />
      <Label x={W / 2} y={apex(-1) - 0.45 * fs} anchor="middle">R→S {weather.transition[0][1]}</Label>
      <path d={across(1, 0, 1)} fill="none" stroke={ink.edge} strokeWidth="1.8" markerEnd={`url(#${marker}-a)`} />
      <Label x={W / 2} y={apex(1) + 1.15 * fs} anchor="middle">S→R {weather.transition[1][0]}</Label>
      {weather.stateNames.map((name, state) => <g key={`n${name}`}>
        <line x1={xs[state]} x2={xs[state]} y1={cy + r + 0.85 * r} y2={cy + r + 2} stroke={ink.focus} strokeWidth="1.6" markerEnd={`url(#${marker}-a)`} />
        <circle cx={xs[state]} cy={cy} r={r} fill={ink.node} stroke={weatherInk[state]} strokeWidth="2" />
        <Label x={xs[state]} y={cy + 0.35 * fs} anchor="middle" fill={weatherInk[state]} weight="600">{name}</Label>
        <Label x={xs[state]} y={cy + r + 0.85 * r + 1.15 * fs} anchor="middle" fill={ink.focus}>start {weather.start[state]}</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

function Unroll({ path }) {
  const describe = `Four hidden nodes in a row joined by three transitions, each with the observed report hanging beneath it. The story drawn is ${pathText(path)}, and the reports are ${reports.map(value => weather.symbolNames[value]).join(', ')}.`;
  const geometry = (W, fs) => {
    const r = (textWidth('Sunny', fs) + 0.9 * fs) / 2;
    const cardW = textWidth('Clean', fs) + 0.8 * fs;
    const colW = W / reports.length;
    const across = colW >= Math.max(2 * r, cardW, textWidth('move 3', fs)) + 1.4 * fs;
    if (across) {
      const cy = 1.6 * fs + r;
      const cardY = cy + r + 1.6 * fs;
      return { across, r, cardW, colW, cy, cardY, height: cardY + 1.6 * fs + 1.7 * fs };
    }
    const rowH = 2 * r + 2.2 * fs;
    return { across, r, cardW, rowH, height: reports.length * rowH };
  };
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
    const g = geometry(W, fs);
    if (g.across) {
      const cx = time => g.colW * (time + 0.5);
      return reports.map((value, time) => <g key={time}>
        {time > 0 && <>
          <line x1={cx(time - 1) + g.r} x2={cx(time) - g.r} y1={g.cy} y2={g.cy} stroke={ink.edge} strokeWidth="2.4" />
          <Label x={(cx(time - 1) + cx(time)) / 2} y={g.cy - g.r - 0.45 * fs} anchor="middle" fill={ink.muted}>move {time}</Label>
        </>}
        <line x1={cx(time)} x2={cx(time)} y1={g.cy + g.r} y2={g.cardY} stroke={ink.muted} strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx={cx(time)} cy={g.cy} r={g.r} fill={ink.node} stroke={weatherInk[path[time]]} strokeWidth="2" />
        <Label x={cx(time)} y={g.cy + 0.35 * fs} anchor="middle" fill={weatherInk[path[time]]} weight="600">{weather.stateNames[path[time]]}</Label>
        <rect x={cx(time) - g.cardW / 2} y={g.cardY} width={g.cardW} height={1.6 * fs} rx="3" fill={ink.ground} stroke={ink.neutral} />
        <Label x={cx(time)} y={g.cardY + 1.15 * fs} anchor="middle" fill={ink.truth}>{weather.symbolNames[value]}</Label>
        <Label x={cx(time)} y={g.cardY + 2.95 * fs} anchor="middle" fill={ink.muted}>t = {time}</Label>
      </g>);
    }
    const nx = W * 0.3;
    const cardX = W * 0.62;
    const cy = time => g.rowH * time + g.r + 0.6 * fs;
    return reports.map((value, time) => <g key={time}>
      {time > 0 && <>
        <line x1={nx} x2={nx} y1={cy(time - 1) + g.r} y2={cy(time) - g.r} stroke={ink.edge} strokeWidth="2.4" />
        <Label x={nx - 0.5 * fs} y={(cy(time - 1) + cy(time)) / 2 + 0.35 * fs} anchor="end" fill={ink.muted}>move {time}</Label>
      </>}
      <line x1={nx + g.r} x2={cardX} y1={cy(time)} y2={cy(time)} stroke={ink.muted} strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx={nx} cy={cy(time)} r={g.r} fill={ink.node} stroke={weatherInk[path[time]]} strokeWidth="2" />
      <Label x={nx} y={cy(time) + 0.35 * fs} anchor="middle" fill={weatherInk[path[time]]} weight="600">{weather.stateNames[path[time]]}</Label>
      <rect x={cardX} y={cy(time) - 0.8 * fs} width={g.cardW} height={1.6 * fs} rx="3" fill={ink.ground} stroke={ink.neutral} />
      <Label x={cardX + g.cardW / 2} y={cy(time) + 0.35 * fs} anchor="middle" fill={ink.truth}>{weather.symbolNames[value]}</Label>
      <Label x={cardX + g.cardW + 0.5 * fs} y={cy(time) + 0.35 * fs} fill={ink.muted}>t = {time}</Label>
    </g>);
  }}</Canvas>;
}

export function GraphUnrollFigure() {
  const path = main.path;
  const joint = enumeratePaths(weather, reports).paths.find(entry => entry.path.every((state, time) => state === path[time]));
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'Rainy', colour: ink.blue, mark: 'box', width: 2 },
      { name: 'Sunny', colour: ink.peach, mark: 'box', width: 2 },
      { name: 'transition', colour: ink.edge, mark: 'line' },
      { name: 'start probability', colour: ink.focus, mark: 'line', width: 1.6 },
      { name: 'emission (report)', colour: ink.muted, mark: 'line', dash: '3 3', width: 1.2 },
    ]} />
    <p className="hmm-subhead">The hidden states and their transitions</p>
    <StateGraph />
    <Table caption="The emission rows: each state's distribution over the three activities"
      headings={['state', ...weather.symbolNames]}
      rows={weather.stateNames.map((name, state) => [name, ...weather.emission[state].map(value => round(value, 4))])} />
    <p className="hmm-subhead">The same model unrolled over the four reports</p>
    <Unroll path={path} />
    <figcaption>
      The graph is a conditional factorisation, not a claim that weather causes errands. A transition joins one hidden
      state to the next; an emission hangs a report off a hidden state, drawn dashed because it is a different kind of
      conditional probability. The unrolled story shown, {pathText(path)}, has a joint probability of{' '}
      {round(joint.joint, 8)} with these four reports. Four reports contain <strong>three</strong> transitions.
    </figcaption>
  </figure>;
}

/* ================================================== §3 · forward trellis */

export function ForwardTrellisFigure() {
  const built = trellis(weather, reports, 'sum');
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'Rainy row', colour: ink.blue, mark: 'box', width: 2 },
      { name: 'Sunny row', colour: ink.peach, mark: 'box', width: 2 },
      { name: 'contribution (width = share of the destination total)', colour: ink.edge, mark: 'line' },
    ]} />
    <Trellis model={weather} observations={reports} mode="sum" focusTime={1}
      label={`A two-row forward trellis over four time steps. ${built.columns.map(column => `At time ${column.time}, report ${weather.symbolNames[column.observation]}, the forward masses are ${column.cells.map(cell => `${weather.stateNames[cell.state]} ${round(cell.value, 8)}`).join(' and ')}.`).join(' ')}`} />
    <figcaption>
      Each node holds a <em>joint</em> mass, P(reports so far and this state), not a probability of the state on its
      own. The edges into time 1 are emphasised; their arithmetic is:
    </figcaption>
    <TrellisStep model={weather} observations={reports} mode="sum" time={1} />
    <TrellisTable model={weather} observations={reports} mode="sum" caption="Every forward cell and its column total" />
    <Table caption="Dividing a column by its own total turns joint mass into the filtered belief"
      headings={['time and report', ...weather.stateNames.map(name => `filtered ${name}`)]}
      rows={main.filtered.map((row, time) => [`${time} ${weather.symbolNames[reports[time]]}`, ...row.map(value => fixed(value, 6))])} />
  </figure>;
}

/* ================================================== §4 · the backward message */

function backwardMessages(model, observations) {
  const states = model.start.length;
  const beta = [Array(states).fill(1)];
  for (let time = observations.length - 2; time >= 0; time -= 1) {
    const next = beta[0];
    beta.unshift(Array.from({ length: states }, (unused, origin) => next.reduce((total, value, destination) =>
      total + model.transition[origin][destination] * model.emission[destination][observations[time + 1]] * value, 0)));
  }
  return beta;
}

export function BackwardMessageFigure() {
  const forward = trellis(weather, reports, 'sum');
  const beta = backwardMessages(weather, reports);
  const evidence = forward.final;
  const meet = forward.columns[1].cells.map(cell => cell.value * beta[1][cell.state]);
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'α: reports up to and including t', colour: ink.neutral, mark: 'box' },
      { name: 'β: message from later reports, flowing back', colour: ink.violet, mark: 'line', dash: '6 4', width: 1.6 },
      { name: 'time 1, where they meet', colour: ink.focus, mark: 'box', width: 2.4 },
    ]} />
    <Trellis model={weather} observations={reports} mode="sum" edgeKind="backward" focusTime={2} focusColumn={1}
      highlightCard={1}
      cellLines={(column, cell) => [`α ${round(cell.value, 7)}`, `β ${round(beta[column.time][cell.state], 6)}`]}
      label={`The forward trellis with backward messages. ${forward.columns.map(column => `At time ${column.time}: ${column.cells.map(cell => `${weather.stateNames[cell.state]} alpha ${round(cell.value, 8)}, beta ${round(beta[column.time][cell.state], 6)}`).join('; ')}.`).join(' ')}`} />
    <figcaption>
      β travels back in time: β at the last time is 1 for both states, and each step back sums transition × the next
      report's emission × the next β. At time 1 the two messages meet:
    </figcaption>
    <ul className="hmm-step">
      {weather.stateNames.map((name, state) => <li key={name}>
        <b>{name}:</b> α₁ × β₁ = {round(forward.columns[1].cells[state].value, 6)} × {round(beta[1][state], 6)} ={' '}
        {round(meet[state], 8)}; divided by P(o) = {round(evidence, 8)} this is γ₁ = <b>{round(meet[state] / evidence, 6)}</b>.
      </li>)}
    </ul>
    <p>
      The Shop report at time 1 is outlined because it is already inside α₁. β₁ starts at the <em>next</em> report,
      so multiplying them counts Shop once.
    </p>
  </figure>;
}

/* ================================================== §4 · filtered and smoothed */

export function BeliefFigure() {
  const result = main;
  const rows = reports.flatMap((value, time) => [
    { heading: `t = ${time} · ${weather.symbolNames[value]}` },
    { label: 'filtered', value: result.filtered[time][0], text: fixed(result.filtered[time][0], 6), colour: ink.cyan },
    { label: 'smoothed', value: result.smoothed[time][0], text: fixed(result.smoothed[time][0], 6), colour: ink.violet },
  ]);
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'filtered P(Rainy): reports up to t', colour: ink.cyan, mark: 'block' },
      { name: 'smoothed P(Rainy): all four reports', colour: ink.violet, mark: 'block' },
    ]} />
    <Bars rows={rows} axisMax={1}
      label={reports.map((value, time) => `At time ${time}, report ${weather.symbolNames[value]}, filtering gives ${round(result.filtered[time][0], 6)} and smoothing gives ${round(result.smoothed[time][0], 6)}.`).join(' ')} />
    <figcaption>
      Every bar runs on the same 0 to 1 track. The last pair agrees exactly, because at the last time there is no later
      report to add.
    </figcaption>
    <Table caption="The two beliefs side by side, and the difference the later reports make"
      headings={['time and report', 'filtered Rainy', 'smoothed Rainy', 'smoothed − filtered']}
      rows={reports.map((value, time) => [
        `${time} ${weather.symbolNames[value]}`, fixed(result.filtered[time][0], 6), fixed(result.smoothed[time][0], 6),
        time === reports.length - 1 ? 'exactly 0' : fixed(result.smoothed[time][0] - result.filtered[time][0], 6),
      ])} />
  </figure>;
}

/* ================================================== §5 · Viterbi */

export function ViterbiTrellisFigure() {
  const built = trellis(weather, reports, 'max');
  const share = pathShare(weather, reports);
  const altered = pathShare(withRainyEmission(fixtures.changedRainyEmission), reports);
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'stored predecessor', colour: ink.focus, mark: 'line' },
      { name: 'candidate that lost', colour: ink.muted, mark: 'line', dash: '2 4', width: 1.2 },
      { name: 'decoded path', colour: ink.focus, mark: 'box', width: 2.4 },
    ]} />
    <Trellis model={weather} observations={reports} mode="max" focusTime={2} path={share.path}
      label={`A two-row trellis under the maximum operator. ${built.columns.map(column => `At time ${column.time} the best prefix scores are ${column.cells.map(cell => `${weather.stateNames[cell.state]} ${round(cell.value, 8)}`).join(' and ')}.`).join(' ')} Backtracking gives ${pathText(share.path)}.`} />
    <figcaption>
      Each node holds the best prefix score ending there. The edges into time 2 are emphasised; their arithmetic is:
    </figcaption>
    <TrellisStep model={weather} observations={reports} mode="max" time={2} />
    <TrellisTable model={weather} observations={reports} mode="max" caption="Every best-prefix score and the predecessor each destination stored" />
    <Bars axisMax={1} rows={[
      { label: 'best path', value: share.posterior, text: round(share.posterior, 6), colour: ink.focus },
      { label: 'other 15', value: share.remaining, text: round(share.remaining, 6), colour: ink.neutral },
    ]} label={`Posterior share of the best path, ${round(share.posterior, 6)}, against ${round(share.remaining, 6)} for the other fifteen paths together.`} />
    <p>
      Its joint mass {round(share.joint, 8)} divided by the evidence {round(share.evidence, 8)} gives a posterior of{' '}
      {round(share.posterior, 6)}: the other fifteen paths hold the rest.
    </p>
    <Table caption="Replacing the Rainy emission row with .2, .3, .5 moves one of these and not the other"
      headings={['quantity', 'model above', 'Rainy row .2, .3, .5']}
      rows={[
        ['best path', pathText(share.path), pathText(altered.path)],
        ['its joint mass', round(share.joint, 8), round(altered.joint, 8)],
        ['total evidence', round(share.evidence, 8), round(altered.evidence, 8)],
        ['its posterior share', round(share.posterior, 6), round(altered.posterior, 6)],
      ]} />
    <p>
      The joint mass stays the same to the last bit, because the only Rainy factor on that path is Clean, whose
      probability stays .5. The posterior moves, because the evidence it is divided by moves.
    </p>
  </figure>;
}

/* ================================================== §5 · the constrained graph */

const constrained = fixtures.constrained;
const constrainedReports = [0, 0];

export function PointwiseFigure() {
  const result = infer(constrained, constrainedReports);
  const jointTable = constrained.start.map((prior, origin) => constrained.transition[origin].map(value => prior * value));
  const name = path => path.map(state => constrained.stateNames[state]).join(' → ');
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'A', colour: ink.blue, mark: 'box', width: 2 },
      { name: 'B', colour: ink.rose, mark: 'box', width: 2 },
      { name: 'C', colour: ink.cyan, mark: 'box', width: 2 },
      { name: 'stored predecessor', colour: ink.focus, mark: 'line' },
      { name: 'Viterbi path', colour: ink.focus, mark: 'box', width: 2.4 },
      { name: 'pointwise modes', colour: ink.rose, mark: 'line', dash: '7 4', width: 2 },
      { name: 'forbidden edge', colour: '#8d9196', mark: 'line', dash: '1.5 4', width: 1.2 },
    ]} />
    <Trellis model={constrained} observations={constrainedReports} mode="max" showForbidden colours={constrainedInk}
      path={result.path} altPath={result.marginalModes}
      cellLines={(column, cell) => [round(result.smoothed[column.time][cell.state], 4)]}
      cardText={() => 'same'}
      label={`Three hidden states over two times. Marginals are ${result.smoothed[0].map(value => round(value, 4)).join(', ')} at the first time and ${result.smoothed[1].map(value => round(value, 4)).join(', ')} at the second. A can only be followed by B or C, and B and C only by A; A to A is forbidden. The pointwise modes are ${name(result.marginalModes)}; Viterbi is ${name(result.path)}.`} />
    <figcaption>
      Each node holds the state's marginal probability at that time. The report is the same uninformative symbol at
      both times, so every number here comes from the start probabilities and the four permitted edges.
    </figcaption>
    <Table caption="The joint mass of every two-step path; row sums are the start probabilities"
      headings={['first state', ...constrained.stateNames.map(state => `then ${state}`), 'row sum']}
      rows={jointTable.map((row, index) => [
        constrained.stateNames[index], ...row.map(value => (value === 0 ? 'forbidden' : round(value, 4))),
        round(row.reduce((total, value) => total + value, 0), 4),
      ])} />
    <Table caption="The pointwise modes against the highest-probability legal path"
      headings={['decision rule', 'output', 'joint probability', 'expected correct positions']}
      rows={[
        ['pointwise marginal modes', name(result.marginalModes), exactly(result.modesJoint, 6), round(result.modesExpectedCorrect, 6)],
        ['Viterbi', name(result.path), round(result.pathJoint, 6), round(result.pathExpectedCorrect, 6)],
      ]} />
  </figure>;
}

/* ================================================== §6 · expected counts */

export function CountFlowFigure() {
  const split = countFlow(weather, fixtures.splitRecordings);
  const joined = countFlow(weather, fixtures.joinedRecording);
  const axis = Math.max(...split.start.map(entry => entry.mass), ...split.edges.flat().map(entry => entry.mass),
    ...split.symbols.flat().map(entry => entry.mass));
  const short = state => weather.stateNames[state].slice(0, 1);
  const rows = [
    { heading: `Expected starts, total ${round(split.totals.startMass, 6)}` },
    ...split.start.map(entry => ({ label: `start ${entry.name}`, value: entry.mass, text: round(entry.mass, 6), colour: weatherInk[entry.state] })),
    { heading: `Expected transitions, total ${round(split.totals.edgeMass, 6)}` },
    ...split.edges.flat().map(entry => ({ label: `${short(entry.origin)} → ${short(entry.destination)}`, value: entry.mass, text: round(entry.mass, 6), colour: weatherInk[entry.origin] })),
    { heading: `Expected emissions, total ${round(split.totals.symbolMass, 6)}` },
    ...split.symbols.flat().map(entry => ({ label: `${short(entry.state)} ${weather.symbolNames[entry.symbol]}`, value: entry.mass, text: exactly(entry.mass, 6), colour: weatherInk[entry.state] })),
  ];
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'counted in Rainy (R)', colour: ink.blue, mark: 'block' },
      { name: 'counted in Sunny (S)', colour: ink.peach, mark: 'block' },
    ]} />
    <Bars rows={rows} axisMax={axis} label={rows.filter(row => !row.heading).map(row => `${row.label} ${row.text}`).join('; ')} />
    <figcaption>
      Two recordings, Walk→Shop and Walk→Clean. Every bar is an expected count under the current parameters, all on one
      scale and coloured by the state it is counted in. No single bar is a whole number; each group's total is, because
      each recording contributes exactly one start, one transition and two emissions.
    </figcaption>
    <Table caption="Moving the boundary is a different data model, not a storage choice"
      headings={['event', 'two independent recordings', 'the same four reports joined']}
      rows={[
        ['starts', String(split.totals.starts), String(joined.totals.starts)],
        ['transitions', String(split.totals.transitions), String(joined.totals.transitions)],
        ['emissions', String(split.totals.emissions), String(joined.totals.emissions)],
        ['training log likelihood', round(split.logLikelihood, 6), round(joined.logLikelihood, 6)],
        ['expected Rainy → Rainy count', round(split.edges[0][0].mass, 6), round(joined.edges[0][0].mass, 6)],
      ]} />
  </figure>;
}

/* ================================================== §6 · the EM objective */

function LinePlot({ tracks, domain, range, xTicks, yTicks, formatY, reference, label }) {
  const geometry = (W, fs) => {
    const left = Math.max(...yTicks.map(value => textWidth(formatY(value), fs))) + 0.9 * fs;
    const plotH = Math.max(8 * fs, Math.min(16 * fs, W * 0.42));
    const top = 0.7 * fs;
    return { left, top, plotH, height: top + plotH + 2.8 * fs + 10 };
  };
  return <Canvas label={label} maxWidth={640} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
    const g = geometry(W, fs);
    const right = W - 0.6 * fs;
    const bottom = g.top + g.plotH;
    const sx = value => g.left + (right - g.left) * (value - domain[0]) / (domain[1] - domain[0]);
    const sy = value => bottom - g.plotH * (value - range[0]) / (range[1] - range[0]);
    return <>
      <line x1={g.left} x2={right} y1={bottom} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
      <line x1={g.left} x2={g.left} y1={g.top} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
      {xTicks.map(value => <g key={`x${value}`}>
        <line x1={sx(value)} x2={sx(value)} y1={bottom} y2={bottom + 5} stroke={ink.axis} />
        <Label x={clampX(sx(value), textWidth(String(value), fs), W)} y={bottom + 7 + fs} anchor="middle">{value}</Label>
      </g>)}
      {yTicks.map(value => <g key={`y${value}`}>
        <line x1={g.left - 5} x2={g.left} y1={sy(value)} y2={sy(value)} stroke={ink.axis} />
        <Label x={g.left - 8} y={Math.min(Math.max(sy(value) + 0.35 * fs, g.top + 0.7 * fs), bottom - 0.1 * fs)} anchor="end">{formatY(value)}</Label>
      </g>)}
      <Label x={right} y={bottom + 7 + 2.35 * fs} anchor="end" fill={ink.muted}>EM update</Label>
      <line x1={sx(domain[0])} x2={sx(domain[1])} y1={sy(reference)} y2={sy(reference)} stroke={ink.truth} strokeWidth="1.4" strokeDasharray="8 5" />
      {tracks.map(track => <polyline key={track.key} fill="none" stroke={track.colour} strokeWidth="2" strokeDasharray={track.dash}
        points={track.points.map(([x, y]) => `${sx(x).toFixed(2)},${sy(y).toFixed(2)}`).join(' ')} />)}
    </>;
  }}</Canvas>;
}

export function EmHistoryFigure() {
  const window = objectiveWindows.detail;
  const overview = objectiveWindows.overview;
  const colours = [ink.blue, ink.rose, ink.cyan];
  const tracks = [
    ...emTrack.fits.map((fit, index) => ({ key: `seed-${fit.seed}`, name: `seed ${fit.seed}`, values: fit.logLikelihood, colour: colours[index] })),
    { key: 'uniform', name: 'uniform start', values: emTrack.uniformStart.logLikelihood, colour: ink.peach, dash: '6 4' },
  ];
  const generating = emTrack.generatingLogLikelihood;
  const describe = tracks.map(track => `${track.name} starts at ${round(track.values[0], 6)} and ends at ${round(track.values[track.values.length - 1], 6)}.`).join(' ');
  return <figure className="hmm-figure">
    <Key items={[
      ...tracks.map(track => ({ name: track.name, colour: track.colour, mark: 'line', dash: track.dash })),
      { name: `generating parameters, ${round(generating, 6)}`, colour: ink.truth, mark: 'line', dash: '8 5', width: 1.4 },
    ]} />
    <p className="hmm-subhead">Every update from iteration 0</p>
    <LinePlot domain={[0, 40]} range={[overview.low, overview.high]} xTicks={[0, 10, 20, 30, 40]}
      yTicks={[-570, -480, -385]} formatY={value => round(value, 0)} reference={generating}
      tracks={tracks.map(track => ({ ...track, points: track.values.map((value, index) => [index, value]) }))}
      label={`Training log likelihood over forty EM updates. ${describe}`} />
    <p className="hmm-subhead">Updates 1 to 40, on a window that separates the tracks</p>
    <LinePlot domain={[1, 40]} range={[window.low, window.high]} xTicks={[1, 10, 20, 30, 40]}
      yTicks={[window.low, (window.low + window.high) / 2, window.high]} formatY={value => round(value, 1)} reference={generating}
      tracks={tracks.map(track => ({ ...track, points: track.values.map((value, index) => [index, value])
        .filter(([index, value]) => index >= 1 && insideWindow(value, window)) }))}
      label={`The same tracks over updates 1 to 40 on a narrow vertical window. ${describe}`} />
    <figcaption>
      The vertical axis is the training log likelihood of twelve length-30 recordings sampled from the constructed model
      with seed {emTrack.dataSeed}; it increases upward. The first panel has to hold initial scores near{' '}
      {round(Math.min(...emTrack.fits.map(fit => fit.logLikelihood[0])), 1)}, which squeezes the final scores together;
      the second panel drops iteration 0 so they separate.
    </figcaption>
    <Table caption="Initial and final objective for each declared start"
      headings={['start', 'initial', 'after 40 updates', 'against the generating parameters']}
      rows={[
        ...emTrack.fits.map(fit => [`seed ${fit.seed}`, fixed(fit.logLikelihood[0], 6), fixed(fit.logLikelihood[40], 6),
          fit.logLikelihood[40] > generating ? 'higher' : 'lower']),
        ['uniform', fixed(emTrack.uniformStart.logLikelihood[0], 6), fixed(emTrack.uniformStart.logLikelihood[1], 6), 'lower'],
      ]} />
    <Table caption="The uniform start cannot break its own symmetry by iterating longer"
      headings={['row', ...weather.symbolNames]}
      rows={[
        ...emTrack.uniformStart.emission.map((row, state) => [`emission row ${state}`, ...row.map(value => fixed(value, 6))]),
        ['empirical symbol frequency', ...emTrack.uniformStart.empiricalSymbolFrequencies.map(value => fixed(value, 6))],
      ]} />
  </figure>;
}

/* ================================================== §7 · numerical scale */

export function NumericScaleFigure() {
  const rare = repeatedProduct(fixtures.rareFactor, fixtures.rareCount);
  const representable = repeatedProduct(fixtures.representableFactor, fixtures.representableCount);
  const scaled = infer(weather, reports);
  const impossible = infer(fixtures.impossibleModel, fixtures.impossibleObservations);
  return <figure className="hmm-figure">
    <Table caption="The same repeated product, three ways of holding it"
      headings={['quantity', 'ordinary float64 product', 'in log space', 'by scaling']}
      rows={[
        [`${representable.factor} multiplied ${representable.count} times`, round(representable.ordinary, 6),
          fixed(representable.logValue, 6), fixed(representable.scaledLogValue, 6)],
        [`${rare.factor} multiplied ${rare.count} times`, `${exactly(rare.ordinary, 6)}, underflow`,
          fixed(rare.logValue, 6), fixed(rare.scaledLogValue, 6)],
      ]} />
    <Table caption="Each scale factor is the predictive probability of the next report given those before it"
      headings={['time and report', 'scale factor', 'running product']}
      rows={scaled.factors.map((factor, time) => [
        `${time} ${weather.symbolNames[reports[time]]}`, fixed(factor, 6),
        fixed(scaled.factors.slice(0, time + 1).reduce((product, value) => product * value, 1), 8),
      ])} />
    <figcaption>
      The second row of the first table is 10⁻⁸⁰⁰, which float64 cannot hold, so the ordinary product rounds it to zero
      while log space and scaling keep it. The first row is perfectly representable. In the second table the product of
      the factors is the evidence, {round(scaled.evidence, 8)}. A sequence the model forbids is different again: with
      both states emitting only symbol 0, an observed 1 has evidence {exactly(impossible.evidence, 6)} and no posterior at
      all.
    </figcaption>
  </figure>;
}

/* ================================================== §9 · Gaussian emissions */

const density = (x, sigma) => Math.exp(-x * x / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));

export function GaussianEmissionFigure() {
  const sigmas = [1, 2];
  const colours = [ink.cyan, ink.rose];
  const peak = sigmas.map(sigma => density(0, sigma));
  const posterior = peak[0] / (peak[0] + peak[1]);
  const yTicks = [0, 0.2, 0.4];
  const right = value => `${round(value / 100, 3)}/cm`;
  const left = value => `${round(value, 1)}/m`;
  const geometry = (W, fs) => {
    const padL = Math.max(...yTicks.map(value => textWidth(left(value), fs))) + 0.8 * fs;
    const padR = Math.max(...yTicks.map(value => textWidth(right(value), fs))) + 0.8 * fs;
    const plotH = Math.max(8 * fs, Math.min(14 * fs, W * 0.4));
    return { padL, padR, plotH, top: 0.8 * fs, height: 0.8 * fs + plotH + 4.4 * fs + 8 };
  };
  const describe = `Two normal densities centred at 0, with standard deviations 1 metre and 2 metres. At a reading of 0 they are ${round(peak[0], 6)} and ${round(peak[1], 6)} per metre, a ratio of 2 to 1, or ${round(peak[0] / 100, 8)} and ${round(peak[1] / 100, 8)} per centimetre, the same ratio. With equal predicted state probabilities the posterior of the narrow state is ${round(posterior, 6)}.`;
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'state with σ = 1 m', colour: ink.cyan, mark: 'line' },
      { name: 'state with σ = 2 m', colour: ink.rose, mark: 'line' },
      { name: 'the reading, 0', colour: ink.focus, mark: 'line', dash: '4 3', width: 1.6 },
    ]} />
    <Canvas label={describe} maxWidth={640} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const g = geometry(W, fs);
      const x0 = g.padL;
      const x1 = W - g.padR;
      const bottom = g.top + g.plotH;
      const sx = value => x0 + (x1 - x0) * (value + 5) / 10;
      const sy = value => bottom - g.plotH * value / 0.45;
      const curve = sigma => Array.from({ length: 121 }, (unused, index) => {
        const x = -5 + index / 12;
        return `${sx(x).toFixed(2)},${sy(density(x, sigma)).toFixed(2)}`;
      }).join(' ');
      const xTicks = [-4, -2, 0, 2, 4];
      return <>
        <line x1={x0} x2={x1} y1={bottom} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
        <line x1={x0} x2={x0} y1={g.top} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
        <line x1={x1} x2={x1} y1={g.top} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
        {yTicks.map(value => <g key={value}>
          <line x1={x0 - 5} x2={x0} y1={sy(value)} y2={sy(value)} stroke={ink.axis} />
          <line x1={x1} x2={x1 + 5} y1={sy(value)} y2={sy(value)} stroke={ink.axis} />
          <Label x={x0 - 8} y={Math.min(sy(value) + 0.35 * fs, bottom - 0.1 * fs)} anchor="end">{left(value)}</Label>
          <Label x={x1 + 8} y={Math.min(sy(value) + 0.35 * fs, bottom - 0.1 * fs)}>{right(value)}</Label>
        </g>)}
        {xTicks.map(value => <g key={value}>
          <line x1={sx(value)} x2={sx(value)} y1={bottom} y2={bottom + 5} stroke={ink.axis} />
          <Label x={sx(value)} y={bottom + 7 + fs} anchor="middle">{round(value, 0)}</Label>
          <Label x={sx(value)} y={bottom + 7 + 2.3 * fs} anchor="middle" fill={ink.muted}>{round(value * 100, 0)}</Label>
        </g>)}
        <Label x={x0} y={bottom + 7 + 3.55 * fs} fill={ink.muted}>reading in m (upper), cm (lower)</Label>
        <line x1={sx(0)} x2={sx(0)} y1={g.top} y2={bottom} stroke={ink.focus} strokeWidth="1.6" strokeDasharray="4 3" />
        {sigmas.map((sigma, index) => <polyline key={sigma} fill="none" stroke={colours[index]} strokeWidth="2.2" points={curve(sigma)} />)}
        {sigmas.map((sigma, index) => <circle key={`p${sigma}`} cx={sx(0)} cy={sy(peak[index])} r="5" fill={colours[index]} stroke={ink.ground} strokeWidth="1.5" />)}
      </>;
    }}</Canvas>
    <figcaption>
      At the reading 0 the narrow state's density, {round(peak[0], 6)} per metre, is twice the wide state's,{' '}
      {round(peak[1], 6)}. With equal predicted probabilities the posterior of the narrow state is 2/3. Read the right
      axis and the lower scale instead: in centimetres both densities are a hundred times smaller,{' '}
      {round(peak[0] / 100, 8)} and {round(peak[1] / 100, 8)}, the ratio is still 2 : 1 and the posterior is still 2/3.
    </figcaption>
  </figure>;
}

/* ================================================== §10 · topology sketches */

function ProfileSketch() {
  const marker = useId().replace(/:/g, '');
  const describe = 'Three profile positions. Each has a match state that emits an aligned residue, an insert state above it that emits an extra residue without advancing, and a silent delete state at the top that advances without emitting. Arrows lead from each position to the match and delete states of the next one.';
  const geometry = (W, fs) => {
    const nodeW = textWidth('match 1', fs) + 0.9 * fs;
    const nodeH = 1.7 * fs;
    const r = (textWidth('insert', fs) + 0.7 * fs) / 2;
    const deleteY = 0.4 * fs + nodeH / 2;
    const insertY = deleteY + nodeH / 2 + 1.5 * fs + r;
    const matchY = insertY + r + 1.5 * fs + nodeH / 2;
    return { nodeW, nodeH, r, deleteY, insertY, matchY, height: matchY + nodeH / 2 + 3 * fs };
  };
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
    const g = geometry(W, fs);
    const cx = index => W * (index + 0.5) / 3;
    const right = (index, y) => [cx(index) + g.nodeW / 2, y];
    const leftOf = (index, y) => [cx(index) - g.nodeW / 2, y];
    const arrow = ([x1, y1], [x2, y2], key, dash) => <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.edge} strokeWidth="1.6"
      strokeDasharray={dash} markerEnd={`url(#${marker}-a)`} />;
    return <>
      <defs><Arrowhead id={`${marker}-a`} /></defs>
      {[0, 1, 2].map(index => <g key={index}>
        {index < 2 && <>
          {arrow(right(index, g.matchY), leftOf(index + 1, g.matchY), 'mm')}
          {arrow(right(index, g.deleteY), leftOf(index + 1, g.deleteY), 'dd')}
          {arrow(right(index, g.matchY - 0.3 * g.nodeH), leftOf(index + 1, g.deleteY + 0.3 * g.nodeH), 'md')}
          {arrow(right(index, g.deleteY + 0.3 * g.nodeH), leftOf(index + 1, g.matchY - 0.3 * g.nodeH), 'dm')}
          {arrow([cx(index) + g.r, g.insertY], leftOf(index + 1, g.matchY - 0.05 * g.nodeH), 'im')}
        </>}
        {arrow([cx(index), g.matchY - g.nodeH / 2], [cx(index), g.insertY + g.r], 'mi')}
        <rect x={cx(index) - g.nodeW / 2} y={g.deleteY - g.nodeH / 2} width={g.nodeW} height={g.nodeH} rx={g.nodeH / 2}
          fill={ink.node} stroke={ink.neutral} strokeDasharray="4 3" />
        <Label x={cx(index)} y={g.deleteY + 0.35 * fs} anchor="middle">delete</Label>
        <circle cx={cx(index)} cy={g.insertY} r={g.r} fill={ink.node} stroke={ink.violet} strokeWidth="1.6" />
        <Label x={cx(index)} y={g.insertY + 0.35 * fs} anchor="middle" fill={ink.violet}>insert</Label>
        <rect x={cx(index) - g.nodeW / 2} y={g.matchY - g.nodeH / 2} width={g.nodeW} height={g.nodeH} rx="4"
          fill={ink.node} stroke={ink.blue} strokeWidth="1.8" />
        <Label x={cx(index)} y={g.matchY + 0.35 * fs} anchor="middle" fill={ink.blue} weight="600">match {index + 1}</Label>
        <line x1={cx(index)} x2={cx(index)} y1={g.matchY + g.nodeH / 2} y2={g.matchY + g.nodeH / 2 + 1.2 * fs} stroke={ink.muted} strokeDasharray="3 3" />
        <Label x={cx(index)} y={g.matchY + g.nodeH / 2 + 2.4 * fs} anchor="middle" fill={ink.muted}>residue</Label>
      </g>)}
    </>;
  }}</Canvas>;
}

function FactorialSketch() {
  const describe = 'Two hidden chains, device A and device B, each running across three time steps. At every time both devices feed one shared meter reading beneath them.';
  const geometry = (W, fs) => {
    const nodeW = textWidth('device A', fs) + 0.9 * fs;
    const nodeH = 1.7 * fs;
    const y1 = 0.4 * fs + nodeH / 2;
    const y2 = y1 + nodeH + 1.6 * fs;
    const y3 = y2 + nodeH / 2 + 2.2 * fs;
    return { nodeW, nodeH, y1, y2, y3, height: y3 + 1.6 * fs + 1.8 * fs };
  };
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
    const g = geometry(W, fs);
    const cx = index => W * (index + 0.5) / 3;
    const cardW = textWidth('meter', fs) + 0.8 * fs;
    return [0, 1, 2].map(time => <g key={time}>
      {time > 0 && [g.y1, g.y2].map((y, chain) => <line key={chain} x1={cx(time - 1) + g.nodeW / 2} x2={cx(time) - g.nodeW / 2}
        y1={y} y2={y} stroke={[ink.blue, ink.rose][chain]} strokeWidth="1.8" />)}
      <path d={`M ${cx(time) - g.nodeW / 2 + 0.6 * fs} ${g.y1 + g.nodeH / 2} C ${cx(time) - g.nodeW / 2 - 1.3 * fs} ${g.y1 + g.nodeH}, ${cx(time) - g.nodeW / 2 - 1.3 * fs} ${g.y3 - 0.4 * fs}, ${cx(time) - cardW / 2} ${g.y3 + 0.3 * fs}`}
        fill="none" stroke={ink.muted} strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1={cx(time)} x2={cx(time)} y1={g.y2 + g.nodeH / 2} y2={g.y3} stroke={ink.muted} strokeWidth="1.2" strokeDasharray="3 3" />
      {[g.y1, g.y2].map((y, chain) => <g key={`n${chain}`}>
        <rect x={cx(time) - g.nodeW / 2} y={y - g.nodeH / 2} width={g.nodeW} height={g.nodeH} rx="4" fill={ink.node}
          stroke={[ink.blue, ink.rose][chain]} strokeWidth="1.6" />
        <Label x={cx(time)} y={y + 0.35 * fs} anchor="middle" fill={[ink.blue, ink.rose][chain]}>device {chain === 0 ? 'A' : 'B'}</Label>
      </g>)}
      <rect x={cx(time) - cardW / 2} y={g.y3} width={cardW} height={1.6 * fs} rx="3" fill={ink.ground} stroke={ink.neutral} />
      <Label x={cx(time)} y={g.y3 + 1.15 * fs} anchor="middle" fill={ink.truth}>meter</Label>
      <Label x={cx(time)} y={g.y3 + 2.95 * fs} anchor="middle" fill={ink.muted}>t = {time}</Label>
    </g>);
  }}</Canvas>;
}

export function TopologyFigure() {
  return <figure className="hmm-figure">
    <p className="hmm-subhead">A profile alignment topology</p>
    <ProfileSketch />
    <p>
      A delete state is silent: it advances the position and emits nothing. So a silent delete is not the same object as
      a missing measurement at a real time step: one skips a position in the profile, the other keeps a time step and
      marginalises its observation.
    </p>
    <p className="hmm-subhead">Two hidden chains, one shared observation</p>
    <FactorialSketch />
    <figcaption>
      Both drawings are schematic topologies, not fitted models: nothing here is estimated from data. The two device
      chains transition independently <em>a priori</em>; once they explain the same meter reading they are coupled in
      the posterior.
    </figcaption>
  </figure>;
}

/** The free-parameter table, beside the formula in section 9. */
export function ParameterCountTable() {
  return <Table caption="Free parameters of a fully unconstrained categorical model"
    headings={['states N', 'symbols M', 'initial row', 'transitions', 'emissions', 'total p']}
    rows={[[2, 3], [3, 3], [2, 5], [4, 4]].map(([states, symbols]) => [
      String(states), String(symbols), String(states - 1), String(states * (states - 1)),
      String(states * (symbols - 1)), String(parameterCount(states, symbols)),
    ])} />;
}

/* ================================================== §10 · shared evidence */

export function FactorialEvidenceFigure() {
  const marker = useId().replace(/:/g, '');
  const cells = [
    { a: 'off', b: 'off', post: '0', excluded: 'reads 0' },
    { a: 'off', b: 'on', post: '1/2' },
    { a: 'on', b: 'off', post: '1/2' },
    { a: 'on', b: 'on', post: '0', excluded: 'reads 2' },
  ];
  const describe = 'Device A and device B, each on with prior probability one half, both feed one meter that reads their sum. The meter reads 1. Of the four on/off configurations, each with prior mass one quarter, off/off and on/on are excluded because the meter would read 0 or 2. Off/on and on/off each get posterior mass one half.';
  const geometry = (W, fs) => {
    const nodeW = textWidth('device A', fs) + 0.9 * fs;
    const nodeH = 1.7 * fs;
    const meterW = textWidth('meter = 1', fs) + 0.9 * fs;
    const topY = 0.4 * fs + nodeH / 2;
    const meterY = topY + nodeH + 2.2 * fs;
    const gridTop = meterY + nodeH / 2 + 3.2 * fs;
    const rowHead = textWidth('A off', fs) + 0.8 * fs;
    const cellH = 5 * fs;
    return { nodeW, nodeH, meterW, topY, meterY, gridTop, rowHead, cellH, height: gridTop + 2 * cellH + 0.6 * fs };
  };
  return <figure className="hmm-figure">
    <Key items={[
      { name: 'device A', colour: ink.blue, mark: 'box', width: 2 },
      { name: 'device B', colour: ink.rose, mark: 'box', width: 2 },
      { name: 'configuration ruled out by the reading', colour: ink.muted, mark: 'box', dash: '4 3' },
    ]} />
    <Canvas label={describe} maxWidth={560} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const g = geometry(W, fs);
      const xs = [W * 0.27, W * 0.73];
      const cellW = (W - g.rowHead - 2) / 2;
      const cellX = column => g.rowHead + column * cellW;
      const cellY = row => g.gridTop + row * g.cellH;
      return <>
        <defs><Arrowhead id={`${marker}-a`} /></defs>
        {xs.map((x, index) => <g key={index}>
          <line x1={x} y1={g.topY + g.nodeH / 2} x2={W / 2 + (index === 0 ? -0.3 : 0.3) * g.meterW} y2={g.meterY - g.nodeH / 2}
            stroke={ink.edge} strokeWidth="1.6" markerEnd={`url(#${marker}-a)`} />
          <rect x={x - g.nodeW / 2} y={g.topY - g.nodeH / 2} width={g.nodeW} height={g.nodeH} rx="4" fill={ink.node}
            stroke={[ink.blue, ink.rose][index]} strokeWidth="2" />
          <Label x={x} y={g.topY + 0.35 * fs} anchor="middle" fill={[ink.blue, ink.rose][index]}>device {index === 0 ? 'A' : 'B'}</Label>
        </g>)}
        <rect x={W / 2 - g.meterW / 2} y={g.meterY - g.nodeH / 2} width={g.meterW} height={g.nodeH} rx="3" fill={ink.ground} stroke={ink.focus} strokeWidth="1.8" />
        <Label x={W / 2} y={g.meterY + 0.35 * fs} anchor="middle" fill={ink.truth}>meter = 1</Label>
        {['B off', 'B on'].map((text, column) => <Label key={text} x={cellX(column) + cellW / 2} y={g.gridTop - 0.6 * fs}
          anchor="middle" fill={ink.rose}>{text}</Label>)}
        {['A off', 'A on'].map((text, row) => <Label key={text} x={2} y={cellY(row) + g.cellH / 2 + 0.35 * fs} fill={ink.blue}>{text}</Label>)}
        {cells.map((cell, index) => {
          const row = cell.a === 'on' ? 1 : 0;
          const column = cell.b === 'on' ? 1 : 0;
          const x = cellX(column) + 3;
          const y = cellY(row) + 3;
          const w = cellW - 6;
          const h = g.cellH - 6;
          const cross = 0.55 * fs;
          return <g key={index}>
            <rect x={x} y={y} width={w} height={h} rx="3" fill={cell.excluded ? '#0b0c0e' : ink.node}
              stroke={cell.excluded ? ink.muted : ink.focus} strokeWidth={cell.excluded ? 1 : 1.8} strokeDasharray={cell.excluded ? '4 3' : undefined} />
            <Label x={x + 0.5 * fs} y={y + 1.3 * fs} fill={ink.neutral}>prior 1/4</Label>
            <Label x={x + 0.5 * fs} y={y + 2.65 * fs} fill={cell.excluded ? ink.muted : ink.truth} weight={cell.excluded ? undefined : '600'}>post {cell.post}</Label>
            {cell.excluded && <>
              <Label x={x + 0.5 * fs} y={y + 4 * fs} fill={ink.muted}>{cell.excluded}</Label>
              <path d={`M ${x + w - 0.6 * fs - 2 * cross} ${y + 0.6 * fs} l ${2 * cross} ${2 * cross} M ${x + w - 0.6 * fs} ${y + 0.6 * fs} l ${-2 * cross} ${2 * cross}`}
                stroke={ink.muted} strokeWidth="1.6" data-mark="struck" />
            </>}
          </g>;
        })}
      </>;
    }}</Canvas>
    <figcaption>
      A constructed one-time slice: each device is on with probability 1/2 and draws one unit when on, and a noiseless
      meter reads their sum. The reading 1 strikes out off/off and on/on, so each device still has marginal on-probability
      1/2, but the joint on/on probability is now zero, not 1/4.
    </figcaption>
  </figure>;
}

/* ================================================== the data note */

export function DataProvenanceNote() {
  return <p>
    The sentences come from the <a href={provenance.page}>Universal Dependencies English Web Treebank</a>,
    release {provenance.release}, published {provenance.published}, annotations licensed{' '}
    <a href={provenance.licenseUrl}>{provenance.license}</a>. This page serves{' '}
    <a href={provenance.file} download>an exact copy</a> of the extract,{' '}
    {provenance.bytes.toLocaleString('en-US')} bytes, beside its <a href={provenance.attribution}>attribution</a>, which
    records how it was extracted, the treebank's sentence identifiers and the coarse-label mapping.{' '}
    {provenance.sentences.train} training, {provenance.sentences.development} development and{' '}
    {provenance.sentences.reserved} reserved sentences hold {provenance.tokens.train.toLocaleString('en-US')},{' '}
    {provenance.tokens.development} and {provenance.tokens.reserved} tokens.
  </p>;
}

/* ================================================== the duration bars */

export function DurationBars({ stay }) {
  const model = durationBars(stay);
  const axis = Math.max(...model.probabilities, model.tailMass, 1e-9);
  const rows = [
    ...model.bars.map(bar => ({ label: `D = ${bar.duration}`, value: bar.probability, text: exactly(bar.probability, 4), colour: ink.blue })),
    { label: 'D ≥ 9', value: model.tailMass, text: exactly(model.tailMass, 4), colour: ink.violet },
  ];
  return <Bars rows={rows} axisMax={axis}
    label={`Duration probabilities at a = ${round(stay, 2)}: ${rows.map(row => `${row.label} ${row.text}`).join(', ')}.`} />;
}
