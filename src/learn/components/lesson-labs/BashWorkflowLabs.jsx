import { useState } from "react";
import { MechanismLab } from "./MechanismLab.jsx";
import { argumentTrace, pipelineStatus, pipelineStatusSource, publicationScenes } from "../../data/bash-workflow-models.js";
import { ArgumentStagesDrawing, PipelineStatusDrawing, PublicationDrawing } from "./BashDrawings.jsx";

/* Each lab: the drawing first, its controls in one row directly under it, then one live sentence.
 * The question is asked in the lesson prose just before the lab. */

const VALUE_LABEL = { spaces: "run alpha.csv", wildcard: "*.csv", empty: "empty string" };
const show = a => `<${a}>`;

export function BashArgumentsLab() {
  const [fixture, setFixture] = useState("spaces"), [quoted, setQuoted] = useState(true);
  const trace = argumentTrace(fixture, quoted), n = trace.argv.length;
  const how = quoted ? "Double quotes keep the expansion as one field and switch off globbing"
    : fixture === "spaces" ? "Unquoted, the value is cut at its space"
    : fixture === "wildcard" ? "Unquoted, *.csv has no space to cut but is a pattern, so it is replaced by the matching names"
    : "Unquoted, an empty expansion leaves no field";
  return <MechanismLab id="bash-arguments" title="Where does one argument end?">
    <ArgumentStagesDrawing trace={trace} quoted={quoted} />
    <div className="bshd-controls">
      <label>Value <select value={fixture} onChange={e => setFixture(e.target.value)}>{Object.entries(VALUE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label>Expansion <select value={String(quoted)} onChange={e => setQuoted(e.target.value === "true")}><option value="true">"$value"</option><option value="false">$value</option></select></label>
    </div>
    <p className="bshd-readout" aria-live="polite">{how}: show_args receives {n} argument{n === 1 ? "" : "s"}{n ? <>, {trace.argv.map((a, k) => <span key={k}>{k ? " and " : ""}<code>{show(a)}</code></span>)}</> : null}.</p>
  </MechanismLab>;
}

export function BashStatusLab() {
  const [upstream, setUpstream] = useState(4), [downstream, setDownstream] = useState(0), [pipefail, setPipefail] = useState(false);
  const statuses = [upstream, downstream], status = pipelineStatus(statuses, pipefail), source = pipelineStatusSource(statuses, pipefail);
  const from = source === 0 ? "the producer's" : source === 1 ? "the consumer's" : "no command failed, so";
  return <MechanismLab id="bash-status" title="Which status does the parent report?">
    <PipelineStatusDrawing statuses={statuses} pipefail={pipefail} status={status} source={source} />
    <div className="bshd-controls">
      <label>Producer exits <select value={upstream} onChange={e => setUpstream(Number(e.target.value))}><option value={0}>0</option><option value={4}>4</option></select></label>
      <label>Consumer exits <select value={downstream} onChange={e => setDownstream(Number(e.target.value))}><option value={0}>0</option><option value={2}>2</option></select></label>
      <label><input type="checkbox" checked={pipefail} onChange={e => setPipefail(e.target.checked)} /> pipefail</label>
    </div>
    <p className="bshd-readout" aria-live="polite">The pipeline's status is <strong>{status}</strong>: {source === -1 ? "no command failed, so it is 0" : `${from} exit status`}. Both rows reached the consumer either way.</p>
  </MechanismLab>;
}

const MODE_LABEL = { failure: "staged, fails", success: "staged, succeeds", direct: "direct >, fails" };

export function BashPublicationLab() {
  const [mode, setMode] = useState("failure"), [step, setStep] = useState(3);
  const scenes = publicationScenes(mode), scene = scenes[step];
  return <MechanismLab id="bash-publication" title="Which version can a reader see?">
    <PublicationDrawing mode={mode} scene={scene} index={step} />
    <div className="bshd-controls">
      <label>Run <select value={mode} onChange={e => { setMode(e.target.value); setStep(3); }}>{Object.entries(MODE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <div className="bshd-stepper" role="group" aria-label="Step through the run">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <span>Step {step + 1} of {scenes.length}</span>
        <button type="button" disabled={step === scenes.length - 1} onClick={() => setStep(step + 1)}>Next</button>
      </div>
    </div>
    <p className="bshd-readout" aria-live="polite">{scene.step}</p>
  </MechanismLab>;
}
