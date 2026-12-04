import { useState } from "react";
import { MechanismLab } from "./MechanismLab.jsx";
import { staleNotebook, notebookAction, notebookView, randomConsumers, provenanceModel, DATA_SHA256 } from "../../data/notebook-models.js";
import { KernelChainDrawing, RandomStreamDrawing, ProvenanceDrawing } from "./NotebookDrawings.jsx";

/* Each lab draws its state first, then one row of controls, then one live sentence. */

export function NotebookKernelLab() {
  const [state, setState] = useState(staleNotebook);
  const act = (action, value) => setState(s => notebookAction(s, action, value));
  const view = notebookView(state);
  return <MechanismLab id="notebook-kernel" title="Which cells must rerun after this edit?">
    <figure className="nbd-figure"><KernelChainDrawing state={state} view={view} /></figure>
    <div className="nbd-controls">
      <button type="button" onClick={() => act("inputs")}>Run inputs</button>
      <button type="button" onClick={() => act("calculate")}>Run calculate</button>
      <button type="button" onClick={() => act("display")}>Run display</button>
      <button type="button" onClick={() => act("restart")}>Restart kernel</button>
      <label>Offset in the source <select value={state.sourceOffset} onChange={e => act("edit", Number(e.target.value))}><option value={2}>2</option><option value={5}>5</option></select></label>
      <button type="button" onClick={() => setState(staleNotebook())}>Reset</button>
    </div>
    <p className="nbd-readout" aria-live="polite">{state.note}</p>
  </MechanismLab>;
}

export function RandomStreamLab() {
  const [separate, setSeparate] = useState(false), [extra, setExtra] = useState(false);
  const model = randomConsumers(separate, extra);
  const sentence = separate
    ? `Preprocessing reads ${model.split.join(" and ")} from its own stream; the model still receives ${model.model}, because its cursor never moved.`
    : `Preprocessing reads ${model.split.join(" and ")}, so the model receives ${model.model}: one cursor serves both.`;
  return <MechanismLab id="notebook-streams" title="Can an extra draw change a different part of the experiment?">
    <figure className="nbd-figure"><RandomStreamDrawing model={model} /></figure>
    <div className="nbd-controls">
      <label>Generators <select value={String(separate)} onChange={e => setSeparate(e.target.value === "true")}><option value="false">one shared</option><option value="true">spawned children</option></select></label>
      <label>Preprocessing draws <select value={String(extra)} onChange={e => setExtra(e.target.value === "true")}><option value="false">one</option><option value="true">two</option></select></label>
      <button type="button" onClick={() => { setSeparate(false); setExtra(false); }}>Reset</button>
    </div>
    <p className="nbd-readout" aria-live="polite">{sentence}</p>
  </MechanismLab>;
}

const CHANGES = [["none", "identical inputs"], ["sameMean", "data [9,20,31]"], ["data", "data [10,20,60]"], ["offset", "offset 5"], ["code", "code revision v2"]];

export function ProvenanceLab() {
  const [change, setChange] = useState("sameMean"), [complete, setComplete] = useState(false);
  const model = provenanceModel(change, complete);
  const differs = model.differs.length ? model.differs.map(k => k === "data" ? "data bytes" : k === "code" ? "code revision" : k).join(" and ") : "nothing";
  const sentence = model.hit
    ? model.result !== 18
      ? `Wrong reuse: ${differs} changed, but the key ignores it, so 18 is reported while a fresh run gives ${model.result}.`
      : model.differs.length
        ? `The key ignores the change to ${differs}, so 18 is reused. It happens to equal a fresh result, but the run is not the one the manifest describes.`
        : "Every recorded ingredient matches, so reusing 18 is justified."
    : `The ${differs === "nothing" ? "key" : differs} differs, so the lookup recomputes and gives ${model.result}; save a new manifest for this run.`;
  return <MechanismLab id="notebook-provenance" title="Does the same filename mean the same experiment?">
    <figure className="nbd-figure"><ProvenanceDrawing model={model} hashes={DATA_SHA256} /></figure>
    <div className="nbd-controls">
      <label>Current run <select value={change} onChange={e => setChange(e.target.value)}>{CHANGES.map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select></label>
      <label>Cache key <select value={String(complete)} onChange={e => setComplete(e.target.value === "true")}><option value="false">file name only</option><option value="true">all ingredients</option></select></label>
      <button type="button" onClick={() => { setChange("sameMean"); setComplete(false); }}>Reset</button>
    </div>
    <p className="nbd-readout" aria-live="polite">{sentence}</p>
  </MechanismLab>;
}
