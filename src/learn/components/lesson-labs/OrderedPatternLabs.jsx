import { useState } from 'react';
import { boundaryTrace, initialMergeState, mergeChoice, mergeRecords, pairTrace, windowTrace, rateState, rateSearch, rateJobs } from '../../data/ordered-pattern-models.js';
import { Stepper } from './LessonInvestigation.jsx';
import { Bracket, Cell, Drawing, Markers, Strike, Tag, fmt } from './OrderedPatternFigures.jsx';
import './ordered-pattern-labs.css';

export { PartitionRegionsFigure, CompactionFigure, IntervalUnionFigure, PrefixCancellationFigure } from './OrderedPatternFigures.jsx';

const BOUNDARY_ARRAYS = {
  duplicates: { label: '[2, 4, 4, 4, 7, 9]', values: [2, 4, 4, 4, 7, 9] },
  empty: { label: 'empty []', values: [] },
  single: { label: '[5]', values: [5] },
  long: { label: '16 values, −9 to 19', values: [-9, -6, -6, -2, 0, 1, 3, 3, 3, 5, 8, 11, 12, 14, 17, 19] },
};
const PER_ROW = 8;
const ROW_HEIGHT = 150;

/** The sorted array as cells with numbered gaps; long arrays wrap into rows of eight. */
function BoundaryStrip({ values, state, target, side }) {
  const id = 'boundary';
  const n = values.length;
  const rows = Math.max(1, Math.ceil(n / PER_ROW));
  const gapRow = gap => (gap === 0 ? 0 : Math.min(rows - 1, Math.floor((gap - 1) / PER_ROW)));
  const gapX = gap => 10 + (gap - gapRow(gap) * PER_ROW) * 40;
  const cellRow = index => Math.floor(index / PER_ROW);
  const cellX = index => 10 + (index - cellRow(index) * PER_ROW) * 40 + 3;
  const before = side === 'left' ? '<' : '≤';
  const after = side === 'left' ? '≥' : '>';
  const meets = state.low === state.high;
  const runs = [];
  for (let row = 0; row < rows; row += 1) {
    const start = row * PER_ROW;
    const stop = Math.min(n, start + PER_ROW);
    const beforeStop = Math.min(stop, state.low);
    if (beforeStop > start) runs.push([start, beforeStop - 1, `${before} ${fmt(target)}`, 'sand']);
    const afterStart = Math.max(start, state.high);
    if (stop > afterStart) runs.push([afterStart, stop - 1, `${after} ${fmt(target)}`, 'blue']);
  }
  const label = `${n ? `Values ${values.map(fmt).join(', ')}` : 'An empty array with the single gap 0'}. ${meets ? `Low and high meet at gap ${state.low}.` : `Low is gap ${state.low} and high is gap ${state.high}; gaps ${state.low} to ${state.high} can still be the answer. The middle cell is index ${state.middle}, value ${fmt(values[state.middle])}.`}`;
  return <Drawing w={340} h={rows * ROW_HEIGHT} label={label}>
    <Markers id={id} />
    {Array.from({ length: n + 1 }, (_, gap) => {
      const y = gapRow(gap) * ROW_HEIGHT;
      const open = gap >= state.low && gap <= state.high;
      return <g key={`gap-${gap}`}>
        <line x1={gapX(gap)} x2={gapX(gap)} y1={y + 46} y2={y + 92} className={`op-tick${open ? ' is-open' : ''}`} />
        <text x={gapX(gap)} y={y + 108} textAnchor="middle" className={`t13 ${open ? 'is-amber is-bold' : 'is-faint'}`}>{gap}</text>
      </g>;
    })}
    {values.map((value, index) => {
      const y = cellRow(index) * ROW_HEIGHT;
      const proved = index < state.low || index >= state.high;
      return <Cell key={`cell-${index}`} x={cellX(index)} y={y + 52} w={34} h={34} value={fmt(value)} valueClass="t15" state={index === state.middle ? 'active' : proved ? 'proved' : ''} />;
    })}
    {runs.map(([first, last, text, hue]) => {
      const y = cellRow(first) * ROW_HEIGHT;
      return <Bracket key={`run-${first}`} x1={cellX(first) + 1} x2={cellX(last) + 33} y={y + 116} label={text} hue={hue} />;
    })}
    {state.middle !== null && <Tag cx={cellX(state.middle) + 17} y={cellRow(state.middle) * ROW_HEIGHT + 114} text="mid" toY={cellRow(state.middle) * ROW_HEIGHT + 87} />}
    {meets
      ? <Tag cx={gapX(state.low)} y={gapRow(state.low) * ROW_HEIGHT + 4} text="L = H" toY={gapRow(state.low) * ROW_HEIGHT + 46} />
      : <>
        <Tag cx={gapX(state.low)} y={gapRow(state.low) * ROW_HEIGHT + 4} text="L" toY={gapRow(state.low) * ROW_HEIGHT + 46} />
        <Tag cx={gapX(state.high)} y={gapRow(state.high) * ROW_HEIGHT + 4} text="H" hue="blue" toY={gapRow(state.high) * ROW_HEIGHT + 46} />
      </>}
  </Drawing>;
}

