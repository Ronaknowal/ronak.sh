import { useId, useState } from 'react';
import { compactionTrace, euclidTrace, parseProofValues, partitionTrace, searchClaim, searchObligations, searchProofTrace } from '../../data/algorithm-correctness-models.js';
import { Investigation, Stepper } from './LessonInvestigation.jsx';
import { Arrow, Cell, Drawing, Markers, PartitionRow, Regions, SearchStrip, Tag, cellLeft, fmt, gapX, layoutRegions } from './AlgorithmCorrectnessFigures.jsx';
import './algorithm-correctness-figures.css';

/* Labs for Algorithm Correctness, Loop Invariants & Termination. Each sits inline under the shared
   Investigation wrapper (no frame; title kept as the accessible name only): drawing, then one control
   row and the stepper, then one live sentence. The lesson prose states each lab's question first. */
function validateTarget(draft) {
  if (!/^-?\d+$/.test(draft.trim())) throw new Error('Use an integer from −20 to 20.');
  const target = Number(draft);
  if (target < -20 || target > 20) throw new Error('Use an integer from −20 to 20.');
  return target;
}
const listText = values => (values.length ? values.map(fmt).join(', ') : 'empty');

/** §2: step the ordinary search and watch the boundary and its two regions. */
export function SearchInvariantLab() {
  const [draft, setDraft] = useState('4, 9, 2, 9');
  const [targetDraft, setTargetDraft] = useState('9');
  const [values, setValues] = useState([4, 9, 2, 9]);
  const [target, setTarget] = useState(9);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState('');
  const states = searchProofTrace(values, target, false);
  const step = Math.min(position, states.length - 1);
  const state = states[step];
  const current = state.finished ? (state.result >= 0 ? state.result : null) : (state.index < values.length ? state.index : null);
  function apply(event) {
    event.preventDefault();
    try {
      const nextValues = parseProofValues(draft);
      const nextTarget = validateTarget(targetDraft);
      setValues(nextValues);
      setTarget(nextTarget);
      setPosition(0);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setDraft('4, 9, 2, 9');
    setTargetDraft('9');
    setValues([4, 9, 2, 9]);
    setTarget(9);
    setPosition(0);
    setError('');
  }
  const sentence = !state.finished
    ? `${state.action} The measure n − i is ${state.variant}.`
    : state.result >= 0
      ? `${state.action} Every earlier position is in the rejected region, so ${state.result} is the first match.`
      : `${state.action} The rejected region is now the whole list, so −1 is justified.`;
  return <Investigation id="search-invariant" kicker="Investigation" title="Which positions have actually been ruled out?">
    <div className="ac-lab">
      <SearchStrip values={values} target={target} index={state.index} current={current} label={`Search for ${fmt(target)} in ${listText(values)}. Boundary i = ${state.index}; positions before it are rejected and the rest are unknown.`} />
      <form onSubmit={apply} className="ac-controls">
        <label className="is-wide">Values (up to eight, −20 to 20)<input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Empty list is allowed" /></label>
        <label>Target<input value={targetDraft} onChange={event => setTargetDraft(event.target.value)} /></label>
        <button type="submit">Apply</button>
      </form>
      {error && <p role="alert" className="ac-alert">{error} The last applied input remains active.</p>}
      <Stepper step={step} count={states.length} setStep={setPosition} onReset={reset} />
      <p className="ac-readout" aria-live="polite" data-result="search-action">{sentence}</p>
    </div>
  </Investigation>;
}

const CANDIDATE_INPUTS = {
  present: { values: [4, 9, 2, 9], target: 9, text: '4, 9, 2, 9; target 9' },
  absent: { values: [4, 2, 7], target: 9, text: '4, 2, 7; target 9' },
  empty: { values: [], target: 9, text: 'empty; target 9' }
};
const CLAIMS = {
  prefix: 'No target in [0, i)',
  bounds: 'Bounds only',
  whole: 'No target anywhere'
};

/** §3: which boundary states does a candidate claim admit, and does any admitted state break an obligation? */
export function InvariantCandidateLab() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [inputName, setInputName] = useState('present');
  const [claim, setClaim] = useState('prefix');
  const [rule, setRule] = useState('ordinary');
  const { values, target } = CANDIDATE_INPUTS[inputName];
  const skip = rule === 'faulty';
  const result = searchObligations(values, target, claim, skip);
  const n = values.length;
  const W = 350;
  const cellY = 44;
  const admitted = Array.from({ length: n + 1 }, (_, k) => searchClaim(values, target, k, claim));
  const rings = new Set();
  const missed = new Set();
  if (result.initialization) rings.add(0);
  if (result.preservation) rings.add(result.preservation.index);
  if (result.matchExit) { rings.add(result.matchExit.index); missed.add(result.matchExit.earlier); }
  if (result.absentExit) { rings.add(result.absentExit.index); missed.add(result.absentExit.missed); }
  const items = [
    ['initialization', 'Initialize', w => `the claim is false at i = ${w.index}, the starting state.`],
    ['preservation', 'Preserve', w => `admitted i = ${w.index} is not a match, but the update moves to i = ${w.next}, where the claim is false.`],
    ['matchExit', 'Exit: match', w => `admitted i = ${w.index} returns ${w.index}, but position ${w.earlier} matches earlier.`],
    ['absentExit', 'Exit: guard false', w => `admitted i = ${w.index} returns −1, but position ${w.missed} matches.`]
  ];
  const label = `${CANDIDATE_INPUTS[inputName].text}. Claim: ${CLAIMS[claim]}. Admitted boundaries: ${admitted.map((ok, k) => (ok ? k : null)).filter(k => k !== null).join(', ') || 'none'}.${rings.size ? ` Counterexample at boundary ${[...rings].join(', ')}.` : ''}`;
  return <Investigation id="invariant-candidates" kicker="Investigation" title="Which candidate claim survives every obligation?">
    <div className="ac-lab">
      <Drawing w={W} h={cellY + 104} label={label}>
        <Markers id={id} />
        {values.map((value, k) => <Cell key={k} x={cellLeft(k)} y={cellY} value={fmt(value)} state={missed.has(k) ? 'missed' : ''} />)}
        {values.map((_, k) => <text key={k} x={cellLeft(k) + 16} y={cellY + 56} textAnchor="middle" className="t13 is-faint">{k}</text>)}
        {admitted.map((_, k) => <line key={`t${k}`} x1={gapX(k)} y1={cellY - 4} x2={gapX(k)} y2={cellY + 44} className="ac-tick" />)}
        {result.preservation && <Arrow id={id} d={`M${gapX(result.preservation.index) + 3} 18 C${gapX(result.preservation.index) + 10} 2 ${gapX(result.preservation.next) - 10} 2 ${gapX(result.preservation.next) - 3} 18`} hue="rose" dashed />}
        {admitted.map((ok, k) => <circle key={`d${k}`} cx={gapX(k)} cy="28" r={ok ? 5 : 4.4} className={ok ? 'ac-dot is-amber' : 'ac-dot is-open'} />)}
        {[...rings].map(k => <circle key={`r${k}`} cx={gapX(k)} cy="28" r="9.5" className="ac-ring" />)}
        {n === 0 && <text x={gapX(0) + 14} y={cellY + 26} className="t13 is-dim">empty list: only boundary 0</text>}
        <circle cx="12" cy={cellY + 82} r="5" className="ac-dot is-amber" />
        <text x="22" y={cellY + 87} className="t13 is-dim">claim true</text>
        <circle cx="116" cy={cellY + 82} r="4.4" className="ac-dot is-open" />
        <text x="126" y={cellY + 87} className="t13 is-dim">claim false</text>
        <circle cx="228" cy={cellY + 82} r="8" className="ac-ring" />
        <text x="242" y={cellY + 87} className="t13 is-rose">fails here</text>
      </Drawing>
      <div className="ac-controls">
        <label className="is-wide">Input<select value={inputName} onChange={event => setInputName(event.target.value)}>{Object.entries(CANDIDATE_INPUTS).map(([key, option]) => <option key={key} value={key}>{option.text}</option>)}</select></label>
        <label className="is-wide">Candidate claim<select value={claim} onChange={event => setClaim(event.target.value)}>{Object.entries(CLAIMS).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
        <label className="is-wide">Update on a mismatch<select value={rule} onChange={event => setRule(event.target.value)}><option value="ordinary">i ← i + 1</option><option value="faulty">faulty jump: i ← min(i + 2, n)</option></select></label>
      </div>
      <p className="ac-note">Each obligation is checked at all {result.examined} boundaries of this input; a finite check, not a proof for every list.</p>
      <ul className="ac-obligations" aria-live="polite" data-result="candidate-obligations">{items.map(([key, name, message]) => <li key={key}><b>{name}:</b> {result[key] ? <span className="is-fail">✗ {message(result[key])}</span> : <span className="is-pass">✓ no counterexample</span>}</li>)}</ul>
    </div>
  </Investigation>;
}

/** Stable compaction drawn as the fixed original A₀ above the working array, with read and write tags. */
function CompactionDrawing({ original, state, label }) {
  const W = 350;
  const x0 = 14;
  const n = original.length;
  const cx = k => cellLeft(k, x0) + 16;
  const topY = 22;
  const botY = 128;
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const counts = {};
  original.forEach(item => { counts[item.value] = (counts[item.value] || 0) + 1; });
  const palette = ['blue', 'rose', 'violet', 'cream'];
  const hues = {};
  let next = 0;
  original.forEach(item => { if (item.kept && counts[item.value] > 1) hues[item.origin] = palette[next++ % palette.length]; });
  const layout = layoutRegions([
    { x1: gapX(0, x0), x2: gapX(state.write, x0), text: 'kept' },
    { x1: gapX(state.write, x0), x2: gapX(state.read, x0), text: 'gap', style: 'dashed' },
    { x1: gapX(state.read, x0), x2: gapX(n, x0), text: 'unread' }
  ], W);
  const height = botY + 85 + layout.maxTier * 16 + 8;
  const copy = state.destination !== null && state.source !== null;
  return <Drawing w={W} h={height} label={label}>
    <Markers id={id} />
    <text x={x0} y="14" className="t13 is-dim">A₀, the original (proof reference only)</text>
    {original.map((item, k) => <Cell key={`o${k}`} x={cellLeft(k, x0)} y={topY} value={fmt(item.value)} sub={`#${item.origin}`} hue={hues[item.origin] || ''} state={k === state.source ? 'active' : ''} />)}
    {copy && <Arrow id={id} d={cx(state.source) === cx(state.destination) ? `M${cx(state.source)} 63 V125` : `M${cx(state.source)} 63 V68 H${cx(state.destination)} V125`} hue="amber" dashed />}
    {state.working.map((item, k) => {
      const zone = k < state.write ? 'output' : k < state.read ? 'stale' : '';
      return <Cell key={`w${k}`} x={cellLeft(k, x0)} y={botY} value={fmt(item.value)} sub={`#${item.origin}`} hue={hues[item.origin] || ''} state={k === state.destination ? 'active' : zone} />;
    })}
    {state.working.map((_, k) => <text key={`i${k}`} x={cx(k)} y={botY + 56} textAnchor="middle" className="t13 is-faint">{k}</text>)}
    <Tag cx={cx(state.write)} y={100} text="write" hue="blue" toY={botY - 2} W={W} />
    <Tag cx={cx(state.read)} y={76} text="read" toY={state.read === state.write ? 100 : botY - 2} W={W} />
    {n === 0 ? <text x={x0} y={botY + 26} className="t13 is-dim">empty list: every region is empty</text> : <Regions layout={layout} y={botY + 64} />}
  </Drawing>;
}
function compactionLabel(trace, state) {
  return `Original ${listText(trace.original.map(item => item.value))}. Working array ${listText(state.working.map(item => item.value))}. read = ${state.read}, write = ${state.write}: kept prefix [0, ${state.write}), gap [${state.write}, ${state.read}), unread suffix [${state.read}, ${trace.original.length}).`;
}
function withKept(trace, removed) {
  return trace.original.map(item => ({ ...item, kept: item.value !== removed }));
}

/** §4: a mid-trace snapshot of compaction, drawn before the invariant clauses are listed. */
export function CompactionSnapshotFigure() {
  const values = [5, 0, 5, 2, 0, 7];
  const trace = compactionTrace(values, 0);
  const state = trace.states[3];
  return <figure className="ac-figure" aria-label="Stable compaction after three reads">
    <CompactionDrawing original={withKept(trace, 0)} state={state} label={compactionLabel(trace, state)} />
    <figcaption>Removing 0s from 5, 0, 5, 2, 0, 7, three positions have been read. The upper row is the original A₀, and each #k names one original occurrence: the blue 5 is #0 and the rose 5 is #2. The lower row is the array itself. The dashed arrow shows the last copy, #2 into slot 1. The kept prefix holds #0 and #2 in order. The dashed gap cell no longer matters, and the unread suffix still matches A₀.</figcaption>
  </figure>;
}

/** §4: step stable compaction on any short list. */
export function CompactionInvariantLab() {
  const [draft, setDraft] = useState('5, 0, 5, 2, 0, 7');
  const [removedDraft, setRemovedDraft] = useState('0');
  const [values, setValues] = useState([5, 0, 5, 2, 0, 7]);
  const [removed, setRemoved] = useState(0);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState('');
  const trace = compactionTrace(values, removed);
  const step = Math.min(position, trace.states.length - 1);
  const state = trace.states[step];
  function apply(event) {
    event.preventDefault();
    try {
      const nextValues = parseProofValues(draft);
      const nextRemoved = validateTarget(removedDraft);
      setValues(nextValues);
      setRemoved(nextRemoved);
      setPosition(0);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setDraft('5, 0, 5, 2, 0, 7');
    setRemovedDraft('0');
    setValues([5, 0, 5, 2, 0, 7]);
    setRemoved(0);
    setPosition(0);
    setError('');
  }
  const kept = state.working.slice(0, state.write).map(item => fmt(item.value));
  const holds = state.boundsValid && state.prefixValid && state.unreadValid;
  const sentence = `${state.action} Logical result so far: [${kept.join(', ')}]. ${holds ? 'All three invariant clauses hold.' : 'An invariant clause fails.'}${state.read === values.length ? ` Return ${state.write}; slots from ${state.write} onward are unspecified.` : ''}`;
  return <Investigation id="compaction-invariant" kicker="Investigation" title="Overwrite only storage that is no longer needed">
    <div className="ac-lab">
      <CompactionDrawing original={withKept(trace, removed)} state={state} label={compactionLabel(trace, state)} />
      <form onSubmit={apply} className="ac-controls">
        <label className="is-wide">Values (up to eight, −20 to 20)<input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Empty list is allowed" /></label>
        <label>Value to remove<input value={removedDraft} onChange={event => setRemovedDraft(event.target.value)} /></label>
        <button type="submit">Apply</button>
      </form>
      {error && <p role="alert" className="ac-alert">{error} The last applied input remains active.</p>}
      <Stepper step={step} count={trace.states.length} setStep={setPosition} onReset={reset} />
      <p className="ac-readout" aria-live="polite" data-result="compaction-action">{sentence}</p>
    </div>
  </Investigation>;
}

/** §5: step the four-region partition, with the correct or the faulty update after a swap from high. */
export function PartitionInvariantLab() {
  const [draft, setDraft] = useState('1, 2, 0');
  const [values, setValues] = useState([1, 2, 0]);
  const [faulty, setFaulty] = useState(false);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState('');
  const states = partitionTrace(values, faulty);
  const step = Math.min(position, states.length - 1);
  const state = states[step];
  function apply(event) {
    event.preventDefault();
    try {
      setValues(parseProofValues(draft, { categories: true }));
      setPosition(0);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setDraft('1, 2, 0');
    setValues([1, 2, 0]);
    setFaulty(false);
    setPosition(0);
    setError('');
  }
  const incoming = !faulty && state.action.startsWith('Category 2') ? state.middle : null;
  const cells = state.working.map((item, k) => ({ value: item.value, sub: `#${item.origin}`, active: state.changed.includes(k), mark: k === incoming ? '?' : '' }));
  const failed = Object.entries(state.checks).filter(([, ok]) => !ok).map(([key]) => ({ bounds: 'ordered boundaries', zero: 'the 0s region', one: 'the 1s region', two: 'the 2s region', occurrences: 'occurrence conservation' })[key]);
  const done = step === states.length - 1;
  const sentence = `${state.action} ${failed.length ? `The claim fails for ${failed.join(' and ')}.` : `All regions hold; ${state.variant} unknown ${state.variant === 1 ? 'cell remains' : 'cells remain'}.`}${done ? (failed.length ? ' The loop ended, but termination did not establish correctness.' : ' The unknown region is empty, so the array is grouped.') : ''}`;
  return <Investigation id="partition-invariant" kicker="Investigation" title="What do you know about the swapped-in occurrence?">
    <div className="ac-lab">
      <PartitionRow cells={cells} low={state.low} middle={state.middle} high={state.high} label={`Categories ${listText(state.working.map(item => item.value))}. low = ${state.low}, middle = ${state.middle}, high = ${state.high}.`} />
      <form onSubmit={apply} className="ac-controls">
        <label className="is-wide">Categories (up to eight of 0, 1, 2)<input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Empty list is allowed" /></label>
        <button type="submit">Apply</button>
        <label className="is-wide">After swapping in from high<select value={faulty ? 'faulty' : 'correct'} onChange={event => { setFaulty(event.target.value === 'faulty'); setPosition(0); }}><option value="correct">keep middle</option><option value="faulty">faulty: also advance middle</option></select></label>
      </form>
      {error && <p role="alert" className="ac-alert">{error} The last valid categories remain active.</p>}
      <Stepper step={step} count={states.length} setStep={setPosition} onReset={reset} />
      <p className="ac-readout" aria-live="polite" data-result="partition-action">{sentence}</p>
    </div>
  </Investigation>;
}

/** Euclid as tiled multiples: each row is a drawn to one shared scale, q tiles of b plus the amber remainder. */
function EuclidRows({ states, upto }) {
  const rows = states.slice(0, upto + 1);
  const W = 350;
  const span = 325;
  const scale = span / Math.max(states[0].a, states[0].b, 1);
  const pitch = 50;
  return <Drawing w={W} h={10 + rows.length * pitch} label={rows.map(row => (row.terminal ? `(${row.a}, 0): return ${row.a}` : `${row.a} = ${row.quotient} × ${row.b} + ${row.remainder}`)).join('; ')}>
    {rows.map((row, k) => {
      const y = 6 + k * pitch;
      if (row.terminal) return <text key={k} x="10" y={y + 16} className="t13 is-bold is-amber">({row.a}, 0): b = 0, so return {row.a}</text>;
      const tile = row.b * scale;
      const remainderX = 10 + row.quotient * tile;
      const remainderW = row.remainder * scale;
      const remainderText = String(row.remainder);
      const fitsInside = remainderW >= remainderText.length * 8 + 6;
      const fitsAfter = remainderX + remainderW + 6 + remainderText.length * 8 <= W - 2;
      return <g key={k}>
        <text x="10" y={y + 12} className="t13">{row.a} = {row.quotient} × {row.b} + {row.remainder}</text>
        {Array.from({ length: row.quotient }, (_, j) => <rect key={j} x={10 + j * tile} y={y + 18} width={tile} height="22" className="ac-block" />)}
        {tile >= String(row.b).length * 8 + 6 && Array.from({ length: row.quotient }, (_, j) => <text key={`l${j}`} x={10 + (j + 0.5) * tile} y={y + 34} textAnchor="middle" className="t13 is-dim">{row.b}</text>)}
        {row.remainder > 0 && <rect x={remainderX} y={y + 18} width={remainderW} height="22" className="ac-block is-remainder" />}
        {row.remainder > 0 && (fitsInside
          ? <text x={remainderX + remainderW / 2} y={y + 34} textAnchor="middle" className="t13 is-bold is-dark">{row.remainder}</text>
          : fitsAfter && <text x={remainderX + remainderW + 5} y={y + 34} className="t13 is-bold is-amber">{row.remainder}</text>)}
      </g>;
    })}
  </Drawing>;
}

/** §6: Euclid preserves the common divisors while the second coordinate falls. */
export function EuclidTerminationLab() {
  const [firstDraft, setFirstDraft] = useState('84');
  const [secondDraft, setSecondDraft] = useState('30');
  const [pair, setPair] = useState([84, 30]);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState('');
  const states = euclidTrace(...pair);
  const step = Math.min(position, states.length - 1);
  const state = states[step];
  function apply(event) {
    event.preventDefault();
    try {
      if (![firstDraft, secondDraft].every(value => /^\d+$/.test(value.trim()))) throw new Error('Use two whole numbers from 0 to 96.');
      const next = [Number(firstDraft), Number(secondDraft)];
      euclidTrace(...next);
      setPair(next);
      setPosition(0);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setFirstDraft('84');
    setSecondDraft('30');
    setPair([84, 30]);
    setPosition(0);
    setError('');
  }
  const sentence = state.terminal
    ? `b = 0, so return a = ${state.a}. The second coordinate went ${states.map(entry => entry.b).join(' → ')}.`
    : `${state.a} = ${state.quotient} × ${state.b} + ${state.remainder}, with 0 ≤ ${state.remainder} < ${state.b}. Next pair (${state.b}, ${state.remainder}): the measure b falls from ${state.b} to ${state.remainder}.`;
  return <Investigation id="euclid-termination" kicker="Investigation" title="Preserve the answer while shrinking the question">
    <div className="ac-lab">
      <EuclidRows states={states} upto={step} />
      <p className="ac-note">Common positive divisors of ({state.a}, {state.b}):</p>
      <ul className="ac-divisors" data-result="euclid-divisors">{state.commonDivisors.map(divisor => <li key={divisor}>{divisor}</li>)}</ul>
      <form onSubmit={apply} className="ac-controls">
        <label>First number (0 to 96)<input value={firstDraft} onChange={event => setFirstDraft(event.target.value)} /></label>
        <label>Second number (0 to 96)<input value={secondDraft} onChange={event => setSecondDraft(event.target.value)} /></label>
        <button type="submit">Apply</button>
      </form>
      {error && <p role="alert" className="ac-alert">{error} The last pair remains active.</p>}
      <Stepper step={step} count={states.length} setStep={setPosition} onReset={reset} />
      <p className="ac-readout" aria-live="polite" data-result="euclid-equation">{sentence}</p>
    </div>
  </Investigation>;
}
