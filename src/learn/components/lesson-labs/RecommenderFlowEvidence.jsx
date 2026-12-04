import { useState } from 'react';
import { evidenceLoss, pairEvidence, neighborhoodFlow, shrunkItem, clusterEvidence,
  sum, mean } from '../../data/recommender-flow-evidence-models.js';
import { RecFigure, RecMatrix, RecOperands, RecQuantity, RecSelect, RecExactObject,
  useRecEvidence, formatRec as n, itemHue } from './RecommenderFlowControls.jsx';
import './recommender-flow-evidence.css';
import { RecBars, RecKey } from './RecommenderFlowDrawing.jsx';

const ids = (length, prefix) => Array.from({ length }, (_, index) => [index, `${prefix}${index}`]);
const rules = [['raw', 'Raw cosine'], ['adjusted', 'Full-user-mean adjusted'], ['pair', 'Pair-overlap Pearson']];
const Token = ({ item, children }) => <span className="rec-flow-token" style={{ '--rec-hue': itemHue(item) }}>{children}</span>;
const Wire = () => <span className="rec-flow-wire" aria-hidden="true">→</span>;

function TargetControl({ state }) {
  return <fieldset className="rec-flow-quantity"><legend>Selected target</legend>
    <RecSelect label="User ID" value={state.user} options={ids(state.matrix.length, 'U')}
      onChange={value => state.patch({ user: Number(value) })} />
    <RecSelect label="Item ID" value={state.item} options={ids(state.matrix[0].length, 'I')}
      onChange={value => state.patch({ item: Number(value) })} />
  </fieldset>;
}

function PairControl({ state }) {
  return <fieldset className="rec-flow-quantity"><legend>Compared item columns</legend>
    {['First item', 'Second item'].map((label, index) => <RecSelect key={label} label={label}
      value={state.pair[index]} options={ids(state.matrix[0].length, 'I')} onChange={value => {
        const pair = [...state.pair];
        pair[index] = Number(value);
        if (pair[0] === pair[1] && state.matrix[0].length > 1) pair[1 - index] = (Number(value) + 1) % state.matrix[0].length;
        state.patch({ pair });
      }} />)}
  </fieldset>;
}

function CurrentPair({ state, centering = state.rule, minimum = state.minimum, shrinkage = state.shrinkage }) {
  const result = pairEvidence(state.matrix, state.pair[0], state.pair[1], { rule: centering, minimum, shrinkage });
  return <>
    <RecOperands
      columnHues={[itemHue(state.pair[0]), itemHue(state.pair[1]), itemHue(state.pair[0]), itemHue(state.pair[1]), itemHue(state.pair[0]), itemHue(state.pair[1]), undefined, itemHue(state.pair[0]), itemHue(state.pair[1])]} label={`I${state.pair[0]} / I${state.pair[1]}: aligned co-rater operands (${centering})`}
      headers={['Co-rater', 'r left', 'r right', 'center left', 'center right', 'a left', 'a right', 'a × b', 'a²', 'b²']}
      rows={result.pairs.map(pair => [`U${pair.position}`, pair.left, pair.right, pair.leftCenter, pair.rightCenter,
        pair.a, pair.b, pair.product, pair.leftSquare, pair.rightSquare])} />
    <div className="rec-flow-values"><span>Σ products {n(result.numerator)}</span><Wire /><span className="rec-flow-operator">÷</span>
      <span>√Σa² × √Σb² = {n(result.leftNorm)} × {n(result.rightNorm)}</span><Wire /><strong>cosine {n(result.raw)}</strong></div>
    <p>Common row IDs: {result.pairs.length ? result.pairs.map(pair => `U${pair.position}`).join(', ') : 'none'}.
      {state.pair[0] === state.pair[1] && ' This is a self comparison; a target cannot serve as its own neighbor.'}</p>
  </>;
}

