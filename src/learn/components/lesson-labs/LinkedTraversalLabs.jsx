import { useMemo, useState } from 'react';
import { chainSuccessors, linkedCycleTrace, middleSplitState } from '../../data/linked-traversal-models.js';
import { Stepper } from './LessonInvestigation.jsx';
import { ChainFigure } from './LinkedListFigures.jsx';

const nodeName = index => index === null ? 'None' : `n${index}`;

function pointerTags(pairs) {
  const tags = {};
  pairs.forEach(([index, text, hue, slot]) => {
    if (index === null || index === undefined) return;
    (tags[index] ??= []).push([text, hue, slot]);
  });
  return tags;
}

function describe(next) {
  return next.map((target, index) => `n${index} → ${nodeName(target)}`).join(', ');
}

export function LinkedCycleLab() {
  const [length, setLength] = useState(7);
  const [entry, setEntry] = useState(2);
  const [step, setStep] = useState(0);
  const trace = useMemo(() => linkedCycleTrace(chainSuccessors(length, entry)), [length, entry]);
  const frame = trace.frames[step];
  return <section className="ll-lab nt-lab" data-traversal-lab="cycle" aria-label="Cycle meeting and entry investigation">
    {length ? <ChainFigure next={trace.next} tags={pointerTags([[frame.slow, 'slow', 'amber', 0], [frame.fast, 'fast', 'blue', 1]])} label={`Chain ${describe(trace.next)}. slow at ${nodeName(frame.slow)}, fast at ${nodeName(frame.fast)}.`} /> : <p className="ll-empty">head → ⊥ None: the chain is empty, so there is nothing to walk and no cycle.</p>}
    <p className="ll-readout" aria-live="polite">{frame.phase} · slow → {nodeName(frame.slow)} · fast → {nodeName(frame.fast)} · detection rounds {frame.rounds} · reset steps {frame.entrySteps}</p>
    <p className="ll-note">{frame.note}{frame.phase === 'detect' && ` Fast's intermediate hop was ${nodeName(frame.via)}.`}</p>
    <div className="ll-controls"><label>Number of nodes: {length}<input aria-label="Cycle node count" type="range" min="0" max="9" value={length} onChange={event => {
        const size = Number(event.target.value);
        setLength(size);
        setEntry(Math.min(entry, size - 1));
        setStep(0);
      }} /></label>
      <label>Tail's next points to<select aria-label="Cycle tail target" value={entry} onChange={event => {
          setEntry(Number(event.target.value));
          setStep(0);
        }}><option value="-1">None: no cycle</option>{Array.from({ length }, (_, index) => <option key={index} value={index}>n{index}</option>)}</select></label></div>
    <Stepper step={step} count={trace.frames.length} setStep={setStep} />
  </section>;
}

export function LinkedMiddleLab() {
  const [length, setLength] = useState(6);
  const [policy, setPolicy] = useState('second');
  const [cut, setCut] = useState(false);
  const state = middleSplitState(length, policy, cut);
  const final = state.frames.at(-1);
  const original = chainSuccessors(length, -1);
  return <section className="ll-lab nt-lab" data-traversal-lab="middle" aria-label="Middle convention and split investigation">
    {length ? <ChainFigure next={original} tags={pointerTags([[final.slow, 'slow', 'amber', 0], [final.fast, 'fast', 'blue', 1]])} label={`Original acyclic chain of ${length} nodes; the query stops with slow at ${nodeName(final.slow)} and fast at ${nodeName(final.fast)}.`} /> : <p className="ll-empty">head → ⊥ None: an empty chain has no middle, and a split returns two None references.</p>}
    <p className="ll-readout" aria-live="polite">{policy === 'second' ? 'Second-middle' : 'First-middle'} query returns {nodeName(state.middle)}. Pairs (slow, fast) after each round: {state.frames.map(row => `(${nodeName(row.slow)}, ${nodeName(row.fast)})`).join(' → ')}.</p>
    <div className="ll-controls"><label>Chain length: {length}<input aria-label="Middle chain length" type="range" min="0" max="9" value={length} onChange={event => setLength(Number(event.target.value))} /></label><label>Middle on even lengths<select aria-label="Middle policy" value={policy} onChange={event => setPolicy(event.target.value)}><option value="second">Second middle</option><option value="first">First middle</option></select></label>
      <label className="is-inline"><input type="checkbox" checked={cut} onChange={event => setCut(event.target.checked)} />Show the left-heavy cut</label></div>
    {cut && length > 0 && <>
      <ChainFigure next={state.next} tags={pointerTags([[state.leftHead, 'left', 'amber', 1], [state.rightHead, 'right', 'blue', 1]])} label={`After the left-heavy cut: ${describe(state.next)}. Left head ${nodeName(state.leftHead)}, right head ${nodeName(state.rightHead)}.`} />
      <p className="ll-note">Left head {nodeName(state.leftHead)} keeps {state.leftSize} {state.leftSize === 1 ? 'node' : 'nodes'}; right head {nodeName(state.rightHead)} keeps {state.rightSize}. {length > 1 ? `The one changed link is n${state.splitAfter}.next, saved as the right head before it became None.` : 'There is no nonempty right part, so no link changes.'} The middle query above does not change this split.</p>
    </>}
  </section>;
}
