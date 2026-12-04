import React, { useId, useRef, useState } from 'react';
import { Cells, Matrix, Plot, Table, fmt, ink } from './PreparationDrawing.jsx';
import { points, donorFixture, donors, targetFixture, sensitivity, completionTables, conditionalTrace, category, ruler, applyRuler } from '../../data/preparation-models.js';
import { saved, observations } from '../../data/preparation-saved-data.js';
import { DistanceView, RulerLines, RulerView, CategoryView, DonorDistances, DonorEstimate, donorRows, donorHeaders, FittedStateDrawing, RealPreparationView } from './PreparationCoreFigures.jsx';
import { PowerView, QuantileView, CycleView, SmoothingView, CrossFitView, HashView, ConditionalView, SavedConditionalView, PoolView } from './PreparationDeeperFigures.jsx';

/* Every lab reads: drawing, then its few controls (with Reset), then one live
 * result sentence, then any supporting table. */

function Select({ label, value, onChange, options }) {
  const id = useId();
  return <label className="prep-control" htmlFor={id}>{label}<select id={id} value={value} onChange={event => onChange(event.target.value)}>{options.map(option => {
    const row = Array.isArray(option) ? option : [option, option];
    return <option key={row[0]} value={row[0]}>{row[1]}</option>;
  })}</select></label>;
}

function Slider({ label, value, onChange, min, max, step = 1, format = fmt }) {
  const id = useId();
  return <label className="prep-control" htmlFor={id}><span>{label}: <strong>{format(Number(value))}</strong></span><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(event.target.value)} /></label>;
}

function Field({ label, value, onChange, error, numeric = true }) {
  const id = useId(), errorId = `${id}-error`;
  return <label className="prep-control" htmlFor={id}>{label}<input id={id} type="text" inputMode={numeric ? 'decimal' : undefined} value={value} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={event => onChange(event.target.value)} />{error ? <span id={errorId} className="prep-error">{error}</span> : null}</label>;
}

function parseDraft(value, minimum, maximum, nullable = false, integer = false) {
  const text = String(value).trim().replace('−', '-');
  if (text === '' && nullable) return null;
  if (text === '') throw Error('Enter a number; a blank is not zero here.');
  const result = Number(text);
  if (!Number.isFinite(result) || result < minimum || result > maximum || (integer && !Number.isInteger(result))) throw Error(`Enter ${integer ? 'a whole number' : 'a number'} from ${fmt(minimum)} to ${fmt(maximum)}.`);
  return result;
}
const draftError = (value, minimum, maximum, nullable, integer) => { try { parseDraft(value, minimum, maximum, nullable, integer); return ''; } catch (error) { return error.message; } };

function Controls({ onReset, children }) {
  return <div className="prep-controls">{children}<button type="button" onClick={onReset}>Reset</button></div>;
}

class ModelBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() { return this.state.error ? <><p role="status" className="prep-error">These inputs are refused: {this.state.error.message}</p>{this.props.onReset ? <div className="prep-controls"><button type="button" onClick={this.props.onReset}>Reset</button></div> : null}</> : this.props.children; }
}
function Safe({ identity, children }) { return <ModelBoundary key={identity}>{children}</ModelBoundary>; }
function attempt(calculate) { try { return { value: calculate() }; } catch (error) { return { error: error.message }; } }
const Refused = ({ message }) => <p role="status" className="prep-error">No result for this draft: {message}</p>;

function Divisors({ onReset }) {
  const [bill, setBill] = useState('1'), [mass, setMass] = useState('100');
  const divisors = [Number(bill), Number(mass)];
  return <>
    <DistanceView divisors={divisors} part="drawing" />
    <Controls onReset={onReset}>
      <Slider label="Bill divisor a (mm)" min={.1} max={10} step={.1} value={bill} onChange={setBill} />
      <Slider label="Mass divisor b (g)" min={1} max={500} step={1} value={mass} onChange={setMass} />
    </Controls>
    <DistanceView divisors={divisors} part="summary" />
    <DistanceView divisors={divisors} part="details" />
  </>;
}

