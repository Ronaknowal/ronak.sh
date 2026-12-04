/* Labs for Randomized Algorithms, Sampling & Error Guarantees. Each lab is inline in the reading flow:
   the prose states its question, the drawing comes first, its controls sit directly beneath, then one
   live sentence. The section keeps its question as an accessible name only. Drawing conventions are
   listed in RandomizedAlgorithmDrawings.jsx. */
import { useState } from 'react';
import { amplification, expectedSelectionWork, productFixtures, productProbe, rejectionMap, reservoirDistribution, reservoirTrace, sampleBudget, shuffleTrace, quickselectTrace } from '../../data/randomized-algorithm-models.js';
import { CellRow, W, fit } from './RandomizedAlgorithmDrawings.jsx';
import './randomized-algorithm-labs.css';

export { FisherYatesTreeFigure, ProbabilityTreeFigure, RepeatedProbeFigure, ReplayFigure, ReservoirLanesFigure, RetryChainFigure, SubsetCounterexampleFigure } from './RandomizedAlgorithmDrawings.jsx';

const letters = 'ABCDEFGH';
/** Percentages with significant digits, so a small nonzero value never prints as 0. */
export const percent = value => {
  const scaled = 100 * value;
  return `${scaled >= 1 ? scaled.toFixed(1) : scaled.toPrecision(3)}%`;
};

export function UniformChoiceLab() {
  const [target, setTarget] = useState(3);
  const [reject, setReject] = useState(true);
  const model = rejectionMap(8, target, reject);
  return <section className="random-lab" data-lab="uniform-choice" aria-label="Which output gets an extra raw value?">
    <div className="random-mapping">{model.outcomes.map(({ raw, result }) => <div key={raw} className={result === null ? 'is-rejected' : ''}><small>raw {raw}</small><span aria-hidden="true">↓</span><strong>{result === null ? 'retry' : result}</strong></div>)}</div>
    <div className="random-bars" aria-label="Exact output probabilities">{model.counts.map((count, index) => <div key={index}><span>output {index}</span><i style={{ width: `${count / model.accepted * 100}%` }} /><strong>{count}/{model.accepted}</strong></div>)}</div>
    <div className="random-controls"><label>Number of outputs<select value={target} onChange={event => setTarget(Number(event.target.value))}>{[2, 3, 4, 5, 6, 7].map(value => <option key={value}>{value}</option>)}</select></label><label>Mapping<select value={reject ? 'reject' : 'modulo'} onChange={event => setReject(event.target.value === 'reject')}><option value="reject">Reject leftovers</option><option value="modulo">Modulo only</option></select></label></div>
    <p aria-live="polite" data-result="mapping">{model.accepted} of 8 raw values accepted; expected attempts {model.expectedAttempts.toFixed(3)}. {reject ? 'These probabilities condition on acceptance; a rejected value retries with fresh independent bits.' : 'These are the modulo probabilities: the outputs look alike but do not have equal chances.'}</p>
  </section>;
}

export function WeightedTicketsFigure() {
  return <figure className="random-figure" data-figure="weighted-tickets">
    <div className="random-ticket-line">{['A', 'B', 'B', 'B', 'C', 'C'].map((label, ticket) => <span key={ticket} className={`ticket-${label}`}><small>{ticket}</small><strong>{label}</strong></span>)}</div>
    <div className="random-intervals"><span>A: [0, 1), 1 ticket</span><span>B: [1, 4), 3 tickets</span><span>C: [4, 6), 2 tickets</span></div>
    <figcaption>Weights [1, 3, 2] give six equally likely integer tickets. Prefix ends [1, 4, 6] route a ticket to the first end strictly greater than it, so ticket 4 belongs to C, not B.</figcaption>
  </figure>;
}

