import { useState } from "react";
import { cursorTrace, generatorTrace, pipelineTrace, teeSource, teeState } from "../../data/iterator-models.js";
import { CursorOwnershipMap, GeneratorFrameDrawing, PipelineDrawing, TeeBufferDrawing } from "./IteratorFigures.jsx";
import "./iterators.css";

// Labs sit in the reading flow: the drawing, then one row of controls, then one live sentence.

function Steps({ step, setStep, length }) {
  return <>
    <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</button>
    <button type="button" onClick={() => setStep(Math.min(length - 1, step + 1))} disabled={step === length - 1}>Next step</button>
    <button type="button" onClick={() => setStep(0)} disabled={step === 0}>Replay from start</button>
    <span className="itg-count" aria-label={`State ${step + 1} of ${length}`}>{step + 1} / {length}</span>
  </>;
}

function Select({ label, value, onChange, options }) {
  return <label className="itg-select">{label}<select value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>;
}

// Section 2: does b have its own next item? Opens after one call on each name.
export function CursorOwnershipLab() {
  const [shared, setShared] = useState(false), [empty, setEmpty] = useState(false), [step, setStep] = useState(2);
  const trace = cursorTrace(shared, empty), state = trace[Math.min(step, trace.length - 1)];
  return <div className="itg-lab" data-itg-lab="cursor-ownership" role="group" aria-label="Cursor ownership explorer">
    <CursorOwnershipMap state={state} shared={shared} />
    <div className="itg-row">
      <Select label="Make b by" value={String(shared)} onChange={v => { setShared(v === "true"); setStep(2); }} options={[["false", "b = iter(values)"], ["true", "b = a"]]} />
      <Select label="values" value={String(empty)} onChange={v => { setEmpty(v === "true"); setStep(2); }} options={[["false", "[18, 21, 24]"], ["true", "[]"]]} />
      <Steps step={step} setStep={setStep} length={trace.length} />
    </div>
    <ol className="itg-calls" aria-label="Values returned so far">
      {state.output.length ? state.output.map((text, i) => {
        const [name, value] = text.split(": ");
        return <li key={i} className={shared || name === "a" ? "is-a" : "is-b"}><code>{`next(${name})`}</code> <strong>{value}</strong></li>;
      }) : <li className="is-none">no calls yet</li>}
    </ol>
    <p className="itg-live" role="status">{state.note}</p>
  </div>;
}

// Section 3: where does execution wait after yield? Each script opens on its most telling state.
const FOCUS = { exhaust: 2, "close-started": 2, "close-created": 1 };
export function GeneratorFrameLab() {
  const [action, setAction] = useState("exhaust"), [step, setStep] = useState(FOCUS.exhaust);
  const trace = generatorTrace(action), state = trace[Math.min(step, trace.length - 1)];
  return <div className="itg-lab" data-itg-lab="generator-frame" role="group" aria-label="Generator frame explorer">
    <GeneratorFrameDrawing state={state} />
    <div className="itg-row">
      <Select label="The caller" value={action} onChange={v => { setAction(v); setStep(FOCUS[v]); }} options={[["exhaust", "calls next until the end"], ["close-started", "calls next once, then close()"], ["close-created", "calls close() before any next"]]} />
      <Steps step={step} setStep={setStep} length={trace.length} />
    </div>
    <p className="itg-live" role="status">{state.note}</p>
  </div>;
}

// Section 5: can one request read several lines? Opens on the finished trace.
export function PullPipelineLab() {
  const [limit, setLimit] = useState(2), [bad, setBad] = useState(false);
  const last = (l, b) => pipelineTrace(l, b).length - 1;
  const [step, setStep] = useState(last(2, false));
  const trace = pipelineTrace(limit, bad), state = trace[Math.min(step, trace.length - 1)];
  return <div className="itg-lab" data-itg-lab="pipeline" role="group" aria-label="Pull pipeline explorer">
    <PipelineDrawing state={state} />
    <div className="itg-row">
      <Select label="The consumer wants" value={String(limit)} onChange={v => { setLimit(Number(v)); setStep(last(Number(v), bad)); }} options={[["1", "1 reading"], ["2", "2 readings"]]} />
      <Select label="Line 3 holds" value={String(bad)} onChange={v => { setBad(v === "true"); setStep(last(limit, v === "true")); }} options={[["false", "24"], ["true", "bad"]]} />
      <Steps step={step} setStep={setStep} length={trace.length} />
    </div>
    <p className="itg-live" role="status">{state.note}</p>
  </div>;
}

// Section 7: how many values does tee keep? Opens after a has read twice, as in the program.
export function TeeBufferLab() {
  const [moves, setMoves] = useState("aa");
  const state = teeState(moves), n = teeSource.length, held = state.held.length;
  const behind = state.pos.a === state.pos.b ? null : state.pos.a < state.pos.b ? "a" : "b";
  const last = state.last;
  return <div className="itg-lab" data-itg-lab="tee-buffer" role="group" aria-label="tee buffer explorer">
    <TeeBufferDrawing state={state} />
    <div className="itg-row">
      <button type="button" onClick={() => setMoves(moves + "a")} disabled={state.pos.a >= n}>next(a)</button>
      <button type="button" onClick={() => setMoves(moves + "b")} disabled={state.pos.b >= n}>next(b)</button>
      <button type="button" onClick={() => setMoves(moves.slice(0, -1))} disabled={!moves}>Back</button>
      <button type="button" onClick={() => setMoves("")} disabled={!moves}>Start again</button>
      <span className="itg-count">{`held: ${held}`}</span>
    </div>
    <p className="itg-live" role="status">
      {last ? `next(${last.name}) returned ${last.value}${last.fromSource ? ", made by the source just now" : ", replayed from the buffer"}. ` : "Nothing has been read yet. "}
      {held ? `tee is keeping ${held} value${held === 1 ? "" : "s"} for ${behind}, the reader behind.` : "Both readers are level, so tee keeps nothing."}
    </p>
  </div>;
}
