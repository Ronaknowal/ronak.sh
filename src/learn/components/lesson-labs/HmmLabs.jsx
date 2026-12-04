import { useState } from 'react';
import {
  MISSING, countFlow, durationModel, emStep, enumeratePaths, exitAfter, fixtures, infer, pathJointOf, pathLegal, withStart,
} from '../../data/hmm-models.js';
import { configurations, developmentSentences, fittedModels, tieAudit, vocabulary } from '../../data/hmm-data.js';
import { Investigation } from './LessonInvestigation.jsx';
import { DurationBars } from './HmmFigures.jsx';
import {
  Bars, Canvas, Key, Label, NumberSlider, SelectField, Table, Trellis, constrainedInk, exactly, fixed, ink, round,
  textWidth, weatherInk,
} from './HmmShared.jsx';
import './hmm-labs.css';

const weather = fixtures.weather;
const reports = fixtures.reports;
const names = path => path.map(state => weather.stateNames[state]).join(' → ');
const reportName = value => (value === MISSING ? 'missing' : weather.symbolNames[value]);

/* ====================================================== §1 · one story's product */

function storyFactors(path) {
  let running = 1;
  return path.map((state, time) => {
    const move = time === 0 ? weather.start[state] : weather.transition[path[time - 1]][state];
    const emit = weather.emission[state][reports[time]];
    running *= move * emit;
    return { move, emit, running };
  });
}

function StoryDrawing({ path, choose }) {
  const factors = storyFactors(path);
  const describe = `The four reports Walk, Shop, Walk, Clean run down the page. At each time both hidden states are drawn and the chosen one is outlined: ${names(path)}. Each row lists the factor for reaching the chosen state, its emission probability and the running product, which ends at ${round(factors[3].running, 9)}. Choose a state at each time to change the story.`;
  const geometry = (W, fs) => {
    const cardW = textWidth('Clean', fs) + 0.8 * fs;
    const gutter = Math.max(cardW, textWidth('t = 3', fs)) + 0.8 * fs;
    const nodeW = textWidth('Sunny', fs) + 0.9 * fs;
    const nodeH = 1.8 * fs;
    const colGap = 0.8 * fs;
    const textX = gutter + 2 * nodeW + colGap + 1.1 * fs;
    const rowH = 4.2 * fs;
    const rowGap = 1.1 * fs;
    const ry = time => 1.8 * fs + rowH / 2 + time * (rowH + rowGap);
    const nx = state => gutter + nodeW / 2 + state * (nodeW + colGap);
    return { cardW, gutter, nodeW, nodeH, textX, rowH, ry, nx, height: ry(3) + rowH / 2 + 0.3 * fs };
  };
  return <Canvas label={describe} maxWidth={520} height={(W, fs) => geometry(W, fs).height}>{({ fs, width: W }) => {
    const g = geometry(W, fs);
    return <>
      {weather.stateNames.map((name, state) => <Label key={name} x={g.nx(state)} y={fs} anchor="middle" fill={weatherInk[state]} weight="600">{name}</Label>)}
      {path.slice(1).map((state, index) => <line key={`e${index}`} x1={g.nx(path[index])} y1={g.ry(index) + g.nodeH / 2}
        x2={g.nx(state)} y2={g.ry(index + 1) - g.nodeH / 2} stroke={ink.focus} strokeWidth="2.4" />)}
      {reports.map((value, time) => {
        const y = g.ry(time);
        const f = factors[time];
        const lines = [
          `× ${f.move} ${time === 0 ? 'start' : 'move'}`,
          `× ${f.emit} emit`,
          `= ${round(f.running, 9)}`,
        ];
        return <g key={time}>
          <Label x={2} y={y - 0.55 * fs} fill={ink.muted}>t = {time}</Label>
          <rect x={2} y={y} width={g.cardW} height={1.6 * fs} rx="3" fill={ink.ground} stroke={ink.neutral} />
          <Label x={2 + g.cardW / 2} y={y + 1.15 * fs} anchor="middle" fill={ink.truth}>{weather.symbolNames[value]}</Label>
          {weather.stateNames.map((name, state) => {
            const chosen = path[time] === state;
            const x = g.nx(state) - g.nodeW / 2;
            return <g key={name} role="button" tabIndex={0} aria-pressed={chosen} aria-label={`Time ${time}: choose ${name}`}
              onClick={() => choose(time, state)}
              onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(time, state); } }}>
              {chosen && <rect x={x - 3} y={y - g.nodeH / 2 - 3} width={g.nodeW + 6} height={g.nodeH + 6} rx="5" fill="none" stroke={ink.focus} strokeWidth="2.4" />}
              <rect className="hmm-hit" x={x} y={y - g.nodeH / 2} width={g.nodeW} height={g.nodeH} rx="4" fill={ink.node}
                stroke={weatherInk[state]} strokeWidth={chosen ? 2 : 1} strokeDasharray={chosen ? undefined : '4 3'} />
              <Label x={g.nx(state)} y={y + 0.35 * fs} anchor="middle" fill={chosen ? weatherInk[state] : ink.muted} weight={chosen ? '600' : undefined}>{name}</Label>
            </g>;
          })}
          {lines.map((text, index) => <Label key={index} x={g.textX} y={y + (index - 1) * 1.3 * fs + 0.35 * fs}
            fill={index === 2 ? ink.truth : ink.neutral} weight={index === 2 ? '600' : undefined}>{text}</Label>)}
        </g>;
      })}
    </>;
  }}</Canvas>;
}

