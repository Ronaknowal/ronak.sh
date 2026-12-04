import { useState } from "react";
import { initialObjectState, methodCallFrames, initialLookupState, lookupValues, lookupAction, readingCandidates, validateReading, compositionFrames } from "../../data/oop-foundations-model";
import { ObjectDrawing, Box, Row, DictLabel, Names, Cells, ArrowKey } from "./oop-drawing.jsx";
import "./oop-foundations.css";

const valuesText = values => `[${values.join(", ")}]`;
const toneOf = id => (id === "A" ? "a" : "b");
const nameArrow = (from, to, layout, extra = {}) => ({ from, to, fromSide: layout === "stack" ? "bottom" : "right", toSide: layout === "stack" ? "top" : "left", ...extra });
const loop = (from, to, extra = {}) => ({ from, to, fromSide: "right", toSide: "right", ...extra });

function LogInstance({ id, name, linkActive, active }) {
  return <Box node={`obj${id}`} area={`o${id}`} tone={toneOf(id)} title={`instance ${id}`} active={active}>
    <Row link k="__class__" port={`p${id}class`} active={linkActive} />
    <DictLabel />
    <Row k="name" v={`'${name}'`} />
    <Row k="values" port={`p${id}values`} />
  </Box>;
}

function ListBox({ id, label, tone, values, fresh = -1, hidden, active }) {
  return <Box node={`list${id}`} area={`l${id}`} tone={tone} title={label} hidden={hidden} active={active}>
    <div className="oopd-list-body"><Cells values={values} fresh={fresh} /></div>
  </Box>;
}

function ReadingLogClass({ activeMethod }) {
  return <Box node="cls" area="cls" tone="c" title="class ReadingLog">
    <DictLabel />
    {["__init__", "add", "mean"].map(method => <Row key={method} node={`cls-${method}`} k={method} v="function" active={activeMethod === method} />)}
  </Box>;
}

const logArrows = (layout, { names, activeName, activeObject, linkActive, dimLinks }) => [
  ...names.map(([nameId, objectId]) => nameArrow(`n-${nameId}`, `obj${objectId}`, layout, { active: activeName === nameId })),
  loop("pAvalues", "listA", { active: activeObject === "A" && linkActive === "values" }),
  loop("pBvalues", "listB", { active: activeObject === "B" && linkActive === "values" }),
  loop("pAclass", "cls", { kind: "class", toAt: 0.16, active: linkActive === "classA", muted: dimLinks && linkActive !== "classA" }),
  loop("pBclass", "cls", { kind: "class", toAt: 0.84, active: linkActive === "classB", muted: dimLinks && linkActive !== "classB" }),
];

const LOG_AREAS = {
  side: `"nA oA" ". lA" ". cls" "nB oB" ". lB"`,
  stack: `"nA" "oA" "lA" "cls" "nB" "oB" "lB"`,
};

const ARROW_KEY = [["ref", "solid: refers to"], ["class", "dashed: __class__, where attribute lookup continues"]];

export function ClassInstanceFigure() {
  const [late, setLate] = useState(true);
  const listA = late ? [18, 24, 30] : [18, 24];
  return <figure className="oop-figure" data-oop-figure="class-instances">
    <ObjectDrawing label={`Names morning${late ? " and alias" : ""} refer to instance A; evening refers to instance B. Each instance has its own __dict__ with name and values, and a __class__ link to the one class ReadingLog, which holds __init__, add and mean. List A holds ${valuesText(listA)}; list B is empty.`}
      layouts={["side", "stack"]} areas={LOG_AREAS}
      arrows={layout => logArrows(layout, { names: late ? [["morning", "A"], ["alias", "A"], ["evening", "B"]] : [["morning", "A"], ["evening", "B"]] })}
      after={<ArrowKey items={ARROW_KEY} />}>
      {layout => <>
        <Names area="nA" stack={layout === "stack"} names={[{ id: "n-morning", text: "morning" }, ...(late ? [{ id: "n-alias", text: "alias" }] : [])]} />
        <LogInstance id="A" name="morning" />
        <ListBox id="A" label="list A" tone="a" values={listA} fresh={late ? 2 : -1} />
        <ReadingLogClass />
        <Names area="nB" stack={layout === "stack"} names={[{ id: "n-evening", text: "evening" }]} />
        <LogInstance id="B" name="evening" />
        <ListBox id="B" label="list B" tone="b" values={[]} />
      </>}
    </ObjectDrawing>
    <div className="oop-controls" role="group" aria-label="Program state shown">
      <button type="button" aria-pressed={!late} onClick={() => setLate(false)}>After morning.add(24)</button>
      <button type="button" aria-pressed={late} onClick={() => setLate(true)}>After alias = morning; alias.add(30)</button>
    </div>
  </figure>;
}