export function RequestEvidenceFigure() {
  const state = useRecEvidence();
  const events = state.events.filter(event => event.user === state.requestUser);
  const known = events.filter(event => event.tick <= state.request);
  const future = events.filter(event => event.tick > state.request);
  return <RecFigure id="D01" label="Request, known interaction objects, candidate and later outcome"
    reset={state.reset} controls={<><RecSelect label="Request user" value={state.requestUser} options={ids(20, 'U')}
      onChange={value => state.patch({ requestUser: Number(value) })} /><RecQuantity label="Request tick" value={state.request}
      min={0} max={100} onChange={value => state.patch({ request: value })} revision={state.revision} /></>}
    result={`U${state.requestUser} at tick ${n(state.request)} can read ${known.length} event occurrences; ${future.length} later occurrences cannot enter this request. ${state.requestUser >= state.matrix.length ? 'This identity has no row in the current explicit-rating matrix.' : ''}`}>
    <div className="rec-flow-request-route">
      <div><span>Known interaction occurrences</span><div className="rec-flow-values">{known.map(event =>
        <Token key={event.id} item={event.item}>{event.id}: U{event.user}/I{event.item}, r={event.rating}, t={event.tick}</Token>)}
        {!known.length && <span>Empty history</span>}</div></div>
      <div className="rec-flow-values"><span className="rec-flow-wire" aria-hidden="true">↓</span><span>Known-history input to this request</span></div>
      <div className="rec-flow-port-wire"><Token item={state.item}>Candidate I{state.item}; matrix cell {state.matrix[state.requestUser]?.[state.item] == null ? 'missing' : n(state.matrix[state.requestUser][state.item])}</Token>
        <Wire /><strong>Request target (U{state.requestUser}, I{state.item}, t={n(state.request)})</strong></div>
      <div className="rec-flow-boundary"><span>Availability boundary t={n(state.request)}</span>
        <div className="rec-flow-values">{future.map(event => <Token key={event.id} item={event.item}>{event.id}: later r={event.rating}, I{event.item}, t={event.tick}</Token>)}
          {!future.length && <span>No later event for this user in the supplied sequence</span>}</div></div>
    </div>
  </RecFigure>;
}

export function ObservedMatrixFigure() {
  const state = useRecEvidence();
  const result = evidenceLoss(state.matrix, state.prediction);
  const selected = state.matrix[state.user][state.item];
  const edit = value => {
    const matrix = state.matrix.map(row => [...row]);
    matrix[state.user][state.item] = value;
    state.patch({ matrix });
  };
  return <RecFigure id="D02" label="Explicit rating matrix and independent observation mask" reset={state.reset}
    controls={<fieldset className="rec-flow-quantity"><legend>Selected matrix cell U{state.user}/I{state.item}</legend>
      <label><input type="checkbox" checked={selected !== null} onChange={event => edit(event.target.checked ? 0 : null)} /> Recorded observation</label>
      {selected !== null && <RecQuantity label="Recorded rating" value={selected} onChange={edit} min={-10} max={10} revision={state.revision} />}
      <p>Select any actual matrix cell above. A recorded zero remains observed.</p></fieldset>}
    result={`${result.observed.length} observed / ${result.missing} missing. Observed sum ${n(sum(result.observed.map(entry => entry.rating)))}, mean ${n(result.globalMean)}. U${state.user}/I${state.item}: mask ${selected !== null}, value ${selected === null ? 'missing' : n(selected)}.`}>
    <RecMatrix
      columnHues={ids(state.matrix[0].length, 'I').map(([item]) => itemHue(item))} label="R: explicit recorded ratings; hatch/dash = no observation" rows={state.matrix}
      columns={ids(state.matrix[0].length, 'I').map(([, label]) => label)} rowNames={ids(state.matrix.length, 'U').map(([, label]) => label)}
      selected={[state.user, state.item]} onSelect={(user, item) => state.patch({ user, item })} />
    <div className="rec-flow-values"><Token item={state.item}>U{state.user}/I{state.item}: {selected === null ? '—' : n(selected)}</Token><Wire />
      <span>mask = {selected === null ? 'false, no residual' : 'true, including value zero'}</span></div>
  </RecFigure>;
}

export function MaskLossFigure() {
  const state = useRecEvidence();
  const result = evidenceLoss(state.matrix, state.prediction);
  const value = state.matrix[state.user][state.item];
  return <RecFigure id="D03" label="Observed mask chooses residual terms; shape resizing" reset={state.reset}
    controls={<><fieldset className="rec-flow-quantity"><legend>Rating matrix dimensions</legend>
      <RecQuantity label="Users" integer value={state.matrix.length} min={1} max={20} revision={state.revision}
        onChange={users => state.resize(users, state.matrix[0].length)} />
      <RecQuantity label="Items" integer value={state.matrix[0].length} min={1} max={30} revision={state.revision}
        onChange={items => state.resize(state.matrix.length, items)} /></fieldset>
      <RecQuantity label="Constant proposed score" value={state.prediction} min={-10} max={10} revision={state.revision}
        onChange={prediction => state.patch({ prediction })} /></>}
    result={`Current ${state.matrix.length} × ${state.matrix[0].length} matrix: SSE ${n(result.sse)}; RMSE ${n(result.rmse)} over ${result.observed.length} observed terms. Growth adds missing cells; shrinking drops removed cells permanently.`}>
    <div className="rec-flow-values"><Token item={state.item}>U{state.user}/I{state.item}: r={value === null ? 'missing' : n(value)}</Token>
      <Wire /><span>mask {value !== null ? 'true' : 'false'}</span><Wire />
      {value === null ? <strong>Excluded: no invented residual</strong> : <><span className="rec-flow-operator">−</span><span>score {n(state.prediction)}</span>
        <Wire /><span>residual {n(value - state.prediction)}</span><Wire /><span className="rec-flow-operator">²</span><strong>{n((value - state.prediction) ** 2)}</strong></>}
    </div>
    <RecOperands
      rowHues={result.terms.map(entry => itemHue(entry.item))} label="Actual observed-only loss terms" headers={['Pair', 'Rating', 'Score', 'Residual', 'Squared term']}
      rows={result.terms.map(entry => [`U${entry.user}/I${entry.item}`, entry.rating, state.prediction, entry.residual, entry.squared])} />
    <div className="rec-flow-values"><span>Σ included squares {n(result.sse)}</span><Wire /><span>÷ observed count {result.observed.length}</span>
      <Wire /><span>square root</span><Wire /><strong>RMSE {n(result.rmse)}</strong></div>
  </RecFigure>;
}

