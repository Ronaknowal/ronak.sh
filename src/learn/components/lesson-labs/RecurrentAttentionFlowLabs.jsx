import { useEffect, useMemo, useState } from 'react';
import useLessonViewport from './useLessonViewport.js';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber } from './LessonFlow.jsx';
import { initialKeys, initialValues, memoryRead, cancellationRead, localAttention,
  copyDistribution, encodeAttention, traceAttention, attentionTokens } from '../../data/recurrent-attention-models.js';
import { AttentionTable, AttentionQueryPlane, AttentionDotDrawing, AttentionSoftmaxDrawing,
  AttentionValueDrawing, AttentionMaskDrawing, AttentionGradientDrawing, AttentionQueryStepDrawing,
  AttentionCancellationDrawing, AttentionWindowDrawing, AttentionWindowScoreDrawing, AttentionCopyDrawing,
  AttentionMonotonicDrawing, AttentionTemperatureDrawing, AttentionHeatmap, AttentionCoordinateDrawing,
  AttentionPaddingDrawing } from './RecurrentAttentionDrawings.jsx';
import './recurrent-attention-flow.css';
import { temperatureRead } from '../../data/recurrent-attention-flow-models.js';

// Every lab owns its state: a control changes only its own drawing, sentence and table.
const names = ['A', 'B', 'C'];
const worked = memoryRead([1, 0]);
const clean = (value, digits = 6) => flowNumber(Math.abs(value) < .5 * 10 ** -digits ? 0 : value, digits);
const vectorText = (vector, digits) => `(${vector.map(value => clean(value, digits)).join(', ')})`;
const replaceAt = (list, index, value) => list.map((old, position) => position === index ? value : old);

function Reset({ name, onClick }) {
  return <div className="attention-flow-actions"><button type="button" aria-label={name} onClick={onClick}>Reset</button></div>;
}
function Toggle({ children, ...input }) {
  return <label className="attention-flow-toggle"><input type="checkbox" {...input} /><span>{children}</span></label>;
}

/* ------------------------------------------------------------------ section 2 */

export function AttentionQueryLab() {
  const [query, setQuery] = useState([1, 0]);
  const { scores } = memoryRead(query);
  return <FlowLab id="attention-query" label="Change the two-coordinate query">
    <AttentionQueryPlane query={query} />
    <FlowControls>{query.map((value, axis) => <FlowSlider key={axis} name={`Query coordinate ${axis + 1}`}
      value={value} min={-2} max={2} step={.05} onChange={next => setQuery(current => replaceAt(current, axis, next))} />)}
      <Reset name="Reset the query" onClick={() => setQuery([1, 0])} /></FlowControls>
    <FlowReadout>Query {vectorText(query)} scores A, B and C as {vectorText(scores)}.</FlowReadout>
  </FlowLab>;
}

export function AttentionKeyLab() {
  const [keys, setKeys] = useState(initialKeys);
  const [selected, setSelected] = useState(1);
  const { scores } = memoryRead([1, 0], keys);
  return <FlowLab id="attention-keys" label="Change one key without changing its returned value">
    <AttentionDotDrawing fit keys={keys} />
    <FlowControls><FlowChoice label="Key to change" value={selected} onChange={setSelected}
      options={names.map((name, index) => [index, name])} />
      {keys[selected].map((value, axis) => <FlowSlider key={axis} name={`Key ${names[selected]} coordinate ${axis + 1}`}
        value={value} min={-2} max={2} step={.05} onChange={next => setKeys(current => replaceAt(current, selected, replaceAt(current[selected], axis, next)))} />)}
      <Reset name="Reset the keys" onClick={() => { setKeys(initialKeys); setSelected(1); }} /></FlowControls>
    <FlowReadout>Key {names[selected]} is {vectorText(keys[selected])}; the three scores are {vectorText(scores)}. No returned value changed.</FlowReadout>
  </FlowLab>;
}

export function AttentionSharesFigure() {
  return <AttentionSoftmaxDrawing />;
}

