import { useState } from "react";
import { Drawing, Box, Row, Name, ArrowKey } from "./decorator-drawing.jsx";
import { generatorLines, generatorManagerTrace, cacheStates } from "../../data/decorator-context-models.js";
import "./decorator-context.css";

// Colour meanings used by every drawing in this lesson:
// amber box = the original function; blue = the outer (or cap) wrapper;
// lavender = the inner (or double) wrapper and closure cells; neutral = other objects.
// Arrows: light solid = refers to; amber solid = call; amber dotted = return value;
// grey dashed = made by; coral = exception path. A warm white outline marks the current step.

export function StateButtons({ label, options, value, onChange }) {
  return <div className="dcl-controls" role="group" aria-label={label}>
    {options.map(([id, text]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>)}
  </div>;
}

export function StepButtons({ step, count, setStep, children }) {
  return <div className="dcl-controls">
    {children}
    <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0}>Back one step</button>
    <button type="button" onClick={() => setStep(step + 1)} disabled={step === count - 1}>Step forward</button>
    <button type="button" onClick={() => setStep(0)} disabled={step === 0}>Replay from the start</button>
  </div>;
}

// A vertical call chain: each box calls the one below it, and values return upward.
// boxes: [{ node, title, tone, rows: [[key, value, active]] }]; depth: call arrows followed;
// returns: values handed back so far, from the bottom box upward.
export function CallChain({ label, boxes, depth, returns, active, after }) {
  const n = boxes.length;
  const areas = { chain: boxes.map(b => `"${b.node}"`).join(" ") };
  const arrows = () => [
    ...boxes.slice(0, -1).map((b, i) => ({ key: `call-${i}`, from: b.node, to: boxes[i + 1].node, fromSide: "bottom", toSide: "top", fromAt: 0.22, toAt: 0.22, kind: i < depth ? "call" : "skip", active: i === depth - 1 && returns.length === 0 })),
    ...returns.map((value, j) => ({ key: `ret-${j}`, from: boxes[n - 1 - j].node, to: boxes[n - 2 - j].node, fromSide: "right", toSide: "right", fromAt: 0.5, toAt: 0.5, loop: 0.9, kind: "return", label: String(value), labelActive: j === returns.length - 1, active: j === returns.length - 1 })),
  ];
  return <Drawing className="dcd--labels-right dcd--chain" label={label} layouts={["chain"]} areas={areas} arrows={arrows} after={after}>
    {boxes.map(b => <Box key={b.node} node={b.node} area={b.node} tone={b.tone} title={b.title} active={active === b.node}>
      {b.rows.map(([k, v, on], i) => <Row key={i} k={k} v={v} active={on} />)}
    </Box>)}
  </Drawing>;
}

const ORIGINAL_BODY = "sum(values) / len(values)";

export function DecoratorBindingFigure() {
  const [view, setView] = useState("after");
  const before = view === "before", during = view === "call";
  const label = before
    ? "Before decoration: the name mean refers to the original function object mean."
    : during
      ? "During mean([18, 24]): the name mean leads to the wrapper, which prints enter mean, calls the original through its closure cell, receives 21.0, prints leave mean in finally and returns 21.0."
      : "After mean = logged(mean): the name mean refers to the wrapper function object. Its closure cell function refers to the same original function object, which has not moved. The finished logged call frame also referred to it.";
  return <figure className="dcl-figure" data-decorator-figure="binding">
    <Drawing label={label} layouts={["side", "stack"]}
      areas={{ side: `"nm wr orig" ". fr ."`, stack: `"nm" "wr" "orig" "fr"` }}
      arrows={layout => [
        { key: "name", from: "n-mean", to: before ? "orig" : "wr", fromSide: layout === "stack" ? "bottom" : "right", toSide: layout === "stack" ? "top" : "left", fromAt: 0.3, toAt: layout === "stack" ? 0.12 : 0.5, kind: during ? "call" : "ref", active: !during },
        !before && { key: "cell", from: "p-cell", to: "orig", fromSide: "right", toSide: layout === "stack" ? "right" : "left", kind: during ? "call" : "ref", active: during },
        view === "after" && { key: "frame", from: "p-frame", to: "orig", fromSide: "right", toSide: layout === "stack" ? "right" : "bottom", muted: true },
        during && (layout === "stack"
          ? { key: "ret", from: "orig", to: "wr", fromSide: "top", toSide: "bottom", fromAt: 0.72, toAt: 0.72, kind: "return", label: "③ 21.0", labelActive: true }
          : { key: "ret", from: "orig", to: "wr", fromSide: "bottom", toSide: "bottom", fromAt: 0.4, toAt: 0.6, kind: "return", label: "③ 21.0", labelSide: "below", labelActive: true }),
      ]}
      after={<ArrowKey items={during ? [["call", "call"], ["return", "returned value"]] : [["ref", "refers to"]]} />}>
      {layout => <>
      <Name node="n-mean" area="nm" text="mean" />
      <Box node="wr" area="wr" tone="b" title="function wrapper" hidden={before} active={during}>
        <Row k="__name__" v="'mean' (copied by wraps)" />
        <Row k="closure cell: function" port="p-cell" active={during} />
        {during && <><Row k="① print" v="enter mean" /><Row k="④ finally: print" v="leave mean" /><Row k="⑤ return" v="21.0" active /></>}
      </Box>
      <Box node="orig" area="orig" tone="a" title="function mean (the original)" active={during}>
        <Row k="body" v={ORIGINAL_BODY} />
        {during && <Row k="② runs with" v="[18, 24]" />}
      </Box>
      {(view === "after" || layout === "side") && <Box node="fr" area="fr" kind="frame" tone="n" title="frame logged(function) · finished" muted hidden={view !== "after"}>
        <Row k="function" port="p-frame" />
        <Row k="returned" v="wrapper" />
      </Box>}
      </>}
    </Drawing>
    <StateButtons label="Moment shown" value={view} onChange={setView} options={[["before", "Before @logged"], ["after", "After mean = logged(mean)"], ["call", "During mean([18, 24])"]]} />
  </figure>;
}