/** Fisher–Yates state: active prefix, fixed suffix, the position being filled (i) and the chosen index (j). */
function ShuffleDrawing({ values, activeEnd, choice, done }) {
  const x0 = 34, step = 72, width = 60;
  const centre = index => x0 + index * step + width / 2;
  const states = values.map((_, index) => done ? 'out' : index > activeEnd ? 'fixed' : index === choice || index === activeEnd ? 'current' : '');
  const tags = done ? [] : choice === activeEnd ? [[activeEnd, 'i = j']] : [[activeEnd, 'i'], [choice, 'j']];
  return <svg className="ra-svg" viewBox={`0 0 ${W} 124`} style={fit(W)} role="img" aria-label={done ? `Complete permutation ${values.join('')}.` : `Positions 0 to ${activeEnd} are active; position ${activeEnd} is being filled and index ${choice} is chosen.`}>
    {tags.map(([index, label]) => <g key={label}>
      <rect x={centre(index) - 20} y="2" width="40" height="20" rx="3" className="ra-cell" style={{ stroke: '#f0c46c' }} />
      <text x={centre(index)} y="17" className="ra-t13 ra-mid ra-amber">{label}</text>
      <line x1={centre(index)} y1="22" x2={centre(index)} y2="36" className="ra-edge" style={{ stroke: '#f0c46c' }} />
    </g>)}
    <CellRow x={x0} y={36} values={values} width={width} height={42} step={step} states={states} textClass="ra-t16" index />
    {!done && choice !== activeEnd && <path d={`M${centre(choice)} 80 C${centre(choice)} 112 ${centre(activeEnd)} 112 ${centre(activeEnd)} 80`} className="ra-move" />}
    {!done && choice !== activeEnd && <text x={(centre(choice) + centre(activeEnd)) / 2} y="120" className="ra-t13 ra-mid ra-amber">swap</text>}
    {values.map((_, index) => !done && index > activeEnd && <text key={index} x={centre(index)} y="98" className="ra-t13 ra-mid ra-faint">fixed</text>)}
  </svg>;
}

export function ShuffleLab() {
  const [choices, setChoices] = useState([]);
  const [choice, setChoice] = useState(0);
  const state = shuffleTrace(choices).at(-1);
  const done = state.activeEnd < 1;
  return <section className="random-lab" data-lab="shuffle" aria-label="Keep the completed suffix out of the next draw">
    <ShuffleDrawing values={state.values} activeEnd={state.activeEnd} choice={choice} done={done} />
    <div className="random-controls"><label>Chosen active index j<select value={choice} disabled={done} onChange={event => setChoice(Number(event.target.value))}>{Array.from({ length: Math.max(1, state.activeEnd + 1) }, (_, index) => <option key={index} value={index}>{index} · {state.values[index]}</option>)}</select></label><button disabled={done} onClick={() => { setChoices([...choices, choice]); setChoice(0); }}>Swap and fix</button><button disabled={!choices.length} onClick={() => { setChoices(choices.slice(0, -1)); setChoice(0); }}>Previous</button><button onClick={() => { setChoices([]); setChoice(0); }}>Reset</button></div>
    <p aria-live="polite" data-result="shuffle">{done ? `Complete permutation: ${state.values.join('')}.` : `${3 - state.activeEnd} of 3 swaps done; ${state.activeEnd + 1} equally eligible occurrences remain for position ${state.activeEnd}.`} Path so far: {choices.length ? choices.join(' → ') : 'no draws yet'}.</p>
    <p className="lesson-note">You pick j by hand to follow one path; a uniform draw would pick each active index with equal chance. Under independent uniform draws each complete permutation of ABCD has probability 1/(4 × 3 × 2) = 1/24. Choosing j = i is allowed: excluding it changes the distribution.</p>
  </section>;
}

