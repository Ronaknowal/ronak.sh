import { useState } from "react";
import { MechanismLab } from "./MechanismLab.jsx";
import { pivotModel, pivotMonths, pivotRegions } from "../../data/pandas-pivot-model.js";
import "./pandas-drawing.css";

const HUE = { North: "is-north", South: "is-south" };

/* Long records on one side, the wide grid on the other: selecting a cell outlines the records that land
 * in it. The drawing comes first, then one row of controls, then one live sentence. */
export function PandasPivotLab() {
  const [variation, setVariation] = useState("unique");
  const [operation, setOperation] = useState("pivot");
  const [selected, setSelected] = useState(0);
  const model = pivotModel(variation, operation);
  const cell = model.cells[selected];
  const linked = row => cell.sources.some(source => source.id === row.id);
  const sentence = cell.conflict ? "Two records want the same cell. pivot raises ValueError and returns no partial table; remove an unintended duplicate or choose an aggregation you can justify."
    : model.blocked ? "This cell has no collision, but a collision elsewhere stops the whole pivot."
      : !cell.sources.length ? "No record lands here. The cell is NaN: absent information. Writing 0 would claim there was no activity."
        : operation === "pivot" ? `${cell.value} moves into the cell; nothing is added or averaged.`
          : operation === "sum" ? `${cell.sources.map(row => row.amount).join(" + ")} = ${cell.value}. Sum combines the records; it cannot tell whether a duplicate was legitimate.`
            : `(${cell.sources.map(row => row.amount).join(" + ")}) ÷ ${cell.sources.length} = ${cell.value}. A copied 10 leaves the mean at 10 even though the record count changed.`;
  return <MechanismLab id="pandas-pivot" title="Where does each long record land in the wide table?">
    <div className="pdp-layout">
      <div><h4>long · {model.rows.length} records</h4>
        <ol className="pdp-records">{model.rows.map(row => <li key={row.id} className={linked(row) ? "is-linked" : ""}>
          <strong>{row.id}</strong><span><span className={HUE[row.region]}>{row.region}</span> / {row.month}</span><b>{row.amount}</b>
          {linked(row) && <small>→ the selected cell</small>}
        </li>)}</ol>
      </div>
      <span className="pdp-arrow" aria-hidden="true">→</span>
      <div><h4>{model.blocked ? "wide · blocked" : "wide · 2 rows × 2 columns"}</h4>
        <div className="pdp-grid" role="group" aria-label="Select a region and month">
          <span>region ↓<br />month →</span>{pivotMonths.map(month => <strong key={month}>{month}</strong>)}
          {pivotRegions.map((region, row) => <div className="pdp-grid-row" key={region}><strong className={HUE[region]}>{region}</strong>
            {pivotMonths.map((month, column) => {
              const index = row * 2 + column, item = model.cells[index];
              return <button type="button" key={month} className={item.conflict ? "is-conflict" : undefined} aria-label={`${region} ${month}: ${item.conflict ? "collision" : model.blocked ? "output blocked" : item.value ?? "missing"}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>
                {item.conflict ? <><b>2 → 1?</b><small>{item.sources.length} records</small></> : <><b>{model.blocked ? "—" : item.value ?? "NaN"}</b><small>{item.sources.length} record{item.sources.length === 1 ? "" : "s"}</small></>}
              </button>;
            })}</div>)}
        </div>
      </div>
    </div>
    <div className="pdd-controls">
      <label>Records <select value={variation} onChange={e => { setVariation(e.target.value); setSelected(e.target.value === "missing" ? 3 : 0); }}><option value="unique">one per cell</option><option value="duplicate">North/Jan twice</option><option value="missing">no South/Feb</option></select></label>
      <label>Reshape <select value={operation} onChange={e => setOperation(e.target.value)}><option value="pivot">pivot</option><option value="sum">pivot_table sum</option><option value="mean">pivot_table mean</option></select></label>
      <button type="button" onClick={() => { setVariation("unique"); setOperation("pivot"); setSelected(0); }}>Reset</button>
    </div>
    <p className="pdd-readout" aria-live="polite"><strong>{cell.region} / {cell.month} ← {cell.sources.length ? cell.sources.map(row => row.id).join(" + ") : "no record"}.</strong> {sentence}</p>
  </MechanismLab>;
}