export function DecoratorFactoryFigure() {
  const [view, setView] = useState("definition");
  const definition = view === "definition";
  return <figure className="dcl-figure" data-decorator-figure="factory">
    {definition
      ? <Drawing className="dcd--pad-left" label="Definition time. 1: tagged('outer') returns a decorate function remembering label 'outer'. 2: tagged('inner') returns one remembering 'inner'. 3: def creates the original report. 4: the inner decorate, applied to report, makes wrapper 'inner', whose function cell refers to the original. 5: the outer decorate, applied to wrapper 'inner', makes wrapper 'outer'. 6: the name report is bound to wrapper 'outer'."
          layouts={["wide", "mid", "stack"]}
          areas={{ wide: `". dO dI ." "nR wO wI orig"`, mid: `". nR" "dO wO" "dI wI" ". orig"`, stack: `"dI" "dO" "nR" "wO" "wI" "orig"` }}
          arrows={layout => [
            { key: "name", from: "n-report", to: "wO", fromSide: layout === "wide" ? "right" : "bottom", toSide: layout === "wide" ? "left" : "top", fromAt: 0.5, toAt: layout === "wide" ? 0.5 : 0.15 },
            { key: "cellO", from: "p-wO", to: "wI", fromSide: "right", toSide: layout === "wide" ? "left" : "right" },
            { key: "cellI", from: "p-wI", to: "orig", fromSide: "right", toSide: layout === "wide" ? "left" : "right" },
            layout === "wide" ? { key: "madeO", from: "dO", to: "wO", fromSide: "bottom", toSide: "top", fromAt: 0.5, toAt: 0.5, kind: "made" }
              : layout === "mid" ? { key: "madeO", from: "dO", to: "wO", fromSide: "right", toSide: "left", kind: "made" }
                : { key: "madeO", from: "dO", to: "wO", fromSide: "left", toSide: "left", loop: 0.5, kind: "made" },
            layout === "wide" ? { key: "madeI", from: "dI", to: "wI", fromSide: "bottom", toSide: "top", fromAt: 0.5, toAt: 0.5, kind: "made" }
              : layout === "mid" ? { key: "madeI", from: "dI", to: "wI", fromSide: "right", toSide: "left", kind: "made" }
                : { key: "madeI", from: "dI", to: "wI", fromSide: "left", toSide: "left", loop: 1.6, kind: "made" },
          ]}
          after={<ArrowKey items={[["ref", "refers to"], ["made", "made by calling this decorate"]]} />}>
          <Box node="dO" area="dO" tone="b" gone title="① decorate · from tagged('outer')"><Row k="label" v="'outer'" /></Box>
          <Box node="dI" area="dI" tone="c" gone title="② decorate · from tagged('inner')"><Row k="label" v="'inner'" /></Box>
          <Name node="n-report" area="nR" text="report" />
          <Box node="wO" area="wO" tone="b" title="⑤ wrapper 'outer'"><Row k="label" v="'outer'" /><Row k="function" port="p-wO" /></Box>
          <Box node="wI" area="wI" tone="c" title="④ wrapper 'inner'"><Row k="label" v="'inner'" /><Row k="function" port="p-wI" /></Box>
          <Box node="orig" area="orig" tone="a" title="③ function report (original)"><Row code k={'print("body")'} /><Row code k="return 21" /></Box>
        </Drawing>
      : <CallChain label="Call time: report() enters wrapper 'outer', which prints outer before and calls wrapper 'inner', which prints inner before and calls the original. The original prints body and returns 21. 21 returns to wrapper 'inner', which prints inner after, then to wrapper 'outer', which prints outer after, then to the caller, which prints result 21."
          depth={3} returns={[21, 21, 21]} active={null}
          boxes={[
            { node: "caller", title: "caller", tone: "n", rows: [["calls", "report()"], ["⑥ print", "result 21"]] },
            { node: "wO", title: "wrapper 'outer'", tone: "b", rows: [["① print", "outer before"], ["⑤ print", "outer after"]] },
            { node: "wI", title: "wrapper 'inner'", tone: "c", rows: [["② print", "inner before"], ["④ print", "inner after"]] },
            { node: "orig", title: "function report (original)", tone: "a", rows: [["③ print", "body"], ["return", "21"]] },
          ]}
          after={<ArrowKey items={[["call", "call, through the function cell"], ["return", "returned value"]]} />} />}
    <StateButtons label="Moment shown" value={view} onChange={setView} options={[["definition", "Definition time: def runs once"], ["call", "Call time: report()"]]} />
  </figure>;
}