export function BoundarySearchLab() {
  const [arrayName, setArrayName] = useState('duplicates');
  const [target, setTarget] = useState(4);
  const [side, setSide] = useState('left');
  const [step, setStep] = useState(0);
  const values = BOUNDARY_ARRAYS[arrayName].values;
  const model = boundaryTrace(values, target, side);
  const state = model.steps[Math.min(step, model.steps.length - 1)];
  const reset = () => { setArrayName('duplicates'); setTarget(4); setSide('left'); setStep(0); };
  return <section className="op-lab nt-lab" aria-label="Boundary search investigation">
    <BoundaryStrip values={values} state={state} target={target} side={side} />
    <p className="op-readout" aria-live="polite" data-boundary={state.done ? model.boundary : ''}>
      {state.done
        ? `Low = high = ${model.boundary}. This is the insertion boundary${model.boundary === values.length ? '; no value lies to its right' : `; the value to its right is ${fmt(values[model.boundary])}`}.`
        : `Unresolved indices [${state.low},${state.high}). Mid = ${state.middle}, value ${fmt(values[state.middle])}: ${state.belongsBefore ? `it belongs before the boundary, so low = ${state.nextLow}` : `it belongs at or after the boundary, so high = ${state.nextHigh}`}.`}
    </p>
    <Stepper step={Math.min(step, model.steps.length - 1)} count={model.steps.length} setStep={setStep} onReset={reset} />
    <div className="op-controls">
      <label>Sorted array<select aria-label="Boundary array" value={arrayName} onChange={event => { setArrayName(event.target.value); setStep(0); }}>{Object.entries(BOUNDARY_ARRAYS).map(([name, option]) => <option key={name} value={name}>{option.label}</option>)}</select></label>
      <label>Target: {fmt(target)}<input aria-label="Boundary target" type="range" min="-10" max="20" value={target} onChange={event => { setTarget(Number(event.target.value)); setStep(0); }} /></label>
      <label>Boundary<select aria-label="Boundary rule" value={side} onChange={event => { setSide(event.target.value); setStep(0); }}><option value="left">≥ target</option><option value="right">&gt; target</option></select></label>
    </div>
  </section>;
}

const MERGE_HUE = { B: 'blue', C: 'violet', E: 'rose' };