export function AttentionValueLab() {
  const [values, setValues] = useState(initialValues);
  const [selected, setSelected] = useState(1);
  const shares = worked.attention, { context } = memoryRead([1, 0], initialKeys, values);
  return <FlowLab id="attention-values" label="Change what a selected memory returns">
    <AttentionValueDrawing fit values={values} attention={shares} />
    <FlowControls><FlowChoice label="Value to change" value={selected} onChange={setSelected} options={names.map((name, index) => [index, name])} />
      {values[selected].map((value, axis) => <FlowSlider key={axis} name={`Value ${names[selected]} coordinate ${axis + 1}`}
        value={value} min={-3} max={3} step={.05} onChange={next => setValues(current => replaceAt(current, selected, replaceAt(current[selected], axis, next)))} />)}
      <Reset name="Reset the values" onClick={() => { setValues(initialValues); setSelected(1); }} /></FlowControls>
    <FlowReadout>The returned context is c = <strong>{vectorText(context)}</strong>. The share of {names[selected]} stays {clean(shares[selected])}.</FlowReadout>
    <AttentionTable cards={22} caption="The same share multiplies both coordinates of its value" headers={['Memory', 'Value', 'Share', 'Contribution']}
      rows={values.map((row, index) => [names[index], vectorText(row), clean(shares[index], 4), vectorText(row.map(value => value * shares[index]), 4)])} />
  </FlowLab>;
}

/* ------------------------------------------------------------------ section 3 */

export function AttentionCancellationFlow() {
  const [query, setQuery] = useState(1);
  const results = [false, true].flatMap(nonlinear => [0, query].map(value => {
    const { scores, attention } = cancellationRead(value, nonlinear);
    return { rule: nonlinear ? 'Bent' : 'Straight', query: value, scores, shares: attention };
  }));
  const [, linear, , bent] = results;
  return <FlowLab id="attention-query-cancellation" label="Compare a query-independent scorer with a nonlinear scorer">
    <AttentionCancellationDrawing rows={results} />
    <FlowControls><FlowSlider name="Second question q" min={-2} max={2} step={.05} value={query} onChange={setQuery} /></FlowControls>
    <FlowReadout>At q = {clean(query)} the straight rule gives shares {vectorText(linear.shares, 4)}, the same as at q = 0. The bent rule gives {vectorText(bent.shares, 4)}.</FlowReadout>
    <AttentionTable cards={30} caption="Scores and shares for the second question" headers={['Key', 'Straight score', 'Straight share', 'Bent score', 'Bent share']}
      rows={[-.7, .1, 1.3].map((key, index) => [clean(key), clean(linear.scores[index], 4), clean(linear.shares[index], 4), clean(bent.scores[index], 4), clean(bent.shares[index], 4)])} />
  </FlowLab>;
}

/* ------------------------------------------------------------------ section 4 */

export function AttentionMaskLab() {
  const [admitted, setAdmitted] = useState(false);
  return <FlowLab id="attention-storage-mask" label="Exclude padding before normalization">
    <AttentionMaskDrawing admitted={admitted} />
    <FlowControls><Toggle checked={admitted} onChange={event => setAdmitted(event.target.checked)}>Let PAD compete</Toggle></FlowControls>
    <FlowReadout>The real values stay 2 and 4. {admitted ? 'PAD takes one third of the mass, so the read falls from 3 to 2.' : 'PAD gets no mass; the read is 3.'}</FlowReadout>
  </FlowLab>;
}

export function AttentionValidityLab() {
  const [valid, setValid] = useState([true, true, true]);
  const result = memoryRead([1, 0], initialKeys, initialValues, valid);
  const excluded = names.filter((_, index) => !valid[index]);
  return <FlowLab id="attention-valid-memories" label="Mask one of the three memories">
    <AttentionSoftmaxDrawing fit={90} scores={result.scores} valid={valid} />
    <FlowControls>{names.map((name, index) => <Toggle key={name} checked={valid[index]} disabled={valid[index] && excluded.length === 2}
      onChange={event => { const next = event.target.checked; setValid(current => replaceAt(current, index, next)); }}>Allow {name}</Toggle>)}</FlowControls>
    <FlowReadout>The allowed memories return <strong>{vectorText(result.context)}</strong>. {excluded.length ? `${excluded.join(' and ')} contributes nothing.` : 'Nothing is excluded.'}</FlowReadout>
    <AttentionValueDrawing fit attention={result.attention} title="The same masked read as vectors" />
  </FlowLab>;
}

/* ------------------------------------------------------------------ section 5 */

export function AttentionLearningFigure() {
  return <AttentionGradientDrawing result={worked} />;
}