function EventAxis({ state }) {
  const extent = Math.max(31, state.request, ...state.events.map(event => event.tick), ...state.releases);
  const left = 14, right = 346;
  const x = tick => left + (right - left) * tick / extent;
  const step = extent <= 40 ? 10 : extent <= 80 ? 20 : 25;
  const ticks = Array.from({ length: Math.floor(extent / step) + 1 }, (_, index) => index * step);
  const rowOf = index => index < 20 ? 0 : index < 25 ? 1 : 2;
  const later = state.events.filter(event => event.tick > state.request).length;
  return <div className="rec-flow-plot">
    <svg className="rec-flow-timeline" viewBox="0 0 360 132" role="img" aria-label={`All ${state.events.length} event positions on an integer tick axis from 0 to ${n(extent)}; request at tick ${n(state.request)}`}>
      {[0, 1, 2].map(row => <line key={row} x1={left} y1={22 + row * 26} x2={right} y2={22 + row * 26} stroke="#333" />)}
      {state.events.map((event, index) => <circle key={event.id} cx={x(event.tick)} cy={22 + rowOf(index) * 26}
        r="5" fill={event.tick <= state.request ? itemHue(event.item) : '#080808'} stroke={itemHue(event.item)} strokeWidth="2"
        strokeDasharray={event.tick <= state.request ? undefined : '2 2'}><title>{event.id}: U{event.user}/I{event.item}, tick {event.tick}, {event.tick <= state.request ? 'available' : 'later'}</title></circle>)}
      <line x1={left} y1="96" x2={right} y2="96" stroke="#aaa" />
      {ticks.map(tick => <g key={tick}><line x1={x(tick)} y1="92" x2={x(tick)} y2="100" stroke="#aaa" />
        <text x={x(tick)} y="118" textAnchor={tick === 0 ? 'start' : 'middle'}>{tick}</text></g>)}
      <line x1={x(state.request)} y1="6" x2={x(state.request)} y2="100" stroke="#e8b44a" strokeWidth="2.5" />
    </svg>
    <p className="rec-flow-drawing-note">Integer event ticks. Upper row: events used to fit parameters; middle row: events that choose settings; lower row: assessment events. The amber line is the request at tick {n(state.request)}; filled dots are available to it, and the {later} hollow dashed dots come later.</p>
  </div>;
}

export function EventTimelineFigure() {
  const state = useRecEvidence();
  const release = state.releases[state.item];
  return <RecFigure id="D04" label="31 event occurrences, request and item-release boundary" reset={state.reset}
    controls={<><RecQuantity label="Request tick" value={state.request} min={0} max={100} revision={state.revision}
      onChange={request => state.patch({ request })} />
      <RecQuantity label={`Release tick of I${state.item}`} value={release} min={0} max={100} revision={state.revision}
        onChange={value => { const releases = [...state.releases]; releases[state.item] = value; state.patch({ releases }); }} />
      <RecExactObject label="Event occurrence objects" value={state.events} revision={state.revision}
        description="JSON array of unique occurrence IDs with user, item, rating and tick. Different occurrences may repeat a pair. Integer IDs: user 0–19, item 0–29; tick 0–100; rating −10–10."
        parse={text => {
          const events = JSON.parse(text);
          if (!Array.isArray(events) || events.some(event => !event || typeof event.id !== 'string' || !event.id ||
            !Number.isInteger(event.user) || event.user < 0 || event.user > 19 || !Number.isInteger(event.item) || event.item < 0 || event.item > 29 ||
            !Number.isFinite(event.rating) || event.rating < -10 || event.rating > 10 || !Number.isFinite(event.tick) || event.tick < 0 || event.tick > 100) ||
            new Set(events.map(event => event.id)).size !== events.length) throw new Error('Use valid, separately identified event objects.');
          return events;
        }} onChange={events => state.patch({ events })} /></>}
    result={`${state.events.filter(event => event.tick <= state.request).length}/${state.events.length} events available by exact ≤ cutoff. I${state.item} release ${n(release)} ${release <= state.request ? 'passes' : 'fails'} request ${n(state.request)}.`}>
    <EventAxis state={state} />
    <div className="rec-flow-values">{state.events.map(event => <Token key={event.id} item={event.item}>{event.id}: t{event.tick}, U{event.user}/I{event.item} {event.tick <= state.request ? 'known' : 'future'}</Token>)}</div>
    <div className="rec-flow-values"><Token item={state.item}>I{state.item} release {n(release)}</Token><Wire /><span className="rec-flow-operator">≤</span>
      <span>request {n(state.request)}</span><Wire /><strong>{release <= state.request ? 'eligible by release' : 'unavailable at request'}</strong></div>
  </RecFigure>;
}