export function StableMergeLab() {
  const [state, setState] = useState(initialMergeState);
  const total = mergeRecords.left.length + mergeRecords.right.length;
  const complete = state.output.length === total;
  const laneName = { left: 'earlier half', right: 'later half' };
  const describeLane = lane => `${laneName[lane]}: ${mergeRecords[lane].map((record, index) => `${record.key}${record.id}${index < state[lane] ? ' moved' : index === state[lane] ? ' head' : ''}`).join(', ')}`;
  const label = `${describeLane('left')}; ${describeLane('right')}; output ${state.output.length ? state.output.map(record => `${record.key}${record.id}`).join(', ') : 'empty'}.`;
  return <section className="op-lab nt-lab" aria-label="Stable merge investigation">
    <Drawing w={340} h={256} label={label}>
      {['left', 'right'].map((lane, laneIndex) => {
        const y = laneIndex * 92;
        return <g key={lane}>
          <text x="0" y={y + 52} className="t14 is-dim">{lane === 'left' ? 'earlier' : 'later'}</text>
          <text x="0" y={y + 70} className="t14 is-dim">half</text>
          {mergeRecords[lane].map((record, index) => <Cell key={record.id} x={84 + index * 56} y={y + 32} w={48} h={48} value={record.key} valueClass="t17" sub={record.id} hue={MERGE_HUE[record.id] || 'sand'} state={index === state[lane] ? 'active' : ''} lost={index < state[lane]} />)}
          {state[lane] < mergeRecords[lane].length && <Tag cx={108 + state[lane] * 56} y={y + 4} text="head" hue={lane === 'left' ? 'amber' : 'blue'} toY={y + 31} />}
        </g>;
      })}
      <text x="0" y="226" className="t14 is-dim">output</text>
      {state.output.map((record, index) => <Cell key={record.id} x={84 + index * 42} y={196} w={38} h={48} value={record.key} valueClass="t17" sub={record.id} hue={MERGE_HUE[record.id] || 'sand'} />)}
      {!complete && <Cell x={84 + state.output.length * 42} y={196} w={38} h={48} state="empty" />}
    </Drawing>
    <p className="op-readout" aria-live="polite">{state.feedback} {complete ? `Complete: sorted keys; ${state.stable ? 'original tie order B, C, E preserved' : 'original tie order changed'}.` : ''}</p>
    <div className="op-controls">
      <button type="button" disabled={state.left === mergeRecords.left.length} onClick={() => setState(mergeChoice(state, 'left'))}>Take earlier head</button>
      <button type="button" disabled={state.right === mergeRecords.right.length} onClick={() => setState(mergeChoice(state, 'right'))}>Take later head</button>
      <button type="button" onClick={() => setState(initialMergeState())}>Reset</button>
    </div>
  </section>;
}

const PAIR_VALUES = [1, 2, 4, 5, 7, 9];

