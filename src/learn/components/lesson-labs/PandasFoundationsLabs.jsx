import { useState } from "react";
import { MechanismLab } from "./MechanismLab.jsx";
import { AlignmentDrawing, CleaningDrawing, GroupDrawing } from "./PandasDrawings.jsx";
import { alignmentModel, cleaningModel, groupInputs, groupingModel } from "../../data/pandas-foundations-model";

/* Each lab draws its state first, then one row of controls, then one live sentence. */

export function PandasAlignmentLab() {
  const [mode, setMode] = useState("labels"), [incomplete, setIncomplete] = useState(false);
  const model = alignmentModel(mode, false, incomplete);
  const each = model.rows.map(r => r.fee === null
    ? `order ${r.label} finds no fee labelled ${r.label}, so its fee and total are NaN, not 0`
    : `order ${r.label} receives fee ${r.fee} (total ${r.total})`).join(" and ");
  const unused = model.fees.filter((f, i) => !model.rows.some(r => r.source === i)).map(f => f.label);
  const sentence = mode === "labels"
    ? `Labels decide: ${each}.${unused.length ? ` Fee ${unused.join(", ")} has no matching row and is not stored.` : " The arrows cross because the two tables list their labels in different orders."}`
    : `Positions decide: ${each}. The labels are ignored, so a fee can land on a row with a different label.`;
  return <MechanismLab id="pandas-alignment" title="Which fee reaches each order?">
    <figure className="pdd-figure"><AlignmentDrawing model={model} mode={mode} /></figure>
    <div className="pdd-controls">
      <label>Assign by <select value={mode} onChange={e => setMode(e.target.value)}><option value="labels">label</option><option value="positions">position</option></select></label>
      <label>Incoming fees <select value={String(incomplete)} onChange={e => setIncomplete(e.target.value === "true")}><option value="false">a: 1, b: 2</option><option value="true">b: 2, c: 7</option></select></label>
      <button type="button" onClick={() => { setMode("labels"); setIncomplete(false); }}>Reset</button>
    </div>
    <p className="pdd-readout" aria-live="polite">{sentence}</p>
  </MechanismLab>;
}

export function PandasCleaningLab() {
  const [policy, setPolicy] = useState("known");
  const rows = cleaningModel(policy);
  const kept = rows.filter(r => r.keep).map(r => r.index);
  const sentence = policy === "known"
    ? `notna() is True for 10.0 and 0.0, so rows ${kept.join(" and ")} are kept. Rows 1 and 2 are both <NA> now; only the raw text still says one was empty and one was invalid.`
    : `value > 0 gives True, <NA>, <NA>, False. .loc keeps only True, so row ${kept.join(", ")} survives: the unknown comparisons are skipped, and the observed zero is dropped for a different reason.`;
  return <MechanismLab id="pandas-cleaning" title="Can a successful conversion hide a bad input?">
    <figure className="pdd-figure"><CleaningDrawing rows={rows} policy={policy} /></figure>
    <div className="pdd-controls">
      <label>Mask <select value={policy} onChange={e => setPolicy(e.target.value)}><option value="known">notna()</option><option value="positive">value &gt; 0</option></select></label>
    </div>
    <p className="pdd-readout" aria-live="polite">{sentence}</p>
  </MechanismLab>;
}

export function PandasGroupingLab() {
  const [keepMissing, setKeepMissing] = useState(true), [fillZero, setFillZero] = useState(false);
  const result = groupingModel(keepMissing, fillZero);
  const north = result.groups.find(g => g.key === "North");
  const sentence = `${result.groups.length} groups from 4 rows, so agg returns ${result.groups.length} rows. North: ${north.size} rows, ${north.count} known, mean ${north.mean.toFixed(1)}. `
    + (fillZero ? "Filling with 0 added a known value that was never measured, so North's denominator grew. " : "The missing amount is not counted as a zero. ")
    + (keepMissing ? "dropna=False keeps row 104 in a group of its own." : "dropna=True leaves row 104 out of every group, so the summary accounts for only 3 rows.");
  return <MechanismLab id="pandas-grouping" title="Which rows does each group's mean divide by?">
    <figure className="pdd-figure"><GroupDrawing inputs={groupInputs} result={result} keepMissing={keepMissing} fillZero={fillZero} /></figure>
    <div className="pdd-controls">
      <label>Missing region <select value={String(keepMissing)} onChange={e => setKeepMissing(e.target.value === "true")}><option value="true">dropna=False</option><option value="false">dropna=True</option></select></label>
      <label>Missing amount <select value={String(fillZero)} onChange={e => setFillZero(e.target.value === "true")}><option value="false">kept &lt;NA&gt;</option><option value="true">fillna(0)</option></select></label>
      <button type="button" onClick={() => { setKeepMissing(true); setFillZero(false); }}>Reset</button>
    </div>
    <p className="pdd-readout" aria-live="polite">{sentence}</p>
  </MechanismLab>;
}