function PointEdit({ onReset }) {
  const [selected, setSelected] = useState('A');
  const [values, setValues] = useState(Object.fromEntries(Object.entries(points).map(([key, row]) => [key, row.map(String)])));
  const data = Object.fromEntries(Object.entries(values).map(([key, row]) => [key, row.map(Number)]));
  const update = (j, value) => setValues(old => ({ ...old, [selected]: old[selected].map((entry, i) => i === j ? value : entry) }));
  return <>
    <DistanceView data={data} part="drawing" />
    <Controls onReset={onReset}>
      <Select label="Case to move" value={selected} onChange={setSelected} options={['Q', 'A', 'B']} />
      <Slider label={`${selected} bill (mm)`} min={30} max={50} step={.5} value={values[selected][0]} onChange={value => update(0, value)} />
      <Slider label={`${selected} mass (g)`} min={3500} max={4500} step={1} value={values[selected][1]} onChange={value => update(1, value)} />
    </Controls>
    <DistanceView data={data} part="summary" />
    <DistanceView data={data} part="details" />
  </>;
}

function RulerEdit({ onReset }) {
  const [last, setLast] = useState('100'), [query, setQuery] = useState('150'), [kind, setKind] = useState('robust');
  const training = [1, 2, 3, 4, Number(last)];
  return <>
    <RulerLines training={training} query={Number(query)} selected={kind} />
    <Controls onReset={onReset}>
      <Slider label="Last training value" min={0} max={1000} step={1} value={last} onChange={setLast} />
      <Select label="Fitted ruler" value={kind} onChange={setKind} options={[['standard', 'standard'], ['minmax', 'min–max'], ['robust', 'robust'], ['maxabs', 'max-absolute']]} />
      <Slider label="Later query" min={0} max={1500} step={1} value={query} onChange={setQuery} />
    </Controls>
    <RulerSummary training={training} query={Number(query)} kind={kind} />
    <RulerView training={training} query={Number(query)} selected={kind} />
  </>;
}
function RulerSummary({ training, query, kind }) {
  const view = attempt(() => { const fit = ruler(training, kind); return { fit, out: applyRuler(fit, query) }; });
  if (view.error) return <Refused message={view.error} />;
  return <p className="prep-live" role="status">Saved centre {fmt(view.value.fit.center)} and divisor {fmt(view.value.fit.scale)}; the later query {fmt(query)} becomes {fmt(view.value.out)}.</p>;
}

function CategoryEdit({ onReset }) {
  const [query, setQuery] = useState('new'), [policy, setPolicy] = useState('infrequent'), [minimum, setMinimum] = useState('2');
  const label = query.trim() === '' || query === 'None' ? null : query;
  const view = attempt(() => category(label, Number(minimum), policy));
  return <>
    {view.error ? <Refused message={view.error} /> : <CategoryView query={label} minimum={Number(minimum)} policy={policy} part="drawing" />}
    <Controls onReset={onReset}>
      <Field label="Query label (None or blank = missing)" numeric={false} value={query} onChange={setQuery} />
      <Select label="Policy for an unknown label" value={policy} onChange={setPolicy} options={[['infrequent', 'rare bucket'], ['zero', 'all zeros'], ['error', 'refuse']]} />
      <Slider label="Minimum training count" min={1} max={5} step={1} value={minimum} onChange={setMinimum} />
    </Controls>
    {view.error ? null : <CategoryView query={label} minimum={Number(minimum)} policy={policy} part="summary" />}
    <CategoryView query={label} minimum={Number(minimum)} policy={policy} part="details" />
  </>;
}

