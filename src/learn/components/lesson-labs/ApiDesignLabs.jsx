import { useId, useState } from "react";
import { Drawing, Box, Row, Names, Cells, ArrowKey } from "./api-design-drawing.jsx";
import { scoreFixtures, apiBoundary, ownershipTrace, ownershipModes, compatibilityModel } from "../../data/api-design-models.js";

const show = value => typeof value === "boolean" ? (value ? "true" : "false") : Number.isNaN(value) ? "NaN" : String(value);
const pyDict = entries => entries.length ? `{${entries.map(([name, value]) => `'${name}': ${Number.isInteger(value) ? value.toFixed(1) : value}`).join(", ")}}` : "{}";

function Select({ label, value, onChange, items }) {
  const id = useId();
  return <label className="api-select"><span id={id}>{label}</span><select aria-labelledby={id} value={value} onChange={event => onChange(event.target.value)}>{items.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>;
}

function Steps({ step, count, setStep }) {
  return <>
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
    <span className="api-step">Step {step + 1} of {count}</span>
    <button type="button" disabled={step === count - 1} onClick={() => setStep(step + 1)}>Next</button>
    <button type="button" onClick={() => setStep(0)}>Replay from start</button>
  </>;
}

/* ---------- Section 5: names, objects and an append ---------- */

const OWNER_AREAS = {
  shared: { side: `"nf fn" "nl list"`, stack: `"nf" "fn" "nl" "list"` },
  mutate: { side: `"nl list"`, stack: `"nl" "list"` },
  copy: { side: `"nl list" "nr copy"`, stack: `"nl" "list" "nr" "copy"` },
  nested: { side: `"na outerA inner" "nb outerB inner"`, stack: `"na nb" "outerA outerB" "inner inner"` },
};
const TONE = { default: "a", input: "a", result: "b", outerA: "a", outerB: "b", inner: "c", fn: "n" };
const TITLE = { default: "default list", input: "list A (the caller's)", result: "list B (new)", outerA: "outer list A", outerB: "outer list B", inner: "inner list C", fn: "function shared" };

function ownershipNames(mode, refs) {
  const has = name => refs.some(([n]) => n === name);
  const name = (text, extra = {}) => ({ id: `n-${text}`, text, ...extra });
  if (mode === "shared") return { nf: [name("shared")], nl: ["first", "second"].filter(has).map(text => name(text)) };
  if (mode === "nested") return { na: [name("nested")], nb: has("outer_copy") ? [name("outer_copy")] : [] };
  const copy = mode === "copy";
  const onList = ["original", "tags", ...(copy ? [] : ["result"])].filter(has).map(text => name(text));
  return copy ? { nl: onList, nr: has("result") ? [name("result")] : [] } : { nl: onList };
}

export function ApiOwnershipLab() {
  const [mode, setMode] = useState("shared");
  const [step, setStep] = useState(2);
  const states = ownershipTrace(mode), state = states[step];
  const byId = Object.fromEntries(state.objects.map(o => [o.id, o]));
  const names = ownershipNames(mode, state.refs);
  const areas = OWNER_AREAS[mode];
  const choose = value => { setMode(value); setStep(2); };
  const arrows = layout => {
    const side = layout === "side";
    const nameArrows = state.refs.map(([name, id]) => ({ from: `n-${name}`, to: id, fromSide: side ? "right" : "bottom", toSide: side ? "left" : "top" }));
    const cellArrows = state.objects.filter(o => o.values?.some(v => v && typeof v === "object")).map((o, index) => side
      ? { from: `${o.id}-0`, to: "inner", fromSide: "right", toSide: "left", toAt: 0.35 + 0.3 * index }
      : { from: `${o.id}-0`, to: "inner", fromSide: "bottom", toSide: "top", toAt: 0.3 + 0.4 * index });
    const defaultArrow = byId.fn ? [{ from: "fn-default", to: "default", fromSide: "right", toSide: side ? "top" : "right", toAt: side ? 0.3 : 0.4, kind: "own" }] : [];
    return [...nameArrows, ...cellArrows, ...defaultArrow];
  };
  const fresh = state.fresh || [];
  const list = id => byId[id] && <Box key={id} node={id} kind="list" area={id === "default" || id === "input" ? "list" : id === "result" ? "copy" : id} tone={TONE[id]} title={TITLE[id]} active={fresh[0] === id}>
    <div className="apid-list-body"><Cells values={byId[id].values} fresh={fresh[0] === id ? fresh[1] : -1} portPrefix={id} /></div>
  </Box>;
  const description = `${state.line}. ${state.refs.map(([n, id]) => `${n} refers to ${TITLE[id]}`).join("; ")}. ${state.objects.filter(o => o.values).map(o => `${TITLE[o.id]} holds ${o.values.map(v => typeof v === "object" ? "a reference to inner list C" : v).join(", ") || "nothing"}`).join("; ")}.`;
  return <section className="api-lab" data-live-exploration data-investigation="api-ownership" aria-label="Who observes an append?">
    <Drawing key={mode} label={description} layouts={["side", "stack"]} areas={areas} arrows={arrows}
      after={<ArrowKey items={mode === "shared" ? [["ref", "refers to"], ["own", "stored with the function as the default for tags"]] : [["ref", "refers to"]]} />}>
      {layout => <>
        {Object.entries(names).map(([area, list]) => <Names key={area} area={area} stack={layout === "stack"} names={list} />)}
        {byId.fn && <Box node="fn" area="fn" tone="n" title="function shared">
          <Row k="code" v="tags.append(tag)" />
          <Row k="default for tags" port="fn-default" />
        </Box>}
        {["default", "input", "result", "outerA", "outerB", "inner"].map(list)}
      </>}
    </Drawing>
    <div className="api-controls">
      <Select label="Ownership case" value={mode} onChange={choose} items={ownershipModes} />
      <Steps step={step} count={states.length} setStep={setStep} />
    </div>
    <div className="api-readout" aria-live="polite"><pre className="api-readout__line">{state.line}</pre><p>{state.note}</p></div>
  </section>;
}

/* ---------- Section 7: validation before filtering ---------- */

const BOUNDARY_AREAS = { side: `"obj val out" ". err ."`, mid: `"obj ." "val err" "out ."`, stack: `"obj" "val" "out" "err"` };
const DATA_ITEMS = [["ordinary", "0.81 and 0.86"], ["zero", "0 and 1"], ["equal", "Exactly 0.85"], ["invalid", "0.9 and −0.1"], ["boolean", "Boolean true"], ["nan", "Not a number (NaN)"]];

export function ApiBoundaryLab() {
  const [kind, setKind] = useState("ordinary");
  const [minimum, setMinimum] = useState(0.85);
  const initial = apiBoundary("ordinary", 0.85).length - 1;
  const [step, setStep] = useState(initial);
  const states = apiBoundary(kind, minimum);
  const current = states[Math.min(step, states.length - 1)];
  const entries = scoreFixtures[kind];
  const activeIndex = current.stage === "validate" ? entries.findIndex(([name]) => name === current.active) : current.stage === "filter" ? entries.length : -1;
  const failed = Boolean(current.error);
  const jump = (k, m) => setStep(apiBoundary(k, m).length - 1);
  const status = index => {
    if (index < activeIndex || (index === activeIndex && !failed && current.stage === "validate")) return ["ok", "numeric, finite, in [0, 1]"];
    if (index === activeIndex && failed) return ["bad", `rejected: ${current.error}`];
    return ["wait", "not checked yet"];
  };
  const returned = current.stage === "filter" ? pyDict(current.accepted) : failed ? "not reached" : "not reached yet";
  return <section className="api-lab" data-live-exploration data-investigation="api-boundary" aria-label="Can filtering conceal an invalid score?">
    <Drawing key={kind} label={`Decoded object with ${entries.map(([n, v]) => `${n} ${show(v)}`).join(" and ")}, minimum ${minimum}. ${current.note} Returned: ${returned}.`}
      layouts={["side", "mid", "stack"]} areas={BOUNDARY_AREAS}
      arrows={layout => {
        const side = layout === "side";
        const fail = { from: "val", to: "err", kind: "fail", active: failed, muted: !failed };
        return [
          { from: "obj", to: "val", fromSide: side ? "right" : "bottom", toSide: side ? "left" : "top", kind: "flow", active: current.stage !== "decoded" },
          { from: "val", to: "out", fromSide: side ? "right" : "bottom", toSide: side ? "left" : "top", kind: "flow", active: current.stage === "filter", muted: failed },
          side ? { ...fail, fromSide: "bottom", toSide: "top" } : layout === "mid" ? { ...fail, fromSide: "right", toSide: "left" } : { ...fail, fromSide: "left", toSide: "left", loop: 0.6 },
        ];
      }}>
      <Box node="obj" area="obj" tone="a" title="decoded Python object" active={current.stage === "decoded"}>
        {entries.map(([name, value], index) => <Row key={name} k={`'${name}'`} v={show(value)} active={index === activeIndex && current.stage === "validate"} />)}
      </Box>
      <Box node="val" area="val" tone="a" kind="wrap" title="validate every entry" active={current.stage === "validate"}>
        {entries.map(([name], index) => { const [cls, text] = status(index); return <Row key={name} className={`apid-row--${cls} apid-row--pair`} k={`'${name}'`} v={text} />; })}
      </Box>
      <Box node="out" area="out" tone="b" kind="wrap" title={`keep score ≥ ${minimum} and return`} active={current.stage === "filter"} muted={failed}>
        <Row k={current.stage === "filter" ? <code>{returned}</code> : returned} />
      </Box>
      <Box node="err" area="err" tone="r" kind="fail" title="raise ValueError" active={failed} muted={!failed}>
        <Row k={failed ? "the whole call fails" : "not raised"} />
      </Box>
    </Drawing>
    <div className="api-controls">
      <Select label="Decoded data" value={kind} onChange={v => { setKind(v); jump(v, minimum); }} items={DATA_ITEMS} />
      <Select label="Minimum (inclusive)" value={String(minimum)} onChange={v => { const m = Number(v); setMinimum(m); jump(kind, m); }} items={[["0", "0"], ["0.85", "0.85"], ["1", "1"]]} />
      <Steps step={Math.min(step, states.length - 1)} count={states.length} setStep={setStep} />
    </div>
    <p className="api-readout" aria-live="polite">{current.note} {current.stage === "filter" ? <>Returned: <code>{returned}</code></> : failed ? "ValueError is raised; filtering never runs." : ""}</p>
  </section>;
}

/* ---------- Section 9: an unchanged caller meets a changed library ---------- */

const COMPAT_AREAS = { side: `"call bind body out" ". err file ."`, mid: `"call call" "bind err" "body file" "out ."`, stack: `"call" "bind" "body" "out" "err" "file"` };
const REVISIONS = [["same", "Same contract"], ["rename", "Rename minimum to min_score"], ["exclusive", "Change ≥ to >"], ["units", "Return percentages"]];

export function ApiCompatibilityLab() {
  const [change, setChange] = useState("same");
  const model = compatibilityModel(change);
  const failed = model.result === null;
  const returned = failed ? "nothing" : pyDict(Object.entries(model.result));
  return <section className="api-lab" data-live-exploration data-investigation="api-compatibility" aria-label="Can a change type-check and still break users?">
    <Drawing key={change} label={`Caller runs ${model.call} on a file holding edge 0.85. Library signature ${model.signature}. ${model.binding}. Comparison ${model.comparison}. Returned ${returned}.`}
      layouts={["side", "mid", "stack"]} areas={COMPAT_AREAS}
      arrows={layout => {
        const side = layout === "side", mid = layout === "mid";
        const f = (from, to, extra) => ({ from, to, fromSide: side ? "right" : "bottom", toSide: side ? "left" : "top", kind: "flow", ...extra });
        return [
          f("call", "bind", { active: true, ...(mid ? { fromAt: 0.2 } : {}) }),
          f("bind", "body", { active: !failed, muted: failed }),
          f("body", "out", { active: !failed, muted: failed }),
          side ? { from: "bind", to: "err", fromSide: "bottom", toSide: "top", kind: "fail", active: failed, muted: !failed }
            : mid ? { from: "bind", to: "err", fromSide: "right", toSide: "left", kind: "fail", active: failed, muted: !failed }
            : { from: "bind", to: "err", fromSide: "left", toSide: "left", kind: "fail", active: failed, muted: !failed, loop: 0.6 },
          side ? { from: "file", to: "body", fromSide: "top", toSide: "bottom", kind: "ref", muted: failed }
            : mid ? { from: "file", to: "body", fromSide: "left", toSide: "right", kind: "ref", muted: failed }
            : { from: "file", to: "body", fromSide: "right", toSide: "right", kind: "ref", muted: failed, loop: 1.2 },
        ];
      }}>
      <Box node="call" area="call" tone="n" title="unchanged caller"><Row k={<code>{model.call}</code>} /></Box>
      <Box node="bind" area="bind" tone="a" kind="wrap" title="bind arguments" active={change === "rename"}>
        <Row k={<code>{model.signature}</code>} />
        <Row className={failed ? "apid-row--bad" : "apid-row--ok"} k={failed ? "minimum= is not a parameter" : "minimum= accepted"} />
      </Box>
      <Box node="body" area="body" tone="a" kind="wrap" title="run the body" active={change === "exclusive" || change === "units"} muted={failed}>
        <Row k="keep" v={<code>{model.comparison}</code>} />
        <Row k="return" v={model.returns} />
      </Box>
      <Box node="out" area="out" tone="b" kind="wrap" title="caller receives" active={!failed && change !== "same"} muted={failed}>
        <Row k={<code>{returned}</code>} />
      </Box>
      <Box node="err" area="err" tone="r" kind="fail" title="raise TypeError" active={failed} muted={!failed}>
        <Row k={failed ? "unexpected keyword minimum" : "not raised"} />
      </Box>
      <Box node="file" area="file" tone="n" title="scores.json"><Row k={<code>{'{"edge": 0.85}'}</code>} /></Box>
    </Drawing>
    <div className="api-controls">
      <Select label="Library revision" value={change} onChange={setChange} items={REVISIONS} />
    </div>
    <p className="api-readout" aria-live="polite">{model.note}</p>
  </section>;
}