export function BaselineShrinkFigure() {
  const state = useRecEvidence();
  const result = shrunkItem(state.matrix, state.item, state.baselineShrinkage, state.prior);
  return <RecFigure id="D05" label="Separate two-rating illustration and selected-column shrinkage" reset={state.reset}
    controls={<><RecSelect label="Selected item" value={state.item} options={ids(state.matrix[0].length, 'I')}
      onChange={item => state.patch({ item: Number(item) })} />
      <RecQuantity label="Prior pseudo-count" value={state.baselineShrinkage} min={0} max={30} revision={state.revision}
        onChange={baselineShrinkage => state.patch({ baselineShrinkage })} />
      <RecQuantity label="Declared prior mean" value={state.prior} min={-10} max={10} revision={state.revision}
        onChange={prior => state.patch({ prior })} /></>}
    result={`I${state.item}: ${result.values.length} observations, sum ${n(result.dataSum)}, prior contribution ${n(result.priorPart)}; quotient ${n(result.quotient)}. ${result.denominator ? 'Uses the declared external prior.' : `No quotient; separate observed-global fallback ${n(result.global)}.`}`}>
    <div className="rec-flow-values"><span>Separate worked ratings 5 + 1 = 6</span><span className="rec-flow-operator">+</span>
      <span>3 prior tokens × 3.1 = 9.3</span><Wire /><span>15.3 ÷ (2 + 3)</span><Wire /><strong>3.06</strong></div>
    <div className="rec-flow-values">{result.values.map((value, index) => <Token key={index} item={state.item}>I{state.item} r{index}: {n(value)}</Token>)}
      {!result.values.length && <span>No observed ratings for this column</span>}</div>
    <div className="rec-flow-values"><span>Σ data {n(result.dataSum)}</span><span className="rec-flow-operator">+</span>
      <span>{n(state.baselineShrinkage)} × {n(state.prior)} = {n(result.priorPart)}</span><Wire />
      <span>{n(result.numerator)} ÷ ({result.values.length} + {n(state.baselineShrinkage)})</span><Wire /><strong>{n(result.quotient)}</strong></div>
  </RecFigure>;
}

export function ArtifactPermissionFigure() {
  const state = useRecEvidence();
  const choiceRows = state.events.slice(20, 25);
  const choice = choiceRows.length ? Math.max(...choiceRows.map(event => event.tick)) : null;
  const available = choice !== null && state.request >= choice && state.request >= state.artifact && state.artifact >= choice;
  return <RecFigure id="D06" label="Data, selected configuration and fitted-artifact time gates" reset={state.reset}
    controls={<RecQuantity label="Artifact available tick" value={state.artifact} min={0} max={100} revision={state.revision}
      onChange={artifact => state.patch({ artifact })} />}
    result={`Request ${n(state.request)}; configuration choice ${n(choice)}; artifact ${n(state.artifact)}. ${available ? 'Both availability gates pass.' : 'Unavailable: absent choice evidence, a later choice/artifact, or an artifact predating its selected configuration cannot supply this rule.'}`}>
    <div className="rec-flow-permission-lanes">{[
      ['Parameter rows', state.events.slice(0, 20)], ['Choice rows', state.events.slice(20, 25)], ['Assessment rows', state.events.slice(25)]
    ].map(([label, events]) => <div key={label}><strong>{label}</strong><div className="rec-flow-values">{events.map(event => <Token key={event.id} item={event.item}>{event.id}, t{event.tick}</Token>)}</div></div>)}</div>
    <div className="rec-flow-values"><span>Choice ready t{n(choice)}</span><Wire /><span className="rec-flow-operator">≤</span><span>request {n(state.request)}: {choice !== null && choice <= state.request ? 'pass' : 'fail'}</span></div>
    <div className="rec-flow-values"><span>Selected choice t{n(choice)}</span><Wire /><span className="rec-flow-operator">≤</span><span>artifact t{n(state.artifact)}: {choice !== null && choice <= state.artifact ? 'pass' : 'fail'}</span></div>
    <div className="rec-flow-values"><span>Artifact ready t{n(state.artifact)}</span><Wire /><span className="rec-flow-operator">≤</span><span>request {n(state.request)}: {state.artifact <= state.request ? 'pass' : 'fail'}</span></div>
    <strong>{available ? 'Saved rule available' : 'No earlier issued forecast from this saved rule'}</strong>
  </RecFigure>;
}