export function PathProductLab() {
  const [path, setPath] = useState([0, 0, 0, 0]);
  const enumerated = enumeratePaths(weather, reports);
  const sorted = [...enumerated.paths].sort((left, right) => right.joint - left.joint);
  const joint = pathJointOf(weather, path, reports);
  const rank = sorted.findIndex(entry => entry.path.every((state, time) => state === path[time])) + 1;
  const choose = (time, state) => setPath(current => current.map((entry, index) => (index === time ? state : entry)));
  return <Investigation id="hmm-path-product" kicker="Investigation" title="Follow one complete story through the model">
    <Key items={[
      { name: 'chosen state', colour: ink.focus, mark: 'box', width: 2.4 },
      { name: 'state not chosen', colour: ink.muted, mark: 'box', dash: '4 3' },
      { name: 'chosen transition', colour: ink.focus, mark: 'line' },
    ]} />
    <StoryDrawing path={path} choose={choose} />
    <div className="hmm-controls">
      <button type="button" className="hmm-reset" onClick={() => setPath([0, 0, 0, 0])}>Reset to all Rainy</button>
    </div>
    <p className="hmm-readout" aria-live="polite">
      The story {names(path)} has joint probability <b>{round(joint, 9)}</b>: eight factors, one start, three moves and
      four emissions. It ranks {rank} of the sixteen possible stories, and holds {round(joint / enumerated.evidence, 6)} of
      their total, {round(enumerated.evidence, 9)}.
    </p>
    <Table caption="All sixteen stories, largest first; their joint probabilities add to the probability of the four reports"
      headings={['story', 'joint probability', 'share of the total']}
      rows={sorted.map(entry => [names(entry.path), fixed(entry.joint, 9), fixed(entry.joint / enumerated.evidence, 6)])}
      rowClass={index => (sorted[index].path.every((state, time) => state === path[time]) ? 'is-chosen' : undefined)} />
  </Investigation>;
}

/* ====================================================== §4 · evidence arriving later */

const reportOptions = weather.symbolNames.map((name, index) => [String(index), name]).concat([[String(MISSING), 'missing']]);