export function AttentionQueryStepLab() {
  const [rate, setRate] = useState(.6);
  const result = memoryRead([1, 0], initialKeys, initialValues, [true, true, true], rate);
  return <FlowLab id="attention-query-update" label="Take one differentiable query update">
    <AttentionQueryStepDrawing query={[1, 0]} keys={initialKeys} next={result.nextQuery} loss={result.loss} nextLoss={result.nextLoss} />
    <FlowControls><FlowSlider name="Query learning rate" value={rate} min={0} max={2} step={.01} onChange={setRate} /></FlowControls>
    <FlowReadout>One step moves q to {vectorText(result.nextQuery)}. The whole read, recomputed, changes the loss from {clean(result.loss)} to <strong>{clean(result.nextLoss)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ section 8 */

export function AttentionWindowFlow() {
  const [center, setCenter] = useState(3), [radius, setRadius] = useState(2), [renormalize, setRenormalize] = useState(false);
  const result = localAttention(center, radius, renormalize);
  return <FlowLab id="attention-window" label="Change local donor eligibility and distance">
    <AttentionWindowDrawing result={result} center={center} radius={radius} renormalize={renormalize} />
    <FlowControls><FlowSlider name="Window center" value={center} min={1} max={5} step={.05} onChange={setCenter} />
      <FlowSlider name="Window radius" value={radius} min={1} max={3} step={.05} onChange={setRadius} />
      <Toggle checked={renormalize} onChange={event => setRenormalize(event.target.checked)}>Normalize the product again</Toggle>
      <Reset name="Reset the window" onClick={() => { setCenter(3); setRadius(2); setRenormalize(false); }} /></FlowControls>
    <FlowReadout>The final weights sum to {clean(result.sum)} and the read is <strong>{clean(result.context)}</strong>.</FlowReadout>
  </FlowLab>;
}

const startingScores = [0, .5, 1, -.5, 2];
export function AttentionWindowScoreFlow() {
  const [scores, setScores] = useState(startingScores), [selected, setSelected] = useState(4);
  const result = localAttention(3, 1, false, scores);
  return <FlowLab id="attention-window-score" label="Edit one local score">
    <AttentionWindowScoreDrawing result={result} scores={scores} selected={selected} />
    <FlowControls><FlowSlider name="Source position" value={selected + 1} min={1} max={5} step={1} onChange={value => setSelected(value - 1)} />
      <FlowSlider name={`Score at position ${selected + 1}`} value={scores[selected]} min={-3} max={3} step={.05}
        onChange={value => setScores(current => replaceAt(current, selected, value))} />
      <Reset name="Reset the scores" onClick={() => { setScores(startingScores); setSelected(4); }} /></FlowControls>
    <FlowReadout>Position {selected + 1} is {result.valid[selected] ? 'inside the window' : 'outside the window, so its score changes nothing'}. The read is <strong>{clean(result.context)}</strong>.</FlowReadout>
    <AttentionTable cards={30} caption="Window, share and distance are separate steps" headers={['Position', 'Score', 'In window', 'Share', 'Distance factor', 'Final weight']}
      rows={result.positions.map((position, index) => [position, clean(scores[index]), result.valid[index] ? 'yes' : 'no', clean(result.base[index], 4), clean(result.gaussian[index], 4), clean(result.weights[index], 4)])} />
  </FlowLab>;
}

export function AttentionCopyFlowLab() {
  const [generate, setGenerate] = useState(.4);
  const output = copyDistribution(['Ada', 'met', 'Ada'], [.2, .3, .5], { Ada: .1, met: .6, left: .3 }, generate);
  return <FlowLab id="attention-copy" label="Mix vocabulary generation with grouped source copying">
    <AttentionCopyDrawing output={output} pGenerate={generate} />
    <FlowControls><FlowSlider name="Vocabulary-route probability" value={generate} min={0} max={1} step={.01} onChange={setGenerate} /></FlowControls>
    <FlowReadout>The mixture gives {output.map(item => `${item.word} ${clean(item.probability, 4)}`).join(', ')}. Both Ada positions add to the same word.</FlowReadout>
  </FlowLab>;
}

export function AttentionMonotonicFlow() {
  const [probability, setProbability] = useState(.5);
  return <FlowLab id="attention-monotonic" label="Follow choose-or-continue probability mass">
    <AttentionMonotonicDrawing probabilities={[probability, probability, probability]} />
    <FlowControls><FlowSlider name="Choose probability p" value={probability} min={0} max={1} step={.05} onChange={setProbability} /></FlowControls>
    <FlowReadout>Positions 0, 1 and 2 are chosen with mass {vectorText([probability, (1 - probability) * probability, (1 - probability) ** 2 * probability])}. The remaining {clean((1 - probability) ** 3)} chooses nothing.</FlowReadout>
  </FlowLab>;
}

export function AttentionTemperatureFlow() {
  const [temperature, setTemperature] = useState(1);
  const result = temperatureRead(temperature);
  return <FlowLab id="attention-temperature" label="Change competition sharpness with positive temperature"
    note="Bar height is the share on a 0 to 1 scale. Both scores are divided by the same temperature before softmax.">
    <AttentionTemperatureDrawing result={result} />
    <FlowControls><FlowSlider name="Scoring temperature" value={temperature} min={.25} max={4} step={.05} onChange={setTemperature} /></FlowControls>
    <FlowReadout>Temperature {clean(temperature)} returns <strong>{clean(result.context, 4)}</strong> from the values 2 and 10.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ section 7: saved trained models */

const modelRequests = new Map();
function loadModel(kind) {
  if (!modelRequests.has(kind)) {
    const request = fetch(`/learn-code/attention-mechanism-bahdanau-luong/${kind}-seed-one.json`)
      .then(response => { if (!response.ok) throw new Error(`The model could not be loaded (${response.status}).`); return response.json(); })
      .catch(error => { modelRequests.delete(kind); throw error; });
    modelRequests.set(kind, request);
  }
  return modelRequests.get(kind);
}

function useFittedModel(kind) {
  const [sentinel, ready] = useLessonViewport();
  const [resource, setResource] = useState({ kind: '', weights: null, error: '' }), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!ready) return undefined;
    let current = true;
    setResource({ kind, weights: null, error: '' });
    loadModel(kind).then(data => { if (current) setResource({ kind, weights: data.weights, error: '' }); })
      .catch(error => { if (current) setResource({ kind, weights: null, error: error.message }); });
    return () => { current = false; };
  }, [kind, ready, attempt]);
  const weights = resource.kind === kind ? resource.weights : null;
  const status = <div ref={sentinel} data-attention-model={weights ? 'ready' : 'waiting'}>
    {resource.error ? <div className="attention-flow-actions"><p role="alert">{resource.error}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>Retry</button></div>
      : !weights && <p role="status">Loading the trained model…</p>}
  </div>;
  return { weights, status };
}