const READINGS = [18, 24, 30];
const BINDING_AREAS = {
  side: `"nA oA" ". lA" "fr cls" "nB oB" ". lB"`,
  stack: `"fr" "nA" "oA" "lA" "cls" "nB" "oB" "lB"`,
};

export function OopBindingLab() {
  const [state, setState] = useState(initialObjectState);
  const [receiver, setReceiver] = useState("morning");
  const [kept, setKept] = useState(0);
  const [step, setStep] = useState(4);
  const value = READINGS[kept % READINGS.length];
  const frames = methodCallFrames(state, receiver, value);
  const frame = frames[step];
  const target = frame.object;
  const reset = () => { setState(initialObjectState()); setReceiver("morning"); setKept(0); setStep(4); };
  const lists = frame.state;
  const freshA = step === 4 && target === "A" ? lists.A.length - 1 : -1;
  const freshB = step === 4 && target === "B" ? lists.B.length - 1 : -1;
  return <section data-live-exploration className="oop-lab" aria-label="Which object does a method call change?" data-oop-lab="binding">
    <ObjectDrawing label={`${receiver} refers to instance ${target}. Step ${step} of 4: ${frame.title}. List A ${valuesText(lists.A)}, list B ${valuesText(lists.B)}.`}
      layouts={["side", "stack"]} areas={BINDING_AREAS}
      arrows={layout => [
        ...logArrows(layout, { names: [["morning", "A"], ["alias", "A"], ["evening", "B"]], activeName: step >= 1 ? receiver : null, activeObject: step >= 4 ? target : null, linkActive: step === 2 ? `class${target}` : step >= 4 ? "values" : null, dimLinks: step >= 2 }),
        layout === "stack" ? loop("pFself", `obj${target}`, { toAt: 0.06, active: step === 3 }) : { from: "pFself", to: `obj${target}`, fromSide: "right", toSide: "left", toAt: target === "A" ? 0.86 : 0.18, active: step === 3 },
        layout === "stack" ? loop("pFruns", "cls-add", { kind: "call" }) : { from: "pFruns", to: "cls-add", fromSide: "right", toSide: "left", kind: "call" },
      ]}>
      {layout => {
        const selfFirst = layout === "stack" ? target === "B" : target === "A";
        const selfRow = <Row key="self" k="self" port="pFself" active={step === 3} />;
        const runsRow = <Row key="runs" k="runs" v="ReadingLog.add" port="pFruns" />;
        return <>
          <Box node="frame" area="fr" kind="frame" title={`frame: ${receiver}.add(${value})`} hidden={step < 3}>
            {selfFirst ? [selfRow, runsRow] : [runsRow, selfRow]}
            <Row k="value" v={String(value)} />
          </Box>
          <Names area="nA" stack={layout === "stack"} names={[{ id: "n-morning", text: "morning", active: step >= 1 && receiver === "morning" }, { id: "n-alias", text: "alias", active: step >= 1 && receiver === "alias" }]} />
          <LogInstance id="A" name="morning" active={step >= 1 && target === "A"} linkActive={step === 2 && target === "A"} />
          <ListBox id="A" label="list A" tone="a" values={lists.A} fresh={freshA} />
          <ReadingLogClass activeMethod={step >= 2 ? "add" : null} />
          <Names area="nB" stack={layout === "stack"} names={[{ id: "n-evening", text: "evening", active: step >= 1 && receiver === "evening" }]} />
          <LogInstance id="B" name="evening" active={step >= 1 && target === "B"} linkActive={step === 2 && target === "B"} />
          <ListBox id="B" label="list B" tone="b" values={lists.B} fresh={freshB} />
        </>;
      }}
    </ObjectDrawing>
    <div className="oop-controls">
      <label>Receiving name<select aria-label="Receiving name" value={receiver} onChange={e => { setReceiver(e.target.value); setStep(4); }}><option>morning</option><option>evening</option><option>alias</option></select></label>
      <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0}>Back one step</button>
      <button type="button" onClick={() => setStep(step + 1)} disabled={step === 4}>Step forward</button>
      <button type="button" onClick={() => { setState(frames[4].state); setKept(kept + 1); setStep(4); }}>Keep result; make the next call</button>
      <button type="button" onClick={reset}>Reset</button>
    </div>
    <div className="oop-readout oop-feedback" aria-live="polite" aria-atomic="true">
      <p><code>{receiver}.add({value})</code> · step {step} of 4 · <strong>{frame.title.replace(/^\d · /, "")}.</strong> {frame.note}{step >= 3 ? <> For this ordinary method it is the same call as <code>ReadingLog.add({receiver}, {value})</code>.</> : null}</p>
    </div>
  </section>;
}