export function RegistryFigure() {
  return <figure className="dcl-figure" data-decorator-figure="registry">
    <Drawing label="The name handlers refers to a dict whose key 'celsius' refers to the function object convert_celsius. The name convert_celsius refers to the same function object; no wrapper was made."
      layouts={["side", "stack"]} areas={{ side: `"nH dict ." "nC fn fn"`, stack: `"nH" "dict" "nC" "fn"` }}
      arrows={layout => [
        { key: "h", from: "n-handlers", to: "dict", fromSide: layout === "stack" ? "bottom" : "right", toSide: layout === "stack" ? "top" : "left", fromAt: 0.3, toAt: layout === "stack" ? 0.15 : 0.5 },
        { key: "c", from: "n-convert", to: "fn", fromSide: layout === "stack" ? "bottom" : "right", toSide: layout === "stack" ? "top" : "left", fromAt: 0.3, toAt: layout === "stack" ? 0.15 : 0.5 },
        { key: "k", from: "p-celsius", to: "fn", fromSide: "right", toSide: layout === "stack" ? "right" : "top", toAt: layout === "stack" ? undefined : 0.8 },
      ]}
      after={<ArrowKey items={[["ref", "refers to"]]} />}>
      <Name node="n-handlers" area="nH" text="handlers" />
      <Box node="dict" area="dict" tone="n" title="dict"><Row k="'celsius'" port="p-celsius" /></Box>
      <Name node="n-convert" area="nC" text="convert_celsius" />
      <Box node="fn" area="fn" tone="a" title="function convert_celsius"><Row k="body" v="value * 9 / 5 + 32" /></Box>
    </Drawing>
  </figure>;
}

export function CacheFigure() {
  const [id, setId] = useState("hit");
  const s = cacheStates.find(c => c.id === id);
  const label = `${s.call}: ${s.hit ? "hit; the cached result returns and the body does not run" : "miss; the body runs and its result is stored"}. Cache entries, newest first: ${s.slots.map(([k, v]) => `${k} gives ${v}`).join(", ")}${s.evicted ? `; 20 was evicted as the least recently used` : ""}.`;
  const empty = 4 - s.slots.length;
  return <figure className="dcl-figure" data-decorator-figure="cache">
    <Drawing label={label} layouts={["side", "stack"]} areas={{ side: `"call cache body"`, stack: `"call" "cache" "body"` }}
      arrows={layout => {
        const v = layout === "stack";
        const down = (from, to, at) => v ? { from, to, fromSide: "bottom", toSide: "top", fromAt: at, toAt: at } : { from, to, fromSide: "right", toSide: "left", fromAt: at, toAt: at };
        const up = (from, to, at) => v ? { from, to, fromSide: "top", toSide: "bottom", fromAt: at, toAt: at } : { from, to, fromSide: "left", toSide: "right", fromAt: at, toAt: at };
        return [
          { key: "c1", ...down("call", "cache", v ? 0.25 : 0.3), kind: "call" },
          { key: "c2", ...up("cache", "call", v ? 0.75 : 0.7), kind: "return" },
          { key: "b1", ...down("cache", "body", v ? 0.25 : 0.3), kind: s.hit ? "skip" : "call" },
          { key: "b2", ...up("body", "cache", v ? 0.75 : 0.7), kind: s.hit ? "skip" : "return" },
        ];
      }}
      after={<ArrowKey items={[["call", "call"], ["return", "returned value"], ["skip", "not used on a hit"]]} />}>
      <Box node="call" area="call" tone="n" title="caller"><Row k="calls" v={s.call} /><Row k="receives" v={s.slots[0][1]} active /></Box>
      <Box node="cache" area="cache" tone="b" title="lru_cache wrapper · maxsize=4">
        {s.slots.map(([k, v], i) => <Row key={k} k={`${k}`} v={v} active={i === 0} />)}
        {Array.from({ length: empty }, (_, i) => <Row key={`e${i}`} k="—" v="empty slot" />)}
        {s.evicted && <Row struck k={`${s.evicted[0]}`} v="evicted" />}
        <Row k={s.hit ? "hit" : "miss"} v={`hits ${s.info.hits} · misses ${s.info.misses}`} />
      </Box>
      <Box node="body" area="body" tone="a" title="function fahrenheit (original)" muted={s.hit}><Row k="prints" v={s.printed} /><Row k="returns" v="celsius * 9 / 5 + 32" /></Box>
    </Drawing>
    <StateButtons label="Call shown" value={id} onChange={setId} options={[["miss", "First fahrenheit(20)"], ["hit", "Second fahrenheit(20)"], ["fill", "Then 0, 10 and 30"], ["evict", "Then 40"]]} />
  </figure>;
}

