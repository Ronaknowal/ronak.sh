import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { activeLearningFixtures as fixtures, committeeDecomposition, coveringDistances, entropyBatch, farthestFirst } from '../../data/active-learning-models.js';
import experiment from '../../data/active-learning-experiment.json';
import { CommitteeDrawing, CoveragePlane, CurvesDrawing, ThresholdRulers, strategyStyle, versionInterval } from './ActiveLearningFigures.jsx';
import { Key, NumberSlider, Table, ink, round } from './ActiveLearningShared.jsx';

/* ============================================================ §2 · spend the next label */

const thresholds = fixtures.hypotheses.map(row => row.threshold);
const queryValues = fixtures.queries;
const seeds = [{ x: -1, answer: 0 }, { x: 9, answer: 1 }];

export function ThresholdLab() {
  const [truth, setTruth] = useState(5.5);
  const [query, setQuery] = useState(4);
  const [asked, setAsked] = useState([]);
  const answers = [...seeds, ...asked];
  const { survivors } = versionInterval(answers);
  const askedValues = asked.map(row => row.x);
  const m1 = survivors.filter(t => query >= t).length;
  const m0 = survivors.length - m1;
  const expected = (m0 * m0 + m1 * m1) / survivors.length;
  const available = queryValues.filter(value => !askedValues.includes(value));
  const ask = () => {
    if (askedValues.includes(query)) return;
    const next = [...asked, { x: query, answer: Number(query >= truth) }];
    setAsked(next);
    const left = queryValues.filter(value => !next.some(row => row.x === value));
    if (left.length && !left.includes(query)) setQuery(left.includes(4) ? 4 : left[Math.floor(left.length / 2)]);
  };
  const reset = () => { setAsked([]); setQuery(4); };
  const done = survivors.length === 1;
  return <Investigation id="threshold-questions" kicker="Investigation" title="Spend the next label on a useful question">
    <Key items={[
      { name: 'predicts 0', colour: ink.class0, line: true },
      { name: 'predicts 1', colour: ink.class1, mark: 'block' },
      { name: 'proposed query', colour: ink.focus, line: true, dash: '5 4' },
      { name: 'answered 0', colour: ink.class0, mark: 'diamond' },
      { name: 'answered 1', colour: ink.class1, mark: 'diamond' },
      { name: 'ruled out', colour: ink.muted, mark: 'cross' },
    ]} />
    <ThresholdRulers survivors={survivors} query={query} answers={answers} />
    <div className="al-controls">
      <label className="al-select"><span>Query x</span>
        <select value={query} onChange={event => setQuery(Number(event.target.value))}>
          {queryValues.map(value => <option key={value} value={value} disabled={askedValues.includes(value)}>{askedValues.includes(value) ? `${value} (asked)` : value}</option>)}
        </select></label>
      <button type="button" onClick={ask} disabled={askedValues.includes(query) || !available.length}>Ask the oracle</button>
      <label className="al-select"><span>Oracle's true threshold</span>
        <select value={truth} onChange={event => { setTruth(Number(event.target.value)); reset(); }}>
          {thresholds.map(value => <option key={value} value={value}>{value}</option>)}
        </select></label>
      <button type="button" onClick={reset}>Reset</button>
    </div>
    <p className="al-readout" aria-live="polite">
      {askedValues.includes(query)
        ? `x = ${query} has been asked already; choose another query.`
        : `Asking x = ${query} splits the ${survivors.length} remaining thresholds ${m0} / ${m1}: answer 0 would keep ${m0}, answer 1 would keep ${m1}. Expected survivors (${m0}² + ${m1}²)/${survivors.length} = ${round(expected, 6)}.`}
      {' '}{asked.length
        ? `${asked.length} question${asked.length === 1 ? '' : 's'} asked. ${done ? `Only t = ${survivors[0]} agrees with every answer.` : `${survivors.length} thresholds still agree: ${survivors.join(', ')}.`}`
        : 'No question asked yet; the two starting answers rule out nothing.'}
      {m0 === 0 || m1 === 0 ? ' Every remaining threshold predicts the same answer here, so this question cannot rule anything out.' : ''}
    </p>
    {asked.length > 0 && <Table caption="Questions asked so far and the thresholds that still agree"
      headings={['Query x', 'Answer', 'Thresholds left']}
      rows={asked.map((row, index) => [row.x, row.answer, versionInterval([...seeds, ...asked.slice(0, index + 1)]).survivors.join(', ')])} />}
  </Investigation>;
}