const lookupAreas = (ownA, ownB) => ({
  side: ['"na oA"', ownA ? '". lA"' : "", '"nb oB"', ownB ? '". lB"' : "", '". cls"', '". lC"'].filter(Boolean).join(" "),
  stack: ['"na"', '"oA"', ownA ? '"lA"' : "", '"nb"', '"oB"', ownB ? '"lB"' : "", '"cls"', '"lC"'].filter(Boolean).join(" "),
});
const OWN_LIST = { A: "E", B: "D" };

function SharedInstance({ id, own, traced }) {
  const miss = traced && own === null;
  return <Box node={`obj${id}`} area={`o${id}`} tone={toneOf(id)} title={`instance ${id}`} active={traced}>
    <Row link k="__class__" port={`p${id}class`} active={miss} />
    <DictLabel />
    {own === null ? <Row k="no 'values' key" miss={miss} /> : <Row k="values" port={`p${id}values`} active={traced} />}
  </Box>;
}

export function OopLookupLab() {
  const start = initialLookupState("class");
  const [state, setState] = useState(() => lookupAction(start, "A", "append"));
  const [receiver, setReceiver] = useState("A");
  const [history, setHistory] = useState(() => [start]);
  const [message, setMessage] = useState("a.values was not in A's __dict__, so lookup followed __class__ to SharedLog and found list C. append(18) changed list C, which b.values also reaches.");
  const chosen = lookupValues(state, receiver);
  const r = receiver.toLowerCase();
  const listName = found => (found.source === "class" ? "list C" : `list ${OWN_LIST[found.listId]}`);
  const act = action => {
    const next = lookupAction(state, receiver, action);
    setHistory([...history, state]);
    setState(next);
    setMessage(action === "assign"
      ? `${r}.values = [99] wrote a new key into ${receiver}'s own __dict__, pointing at new list ${OWN_LIST[receiver]}. SharedLog.values still refers to list C; the other instance is unchanged.`
      : chosen.source === "class"
        ? `${r}.values was not in ${receiver}'s __dict__, so lookup followed __class__ to SharedLog and found list C. append(18) changed list C itself; nothing was assigned.`
        : `${r}.values was found in ${receiver}'s own __dict__ (list ${OWN_LIST[receiver]}), so lookup stopped there. append(18) changed only that list.`);
  };
  const reset = () => { setReceiver("A"); setState(lookupAction(start, "A", "append")); setHistory([start]); setMessage("Reset to the state after a.values.append(18): both instances still reach list C."); };
  const traceA = receiver === "A", traceB = receiver === "B";
  return <section data-live-exploration className="oop-lab" aria-label="Attribute lookup versus assignment" data-oop-lab="lookup">
    <ObjectDrawing label={`Tracing ${r}.values: found on the ${chosen.source}, ${listName(chosen)} ${valuesText(chosen.values)}. List C ${valuesText(state.shared)}.`}
      layouts={["side", "stack"]} areas={lookupAreas(state.ownA !== null, state.ownB !== null)}
      arrows={layout => [
        nameArrow("n-a", "objA", layout, { active: traceA }),
        nameArrow("n-b", "objB", layout, { active: traceB }),
        loop("pAvalues", "listA", { active: traceA && chosen.source === "instance" }),
        loop("pBvalues", "listB", { active: traceB && chosen.source === "instance" }),
        loop("pAclass", "cls", { kind: "class", toAt: 0.14, active: traceA && chosen.source === "class", muted: !(traceA && chosen.source === "class") }),
        loop("pBclass", "cls", { kind: "class", toAt: 0.34, active: traceB && chosen.source === "class", muted: !(traceB && chosen.source === "class") }),
        loop("pCvalues", "listC", { active: chosen.source === "class" }),
      ]}>
      {layout => <>
        <Names area="na" stack={layout === "stack"} names={[{ id: "n-a", text: "a", active: traceA }]} />
        <SharedInstance id="A" own={state.ownA} traced={traceA} />
        {state.ownA !== null && <ListBox id="A" label={`list ${OWN_LIST.A}`} tone="a" values={state.ownA} active={traceA} />}
        <Names area="nb" stack={layout === "stack"} names={[{ id: "n-b", text: "b", active: traceB }]} />
        <SharedInstance id="B" own={state.ownB} traced={traceB} />
        {state.ownB !== null && <ListBox id="B" label={`list ${OWN_LIST.B}`} tone="b" values={state.ownB} active={traceB} />}
        <Box node="cls" area="cls" tone="c" title="class SharedLog">
          <DictLabel />
          <Row k="values" port="pCvalues" active={chosen.source === "class"} />
        </Box>
        <ListBox id="C" label="list C" tone="c" values={state.shared} active={chosen.source === "class"} />
      </>}
    </ObjectDrawing>
    <div className="oop-controls">
      <label>Name to use<select aria-label="Name to use" value={receiver} onChange={e => setReceiver(e.target.value)}><option value="A">a</option><option value="B">b</option></select></label>
      <button type="button" onClick={() => act("append")}><code>{r}.values.append(18)</code></button>
      <button type="button" onClick={() => act("assign")}><code>{r}.values = [99]</code></button>
      <button type="button" disabled={!history.length} onClick={() => { setState(history.at(-1)); setHistory(history.slice(0, -1)); setMessage("Previous state restored."); }}>Undo</button>
      <button type="button" onClick={reset}>Reset</button>
    </div>
    <div className="oop-readout oop-feedback" aria-live="polite" aria-atomic="true">
      <p><code>{r}.values</code> now reads <strong>{valuesText(chosen.values)}</strong> from {listName(chosen)}. {message}</p>
    </div>
  </section>;
}