function ReservoirDrawing({ capacity, state }) {
  const x0 = 18, step = 52, width = 46;
  const incoming = state.seen - 1;
  const streamStates = 'ABCDEF'.split('').map((_, index) => index === incoming && state.draw !== null ? 'current' : index < state.seen ? '' : 'fixed');
  const replacedSlot = state.draw !== null && state.draw < capacity ? state.draw : null;
  return <svg className="ra-svg" viewBox={`0 0 ${W} 140`} style={fit(W)} role="img" aria-label={`Stream A to F with ${state.seen} records seen; reservoir slots hold ${state.sample.map(index => letters[index]).join(', ')}.`}>
    <text x="0" y="14" className="ra-t13 ra-dim">stream (dashed: not yet arrived)</text>
    <CellRow x={x0} y={22} values={'ABCDEF'.split('')} width={width} height={30} step={step} states={streamStates} />
    <text x="180" y="122" className="ra-t13 ra-dim">reservoir slots</text>
    <CellRow x={x0} y={100} values={state.sample.map(index => letters[index])} width={width} height={34} step={step} states={state.sample.map((_, slot) => slot === replacedSlot ? 'current' : '')} index />
    {replacedSlot !== null && <path d={`M${x0 + incoming * step + width / 2} 52 L${x0 + replacedSlot * step + width / 2} 98`} className="ra-move" markerEnd="url(#ra-reservoir-arrow)" />}
    <defs><marker id="ra-reservoir-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#e8b85c" /></marker></defs>
  </svg>;
}

export function ReservoirLab() {
  const [capacity, setCapacity] = useState(2);
  const [choices, setChoices] = useState([]);
  const [draw, setDraw] = useState(0);
  const state = reservoirTrace(capacity, choices).at(-1);
  const done = state.seen === 6;
  const distribution = reservoirDistribution(state.seen, capacity);
  const reset = () => { setChoices([]); setDraw(0); };
  const current = [...state.sample].sort((left, right) => left - right).join(',');
  return <section className="random-lab" data-lab="reservoir" aria-label="Let every seen position compete for a slot">
    <ReservoirDrawing capacity={capacity} state={state} />
    <div className="random-controls"><label>Reservoir size k<select value={capacity} onChange={event => { setCapacity(Number(event.target.value)); reset(); }}>{[1, 2, 3].map(value => <option key={value}>{value}</option>)}</select></label><label>Next draw j<select value={draw} disabled={done} onChange={event => setDraw(Number(event.target.value))}>{Array.from({ length: state.seen + 1 }, (_, value) => <option key={value} value={value}>{value}{value < capacity ? ` → slot ${value}` : ' → discard'}</option>)}</select></label><button disabled={done} onClick={() => { setChoices([...choices, draw]); setDraw(0); }}>Process next record</button><button disabled={!choices.length} onClick={() => { setChoices(choices.slice(0, -1)); setDraw(0); }}>Previous</button><button onClick={reset}>Reset</button></div>
    <p aria-live="polite" data-result="reservoir">Seen {state.seen}; retained {state.sample.map(index => letters[index]).join(', ')}. {state.draw === null ? 'Filling the first k slots needs no random choice.' : state.draw < capacity ? `Draw ${state.draw} replaced ${letters[state.replaced]} with ${letters[state.seen - 1]}.` : `Draw ${state.draw} discarded ${letters[state.seen - 1]}.`} {done ? 'All six records have arrived.' : `The next record draws j from 0 to ${state.seen}; only j below ${capacity} replaces a slot.`}</p>
    <p>Every unordered subset this prefix can hold, enumerated over all uniform draw paths (your path is outlined). Each of the {distribution.length} subsets has probability {percent(distribution[0].probability)}.</p>
    <div className="random-subsets">{distribution.map(entry => <span key={entry.sample.join(',')} className={entry.sample.join(',') === current ? 'is-selected' : ''}>{entry.sample.map(index => letters[index]).join('')}<small>{percent(entry.probability)}</small></span>)}</div>
  </section>;
}

