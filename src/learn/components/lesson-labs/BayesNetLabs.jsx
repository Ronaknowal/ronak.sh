import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Canvas, GraphDrawing, Label, NumberSlider, Select, Table, Toggles, cultivarInk, fixed, ink, loadInk,
  round, short, textWidth,
} from './BayesNetShared.jsx';
import { ALARM_PLACES, alarmNodes } from './BayesNetFigures.jsx';
import {
  alarmNetwork, classPosterior, dSeparation, fixtures, queryPosterior, serviceModel,
} from '../../data/bayesnet-models.js';
import { protocol, trainingModels, validationSpecimens } from '../../data/bayesnet-data.js';

const NAMES = alarmNetwork.labels;

/* ============================================ §2 · evidence and explanations */

const EVIDENCE_NODES = ['E', 'A', 'J', 'M'];
const EVIDENCE_START = { E: 'unknown', A: 'unknown', J: '1', M: '1' };

export function EvidenceLab() {
  const [states, setStates] = useState(EVIDENCE_START);
  const evidence = Object.fromEntries(EVIDENCE_NODES.filter(node => states[node] !== 'unknown')
    .map(node => [node, Number(states[node])]));
  const result = queryPosterior(alarmNetwork, evidence);
  const given = Object.entries(evidence).map(([node, value]) => `${node}=${value}`).join(', ');
  const posteriorText = result.posterior === null ? 'no value' : round(result.posterior, 6);
  const lines = id => {
    if (id === 'B') return [NAMES.B, `P(B=1) ${posteriorText}`];
    if (id in evidence) return [NAMES[id], `${id} = ${evidence[id]} observed`];
    return [NAMES[id], `${id} unknown`];
  };
  const style = id => (id === 'B' ? 'focus' : id in evidence ? 'observed' : 'plain');
  const describe = `The alarm network. ${alarmNetwork.nodes.map(id => lines(id).join(': ')).join('; ')}.`;
  return <Investigation id="bn-evidence" kicker="Investigation" title="Which clue changes the explanation?">
    <GraphDrawing label={describe} nodes={alarmNodes(lines, style)} edges={fixtures.alarmEdges} />
    <div className="bn-controls">
      {EVIDENCE_NODES.map(node => <Select key={node} label={`${NAMES[node]} (${node})`} value={states[node]}
        options={[['unknown', 'unknown'], ['0', 'observed 0'], ['1', 'observed 1']]}
        onChange={value => setStates({ ...states, [node]: value })} />)}
      <button type="button" onClick={() => setStates(EVIDENCE_START)}>Back to both calls</button>
    </div>
    <p className="bn-readout" aria-live="polite">
      {result.posterior === null
        ? <>This evidence has probability 0 under these tables, so the posterior has no value.</>
        : <>P(B=1{given ? ` | ${given}` : ''}) = <strong>{round(result.posterior, 6)}</strong>, against the
          prior {short(alarmNetwork.chance.B[''])}. {result.compatibleWorlds} of the 32 worlds fit the evidence; their total
          mass {round(result.evidenceProbability, 10)} splits into {round(result.mass[1], 10)} with a burglary
          and {round(result.mass[0], 10)} without.</>}
    </p>
  </Investigation>;
}

/* ================================================== §4 · the path inspector */

const PATH_NAMES = { ...NAMES, K: 'second link' };
const PATH_GRAPHS = {
  alarm: { edges: fixtures.alarmEdges, places: ALARM_PLACES },
  route: { edges: fixtures.secondRouteEdges, places: { ...ALARM_PLACES, K: [0.5, 0] } },
};
const PAIRS = [['B', 'E'], ['J', 'M'], ['B', 'M'], ['E', 'J']];