export function OopValidationLab() {
  const [candidate, setCandidate] = useState("bool");
  const result = validateReading(candidate);
  const blocked = result.gates.findIndex(gate => gate.status === "blocked");
  const rows = ["in", "g1", "g2", "g3", "g4", "out"];
  const errorRow = blocked >= 0 ? blocked + 1 : rows.length - 1;
  const side = rows.map((row, index) => `"${row} ${index === errorRow ? "err" : "."}"`).join(" ");
  const stack = [...rows, "err"].map(row => `"${row}"`).join(" ");
  const after = result.error ? [18] : [18, 24];
  const fmt = values => values.map(v => v.toFixed(1));
  return <section data-live-exploration className="oop-lab" aria-label="Where must add stop?" data-oop-lab="validation">
    <ObjectDrawing label={`log.add(${result.candidate.code}): ${result.error || "all checks pass and append runs"}. The list is ${valuesText(fmt(after))}.`}
      layouts={["side", "stack"]} areas={{ side, stack }}
      arrows={layout => [
        { from: "in", to: "g1", fromSide: "bottom", toSide: "top", fromAt: 0.2, toAt: 0.2 },
        ...[0, 1, 2].map(i => ({ from: `g${i + 1}`, to: `g${i + 2}`, fromSide: "bottom", toSide: "top", fromAt: 0.2, toAt: 0.2, muted: result.gates[i].status !== "passed" })),
        { from: "g4", to: "out", fromSide: "bottom", toSide: "top", fromAt: 0.2, toAt: 0.2, muted: !!result.error, active: !result.error },
        ...(blocked >= 0 ? [layout === "stack" ? loop(`g${blocked + 1}`, "err", { active: true }) : { from: `g${blocked + 1}`, to: "err", fromSide: "right", toSide: "left", active: true }] : []),
      ]}>
      <Box node="in" area="in" kind="frame" title="call"><Row k={`log.add(${result.candidate.code})`} /></Box>
      {result.gates.map((gate, index) => <Box key={gate.label} node={`g${index + 1}`} area={`g${index + 1}`} kind="wrap" tone={gate.status === "blocked" ? "a" : "n"} active={gate.status === "blocked"} muted={gate.status === "waiting"} title={`check ${index + 1} · ${gate.status === "passed" ? "passed" : gate.status === "blocked" ? "stops here" : "not reached"}`}>
        <Row k={gate.label} />
      </Box>)}
      <Box node="out" area="out" tone="a" title="self._values afterwards"><div className="oopd-list-body"><Cells values={fmt(after)} fresh={result.error ? -1 : 1} /></div></Box>
      <Box node="err" area="err" kind="wrap" tone="a" className="oop-error-box" title="raise" hidden={!result.error}><Row k={result.error || "no exception"} /></Box>
    </ObjectDrawing>
    <div className="oop-controls">
      <label>Candidate reading<select aria-label="Candidate reading" value={candidate} onChange={e => setCandidate(e.target.value)}>{readingCandidates.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
    </div>
    <div className="oop-readout oop-feedback" aria-live="polite" aria-atomic="true">
      <p><strong>{result.error || "Accepted: add returns None."}</strong> {result.error ? "The exception ends add before append, so the list keeps [18.0]; count and mean are unchanged." : "24 becomes 24.0 in float storage. Only after every check passes does append change the list: the count becomes 2 and the mean 21.0."}</p>
    </div>
  </section>;
}

const COMPOSITION_AREAS = {
  side: `"nR oR" "F1 fC" "F2 fF"`,
  stack: `"nR" "oR" "fC" "fF" "F1" "F2"`,
};

export function OopCompositionLab() {
  const [formatter, setFormatter] = useState("celsius");
  const [step, setStep] = useState(4);
  const value = 20;
  const frames = compositionFrames(value, formatter);
  const frame = frames[step];
  const formatted = frames[3].output;
  const chosenNode = formatter === "celsius" ? "fC" : "fF";
  return <section data-live-exploration className="oop-lab" aria-label="Change a collaborator, keep the report" data-oop-lab="composition">
    <ObjectDrawing label={`report.formatter refers to the ${formatter === "celsius" ? "CelsiusFormatter" : "FahrenheitFormatter"} instance. Step ${step} of 4: ${frame.title}.`}
      layouts={["side", "stack"]} areas={COMPOSITION_AREAS}
      arrows={layout => [
        nameArrow("n-report", "oR", layout),
        loop("pRformatter", chosenNode, { active: step === 2 }),
        layout === "stack" ? loop("pF1self", "oR", { toAt: 0.12, active: step === 1 }) : { from: "pF1self", to: "oR", fromSide: "right", toSide: "left", toAt: 0.8, active: step === 1 },
        layout === "stack" ? loop("pF2self", chosenNode, { toAt: 0.12, active: step === 2 }) : { from: "pF2self", to: chosenNode, fromSide: "right", toSide: "left", active: step === 2 },
        { from: "F1", to: "F2", fromSide: "bottom", toSide: "top", fromAt: 0.22, toAt: 0.22, kind: "call", active: step === 2 },
        { from: "F2", to: "F1", fromSide: "top", toSide: "bottom", fromAt: 0.62, toAt: 0.62, kind: "return", active: step === 3 },
      ]}>
      {layout => <>
        <Names area="nR" stack={layout === "stack"} names={[{ id: "n-report", text: "report" }]} />
        <Box node="oR" area="oR" tone="a" title="Report instance" active={step === 1}>
          <DictLabel />
          <Row k="formatter" port="pRformatter" active={step === 2} />
        </Box>
        {[["fC", "celsius", "CelsiusFormatter"], ["fF", "fahrenheit", "FahrenheitFormatter"]].map(([node, id, label]) => <Box key={node} node={node} area={node} tone="b" title={`${label} instance`} active={formatter === id && step === 2} muted={formatter !== id}>
          <Row k="format(celsius)" v={id === "celsius" ? "keeps C" : "C × 9/5 + 32"} />
        </Box>)}
        <Box node="F1" area="F1" kind="frame" title="frame: render(self, celsius)" hidden={step < 1}>
          <Row k="self" port="pF1self" active={step === 1} />
          <Row k="celsius" v={String(value)} />
          <Row k="text" v={step >= 3 ? `'${formatted}'` : "waiting"} fresh={step === 3} />
          <Row k="returns" v={step >= 4 ? `'Reading: ${formatted}'` : "—"} fresh={step === 4} />
        </Box>
        <Box node="F2" area="F2" kind="frame" title="frame: format(self, celsius)" hidden={step < 2}>
          <Row k="self" port="pF2self" active={step === 2} />
          <Row k="celsius" v={String(value)} />
          <Row k="returns" v={step >= 3 ? `'${formatted}'` : "—"} fresh={step === 3} />
        </Box>
      </>}
    </ObjectDrawing>
    <ArrowKey items={[["call", "call into format"], ["return", "value returned to render"]]} />
    <div className="oop-controls">
      <label>Formatter object<select aria-label="Formatter object" value={formatter} onChange={e => { setFormatter(e.target.value); setStep(4); }}><option value="celsius">CelsiusFormatter</option><option value="fahrenheit">FahrenheitFormatter</option></select></label>
      <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0}>Back one step</button>
      <button type="button" onClick={() => setStep(step + 1)} disabled={step === 4}>Step forward</button>
    </div>
    <div className="oop-readout oop-feedback" aria-live="polite" aria-atomic="true">
      <p><code>report.render(20)</code> · step {step} of 4 · <strong>{frame.title.replace(/^\d · /, "")}.</strong> {frame.note}{step === 4 ? <> The caller receives <code>"{frame.output}"</code>.</> : null}</p>
    </div>
  </section>;
}

