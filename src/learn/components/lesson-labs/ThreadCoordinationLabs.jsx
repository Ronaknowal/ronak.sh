import { useState } from "react";
import { MechanismLab } from "./MechanismLab.jsx";
import { raceSchedule, raceBlocked, initialLocks, lockStep, deadlocked, conditionTrace } from "../../data/thread-coordination-models.js";
import { InterleavingTimeline, ConditionDrawing, AllocationGraph } from "./ThreadDrawings.jsx";

/* Each lab draws its state first, then one row of controls, then one live sentence. */

const RACE_OPENING = { false: "ABABAB", true: "AAABBB" };

export function ThreadRaceLab() {
  const [locked, setLocked] = useState(false), [order, setOrder] = useState(RACE_OPENING.false);
  const state = raceSchedule(order, locked), done = state.events.length === 6;
  const lost = state.events.find(e => e.lost), last = state.log.at(-1);
  const sentence = !state.events.length ? "No steps yet. Advance A or B to place the first step."
    : done ? (lost ? `Finished: two increments ran but the counter is ${state.value}. ${lost.id}'s write replaced a result it never read.` : `Finished: the counter is ${state.value}, so both increments were kept.`)
    : last;
  const button = id => {
    const w = state.workers[id], blocked = raceBlocked(state, id);
    return <button type="button" key={id} disabled={w.phase === 3 || blocked} onClick={() => setOrder(order + id)}>{w.phase === 3 ? `${id} finished` : blocked ? `${id} waits for lock` : `Advance ${id}`}</button>;
  };
  return <MechanismLab id="thread-race" title="Schedule two increments, with and without a lock">
    <figure className="thd-figure"><InterleavingTimeline events={state.events} locked={locked} visual="thread-race-lab" /></figure>
    <div className="thd-controls">
      {button("A")}{button("B")}
      <button type="button" onClick={() => setOrder("")}>Start over</button>
      <label>Protocol <select value={String(locked)} onChange={e => { const next = e.target.value === "true"; setLocked(next); setOrder(RACE_OPENING[next]); }}><option value="false">no lock</option><option value="true">one lock</option></select></label>
    </div>
    <p className="thd-readout" aria-live="polite">{sentence}</p>
  </MechanismLab>;
}

export function ThreadConditionLab() {
  const [scenario, setScenario] = useState("item"), [step, setStep] = useState(2);
  const states = conditionTrace(scenario), stage = states[step];
  return <MechanismLab id="thread-condition" title="A notification is not an item">
    <figure className="thd-figure"><ConditionDrawing stage={stage} previous={states[step - 1]} /></figure>
    <div className="thd-controls">
      <button type="button" disabled={!step} onClick={() => setStep(step - 1)}>Back</button>
      <span className="thd-step">Step {step + 1} of {states.length}</span>
      <button type="button" disabled={step === states.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
      <label>Scenario <select value={scenario} onChange={e => { setScenario(e.target.value); setStep(0); }}><option value="empty">notify while empty</option><option value="item">publish one item</option><option value="stolen">a second consumer</option></select></label>
    </div>
    <p className="thd-readout" aria-live="polite">{stage.action}</p>
  </MechanismLab>;
}

const LOCK_OPENING = "AB";
const replayLocks = (order, ordered) => order.split("").reduce((state, id) => lockStep(state, id), initialLocks(ordered));

export function ThreadDeadlockLab() {
  const [ordered, setOrdered] = useState(false), [order, setOrder] = useState(LOCK_OPENING);
  const state = replayLocks(order, ordered), cycle = deadlocked(state);
  const sentence = cycle ? "Deadlock: A holds L1 and waits for L2, while B holds L2 and waits for L1. The arrows close the loop A → L2 → B → L1 → A, so neither worker can reach its release."
    : Object.values(state.workers).every(w => w.pc === 3) ? "Both workers finished and released both locks."
    : state.log.at(-1) || "No lock is held yet. Advance A or B.";
  const button = id => {
    const w = state.workers[id], stuck = w.waiting && state.owners[w.waiting];
    return <button type="button" key={id} disabled={w.pc === 3 || cycle || Boolean(stuck)} onClick={() => setOrder(order + id)}>{w.pc === 3 ? `${id} finished` : stuck ? `${id} waits for ${w.waiting}` : `Advance ${id}`}</button>;
  };
  return <MechanismLab id="thread-deadlock" title="Turn waiting into a cycle, then break it">
    <figure className="thd-figure"><AllocationGraph state={state} cycle={cycle} /></figure>
    <div className="thd-controls">
      {button("A")}{button("B")}
      <button type="button" onClick={() => setOrder("")}>Start over</button>
      <label>Lock order <select value={String(ordered)} onChange={e => { const next = e.target.value === "true"; setOrdered(next); setOrder(LOCK_OPENING); }}><option value="false">opposite</option><option value="true">same</option></select></label>
    </div>
    <p className="thd-readout" aria-live="polite">{sentence}</p>
  </MechanismLab>;
}