/** Quickselect state: the last partition as less, equal and greater bands, then the active values. */
function SelectionDrawing({ previous, state, choice }) {
  const width = 30, step = 32, gap = 20;
  const bands = state.pivot === null ? [] : [['less', state.lower, '<'], ['equal', state.equal, '='], ['greater', state.upper, '>']].filter(([, values]) => values.length);
  const kept = state.result !== null ? 'equal' : state.active === state.lower ? 'less' : 'greater';
  const total = bands.reduce((sum, [, values]) => sum + values.length * step, 0) + gap * Math.max(0, bands.length - 1);
  let cursor = Math.max(0, (W - total) / 2);
  const placed = bands.map(([name, values, sign]) => {
    const left = cursor;
    cursor += values.length * step + gap;
    return { name, values, sign, left, right: left + values.length * step - (step - width) };
  });
  const keptBand = placed.find(band => band.name === kept);
  const n = state.active.length;
  const sorted = [...state.active].sort((a, b) => a - b);
  const good = state.active.map(value => {
    const rank = sorted.indexOf(value);
    return Math.max(rank, n - 1 - rank) <= 3 * n / 4;
  });
  const activeLeft = Math.max(0, (W - (n * step - (step - width))) / 2);
  const top = placed.length ? 108 : 0;
  const height = top + (n ? 84 : 0) + (placed.length ? 0 : 4);
  const keptLabel = state.result !== null ? `answer ${state.result}` : `kept, local rank ${state.wanted}`;
  const labelX = keptBand ? Math.min(W - 70, Math.max(70, (keptBand.left + keptBand.right) / 2)) : 0;
  return <svg className="ra-svg" viewBox={`0 0 ${W} ${height}`} style={fit(W)} role="img" aria-label={placed.length ? `Partition of ${previous.active.length} values around pivot ${state.pivot}; ${keptLabel}.` : `Active values ${state.active.join(', ')}, wanted local rank ${state.wanted}.`}>
    {placed.length > 0 && <g>
      <text x="0" y="14" className="ra-t13 ra-dim">partition around pivot {state.pivot}</text>
      {placed.map(band => <g key={band.name}>
        <text x={(band.left + band.right) / 2} y="34" className={`ra-t13 ra-mid ${band.name === kept ? 'ra-amber' : 'ra-faint'}`}>{band.sign} {state.pivot}</text>
        <CellRow x={band.left} y={40} values={band.values} width={width} height={28} step={step} states={band.values.map(() => band.name === kept ? (state.result !== null ? 'out' : '') : 'fixed')} />
      </g>)}
      {keptBand && <path d={`M${keptBand.left} 74 V80 H${keptBand.right} V74`} className="ra-edge" style={{ stroke: '#f0c46c' }} />}
      {keptBand && <text x={labelX} y="98" className="ra-t13 ra-mid ra-amber">{keptLabel}</text>}
    </g>}
    {n > 0 && <g>
      <text x="0" y={top + 14} className="ra-t13 ra-dim">active values, wanted local rank {state.wanted}</text>
      <CellRow x={activeLeft} y={top + 22} values={state.active} width={width} height={28} step={step} states={state.active.map((_, index) => index === choice ? 'current' : '')} />
      {state.active.map((_, index) => good[index] && <rect key={index} x={activeLeft + index * step} y={top + 54} width={width} height="4" className="ra-pivot-band" />)}
      <text x="0" y={top + 78} className="ra-t13 ra-faint">bar: as pivot, keeps at most 3/4 of these</text>
    </g>}
  </svg>;
}