export function EvidenceLaterLab() {
  const [later, setLater] = useState([reports[2], reports[3]]);
  const recording = [reports[0], reports[1], ...later];
  const base = infer(weather, reports);
  const result = infer(weather, recording);
  const rows = recording.flatMap((value, time) => [
    { heading: `t = ${time} · ${reportName(value)}` },
    { label: 'filtered', value: result.filtered[time][0], text: fixed(result.filtered[time][0], 6), colour: ink.cyan, baseline: base.filtered[time][0] },
    { label: 'smoothed', value: result.smoothed[time][0], text: fixed(result.smoothed[time][0], 6), colour: ink.violet, baseline: base.smoothed[time][0] },
  ]);
  const moved = (a, b) => Math.abs(a - b) > 1e-12;
  const smoothMoved = [0, 1].filter(time => moved(result.smoothed[time][0], base.smoothed[time][0]));
  const set = (index, value) => setLater(current => current.map((entry, position) => (position === index ? Number(value) : entry)));
  return <Investigation id="hmm-evidence-later" kicker="Investigation" title="Change the later reports; watch which beliefs move">
    <Key items={[
      { name: 'filtered P(Rainy)', colour: ink.cyan, mark: 'block' },
      { name: 'smoothed P(Rainy)', colour: ink.violet, mark: 'block' },
      { name: 'value with Walk, Shop, Walk, Clean', colour: ink.truth, mark: 'line', width: 2 },
    ]} />
    <Bars rows={rows} axisMax={1}
      label={recording.map((value, time) => `At time ${time}, report ${reportName(value)}: filtered ${round(result.filtered[time][0], 6)}, smoothed ${round(result.smoothed[time][0], 6)}.`).join(' ')} />
    <div className="hmm-controls">
      <SelectField label="Report at t = 2" value={String(later[0])} options={reportOptions} onChange={value => set(0, value)} />
      <SelectField label="Report at t = 3" value={String(later[1])} options={reportOptions} onChange={value => set(1, value)} />
      <button type="button" className="hmm-reset" onClick={() => setLater([reports[2], reports[3]])}>Reset</button>
    </div>
    <p className="hmm-readout" aria-live="polite">
      Filtered Rainy at t = 0 and t = 1 is {fixed(result.filtered[0][0], 6)} and {fixed(result.filtered[1][0], 6)} whatever
      the later reports are: neither has seen them.{' '}
      {smoothMoved.length === 0
        ? 'With these reports the smoothed values at t = 0 and t = 1 are the same as with Walk, Shop, Walk, Clean.'
        : `Smoothed Rainy at t = 1 is ${fixed(result.smoothed[1][0], 6)}, against ${fixed(base.smoothed[1][0], 6)} with Walk, Shop, Walk, Clean: a later report moved an earlier belief.`}
      {' '}At the last time the two bars agree, because no later report remains.
    </p>
  </Investigation>;
}

/* ====================================================== §5 · the constrained graph */

const constrained = fixtures.constrained;
const constrainedReports = [0, 0];
const letters = path => path.map(state => constrained.stateNames[state]).join(' → ');