const RECORD_AREAS = {
  side: `"na oA" ". lA" "nb oB" ". lB"`,
  stack: `"na" "oA" "lA" "nb" "oB" "lB"`,
};

export function OopRecordDiagram() {
  const [reviewed, setReviewed] = useState(false);
  const tagsA = reviewed ? ["'reviewed'"] : [];
  return <figure className="oop-figure" data-oop-figure="record-identity">
    <ObjectDrawing label={`a refers to Reading A and b to Reading B. Both have celsius 20.0; A's tags list ${reviewed ? "holds 'reviewed'" : "is empty"}, B's tags list is empty.`}
      layouts={["side", "stack"]} areas={RECORD_AREAS}
      arrows={layout => [nameArrow("n-a", "objA", layout), nameArrow("n-b", "objB", layout), loop("pAtags", "listA"), loop("pBtags", "listB")]}>
      {layout => <>
        <Names area="na" stack={layout === "stack"} names={[{ id: "n-a", text: "a" }]} />
        <Box node="objA" area="oA" tone="a" title="Reading object A"><Row k="celsius" v="20.0" /><Row k="tags" port="pAtags" /></Box>
        <ListBox id="A" label="list A" tone="a" values={tagsA} fresh={reviewed ? 0 : -1} />
        <Names area="nb" stack={layout === "stack"} names={[{ id: "n-b", text: "b" }]} />
        <Box node="objB" area="oB" tone="b" title="Reading object B"><Row k="celsius" v="20.0" /><Row k="tags" port="pBtags" /></Box>
        <ListBox id="B" label="list B" tone="b" values={[]} />
      </>}
    </ObjectDrawing>
    <div className="oop-controls" role="group" aria-label="Program state shown">
      <button type="button" aria-pressed={!reviewed} onClick={() => setReviewed(false)}>Just created</button>
      <button type="button" aria-pressed={reviewed} onClick={() => setReviewed(true)}>After a.tags.append("reviewed")</button>
    </div>
    <dl className="oop-compare" aria-live="polite">
      <dt><code>a == b</code> compares fields, one pair at a time</dt>
      <dd>celsius: 20.0 and 20.0 are equal · tags: {reviewed ? "['reviewed'] and [] differ" : "[] and [] are equal"} → <strong>{reviewed ? "False" : "True"}</strong></dd>
      <dt><code>a is b</code> asks whether both arrows reach one object</dt>
      <dd>a reaches object A and b reaches object B → <strong>False</strong></dd>
    </dl>
  </figure>;
}