export function PathLab() {
  const [graph, setGraph] = useState('alarm');
  const [pair, setPair] = useState('B-E');
  const [observed, setObserved] = useState([]);
  const [start, end] = pair.split('-');
  const { edges, places } = PATH_GRAPHS[graph];
  const nodes = Object.keys(places);
  const shown = observed.filter(node => nodes.includes(node) && node !== start && node !== end);
  const report = dSeparation(edges, start, end, shown);
  const verdict = report.paths.length === 0
    ? `no path joins ${start} and ${end}, so the graph guarantees independence.`
    : report.separated
      ? `${report.paths.length === 1 ? 'the only path' : `all ${report.paths.length} paths`} between ${start} and ${end} ${report.paths.length === 1 ? 'is' : 'are'} blocked, so the graph guarantees independence.`
      : `${report.active.length} of ${report.paths.length} path${report.paths.length === 1 ? '' : 's'} between ${start} and ${end} ${report.active.length === 1 ? 'is' : 'are'} open, so the graph leaves dependence possible.`;
  const describe = `${report.separated ? 'd-separated' : 'not d-separated'}: ${verdict} ${report.paths.map(entry => `${entry.path.join('–')} is ${entry.blocked ? 'blocked' : 'open'}`).join('; ')}.`;
  return <Investigation id="bn-paths" kicker="Investigation" title="Open every route, or block them all">
    <GraphDrawing label={describe} edges={edges}
      trails={report.paths.map(entry => ({ path: entry.path, open: !entry.blocked }))}
      nodes={nodes.map(id => ({
        id, col: places[id][0], row: places[id][1],
        lines: [id, shown.includes(id) ? 'observed' : id === start || id === end ? 'endpoint' : PATH_NAMES[id]],
        short: [id],
        style: shown.includes(id) ? 'observed' : id === start || id === end ? 'focus' : 'plain',
      }))} />
    <div className="bn-controls">
      <Select label="Graph" value={graph} onChange={value => setGraph(value)}
        options={[['alarm', 'the alarm graph'], ['route', 'add B → K → E']]} />
      <Select label="Endpoints" value={pair} onChange={value => setPair(value)}
        options={PAIRS.map(([a, b]) => [`${a}-${b}`, `${a} and ${b}`])} />
      <Toggles legend="Observed variables" chosen={shown} onChange={setObserved}
        items={nodes.map(id => [id, id, id === start || id === end])} />
    </div>
    <div className="bn-readout" aria-live="polite">
      <p><strong>{report.separated ? 'd-separated' : 'not d-separated'}</strong>: {verdict}</p>
      {report.paths.length > 0 && <ul>{report.paths.map(entry => <li key={entry.path.join('-')}>
        {entry.path.join('–')} is <strong>{entry.blocked ? 'blocked' : 'open'}</strong>: {entry.reason}.
      </li>)}</ul>}
    </div>
  </Investigation>;
}

/* ============================================ §5 · observing measurements */

const specimenOf = id => validationSpecimens.find(row => row.id === id) ?? validationSpecimens[0];
const tan = trainingModels.treeAugmented;
const RANGES = protocol.featureLabels.map((label, index) => {
  const values = [...validationSpecimens.map(row => row.features[index]), tan.medians[index]];
  const low = Math.min(...values);
  const high = Math.max(...values);
  const pad = 0.04 * (high - low);
  return [low - pad, high + pad];
});
const visibleList = flags => flags.map((on, index) => (on ? index : -1)).filter(index => index >= 0);

function MeasurementDrawing({ specimen, visible, posterior }) {
  const describe = `${protocol.featureLabels.map((label, index) => `${label} ${round(specimen.features[index], 2)}, training median ${round(tan.medians[index], 4)}, ${visible[index] ? 'observed' : 'summed over'}`).join('; ')}. `
    + `Cultivar probabilities ${posterior.map((value, index) => `${index}: ${round(value, 4)}`).join(', ')}.`;
  return <Canvas label={describe} maxWidth={720}
    height={(width, fs) => 4 + 4 * 3.9 * fs + 1.4 * fs + 3 * 1.7 * fs + 8}>
    {({ width, fs }) => {
      const rowH = 3.9 * fs;
      const left = 0.6 * fs;
      const right = width - 0.6 * fs;
      const barsTop = 4 + 4 * rowH + 1.4 * fs;
      const nameW = textWidth('cultivar 0', fs) + 0.6 * fs;
      const valueW = textWidth('0.0000', fs) + 0.6 * fs;
      return <>
        {protocol.featureLabels.map((label, index) => {
          const [low, high] = RANGES[index];
          const x = value => left + (right - left) * (value - low) / (high - low);
          const top = 4 + index * rowH;
          const axisY = top + 1.9 * fs;
          const value = specimen.features[index];
          const median = tan.medians[index];
          const above = value > median;
          const medianText = `median ${round(median, 2)}`;
          const mw = textWidth(medianText, fs);
          const mx = Math.min(right - mw / 2, Math.max(left + mw / 2, x(median)));
          return <g key={label}>
            <Label x={left} y={top + fs} fill={visible[index] ? ink.observed : ink.neutral}>
              {`${label} = ${round(value, 2)}${visible[index] ? ', used' : 1.1 * textWidth(`${label} = ${round(value, 2)} (summed over)`, fs) <= right - left ? ' (summed over)' : ''}`}
            </Label>
            <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={ink.faint} strokeWidth="1.2" />
            <line x1={left} x2={x(median)} y1={axisY} y2={axisY} stroke={ink.muted} strokeWidth="1.2" strokeDasharray="2 3" />
            <line x1={x(median)} x2={x(median)} y1={axisY - 0.55 * fs} y2={axisY + 0.55 * fs} stroke={ink.text} strokeWidth="1.6" />
            <Label x={mx} y={axisY + 1.55 * fs} anchor="middle" fill={ink.neutral}>{medianText}</Label>
            <circle cx={x(value)} cy={axisY} r={0.42 * fs}
              fill={visible[index] ? ink.observed : ink.ground} stroke={visible[index] ? ink.observed : ink.muted} strokeWidth="1.6" />
            <title>{`${label}: ${round(value, 2)} is ${above ? 'above' : 'at or below'} the training median`}</title>
          </g>;
        })}
        {posterior.map((value, index) => {
          const y = barsTop + index * 1.7 * fs;
          const span = Math.max(1, right - nameW - valueW);
          return <g key={index}>
            <Label x={left} y={y + 0.95 * fs} fill={cultivarInk[index]}>cultivar {index}</Label>
            <rect x={left + nameW} y={y + 0.2 * fs} width={span} height={1.0 * fs} fill="none" stroke={ink.faint} />
            <rect x={left + nameW} y={y + 0.2 * fs} width={Math.max(0, span * value)} height={1.0 * fs} fill={cultivarInk[index]} />
            <Label x={right} y={y + 0.95 * fs} anchor="end" fill={ink.text}>{fixed(value, 4)}</Label>
          </g>;
        })}
      </>;
    }}
  </Canvas>;
}

