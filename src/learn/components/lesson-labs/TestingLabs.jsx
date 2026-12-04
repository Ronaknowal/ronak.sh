import { useState } from "react";
import { Investigation } from "./LessonInvestigation.jsx";
import { Arrow, Drawing, Markers, useMarkers } from "./TestingFigures.jsx";
import { meanCode, meanLineTrace, temperatureCases, testMatrix, dependencyRange, plotterRange } from "../../data/testing-models.js";
import "./testing-drawing.css";

const minus = text => String(text).replace(/-/g, "−");
const num = value => minus(Number.isInteger(value) ? value : +value.toFixed(6));
const pyFloat = value => minus(Number.isInteger(value) ? value.toFixed(1) : String(value));

function Select({ label, value, onChange, options }) {
  return <label className="tdd-select">{label}<select value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>;
}

function Steps({ step, setStep, length }) {
  return <>
    <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</button>
    <button type="button" onClick={() => setStep(Math.min(length - 1, step + 1))} disabled={step === length - 1}>Next step</button>
    <button type="button" onClick={() => setStep(0)} disabled={step === 0}>Replay from start</button>
    <span className="tdd-count" aria-label={`State ${step + 1} of ${length}`}>{step + 1} / {length}</span>
  </>;
}

function NameBox({ x, y, name }) {
  return <g className="tdd-chip"><rect x={x} y={y} width="84" height="30" rx="4" /><text x={x + 42} y={y + 20} textAnchor="middle">{name}</text></g>;
}

// Indentation drawn as guides: the loop body's level is amber so the return's placement is visible.
function CodeLine({ text, loopLevel }) {
  const indent = text.match(/^ */)[0].length / 4;
  return <code>{Array.from({ length: indent }, (_, i) => <span key={i} className={`tdd-indent${loopLevel && i === 1 ? " is-loop" : ""}`} />)}{text.trimStart()}</code>;
}

const readingSets = { pair: [18, 24], single: [18], zero: [0, 24] };

export function DebugExecutionLab() {
  const [input, setInput] = useState("pair"), [early, setEarly] = useState(true);
  const values = readingSets[input], states = meanLineTrace(values, early), last = states.length - 1;
  const [step, setStep] = useState(last);
  const state = states[Math.min(step, last)], prev = step > 0 ? states[step - 1] : null;
  const code = meanCode[early ? "early" : "fixed"];
  const ids = useMarkers();
  const cell = 70, listW = values.length * cell + 12;
  const status = i => i < state.consumed ? "added" : state.done ? "never read" : "not read yet";
  const changed = key => prev && prev[key] !== state[key];
  const choose = (nextValues, nextEarly) => setStep(meanLineTrace(nextValues, nextEarly).length - 1);
  return <Investigation id="testing-execution" kicker="Debugging trace" title="Which readings reach the return?">
    <div className="tdd-lab" data-tdd-lab="execution">
      <div className="tdd-lab-visual">
        <div className="tdd-code" role="region" aria-label={`${early ? "wrong_mean" : "corrected mean"} with the line about to run marked`} tabIndex={0}>
          {code.map((text, i) => {
            const line = i + 1, active = line === state.line;
            return <div key={i} className={active ? "is-active" : ""} aria-current={active ? "step" : undefined}>
              <span aria-hidden="true">{active ? (state.done ? "◀" : "▶") : line}</span>
              <CodeLine text={text} loopLevel={line >= 4 && text.startsWith("        ")} />
            </div>;
          })}
          <p className="tdd-code-key">Line 5 is indented <strong>{early ? "inside the loop body (bug)" : "after the loop (fixed)"}</strong>.</p>
        </div>
        <Drawing W={300} H={240} label={`values refers to [${values.join(", ")}]. ${values.map((v, i) => `${v}: ${status(i)}`).join(", ")}. value is ${state.value ?? "not set"}, total is ${state.total ?? "not set"}. ${state.done ? `Returned ${pyFloat(state.result)}.` : "Nothing returned yet."}`}>
          <Markers ids={ids} />
          <NameBox x={0} y={20} name="values" />
          <Arrow ids={ids} d="M86,35 L108,35" />
          <g className="tdd-shelf"><rect x="110" y="14" width={listW} height="42" rx="5" /></g>
          {values.map((v, i) => {
            const tone = state.done && i >= state.consumed ? "is-unread" : (state.line === 4 && i === state.consumed && !state.done) ? "is-both" : "";
            return <g key={i}><g className={`tdd-cell ${tone}`}><rect x={116 + i * cell} y="20" width={cell - 6} height="30" rx="3" /><text x={116 + i * cell + (cell - 6) / 2} y="40" textAnchor="middle">{v}</text></g>
              <text className={`tdd-t-s${status(i) === "never read" ? " tdd-t-amber" : ""}`} x={116 + i * cell + (cell - 6) / 2} y="74" textAnchor="middle">{status(i)}</text></g>;
          })}
          {[["value", 100, state.value], ["total", 150, state.total]].map(([name, y, v]) => <g key={name}>
            <NameBox x={0} y={y} name={name} />
            {v === null ? <text className="tdd-t-s tdd-t-dim" x="110" y={y + 19}>not created yet</text> : <>
              <Arrow ids={ids} d={`M86,${y + 15} L108,${y + 15}`} />
              <g className={`tdd-cell ${changed(name) ? "is-both" : "is-yes"}`}><rect x="110" y={y} width="90" height="30" rx="3" /><text x="155" y={y + 20} textAnchor="middle">{v}</text></g></>}
          </g>)}
          <text className="tdd-t-s" x="0" y="219">return value</text>
          {state.done
            ? <g className="tdd-cell is-both"><rect x="110" y="200" width="180" height="30" rx="3" /><text x="200" y="220" textAnchor="middle">{`${pyFloat(state.result)} = ${state.total} / ${values.length}`}</text></g>
            : <text className="tdd-t-s tdd-t-dim" x="110" y="219">not reached</text>}
        </Drawing>
      </div>
      <div className="tdd-row">
        <Select label="Readings" value={input} onChange={v => { setInput(v); choose(readingSets[v], early); }} options={[["pair", "[18, 24]"], ["single", "[18]"], ["zero", "[0, 24]"]]} />
        <Select label="Return placement" value={String(early)} onChange={v => { setEarly(v === "true"); choose(values, v === "true"); }} options={[["true", "Inside the loop (bug)"], ["false", "After the loop (fixed)"]]} />
      </div>
      <div className="tdd-row"><Steps step={Math.min(step, last)} setStep={setStep} length={states.length} /></div>
      <p className="tdd-live" aria-live="polite">{state.note}</p>
    </div>
  </Investigation>;
}