/* ============================================================ §4 · same average, different disagreement */

const committeeStart = { first: 0.95, second: 0.05 };

export function CommitteeLab() {
  const [p, setP] = useState(committeeStart);
  const rows = [[p.first, Number((1 - p.first).toFixed(2))], [p.second, Number((1 - p.second).toFixed(2))]];
  const result = committeeDecomposition(rows);
  const share = result.predictiveEntropy > 1e-12 ? result.disagreement / result.predictiveEntropy : 0;
  return <Investigation id="committee-disagreement" kicker="Investigation" title="Keep the average fixed while changing the disagreement">
    <CommitteeDrawing rows={rows} label="Two-member committee" />
    <div className="al-controls">
      <NumberSlider label="Member 1: P(class 0)" value={p.first} min={0} max={1} step={0.01} onChange={first => setP(current => ({ ...current, first }))} />
      <NumberSlider label="Member 2: P(class 0)" value={p.second} min={0} max={1} step={0.01} onChange={second => setP(current => ({ ...current, second }))} />
      <button type="button" onClick={() => setP(committeeStart)}>Reset</button>
    </div>
    <p className="al-readout" aria-live="polite">
      The mean prediction is [{result.mean.map(value => round(value, 3)).join(', ')}] with entropy {round(result.predictiveEntropy, 6)} nats.
      {' '}The members' own entropies are {result.memberEntropies.map(value => round(value, 6)).join(' and ')}, averaging {round(result.meanMemberEntropy, 6)}.
      {' '}Their disagreement D = {round(result.disagreement, 6)} nats{result.predictiveEntropy > 1e-12 ? `, ${round(100 * share, 1)}% of H(mean)` : ''}.
      {Math.abs(p.first - p.second) < 1e-9 ? ' The members agree exactly, so D is 0 whatever their own uncertainty.' : ''}
    </p>
  </Investigation>;
}

/* ============================================================ §5 · design a two-item batch */

export function BatchLab() {
  const [batch, setBatch] = useState([]);
  const { anchors, candidates } = fixtures;
  const toggle = id => setBatch(current => (current.includes(id) ? current.filter(item => item !== id)
    : current.length >= 2 ? [current[1], id] : [...current, id]));
  const addFarthest = () => {
    if (batch.length >= 2) return;
    const { assignments } = coveringDistances(anchors, candidates, batch);
    const choice = assignments.filter(row => !batch.includes(row.id))
      .sort((left, right) => right.distance - left.distance || left.id.localeCompare(right.id, 'en'))[0];
    setBatch([...batch, choice.id]);
  };
  const yours = coveringDistances(anchors, candidates, batch);
  const geometric = farthestFirst(anchors, candidates, 2);
  const uncertain = entropyBatch(candidates, 2);
  const entropyRadius = coveringDistances(anchors, candidates, uncertain).radius;
  const describe = `Candidate plane with anchor L1 at (0, 0) and candidates A (0, 1), B (0.1, 1), C (0, 4) and D (4, 0). Your batch: ${batch.length ? batch.join(' and ') : 'empty'}. Each unchosen candidate is joined to its nearest centre; the covering radius is ${round(yours.radius, 6)}.`;
  return <Investigation id="batch-coverage" kicker="Investigation" title="Design a two-item labeling batch">
    <CoveragePlane centres={batch} describe={describe} maxWidth={520} interactive onToggle={toggle} />
    <div className="al-controls">
      <div className="al-toggles" role="group" aria-label="Choose up to two candidates for the batch">
        <span>Batch (up to two)</span>
        {candidates.map(point => <button key={point.id} type="button" aria-pressed={batch.includes(point.id)} onClick={() => toggle(point.id)}>{point.id}</button>)}
      </div>
      <button type="button" onClick={addFarthest} disabled={batch.length >= 2}>Add the farthest candidate</button>
      <button type="button" onClick={() => setBatch([])}>Reset</button>
    </div>
    <p className="al-readout" aria-live="polite">
      {batch.length ? `Your batch {${batch.join(', ')}} leaves covering radius ${round(yours.radius, 6)}.` : `With no batch yet, the anchor alone leaves covering radius ${round(yours.radius, 6)}.`}
      {' '}Farthest‑first chooses {`{${geometric.selected.join(', ')}}`}, radius {round(geometric.radius, 6)}; the two highest‑entropy candidates {`{${uncertain.join(', ')}}`} leave radius {round(entropyRadius, 6)}.
      {batch.length === 2 && Math.abs(yours.radius - geometric.radius) <= 1e-12 ? ' Your batch matches the farthest‑first radius.' : ''}
    </p>
    <Table caption="Each candidate's nearest centre with your batch" headings={['Candidate', 'Nearest centre', 'Distance']}
      rows={yours.assignments.map(row => [row.id, row.distance < 1e-12 ? 'itself (in the batch)' : row.center.id, round(row.distance, 6)])} />
  </Investigation>;
}