const donorLabels = ['Q', 'D1', 'D2', 'D3'];
const donorColumnNames = ['a', 'b', 'target c'];
function DonorEdit({ onReset }) {
  const [drafts, setDrafts] = useState(donorFixture.map(row => row.map(value => value === null ? '' : String(value))));
  const [selected, setSelected] = useState('1,2'), [count, setCount] = useState('2');
  const [i, j] = selected.split(',').map(Number);
  const options = drafts.flatMap((row, r) => row.map((_value, c) => [`${r},${c}`, `${donorLabels[r]} ${donorColumnNames[c]}`]).filter((_entry, c) => r !== 0 || c !== 2));
  const error = draftError(drafts[i][j], -1000, 1000, true);
  const view = attempt(() => donors(drafts.map(row => row.map(value => parseDraft(value, -1000, 1000, true))), Number(count)));
  const table = drafts.map(row => row.map(value => attempt(() => parseDraft(value, -1000, 1000, true)).value ?? null));
  return <>
    <Matrix label="Query Q and three donors; NA is a missing cell, the outlined row is Q" columns={donorColumnNames} rowLabels={donorLabels} values={table} highlightRows={[0]} />
    {view.error ? <Refused message={view.error} /> : <><DonorDistances state={view.value} /><DonorEstimate state={view.value} /></>}
    <Controls onReset={onReset}>
      <Select label="Cell to edit" value={selected} onChange={setSelected} options={options} />
      <Field label="Value (blank = missing)" value={drafts[i][j]} error={error} onChange={value => setDrafts(old => old.map((row, r) => r === i ? row.map((entry, c) => c === j ? value : entry) : row))} />
      <Slider label="Donors to use, k" min={1} max={3} step={1} value={count} onChange={setCount} />
    </Controls>
    {view.error ? null : <p className="prep-live" role="status">{view.value.fallback ? `No donor with a target shares a coordinate with Q, so c is filled with the mean of all observed targets, ${fmt(view.value.value)}.` : `Selected ${view.value.chosen.map(row => row.id).join(' and ')}; Q’s c is filled with ${fmt(view.value.value)}.`}</p>}
    {view.error ? null : <Table caption="Shared observed coordinates are found before checking who has the target" headers={donorHeaders} rows={donorRows(view.value)} />}
  </>;
}

function SmallQueryEdit({ onReset }) {
  const [drafts, setDrafts] = useState(['30', '', '9']);
  const errors = drafts.map(value => draftError(value, -1000, 1000, true));
  const view = attempt(() => drafts.map(value => parseDraft(value, -1000, 1000, true)));
  const lastValid = useRef([30, null, 9]);
  if (!view.error) lastValid.current = view.value;
  const set = j => value => setDrafts(old => old.map((entry, i) => i === j ? value : entry));
  return <>
    <FittedStateDrawing query={lastValid.current} label="a" />
    <Controls onReset={onReset}>
      {['n0', 'n1', 'n2'].map((name, j) => <Field key={name} label={`Later row ${name} (blank = missing)`} value={drafts[j]} error={errors[j]} onChange={set(j)} />)}
    </Controls>
    {view.error ? <p className="prep-error" role="status">This draft is not a number, so the drawing keeps the last valid row: {view.error}</p> : <p className="prep-live" role="status">Later row [{view.value.map(value => fmt(value)).join(', ')}], category a. The saved medians, means and divisors do not move.</p>}
  </>;
}

const realFields = [['bill_length_mm', 'bill length'], ['bill_depth_mm', 'bill depth'], ['flipper_length_mm', 'flipper length'], ['body_mass_g', 'body mass'], ['sex', 'sex']];
function RealQueryEdit({ onReset }) {
  const [source, setSource] = useState('309'), [feature, setFeature] = useState('body_mass_g'), [value, setValue] = useState('4100');
  const choose = (nextSource, nextFeature) => { setSource(nextSource); setFeature(nextFeature); setValue(observations[Number(nextSource)][nextFeature]?.toString() ?? ''); };
  const view = attempt(() => feature === 'sex' ? (value.trim() === '' || value === 'None' ? null : value.trim()) : parseDraft(value, 0, 100000, true));
  const error = feature === 'sex' ? '' : draftError(value, 0, 100000, true);
  return <>
    {view.error ? <Refused message={view.error} /> : <RealPreparationView source={Number(source)} feature={feature} altered={view.value} part="drawing" />}
    <Controls onReset={onReset}>
      <Select label="Held-out source row" value={source} onChange={next => choose(next, feature)} options={saved.scaled_inspection.test_source_rows.map(row => [String(row), `${row} · ${observations[row].species}`])} />
      <Select label="Field to change in the copy" value={feature} onChange={next => choose(source, next)} options={realFields} />
      {feature === 'sex' ? <Field label="Sex label (blank = missing)" numeric={false} value={value} onChange={setValue} /> : <Field label="New value (blank = missing)" value={value} error={error} onChange={setValue} />}
    </Controls>
    {view.error ? null : <p className="prep-live" role="status">The copy of row {source} is transformed with the saved medians, means, divisors and vocabulary; no model is refitted and no accuracy changes.</p>}
    {view.error ? null : <RealPreparationView source={Number(source)} feature={feature} altered={view.value} part="details" />}
  </>;
}