// Users and items as nodes, observed ratings as edges. One fixed declared neighbor rule keeps the
// opening picture stable while the later figures open each choice in that rule.
const graphRule = { mode: 'item', rule: 'adjusted', minimum: 1, shrinkage: 0, signed: true, k: 3 };
const three = value => { const v = Number(value.toFixed(3)); return v < 0 ? `−${Math.abs(v)}` : String(v); };
const paren = value => value < 0 ? `(${three(value)})` : three(value);
const signed3 = value => `${value > 0 ? '+' : ''}${three(value)}`;

export function NeighborGraphFigure() {
  const state = useRecEvidence();
  const users = state.matrix.length, items = state.matrix[0].length;
  const target = state.item, user = state.user;
  const [chosen, setChosen] = useState(3);
  const neighbor = chosen === target || chosen >= items ? (target + 1) % items : chosen;
  const pair = pairEvidence(state.matrix, target, neighbor, graphRule);
  const flow = neighborhoodFlow(state.matrix, { ...state, ...graphRule });
  const coRaters = items > 1 ? pair.pairs.map(entry => entry.position) : [];
  const drawable = users <= 8 && items <= 10 && items > 1;
  const height = 52 + (items - 1) * 44;
  const itemY = item => 26 + item * 44;
  const userGap = Math.min(60, (height - 52) / Math.max(1, users - 1));
  const userY = index => height / 2 + (index - (users - 1) / 2) * userGap;
  const ux = 46, ix = 232;
  const fanHeight = 24 + Math.max(1, flow.selected.length) * 64;
  const centre = fanHeight / 2;
  const maxWeight = Math.max(1e-9, ...flow.selected.map(entry => Math.abs(entry.pair.weight)));
  const missing = state.matrix[user][target] === null;
  const equation = flow.fallback ? `no neighbor passes this rule, so the score falls back to U${user}'s mean ${n(flow.baseline)}.`
    : `${three(flow.baseline)} + (${flow.selected.map(entry => `${paren(entry.pair.weight)} × ${paren(entry.signal)}`).join(' + ')}) ÷ (${flow.selected.map(entry => three(Math.abs(entry.pair.weight))).join(' + ')}) = ${three(flow.score)}.`;
  return <RecFigure id="D07a" label="Users and items as a graph: shared raters, item similarity and signed residual aggregation"
    controls={items > 1 && <RecSelect label="Compared neighbor item" value={neighbor} options={ids(items, 'I').filter(([item]) => item !== target)}
      onChange={value => setChosen(Number(value))} />}
    result={`Target U${user}/I${target} ${missing ? 'has no rating' : `has an observed rating ${n(state.matrix[user][target])}, so it is not a prediction target`}. I${target} and I${neighbor} share ${coRaters.length ? `co-raters ${coRaters.map(position => `U${position}`).join(', ')}` : 'no co-rater'}; their adjusted cosine is ${pair.raw === null ? 'unavailable' : three(pair.raw)}. Prediction: ${equation}`}>
    {drawable ? <div className="rec-flow-plot">
      <svg className="rec-flow-drawing" viewBox={`0 0 360 ${height}`} role="img"
        aria-label={`Bipartite rating graph: ${users} users, ${items} items, one edge per observed rating. Co-raters of I${target} and I${neighbor}: ${coRaters.map(position => `U${position}`).join(', ') || 'none'}.`}>
        {state.matrix.flatMap((row, u) => row.map((rating, item) => {
          if (rating === null) return null;
          const strong = coRaters.includes(u) && (item === target || item === neighbor);
          return <line key={`${u}-${item}`} x1={ux + 14} y1={userY(u)} x2={ix - 15} y2={itemY(item)}
            stroke={strong ? itemHue(item) : '#4a4a4a'} strokeWidth={strong ? 3 : 1.5} />;
        }))}
        {missing && <line x1={ux + 14} y1={userY(user)} x2={ix - 15} y2={itemY(target)} stroke="#e8b44a" strokeWidth="2.5" strokeDasharray="6 5" />}
        <path d={`M${ix + 15} ${itemY(target)} C ${ix + 70} ${itemY(target)}, ${ix + 70} ${itemY(neighbor)}, ${ix + 15} ${itemY(neighbor)}`} fill="none" stroke="#e8b44a" strokeWidth="2" />
        <text x={ix + 72} y={(itemY(target) + itemY(neighbor)) / 2 + 5}>{pair.raw === null ? '—' : three(pair.raw)}</text>
        {state.matrix.map((_, u) => <g key={u}>
          <circle cx={ux} cy={userY(u)} r="14" fill="#080808" stroke={coRaters.includes(u) ? '#e8b44a' : u === user ? '#eee' : '#8a8a8a'} strokeWidth={coRaters.includes(u) || u === user ? 3 : 1.5} />
          <text x={ux} y={userY(u) + 5} textAnchor="middle">U{u}</text></g>)}
        {state.matrix[0].map((_, item) => <g key={item}>
          <rect x={ix - 15} y={itemY(item) - 13} width="30" height="26" rx="4" fill="#080808" stroke={itemHue(item)} strokeWidth={item === target || item === neighbor ? 3 : 1.5} />
          <text x={ix} y={itemY(item) + 5} textAnchor="middle">I{item}</text></g>)}
      </svg>
      <RecKey items={[{ label: 'observed rating', hue: '#6a6a6a' }, { label: `ratings by shared raters of I${target} and I${neighbor}`, hue: itemHue(neighbor) },
        { label: `missing target U${user}/I${target}`, hue: '#e8b44a', dashed: true }, { label: 'shared rater', hue: '#e8b44a', shape: 'ring' },
        { label: 'similarity arc and its value', hue: '#e8b44a' }]} />
    </div> : <p>The graph view draws up to 8 users and 10 items; the tables in the next figures cover the current larger matrix.</p>}
    {flow.selected.length ? <div className="rec-flow-plot">
      <svg className="rec-flow-drawing" viewBox={`0 0 360 ${fanHeight}`} role="img"
        aria-label={`U${user}'s accepted neighbor items send weighted residuals to the I${target} prediction: ${flow.selected.map(entry => `I${entry.id} weight ${three(entry.pair.weight)} residual ${three(entry.signal)}`).join('; ')}`}>
        <defs><marker id="rec-fan-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10" fill="#bdbdbd" /></marker></defs>
        {flow.selected.map((entry, index) => {
          const y = 44 + index * 64;
          const above = y <= centre;
          const hue = entry.pair.weight >= 0 ? '#84b8ef' : '#ef9fae';
          return <g key={entry.id}>
            <rect x="14" y={y - 13} width="30" height="26" rx="4" fill="#080808" stroke={itemHue(entry.id)} strokeWidth="2" />
            <text x="29" y={y + 5} textAnchor="middle">I{entry.id}</text>
            <text x="54" y={y - 4}>rated {n(entry.rating)}</text>
            <text x="54" y={y + 14}>residual {signed3(entry.signal)}</text>
            <line x1="176" y1={y} x2="300" y2={centre} stroke={hue} strokeWidth={1.5 + 2.5 * Math.abs(entry.pair.weight) / maxWeight} markerEnd="url(#rec-fan-head)" />
            <text x="182" y={above ? y - 10 : y + 22}>w {three(entry.pair.weight)}</text>
          </g>;
        })}
        <circle cx="322" cy={centre} r="18" fill="#080808" stroke={itemHue(target)} strokeWidth="3" />
        <text x="322" y={centre + 5} textAnchor="middle">I{target}</text>
      </svg>
      <RecKey items={[{ label: 'positive weight', hue: '#84b8ef' }, { label: 'negative weight', hue: '#ef9fae' }]} />
      <p className="rec-flow-drawing-note">Rule in this picture: adjusted cosine with at least one shared rater, no shrinkage, signs kept, up to {graphRule.k} neighbors. Each residual subtracts U{user}'s mean {three(flow.baseline)}; line width follows |w|.</p>
    </div> : <p>No neighbor of I{target} rated by U{user} passes this rule; the score is U{user}'s mean.</p>}
  </RecFigure>;
}

export function CoRaterFigure() {
  const state = useRecEvidence();
  const cols = state.pair.map(item => state.matrix.map(row => row[item]));
  return <RecFigure id="D07" label="Observed item columns and common-row intersection" reset={state.reset}
    controls={<PairControl state={state} />}
    result={`Only rows observed in both I${state.pair[0]} and I${state.pair[1]} enter products and both norms. Private observations remain excluded.`}>
    <RecMatrix
      columnHues={state.pair.map(itemHue)} label="Both item columns before intersection" columns={state.pair.map(item => `I${item}`)}
      rowNames={ids(state.matrix.length, 'U').map(([, label]) => label)} rows={state.matrix.map((_, user) => cols.map(col => col[user]))} />
    <CurrentPair state={state} centering="raw" minimum={1} shrinkage={0} />
  </RecFigure>;
}

export function CenteringOperandsFigure() {
  const state = useRecEvidence();
  return <RecFigure id="D08" label="Raw and centered coordinate operations with named centering population" reset={state.reset}
    controls={<RecSelect label="Similarity rule" value={state.rule} options={rules} onChange={rule => state.patch({ rule })} />}
    result={`Edited item pair uses ${state.rule === 'adjusted' ? 'each co-rater’s complete observed training-row mean' : state.rule === 'pair' ? 'each column’s mean over this pair overlap' : 'uncentered ratings'}. A zero norm remains unavailable.`}>
    <RecOperands label="Separate two-row worked contrast: full-user means 4 and 2" headers={['User', 'Left', 'Right', 'Mean', 'a', 'b', 'a×b']}
      rows={[["U0", 5, 3, 4, 1, -1, -1], ["U1", 3, 1, 2, 1, -1, -1]]} />
    <div className="rec-flow-values"><span>Raw: (15 + 3) ÷ √(34 × 10) = {n(18 / Math.sqrt(340))}</span>
      <span>Adjusted: (−1 − 1) ÷ (√2 × √2) = −1</span></div>
    <CurrentPair state={state} minimum={1} shrinkage={0} />
  </RecFigure>;
}

export function NeighborSupportFigure() {
  const state = useRecEvidence();
  const result = neighborhoodFlow(state.matrix, state);
  return <RecFigure id="D09" label="Support gate, shrinkage and actual accepted-neighbor ordering" reset={state.reset}
    controls={<><RecQuantity label="Minimum co-raters" integer value={state.minimum} min={1} max={20} revision={state.revision}
      onChange={minimum => state.patch({ minimum })} /><RecQuantity label="Similarity shrinkage" value={state.shrinkage} min={0} max={30}
      revision={state.revision} onChange={shrinkage => state.patch({ shrinkage })} />
      <RecQuantity label="Maximum neighbors k" integer value={state.k} min={1} max={30} revision={state.revision} onChange={k => state.patch({ k })} /></>}
    result={`${state.mode}-based U${state.user}/I${state.item}: ${result.selected.length} selected after support, sign and |weight|/ID order. ${result.fallback ? `No usable neighbor: fallback ${n(result.score)}.` : `Current score ${n(result.score)}.`}`}>
    <RecOperands
      rowHues={state.mode === 'item' ? result.candidates.map(entry => itemHue(entry.id)) : undefined} label="Actual candidate gates and shrink operands" headers={['Neighbor', 'Overlap n', 'Raw cosine', 'n/(n+s)', 'Weight', 'Support', 'Used']}
      rows={result.candidates.map(entry => [`${state.mode === 'item' ? 'I' : 'U'}${entry.id}`, entry.pair.pairs.length, entry.pair.raw,
        entry.pair.supportFactor, entry.pair.weight, entry.pair.supported ? 'pass' : 'fail', result.selected.includes(entry) ? 'selected' : 'omitted'])} />
    <div className="rec-flow-values"><span>One positive co-rater: cosine 1</span><Wire /><span>minimum 2: fail; minimum 1: pass</span>
      <Wire /><span>shrink s2: 1 × 1/(1+2) = 1/3</span></div>
  </RecFigure>;
}

function PredictionCircuit({ result, state, label }) {
  return <>
    <RecOperands
      rowHues={state.mode === 'item' ? result.selected.map(entry => itemHue(entry.id)) : undefined} label={label} headers={['Neighbor', 'Rating', 'Center', 'Residual', 'Weight', 'Product', '|weight|']}
      rows={result.selected.map(entry => [`${state.mode === 'item' ? 'I' : 'U'}${entry.id}`, entry.rating, entry.center, entry.signal,
        entry.pair.weight, entry.product, Math.abs(entry.pair.weight)])} />
    <div className="rec-flow-values"><span>Σ products {n(result.numerator)}</span><Wire /><span className="rec-flow-operator">÷</span>
      <span>Σ |weights| {n(result.denominator)}</span><Wire /><span>correction {n(result.correction)}</span>
      <span className="rec-flow-operator">+</span><span>baseline {state.rule === 'raw' && !result.fallback ? '0 (raw rule)' : n(result.baseline)}</span>
      <Wire /><strong>score {n(result.score)} {result.fallback && '(fallback)'}</strong></div>
  </>;
}

export function NeighborPredictionFigure() {
  const state = useRecEvidence();
  const result = neighborhoodFlow(state.matrix, state);
  return <RecFigure id="D10" label="Signed products and absolute denominator feed a rating score" reset={state.reset}
    controls={<RecSelect label="Neighbor sign policy" value={state.signed ? 'signed' : 'positive'}
      options={[["positive", 'Positive only'], ["signed", 'Retain both signs']]}
      onChange={value => state.patch({ signed: value === 'signed' })} />}
    result={`Current ${state.rule}/${state.mode} score ${n(result.score)}. The actual denominator sums magnitudes, not signed weights. No clipping is applied.`}>
    <RecOperands label="Separate signed worked circuit, baseline 3" headers={['Neighbor', 'Rating', 'Residual', 'Weight', 'Product', '|weight|']}
      rows={[["A", 1, -2, -.5, 1, .5], ["B", 5, 2, .25, .5, .25]]} />
    <div className="rec-flow-values"><span>1 + .5 = 1.5</span><Wire /><span>÷ (.5 + .25) = 2</span><Wire /><span>+ baseline 3</span><Wire /><strong>5</strong></div>
    <PredictionCircuit result={result} state={state} label="Edited matrix: actual selected neighbors" />
    <RecBars label="Signed neighbor weights" rows={result.selected.map(entry=>({id:`${state.mode==='item'?'I':'U'}${entry.id}`,value:entry.pair.weight,hue:entry.id}))} />
  </RecFigure>;
}

export function UserItemDualFigure() {
  const state = useRecEvidence();
  const item = neighborhoodFlow(state.matrix, { ...state, mode: 'item' });
  const user = neighborhoodFlow(state.matrix, { ...state, mode: 'user' });
  return <RecFigure id="D11" label="Distinct user and item collaborative filtering routes" reset={state.reset}
    controls={<><RecSelect label="Active orientation" value={state.mode} options={[["item", 'Item-based'], ["user", 'User-based']]}
      onChange={mode => state.patch({ mode })} /><TargetControl state={state} /></>}
    result={`Same edited matrix and target: item route ${n(item.score)}, user route ${n(user.score)}. Their intersections, residual source and centering means differ.`}>
    <RecOperands label={`U${state.user}/I${state.item}: the two routes on the same matrix`} headers={['Route', 'Neighbors used', 'Baseline', 'Score']}
      rows={[['Item-based', item.selected.map(entry => `I${entry.id}`).join(', ') || 'none', item.baseline, item.score], ['User-based', user.selected.map(entry => `U${entry.id}`).join(', ') || 'none', user.baseline, user.score]]} />
    <div className="rec-flow-parallel"><div><strong>Item CF: common users; target user’s rated items</strong>
      <PredictionCircuit result={item} state={{ ...state, mode: 'item' }} label="Item route: subtract target-user mean" /></div>
      <div><strong>User CF: common items; other users’ target ratings</strong>
        <PredictionCircuit result={user} state={{ ...state, mode: 'user' }} label="User route: subtract each neighbor-user mean" /></div></div>
    <RecOperands label="Separate three-user worked case, U0/I2" headers={['Neighbor', 'Full mean', 'Similarity', 'Target residual', 'Signed product']}
      rows={[["U1", 3, 1, 0, 0], ["U2", 11/3, -3/Math.sqrt(10), 4/3, -4/Math.sqrt(10)]]} />
    <div className="rec-flow-values"><span>Signed: 3 − 4/(√10+3) = {n(3 - 4/(Math.sqrt(10) + 3))}</span><span>Positive only: U1 retained → 3</span></div>
  </RecFigure>;
}

export function NeighborhoodConventionFigure() {
  const state = useRecEvidence();
  const ordinary = neighborhoodFlow(state.matrix, { ...state, rule: 'pair', signed: false, shrinkage: 0, ordinary: true });
  const scratch = neighborhoodFlow(state.matrix, state);
  const members = Array.from({ length: Math.min(2, state.matrix.length) }, (_, index) => index);
  const cluster = clusterEvidence(state.matrix, members);
  return <RecFigure id="D12" label="Pair-Pearson positive-only library convention and actual cluster aggregate" reset={state.reset}
    controls={<><RecSelect label="Compared orientation" value={state.mode} options={[["item", 'Item rows in ordinary rule'], ["user", 'User rows in ordinary rule']]}
      onChange={mode => state.patch({ mode })} /><PairControl state={state} /></>}
    result={`Declared scratch ${state.rule}/${state.signed ? 'signed' : 'positive'}: ${n(scratch.score)}. Surprise-style WithMeans pair-Pearson/positive route: ${n(ordinary.score)}. This is direct formula evaluation, not a new library fit.`}>
    <RecOperands label={`U${state.user}/I${state.item}: scratch rule against the library convention`} headers={['Rule', 'Neighbors used', 'Baseline', 'Score']}
      rows={[[`Scratch ${state.rule}, ${state.signed ? 'signed' : 'positive'}`, scratch.selected.map(entry => `${state.mode === 'item' ? 'I' : 'U'}${entry.id}`).join(', ') || 'none', scratch.baseline, scratch.score],
        ['Surprise pair-Pearson, positive', ordinary.selected.map(entry => `${state.mode === 'item' ? 'I' : 'U'}${entry.id}`).join(', ') || 'none', ordinary.baseline, ordinary.score]]} />
    <div className="rec-flow-parallel"><div><strong>Separate item-pair centering contrast</strong><CurrentPair state={state} />
      <p>The compared item columns above retain their own IDs; the score below uses the selected target orientation.</p>
      <PredictionCircuit result={scratch} state={state} label="Scratch score operands" /></div>
      <div><strong>Surprise 1.1.5 convention: pair-overlap Pearson; positive neighbors; full entity means</strong>
        <PredictionCircuit result={ordinary} state={{ ...state, rule: 'pair' }} label="Ordinary convention score operands" /></div></div>
    <RecOperands
      rowHues={cluster.map((_, item) => itemHue(item))} label={`Separate cluster object: members ${members.map(user => `U${user}`).join(', ')}`}
      headers={['Item', 'Observed sum', 'Observed count', 'Aggregate mean']}
      rows={cluster.map((entry, item) => [`I${item}`, entry.sum, entry.count, entry.mean])} />
  </RecFigure>;
}

EventAxis.recDrawing = true;