export function PairEliminationLab() {
  const [target, setTarget] = useState(11);
  const [step, setStep] = useState(0);
  const model = pairTrace(PAIR_VALUES, target);
  const state = model.steps[Math.min(step, model.steps.length - 1)];
  const X0 = 64;
  const Y0 = 48;
  const C = 44;
  const label = `Candidate pairs i < j for values ${PAIR_VALUES.join(', ')} and target ${target}. ${state.action === 'absent' ? 'Every pair is eliminated.' : `Current pair i = ${state.left}, j = ${state.right}, sum ${state.sum}.`}`;
  return <section className="op-lab nt-lab" aria-label="Pair elimination investigation">
    <Drawing w={340} h={316} label={label}>
      <text x="44" y="16" textAnchor="middle" className="t13 is-dim">j</text>
      <text x="16" y="38" textAnchor="middle" className="t13 is-dim">i</text>
      {PAIR_VALUES.map((value, index) => <g key={`col-${index}`}>
        <text x={X0 + index * C + C / 2} y="16" textAnchor="middle" className="t13 is-faint">{index}</text>
        <text x={X0 + index * C + C / 2} y="38" textAnchor="middle" className={`t15 is-bold${index === state.right && state.action !== 'absent' ? ' is-blue' : ''}`}>{value}</text>
        <text x="16" y={Y0 + index * C + 27} textAnchor="middle" className="t13 is-faint">{index}</text>
        <text x="44" y={Y0 + index * C + 27} textAnchor="middle" className={`t15 is-bold${index === state.left && state.action !== 'absent' ? ' is-amber' : ''}`}>{value}</text>
      </g>)}
      {PAIR_VALUES.flatMap((value, row) => PAIR_VALUES.map((other, column) => {
        if (row >= column) return null;
        const x = X0 + column * C + 2;
        const y = Y0 + row * C + 2;
        const candidate = row >= state.left && column <= state.right && state.action !== 'absent';
        const current = candidate && row === state.left && column === state.right;
        return <g key={`${row}-${column}`}>
          <rect x={x} y={y} width={C - 4} height={C - 4} rx="3" className={`op-cell${current ? ' is-active' : candidate ? '' : ' is-proved'}`} />
          {candidate ? <text x={x + (C - 4) / 2} y={y + 25} textAnchor="middle" className={`t14${current ? ' is-bold is-amber' : ''}`}>{value + other}</text> : <Strike cx={x + (C - 4) / 2} cy={y + (C - 4) / 2} />}
        </g>;
      }))}
    </Drawing>
    <p className="op-readout" aria-live="polite" data-pair-action={state.action}>
      {state.action === 'absent' ? 'The pointers met. No pair of distinct remaining indices exists.' : `left = ${state.left} (${PAIR_VALUES[state.left]}), right = ${state.right} (${PAIR_VALUES[state.right]}): sum ${state.sum}. `}
      {state.action === 'left' && `Even its largest remaining partner is too small, so every pair in row ${state.left} fails: discard that row.`}
      {state.action === 'right' && `Even its smallest remaining partner is too large, so every pair in column ${state.right} fails: discard that column.`}
      {state.action === 'found' && 'A matching pair is found. The task asks for one pair, so we stop.'}
    </p>
    <Stepper step={Math.min(step, model.steps.length - 1)} count={model.steps.length} setStep={setStep} onReset={() => { setTarget(11); setStep(0); }} />
    <div className="op-controls"><label>Target sum: {target}<input aria-label="Pair target" type="range" min="0" max="20" value={target} onChange={event => { setTarget(Number(event.target.value)); setStep(0); }} /></label></div>
  </section>;
}

const WINDOW_INPUTS = { positive: { label: '[2, 1, 3, 2, 4]', values: [2, 1, 3, 2, 4] }, zeros: { label: '[0, 0, 5]', values: [0, 0, 5] }, empty: { label: 'empty []', values: [] } };

export function MovingWindowLab() {
  const [input, setInput] = useState('positive');
  const [target, setTarget] = useState(6);
  const [step, setStep] = useState(0);
  const model = windowTrace(WINDOW_INPUTS[input].values, target);
  const state = model.steps[Math.min(step, model.steps.length - 1)];
  const G = gap => 30 + gap * 56;
  const meets = state.left === state.right;
  const label = `${model.values.length ? `Values ${model.values.join(', ')}` : 'An empty array'}. Window [${state.left},${state.right}) with sum ${state.total}.`;
  return <section className="op-lab nt-lab" aria-label="Moving window investigation">
    <Drawing w={340} h={150} label={label}>
      {Array.from({ length: model.values.length + 1 }, (_, gap) => <g key={gap}>
        <line x1={G(gap)} x2={G(gap)} y1="46" y2="98" className={`op-tick${gap === state.left ? ' is-open' : gap === state.right ? ' is-blue' : ''}`} />
        <text x={G(gap)} y="114" textAnchor="middle" className="t13 is-faint">{gap}</text>
      </g>)}
      {model.values.map((value, index) => <Cell key={index} x={G(index) + 3} y={50} w={50} h={44} value={value} state={index >= state.left && index < state.right ? 'window' : index < state.left ? 'proved' : ''} />)}
      {!meets && <Bracket x1={G(state.left) + 4} x2={G(state.right) - 4} y={122} label={`sum ${state.total}`} hue="amber" />}
      {meets
        ? <Tag cx={G(state.left)} y={4} text="left = right" toY={46} />
        : <><Tag cx={G(state.left)} y={4} text="left" toY={46} /><Tag cx={G(state.right)} y={4} text="right" hue="blue" toY={46} /></>}
    </Drawing>
    <p className="op-readout" aria-live="polite" data-window-step={step}>{model.values.length ? state.note : 'Empty input: there is no nonempty candidate.'} Sum {state.total}. Best so far: {state.best ? `[${state.best[0]},${state.best[1]}), length ${state.best[1] - state.best[0]}` : 'none'}.</p>
    <Stepper step={Math.min(step, model.steps.length - 1)} count={model.steps.length} setStep={setStep} onReset={() => { setInput('positive'); setTarget(6); setStep(0); }} />
    <div className="op-controls">
      <label>Values<select aria-label="Window input" value={input} onChange={event => { setInput(event.target.value); setStep(0); }}>{Object.entries(WINDOW_INPUTS).map(([name, option]) => <option key={name} value={name}>{option.label}</option>)}</select></label>
      <label>Required sum: {target}<input aria-label="Window target" type="range" min="1" max="15" value={target} onChange={event => { setTarget(Number(event.target.value)); setStep(0); }} /></label>
    </div>
  </section>;
}

