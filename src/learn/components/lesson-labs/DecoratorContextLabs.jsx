import { useState } from "react";
import { decoratorOrderTrace, contextTrace, exitStackTrace } from "../../data/decorator-context-models.js";
import { Drawing, Box, Row, ArrowKey } from "./decorator-drawing.jsx";
import { CallChain, StepButtons } from "./DecoratorContextFigures.jsx";
import "./decorator-context.css";

// A table whose rows stack as label/value pairs when the reading column is narrow.
export function StackTable({ caption, headers, rows }) {
  return <div className="dcl-table" role="region" aria-label={caption}>
    <table><caption>{caption}</caption><thead><tr>{headers.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((v, j) => j === 0 ? <th scope="row" key={j}>{v}</th> : <td key={j} data-label={headers[j]}>{v}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

const WRAPPER_TONE = { cap: "b", double: "c" };
const WRAPPER_RULE = { cap: "min(result, 10)", double: "result * 2" };

export function DecoratorOrderLab() {
  const [outer, setOuter] = useState("cap"), [value, setValue] = useState(8), [step, setStep] = useState(6);
  const trace = decoratorOrderTrace(outer, value), s = trace[step], inner = s.order[1];
  const active = s.active === "caller" ? "caller" : s.active === "body" ? "body" : s.active === outer ? "outer" : "inner";
  const finalValue = trace.at(-1).result;
  return <section className="dcl-lab" data-live-exploration="" data-decorator-lab="order" aria-label="Does swapping two wrappers change the answer?">
    <CallChain label={`${outer}_outside(${value}): step ${step + 1} of ${trace.length}. ${s.note} Values returned so far, innermost first: ${s.returns.join(", ") || "none"}.`}
      depth={s.depth} returns={s.returns} active={active}
      boxes={[
        { node: "caller", title: "caller", tone: "n", rows: [["calls", `${outer}_outside(${value})`], ["receives", step === trace.length - 1 ? String(finalValue) : "—", step === trace.length - 1]] },
        { node: "outer", title: `${outer} wrapper · outer`, tone: WRAPPER_TONE[outer], rows: [["returns", WRAPPER_RULE[outer]]] },
        { node: "inner", title: `${inner} wrapper · inner`, tone: WRAPPER_TONE[inner], rows: [["returns", WRAPPER_RULE[inner]]] },
        { node: "body", title: "reading (original)", tone: "a", rows: [["value", String(value)], ["returns", "value"]] },
      ]}
      after={<ArrowKey items={[["call", "call, through the retained function"], ["return", "returned value"]]} />} />
    <StepButtons step={step} count={trace.length} setStep={setStep}>
      <label>Order<select value={outer} onChange={e => { setOuter(e.target.value); setStep(6); }}><option value="cap">cap outside double</option><option value="double">double outside cap</option></select></label>
      <label>Reading<select value={value} onChange={e => { setValue(Number(e.target.value)); setStep(6); }}>{[3, 8, 12].map(v => <option key={v} value={v}>{v}</option>)}</select></label>
    </StepButtons>
    <div className="dcl-readout" aria-live="polite"><p>Step {step + 1} of {trace.length}. {s.note} Current returned value: <span className="dcl-current">{s.result ?? "none yet: the body has not returned"}</span>.</p></div>
  </section>;
}

const PATHS = [["success", "Body succeeds"], ["body-fails", "Body raises ValueError"], ["enter-fails", "Enter raises ValueError"]];

export function ContextLifetimeLab() {
  const [path, setPath] = useState("body-fails"), [suppress, setSuppress] = useState(false);
  const trace = contextTrace(path, suppress), [step, setStep] = useState(trace.length - 1);
  const s = trace[Math.min(step, trace.length - 1)], at = Math.min(step, trace.length - 1);
  const enterFails = path === "enter-fails", bodyFails = path === "body-fails";
  const propagates = enterFails || bodyFails && !suppress;
  const reached = phase => s.events.includes(phase);
  const finished = s.phase === "outside";
  const restart = (p, sup) => setStep(contextTrace(p, sup).length - 1);
  return <section className="dcl-lab" data-live-exploration="" data-decorator-lab="context" aria-label="Which path still closes the resource?">
    <Drawing label={`Step ${at + 1} of ${trace.length}: ${s.note} File ${s.resource}; exception ${s.error || "none"}.`}
      layouts={["side", "stack"]} areas={{ side: `"en ." "bd ." "ex ." "af hd"`, stack: `"en" "bd" "ex" "af" "hd"` }}
      arrows={layout => {
        const v = layout === "stack";
        const taken = { kind: "call" };
        return [
          { key: "eb", from: "en", to: "bd", fromSide: "bottom", toSide: "top", fromAt: 0.3, toAt: 0.3, ...(enterFails ? { kind: "skip" } : reached("body") ? taken : { kind: "skip" }) },
          { key: "bx", from: "bd", to: "ex", fromSide: "bottom", toSide: "top", fromAt: 0.3, toAt: 0.3, ...(enterFails ? { kind: "skip" } : reached("exit") ? { kind: bodyFails ? "error" : "call" } : { kind: "skip" }) },
          !enterFails && !propagates && { key: "xa", from: "ex", to: "af", fromSide: "bottom", toSide: "top", fromAt: 0.3, toAt: 0.3, kind: finished ? "call" : "skip", active: finished },
          !enterFails && propagates && (v ? { key: "xh", from: "ex", to: "hd", fromSide: "right", toSide: "right", kind: finished ? "error" : "skip", active: finished }
            : { key: "xh", from: "ex", to: "hd", fromSide: "right", toSide: "top", kind: finished ? "error" : "skip", active: finished }),
          enterFails && (v ? { key: "eh", from: "en", to: "hd", fromSide: "right", toSide: "right", kind: finished ? "error" : "skip", active: finished }
            : { key: "eh", from: "en", to: "hd", fromSide: "right", toSide: "top", kind: finished ? "error" : "skip", active: finished }),
        ];
      }}
      after={<ArrowKey items={[["call", "route taken"], ["error", "exception travelling"], ["skip", "not taken (yet)"]]} />}>
      <Box node="en" area="en" tone={enterFails ? "err" : "n"} title="__enter__" active={s.phase === "enter"}>
        <Row k={enterFails ? "raises" : "opens"} v={enterFails ? "ValueError" : "a StringIO file"} />
        <Row k="returns" v={enterFails ? "nothing" : "the file, bound to file"} />
      </Box>
      <Box node="bd" area="bd" tone={bodyFails ? "err" : "n"} title="with body" active={s.phase === "body"} muted={enterFails}>
        <Row k={enterFails ? "skipped" : "reads"} v={enterFails ? "never runs" : "one line"} />
        {bodyFails && <Row k="then raises" v="ValueError" />}
      </Box>
      <Box node="ex" area="ex" tone="n" title="__exit__" active={s.phase === "exit"} muted={enterFails}>
        <Row k={enterFails ? "not called" : "closes"} v={enterFails ? "never runs" : "the file"} />
        {!enterFails && <Row k="returns" v={suppress ? "True" : "False"} />}
      </Box>
      <Box node="af" area="af" tone="n" kind="term" title="after the with statement" active={finished && !propagates} muted={propagates}><Row k="file" v={finished && !propagates ? s.resource : "—"} /></Box>
      <Box node="hd" area="hd" tone={propagates ? "err" : "n"} kind="term" title="outer except handler" active={finished && propagates} muted={!propagates}><Row k="catches" v={finished && propagates ? "ValueError" : "—"} /></Box>
    </Drawing>
    <StepButtons step={at} count={trace.length} setStep={setStep}>
      <label>Path<select value={path} onChange={e => { setPath(e.target.value); restart(e.target.value, suppress); }}>{PATHS.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select></label>
      <label>__exit__ returns<select value={String(suppress)} onChange={e => { const sup = e.target.value === "true"; setSuppress(sup); restart(path, sup); }}><option value="false">False</option><option value="true">True</option></select></label>
    </StepButtons>
    <div className="dcl-readout" aria-live="polite"><p>Step {at + 1} of {trace.length}. {s.note} <strong>File:</strong> {s.resource}. <strong>Exception:</strong> {s.error || "none active"}.</p></div>
  </section>;
}

const ORDINAL = ["1st", "2nd", "3rd"];

export function ExitStackLab() {
  const [fail, setFail] = useState("C");
  const trace = exitStackTrace(fail), [step, setStep] = useState(trace.length - 1);
  const at = Math.min(step, trace.length - 1), s = trace[at];
  // Rows in registration order, newest on top; released rows stay drawn, struck through.
  const everRegistered = ["A", "B", "C"].filter(n => s.stack.includes(n) || s.released.includes(n)).reverse();
  const status = n => s.released.includes(n) ? "closed: released" : s.stack.includes(n) ? "open" : s.failed === n ? "acquire failed" : "not attempted";
  return <section className="dcl-lab" data-live-exploration="" data-decorator-lab="exit-stack" aria-label="Choose which acquisition fails">
    <Drawing label={`Step ${at + 1} of ${trace.length}: ${s.note} Registered exits: ${everRegistered.map(n => `release ${n}${s.released.includes(n) ? " (ran)" : ""}`).join(", ") || "none"}.`}
      layouts={["side", "stack"]} areas={{ side: `"st rA" "st rB" "st rC"`, stack: `"st" "rA" "rB" "rC"` }}
      arrows={layout => everRegistered.map(n => ({ key: `r${n}`, from: `p-${n}`, to: `r${n}`, fromSide: "right", toSide: layout === "stack" ? "right" : "left", loop: layout === "stack" ? 0.6 + 0.5 * "ABC".indexOf(n) : undefined, kind: s.released.includes(n) ? "skip" : "ref", active: s.active === n && s.released.includes(n) }))}
      after={<ArrowKey items={[["ref", "registered exit, still to run"], ["skip", "exit already ran"]]} />}>
      <Box node="st" area="st" tone="n" title="ExitStack · newest exit on top">
        {everRegistered.length ? everRegistered.map(n => <Row key={n} k={`release ${n}`} v={s.released.includes(n) ? `ran ${ORDINAL[s.released.indexOf(n)]}` : n === s.stack.at(-1) ? "runs next" : "waiting"} port={`p-${n}`} struck={s.released.includes(n)} active={s.active === n && s.released.includes(n)} />)
          : <Row k="nothing registered" v="—" />}
      </Box>
      {["A", "B", "C"].map(n => <Box key={n} node={`r${n}`} area={`r${n}`} tone={s.failed === n ? "err" : "n"} title={`resource ${n}`} active={s.active === n} muted={status(n) === "not attempted"}><Row k="state" v={status(n)} /></Box>)}
    </Drawing>
    <StepButtons step={at} count={trace.length} setStep={setStep}>
      <label>Acquisition that fails<select value={fail} onChange={e => { setFail(e.target.value); setStep(exitStackTrace(e.target.value).length - 1); }}>{["A", "B", "C"].map(v => <option key={v} value={v}>{v}</option>)}<option value="none">None</option></select></label>
    </StepButtons>
    <div className="dcl-readout" aria-live="polite"><p>Step {at + 1} of {trace.length}. {s.note} Events so far: {s.events.join(", ") || "none"}.</p></div>
  </section>;
}