export function SelectionLab() {
  const [rank, setRank] = useState(4);
  const [choices, setChoices] = useState([]);
  const [choice, setChoice] = useState(0);
  const values = [8, 1, 6, 3, 9, 2, 7, 4, 5];
  const trace = quickselectTrace(values, rank, choices);
  const state = trace.at(-1);
  const previous = trace.at(-2) || state;
  const done = state.result !== null;
  const reset = () => { setChoices([]); setChoice(0); };
  return <section className="random-lab" data-lab="random-selection" aria-label="Spend a partition only on the surviving side">
    <SelectionDrawing previous={previous} state={state} choice={done ? -1 : choice} />
    <div className="random-controls"><label>Wanted sorted rank (zero-based)<select value={rank} onChange={event => { setRank(Number(event.target.value)); reset(); }}>{values.map((_, index) => <option key={index}>{index}</option>)}</select></label><label>Pivot occurrence<select value={choice} disabled={done} onChange={event => setChoice(Number(event.target.value))}>{(done ? [state.result] : state.active).map((value, index) => <option key={index} value={index}>index {index} · value {value}</option>)}</select></label><button disabled={done} onClick={() => { setChoices([...choices, choice]); setChoice(0); }}>Partition</button><button disabled={!choices.length} onClick={() => { setChoices(choices.slice(0, -1)); setChoice(0); }}>Previous</button><button onClick={reset}>Reset</button></div>
    <p data-result="selection" aria-live="polite">{done ? `Exact result ${state.result}.` : `Retained ${state.active.length} values; local rank ${state.wanted}.`} Scanned elements so far: {state.work}. Before any choice, uniform pivots give expected scanned work {expectedSelectionWork(9, rank).toFixed(3)}{done ? '.' : `; from this state the expected additional work is ${expectedSelectionWork(state.active.length, state.wanted).toFixed(3)}.`}</p>
    <p className="lesson-note">Work counts elements scanned by a three-way partition, not milliseconds. Expectations average over every future pivot rank by the recurrence in the text; they are not a bound on the path you chose.</p>
  </section>;
}

const signed = value => value < 0 ? `−${-value}` : String(value);
/** Freivalds probe as column sums: each matrix's columns are weighted by the vector written above them. */
function ProbeDrawing({ state, bits }) {
  const cell = 32, rowH = 24, gridX = 60, resultX = 160;
  const rows = [
    ['B r', state.right, bits, state.intermediate],
    ['A(B r)', state.left, state.intermediate, state.actual],
    ['C r', state.claimed, bits, state.claimedProbe],
  ];
  return <svg className="ra-svg" viewBox={`0 0 ${W} 232`} style={fit(W)} role="img" aria-label={`Probe r = [${bits.join(', ')}]. B r = [${state.intermediate.join(', ')}], A(B r) = [${state.actual.join(', ')}], C r = [${state.claimedProbe.join(', ')}], difference [${state.residual.map(signed).join(', ')}].`}>
    {rows.map(([label, matrix, weights, result], row) => {
      const top = row * 80;
      return <g key={label}>
        <text x="0" y={top + 48} className="ra-t14 ra-strong ra-mono">{label}</text>
        {weights.map((weight, column) => <text key={column} x={gridX + column * cell + cell / 2} y={top + 13} className={`ra-t13 ra-mid ${weight ? 'ra-amber ra-strong' : 'ra-faint'}`}>×{weight}</text>)}
        {matrix.map((line, r) => line.map((value, column) => <g key={`${r}${column}`}>
          <rect x={gridX + column * cell} y={top + 18 + r * rowH} width={cell} height={rowH} className={`ra-cell ${weights[column] ? 'is-current' : 'is-fixed'}`} />
          <text x={gridX + column * cell + cell / 2} y={top + 35 + r * rowH} className={`ra-t14 ra-mid ra-mono ${weights[column] ? '' : 'is-fixed-text'}`}>{value}</text>
        </g>))}
        <text x="140" y={top + 47} className="ra-t16 ra-mid">=</text>
        {result.map((value, r) => <g key={r}>
          <rect x={resultX} y={top + 18 + r * rowH} width="36" height={rowH} className="ra-cell" />
          <text x={resultX + 18} y={top + 35 + r * rowH} className="ra-t14 ra-mid ra-mono ra-strong">{value}</text>
        </g>)}
      </g>;
    })}
    <text x="290" y="112" className="ra-t13 ra-mid ra-dim">A(B r) − C r</text>
    {state.residual.map((value, r) => <g key={r}>
      <rect x="272" y={120 + r * rowH} width="36" height={rowH} className={`ra-cell ${value ? 'is-bad' : ''}`} />
      <text x="290" y={137 + r * rowH} className={`ra-t14 ra-mid ra-mono ra-strong ${value ? 'ra-rose' : ''}`}>{signed(value)}</text>
    </g>)}
  </svg>;
}

