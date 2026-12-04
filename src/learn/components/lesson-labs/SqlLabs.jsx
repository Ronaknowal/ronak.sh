import { useState } from "react";
import { MechanismLab } from "./MechanismLab.jsx";
import { JoinDrawing, TransactionDrawing, joinDisplay } from "./SqlDrawings.jsx";
import { joinModel, transactionTrace } from "../../data/sql-models.js";

/* Two labs, each a drawing that responds: the drawing first, one wrapping row of controls under it,
 * then one live sentence. The lesson's prose states each lab's question just before it. */

export function SqlJoinLab() {
  const [join, setJoin] = useState("left");
  const [duplicate, setDuplicate] = useState(false);
  const [selected, setSelected] = useState(0);
  const model = joinModel({ join, duplicate, cutoff: 10, placement: "on" });
  const { rows } = joinDisplay(model);
  const pick = rows.find(r => r.j === selected) || rows[0];
  const k = rows.indexOf(pick) + 1;
  const parts = [`${model.pairs.length} result rows from ${model.sensors.length} sensor rows.`];
  if (duplicate) parts.push("Each A sensor row meets both A readings: 2 × 2 = 4 A rows.");
  parts.push(join === "left" ? "LEFT JOIN keeps C once, with NULL reading fields." : "INNER JOIN drops C, which has no reading.");
  const change = fn => value => { fn(value); setSelected(0); };
  return <MechanismLab id="sql-join" title="Why did three sensors become four result rows?">
    <figure className="sqd-figure"><JoinDrawing model={model} selected={pick.j} onSelect={setSelected} /></figure>
    <div className="sqd-controls">
      <label>Join <select value={join} onChange={e => change(setJoin)(e.target.value)}>
        <option value="left">LEFT JOIN</option><option value="inner">INNER JOIN</option>
      </select></label>
      <label><input type="checkbox" checked={duplicate} onChange={e => change(setDuplicate)(e.target.checked)} />second A sensor row</label>
      <button type="button" onClick={() => { setJoin("left"); setDuplicate(false); setSelected(0); }}>Reset</button>
    </div>
    <p className="sqd-readout" aria-live="polite">{parts.join(" ")} <strong>Row {k}:</strong> sensor {pick.sensor.id} ({pick.sensor.room}) + {pick.reading ? `reading r${pick.reading.id}` : "no reading"}.</p>
  </MechanismLab>;
}

export function SqlTransactionLab() {
  const [atomic, setAtomic] = useState(true);
  const [fail, setFail] = useState(true);
  const [step, setStep] = useState(0);
  const trace = transactionTrace({ atomic, fail });
  const state = trace[step];
  return <MechanismLab id="sql-transaction" title="Can a failed transfer lose two credits?">
    <figure className="sqd-figure"><TransactionDrawing trace={trace} step={step} atomic={atomic} fail={fail} /></figure>
    <div className="sqd-controls">
      <label>Boundary <select value={atomic ? "atomic" : "separate"} onChange={e => { setAtomic(e.target.value === "atomic"); setStep(0); }}>
        <option value="atomic">one transaction</option><option value="separate">commit each</option>
      </select></label>
      <label>Second update <select value={fail ? "fail" : "success"} onChange={e => { setFail(e.target.value === "fail"); setStep(0); }}>
        <option value="fail">bug: B to −1</option><option value="success">credit B by 2</option>
      </select></label>
      <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
      <span className="sqd-step">Step {step + 1} of {trace.length}</span>
      <button type="button" disabled={step === trace.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
      <button type="button" onClick={() => setStep(0)}>Reset</button>
    </div>
    <p className="sqd-readout" aria-live="polite"><strong>{state.label}.</strong> {state.note}</p>
  </MechanismLab>;
}