export function LegalPathLab() {
  const [startA, setStartA] = useState(constrained.start[0]);
  const start = [startA, Number((0.75 - startA).toFixed(10)), 0.25];
  const model = withStart(constrained, start);
  const result = infer(model, constrainedReports);
  const paths = enumeratePaths(model, constrainedReports).paths;
  const legal = paths.filter(entry => pathLegal(model, entry.path) && entry.joint > 0);
  const bestJoint = legal.reduce((best, entry) => (entry.joint > best ? entry.joint : best), 0);
  const winners = legal.filter(entry => Math.abs(entry.joint - bestJoint) < 1e-12);
  const modesLegal = pathLegal(model, result.marginalModes) && result.modesJoint > 0;
  const expectedCorrect = path => path.reduce((total, state, time) => total + result.smoothed[time][state], 0);
  return <Investigation id="hmm-legal-path" kicker="Investigation" title="Join the most probable cells, then check whether you have a path">
    <Key items={[
      { name: 'A', colour: ink.blue, mark: 'box', width: 2 },
      { name: 'B', colour: ink.rose, mark: 'box', width: 2 },
      { name: 'C', colour: ink.cyan, mark: 'box', width: 2 },
      { name: 'stored predecessor', colour: ink.focus, mark: 'line' },
      { name: 'Viterbi path', colour: ink.focus, mark: 'box', width: 2.4 },
      { name: 'pointwise modes', colour: ink.rose, mark: 'line', dash: '7 4', width: 2 },
      { name: 'forbidden edge', colour: ink.muted, mark: 'line', dash: '1.5 4', width: 1.2 },
    ]} />
    <Trellis model={model} observations={constrainedReports} mode="max" showForbidden colours={constrainedInk}
      path={winners[0].path} altPath={result.marginalModes}
      cellLines={(column, cell) => [round(result.smoothed[column.time][cell.state], 4)]} cardText={() => 'same'}
      label={`Start probabilities A ${round(start[0], 2)}, B ${round(start[1], 2)}, C 0.25. Marginals ${result.smoothed[0].map(value => round(value, 4)).join(', ')} at the first time and ${result.smoothed[1].map(value => round(value, 4)).join(', ')} at the second. The pointwise modes are ${letters(result.marginalModes)}; the highest-probability legal path is ${letters(winners[0].path)}.`} />
    <div className="hmm-controls">
      <NumberSlider label="Start probability of A (B gets 0.75 minus it; C keeps 0.25)" value={startA}
        min={0} max={0.75} step={0.05} decimals={2} onChange={setStartA} />
      <button type="button" className="hmm-reset" onClick={() => setStartA(constrained.start[0])}>Reset</button>
    </div>
    <p className="hmm-readout" aria-live="polite">
      The pointwise modes are {letters(result.marginalModes)}, which is{' '}
      {modesLegal ? `a legal path with joint probability ${round(result.modesJoint, 6)}` : <>not a path at all: its joint probability is <b>exactly 0</b></>}.
      The highest-probability legal path is {winners.map(entry => letters(entry.path)).join(', or ')} at {round(bestJoint, 6)}
      {winners.length > 1 ? ` (${winners.length} legal paths tie exactly)` : ''}. Expected correct positions:{' '}
      {round(expectedCorrect(result.marginalModes), 6)} for the modes, {round(expectedCorrect(winners[0].path), 6)} for{' '}
      {letters(winners[0].path)}.
    </p>
    <Table caption="Every two-step selection under these start probabilities"
      headings={['selection', 'a path the model permits?', 'joint probability', 'expected correct positions']}
      rows={paths.map(entry => [
        letters(entry.path), pathLegal(model, entry.path) ? 'yes' : 'no, forbidden edge', exactly(entry.joint, 6),
        round(expectedCorrect(entry.path), 6),
      ])} />
  </Investigation>;
}

/* ====================================================== §6 · boundaries and counts */

const boundaryOptions = [
  ['none', 'none'],
  ['0', 'after t = 0'],
  ['1', 'after t = 1'],
  ['2', 'after t = 2'],
];
const splitAt = boundary => (boundary === 'none' ? [reports.slice()] : [reports.slice(0, Number(boundary) + 1), reports.slice(Number(boundary) + 1)]);