const shortCase = { zero: "0 °C → 32", boil: "100 °C → 212", negative: "−40 °C → −40", difference: "+10 °C → +18" };

export function TestDiscriminationLab() {
  const [selected, setSelected] = useState(["difference"]);
  const rows = testMatrix(selected);
  const mutants = rows.filter(r => r.id !== "correct");
  const survivors = mutants.filter(r => r.checks.length && r.checks.every(c => c.pass));
  const toggle = id => setSelected(selected.includes(id) ? selected.filter(v => v !== id) : temperatureCases.map(c => c.id).filter(v => v === id || selected.includes(v)));
  const verdict = row => {
    if (!row.checks.length) return ["is-none", "no checks ran"];
    const failed = row.checks.filter(c => !c.pass);
    if (row.id === "correct") return ["", failed.length ? "fails a check" : "passes every selected check"];
    return failed.length ? ["", `detected by ${failed.map(c => shortCase[c.id]).join(", ")}`] : ["is-survives", "survives: not caught"];
  };
  return <Investigation id="testing-discrimination" kicker="Testing the tests" title="Which bugs can your evidence distinguish?">
    <div className="tdd-lab" data-tdd-lab="discrimination">
      <ul className="tdd-candidates" aria-label="Four Fahrenheit implementations and the selected checks">
        {rows.map(row => {
          const [tone, text] = verdict(row);
          return <li key={row.id} className={tone}>
            <div className="tdd-candidate-head"><code>{row.id === "correct" ? "1.8 × C + 32 (correct)" : row.label}</code><span className="tdd-verdict">{text}</span></div>
            {row.checks.length > 0 && <ul className="tdd-results">{row.checks.map(c => <li key={c.id} className={c.pass ? "" : "is-fail"}>{shortCase[c.id]}: got {num(c.actual)}, {c.pass ? "pass" : "fail"}</li>)}</ul>}
          </li>;
        })}
      </ul>
      <fieldset className="tdd-checks"><legend>Checks to run</legend>
        {temperatureCases.map(c => <label key={c.id}><input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggle(c.id)} />{c.id === "difference" ? "Property: +10 °C adds 18 °F" : `Reference: ${shortCase[c.id]} °F`}</label>)}
      </fieldset>
      <div className="tdd-row"><button type="button" onClick={() => setSelected(["difference"])} disabled={selected.length === 1 && selected[0] === "difference"}>Reset to the property alone</button></div>
      <p className="tdd-live" aria-live="polite">{selected.length
        ? `${survivors.length} of the 3 changed versions ${survivors.length === 1 ? "survives" : "survive"} these checks${survivors.length ? `: ${survivors.map(r => r.label).join(" and ")}` : ""}. Passing says only that these cases agree; it does not prove every input.`
        : "No checks selected, so nothing was tested. A run with zero checks says nothing about correctness."}</p>
    </div>
  </Investigation>;
}

const x = v => 110 + (v - 1) * 62;