export function VerificationLab() {
  const [fixtureName, setFixtureName] = useState('cancellation');
  const [bits, setBits] = useState([1, 1]);
  const state = productProbe(fixtureName, bits);
  const allProbes = [[0, 0], [0, 1], [1, 0], [1, 1]].map(probe => ({ probe, passes: productProbe(fixtureName, probe).passes }));
  const misses = allProbes.filter(probe => probe.passes).length;
  return <section className="random-lab" data-lab="random-verification" aria-label="A passing probe is different from a proved product">
    <ProbeDrawing state={state} bits={bits} />
    <div className="random-controls"><label>Claimed product C<select value={fixtureName} onChange={event => setFixtureName(event.target.value)}>{Object.entries(productFixtures).map(([key, fixture]) => <option key={key} value={key}>{fixture.title}</option>)}</select></label></div>
    <div className="random-witnesses" role="group" aria-label="Probe vector r">{allProbes.map(({ probe, passes }) => <button key={probe.join('')} onClick={() => setBits(probe)} aria-pressed={probe.join('') === bits.join('')}><strong>r = [{probe.join(', ')}]</strong><span>{passes ? 'passes' : 'detects error'}</span></button>)}</div>
    <p aria-live="polite" data-result="verification">{state.passes ? 'This probe passes: the difference is zero, which does not establish equality.' : 'Mismatch: a nonzero difference proves the integer product claim is wrong.'} {fixtureName === 'correct' ? 'This claim is correct, so every probe passes.' : `${misses} of the 4 binary probes miss this wrong claim, so one uniform probe misses with probability ${['0', '1/4', '1/2', '3/4', '1'][misses]}.`}</p>
  </section>;
}

export function AmplificationFigure() {
  const model = amplification(3, 0.25);
  return <figure className="random-figure" data-figure="majority-errors"><div className="random-bars">{model.distribution.map(({ errors, probability }) => <div key={errors} className={errors >= 2 ? 'is-error-bar' : ''}><span>{errors} wrong {errors === 1 ? 'vote' : 'votes'}</span><i style={{ width: `${probability * 100}%` }} /><strong>{Math.round(probability * 64)}/64</strong></div>)}</div><figcaption>Three independent binary decisions, each wrong with probability 1/4. Majority is wrong on two or three errors (rose bars): (9 + 1)/64 = 5/32. Requiring all three to be wrong would give 1/64, which is the wrong event for a majority vote.</figcaption></figure>;
}