function BoundaryDrawing({ boundary, recordings }) {
  const cut = boundary === 'none' ? null : Number(boundary);
  const recorded = recordings.map(row => infer(weather, row));
  const recordedRainy = recordings.flatMap((row, index) => row.map((unused, time) => recorded[index].smoothed[time][0]));
  const joined = infer(weather, reports);
  const totals = rows => ({ starts: rows.length, transitions: rows.reduce((t, row) => t + row.length - 1, 0), emissions: rows.reduce((t, row) => t + row.length, 0) });
  const columns = [
    { title: 'split', rainy: recordedRainy, totals: totals(recordings) },
    { title: 'joined', rainy: joined.smoothed.map(row => row[0]), totals: totals([reports]) },
  ];
  const describe = `Four reports, Walk, Shop, Walk, Clean. First column: ${cut === null ? 'one recording' : `two recordings, split after time ${cut}`}, with smoothed Rainy ${recordedRainy.map(value => round(value, 4)).join(', ')}. Second column: the same reports joined into one recording, smoothed Rainy ${columns[1].rainy.map(value => round(value, 4)).join(', ')}${cut === null ? '' : `, with an invented transition across the boundary`}.`;
  const geometry = (W, fs) => {
    const cardW = textWidth('Clean', fs) + 0.8 * fs;
    const gutter = cardW + 0.8 * fs;
    const colW = (W - gutter) / 2;
    const nodeW = Math.min(colW - 0.6 * fs, textWidth('Rainy 0.0000', fs) + 0.9 * fs);
    const nodeH = 1.7 * fs;
    const rowH = Math.max(nodeH, 2.9 * fs);
    const gap = 2.2 * fs;
    const ry = time => 1.8 * fs + rowH / 2 + time * (rowH + gap);
    const bottom = ry(3) + rowH / 2;
    return { cardW, gutter, colW, nodeW, nodeH, rowH, gap, ry, bottom, height: bottom + 4.4 * fs };
  };
  return <Canvas label={describe} maxWidth={640} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
    const g = geometry(W, fs);
    const cx = column => g.gutter + g.colW * (column + 0.5);
    return <>
      {columns.map((column, index) => <Label key={column.title} x={cx(index)} y={fs} anchor="middle" fill={ink.truth} weight="600">{column.title}</Label>)}
      {reports.map((value, time) => <g key={`r${time}`}>
        <Label x={2} y={g.ry(time) - g.rowH / 2 + 0.95 * fs} fill={ink.muted}>t = {time}</Label>
        <rect x={2} y={g.ry(time) + g.rowH / 2 - 1.6 * fs} width={g.cardW} height={1.6 * fs} rx="3" fill={ink.ground} stroke={ink.neutral} />
        <Label x={2 + g.cardW / 2} y={g.ry(time) + g.rowH / 2 - 0.45 * fs} anchor="middle" fill={ink.truth}>{weather.symbolNames[value]}</Label>
      </g>)}
      {[1, 2, 3].map(time => {
        const yTop = g.ry(time - 1) + g.nodeH / 2;
        const yBottom = g.ry(time) - g.nodeH / 2;
        const across = cut === time - 1;
        return <g key={`e${time}`}>
          {across
            ? <Label x={cx(0)} y={(yTop + yBottom) / 2 + 0.35 * fs} anchor="middle" fill={ink.focus}>boundary</Label>
            : <line x1={cx(0)} x2={cx(0)} y1={yTop} y2={yBottom} stroke={ink.edge} strokeWidth="2" />}
          <line x1={cx(1)} x2={cx(1)} y1={yTop} y2={yBottom} stroke={across ? ink.rose : ink.edge} strokeWidth="2" strokeDasharray={across ? '6 4' : undefined} />
          {across && <Label x={cx(1) - 0.5 * fs} y={(yTop + yBottom) / 2 + 0.35 * fs} anchor="end" fill={ink.rose}>invented</Label>}
        </g>;
      })}
      {columns.map((column, index) => column.rainy.map((value, time) => <g key={`${index}-${time}`}>
        <rect x={cx(index) - g.nodeW / 2} y={g.ry(time) - g.nodeH / 2} width={g.nodeW} height={g.nodeH} rx="4" fill={ink.node}
          stroke={ink.blue} strokeWidth="1.4" />
        <Label x={cx(index)} y={g.ry(time) + 0.35 * fs} anchor="middle" fill={ink.truth}>Rainy {fixed(value, 4)}</Label>
      </g>))}
      {columns.map((column, index) => [`${column.totals.starts} start${column.totals.starts === 1 ? '' : 's'}`,
        `${column.totals.transitions} transitions`, `${column.totals.emissions} emissions`].map((text, line) =>
        <Label key={`${index}-${line}`} x={cx(index)} y={g.bottom + (1.3 + 1.3 * line) * fs} anchor="middle" fill={ink.neutral}>{text}</Label>))}
    </>;
  }}</Canvas>;
}