export function DependencyConstraintsLab() {
  const [lower, setLower] = useState(1), [upper, setUpper] = useState(2);
  const m = dependencyRange(lower, upper);
  const ids = useMarkers();
  const range = `≥${lower}, <${upper}`;
  const rows = [["Plotter", m.plotter, 254], ["Reader", m.reader, 290], ["both", m.common, 326]];
  return <Investigation id="testing-dependencies" kicker="Dependency resolution" title="Which Reader ranges leave a Core version both packages accept?">
    <div className="tdd-lab" data-tdd-lab="dependencies">
      <Drawing W={340} H={378} label={`Your project requests Plotter and Reader directly. Plotter requires Core ≥${plotterRange[0]}, <${plotterRange[1]}; Reader requires Core ${range}. Plotter accepts Core ${m.plotter.join(" and ")}. Reader accepts ${m.reader.length ? `Core ${m.reader.join(", ")}` : "no version"}. ${m.common.length ? `Both accept Core ${m.common.join(" and ")}; pip picks Core ${m.chosen}.` : "No version is accepted by both."}`}>
        <Markers ids={ids} />
        <g className="tdd-box"><rect x="110" y="0" width="120" height="30" rx="5" /></g><text x="170" y="20" textAnchor="middle">your project</text>
        <Arrow ids={ids} d="M150,30 L72,72" /><Arrow ids={ids} d="M190,30 L268,72" />
        <text className="tdd-t-s" x="88" y="44" textAnchor="end">direct</text><text className="tdd-t-s" x="252" y="44">direct</text>
        <g className="tdd-box"><rect x="0" y="74" width="130" height="30" rx="5" /></g><text x="65" y="94" textAnchor="middle">Plotter</text>
        <g className="tdd-box is-active"><rect x="210" y="74" width="130" height="30" rx="5" /></g><text x="275" y="94" textAnchor="middle">Reader</text>
        <Arrow ids={ids} dashed d="M65,104 L138,158" /><Arrow ids={ids} tone="a" dashed d="M275,104 L202,158" />
        <text x="30" y="138">{`≥${plotterRange[0]}, <${plotterRange[1]}`}</text><text className="tdd-t-amber" x="250" y="138">{range}</text>
        <g className="tdd-box"><rect x="110" y="160" width="120" height="30" rx="5" /></g><text x="170" y="180" textAnchor="middle">Core</text>
        <text className="tdd-t-s" x="170" y="206" textAnchor="middle">Core: a transitive dependency</text>
        <text className="tdd-t-s" x="0" y="244">Core version</text>
        {m.versions.map(v => <text key={v} x={x(v)} y="244" textAnchor="middle">{v}</text>)}
        {rows.map(([name, allowed, y]) => <g key={name}>
          <text className="tdd-t-s" x="0" y={y + 19}>{name}</text>
          {m.versions.map(v => {
            const ok = allowed.includes(v);
            return <g key={v} className={`tdd-cell ${ok ? (name === "both" ? "is-both" : "is-yes") : "is-no"}`}><rect x={x(v) - 27} y={y} width="54" height="28" rx="3" /><text x={x(v)} y={y + 19} textAnchor="middle">{ok ? "yes" : "no"}</text></g>;
          })}
        </g>)}
        {m.chosen !== null && <text className="tdd-t-s tdd-t-amber" x={x(m.chosen)} y="372" textAnchor="middle">pip picks</text>}
      </Drawing>
      <div className="tdd-row">
        <Select label="Reader needs Core ≥" value={String(lower)} onChange={v => setLower(+v)} options={[1, 2, 3, 4].map(v => [String(v), String(v)])} />
        <Select label="and Core <" value={String(upper)} onChange={v => setUpper(+v)} options={[2, 3, 4, 5].map(v => [String(v), String(v)])} />
        <button type="button" onClick={() => { setLower(1); setUpper(2); }} disabled={lower === 1 && upper === 2}>Reset</button>
      </div>
      <p className="tdd-live" aria-live="polite">{m.emptyRange
        ? `Reader's range ${range} contains no version at all, so nothing can satisfy it.`
        : m.common.length
          ? `Core ${m.common.join(" and ")} ${m.common.length > 1 ? "meet" : "meets"} both requirements; pip installs the newest, Core ${m.chosen}. That is agreement between stated requirements; only running your tests checks the behaviour.`
          : `No Core version meets both ≥${plotterRange[0]}, <${plotterRange[1]} and ${range}. pip stops with a conflict, and a fresh environment cannot fix requirements that do not overlap.`}</p>
      <div className="tdd-files">
        <div><p>requirements.txt: what you ask for</p><pre>{"plotter\nreader"}</pre></div>
        <div><p>pip freeze: what is installed</p><pre>{m.chosen === null ? "(nothing: the install failed)" : <>{`core==${m.chosen}\nplotter==1.4\nreader==2.0\n`}<span className="is-tool">quicklint==0.9  (a tool installed by hand)</span></>}</pre></div>
      </div>
    </div>
  </Investigation>;
}