const tokenName = id => ({ 0: 'PAD', 1: 'BOS', 2: 'EOS', 3: 'past', 4: 'part.', 5: '3rd' })[id] ?? attentionTokens[id];
const kinds = [['additive', 'additive'], ['general', 'general']];
const features = [['past', 'past'], ['participle', '-ing form'], ['third_person', '-s form']];

// The calculation keeps the last complete spelling while a shorter or longer one is being typed.
function WordField({ name, value, onChange, min = 3 }) {
  const [draft, setDraft] = useState(null);
  return <label className="attention-flow-field"><span>{name}</span><input value={draft ?? value} maxLength={8} autoCapitalize="none" spellCheck={false}
    aria-invalid={draft !== null} onBlur={() => setDraft(null)} onChange={event => {
      const text = event.target.value.toLowerCase();
      if (/^[a-z]*$/.test(text) && text.length >= min) { setDraft(null); onChange(text); } else setDraft(text);
    }} />{draft !== null && <small role="status">Use {min ? `${min}–8` : 'up to 8'} letters a–z. The lab keeps using “{value || 'no prefix'}”.</small>}</label>;
}

function useTrace(weights, kind, { lemma = 'cash', feature = 'past', ...options } = {}) {
  const { prefix = '', cap = 16, padding = 0, admitted } = options;
  const allowed = admitted?.join();
  return useMemo(() => weights ? traceAttention(weights, kind, encodeAttention(weights, lemma, feature),
    { prefix, cap, padding, admitted: allowed ? allowed.split(',').map(value => value === 'true') : [] }) : null,
  [weights, kind, lemma, feature, prefix, cap, padding, allowed]);
}

function TokenStrips({ trace, prefix = '' }) {
  return <figure data-figure="attention-fitted-token-path">
    <p className="attention-flow-strip-label">Source, one encoder input per position</p>
    <ol className="attention-flow-token-strip is-input">{trace.sourceIds.map((id, index) => <li key={index}>
      <span>{tokenName(id)}</span><small>{index}</small></li>)}</ol>
    <p className="attention-flow-strip-label">Output, one token per writing step</p>
    <ol className="attention-flow-token-strip">{trace.rows.map((row, index) => <li key={index} className={index < prefix.length ? 'is-selected' : ''}>
      <span>{tokenName(row.emittedToken)}</span><small>{index + 1}</small></li>)}</ol>
  </figure>;
}
const ending = trace => trace.ended ? 'The model emitted EOS.' : 'The cap stopped it before EOS.';