export function BoundaryCountLab() {
  const [boundary, setBoundary] = useState('1');
  const recordings = splitAt(boundary);
  const flow = countFlow(weather, recordings);
  const joinedFlow = countFlow(weather, [reports]);
  const joined = infer(weather, reports);
  const cut = boundary === 'none' ? null : Number(boundary);
  const updated = emStep(weather, recordings);
  const short = state => weather.stateNames[state].slice(0, 1);
  return <Investigation id="hmm-boundary" kicker="Investigation" title="Move the boundary and watch the event totals follow">
    <Key items={[
      { name: 'node: smoothed P(Rainy) at that time', colour: ink.blue, mark: 'box' },
      { name: 'transition inside a recording', colour: ink.edge, mark: 'line', width: 2 },
      { name: 'transition invented by joining', colour: ink.rose, mark: 'line', dash: '6 4', width: 2 },
    ]} />
    <BoundaryDrawing boundary={boundary} recordings={recordings} />
    <div className="hmm-controls">
      <SelectField label="Recording boundary" value={boundary} options={boundaryOptions} onChange={setBoundary} />
    </div>
    <p className="hmm-readout" aria-live="polite">
      {cut === null
        ? 'With no boundary the two columns are the same recording: one start, three transitions, four emissions.'
        : <>Joining the two recordings invents one transition across the boundary. Its expected count splits as{' '}
          {joined.pair[cut].flatMap((row, origin) => row.map((mass, destination) => `${short(origin)}→${short(destination)} ${round(mass, 4)}`)).join(', ')}
          , and it also moves the posteriors of the real transitions: the expected Rainy → Rainy count is{' '}
          {round(flow.edges[0][0].mass, 6)} split and {round(joinedFlow.edges[0][0].mass, 6)} joined. The training
          log likelihood is {round(flow.logLikelihood, 6)} split and {round(joinedFlow.logLikelihood, 6)} joined.</>}
    </p>
    <Table caption="Expected counts for the split recordings, and the whole numbers they add to"
      headings={['event group', 'total', 'expected counts']}
      rows={[
        ['starts', fixed(flow.totals.startMass, 6), flow.start.map(entry => `${entry.name} ${fixed(entry.mass, 6)}`).join(', ')],
        ['transitions', fixed(flow.totals.edgeMass, 6), flow.edges.flat().map(entry => `${short(entry.origin)}→${short(entry.destination)} ${fixed(entry.mass, 6)}`).join(', ')],
        ['emissions', fixed(flow.totals.symbolMass, 6), flow.symbols.flat().filter(entry => entry.mass > 0)
          .map(entry => `${short(entry.state)} ${weather.symbolNames[entry.symbol]} ${fixed(entry.mass, 6)}`).join(', ')],
      ]} />
    <Table caption="The M-step from those counts: updated start and transition rows"
      headings={['row', ...weather.stateNames]}
      rows={[
        ['start', ...updated.model.start.map(value => fixed(value, 6))],
        ...updated.model.transition.map((row, index) => [`from ${weather.stateNames[index]}`, ...row.map(value => fixed(value, 6))]),
      ]} />
  </Investigation>;
}

/* ====================================================== §9 · dwell time */

const durationSettings = [0, 0.7, 0.95, 1];

export function DurationLab() {
  const [stay, setStay] = useState(fixtures.durationDefault);
  const model = durationModel(stay);
  const afterTen = exitAfter(stay, 10);
  return <Investigation id="hmm-duration" kicker="Investigation" title="A self-transition is a duration assumption you can look at">
    <Key items={[
      { name: 'P(D = d), d = 1 to 8', colour: ink.blue, mark: 'block' },
      { name: 'every duration of nine or more', colour: ink.violet, mark: 'block' },
    ]} />
    <DurationBars stay={stay} />
    <div className="hmm-controls">
      <NumberSlider label="Self-transition probability a" value={stay} min={0} max={1} step={0.01} decimals={2} onChange={setStay} />
      <button type="button" className="hmm-reset" onClick={() => setStay(fixtures.durationDefault)}>Reset</button>
    </div>
    <p className="hmm-readout" aria-live="polite">
      {model.absorbing
        ? 'At a = 1 the state is absorbing: it never leaves, every bar of finite duration is exactly 0, and there is no finite mean duration.'
        : <>Mean duration {round(model.mean, 6)} {model.mean === 1 ? 'step' : 'steps'}. Just after entry the chance of leaving on the next step is{' '}
          {round(model.exitProbability, 6)}; {afterTen === null
            ? 'after ten steps it is not defined at all, because at a = 0 surviving ten steps has probability zero.'
            : `after ten steps it is still ${round(afterTen, 6)}. That constant hazard is what makes the family geometric.`}</>}
    </p>
    <Table caption="The same assumption at four settings"
      headings={['self-transition a', 'mean duration', 'next-step exit probability', 'mass beyond eight steps']}
      rows={durationSettings.map(value => {
        const entry = durationModel(value);
        return [round(value, 2), entry.absorbing ? 'no finite mean' : round(entry.mean, 6), round(entry.exitProbability, 6), exactly(entry.tailMass, 6)];
      })}
      rowClass={index => (durationSettings[index] === stay ? 'is-chosen' : undefined)} />
  </Investigation>;
}

