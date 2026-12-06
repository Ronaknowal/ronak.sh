import { useEffect, useId, useMemo, useState } from 'react';
import { FlowControls, FlowReadout, FlowChoice } from './LessonFlow.jsx';
import { MbLab, MinibatchScalarDrawing, MinibatchMeanDrawing, MinibatchAccumulationDrawing, MinibatchUpdateDrawing, MinibatchDrawing, MbArray, MbOperand, MbOperation, MbWire, MinibatchTable, mbColors } from './MinibatchLoopFlowFigures.jsx';
import { minibatchScalarRows, minibatchMassRows, minibatchNormalizationRows, scalarBatchState, weightedBatchGradient, normalizationBatchComparison, minibatchNumber as f, subsetGradientCloud, itemMemory } from '../../data/minibatch-loop-flow-models.js';

export function MinibatchNumber({ name, value, onChange, min, max, resetToken, integer = false, range = true }) {
  const id = useId(), [draft, setDraft] = useState(null);
  useEffect(() => setDraft(null), [value, resetToken]);
  const parsed = draft === null ? value : Number(draft);
  const invalid = draft !== null && (!draft.trim() || !Number.isFinite(parsed) || parsed < min || parsed > max || (integer && !Number.isInteger(parsed)));
  function edit(text) {
    setDraft(text); const number = Number(text);
    if (text.trim() && Number.isFinite(number) && number >= min && number <= max && (!integer || Number.isInteger(number))) { onChange(number); setDraft(null); }
  }
  return <label className="mb-number" htmlFor={id}><span>{name}</span>
    <input id={id} type="text" inputMode={integer ? 'numeric' : 'decimal'} aria-label={name} value={draft ?? String(value)} aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined} onChange={event => edit(event.target.value)} />
    {range && <input type="range" min={min} max={max} step={integer ? 1 : 'any'} value={value} aria-label={`${name}: slider`} onChange={event => { onChange(Number(event.target.value)); setDraft(null); }} />}
    {invalid && <span id={`${id}-error`} className="mb-error">Enter {integer ? 'an integer' : 'a number'} from {f(min)} to {f(max)}. The drawing keeps the last valid value, {f(value, 12)}.</span>}
  </label>;
}
export function MinibatchSelect({ name, value, onChange, options }) {
  return <label className="mb-select"><span>{name}</span><select aria-label={name} value={value} onChange={event => onChange(event.target.value)}>{options.map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>;
}
export function MinibatchCheckbox({ name, checked, onChange }) { return <label className="mb-check"><input type="checkbox" aria-label={name} checked={checked} onChange={event => onChange(event.target.checked)} />{name}</label>; }

export const rowLetter = id => 'abcdefgh'[id - 1] ?? String(id);
const freeId = rows => [1, 2, 3, 4, 5, 6, 7, 8].find(id => !rows.some(row => row.id === id));

// Each scalar lab owns its own copy of the fresh case, so a control only changes the drawing above it.
function useScalarCase() {
  const [rows, setRows] = useState(minibatchScalarRows), [selected, setSelected] = useState(1), [rate, setRate] = useState(.1), [momentum, setMomentum] = useState(0), [policy, setPolicy] = useState('correct'), [cursor, setCursor] = useState(0), [revision, setRevision] = useState(0);
  const state = useMemo(() => scalarBatchState(rows, { rate, momentum, policy }), [rows, rate, momentum, policy]);
  const index = Math.max(0, rows.findIndex(row => row.id === selected)), row = rows[index];
  return {
    rows, setRows, row, index, selected, select: value => setSelected(Number(value)), rate, setRate, momentum, setMomentum, policy, setPolicy, cursor, setCursor, revision, state,
    changeRow: (key, value) => { setRows(old => old.map(item => item.id === row.id ? { ...item, [key]: value } : item)); setCursor(0); },
    remove: () => { if (rows.length === 1) return; const next = rows.filter(item => item.id !== row.id); setRows(next); setSelected(next[Math.min(index, next.length - 1)].id); setCursor(0); },
    add: () => { if (rows.length < 8) { const id = freeId(rows); setRows(old => [...old, { id, x: 1, y: 0, end: false }]); setSelected(id); setCursor(0); } },
    reset: () => { setRows(minibatchScalarRows()); setSelected(1); setRate(.1); setMomentum(0); setPolicy('correct'); setCursor(0); setRevision(old => old + 1); },
  };
}
const fullGradient = rows => rows.reduce((g, item) => g - item.x * item.y, 0) / rows.length;
function ScalarSelection({ context }) { return <MinibatchSelect name="Row" value={context.selected} onChange={context.select} options={context.rows.map(row => [row.id, `Row ${rowLetter(row.id)}`])} />; }
function ScalarFinalTable({ context }) {
  const { current, reference } = context.state;
  return <MinibatchTable caption="Same rows and settings; only the update policy differs" headers={['Quantity', 'Correct', 'Policy']} rows={[
    ['Final w', reference.weight, current.weight], ['Momentum', reference.buffer ?? 'none', current.buffer ?? 'none'], ['Backward calls', reference.backwards, current.backwards], ['Updates', reference.updates, current.updates], ['Mean loss after', reference.postLoss, current.postLoss],
  ]} />;
}

export function MinibatchScalarInvestigation({ question }) {
  const c = useScalarCase(), { rows, row, state } = c, token = `${c.revision}:${row.id}`;
  const lettered = rows.map(item => ({ ...item, id: rowLetter(item.id) }));
  if (question === 'row') return <MbLab label="Edit one scalar row at the old weight"><MinibatchScalarDrawing x={row.x} y={row.y} reverse={false} /><FlowControls>
    <ScalarSelection context={c} /><MinibatchNumber name="Input x" value={row.x} min={-5} max={5} resetToken={token} onChange={value => c.changeRow('x', value)} /><MinibatchNumber name="Target y" value={row.y} min={-5} max={5} resetToken={token} onChange={value => c.changeRow('y', value)} /><button type="button" onClick={c.reset}>Reset</button>
  </FlowControls><FlowReadout>At w = 0, row {rowLetter(row.id)} has residual <strong>{f(-row.y)}</strong> and raw credit (residual × x) <strong>{f(-row.x * row.y, 12)}</strong>. The group mean divides the sum of all {rows.length} rows' credits by {rows.length}: <strong>{f(fullGradient(rows), 12)}</strong>.</FlowReadout></MbLab>;
  if (question === 'records') return <MbLab label="Change scalar group membership"><MinibatchMeanDrawing rows={rows} only="credit" selected={c.index} /><FlowControls><ScalarSelection context={c} /><button type="button" onClick={c.add} disabled={rows.length === 8}>Add row</button><button type="button" onClick={c.remove} disabled={rows.length === 1}>Remove row</button><button type="button" onClick={c.reset}>Reset</button></FlowControls><FlowReadout>The group has <strong>{rows.length} rows</strong> ({rows.map(item => rowLetter(item.id)).join(', ')}); the outlined cell is row {rowLetter(row.id)}, which Remove deletes. A new row has x = 1 and y = 0. Adding or removing a row changes both the numerator and the actual count D.</FlowReadout></MbLab>;
  if (question === 'boundary') {
    const boundaryRow = rows[Math.min(c.index, Math.max(0, rows.length - 2))];
    return <MbLab label="Move one physical chunk boundary"><MinibatchAccumulationDrawing rows={lettered} groups={state.groups} /><FlowControls>
      <MinibatchSelect name="Boundary position" value={boundaryRow.id} onChange={c.select} options={rows.slice(0, -1).map(item => [item.id, `After row ${rowLetter(item.id)}`])} /><MinibatchCheckbox name={`End a chunk after row ${rowLetter(boundaryRow.id)}`} checked={boundaryRow.end} onChange={value => { c.setRows(old => old.map(item => item.id === boundaryRow.id ? { ...item, end: value } : item)); c.setCursor(0); }} /><button type="button" onClick={c.reset}>Reset</button>
    </FlowControls><FlowReadout>A chunk {boundaryRow.end ? 'ends' : 'does not end'} after row {rowLetter(boundaryRow.id)}. Physical chunks are {state.groups.map(group => `[${group.map(i => rowLetter(rows[i].id)).join(', ')}]`).join(' then ')}; the last row always closes delivery. The completed derivative at the old w stays <strong>{f(fullGradient(rows), 12)}</strong>.</FlowReadout></MbLab>;
  }
  if (question === 'rate') return <MbLab label="Change the learning rate or momentum memory"><MinibatchUpdateDrawing gradient={fullGradient(rows)} rate={c.rate} momentum={c.momentum} showMemory /><FlowControls>
    <MinibatchNumber name="Learning rate η" value={c.rate} min={0} max={.2} resetToken={c.revision} onChange={value => { c.setRate(value); c.setCursor(0); }} /><MinibatchSelect name="Momentum" value={c.momentum} onChange={value => { c.setMomentum(Number(value)); c.setCursor(0); }} options={[[0, 'μ = 0'], [.9, 'μ = 0.9']]} />
  </FlowControls><FlowReadout>This first update starts from empty memory, so the new weight is <strong>{f(state.reference.weight, 12)}</strong> for either μ. A zero rate changes no weight; backward calls still run and the memory v still records g.</FlowReadout></MbLab>;
  if (question === 'trace') {
    const position = Math.min(c.cursor, state.current.events.length - 1), event = state.current.events[position];
    const lastForward = [...state.current.events.slice(0, position + 1)].reverse().find(item => item.forward);
    return <MbLab label="Compare the correct loop with two faulty policies, one operation at a time"><MinibatchTraceDrawing event={event} lastForward={lastForward} rows={rows} /><FlowControls>
      <button type="button" disabled={position === 0} onClick={() => c.setCursor(position - 1)}>Back</button><button type="button" disabled={position === state.current.events.length - 1} onClick={() => c.setCursor(position + 1)}>Next</button><button type="button" onClick={() => c.setCursor(0)}>Restart</button>
      <MinibatchSelect name="Momentum" value={c.momentum} onChange={value => { c.setMomentum(Number(value)); c.setCursor(0); }} options={[[0, 'μ = 0'], [.9, 'μ = 0.9']]} />
      <FlowChoice label="Update policy" value={c.policy} onChange={value => { c.setPolicy(value); c.setCursor(0); }} options={[['correct', 'Correct loop'], ['clear_each', 'Clear each chunk'], ['step_each', 'Step each chunk']]} />
    </FlowControls><FlowReadout>Operation {position + 1} of {state.current.events.length}: <strong>{event.operation}</strong>. {c.policy === 'clear_each' ? 'This policy erases the first chunk’s contribution before the last chunk.' : c.policy === 'step_each' ? 'This policy evaluates later rows at a changed weight and advances memory repeatedly.' : 'The correct loop keeps the old weight through every backward call.'} Final w: <strong>{f(state.current.weight)}</strong>.</FlowReadout>
      <ScalarFinalTable context={c} />
    </MbLab>;
  }
  throw new Error(`Unknown scalar question: ${question}`);
}

export function MinibatchTraceDrawing({ event, lastForward, rows }) {
  return <MinibatchDrawing label="Current parameter, gradient and optimizer stores are separate" width={400} height={480} caption="A step consumes G and updates w and v; a clear empties only G. The lower arrays belong to the most recent forward and to the weight that forward used.">{marker => <>
    <MbOperand x={8} y={40} label="Learned w" value={event.weight} role="parameter" width={180} />
    <MbOperand x={212} y={40} label="Accumulated G" value={event.gradient ?? 'None: empty'} role="credit" width={180} />
    <MbOperand x={8} y={140} label="Optimizer v" value={event.buffer ?? 'not set'} role="neutral" width={180} />
    <MbWire marker={marker} reverse d="M302 80 V138" /><MbOperation x={302} y={140} label="step" width={100} />
    <MbWire marker={marker} d="M188 170 H250" /><MbWire marker={marker} d="M252 150 H200 V62 H190" />
    <text x="8" y="236">Event: {event.operation}</text>
    <text x="8" y="268" className="mb-small">Rows {event.examples}; backward calls {event.backwards}; updates {event.updates}</text>
    {lastForward ? <>
      <text x="8" y="306" className="mb-small">Last forward at w = {f(lastForward.weight)}: rows {lastForward.forward.map(item => rowLetter(rows[item.index].id)).join(', ')}</text>
      <MbArray x={8} y={344} label="residuals" values={lastForward.forward.map(item => item.residual)} cellWidth={128} />
      <MbArray x={8} y={428} label="raw credits" values={lastForward.forward.map(item => item.derivative)} cellWidth={128} role="credit" />
    </> : <text x="8" y="306" className="mb-small">No forward has run yet.</text>}
  </>}</MinibatchDrawing>;
}

// Weighted rows: one static picture, then two labs that each keep their own rows.
function useMassCase(initialMode = 'chunks') {
  const [rows, setRows] = useState(minibatchMassRows), [selected, setSelected] = useState(1), [mode, setMode] = useState(initialMode), [revision, setRevision] = useState(0);
  const index = Math.max(0, rows.findIndex(row => row.id === selected)), row = rows[index], result = useMemo(() => weightedBatchGradient(rows, mode), [rows, mode]);
  return { rows, setRows, row, selected, select: value => setSelected(Number(value)), result, mode, setMode, revision,
    change: (key, value) => setRows(old => old.map(item => item.id === row.id ? { ...item, [key]: value } : item)),
    remove: () => { if (rows.length === 1) return; const next = rows.filter(item => item.id !== row.id); setRows(next); setSelected(next[Math.min(index, next.length - 1)].id); },
    add: () => { if (rows.length < 8) { const id = freeId(rows); setRows(old => [...old, { id, x: 1, y: 0, weight: 1, included: true, group: 0 }]); setSelected(id); } },
    reset: () => { setRows(minibatchMassRows()); setSelected(1); setMode(initialMode); setRevision(old => old + 1); } };
}
const modeText = { mass: 'target-mass rule', chunks: 'chunk-means rule', eligible: 'included-row count', slots: 'all-slot count' };
export function MinibatchMassFigure() {
  const rows = minibatchMassRows();
  return <MinibatchMassDrawing rows={rows} result={weightedBatchGradient(rows, 'mass')} selected={0} />;
}
export function MinibatchMassInvestigation({ question }) {
  const c = useMassCase(question === 'compare' ? 'chunks' : 'mass'), { row, result, rows } = c, token = `${c.revision}:${row.id}`, comparison = question === 'compare';
  let controls;
  if (question === 'edit') controls = <><MinibatchSelect name="Row" value={c.selected} onChange={c.select} options={rows.map(item => [item.id, `Row ${item.id}`])} /><MinibatchNumber name="Weight" value={row.weight} min={0} max={4} range={false} resetToken={token} onChange={v => c.change('weight', v)} /><MinibatchCheckbox name="Include this row" checked={row.included} onChange={v => c.change('included', v)} /><MinibatchSelect name="Group" value={row.group} onChange={v => c.change('group', Number(v))} options={[0, 1, 2, 3].map(id => [id, `Group ${id + 1}`])} /><button type="button" disabled={rows.length === 8} onClick={c.add}>Add row</button><button type="button" disabled={rows.length === 1} onClick={c.remove}>Remove row</button><button type="button" onClick={c.reset}>Reset</button></>;
  else if (question === 'compare') controls = <><MinibatchSelect name="Compared rule" value={c.mode} onChange={c.setMode} options={[['mass', 'Target mass'], ['chunks', 'Chunk means'], ['eligible', 'Included rows'], ['slots', 'All row slots']]} /><button type="button" onClick={() => c.setRows(old => old.map(item => ({ ...item, included: true, weight: 1 / old.filter(other => other.group === item.group).length })))}>Equal masses</button><button type="button" onClick={() => c.setRows(old => old.map(item => ({ ...item, x: 1, y: 1 })))}>Same credit</button><button type="button" onClick={() => c.setRows(old => old.map(item => ({ ...item, included: false })))}>Ignore all</button><button type="button" onClick={c.reset}>Reset</button></>;
  else throw new Error(`Unknown mass question: ${question}`);
  return <MbLab label={comparison ? 'Compare denominators on the same weighted rows' : 'Edit weighted rows and groups'}><MinibatchMassDrawing rows={rows} result={result} selected={c.selected} /><FlowControls>{controls}</FlowControls>
    <FlowReadout>{comparison ? (result.mass > 0 ? <>Weighted mean <strong>{f(result.reference)}</strong>; {modeText[c.mode]} <strong>{f(result.compared)}</strong>. {result.matches ? 'They agree here; the coefficient columns show whether that is structural or a coincidence.' : 'The two rules weight the rows differently.'}</> : <>The target mass is zero: no defined mean, so skip the update.</>) : <>{result.mass > 0 ? <>The weighted numerator <strong>{f(result.numerator)}</strong> ÷ mass <strong>{f(result.mass)}</strong> = <strong>{f(result.reference)}</strong>.</> : <>The target mass is zero, so this group's weighted mean has no defined value; skip its update rather than inventing a zero.</>} Group subtotals: {result.groups.map(group => `group ${group.id + 1} (rows ${group.indices.map(index => rows[index].id).join(', ')}): numerator ${f(group.numerator)}, mass ${f(group.mass)}`).join('; ')}.</>}</FlowReadout>
    {comparison && <MinibatchTable caption="Each row's coefficient under the weighted mean and under the compared rule" headers={['Row', 'Group', 'Mass q', 'Raw credit', 'q/D', 'Compared']} rows={rows.map((item, i) => [item.id, item.group + 1, result.details[i].mass, result.details[i].derivative, result.details[i].referenceCoefficient === null ? null : f(result.details[i].referenceCoefficient, 6), result.details[i].comparedCoefficient === null ? null : f(result.details[i].comparedCoefficient, 6)])} />}
  </MbLab>;
}
export function MinibatchMassDrawing({ rows, result, selected }) {
  const cols = [['row', 8, 30], ['weight', 44, 60], ['incl', 110, 40], ['q', 156, 60], ['credit', 222, 70], ['q·credit', 298, 80], ['grp', 384, 40]];
  const end = 56 + rows.length * 48;
  return <MinibatchDrawing label="Every included weighted row feeds both the numerator and the mass" width={432} height={end + 290} caption="Each row's mass is q = weight × include. The q column adds up to the mass D; the q·credit column adds up to the numerator; one division at the end gives the weighted derivative. The raw credit is −xy at w = 0.">{marker => <>
    {cols.map(([name, x, width]) => <text key={name} x={x + width / 2} y="40" textAnchor="middle" className="mb-small" style={{ fill: name === 'q' ? mbColors.value : name.includes('credit') ? mbColors.credit : name === 'weight' || name === 'incl' ? mbColors.input : '#ddd' }}>{name}</text>)}
    {rows.map((row, i) => { const y = 52 + i * 48, d = result.details[i], values = [row.id, row.weight, row.included ? 1 : 0, d.mass, d.derivative, d.numerator, row.group + 1], roles = ['neutral', 'input', 'input', 'value', 'credit', 'credit', 'neutral']; return <g key={row.id}>
      {cols.map(([name, x, width], j) => <g key={name}><rect x={x} y={y} width={width} height="40" fill="#090909" stroke={j === 0 && row.id === selected ? mbColors.parameter : mbColors[roles[j]]} strokeWidth={j === 0 && row.id === selected ? 3 : 1} /><text x={x + width / 2} y={y + 26} textAnchor="middle" className="mb-small">{typeof values[j] === 'number' ? f(values[j], 3) : values[j]}</text></g>)}
    </g>; })}
    <path d={`M156 ${end + 4} H378`} stroke="#aaa" />
    <MbWire marker={marker} d={`M186 ${end + 4} V${end + 46}`} /><MbWire marker={marker} reverse d={`M338 ${end + 4} V${end + 46}`} />
    <MbOperand x={8} y={end + 48} label="Mass D" value={result.mass} role="neutral" width={180} small /><MbOperand x={232} y={end + 48} label="Numerator" value={result.numerator} role="credit" width={180} small />
    <MbWire marker={marker} d={`M98 ${end + 88} V${end + 158} H178`} /><MbWire marker={marker} reverse d={`M322 ${end + 88} V${end + 158} H254`} /><MbOperation x={216} y={end + 138} label="÷ D" />
    <MbWire marker={marker} reverse d={`M216 ${end + 178} V${end + 216}`} /><MbOperand x={116} y={end + 218} label="" value={result.reference} role="credit" width={200} />
    <text x="116" y={end + 280} className="mb-small" style={{ fill: mbColors.credit }}>{result.reference === null ? 'No defined mean: D = 0' : 'Weighted derivative'}</text>
  </>}</MinibatchDrawing>;
}

// Normalization: two labs, each with its own rows.
function useNormalizationCase() {
  const [rows, setRows] = useState(minibatchNormalizationRows), [selected, setSelected] = useState(3), [theta, setTheta] = useState(1), [mode, setMode] = useState('local'), [frozen, setFrozen] = useState({ mean: 5, variance: 10 }), [revision, setRevision] = useState(0);
  const index = Math.max(0, rows.findIndex(row => row.id === selected)), row = rows[index], result = useMemo(() => normalizationBatchComparison(rows, theta, mode, frozen), [rows, theta, mode, frozen]);
  return { rows, setRows, row, index, selected, select: value => setSelected(Number(value)), theta, setTheta, mode, setMode, frozen, setFrozen, revision, setRevision, result,
    change: (key, value) => setRows(old => old.map(item => item.id === row.id ? { ...item, [key]: value } : item)),
    reset: () => { setRows(minibatchNormalizationRows()); setSelected(3); setTheta(1); setMode('local'); setFrozen({ mean: 5, variance: 10 }); setRevision(old => old + 1); },
    remove: () => { if (rows.length <= 4) return; const next = rows.filter(item => item.id !== row.id); setRows(next); setSelected(next[Math.min(index, next.length - 1)].id); },
    add: () => { if (rows.length < 8) { const id = freeId(rows); setRows(old => [...old, { id, x: 0, y: 0, group: 0 }]); setSelected(id); } } };
}
export function MinibatchNormalizationInvestigation({ question }) {
  const c = useNormalizationCase(), token = `${c.revision}:${c.row.id}`, r = c.result; let controls;
  const rowOptions = c.rows.map(row => [row.id, `Row ${row.id}`]);
  if (question === 'edit') controls = <><MinibatchSelect name="Row" value={c.selected} onChange={c.select} options={rowOptions} /><MinibatchNumber name="Activation x" value={c.row.x} min={-12} max={12} range={false} resetToken={token} onChange={v => c.change('x', v)} /><MinibatchNumber name="Target y" value={c.row.y} min={-3} max={3} range={false} resetToken={token} onChange={v => c.change('y', v)} /><MinibatchSelect name="Group" value={c.row.group} onChange={v => c.change('group', Number(v))} options={[0, 1, 2, 3].map(id => [id, `Group ${id + 1}`])} /><button type="button" disabled={c.rows.length === 8} onClick={c.add}>Add row</button><button type="button" disabled={c.rows.length === 4} onClick={c.remove}>Remove row</button><button type="button" onClick={c.reset}>Reset</button></>;
  else if (question === 'rule') controls = <><MinibatchSelect name="Forward rule" value={c.mode} onChange={c.setMode} options={[['local', 'Group stats'], ['frozen', 'Frozen stats'], ['none', 'No normalizing']]} /><MinibatchNumber name="Scale θ" value={c.theta} min={-2} max={2} range={false} resetToken={c.revision} onChange={c.setTheta} /><button type="button" onClick={() => c.setFrozen({ mean: r.fullMean, variance: r.fullVariance })}>Copy stats</button><button type="button" onClick={() => { c.setRows(old => old.map((row, i) => ({ ...row, x: i % 2 ? 2 : 0, y: [0, 1, 0, 1][i % 4], group: Math.floor(i / 2) }))); c.setRevision(old => old + 1); }}>Pairs</button><button type="button" onClick={() => { c.setRows(old => old.map(row => ({ ...row, x: 2 }))); c.setRevision(old => old + 1); }}>Constant</button><button type="button" onClick={c.reset}>Reset</button></>;
  else throw new Error(`Unknown normalization question: ${question}`);
  return <MbLab label={question === 'edit' ? 'Edit normalization rows and their physical groups' : 'Change the normalization forward rule'}><MinibatchNormalizationDrawing rows={c.rows} theta={c.theta} mode={c.mode} frozen={c.frozen} result={r} selected={c.index} /><FlowControls>{controls}</FlowControls>
    <FlowReadout>{r.valid ? <>θ derivative: full <strong>{f(r.full.gradient)}</strong>, groups <strong>{f(r.local.gradient)}</strong>. {c.mode === 'local' ? <>Running mean: full {f(r.fullRunningMean)}, groups {f(r.localRunningMean)}.</> : 'No running mean is updated.'}</> : r.reason}{question === 'rule' && c.mode === 'frozen' && <> Copied: μ = {f(c.frozen.mean)}, variance {f(c.frozen.variance)}.</>}</FlowReadout>
    <MinibatchNormalizationTable rows={c.rows} result={r} mode={c.mode} />
  </MbLab>;
}
function MinibatchNormalizationTable({ rows, result, mode }) {
  if (!result.valid) return <MinibatchTable caption="The rows stay available while a group is invalid" headers={['Row', 'Group', 'Activation x', 'Target']} rows={rows.map(row => [row.id, row.group + 1, row.x, row.y])} />;
  if (mode === 'none') return <MinibatchTable caption="Without normalization each row keeps its original value" headers={['Row', 'x', 'Target', 'θ credit']} rows={rows.map((row, i) => [row.id, row.x, row.y, result.local.rowGradients[i]])} />;
  return <MinibatchTable caption="Full versus physical forward for every row" headers={['Row', 'Group', 'Full z', 'Group z', 'Target', 'Full credit', 'Group credit']} rows={rows.map((row, i) => [row.id, row.group + 1, result.full.z[i], result.local.z[i], row.y, result.full.rowGradients[i], result.local.rowGradients[i]])} />;
}

export function MinibatchNormalizationDrawing({ rows, theta, mode, frozen, result, selected = 0, title }) {
  if (!result.valid) return <figure className="mb-drawing mb-drawing--invalid"><p role="status">{result.reason} Move a row into that group, or out of it, to repair the grouping.</p></figure>;
  const i = selected, row = rows[i];
  if (mode === 'none') return <MinibatchDrawing label="Without normalization the original activation goes straight to the scale" height={330} caption={`No mean or variance is read; target y = ${f(row.y)} stays supplied.`}>{marker => <>
    <MbOperand x={8} y={35} label={`Row ${row.id}: x`} value={row.x} role="input" width={132} /><MbOperand x={160} y={35} label="Scale θ" value={theta} role="parameter" width={132} /><MbWire marker={marker} d="M74 75 V125 H112" /><MbWire marker={marker} d="M226 75 V125 H188" /><MbOperation x={150} y={105} label="×" /><MbWire marker={marker} d="M150 145 V223" /><MbOperand x={60} y={225} label="" value={theta * row.x} width={180} /><text x="60" y="290" className="mb-small">Prediction θx</text>
  </>}</MinibatchDrawing>;
  const group = result.groups.find(item => item.indices.includes(i));
  const stats = mode === 'frozen' ? frozen : { mean: group.mean, variance: group.variance };
  return <MinibatchDrawing label={title ?? 'Original input and shared divisor both enter the normalization operation'} width={400} height={720} caption={`Target y = ${f(row.y)} stays supplied; ε = 10⁻⁵.`}>{marker => <>
    <MbOperand x={8} y={35} label={`Row ${row.id} activation x`} value={row.x} role="input" width={180} />
    <MbOperand x={212} y={35} label={mode === 'frozen' ? 'Copied mean μ' : 'Group mean μ'} value={stats.mean} width={180} />
    <MbWire marker={marker} d="M98 75 V150 H143" /><MbWire marker={marker} d="M302 75 V150 H257" /><MbOperation x={200} y={130} label="x − μ" width={110} />
    <MbOperand x={212} y={230} label="Variance + ε" value={stats.variance + 1e-5} width={180} />
    <MbWire marker={marker} d="M302 270 V308" /><MbOperation x={302} y={310} label="√" />
    <MbWire marker={marker} d="M200 170 V190 H140 V378" /><MbWire marker={marker} d="M302 350 V400 H178" /><MbOperation x={140} y={380} label="÷" />
    <MbWire marker={marker} d="M140 420 V468" /><MbOperand x={8} y={470} label="Normalized z" value={result.local.z[i]} width={180} />
    <MbOperand x={212} y={470} label="Learned scale θ" value={theta} role="parameter" width={180} />
    <MbWire marker={marker} d="M98 510 V580 H162" /><MbWire marker={marker} d="M302 510 V580 H238" /><MbOperation x={200} y={560} label="×" />
    <MbWire marker={marker} d="M200 600 V638" /><MbOperand x={110} y={640} label="" value={result.local.predictions[i]} width={180} /><text x="110" y="704" className="mb-small">Prediction θz</text>
  </>}</MinibatchDrawing>;
}

export function MinibatchNormalizationWorkedDrawing() {
  const rows = [0, 2, 10, 12].map((x, i) => ({ id: i + 1, x, y: i < 2 ? 0 : 1, group: Math.floor(i / 2) }));
  const local = normalizationBatchComparison(rows, 1, 'local');
  const fullRows = rows.map(row => ({ ...row, group: 0 })), full = normalizationBatchComparison(fullRows, 1, 'local');
  return <><p>The full forward divides by √(26 + ε); each separate pair divides by √(1 + ε). Both subtract their own actual means first. The first drawing is the full batch, the second the pair [10, 12].</p>
    <div className="mb-scenes"><MinibatchNormalizationDrawing rows={fullRows} theta={1} mode="local" result={full} selected={2} title="Full batch: row 3 is normalized with the mean and variance of all four rows" /><MinibatchNormalizationDrawing rows={rows} theta={1} mode="local" result={local} selected={2} title="Pairs: row 3 is normalized with the mean and variance of its own pair" /></div>
    <FlowReadout>The full θ derivative is {f(full.full.gradient, 10)}, while the paired θ derivative is {f(local.local.gradient, 10)}. Row 3's centered input is +4 in the full batch and −1 in its pair, and the divisor changes too.</FlowReadout>
    <MinibatchTable caption="Full batch versus pairs on the same four rows" headers={['Row', 'Pair', 'Full z', 'Pair z', 'Target', 'Full credit', 'Pair credit']} rows={rows.map((row, i) => [row.id, row.group + 1, full.local.z[i], local.local.z[i], row.y, full.local.rowGradients[i], local.local.rowGradients[i]])} /></>;
}

export function MinibatchSampleInvestigation() {
  const [size, setSize] = useState(2), cloud = subsetGradientCloud(size), n = cloud.combinations.length, X = v => 48 + (v + 3) * 100, axis = 150 + n * 60;
  return <MbLab label="Larger newly sampled subsets reduce this finite population's variance"><MinibatchDrawing label="All distinct subsets and their derivative means" width={400} height={axis + 90} caption="Dots mark the exact subset means; no distribution is fitted.">{marker => <>
    <MbArray x={8} y={35} label="Row credits for a, b, c" values={cloud.source} role="credit" cellWidth={100} />
    {cloud.combinations.map((row, i) => <g key={i}><text x="8" y={128 + i * 60} className="mb-small">{i + 1}: {row.indices.map(j => ['a', 'b', 'c'][j]).join('+')}</text><MbArray x={100} y={102 + i * 60} label="" values={row.indices.map(j => cloud.source[j])} role="credit" cellWidth={44} small /><MbWire marker={marker} reverse d={`M${96 + size * 44} ${122 + i * 60} H232`} /><MbOperation x={270} y={102 + i * 60} label={`Σ/${size}`} /><text x="314" y={128 + i * 60}>{f(row.value, 3)}</text></g>)}
    <path d={`M48 ${axis} H348`} stroke="#aaa" />
    {[-3, -2, -1, 0].map(value => <g key={value}><path d={`M${X(value)} ${axis} v8`} stroke="#aaa" /><text x={X(value)} y={axis + 32} textAnchor="middle" className="mb-small">{f(value)}</text></g>)}
    {cloud.combinations.map((row, i) => <g key={i}><circle cx={X(row.value)} cy={axis} r="6" fill={mbColors.credit} /><text x={X(row.value)} y={axis - 14} textAnchor="middle" className="mb-small">{i + 1}</text></g>)}
    <text x="8" y={axis + 70} className="mb-small">Subset mean of the row credits</text>
  </>}</MinibatchDrawing><FlowControls><MinibatchSelect name="Rows drawn" value={size} onChange={v => setSize(Number(v))} options={[1, 2, 3].map(k => [k, `${k} of 3 rows`])} /></FlowControls><FlowReadout>The mean of all possible subset means is <strong>{f(cloud.mean, 12)}</strong>; their population variance is <strong>{f(cloud.variance, 12)}</strong>. This draws different subsets; moving chunk boundaries inside one fixed subset does not create this change.</FlowReadout></MbLab>;
}
export function MinibatchMemoryInvestigation() {
  const [items, setItems] = useState(10), [beta, setBeta] = useState(.9), memory = itemMemory(items, beta);
  return <MbLab label="Change how many supplied items one memory transition covers"><MinibatchDrawing label="Old history alone receives an item-equivalent decay" width={400} height={480} caption={<>Each five-item transition multiplies old history by β<sup>5/N</sup>, where N is the number of items one transition of β covers; two of them multiply to β<sup>10/N</sup>.</>}>{marker => <>
    <MbOperand x={8} y={35} label="Old history" value={1} role="neutral" width={180} /><MbOperand x={212} y={35} label={`β per ${items} items`} value={beta} role="neutral" width={180} />
    <text x="8" y="120">Five-item factor: {f(memory.matchedFive, 8)}</text><text x="8" y="152">Ten-item factor: {f(memory.tenItemDecay, 8)}</text>
    <MbArray x={8} y={225} label="Ten supplied items, two transitions of five" values={Array.from({ length: 10 }, (_, i) => i + 1)} role="input" cellWidth={38} small />
    <path d="M8 272 v10 h186 v-10 M198 272 v10 h186 v-10" fill="none" stroke="#aaa" />
    <MbWire marker={marker} d="M101 282 V378" /><MbWire marker={marker} d="M291 282 V378" />
    <MbOperand x={8} y={380} label="" value={memory.matchedFive} role="neutral" width={180} /><MbOperand x={212} y={380} label="" value={memory.tenItemDecay} role="neutral" width={180} /><MbWire marker={marker} d="M188 400 H210" />
    <text x="8" y="446" className="mb-small">after first five</text><text x="212" y="446" className="mb-small">after second five</text>
  </>}</MinibatchDrawing><FlowControls><MinibatchNumber name="Items per transition N" value={items} min={1} max={20} integer onChange={setItems} /><MinibatchNumber name="Old-history factor β" value={beta} min={.01} max={.99} onChange={setBeta} /></FlowControls><FlowReadout>Old-history half-life is <strong>{f(memory.halfLife, 8)} supplied items</strong>. Two matched five-item transitions give the same ten-item old-history decay; different injected gradients can still produce different states.</FlowReadout></MbLab>;
}