export function FeasibleRateLab() {
  const [speed, setSpeed] = useState(3);
  const [budget, setBudget] = useState(6);
  const state = rateState(speed, budget);
  const search = rateSearch(budget);
  const U = 24;
  const label = `Rate ${speed} units per slot. ${rateJobs.map((job, index) => `Job ${index + 1}, ${job} units, needs ${state.slots[index]} ${state.slots[index] === 1 ? 'slot' : 'slots'}`).join('; ')}.`;
  return <section className="op-lab nt-lab" aria-label="Feasible rate investigation">
    <Drawing w={340} h={216} label={label}>
      <defs><pattern id="op-idle-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#6f6552" strokeWidth="1.4" /></pattern></defs>
      {rateJobs.map((job, row) => {
        const y = row * 72;
        const count = state.slots[row];
        return <g key={row}>
          <text x="4" y={y + 16} className="t14 is-dim">Job {row + 1}: {job} units → {count} {count === 1 ? 'slot' : 'slots'}</text>
          {Array.from({ length: count }, (_, slot) => {
            const used = Math.min(speed, job - slot * speed);
            const x = 4 + slot * speed * U;
            return <g key={slot}>
              <rect x={x} y={y + 24} width={used * U - (used === speed ? 4 : 0)} height="34" className="op-used" />
              {used < speed && <rect x={x + used * U} y={y + 24} width={(speed - used) * U - 4} height="34" fill="url(#op-idle-hatch)" className="op-idle" />}
              <rect x={x} y={y + 24} width={speed * U - 4} height="34" rx="2" className="op-slot" />
              <text x={x + (used * U - (used === speed ? 4 : 0)) / 2} y={y + 46} textAnchor="middle" className="t14 is-bold is-amber">{used}</text>
            </g>;
          })}
        </g>;
      })}
    </Drawing>
    <p className="op-readout" aria-live="polite" data-rate-total={state.total}>Rate {speed}: {state.slots.join(' + ')} = {state.total} slots, which {state.feasible ? 'fits' : 'exceeds'} the budget of {budget}. Smallest rate that fits: {search.answer ?? 'none; each job needs at least one slot'}.</p>
    <div className="op-rates" role="group" aria-label="Candidate rates">{search.options.map(option => <button type="button" key={option.speed} aria-pressed={speed === option.speed} onClick={() => setSpeed(option.speed)}><strong>{option.speed}</strong><span>{option.feasible ? 'fits' : 'too slow'}</span></button>)}</div>
    <div className="op-controls"><label>Available slots: {budget}<input aria-label="Rate budget" type="range" min="2" max="10" value={budget} onChange={event => setBudget(Number(event.target.value))} /></label></div>
  </section>;
}