/* ====================================================== §8 · the real sentences */

const labelNames = ['Noun', 'Verb', 'Other'];
const tagInk = [ink.blue, ink.rose, ink.peach];
const configurationFor = (fitIndex, method) => configurations.findIndex(entry => entry.fitIndex === fitIndex && entry.method === method);
const sentenceLabel = entry => {
  const words = [];
  for (const token of entry.tokens) {
    if ([...words, token].join(' ').length > 8) break;
    words.push(token);
  }
  return `${entry.index}: ${words.join(' ') || entry.tokens[0].slice(0, 8)} …`;
};

function TaggingDrawing({ sentence, lexical, hmm }) {
  const describe = `${sentence.tokens.length} tokens down the page, with the three coarse tags across. ${sentence.tokens.map((token, position) => `${token}: reference ${labelNames[sentence.truth[position]]}, lexical ${labelNames[lexical.predicted[position]]}, HMM ${labelNames[hmm.predicted[position]]}${sentence.symbols[position] === 0 ? ', unknown word' : ''}`).join('; ')}.`;
  const geometry = (W, fs) => {
    const gutter = Math.max(...sentence.tokens.map(token => textWidth(token, fs))) + 1.4 * fs;
    const colW = Math.max(2.4 * fs, textWidth('Other', fs) + 0.8 * fs);
    const rowH = 1.8 * fs;
    const ry = position => 1.9 * fs + rowH / 2 + position * rowH;
    return { gutter, colW, rowH, ry, height: ry(sentence.tokens.length - 1) + rowH / 2 + 0.4 * fs };
  };
  return <Canvas label={describe} maxWidth={560} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
    const g = geometry(W, fs);
    const cx = tag => g.gutter + g.colW * (tag + 0.5);
    const right = g.gutter + 3 * g.colW;
    return <>
      {sentence.tokens.map((token, position) => (sentence.symbols[position] === 0
        ? <rect key={`u${position}`} x={0.5 * fs} y={g.ry(position) - g.rowH / 2 + 1} width={right - 0.5 * fs} height={g.rowH - 2} fill="#1a1c20" />
        : null))}
      {labelNames.map((name, tag) => <Label key={name} x={cx(tag)} y={fs} anchor="middle" fill={tagInk[tag]} weight="600">{name}</Label>)}
      {sentence.tokens.map((token, position) => {
        const truth = sentence.truth[position];
        const lex = lexical.predicted[position];
        const tag = hmm.predicted[position];
        const repaired = lex !== truth && tag === truth;
        const broken = lex === truth && tag !== truth;
        const y = g.ry(position);
        return <g key={position}>
          {repaired && <rect x={0} y={y - g.rowH / 2 + 2} width={4} height={g.rowH - 4} fill={ink.cyan} data-mark="repaired" />}
          {broken && <line x1={2} x2={2} y1={y - g.rowH / 2 + 2} y2={y + g.rowH / 2 - 2} stroke={ink.rose} strokeWidth="4" strokeDasharray="3 2" data-mark="broken" />}
          <Label x={0.7 * fs} y={y + 0.35 * fs} fill={sentence.symbols[position] === 0 ? ink.muted : ink.truth}>{token}</Label>
          <rect x={cx(truth) - 0.65 * fs} y={y - 0.65 * fs} width={1.3 * fs} height={1.3 * fs} fill="none" stroke={ink.truth} strokeWidth="1.4" />
          <circle cx={cx(lex)} cy={y} r={0.45 * fs} fill="none" stroke={ink.cyan} strokeWidth="1.8" />
        </g>;
      })}
      <polyline fill="none" stroke={ink.focus} strokeWidth="2" points={hmm.predicted.map((tag, position) => `${cx(tag).toFixed(2)},${g.ry(position).toFixed(2)}`).join(' ')} />
      {hmm.predicted.map((tag, position) => <circle key={`h${position}`} cx={cx(tag)} cy={g.ry(position)} r={0.24 * fs} fill={ink.focus} />)}
    </>;
  }}</Canvas>;
}

