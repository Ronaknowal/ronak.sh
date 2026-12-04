import { useState } from "react";
import { MechanismLab } from "./MechanismLab.jsx";
import { JoinDrawing } from "./PandasDrawings.jsx";
import { joinOrders, lookupRows, modelJoin } from "../../data/pandas-join-model";

/* The join lab draws both source tables and the merge result, with a line from every result row back
 * to the order row and the customer row it came from. Controls sit under the drawing. */
export default function PandasJoinLab() {
  const [how, setHow] = useState("left");
  const [duplicate, setDuplicate] = useState(false);
  const [validate, setValidate] = useState(true);
  const lookup = lookupRows(duplicate), result = modelJoin(how, duplicate, validate);
  const rows = result.rows, unmatchedLeft = rows.filter(r => r.match === "left_only"), unmatchedRight = rows.filter(r => r.match === "right_only");
  let sentence;
  if (result.error) sentence = "Validation stops the merge: many_to_one requires each customer to appear once on the right, and C1 appears twice. No result is returned, so no revenue table can silently double order 101.";
  else {
    const parts = [`${rows.length} result rows from 3 orders and ${lookup.length} customer rows.`];
    if (duplicate) parts.push("Order 101 meets two C1 rows, so 1 × 2 = 2 result rows carry order 101; it is still one order.");
    if (unmatchedLeft.length) parts.push("Order 103 (C9) has no customer row: it is kept with region NaN and _merge left_only.");
    else parts.push("Order 103 (C9) has no customer row, so an inner merge drops it.");
    parts.push(unmatchedRight.length ? "Customer C3 has no order: outer keeps it as a right_only row with order_id NaN." : "Customer C3 has no order and does not appear.");
    sentence = parts.join(" ");
  }
  return <MechanismLab id="pandas-join" title="How many rows survive the join, and where does each come from?">
    <figure className="pdd-figure"><JoinDrawing orders={joinOrders} lookup={lookup} result={result} how={how} /></figure>
    <div className="pdd-controls">
      <label>how= <select value={how} onChange={e => setHow(e.target.value)}>
        <option value="left">"left"</option><option value="inner">"inner"</option><option value="outer">"outer"</option>
      </select></label>
      <label><input type="checkbox" checked={duplicate} onChange={e => setDuplicate(e.target.checked)} />second C1 row</label>
      <label><input type="checkbox" checked={validate} onChange={e => setValidate(e.target.checked)} />validate many_to_one</label>
      <button type="button" onClick={() => { setHow("left"); setDuplicate(false); setValidate(true); }}>Reset</button>
    </div>
    <p className="pdd-readout" aria-live="polite">{sentence}</p>
  </MechanismLab>;
}