function PowerEdit({ onReset }) {
  const [method, setMethod] = useState('YJ'), [x, setX] = useState('-3'), [lambda, setLambda] = useState('2');
  const view = attempt(() => { const props = { method, x: Number(x), lambda: Number(lambda) }; if (method === 'BC' && props.x <= 0) throw Error('Box–Cox needs a positive input.'); return props; });
  return <>
    {view.error ? <Refused message={view.error} /> : <Safe identity={`${method}${x}${lambda}`}><PowerView {...view.value} part="drawing" /></Safe>}
    <Controls onReset={onReset}>
      <Select label="Family" value={method} onChange={setMethod} options={[['YJ', 'Yeo–Johnson'], ['BC', 'Box–Cox']]} />
      <Slider label="Input x" min={-10} max={30} step={.5} value={x} onChange={setX} />
      <Slider label="λ" min={-3} max={3} step={.05} value={lambda} onChange={setLambda} />
    </Controls>
    {view.error ? null : <Safe identity={`s${method}${x}${lambda}`}><PowerView {...view.value} part="summary" /></Safe>}
  </>;
}

function QuantileEdit({ onReset }) {
  const [x, setX] = useState('3'), [output, setOutput] = useState('uniform');
  return <>
    <QuantileView x={Number(x)} output={output} part="drawing" />
    <Controls onReset={onReset}>
      <Slider label="Later query" min={-10} max={1000} step={1} value={x} onChange={setX} />
      <Select label="Output" value={output} onChange={setOutput} options={[['uniform', 'uniform u'], ['normal', 'normal quantile']]} />
    </Controls>
    <QuantileView x={Number(x)} output={output} part="summary" />
    <QuantileView x={Number(x)} output={output} part="details" />
  </>;
}

function CycleEdit({ onReset }) {
  const [first, setFirst] = useState('350'), [second, setSecond] = useState('10');
  return <>
    <CycleView first={Number(first)} second={Number(second)} part="drawing" />
    <Controls onReset={onReset}>
      <Slider label="Angle A (degrees)" min={0} max={360} step={1} value={first} onChange={setFirst} />
      <Slider label="Angle B (degrees)" min={0} max={360} step={1} value={second} onChange={setSecond} />
    </Controls>
    <CycleView first={Number(first)} second={Number(second)} part="summary" />
  </>;
}

function SmoothingEdit({ onReset }) {
  const [support, setSupport] = useState('1'), [alpha, setAlpha] = useState('2');
  return <>
    <SmoothingView count={Number(support)} alpha={Number(alpha)} part="drawing" />
    <Controls onReset={onReset}>
      <Select label="Category support" value={support} onChange={setSupport} options={[['1', '1 positive'], ['100', '100 positives'], ['0', 'absent']]} />
      <Slider label="Smoothing α" min={0} max={50} step={1} value={alpha} onChange={setAlpha} />
    </Controls>
    <SmoothingView count={Number(support)} alpha={Number(alpha)} part="summary" />
    <SmoothingView count={Number(support)} alpha={Number(alpha)} part="details" />
  </>;
}

