import { useState } from "react";
import { FlowLab } from "./LessonFlow.jsx";
import { squareGroup, compositionState, orbitState, fixedColoringCount, permutationCycles, cosetProductState, equivarianceState, parseSensorReadings } from "../../data/abstract-algebra-models.js";
import { Square, Panel, Compare, Route, Table, MatrixGrid, CommutingRoutes, PermutationWires, Blocks, MiniStates, names, num } from "./AbstractAlgebraDrawings.jsx";
import "./abstract-algebra-figures.css";
function ElementSelect({ label, value, onChange, group = squareGroup }) {
  return <label>{label}<select aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))}>{group.map((g) => <option key={g} value={g}>{names[g]}</option>)}</select></label>;
}
function Readouts({ rows }) {
  return <dl className="aa-readouts" aria-live="polite">{rows.map(([name, value], i) => <div key={i}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
function Reset({ onClick }) {
  return <div className="aa-buttons"><button type="button" onClick={onClick}>Reset</button></div>;
}
function SquareCompositionLab() {
  const [g, setG] = useState(1), [h, setH] = useState(4), [vertex, setVertex] = useState(1);
  const state = compositionState(g, h, vertex);
  const reset = () => {
    setG(1);
    setH(4);
    setVertex(1);
  };
  return <FlowLab id="algebra-composition" label="Follow both orders of a square move">
    <Compare stack><Panel title={`gh: first h = ${names[h]}, then g = ${names[g]}`}><Route states={state.firstStates} moves={[names[h], names[g]]} tracked={state.firstRoute} label="States for h then g" /></Panel><Panel title={`hg: first g = ${names[g]}, then h = ${names[h]}`}><Route states={state.secondStates} moves={[names[g], names[h]]} tracked={state.secondRoute} label="States for g then h" /></Panel></Compare>
    <div className="aa-controls"><ElementSelect label="Outer move g" value={g} onChange={setG} /><ElementSelect label="Inner move h" value={h} onChange={setH} /><label>Tracked position<select aria-label="Tracked position" value={vertex} onChange={(e) => setVertex(Number(e.target.value))}>{[0, 1, 2, 3].map((i) => <option key={i} value={i}>{i}</option>)}</select></label></div><Reset onClick={reset} />
    <Readouts rows={[["gh", names[state.product]], ["hg", names[state.reversed]], ["(gh)⁻\xB9", names[state.inverse]], ["Tracked label, gh", state.firstRoute.join(" → ")], ["Tracked label, hg", state.secondRoute.join(" → ")]]} />
  </FlowLab>;
}
function ColoringOrbitLab() {
  const [q, setQ] = useState(2), [colors, setColors] = useState([1, 0, 1, 0]), [rotationsOnly, setRotationsOnly] = useState(false), [g, setG] = useState(4);
  const state = orbitState(colors, rotationsOnly), count = fixedColoringCount(q, rotationsOnly), transformed = state.states.find((row) => row.transformations.includes(g));
  const changeQ = (value) => {
    setQ(value);
    setColors((old) => old.map((color) => color % value));
  };
  const changeGroup = (value) => {
    setRotationsOnly(value);
    if (value && g >= 4) setG(0);
  };
  const reset = () => {
    setQ(2);
    setColors([1, 0, 1, 0]);
    setRotationsOnly(false);
    setG(4);
  };
  return <FlowLab id="algebra-coloring" label="Paint an addressed configuration and inspect its orbit">
    <Compare><Panel title="Painted state x"><Square values={colors} painted label="The painted input" /></Panel><Panel title={`${names[g]} moves every position`}><PermutationWires g={g} values={colors} painted neutral label={`${names[g]} on the painted state`} /><p className="aa-small">Cycles {permutationCycles(g).map((cycle) => `(${cycle.join(" ")})`).join(" ")}</p></Panel><Panel title={`${names[g]}·x`}><Square values={transformed.colors} painted label={`The painted state after ${names[g]}`} /></Panel></Compare>
    <div className="aa-controls">{colors.map((value, i) => <label key={i}>Position {i}<select aria-label={`Colour at position ${i}`} value={value} onChange={(e) => setColors((old) => old.map((color, j) => j === i ? Number(e.target.value) : color))}>{Array.from({ length: q }, (_, c) => <option key={c} value={c}>colour {c}</option>)}</select></label>)}<label>Named colours<select aria-label="Named colours" value={q} onChange={(e) => changeQ(Number(e.target.value))}><option value={2}>2</option><option value={3}>3</option></select></label><label>Allowed group<select aria-label="Allowed group" value={rotationsOnly ? "C4" : "D4"} onChange={(e) => changeGroup(e.target.value === "C4")}><option>D4</option><option>C4</option></select></label><ElementSelect label="Inspected move" value={g} group={state.group} onChange={setG} /></div><Reset onClick={reset} />
    <Readouts rows={[["Orbit of x", `${state.orbitSize} states`], ["Stabilizer of x", state.stabilizer.map((value) => names[value]).join(", ")], ["Orbit × stabilizer", `${state.orbitSize} × ${state.stabilizer.length} = ${state.group.length}`], [`Classes of all ${count.totalColorings} colourings`, `${count.numerator} ÷ ${state.group.length} = ${count.orbitCount}`]]} />
    <Panel title="The orbit of x"><MiniStates states={state.states.map((row) => row.colors)} label="Every state reachable from x" /></Panel>
    <Table label="Fixed colourings for each move, over all colourings" headers={["Move", "Cycles", "Fixed colourings"]} rows={count.rows.map((row) => [names[row.g], row.cycles.map((cycle) => `(${cycle.join(" ")})`).join(" "), row.fixed])} />
  </FlowLab>;
}
function CosetProductLab() {
  const [normal, setNormal] = useState(false), [choice, setChoice] = useState(0), state = cosetProductState(normal, choice);
  const reset = () => {
    setNormal(false);
    setChoice(0);
  };
  const outputIndex = state.cosets.findIndex((block) => block.members.includes(state.product));
  const letters = ["A", "B", "C", "D"];
  return <FlowLab id="algebra-coset-product" label="Test the product of whole cosets">
    <div className="aa-compare tight"><Blocks blocks={[state.subgroup]} titles={["input coset H"]} label="The unchanged first input block H" /><Route states={compositionState(state.representative, 1, 0).firstStates} moves={["r", names[state.representative]]} label="Right factor r, then the chosen representative" /></div>
    <Blocks blocks={state.cosets.map((block) => block.members)} titles={state.cosets.map((block, i) => i === outputIndex ? "product lands here" : `coset ${i + 1}`)} selected={outputIndex} label="All cosets of H; the reached coset is outlined" />
    <div className="aa-controls"><label>Subgroup H<select aria-label="Subgroup H" value={normal ? "rotations" : "reflection"} onChange={(e) => {
    setNormal(e.target.value === "rotations");
    setChoice(0);
  }}><option value="reflection">{"{e, s}"}</option><option value="rotations">rotations C4</option></select></label><label>Representative of H<select aria-label="Representative of H" value={choice} onChange={(e) => setChoice(Number(e.target.value))}>{state.subgroup.map((value, i) => <option key={value} value={i}>{names[value]}</option>)}</select></label></div><Reset onClick={reset} />
    <Readouts rows={[["Product with r", names[state.product]], ["Its coset", state.output.map((value) => names[value]).join(", ")], ["Same coset as er = r?", state.sameOutput ? "yes" : "no"]]} />
  </FlowLab>;
}
function EquivarianceLab() {
  const [draft, setDraft] = useState("1,2,4,8"), [values, setValues] = useState([1, 2, 4, 8]), [error, setError] = useState(""), [mode, setMode] = useState("tied"), [g, setG] = useState(4), [weights, setWeights] = useState([2, 0.5, 0]);
  const state = equivarianceState(values, mode, g, weights), P = <>P<sub>{names[g]}</sub></>, defect = state.commutators[g];
  const edit = (text) => {
    setDraft(text);
    try {
      setValues(parseSensorReadings(text));
      setError("");
    } catch (problem) {
      setError(problem.message);
    }
  };
  const reset = () => {
    setDraft("1,2,4,8");
    setValues([1, 2, 4, 8]);
    setError("");
    setMode("tied");
    setG(4);
    setWeights([2, 0.5, 0]);
  };
  return <FlowLab id="algebra-equivariance" label="Compare complete sensor-processing routes">
    <CommutingRoutes x={values} top={state.transformedInput} left={state.mapped} viaTop={state.transformThenMap} viaLeft={state.mapThenTransform} labels={{ x: "x (V)", top: P, topValue: <>{P}x</>, left: "W", right: "W", leftValue: "Wx", bottom: P, viaTop: <>W{P}x</>, viaLeft: <>{P}Wx</> }} label={`Commuting square for the ${mode} rule and the move ${names[g]}`} />
    <div className="aa-grids"><MatrixGrid values={state.matrix} format={(v) => num(v)} title="W" label="The current weight matrix" /><MatrixGrid values={defect.residual} fill={(i, j, v) => Math.abs(v) > 1e-9 ? "rose" : ""} title={<>W{P} − {P}W</>} label={`Commutator for ${names[g]}; rose cells are nonzero`} /></div>
    <div className="aa-controls"><label>Readings, V<input aria-label="Four readings, V" value={draft} onChange={(e) => edit(e.target.value)} aria-invalid={Boolean(error)} aria-describedby="algebra-reading-error" /></label><label>Rule W<select aria-label="Processing rule" value={mode} onChange={(e) => setMode(e.target.value)}><option value="tied">tied a, b, c</option><option value="raw">raw weights</option><option value="rotations">C4 average of raw</option><option value="averaged">D4 average of raw</option><option value="shift">one-position shift</option></select></label><ElementSelect label="Move" value={g} onChange={setG} />{mode === "tied" && weights.map((value, i) => <label key={i}>{["Self a", "Neighbour b", "Opposite c"][i]} <output>{num(value)}</output><input type="range" aria-label={`${["Self", "Neighbour", "Opposite"][i]} coefficient`} min={-4} max={4} step={0.25} value={value} onChange={(e) => setWeights((old) => old.map((weight, j) => j === i ? Number(e.target.value) : weight))} /></label>)}</div><Reset onClick={reset} />
    <p id="algebra-reading-error" className={error ? "aa-error" : "aa-small"} aria-live="polite">{error ? `${error} The drawing keeps the last valid readings.` : "Four comma-separated readings, multiples of 0.25 from −20 to 20 V."}</p>
    <Readouts rows={[[<>Largest route difference, this x</>, `${num(state.inputSpecificDefect)} V`], [<>Largest defect over all eight moves</>, num(state.allInputDefect)], ["Mean of Wx", `${num(state.poolBefore)} V`], [<>Mean of W{P}x</>, `${num(state.poolAfter)} V`]]} />
    <details className="aa-disclosure"><summary>All eight commutator matrices</summary><div className="aa-grids">{state.commutators.map((row) => <MatrixGrid key={row.g} values={row.residual} fill={(i, j, v) => Math.abs(v) > 1e-9 ? "rose" : ""} title={`${names[row.g]}: largest ${num(row.maximum)}`} label={`Commutator for ${names[row.g]}`} />)}</div></details>
  </FlowLab>;
}
export {
  ColoringOrbitLab,
  CosetProductLab,
  EquivarianceLab,
  SquareCompositionLab
};
