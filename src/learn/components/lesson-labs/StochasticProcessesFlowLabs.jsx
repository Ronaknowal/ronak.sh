import { useEffect, useMemo, useState } from "react";
import { MARKOV_PRESETS, finiteProcessLaw, markovState, absorptionState, arrivalState, jumpClockState, brownianState, bridgeState, parseProcessNumber, splitCountLaw } from "../../data/stochastic-processes-models.js";
import { coalAuditState } from "../../data/stochastic-processes-flow-models.js";
import { Canvas, Label, Histories, MassFlow, MassFlowDetails, Plot, Table, Bars, ReserveGraph, fmt } from "./StochasticProcessesDrawings.jsx";
import { EventStream, CountStairs, CountMass, RateClock } from "./StochasticProcessesClockFigures.jsx";
import { BridgeDistribution, BridgeTable, Squares } from "./StochasticProcessesBrownianFigures.jsx";
import { CoalCalendar } from "./StochasticProcessesAuditFigures.jsx";
const defaultMarkov = { initialSunny: 1, step: 1, selected: 0 };
const defaultMixing = { a: 0.2, b: 0.3, initialSunny: 1 };
const defaultAbsorption = { boundary: 4, start: 2, upward: 0.5, selected: 2 };
const fairReserve = { boundary: 4, start: 2, upward: 0.5 };
const defaultMarks = { routing: "independent", splitProbability: 0.5, seed: 11 };
const defaultSchedule = { rates: [2.5, 2.5], interval: [0, 1] };
const defaultJump = { alpha: 0.5, beta: 2, initial: 0, selected: 0 };
const defaultIncrement = { horizon: 1, drift: 0, scale: 1 };
const defaultVariation = { level: 4, interval: 0, drift: 0.5 };
function Lab({ title, children, ...props }) {
  return <div className="sp-lab flow-lab" role="group" aria-label={title} {...props}>{children}</div>;
}
function Select({ label, value, onChange, options, disabled = false }) {
  return <label>{label}<select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>;
}
function Slider({ label, value, onChange, min, max, step = 1 }) {
  return <label>{label}<input type="range" value={value} min={min} max={max} step={step} onChange={(event) => onChange(Number(event.target.value))} /><output>{fmt(value)}</output></label>;
}
function DraftNumber({ label, value, minimum, maximum, onApply, resetKey = 0 }) {
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState("");
  useEffect(() => {
    setDraft(String(value));
    setError("");
  }, [value, resetKey]);
  function apply() {
    try {
      onApply(parseProcessNumber(draft, minimum, maximum, label));
      setError("");
    } catch (problem) {
      setError(problem.message);
    }
  }
  return <div><label>{label}<input type="text" inputMode="decimal" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => {
    if (event.key === "Enter") apply();
  }} /></label><button onClick={apply}>Apply {label}</button>{error && <p role="alert" className="sp-error">{error} The applied value remains {fmt(value)}.</p>}</div>;
}
function Reset({ onClick }) {
  return <button onClick={onClick}>Reset</button>;
}
function Stepper({ value, onChange, maximum = 60 }) {
  return <><button disabled={value === 0} onClick={() => onChange(value - 1)}>Previous</button><output>Step {value}</output><button disabled={value === maximum} onClick={() => onChange(value + 1)}>Next</button><Slider label="Step" min={0} max={maximum} value={value} onChange={onChange} /></>;
}
const intervals = [["0,1", "(0,1] minute"], ["1,2", "(1,2] minutes"], ["2,3", "(2,3] minutes"], ["0,3", "(0,3] minutes"]];
const intervalKey = (interval) => interval.join(",");
const parseInterval = (value) => value.split(",").map(Number);
function PathLawLab(props) {
  const [kind, setKind] = useState("fresh");
  const [selected, setSelected] = useState("0000");
  const law = finiteProcessLaw(kind);
  const selectedMass = law.paths.find((path) => path.values.join("") === selected)?.probability ?? 0;
  return <Lab {...props} title="Select a complete binary history">
    <Histories law={law} selected={selected} onSelect={setSelected} />
    <div className="sp-controls"><Select label="Process law" value={kind} onChange={setKind} options={[["fresh", "Fresh redraws"], ["frozen", "Frozen initial bit"], ["alternating", "Alternating bits"]]} /><Select label="Selected history" value={selected} onChange={setSelected} options={Array.from({ length: 16 }, (_, i) => {
    const bits = i.toString(2).padStart(4, "0");
    return [bits, bits];
  })} /><Reset onClick={() => {
    setKind("fresh");
    setSelected("0000");
  }} /></div>
    <Table title="Exact support and selected event" headers={["Quantity", "Probability / count"]} rows={[["Supported histories", law.paths.length], [`Selected ${selected} mass`, selectedMass], ["First two bits agree", law.adjacentEqual], ["P(X\u2082=1)", law.marginalOne[2]]]} />
    <p>{selectedMass === 0 ? "The selected history is outside this law\u2019s support; its mass is zero." : "The highlighted history is a possible complete realization."} These are exact finite laws, not sample frequencies.</p>
  </Lab>;
}
function MarkovFlowLab(props) {
  const [markov, setMarkov] = useState(defaultMarkov);
  const result = markovState({ a: 0.2, b: 0.3, initialSunny: markov.initialSunny, steps: markov.step });
  const current = result.history.at(-1);
  const previous = result.history.at(-2);
  const patch = (update) => setMarkov((state) => ({ ...state, ...update }));
  return <Lab {...props} title="Follow one probability transition">
    {previous ? <MassFlow matrix={result.matrix} source={previous.distribution} step={markov.step} selected={markov.selected} onSelect={(selected) => patch({ selected })} details={false} /> : <Bars title="Initial law has no incoming transition" values={current.distribution} />}
    <div className="sp-controls"><Select label="Initial Sunny probability" value={markov.initialSunny} onChange={(value) => patch({ initialSunny: Number(value) })} options={[[1, "1: certainly Sunny"], [0.5, "\xBD"], [0, "0: certainly Rainy"]]} /><Stepper value={markov.step} onChange={(step) => patch({ step })} /><Select label="Inspected route" value={markov.selected} onChange={(value) => patch({ selected: Number(value) })} options={[[0, "Sunny → Sunny"], [1, "Sunny → Rainy"], [2, "Rainy → Sunny"], [3, "Rainy → Rainy"]]} /><Reset onClick={() => setMarkov(defaultMarkov)} /></div>
    <p>Weather rule a=.2, b=.3. Destination law at step {markov.step}: ({current.distribution.map((value) => fmt(value)).join(", ")}).</p>
    {previous && <MassFlowDetails matrix={result.matrix} source={previous.distribution} />}
  </Lab>;
}
function MixingLab(props) {
  const [mixing, setMixing] = useState({ ...defaultMixing, resetToken: 0 });
  const result = markovState({ a: mixing.a, b: mixing.b, initialSunny: mixing.initialSunny, steps: 60 });
  const patch = (update) => setMixing((state) => ({ ...state, ...update }));
  const apply = (key, value) => {
    markovState({ a: mixing.a, b: mixing.b, initialSunny: mixing.initialSunny, [key]: value });
    patch({ [key]: value });
  };
  let total = 0;
  const occupation = result.history.map((entry, i) => {
    total += entry.distribution[0];
    return [i, total / (i + 1)];
  });
  return <Lab {...props} title="Separate invariant mass, convergence and average occupation">
    <Plot title="Current Sunny marginal and its finite Cesàro average" xDomain={[0, 60]} yDomain={[0, 1]} xLabel="Steps" yLabel="Sunny probability" series={[{ points: result.history.map((row) => [row.step, row.distribution[0]]) }, { points: occupation, className: "sp-secondary" }]} />
    <div className="sp-controls"><Select label="Transition preset" value={Object.keys(MARKOV_PRESETS).find((key) => MARKOV_PRESETS[key].a === mixing.a && MARKOV_PRESETS[key].b === mixing.b) ?? "custom"} onChange={(key) => {
    if (key !== "custom") patch({ a: MARKOV_PRESETS[key].a, b: MARKOV_PRESETS[key].b });
  }} options={[...Object.entries(MARKOV_PRESETS).map(([key, preset]) => [key, preset.name]), ["custom", "Custom applied rates"]]} /><DraftNumber label="a: Sunny → Rainy" value={mixing.a} minimum={0} maximum={1} resetKey={mixing.resetToken} onApply={(value) => apply("a", value)} /><DraftNumber label="b: Rainy → Sunny" value={mixing.b} minimum={0} maximum={1} resetKey={mixing.resetToken} onApply={(value) => apply("b", value)} /><Select label="Initial Sunny probability" value={mixing.initialSunny} onChange={(value) => patch({ initialSunny: Number(value) })} options={[[1, "1: certainly Sunny"], [0.5, "\xBD"], [0, "0: certainly Rainy"]]} /><Reset onClick={() => setMixing((state) => ({ ...defaultMixing, resetToken: state.resetToken + 1 }))} /></div>
    <Table title="Current classification" headers={["Quantity", "Result"]} rows={[["Fixed-point multiplier", result.multiplier], ["Irreducible?", result.irreducible ? "yes" : "no"], ["Period two?", result.periodTwo ? "yes" : "no"], ["Stationary law", result.stationary ? result.stationary.map((value) => fmt(value)).join(", ") : "every initial law is stationary"], ["Limit from this start", result.limitingDistribution ? result.limitingDistribution.map((value) => fmt(value)).join(", ") : "marginals do not converge"]]} />
    <p>The solid curve is the Sunny marginal; the dashed curve averages the marginal laws so far. It is not one simulated path’s empirical occupation. An alternating chain can have convergent averages while its marginals alternate.</p>
  </Lab>;
}
function FirstHitLab(props) {
  const [absorption, setAbsorption] = useState(defaultAbsorption);
  const result = absorptionState({ ...absorption, steps: 4 });
  const patch = (update) => setAbsorption((state) => {
    const boundary = update.boundary ?? state.boundary;
    return { ...state, ...update, boundary, start: Math.min(update.start ?? state.start, boundary), selected: Math.min(update.selected ?? state.selected, boundary) };
  });
  const i = absorption.selected;
  const interior = i > 0 && i < absorption.boundary;
  return <Lab {...props} title="Solve eventual boundary probability and duration">
    <ReserveGraph result={result} selected={i} onSelect={(selected) => patch({ selected })} />
    <div className="sp-controls"><Slider label="Upper boundary B" value={absorption.boundary} min={3} max={8} onChange={(boundary) => patch({ boundary })} /><Slider label="Starting reserve" value={absorption.start} min={0} max={absorption.boundary} onChange={(start) => patch({ start })} /><Select label="Upward probability" value={absorption.upward} onChange={(value) => patch({ upward: Number(value) })} options={[0.1, 0.25, 0.5, 0.75, 0.9].map((value) => [value, fmt(value)])} /><Reset onClick={() => setAbsorption(defaultAbsorption)} /></div>
    <p>Starting at {absorption.start}: eventual upper success {fmt(result.success[absorption.start])}, expected duration {fmt(result.meanSteps[absorption.start])} steps. Select a reserve node to read its equation operands.</p>
    {interior ? <Table title={`Actual equation operands at selected reserve ${i}`} headers={["Operand", "Value"]} rows={[["(1−p) hᵢ₋₁", (1 - result.upward) * result.success[i - 1]], ["p hᵢ₊₁", result.upward * result.success[i + 1]], ["hᵢ", result.success[i]], ["One consumed step", 1], ["(1−p) tᵢ₋₁ + p tᵢ₊₁", (1 - result.upward) * result.meanSteps[i - 1] + result.upward * result.meanSteps[i + 1]], ["tᵢ", result.meanSteps[i]]]} /> : <p>Selected reserve {i} is already a target: remaining duration 0 and known upper success {fmt(result.success[i])}.</p>}
    <Table title="Every reserve’s solved first-passage quantities" headers={["Reserve", "Upper success h", "Mean remaining steps t"]} rows={result.success.map((value, state) => [state, value, result.meanSteps[state]])} />
  </Lab>;
}
function AbsorptionHorizonLab(props) {
  const [view, setView] = useState({ horizon: 4, selected: 2 });
  const result = absorptionState({ ...fairReserve, steps: view.horizon });
  const current = result.history.at(-1);
  return <Lab {...props} title="Distinguish finite-horizon survival from eventual success">
    <Bars title="Probability law at the selected finite horizon" values={current.distribution} selected={view.selected} onSelect={(selected) => setView((state) => ({ ...state, selected }))} />
    <Plot title="First-hit mass per step, lower and upper target" xDomain={[0, Math.max(1, view.horizon)]} yDomain={[0, 1]} xLabel="Step" yLabel="Newly absorbed mass" series={[{ points: result.history.map((row) => [row.step, row.firstLower]) }, { points: result.history.map((row) => [row.step, row.firstUpper]), className: "sp-secondary" }]} />
    <div className="sp-controls"><Stepper value={view.horizon} onChange={(horizon) => setView((state) => ({ ...state, horizon }))} /><Reset onClick={() => setView({ horizon: 4, selected: 2 })} /></div>
    <p>Fair walk with targets 0 and B=4, started at reserve 2. Amber marks the lower target; the dashed curve the upper target. Selected reserve {view.selected} has current mass {fmt(current.distribution[view.selected])}.</p>
    <Table title="Three disjoint finite-horizon events" headers={["Event", "Mass"]} rows={[["Absorbed at lower target", current.distribution[0]], ["Absorbed at upper target", current.distribution[fairReserve.boundary]], ["Still transient (censored)", current.surviving], ["Total", current.distribution.reduce((a, b) => a + b, 0)]]} />
  </Lab>;
}
function ArrivalDrawing({ result, selected = 0, onSelect, marked = false }) {
  return <><EventStream events={result.events} horizon={result.horizon} marked={marked} selected={selected} onSelect={onSelect} /><CountStairs events={result.events} horizon={result.horizon} /></>;
}
function ArrivalReadout({ result, selected = 0, marked = false }) {
  const event = result.events[selected];
  return <>
    <Table title="Actual observed stream and model predictions" headers={["Quantity", "Value"]} rows={[["Selected interval", `(${result.interval.join(",")}] minutes`], ["Model expected count", result.intervalMean], ["Observed interval count", result.intervalCount], ["Model zero-count probability", result.zeroProbability], ["Observed exposure end", result.observedUntil], ["Simulation coverage complete?", result.complete ? "yes" : "no: cap reached"], ["Selected event time", event?.time ?? "no selected event"], ["Selected observed gap", event?.gap ?? "no observed complete gap"], ["Censored final gap", result.complete ? result.horizon - (result.events.at(-1)?.time ?? 0) : "exposure truncated by cap"]]} />
    <Table title="Every actual event keeps its time, wait and interval membership" headers={["Event", "Time (minutes)", "Gap (minutes)", "Selected interval?", ...marked ? ["Mark"] : []]} rows={result.events.map((value) => [value.index, value.time, value.gap, value.time > result.interval[0] && value.time <= result.interval[1] ? "yes" : "no", ...marked ? [value.mark === 0 ? "A" : "B"] : []])} />
  </>;
}
function ArrivalWindowLab(props) {
  const [config, setConfig] = useState({ rate: 2.5, interval: [0, 1], seed: 11, selected: 0 });
  const result = arrivalState({ rates: [config.rate, config.rate], interval: config.interval, seed: config.seed });
  const patch = (update) => setConfig((state) => ({ ...state, ...update }));
  return <Lab {...props} title="Observe a constant-rate arrival window">
    <ArrivalDrawing result={result} selected={Math.min(config.selected, result.events.length - 1)} onSelect={(selected) => patch({ selected })} />
    <CountMass mean={result.intervalMean} limit={40} />
    <div className="sp-controls"><DraftNumber label="Constant rate / minute" value={config.rate} minimum={0} maximum={6} resetKey={config.resetToken} onApply={(rate) => {
    arrivalState({ rates: [rate, rate] });
    patch({ rate });
  }} /><Select label="Observation interval" value={intervalKey(config.interval)} onChange={(value) => patch({ interval: parseInterval(value) })} options={intervals} /><button onClick={() => patch({ seed: config.seed + 1 >>> 0, selected: 0 })}>New draw</button><Reset onClick={() => setConfig((state) => ({ rate: 2.5, interval: [0, 1], seed: 11, selected: 0, resetToken: (state.resetToken ?? 0) + 1 }))} /></div>
    <p>Synthetic stream, seed {config.seed}. The count distribution shows k=0–40; remaining probability {fmt(result.pmfTail)}{result.tailBelowFloatingPointRange ? " (below floating-point range, not mathematically zero)" : ""}. Changing the rate remaps the same underlying clock draws. Select an event dot to inspect it.</p>
    <ArrivalReadout result={result} selected={Math.min(config.selected, result.events.length - 1)} />
  </Lab>;
}
function ArrivalMarksLab(props) {
  const [marks, setMarks] = useState(defaultMarks);
  const [selected, setSelected] = useState(0);
  const result = arrivalState({ rates: [2.5, 2.5], interval: [0, 3], seed: marks.seed, routing: marks.routing, splitProbability: marks.splitProbability });
  const patch = (update) => setMarks((state) => ({ ...state, ...update }));
  const counts = result.markedCounts;
  const selectedLaw = counts && counts.every((count) => count <= 30) ? splitCountLaw(result.intervalMean, counts[0], counts[1], marks.splitProbability) : null;
  return <Lab {...props} title="Route the same events while preserving their identities">
    <ArrivalDrawing result={result} selected={Math.min(selected, result.events.length - 1)} onSelect={setSelected} marked />
    <div className="sp-controls"><Select label="Routing rule" value={marks.routing} onChange={(routing) => patch({ routing })} options={[["independent", "Independent marks"], ["alternating", "Alternating A/B"]]} /><Select label="A-mark probability" value={marks.splitProbability} onChange={(value) => patch({ splitProbability: Number(value) })} disabled={marks.routing === "alternating"} options={[0, 0.25, 0.5, 0.75, 1].map((value) => [value, fmt(value)])} /><button onClick={() => {
    patch({ seed: marks.seed + 1 >>> 0 });
    setSelected(0);
  }}>New draw</button><Reset onClick={() => {
    setMarks(defaultMarks);
    setSelected(0);
  }} /></div>
    <p>Constant clock 2.5 events/minute over the whole window (0,3], synthetic seed {marks.seed}. Alternating routing waits for two arrivals between successive A events.</p>
    <Table title="Current marked observation" headers={["Quantity", "Value"]} rows={[["Observed A count", counts?.[0]], ["Observed B count", counts?.[1]], ["Total expected count", result.intervalMean], ["Conditional A-count mass", marks.routing === "independent" ? selectedLaw?.conditional ?? (counts?.some((count) => count > 30) ? "outside the bounded 0–30 cell diagnostic" : "—") : "not a binomial marking law"], ["Joint product-Poisson mass", marks.routing === "independent" ? selectedLaw?.joint ?? (counts?.some((count) => count > 30) ? "outside the bounded 0–30 cell diagnostic" : "—") : "not independent Poisson streams"]]} />
    <ArrivalReadout result={result} selected={Math.min(selected, result.events.length - 1)} marked />
  </Lab>;
}
function ScheduledClockLab(props) {
  const [schedule, setSchedule] = useState({ ...defaultSchedule, resetToken: 0 });
  const result = arrivalState({ rates: schedule.rates, interval: schedule.interval, seed: 11 });
  const patch = (update) => setSchedule((state) => ({ ...state, ...update }));
  const applyRate = (index, value) => {
    const rates = [...schedule.rates];
    rates[index] = value;
    arrivalState({ rates, interval: schedule.interval, seed: 11 });
    patch({ rates });
  };
  const presets = ["2.5,2.5", "1,4", "0,4", "0,0"];
  return <Lab {...props} title="Map one operational clock through a scheduled rate">
    <RateClock rates={schedule.rates} /><EventStream events={result.events} />
    <div className="sp-controls"><Select label="Rate schedule" value={schedule.rates.join(",")} onChange={(value) => patch({ rates: parseInterval(value) })} options={[["2.5,2.5", "Constant 2.5 / minute"], ["1,4", "1 then 4 / minute"], ["0,4", "0 then 4 / minute"], ["0,0", "Zero throughout"], ...!presets.includes(schedule.rates.join(",")) ? [[schedule.rates.join(","), "Custom applied schedule"]] : []]} /><DraftNumber label="First rate / minute" value={schedule.rates[0]} minimum={0} maximum={6} resetKey={schedule.resetToken} onApply={(value) => applyRate(0, value)} /><DraftNumber label="Second rate / minute" value={schedule.rates[1]} minimum={0} maximum={6} resetKey={schedule.resetToken} onApply={(value) => applyRate(1, value)} /><Select label="Observation interval" value={intervalKey(schedule.interval)} onChange={(value) => patch({ interval: parseInterval(value) })} options={intervals} /><Reset onClick={() => setSchedule((state) => ({ ...defaultSchedule, resetToken: state.resetToken + 1 }))} /></div>
    <Table title="Accumulated operational clock and unchanged draws" headers={["Quantity", "Value"]} rows={[["Switch time, minutes", 2], ["Total intensity at minute 3", result.totalIntensity], ["Selected interval mean", result.intervalMean], ["Zero-count probability", result.zeroProbability], ["Draw seed", result.seed], ["Simulation complete?", result.complete ? "yes" : "no: report only observed exposure"]]} />
    <Table title="The same operational event coordinates mapped to minutes" headers={["Event", "Operational time", "Physical time (min)"]} rows={result.events.map((event) => [event.index, event.unitTime, event.time])} />
  </Lab>;
}
function HoldingSegments({ result, selected = 0, onSelect }) {
  return <Plot title="Observed holding segments with physical clock lengths" xDomain={[0, result.horizon]} yDomain={[-0.35, 1.35]} xLabel="Elapsed hours" yLabel="On = 0; Off = 1">{({ x, y }) => result.segments.map((segment, i) => <g key={i} className={selected === i ? "sp-selected" : ""} role={onSelect ? "button" : void 0} tabIndex={onSelect ? 0 : void 0} aria-label={`Select holding segment ${i + 1}`} onClick={() => onSelect?.(i)} onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect?.(i);
    }
  }}>
    <line x1={x(segment.start)} x2={x(segment.end)} y1={y(segment.state)} y2={y(segment.state)} className={`sp-line ${segment.state === 1 ? "sp-secondary" : ""}`} />
    <circle cx={x(segment.start)} cy={y(segment.state)} r="4" className="sp-bit" />
    <circle cx={x(segment.end)} cy={y(segment.state)} r="4" fill="#171717" stroke="#edc267" />
    {segment.jumped && <line x1={x(segment.end)} x2={x(segment.end)} y1={y(segment.state)} y2={y(1 - segment.state)} className="sp-grid" />}
  </g>)}</Plot>;
}
function StateClockLab(props) {
  const [jump, setJump] = useState({ ...defaultJump, resetToken: 0 });
  const config = { alpha: jump.alpha, beta: jump.beta, initial: jump.initial, horizon: 4, seed: 11 };
  const result = jumpClockState(config);
  const selected = Math.min(jump.selected, result.segments.length - 1);
  const segment = result.segments[selected];
  const patch = (update) => setJump((state) => ({ ...state, ...update }));
  const apply = (key, value) => {
    jumpClockState({ ...config, [key]: value });
    patch({ [key]: value });
  };
  const rate = segment.state === 0 ? jump.alpha : jump.beta;
  return <Lab {...props} title="Inspect a state-specific holding interval">
    <HoldingSegments result={result} selected={selected} onSelect={(value) => patch({ selected: value })} />
    <div className="sp-controls"><DraftNumber label="α: On → Off / hour" value={jump.alpha} minimum={0.05} maximum={6} resetKey={jump.resetToken} onApply={(value) => apply("alpha", value)} /><DraftNumber label="β: Off → On / hour" value={jump.beta} minimum={0.05} maximum={6} resetKey={jump.resetToken} onApply={(value) => apply("beta", value)} /><Select label="Initial state" value={jump.initial} onChange={(value) => patch({ initial: Number(value), selected: 0 })} options={[[0, "On"], [1, "Off"]]} /><Reset onClick={() => setJump((state) => ({ ...defaultJump, resetToken: state.resetToken + 1 }))} /></div>
    <p>Four-hour horizon, synthetic seed 11. Coverage reaches {fmt(result.observedUntil)} hours{result.complete ? "." : "; the jump cap truncates exposure."} Select a segment to read its clock.</p>
    <Table title={`Selected observed segment ${selected + 1}`} headers={["Quantity", "Value"]} rows={[["Current state", segment.state === 0 ? "On" : "Off"], ["Departure rate / hour", rate], ["Observed start, hours", segment.start], ["Observed end, hours", segment.end], ["Observed duration, hours", segment.end - segment.start], ["Observed departure?", segment.jumped ? "yes" : "no: right-censored"], ["Complete wait −log(U)/rate", segment.jumped ? segment.holdingTime : "not observed"], ["Underlying U for a complete wait", segment.jumped ? Math.exp(-rate * segment.holdingTime) : "not inferred from a censored interval"]]} />
  </Lab>;
}
function OccupationExposureLab(props) {
  const [view, setView] = useState({ horizon: 4, seed: 11 });
  const config = { alpha: 0.5, beta: 2, initial: 0, horizon: view.horizon, seed: view.seed };
  const result = jumpClockState(config);
  return <Lab {...props} title="Compare visit counts with duration exposure">
    <HoldingSegments result={result} />
    <Canvas title="Actual elapsed exposure allocated to On and Off" height={190}>{[0, 1].map((state) => <g key={state}><Label x="28" y={60 + 82 * state}>{state === 0 ? "On" : "Off"}</Label><rect x="65" y={42 + 82 * state} width={270 * result.exposure[state] / view.horizon} height="26" className="sp-area" /><Label x="190" y={91 + 82 * state}>{fmt(result.exposure[state])} hours</Label></g>)}</Canvas>
    <div className="sp-controls"><Select label="Observation horizon" value={view.horizon} onChange={(value) => setView((state) => ({ ...state, horizon: Number(value) }))} options={[[1, "1 hour"], [4, "4 hours"], [12, "12 hours"]]} /><button onClick={() => setView((state) => ({ ...state, seed: state.seed + 1 >>> 0 }))}>New draw</button><Reset onClick={() => setView({ horizon: 4, seed: 11 })} /></div>
    <p>Fixed device: α=.5/hour, β=2/hour, starting On; synthetic seed {view.seed}.</p>
    <Table title="Departures divided by observed exposure" headers={["State", "Exposure (h)", "Departures", "Fitted rate / h"]} rows={[0, 1].map((state) => [state === 0 ? "On" : "Off", result.exposure[state], result.departures[state], result.exposure[state] === 0 ? "unidentified" : result.departures[state] / result.exposure[state]])} />
    <Table title="Exact expectations differ from one synthetic realization" headers={["Quantity", "Value"]} rows={[["Stationary On time fraction", result.stationaryOn], ["Exact expected On exposure, hours", result.expectedOnExposure], ["Realized On exposure, hours", result.exposure[0]], ["Embedded On visit fraction", result.segments.filter((segment) => segment.state === 0).length / result.segments.length], ["Observed exposure coverage", result.complete ? "complete" : "truncated by jump cap"]]} />
  </Lab>;
}
function BrownianIncrementLab(props) {
  const [config, setConfig] = useState(defaultIncrement);
  const result = useMemo(() => brownianState({ ...config, seed: 11, level: 4, pathIndex: 0 }), [config]);
  const increment = result.increments[0];
  const drift = config.drift * result.dt;
  const noise = increment - drift;
  const sigma = config.scale * Math.sqrt(result.dt);
  const extent = Math.max(1, Math.abs(drift), Math.abs(noise), Math.abs(increment)) * 1.2;
  const patch = (update) => setConfig((state) => ({ ...state, ...update }));
  return <Lab {...props} title="Decompose one actual Brownian increment">
    <Plot title="One selected displacement and its drift/noise components" xDomain={[-extent, extent]} yDomain={[0, 3]} xLabel="Position displacement" yLabel="Noise (1), drift (2), total (3)">{({ x, y }) => [[noise, 1], [drift, 2], [increment, 3]].map(([value, row]) => <g key={row}><line x1={x(0)} x2={x(value)} y1={y(row - 0.25)} y2={y(row - 0.25)} className={row === 2 ? "sp-line sp-secondary" : "sp-line"} /><circle cx={x(value)} cy={y(row - 0.25)} r="4" className="sp-bit" /></g>)}</Plot>
    <div className="sp-controls"><Select label="Duration T" value={config.horizon} onChange={(value) => patch({ horizon: Number(value) })} options={[[1, "1 time unit"], [2, "2 time units"], [4, "4 time units"]]} /><Select label="Drift μ" value={config.drift} onChange={(value) => patch({ drift: Number(value) })} options={[-0.5, 0, 0.5].map((value) => [value, fmt(value)])} /><Select label="Diffusion scale σ" value={config.scale} onChange={(value) => patch({ scale: Number(value) })} options={[0.5, 1, 2].map((value) => [value, fmt(value)])} /><Reset onClick={() => setConfig(defaultIncrement)} /></div>
    <p>First of 16 grid increments of one synthetic path (seed 11). Changing T, μ or σ rescales the same underlying normal draw.</p>
    <Table title="Selected interval and its population increment law" headers={["Quantity", "Value"]} rows={[["Δt", result.dt], ["Actual normalized normal draw Z", noise / sigma], ["Drift μΔt", drift], ["Noise σ√Δt Z", noise], ["Actual ΔX", increment], ["Population mean increment", drift], ["Population standard deviation", sigma], ["Population variance", sigma * sigma]]} />
  </Lab>;
}
function BrownianFamilyLab(props) {
  const [view, setView] = useState({ seed: 11, pathIndex: 0 });
  const result = useMemo(() => brownianState({ seed: view.seed, level: 4, pathIndex: view.pathIndex }), [view]);
  const fine = useMemo(() => brownianState({ seed: view.seed, level: 8, pathIndex: view.pathIndex }), [view]);
  const extent = Math.max(...fine.paths.flat().map(Math.abs), 1.95996398454, 0.1) * 1.08;
  const envelope = (sign) => fine.times.map((t) => [t, sign * 1.95996398454 * Math.sqrt(t)]);
  return <Lab {...props} title="One stable family of Brownian realizations">
    <Plot title="Eight paths observed on a 16-step grid and the pointwise population envelope" xDomain={[0, 1]} yDomain={[-extent, extent]} xLabel="Elapsed time" yLabel="Position" series={[...result.paths.map((path, i) => ({ points: path.map((value, j) => [result.times[j], value]), className: i === view.pathIndex ? "" : "sp-secondary sp-family-muted" })), { points: envelope(1), className: "sp-secondary" }, { points: envelope(-1), className: "sp-secondary" }, { points: [[0, 0], [1, 0]], className: "sp-mean" }]} />
    <div className="sp-controls"><Select label="Selected path index" value={view.pathIndex} onChange={(value) => setView((state) => ({ ...state, pathIndex: Number(value) }))} options={Array.from({ length: 8 }, (_, i) => [i, String(i)])} /><button onClick={() => setView((state) => ({ ...state, seed: state.seed + 1 >>> 0 }))}>New family</button><Reset onClick={() => setView({ seed: 11, pathIndex: 0 })} /></div>
    <p>Standard Brownian motion on [0,1], synthetic seed {view.seed}. The vertical extent covers every finest observation and both envelope curves, so it stays fixed across paths. Straight segments join grid values; they are not measurements between observations.</p>
    <Table title="Selected realization versus population endpoint law" headers={["Quantity", "Value"]} rows={[["Selected endpoint", result.selected.at(-1)], ["Population endpoint mean", result.terminalMean], ["Population endpoint variance", result.terminalVariance], ["Grid-observed minimum", result.sampledMinimum], ["Grid-observed maximum", result.sampledMaximum]]} />
  </Lab>;
}
function BridgeBarrierLab(props) {
  const [config, setConfig] = useState({ preset: "standard", fraction: 0.5, barrier: 1 });
  const operands = config.preset === "standard" ? { left: 0, right: 0, duration: 1, scale: 1 } : { left: 0.2, right: -0.1, duration: 0.5, scale: 0.8 };
  const result = bridgeState({ ...operands, fraction: config.fraction, barrier: config.barrier });
  const endpoint = Math.max(operands.left, operands.right);
  const barrierOptions = [.../* @__PURE__ */ new Set([endpoint - 0.25, endpoint, endpoint + 0.25, config.preset === "standard" ? 1 : 0.7, 3, 10])].map((value) => [value, value < endpoint ? `${fmt(value)}: below an endpoint` : value === endpoint ? `${fmt(value)}: at highest endpoint` : `${fmt(value)}: above endpoints`]);
  return <Lab {...props} title="Condition on endpoints and ask a separate barrier question">
    <BridgeDistribution result={result} table={false} />
    <div className="sp-controls"><Select label="Endpoint / scale preset" value={config.preset} onChange={(preset) => setConfig((state) => ({ ...state, preset, barrier: preset === "standard" ? 1 : 0.7 }))} options={[["standard", "Standard: 0,0,1,1"], ["changed", "Changed: .2,\u2212.1,.5,.8"]]} /><Select label="Time fraction u" value={config.fraction} onChange={(value) => setConfig((state) => ({ ...state, fraction: Number(value) }))} options={[0, 0.25, 0.5, 0.75, 1].map((value) => [value, fmt(value)])} /><Select label="Barrier b" value={config.barrier} onChange={(value) => setConfig((state) => ({ ...state, barrier: Number(value) }))} options={barrierOptions} /><Reset onClick={() => setConfig({ preset: "standard", fraction: 0.5, barrier: 1 })} /></div>
    <p>{result.logCrossing === 0 ? "A known endpoint is at or above the barrier, so crossing probability is already 1." : "The continuous bridge can cross between observations; interpolating the endpoints misses that event."} {result.probabilityBelowFloatingPointRange && `The probability underflows in this arithmetic; log probability ${fmt(result.logCrossing)} remains available.`}</p>
    <BridgeTable result={result} />
  </Lab>;
}
function CommonGridVariationLab(props) {
  const [view, setView] = useState(defaultVariation);
  const result = useMemo(() => brownianState({ seed: 11, drift: view.drift, level: view.level, pathIndex: 0 }), [view.drift, view.level]);
  const fine = useMemo(() => brownianState({ seed: 11, drift: view.drift, level: 8, pathIndex: 0 }), [view.drift]);
  const interval = Math.min(view.interval, result.count - 1);
  const increment = result.increments[interval];
  const centered = increment - view.drift * result.dt;
  const stride = 256 / result.count;
  const finePieces = fine.increments.slice(interval * stride, (interval + 1) * stride);
  const squareScale = 80 / Math.max(0.05, Math.abs(increment), Math.abs(centered));
  return <Lab {...props} title="Refine one fixed path and inspect its quadratic sums">
    <Squares values={[increment, centered]} multiplier={squareScale} title="Raw and centered selected increment squares share one length scale" />
    <div className="sp-controls"><Slider label="Common-grid level" value={view.level} min={2} max={8} onChange={(level) => setView((state) => ({ ...state, level, interval: Math.min(state.interval, 2 ** level - 1) }))} /><Slider label="Selected interval index" value={interval} min={0} max={result.count - 1} onChange={(value) => setView((state) => ({ ...state, interval: value }))} /><Select label="Drift μ" value={view.drift} onChange={(value) => setView((state) => ({ ...state, drift: Number(value) }))} options={[-0.5, 0, 0.5].map((value) => [value, fmt(value)])} /><Reset onClick={() => setView(defaultVariation)} /></div>
    <p>Left square: raw ΔX; right square: centered ΔX−μΔt. Path on [0,1] with σ=1, synthetic seed 11; {result.count} intervals. The same finest endpoint {fmt(fine.selected.at(-1))} appears at every resolution, and a realized squared sum may move either way.</p>
    <Table title="Selected group of finest increments" headers={["Quantity", "Value"]} rows={[["Finest pieces in this interval", stride], ["Sum of those actual pieces", finePieces.reduce((a, b) => a + b, 0)], ["Actual coarse ΔX", increment], ["Centered ΔX−μΔt", centered], ["Raw squared area", increment * increment], ["Centered squared area", centered * centered], ["Raw realized Q", result.rawVariation], ["Centered realized Q", result.centeredVariation], ["Population mean raw Q", result.rawVariationExpectation], ["Population variance raw Q", result.rawVariationVariance], ["Population mean centered Q", result.centeredVariationExpectation], ["Population variance centered Q", result.centeredVariationVariance]]} />
  </Lab>;
}
function TemporalAuditLab(props) {
  const [split, setSplit] = useState(1907);
  const state = coalAuditState(split);
  return <Lab {...props} title="Fit one calendar exposure and freeze its held-out predictions">
    <CoalCalendar state={state} records />
    <div className="sp-controls"><Select label="Frozen training cut year" value={split} onChange={(value) => setSplit(Number(value))} options={[1907, 1887, 1927].map((year) => [year, String(year)])} /><Reset onClick={() => setSplit(1907)} /></div>
    <Table title="Full training and held-out exposure diagnostic" headers={["Quantity", "Value"]} rows={[["Training years", state.trainingYears], ["Training events", state.trainingEvents], ["Training \u03BB\u0302, events/year", state.rate], ["Held-out years", state.testYears], ["Observed held-out events", state.testEvents], ["Predicted held-out events", state.predictedTestEvents], ["Observed empty held-out years", state.actualEmptyYears], ["Predicted empty held-out years", state.predictedEmptyYears], ["One-year P(no event)", state.zero], ["One-year P(at least 4)", state.fourOrMore]]} />
    <Table title="All 191 canonical records, with original row identity" headers={["Row ID", "Recorded decimal year"]} rows={state.records.map((record) => [record.rowId, String(record.date)])} />
    <Table title="All 112 annual counts and fixed train/test roles" headers={["Calendar bin [year,year+1)", "Count", "Role"]} rows={state.years.map((year, i) => [year, state.counts[i], year < split ? "train" : "held out"])} />
    <p>The window [1851,1963) is an analysis choice, not an inferred claim of complete surveillance. Events meet the source’s explosion threshold; duplicate dates remain separate records. The training numerator contains no held-out records.</p>
  </Lab>;
}
export {
  AbsorptionHorizonLab,
  ArrivalMarksLab,
  ArrivalWindowLab,
  BridgeBarrierLab,
  BrownianFamilyLab,
  BrownianIncrementLab,
  CommonGridVariationLab,
  FirstHitLab,
  MarkovFlowLab,
  MixingLab,
  OccupationExposureLab,
  PathLawLab,
  ScheduledClockLab,
  StateClockLab,
  TemporalAuditLab
};