export function AttentionFittedSourceLab() {
  const [lemma, setLemma] = useState('cash'), [feature, setFeature] = useState('past'), [kind, setKind] = useState('additive');
  const { weights, status } = useFittedModel(kind);
  const trace = useTrace(weights, kind, { lemma, feature });
  return <FlowLab id="attention-fitted-source" label="Change the spelling, the requested form or the trained model">
    {status}{trace && <TokenStrips trace={trace} />}
    <FlowControls><WordField name="Source spelling" value={lemma} onChange={setLemma} />
      <Reset name="Reset the source" onClick={() => { setLemma('cash'); setFeature('past'); setKind('additive'); }} />
      <FlowChoice label="Requested form" value={feature} onChange={setFeature} options={features} />
      <FlowChoice label="Trained model" value={kind} onChange={setKind} options={kinds} /></FlowControls>
    <FlowReadout>{trace ? <>The model writes <strong>“{trace.prediction}”</strong>. {ending(trace)} Its least certain choice had probability {clean(Math.min(...trace.rows.map(row => row.probabilities[row.emittedToken])), 4)}.</> : 'Waiting for the model.'}</FlowReadout>
  </FlowLab>;
}

export function AttentionFittedTraceLab() {
  const [lemma, setLemma] = useState('paint'), [kind, setKind] = useState('additive'), [chosen, setStep] = useState(0);
  const { weights, status } = useFittedModel(kind);
  const trace = useTrace(weights, kind, { lemma }), reference = useTrace(weights, kind);
  const step = trace ? Math.min(chosen, trace.rows.length - 1) : 0, row = trace?.rows[step], other = reference?.rows[step];
  return <FlowLab id="attention-fitted-trace" label="Read the source shares at each writing step">
    {status}{trace && <figure data-figure="attention-fitted-read"><AttentionHeatmap fit={90} selected={step}
      label={`Source shares for ${lemma}; output step ${step + 1} is outlined.`} columns={trace.sourceIds.map(tokenName)}
      rows={trace.rows.map((item, index) => ({ label: `${index + 1} ${tokenName(item.emittedToken)}`, attention: item.attention }))} /></figure>}
    <FlowControls><FlowSlider name="Output step" value={step + 1} min={1} max={trace?.rows.length || 1} step={1} onChange={value => setStep(value - 1)} />
      <WordField name="Source spelling" value={lemma} onChange={setLemma} />
      <FlowChoice label="Trained model" value={kind} onChange={next => { setKind(next); setStep(0); }} options={kinds} />
      <Reset name="Reset the read" onClick={() => { setLemma('paint'); setKind('additive'); setStep(0); }} /></FlowControls>
    <FlowReadout>{row ? <>Step {step + 1} follows {tokenName(row.previous)} and emits <strong>{tokenName(row.emittedToken)}</strong>.</> : 'Waiting for the model.'}</FlowReadout>
    {row && <AttentionTable limit={6} cards={22} caption={`Output probabilities at step ${step + 1}, most likely first, beside the same step for cash`}
      headers={['Output', 'This word', 'cash', 'Difference']}
      rows={attentionTokens.map((_, index) => index).sort((a, b) => row.probabilities[b] - row.probabilities[a])
        .map(index => [tokenName(index), clean(row.probabilities[index], 4), other ? clean(other.probabilities[index], 4) : 'ended', other ? clean(row.probabilities[index] - other.probabilities[index], 4) : '—'])} />}
  </FlowLab>;
}