const sLabel = value => String(value);
/** Hoeffding bound 2·exp(−2sε²) against s on a log-probability axis, for ε and ε/2, with the δ line. */
function BudgetDrawing({ epsilon, delta, full, half }) {
  const left = 52, right = 330, top = 26, decade = 37.5, decades = 4;
  const xmax = half * 1.15;
  const x = s => left + s / xmax * (right - left);
  const y = probability => top - Math.log10(probability) * decade;
  const bottom = top + decades * decade;
  const curve = eps => {
    const start = Math.log(2) / (2 * eps * eps);
    const floor = Math.log(2 * 10 ** decades) / (2 * eps * eps);
    const end = Math.min(floor, xmax);
    const bound = s => Math.min(1, 2 * Math.exp(-2 * s * eps * eps));
    return `M${x(start).toFixed(1)} ${y(bound(start)).toFixed(1)} L${x(end).toFixed(1)} ${y(bound(end)).toFixed(1)}`;
  };
  const dy = y(delta);
  return <svg className="ra-svg" viewBox={`0 0 ${W} 216`} style={fit(W)} role="img" aria-label={`Hoeffding failure bound against sample count on a log scale. For ε = ${epsilon} it crosses δ = ${delta} at ${full} samples; for ε = ${epsilon / 2} at ${half}.`}>
    <line x1={left} y1="12" x2={left + 20} y2="12" className="ra-curve" /><text x={left + 26} y="16" className="ra-t13">ε = {epsilon}</text>
    <line x1={left + 104} y1="12" x2={left + 124} y2="12" className="ra-curve is-half" /><text x={left + 130} y="16" className="ra-t13">ε = {epsilon / 2}</text>
    {Array.from({ length: decades + 1 }, (_, power) => <g key={power}>
      <line x1={left} y1={top + power * decade} x2={right} y2={top + power * decade} className="ra-grid" />
      <text x={left - 6} y={top + power * decade + 4} className="ra-t13 ra-end ra-dim">{power === 0 ? '1' : (10 ** -power).toFixed(power)}</text>
    </g>)}
    <line x1={left} y1={top} x2={left} y2={bottom} className="ra-axis" />
    <line x1={left} y1={bottom} x2={right} y2={bottom} className="ra-axis" />
    <line x1={left} y1={dy} x2={right} y2={dy} className="ra-delta" />
    <text x={(x(full) + x(half)) / 2} y={dy + 16} className="ra-t13 ra-mid">δ = {delta}</text>
    <path d={curve(epsilon)} className="ra-curve" />
    <path d={curve(epsilon / 2)} className="ra-curve is-half" />
    {[[full, ''], [half, 'is-half']].map(([s, kind]) => <g key={kind || 'full'}>
      <line x1={x(s)} y1={dy} x2={x(s)} y2={bottom} className={`ra-drop ${kind || 'is-full'}`} />
      <circle cx={x(s)} cy={dy} r="4.5" className={`ra-dot ${kind}`} />
      <text x={x(s)} y={bottom + 16} className={`ra-t13 ra-mid ra-strong ${kind ? 'ra-blue' : 'ra-amber'}`}>{sLabel(s)}</text>
    </g>)}
    <text x={left} y={bottom + 16} className="ra-t13 ra-mid ra-dim">0</text>
    <text x={right} y={bottom + 34} className="ra-t13 ra-end ra-dim">samples s</text>
  </svg>;
}

export function SampleBudgetLab() {
  const [epsilon, setEpsilon] = useState(0.1);
  const [delta, setDelta] = useState(0.05);
  const budget = sampleBudget(epsilon, delta);
  const halfBudget = sampleBudget(epsilon / 2, delta);
  return <section className="random-lab" data-lab="sample-budget" aria-label="What does halving the error tolerance cost?">
    <BudgetDrawing epsilon={epsilon} delta={delta} full={budget} half={halfBudget} />
    <div className="random-controls"><label>Absolute tolerance ε<select value={epsilon} onChange={event => setEpsilon(Number(event.target.value))}>{[0.2, 0.1, 0.05, 0.02].map(value => <option key={value}>{value}</option>)}</select></label><label>Failure budget δ<select value={delta} onChange={event => setDelta(Number(event.target.value))}>{[0.1, 0.05, 0.01, 0.001].map(value => <option key={value}>{value}</option>)}</select></label></div>
    <p data-result="budget" aria-live="polite">Sufficient budget for ε = {epsilon}: {budget} samples; for ε = {epsilon / 2}: {halfBudget}. At {budget} samples the bound on the failure probability is {percent(Math.min(1, 2 * Math.exp(-2 * budget * epsilon ** 2)))}.</p>
    <p className="lesson-note">An analytic upper bound, not an observed frequency or a minimum necessary count. Correlated duplicates do not create independent observations, and stopping when the estimate looks good is a different procedure.</p>
  </section>;
}
