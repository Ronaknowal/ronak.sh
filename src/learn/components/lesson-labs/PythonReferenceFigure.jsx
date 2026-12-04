import { referenceTrace } from "../../data/python-foundations-model";
import { Arrow, Drawing, ListBox, Markers, NameBox, curve, useMarkers } from "./python-foundations-figures.jsx";

// Two names, one list (assignment) or two lists (copy); drawn before anything is changed.
export function ReferenceSetupFigure() {
  const ids = useMarkers();
  return <figure className="pyf-fig" data-python-figure="reference-setup"><div className="pyf-panels">
    {[false, true].map(copy => {
      const state = referenceTrace(copy).states[2];
      const objects = Object.entries(state.objects);
      const top = id => copy ? 22 + objects.findIndex(([key]) => key === id) * 84 : 64;
      return <div key={String(copy)} className="pyf-panel"><p className="pyf-state"><code>{copy ? "backup = readings.copy()" : "backup = readings"}</code></p>
        <Drawing W={280} H={170} label={copy ? "readings refers to list A, [18, 21]. backup refers to a separate list B, [18, 21]." : "readings and backup both refer to the same list A, [18, 21]."}>
          <Markers ids={ids} />
          {["readings", "backup"].map((name, i) => <g key={name}><NameBox x={0} y={27 + i * 84} name={name} /><Arrow ids={ids} d={curve(86, 42 + i * 84, 168, top(state.names[name]) + 20 + (copy ? 0 : i ? 6 : -6))} /></g>)}
          {objects.map(([id, values]) => <ListBox key={id} x={170} y={top(id)} id={id} values={values} />)}
        </Drawing>
        <p className="pyf-note">{copy ? "Equal contents, two separate lists." : "One list, two ways to reach it."}</p></div>;
    })}
  </div></figure>;
}