export function MeasurementLab() {
  const [specimenId, setSpecimenId] = useState(validationSpecimens[0].id);
  const [observed, setObserved] = useState([]);
  const specimen = specimenOf(specimenId);
  const bits = specimen.features.map((value, index) => (value > tan.medians[index] ? 1 : 0));
  const visibleIndex = observed.map(Number).sort();
  const visible = [0, 1, 2, 3].map(index => visibleIndex.includes(index));
  const current = classPosterior(tan, bits, visibleIndex);
  const hidden = [0, 1, 2, 3].filter(index => !visible[index]);
  const next = hidden.map(index => ({ index, ...classPosterior(tan, bits, [...visibleIndex, index].sort()) }));
  return <Investigation id="bn-measurements" kicker="Investigation" title="Observe measurements one at a time">
    <MeasurementDrawing specimen={specimen} visible={visible} posterior={current.posterior} />
    <div className="bn-controls">
      <Select label="Validation specimen" value={String(specimenId)} onChange={value => setSpecimenId(Number(value))}
        options={validationSpecimens.map(row => [String(row.id), `no. ${row.id}`])} />
      <Toggles legend="Measurements the model may use" chosen={observed} onChange={setObserved}
        items={protocol.featureLabels.map((label, index) => [String(index), label])} />
    </div>
    <p className="bn-readout" aria-live="polite">
      Specimen {specimen.id} is cultivar {specimen.cultivar}. Using{' '}
      {visibleIndex.length ? visibleIndex.map(index => protocol.featureLabels[index]).join(', ') : 'no measurement'},
      the model gives {current.posterior.map((value, index) => `cultivar ${index} ${round(value, 4)}`).join(', ')}
      {' '}({current.compatibleStates} of 16 measurement states summed), leaving {round(current.entropyNats, 4)} nats of
      uncertainty.{visibleIndex.length === 0 ? ' With nothing observed this is exactly the class prior.' : ''}
    </p>
    {next.length > 0 && <Table caption="What observing one more measurement next would give for this specimen"
      headings={['observe next', 'leading cultivar', 'its probability', 'uncertainty (nats)', 'change']}
      rows={next.map(entry => [
        protocol.featureLabels[entry.index], String(entry.leading), round(entry.posterior[entry.leading], 4),
        round(entry.entropyNats, 4),
        `${entry.entropyNats - current.entropyNats > 0 ? '+' : ''}${round(entry.entropyNats - current.entropyNats, 4)}`,
      ])} />}
  </Investigation>;
}

/* ================================== §6 · observation weights and intervention */