export function RealTaggingLab() {
  const [sentenceIndex, setSentenceIndex] = useState(27);
  const fitIndex = 1;
  const sentence = developmentSentences[sentenceIndex];
  const lexical = configurations[configurationFor(fitIndex, 'lexical')].rows[sentenceIndex];
  const hmm = configurations[configurationFor(fitIndex, 'hmm')].rows[sentenceIndex];
  const repaired = sentence.truth.filter((truth, position) => lexical.predicted[position] !== truth && hmm.predicted[position] === truth).length;
  const broken = sentence.truth.filter((truth, position) => lexical.predicted[position] === truth && hmm.predicted[position] !== truth).length;
  const tied = tieAudit.configurations[fitIndex].tiedSentences.some(entry => entry.sentence === sentenceIndex);
  const unknown = sentence.symbols.filter(symbol => symbol === 0).length;
  const belief = (row, position) => [0, 1, 2].map(tag => row.beliefs[position * 3 + tag]);
  return <Investigation id="hmm-real-tagging" kicker="Investigation" title="Two decision rules, the same fitted counts, real sentences">
    <Key items={[
      { name: 'reference tag', colour: ink.truth, mark: 'square' },
      { name: 'lexical choice', colour: ink.cyan, mark: 'ring' },
      { name: 'HMM Viterbi path', colour: ink.focus, mark: 'line', width: 2 },
      { name: 'repaired by the HMM', colour: ink.cyan, mark: 'block' },
      { name: 'broken by the HMM', colour: ink.rose, mark: 'line', dash: '3 2', width: 4 },
      { name: 'unknown word (shaded row)', colour: '#3a3d42', mark: 'block' },
    ]} />
    <TaggingDrawing sentence={sentence} lexical={lexical} hmm={hmm} />
    <div className="hmm-controls">
      <SelectField label="Development sentence" value={String(sentenceIndex)}
        options={developmentSentences.map(entry => [String(entry.index), sentenceLabel(entry)])} onChange={value => setSentenceIndex(Number(value))} />
    </div>
    <p className="hmm-readout" aria-live="polite">
      With smoothing {fittedModels[fitIndex].smoothing.toFixed(1)}, the lexical rule gets {lexical.correct} of {sentence.tokens.length} tokens right and the HMM gets {hmm.correct}. In this
      sentence the HMM repairs {repaired} lexical decision{repaired === 1 ? '' : 's'} and breaks {broken};{' '}
      {unknown} of its words map to the unknown symbol.
      {tied ? ' This sentence has two complete paths of exactly equal probability: adjacent unknown words whose states can be swapped without changing a single factor, so the path drawn is one of two equally optimal answers.' : ''}
    </p>
    <Table caption="Per-token beliefs under each rule for this sentence"
      headings={['token', 'symbol', ...labelNames.map(name => `lexical ${name}`), ...labelNames.map(name => `HMM ${name}`)]}
      rows={sentence.tokens.map((token, position) => [
        token, sentence.symbols[position] === 0 ? 'unknown' : vocabulary[sentence.symbols[position]],
        ...belief(lexical, position).map(value => fixed(value, 4)),
        ...belief(hmm, position).map(value => fixed(value, 4)),
      ])} />
  </Investigation>;
}