const SENSOR_AREAS = {
  side: `"ns oS" ". cCal" ". cSen" ". cObj"`,
  stack: `"ns" "oS" "cCal" "cSen" "cObj"`,
};

export function InheritanceFigure() {
  const [trace, setTrace] = useState("correct");
  const correct = trace === "correct";
  return <figure className="oop-figure" data-oop-figure="inheritance-mro">
    <ObjectDrawing label={`sensor refers to an instance whose __dict__ holds name 'room' and offset -0.5. Its __class__ is CalibratedSensor, whose base is Sensor, whose base is object. Tracing ${correct ? "sensor.correct(24)" : "sensor.describe()"}.`}
      layouts={["side", "stack"]} areas={SENSOR_AREAS}
      arrows={layout => [
        nameArrow("n-sensor", "oS", layout, { active: true }),
        loop("pSclass", "cCal", { kind: "class", toAt: 0.1, active: true }),
        loop("pCalbase", "cSen", { kind: "base", toAt: 0.1, active: !correct, muted: correct }),
        loop("pSenbase", "cObj", { kind: "base", toAt: 0.12, muted: true }),
      ]}>
      {layout => <>
        <Names area="ns" stack={layout === "stack"} names={[{ id: "n-sensor", text: "sensor", active: true }]} />
        <Box node="oS" area="oS" tone="a" title="instance of CalibratedSensor" active>
          <Row link k="__class__" port="pSclass" active />
          <DictLabel />
          <Row k="name" v="'room'" />
          <Row k="offset" v="-0.5" />
        </Box>
        <Box node="cCal" area="cCal" tone="c" title="MRO 1 · class CalibratedSensor">
          <Row link k="__bases__" port="pCalbase" active={!correct} />
          <DictLabel />
          <Row k="__init__" v="function" />
          <Row k="correct" v="function" active={correct} />
          <Row k="describe" v="function" active={!correct} />
        </Box>
        <Box node="cSen" area="cSen" tone="c" title="MRO 2 · class Sensor" muted={correct}>
          <Row link k="__bases__" port="pSenbase" />
          <DictLabel />
          <Row k="__init__" v="function" />
          <Row k="correct" v="function" />
          <Row k="describe" v="function" active={!correct} />
        </Box>
        <Box node="cObj" area="cObj" tone="c" title="MRO 3 · class object" muted>
          <DictLabel />
          <Row k="__init__" v="function" />
          <Row k="__repr__ …" v="functions" />
        </Box>
      </>}
    </ObjectDrawing>
    <div className="oop-controls" role="group" aria-label="Lookup to trace">
      <button type="button" aria-pressed={correct} onClick={() => setTrace("correct")}>Trace sensor.correct(24)</button>
      <button type="button" aria-pressed={!correct} onClick={() => setTrace("describe")}>Trace sensor.describe()</button>
    </div>
    <p className="oop-readout" aria-live="polite">{correct
      ? <>correct is not in the instance's <code>__dict__</code>, so the search follows <code>__class__</code> to MRO 1. CalibratedSensor defines correct, so the search stops there and returns 24 + (−0.5) = 23.5. Sensor.correct is never reached: it is <strong>overridden</strong>.</>
      : <>The search finds describe in MRO 1, so CalibratedSensor.describe runs. Its <code>super().describe()</code> restarts the search at the class <em>after</em> CalibratedSensor in the MRO. That is MRO 2, so Sensor.describe runs and returns "Sensor room". CalibratedSensor.describe then adds its offset and returns "Sensor room (offset -0.5)".</>}</p>
  </figure>;
}
