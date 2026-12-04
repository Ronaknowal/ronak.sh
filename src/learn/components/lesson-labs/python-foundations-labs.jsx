import { useState } from "react";
import { referenceTrace, selectionTrace, functionTrace, loopReadings } from "../../data/python-foundations-model";
import { Arrow, Drawing, ListBox, Markers, NameBox, curve, useMarkers } from "./python-foundations-figures.jsx";
import "./python-foundations.css";

const py = value => value === null ? "None" : String(value);
const pyFloat = value => value === null ? "None" : Number.isInteger(value) ? `${value}.0` : String(value);

function Steps({ step, setStep, length }) {
  return <>
    <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</button>
    <button type="button" onClick={() => setStep(Math.min(length - 1, step + 1))} disabled={step === length - 1}>Next step</button>
    <button type="button" onClick={() => setStep(0)} disabled={step === 0}>Replay from start</button>
    <span className="pyf-count" aria-label={`State ${step + 1} of ${length}`}>{step + 1} / {length}</span>
  </>;
}

function CodeTrace({ code, line }) {
  return <div className="pyf-code" role="region" aria-label="Python code with the current instruction marked" tabIndex={0}>
    {code.map((text, index) => <div key={index} className={index === line ? "is-active" : ""} aria-current={index === line ? "step" : undefined}><span aria-hidden="true">{index === line ? "▶" : index + 1}</span><code>{text}</code></div>)}
  </div>;
}

function Select({ label, value, onChange, options }) {
  return <label className="pyf-select">{label}<select value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>;
}

// Investigation 1: does a change through backup reach readings?
export function PythonReferencesLab() {
  const [copy, setCopy] = useState(false), [action, setAction] = useState("append");
  const { code, states } = referenceTrace(copy, action), last = states.length - 1;
  const [step, setStep] = useState(last);
  const state = states[Math.min(step, last)], prev = step > 0 ? states[step - 1] : null;
  const ids = useMarkers();
  const objectIds = Object.keys(state.objects).sort();
  const named = new Set(Object.values(state.names));
  const top = id => 22 + objectIds.indexOf(id) * 80;
  const H = Math.max(2, objectIds.length) * 80 + 8;
  const label = objectIds.length ? [
    ...Object.entries(state.names).map(([name, id]) => `${name} refers to list ${id}, [${state.objects[id].join(", ")}]`),
    ...objectIds.filter(id => !named.has(id)).map(id => `list ${id}, [${state.objects[id].join(", ")}], has no name referring to it`),
  ].join(". ") : "No names or lists exist yet.";
  return <div className="pyf-lab" data-pyf-lab="references" role="group" aria-label="Names and lists explorer">
    <div className="pyf-lab-visual">
      <CodeTrace code={code} line={state.line} />
      <Drawing W={310} H={H} label={label}>
        <Markers ids={ids} />
        {["readings", "backup"].map((name, i) => {
          const y = 27 + i * 80, target = state.names[name];
          return <g key={name}><NameBox x={0} y={y} name={name} tone={target ? "n" : "d"} />
            {target ? <Arrow ids={ids} tone={prev && prev.names[name] !== target ? "a" : "n"} d={curve(86, y + 15, 178, top(target) + 20 + (Object.values(state.names).filter(t => t === target).length > 1 ? (i ? 6 : -6) : 0))} />
              : <text className="pyf-t-s pyf-t-dim" x="94" y={y + 19}>not assigned yet</text>}</g>;
        })}
        {objectIds.map(id => {
          const values = state.objects[id], before = prev?.objects[id];
          const highlight = before ? values.map((_, i) => i).filter(i => i >= before.length) : [];
          return <g key={id}><ListBox x={180} y={top(id)} id={id} values={values} highlight={highlight} tone={named.has(id) ? "n" : "d"} />
            {!named.has(id) && <text className="pyf-t-s pyf-t-dim" x="180" y={top(id) + 56}>no name refers to it</text>}</g>;
        })}
      </Drawing>
    </div>
    <div className="pyf-row">
      <Select label="Backup" value={copy ? "copy" : "alias"} onChange={v => { setCopy(v === "copy"); setStep(last); }} options={[["alias", "same list"], ["copy", "shallow copy"]]} />
      <Select label="Then backup" value={action} onChange={v => { setAction(v); setStep(last); }} options={[["append", "append 24"], ["rebind", "rebind to [0]"]]} />
      <Steps step={step} setStep={setStep} length={states.length} />
    </div>
    <p className="pyf-live" role="status">{state.explanation}</p>
    {step === last && <pre className="pyf-console" aria-label="Printed output">{`[${state.objects[state.names.readings].join(", ")}] [${state.objects[state.names.backup].join(", ")}]`}</pre>}
  </div>;
}