function TargetEdit({ onReset }) {
  const [targets, setTargets] = useState(targetFixture.targets.map(String));
  const [row, setRow] = useState('3'), [inspected, setInspected] = useState('0');
  const fixture = { ...targetFixture, targets: targets.map(Number) };
  return <>
    <CrossFitView fixture={fixture} selected={Number(inspected)} part="drawing" />
    <Controls onReset={onReset}>
      <Select label="Row whose target to set" value={row} onChange={setRow} options={['0', '1', '2', '3', '4', '5'].map(r => [r, `row ${r} (${targetFixture.categories[r]}, fold ${targetFixture.folds[r]})`])} />
      <Select label="Its target" value={targets[Number(row)]} onChange={value => setTargets(old => old.map((entry, i) => i === Number(row) ? value : entry))} options={[['0', '0'], ['1', '1']]} />
      <Select label="Row to inspect" value={inspected} onChange={setInspected} options={['0', '1', '2', '3', '4', '5'].map(r => [r, `row ${r}`])} />
    </Controls>
    <CrossFitView fixture={fixture} selected={Number(inspected)} part="summary" />
    <CrossFitView fixture={fixture} selected={Number(inspected)} part="details" />
  </>;
}

const hashTokens = ['apple', 'pear', 'banana'];
function HashEdit({ onReset }) {
  const [selected, setSelected] = useState('1'), [counts, setCounts] = useState(['3', '1', '2']), [mapping, setMapping] = useState(['0,1', '0,-1', '1,1']);
  const i = Number(selected);
  const props = { counts: counts.map(Number), buckets: mapping.map(value => Number(value.split(',')[0])), signs: mapping.map(value => Number(value.split(',')[1])) };
  return <>
    <HashView {...props} part="drawing" />
    <Controls onReset={onReset}>
      <Select label="Token" value={selected} onChange={setSelected} options={hashTokens.map((token, j) => [String(j), token])} />
      <Slider label={`${hashTokens[i]} count`} min={0} max={10} step={1} value={counts[i]} onChange={value => setCounts(old => old.map((entry, j) => j === i ? value : entry))} />
      <Select label="Its bucket and sign" value={mapping[i]} onChange={value => setMapping(old => old.map((entry, j) => j === i ? value : entry))} options={[['0,1', 'bucket 0, +'], ['0,-1', 'bucket 0, −'], ['1,1', 'bucket 1, +'], ['1,-1', 'bucket 1, −']]} />
    </Controls>
    <HashView {...props} part="summary" />
    <HashView {...props} part="details" />
  </>;
}

function IterativeEdit({ onReset }) {
  const [selected, setSelected] = useState('2,1'), [drafts, setDrafts] = useState({ '3,0': '', '2,1': '' }), [turn, setTurn] = useState('1');
  const view = attempt(() => ({ '3,0': parseDraft(drafts['3,0'], -20, 20, true), '2,1': parseDraft(drafts['2,1'], -20, 20, true) }));
  const state = view.error ? null : conditionalTrace(undefined, 1, view.value);
  return <>
    {state ? <ConditionalView state={state} turn={Number(turn)} initialOverrides={view.value} part="drawing" /> : <Refused message={view.error} />}
    <Controls onReset={onReset}>
      <Select label="Show turn" value={turn} onChange={setTurn} options={Array.from({ length: 7 }, (_, i) => [String(i), i ? `turn ${i} (${i % 2 ? 'fit a' : 'fit b'})` : 'starting values'])} />
      <Select label="Missing cell to start from" value={selected} onChange={setSelected} options={[['3,0', 'row 3, a'], ['2,1', 'row 2, b']]} />
      <Select label="Its starting value" value={drafts[selected]} onChange={value => setDrafts(old => ({ ...old, [selected]: value }))} options={[['', 'the median'], ...['-20', '-10', '-5', '0', '5', '10', '20'].map(v => [v, v.replace('-', '−')])]} />
    </Controls>
    {state ? <ConditionalView state={state} turn={Number(turn)} initialOverrides={view.value} part="summary" /> : null}
    {state ? <SavedConditionalView state={state} /> : null}
  </>;
}