const GEN_BODIES = [["succeeds", "Body succeeds"], ["raises", "Body raises ValueError"], ["second-yield", "Generator yields twice"]];

export function GeneratorManagerFigure() {
  const [body, setBody] = useState("succeeds");
  const [step, setStep] = useState(2);
  const trace = generatorManagerTrace(body), s = trace[Math.min(step, trace.length - 1)];
  const lines = body === "second-yield" ? generatorLines.twice : generatorLines.normal;
  const yieldAt = body === "second-yield" ? 2 : 3;
  const exitCall = body === "raises" ? "calls throw()" : "calls next()";
  const outcome = s.lane === "after" ? "continue after the with statement" : s.lane === "handler" ? `outer handler: ${s.error}` : "not reached yet";
  return <figure className="dcl-figure dcl-lab" data-decorator-figure="generator-manager" data-live-exploration="">
    <Drawing className="dcd--gen" label={`Step ${step + 1} of ${trace.length}. The with statement is at ${s.lane}; the generator is ${s.gen}. ${s.note}`}
      layouts={["side", "stack"]} areas={{ side: `"wl gen" "term ."`, stack: `"wl" "gen" "term"` }}
      arrows={layout => {
        const v = layout === "stack";
        if (s.arrow === "next" && s.lane === "enter") return [{ key: "a", from: "p-enter", to: "g0", fromSide: "right", toSide: v ? "right" : "left", kind: "call", label: v ? "next()" : null, labelActive: true, active: true }];
        if (s.arrow === "yield") return [{ key: "a", from: `g${yieldAt}`, to: "w-enter", fromSide: v ? "right" : "left", toSide: "right", kind: "return", label: v ? "file" : null, labelActive: true, active: true }];
        if (s.arrow === "next" || s.arrow === "throw") return [{ key: "a", from: "p-exit", to: `g${yieldAt}`, fromSide: "right", toSide: v ? "right" : "left", kind: "call", label: v ? (s.arrow === "throw" ? "throw()" : "next()") : null, labelActive: true, active: true }];
        return [];
      }}
      after={<ArrowKey items={[["call", "the manager calls into the generator"], ["return", "the yielded value comes back"]]} />}>
      <Box node="wl" area="wl" tone="n" title="with text_resource(…) as file:">
        <Row node="w-enter" k="__enter__()" v="calls next()" port="p-enter" active={s.lane === "enter"} />
        <Row k="body" v={body === "raises" ? "raise ValueError(…)" : "reads the lines"} active={s.lane === "body"} />
        <Row k="__exit__(…)" v={exitCall} port="p-exit" active={s.lane === "exit"} />
      </Box>
      <Box node="gen" area="gen" tone="c" title={`generator text_resource · ${s.gen}`}>
        {lines.map((line, i) => <Row key={i} node={`g${i}`} code k={line} v={i === yieldAt && s.arrow === "yield" ? "hands back file" : i === yieldAt && s.gen.startsWith("suspended") && s.lines.includes(i) ? "waiting here" : null} active={s.lines.includes(i)} />)}
      </Box>
      <Box node="term" area="term" tone={s.lane === "handler" ? "err" : "n"} kind="term" title="after the with block" active={s.lane === "after" || s.lane === "handler"}><Row k="outcome" v={outcome} /></Box>
    </Drawing>
    <StepButtons step={step} count={trace.length} setStep={setStep}>
      <label>Case<select value={body} onChange={e => { setBody(e.target.value); setStep(2); }}>{GEN_BODIES.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select></label>
    </StepButtons>
    <div className="dcl-readout" aria-live="polite"><p>Step {step + 1} of {trace.length}. {s.note} Printed so far: <code>{s.output.join(" · ")}</code></p></div>
  </figure>;
}