// Investigation 2: which readings pass the two gates of the loop?
export function PythonFlowLab() {
  const [threshold, setThreshold] = useState(20);
  const { code, states } = selectionTrace(threshold), last = states.length - 1;
  const [step, setStep] = useState(last);
  const state = states[Math.min(step, last)];
  const ids = useMarkers();
  const current = state.index >= 0 && state.index < loopReadings.length ? loopReadings[state.index] : undefined;
  const active = { take: 1, missing: 2, skip: 2, compare: 3, reject: 3, append: 4, done: 5 }[state.phase] || 0;
  const evaluated = ["missing", "skip", "compare", "reject", "append"].includes(state.phase);
  const nodes = [
    ["for value in readings:", state.phase === "done" ? "no items left" : current === undefined ? "not started" : `value = ${py(current)}`],
    ["if value is None:", evaluated ? `${py(current)} is None → ${current === null ? "True" : "False"}` : ""],
    [`if value >= ${threshold}:`, evaluated && current !== null && state.phase !== "missing" ? `${current} >= ${threshold} → ${current >= threshold ? "True" : "False"}` : ""],
    ["selected.append(value)", `selected = [${state.accepted.join(", ")}]`],
    ["print(selected)", state.phase === "done" ? `prints [${state.accepted.join(", ")}]` : "after the loop"],
  ];
  const y = k => 8 + k * 88;
  return <div className="pyf-lab" data-pyf-lab="flow" role="group" aria-label="Loop and branch explorer">
    <ol className="pyf-strip" aria-label="Input list, unchanged by the loop">
      {loopReadings.map((v, i) => { const decision = state.decisions[i]; const now = i === state.index && state.phase !== "done"; return <li key={i} className={`${now ? "is-current" : ""} ${decision ? `is-${decision}` : ""}`}><small>index {i}</small><strong>{py(v)}</strong><span>{now ? "current" : decision || "waiting"}</span></li>; })}
    </ol>
    <div className="pyf-lab-visual">
      <CodeTrace code={code} line={state.line} />
      <Drawing W={340} H={420} label={`Flow of one loop iteration. ${state.explanation} selected is [${state.accepted.join(", ")}].`}>
        <Markers ids={ids} />
        {nodes.map(([title, detail], k) => <g key={k} className={active === k + 1 ? "pyf-node is-active" : "pyf-node"}><rect x="40" y={y(k)} width="220" height="52" rx="6" /><text x="50" y={y(k) + 22}>{title}</text>{detail && <text className={active === k + 1 ? "pyf-t-s pyf-t-amber" : "pyf-t-s"} x="50" y={y(k) + 42}>{detail}</text>}</g>)}
        <Arrow ids={ids} d={`M150,${y(0) + 52} L150,${y(1) - 2}`} /><text className="pyf-t-s" x="158" y={y(1) - 14}>next value</text>
        <Arrow ids={ids} d={`M150,${y(1) + 52} L150,${y(2) - 2}`} /><text className="pyf-t-s" x="158" y={y(2) - 14}>False</text>
        <Arrow ids={ids} tone={state.phase === "append" ? "a" : "n"} d={`M150,${y(2) + 52} L150,${y(3) - 2}`} /><text className="pyf-t-s" x="158" y={y(3) - 14}>True</text>
        <path className={`pyf-ln pyf-ln--${state.phase === "skip" ? "a" : "n"}`} d={`M260,${y(1) + 26} L316,${y(1) + 26}`} /><text className="pyf-t-s" x="266" y={y(1) + 20}>True</text>
        <path className={`pyf-ln pyf-ln--${state.phase === "reject" ? "a" : "n"}`} d={`M260,${y(2) + 26} L316,${y(2) + 26}`} /><text className="pyf-t-s" x="266" y={y(2) + 20}>False</text>
        <path className="pyf-ln pyf-ln--n" d={`M260,${y(3) + 26} L316,${y(3) + 26} L316,${y(0) + 26}`} />
        <Arrow ids={ids} tone={["skip", "reject", "append"].includes(state.phase) ? "a" : "n"} d={`M316,${y(0) + 26} L262,${y(0) + 26}`} />
        <text className="pyf-t-s" transform={`translate(334 ${y(2) + 40}) rotate(-90)`}>back to the loop</text>
        <path className="pyf-ln pyf-ln--n" d={`M40,${y(0) + 26} L22,${y(0) + 26} L22,${y(4) + 26}`} />
        <Arrow ids={ids} tone={state.phase === "done" ? "a" : "n"} d={`M22,${y(4) + 26} L38,${y(4) + 26}`} />
        <text className="pyf-t-s" transform={`translate(16 ${y(3) + 30}) rotate(-90)`}>no items left</text>
      </Drawing>
    </div>
    <div className="pyf-row">
      <Select label="Keep readings at or above" value={String(threshold)} onChange={v => { setThreshold(Number(v)); setStep(last); }} options={[["0", "0 °C"], ["20", "20 °C"], ["30", "30 °C"]]} />
      <Steps step={step} setStep={setStep} length={states.length} />
    </div>
    <p className="pyf-live" role="status">{state.explanation}</p>
  </div>;
}