function LanesDrawing({ result }) {
  const lanes = [
    { title: 'observed, procedure given', shares: result.lanes[1].observedShares, risk: result.lanes[1].observedRisk },
    { title: 'observed, procedure withheld', shares: result.lanes[0].observedShares, risk: result.lanes[0].observedRisk },
    { title: 'everyone given the procedure', shares: result.lanes[1].interventionShares, risk: result.lanes[1].interventionRisk },
    { title: 'nobody given the procedure', shares: result.lanes[0].interventionShares, risk: result.lanes[0].interventionRisk },
  ];
  const describe = lanes.map(lane => `${lane.title}: ${lane.shares[0] === null ? 'nobody in this group'
    : `low load ${round(lane.shares[0], 4)}, high load ${round(lane.shares[1], 4)}, failure ${round(lane.risk, 4)}`}`).join('; ') + '.';
  return <Canvas label={describe} maxWidth={720} height={(width, fs) => 4 + 4 * 4.6 * fs + 4}>
    {({ width, fs }) => {
      const left = 0.5 * fs;
      const right = width - 0.5 * fs;
      const pitch = 4.6 * fs;
      return <>{lanes.map((lane, index) => {
        const top = 4 + index * pitch;
        const barY = top + 1.4 * fs;
        const barH = 1.2 * fs;
        const empty = lane.shares[0] === null;
        const split = empty ? 0 : left + (right - left) * lane.shares[0];
        const detail = empty ? 'empty group: no observed rate'
          : `low ${short(Number(lane.shares[0].toFixed(2)))}, high ${short(Number(lane.shares[1].toFixed(2)))}: failure ${short(lane.risk)}`;
        return <g key={lane.title}>
          <Label x={left} y={top + fs}>{lane.title}</Label>
          {empty
            ? <rect x={left} y={barY} width={right - left} height={barH} fill="none" stroke={ink.muted} strokeDasharray="4 4" />
            : <>
              <rect x={left} y={barY} width={Math.max(0, split - left)} height={barH} fill={loadInk[0]} />
              <rect x={split} y={barY} width={Math.max(0, right - split)} height={barH} fill={loadInk[1]} />
            </>}
          <Label x={left} y={barY + barH + 1.15 * fs} fill={ink.neutral}>{detail}</Label>
        </g>;
      })}</>;
    }}
  </Canvas>;
}

const SERVICE_START = { low: fixtures.service.assignment[0], high: fixtures.service.assignment[1] };

export function InterventionLab() {
  const [assign, setAssign] = useState(SERVICE_START);
  const result = serviceModel({ assignment: [assign.low, assign.high], outcome: fixtures.service.outcome });
  const describeRisk = value => (value === null ? 'no value (nobody in that group)' : fixed(value, 4));
  return <Investigation id="bn-intervention" kicker="Investigation" title="Change who receives the procedure">
    <LanesDrawing result={result} />
    <div className="bn-controls">
      <NumberSlider label="P(procedure | low load)" value={assign.low} min={0} max={1} step={0.05} decimals={2}
        onChange={value => setAssign({ ...assign, low: value })} />
      <NumberSlider label="P(procedure | high load)" value={assign.high} min={0} max={1} step={0.05} decimals={2}
        onChange={value => setAssign({ ...assign, high: value })} />
      <button type="button" onClick={() => setAssign(SERVICE_START)}>Back to .2 and .6</button>
    </div>
    <p className="bn-readout" aria-live="polite">
      Observed difference: <strong>{result.associationDifference === null
        ? 'no value, because one group is empty' : fixed(result.associationDifference, 4)}</strong>.
      {' '}Causal difference: <strong>{fixed(result.causalDifference, 4)}</strong>
      {result.bias === null ? '.' : <>, so the observed comparison is off by {fixed(Math.abs(result.bias) < 1e-12 ? 0 : result.bias, 4)}.</>}
      {' '}{result.positivityNote}
    </p>
    <Table caption="The two comparisons for these assignment probabilities"
      headings={['quantity', 'without', 'with', 'difference']}
      rows={[
        ['observed groups', describeRisk(result.lanes[0].observedRisk), describeRisk(result.lanes[1].observedRisk),
          result.associationDifference === null ? 'no value' : fixed(result.associationDifference, 4)],
        ['whole population assigned', fixed(result.lanes[0].interventionRisk, 4), fixed(result.lanes[1].interventionRisk, 4),
          fixed(result.causalDifference, 4)],
      ]} />
  </Investigation>;
}

/** The two service graphs: observation keeps the assignment arrow, intervention cuts it. */
export function ServiceGraphsFigure() {
  const places = { Z: [0.5, 0], X: [0, 1], Y: [1, 1] };
  const names = { Z: 'load', X: 'procedure', Y: 'failure' };
  const panel = (cut, title) => <div>
    <p className="bn-panel-title">{title}</p>
    <GraphDrawing maxWidth={420} rowGap={2.2}
      label={cut ? 'Intervention: the arrow from load Z into the procedure X is cut and X is fixed; load still points into failure Y, and X points into Y.'
        : 'Observation: load Z points into the procedure X and into failure Y; X points into Y.'}
      edges={fixtures.serviceEdges} edgeStyle={cut ? { 'Z>X': 'cut' } : {}}
      nodes={Object.entries(places).map(([id, [col, row]]) => ({
        id, col, row, short: [id],
        lines: [id, id === 'X' && cut ? 'set by do' : names[id]],
        style: id === 'X' && cut ? 'focus' : 'plain',
      }))} />
  </div>;
  return <figure className="bn-figure">
    <div className="bn-panels">
      {panel(false, 'Observing who received it')}
      {panel(true, 'Assigning it: do(X = x)')}
    </div>
  </figure>;
}