function PoolEdit({ onReset }) {
  const [selected, setSelected] = useState('Q,0'), [estimates, setEstimates] = useState(['9', '10', '11']), [variances, setVariances] = useState(['4', '4', '4']);
  const [kind, index] = selected.split(','), i = Number(index), values = kind === 'Q' ? estimates : variances;
  const state = { estimates: estimates.map(Number), variances: variances.map(Number) };
  return <>
    <PoolView {...state} part="drawing" />
    <Controls onReset={onReset}>
      <Select label="Quantity to edit" value={selected} onChange={setSelected} options={['Q', 'U'].flatMap(name => [0, 1, 2].map(j => [`${name},${j}`, `${name === 'Q' ? 'estimate' : 'variance'} ${name}${String.fromCharCode(0x2081 + j)}`]))} />
      <Slider label={kind === 'Q' ? 'Estimate' : 'Variance (squared units)'} min={kind === 'Q' ? 0 : 0} max={kind === 'Q' ? 20 : 16} step={.5} value={values[i]} onChange={value => (kind === 'Q' ? setEstimates : setVariances)(old => old.map((entry, j) => j === i ? value : entry))} />
    </Controls>
    <PoolView {...state} part="summary" />
    <PoolView {...state} part="details" />
  </>;
}

function SensitivityEdit({ onReset }) {
  const [delta, setDelta] = useState('0');
  const value = Number(delta);
  return <>
    <Plot label="Pooled mean against the assumed shift δ; the diamond is the current δ" xDomain={[-2, 2]} yDomain={[7.5, 10]} xLabel="assumed shift δ of the missing cells" yLabel="pooled mean" paths={[{ values: [[-2, sensitivity(-2)], [2, sensitivity(2)]] }]} points={[{ id: 'current δ', x: value, y: sensitivity(value), shape: 'diamond' }]} />
    <Controls onReset={onReset}>
      <Slider label="Assumed shift δ" min={-2} max={2} step={.1} value={delta} onChange={setDelta} />
    </Controls>
    <p className="prep-live" role="status">δ = {fmt(value)}: pooled mean {fmt(sensitivity(value))}. Only the two missing cells of each completed table move.</p>
    <Matrix columns={['completed table 1', `shifted by δ = ${fmt(value)}`, 'was missing?']} values={completionTables[0].map((entry, i) => [entry, entry + ([2, 4].includes(i) ? value : 0), [2, 4].includes(i) ? 'yes' : 'no'])} missing={completionTables[0].map((_entry, i) => [[2, 4].includes(i), [2, 4].includes(i), false])} label="First of the five completed tables (rounded): observed cells never move" />
  </>;
}

const implementations = { L1: Divisors, L2: PointEdit, L3: RulerEdit, L4: CategoryEdit, L5: DonorEdit, L6: SmallQueryEdit, L7: RealQueryEdit, L8: PowerEdit, L9: QuantileEdit, L10: CycleEdit, L11a: SmoothingEdit, L11b: TargetEdit, L12: HashEdit, L13: IterativeEdit, L14a: PoolEdit, L14b: SensitivityEdit };
const names = { L1: 'Divisor lab', L2: 'Moving-case lab', L3: 'Fitted-ruler lab', L4: 'Category-policy lab', L5: 'Donor lab', L6: 'Saved-state lab', L7: 'Penguin-row lab', L8: 'Power-transform lab', L9: 'Quantile lab', L10: 'Cycle lab', L11a: 'Smoothing lab', L11b: 'Out-of-fold lab', L12: 'Hashing lab', L13: 'Conditional-completion lab', L14a: 'Pooling lab', L14b: 'Sensitivity lab' };

export function PreparationInvestigation({ id }) {
  const [epoch, setEpoch] = useState(0);
  const Implementation = implementations[id];
  if (!Implementation) throw Error(`Unknown investigation ${id}`);
  return <section className="prep-investigation" data-investigation-id={id} aria-label={names[id]}><ModelBoundary key={epoch} onReset={() => setEpoch(value => value + 1)}><Implementation onReset={() => setEpoch(value => value + 1)} /></ModelBoundary></section>;
}