// Investigation 3: where does a returned value go, and where does printed text go?
export function PythonCallLab() {
  const [celsius, setCelsius] = useState(20), [mode, setMode] = useState("return");
  const { code, states } = functionTrace(celsius, mode), last = states.length - 1;
  const [step, setStep] = useState(last);
  const state = states[Math.min(step, last)];
  const ids = useMarkers();
  const assigned = Object.hasOwn(state, "result");
  const frameState = state.frame ? "active" : state.stage === "defined" ? "not-yet" : "finished";
  const returning = ["return", "assigned"].includes(state.stage);
  const converted = celsius * 9 / 5 + 32;
  return <div className="pyf-lab" data-pyf-lab="calls" role="group" aria-label="Function call and return explorer">
    <div className="pyf-lab-visual">
      <CodeTrace code={code} line={state.line} />
      <Drawing W={320} H={256} label={`The caller's result is ${assigned ? pyFloat(state.result) : "not assigned yet"}. The convert call frame is ${frameState === "active" ? `active with celsius = ${celsius}${state.fahrenheit === undefined ? "" : ` and fahrenheit = ${pyFloat(state.fahrenheit)}`}` : frameState === "not-yet" ? "not created yet" : "finished"}.`}>
        <Markers ids={ids} />
        <g className="pyf-frame"><rect x="0" y="4" width="320" height="76" rx="6" /><text className="pyf-t-s" x="10" y="21">module frame (the caller)</text></g>
        <NameBox x={12} y={36} name="result" w={70} tone={assigned ? "n" : "d"} />
        {assigned ? <text className={state.stage === "assigned" ? "pyf-t-big pyf-t-amber" : "pyf-t-big"} x="96" y="58">{pyFloat(state.result)}</text> : <text className="pyf-t-s pyf-t-dim" x="96" y="55">not assigned yet</text>}
        <Arrow ids={ids} tone={state.stage === "call" ? "a" : frameState === "not-yet" ? "d" : "n"} d="M60,80 L60,146" />
        <text className={state.stage === "call" ? "pyf-t-s pyf-t-amber" : "pyf-t-s"} x="68" y="118">argument {celsius}</text>
        <Arrow ids={ids} tone={returning ? "a" : step >= 4 ? "n" : "d"} d="M262,148 L262,82" />
        <text className={returning ? "pyf-t-s pyf-t-amber" : "pyf-t-s"} x="254" y="118" textAnchor="end">{mode === "return" ? `returns ${pyFloat(converted)}` : "returns None"}</text>
        <g className={frameState === "active" ? "pyf-frame is-active" : "pyf-frame is-finished"}><rect x="20" y="150" width="300" height="100" rx="6" /><text className="pyf-t-s" x="30" y="167">{frameState === "active" ? `convert(${celsius}) call frame` : frameState === "not-yet" ? "call frame: created when convert is called" : "convert frame: finished, names gone"}</text></g>
        {frameState === "active" && <>
          <NameBox x={32} y={176} name="celsius" w={100} /><text className="pyf-t-big" x="146" y="197">{celsius}</text>
          <NameBox x={32} y={212} name="fahrenheit" w={100} tone={state.fahrenheit === undefined ? "d" : "n"} />
          {state.fahrenheit === undefined ? <text className="pyf-t-s pyf-t-dim" x="146" y="231">not assigned yet</text> : <text className="pyf-t-big" x="146" y="233">{pyFloat(state.fahrenheit)}</text>}
        </>}
      </Drawing>
    </div>
    <div className="pyf-row">
      <Select label="Input" value={String(celsius)} onChange={v => { setCelsius(Number(v)); setStep(last); }} options={[["0", "0 °C"], ["20", "20 °C"], ["100", "100 °C"]]} />
      <Select label="Last line of convert" value={mode} onChange={v => { setMode(v); setStep(last); }} options={[["return", "return fahrenheit"], ["print", "print(fahrenheit)"]]} />
      <Steps step={step} setStep={setStep} length={states.length} />
    </div>
    <p className="pyf-live" role="status">{state.explanation}</p>
    <p className="pyf-console-label">Console, text output only</p>
    <pre className="pyf-console">{state.output.length ? state.output.map(pyFloat).join("\n") : "(nothing printed yet)"}</pre>
  </div>;
}