export function AttentionFittedCoordinateLab() {
  const [chosen, setStep] = useState(0), [coordinate, setCoordinate] = useState(0);
  const { weights, status } = useFittedModel('additive');
  const trace = useTrace(weights, 'additive');
  const step = trace ? Math.min(chosen, trace.rows.length - 1) : 0, row = trace?.rows[step];
  return <FlowLab id="attention-fitted-coordinates" label="Follow one coordinate from the source memories into the context">
    {status}{row && <figure data-figure="attention-fitted-coordinates"><AttentionCoordinateDrawing coordinate={coordinate}
      vectors={[['query', row.query], ['context', row.context], ['new state', row.state]]} /></figure>}
    <FlowControls><FlowSlider name="Coordinate" value={coordinate} min={0} max={63} step={1} onChange={setCoordinate} />
      <FlowSlider name="Output step" value={step + 1} min={1} max={trace?.rows.length || 1} step={1} onChange={value => setStep(value - 1)} /></FlowControls>
    <FlowReadout>{row ? <>Context coordinate {coordinate} is <strong>{clean(row.context[coordinate])}</strong>, the sum of the contributions below.</> : 'Waiting for the model.'}</FlowReadout>
    {row && <AttentionTable cards={30} caption={`Where context coordinate ${coordinate} comes from at step ${step + 1}`} headers={['Position', 'Score', 'Share', 'Memory', 'Contribution']}
      rows={trace.sourceIds.map((id, index) => [`${index} ${tokenName(id)}`, clean(row.scores[index], 4), clean(row.attention[index], 4), clean(trace.memory[index][coordinate], 4), clean(row.attention[index] * trace.memory[index][coordinate], 4)])} />}
  </FlowLab>;
}

export function AttentionFittedPrefixLab() {
  const [prefix, setPrefix] = useState('b');
  const { weights, status } = useFittedModel('additive');
  const trace = useTrace(weights, 'additive', { prefix });
  return <FlowLab id="attention-fitted-prefix" label="Force the first letters of the output">
    {status}{trace && <TokenStrips trace={trace} prefix={prefix} />}
    <FlowControls><WordField name="Forced first letters" value={prefix} onChange={setPrefix} min={0} /></FlowControls>
    <FlowReadout>{trace ? <>{prefix ? `After the forced “${prefix}”, the` : 'With nothing forced, the'} output is <strong>“{trace.prediction}”</strong>. {ending(trace)}</> : 'Waiting for the model.'}</FlowReadout>
  </FlowLab>;
}

export function AttentionFittedCapLab() {
  const [cap, setCap] = useState(16);
  const { weights, status } = useFittedModel('additive');
  const trace = useTrace(weights, 'additive', { cap });
  return <FlowLab id="attention-fitted-cap" label="Limit the number of emitted tokens">
    {status}{trace && <TokenStrips trace={trace} />}
    <FlowControls><FlowSlider name="Most tokens allowed, EOS included" value={cap} min={1} max={16} step={1} onChange={setCap} /></FlowControls>
    <FlowReadout>{trace ? <>The output is <strong>“{trace.prediction}”</strong>. {ending(trace)}</> : 'Waiting for the model.'}</FlowReadout>
  </FlowLab>;
}

export function AttentionFittedPaddingLab() {
  const [padding, setPadding] = useState(2), [admitted, setAdmitted] = useState([true, false]), [chosen, setStep] = useState(4);
  const { weights, status } = useFittedModel('additive');
  const trace = useTrace(weights, 'additive', { padding, admitted }), masked = useTrace(weights, 'additive', { padding });
  const step = trace ? Math.min(chosen, trace.rows.length - 1) : 0, row = trace?.rows[step], correct = masked?.rows[step];
  const padMass = row ? row.attention.slice(trace.sourceIds.length - padding).reduce((sum, value) => sum + value, 0) * (padding ? 1 : 0) : 0;
  return <FlowLab id="attention-fitted-padding" label="Let zero-valued storage compete in the trained model">
    {status}{row && <figure data-figure="attention-fitted-padding-shares">
      <AttentionPaddingDrawing tokens={trace.sourceIds.map(tokenName)} masked={correct?.attention} current={row.attention} /></figure>}
    <FlowControls><FlowSlider name="PAD slots" value={padding} min={0} max={2} step={1} onChange={setPadding} />
      <FlowSlider name="Output step" value={step + 1} min={1} max={trace?.rows.length || 1} step={1} onChange={value => setStep(value - 1)} />
      {admitted.map((value, index) => <Toggle key={index} checked={value && index < padding} disabled={index >= padding}
        onChange={event => { const next = event.target.checked; setAdmitted(current => replaceAt(current, index, next)); }}>Let PAD {index + 1} compete</Toggle>)}</FlowControls>
    <FlowReadout>{row ? <>PAD takes share <strong>{clean(padMass, 4)}</strong> at step {step + 1}. {correct ? <>The largest change in an output probability is {clean(Math.max(...row.probabilities.map((value, index) => Math.abs(value - correct.probabilities[index]))), 4)}. </> : 'The correctly masked model had already stopped. '}The written word is “{trace.prediction}”.</> : 'Waiting for the model.'}</FlowReadout>
  </FlowLab>;
}