/* ============================================================ §6 · replay the measured runs */

export function CurvesLab() {
  const [strategy, setStrategy] = useState('entropy');
  const [run, setRun] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const trace = experiment.traces[strategy][run];
  const mean = name => index => experiment.traces[name].reduce((sum, row) => sum + row.development_correct[index], 0) / experiment.traces[name].length;
  const last = trace.queries[revealed - 1];
  return <Investigation id="measured-acquisition" kicker="Investigation" title="Replay the measured acquisition runs">
    <Key items={experiment.strategies.map(name => ({ name: `${name} (mean of 5)`, colour: strategyStyle[name].colour, line: true, dash: strategyStyle[name].dash }))} />
    <CurvesDrawing experiment={experiment} strategy={strategy} run={run} revealed={revealed} />
    <div className="al-controls">
      <label className="al-select"><span>Strategy</span>
        <select value={strategy} onChange={event => { setStrategy(event.target.value); setRevealed(0); }}>
          {experiment.strategies.map(name => <option key={name} value={name}>{name}</option>)}
        </select></label>
      <label className="al-select"><span>Run</span>
        <select value={run} onChange={event => { setRun(Number(event.target.value)); setRevealed(0); }}>
          {experiment.run_seeds.map((seed, index) => <option key={seed} value={index}>seed {seed}</option>)}
        </select></label>
      <button type="button" onClick={() => setRevealed(Math.max(0, revealed - 1))} disabled={revealed === 0}>Back</button>
      <button type="button" onClick={() => setRevealed(Math.min(30, revealed + 1))} disabled={revealed === 30}>Acquire next label</button>
      <button type="button" onClick={() => setRevealed(0)}>Reset</button>
    </div>
    <p className="al-readout" aria-live="polite">
      {strategy}, seed {trace.seed}: after {revealed} acquired label{revealed === 1 ? '' : 's'} the model is fitted on {6 + revealed} labels and gets {trace.development_correct[revealed]} of 80 development rows right; the five-run mean at this point is {round(mean(strategy)(revealed), 1)}.
      {last ? ` The latest query was source row ${last.source_row}; before asking, the model gave it P(class 1) = ${round(last.model_probability[1], 4)}, and the oracle answered ${last.label}.` : ` The six starting rows are pool rows ${trace.initial_pool_rows.join(', ')}.`}
    </p>
    <Table caption={`Development rows correct out of 80 at every fit: the four strategy means and ${strategy}, seed ${trace.seed}`}
      headings={['Fitting labels', ...experiment.strategies.map(name => `${name} mean`), `${strategy} seed ${trace.seed}`]}
      rows={Array.from({ length: 31 }, (_, index) => [6 + index, ...experiment.strategies.map(name => round(mean(name)(index), 1)), trace.development_correct[index]])}
      limit={6} rowClass={index => (index === revealed ? 'is-focus' : undefined)} />
    {revealed > 0 && <Table caption={`Labels acquired so far by ${strategy}, seed ${trace.seed}`}
      headings={['Query', 'Source row', 'Answer', 'P(class 1) before asking']}
      rows={trace.queries.slice(0, revealed).map((row, index) => [index + 1, row.source_row, row.label, round(row.model_probability[1], 4)])} />}
  </Investigation>;
}
